"""Composes and verifies the episode thumbnail without touching video or audio outputs."""
import argparse
import hashlib
import json
import re
import shutil
import subprocess
from pathlib import Path

from PIL import Image


FRAME_TIME = 6.7
LOGO_X = 788
LOGO_Y = 1229
LOGO_SIZE = 162
PREVIEW_WIDTH = 270
TITLE_LINES = [
    "o campo magnético da",
    "Terra desaparecesse por",
    "24 horas?",
]


def sha256(path):
    digest = hashlib.sha256()
    with Path(path).open("rb") as source:
        for block in iter(lambda: source.read(1024 * 1024), b""):
            digest.update(block)
    return digest.hexdigest()


def preserve_previous(path):
    if not path.exists():
        return None
    base = path.with_name("thumbnail.previous.jpg")
    target = base
    suffix = 1
    while target.exists():
        target = path.with_name(f"thumbnail.previous-{suffix}.jpg")
        suffix += 1
    shutil.copy2(path, target)
    return target.name


def title_parts(title):
    match = re.match(r"^e se\s+", title, re.IGNORECASE)
    rest = title[match.end():] if match else title
    expected = f"E SE {rest}"
    if " ".join(TITLE_LINES) != rest:
        raise ValueError("TITLE_LINES deve reproduzir o complemento de title sem alterações.")
    if expected.casefold() != title.casefold():
        raise ValueError("O texto planejado não corresponde ao título do manifesto.")
    return rest, expected


def generate_previews(image, preview_dir):
    preview_dir.mkdir(parents=True, exist_ok=True)
    crop_specs = {
        "2x3": (image.width, round(image.width * 1.5)),
        "3x4": (image.width, round(image.width * 4 / 3)),
        "1x1": (image.width, image.width),
    }
    previews = {}
    for name, (crop_width, crop_height) in crop_specs.items():
        top = (image.height - crop_height) // 2
        crop = image.crop((0, top, crop_width, top + crop_height))
        preview_height = round(PREVIEW_WIDTH * crop_height / crop_width)
        preview = crop.resize((PREVIEW_WIDTH, preview_height), Image.Resampling.LANCZOS)
        output = preview_dir / f"{name}.jpg"
        preview.save(output, format="JPEG", quality=95, optimize=True)
        previews[name] = {
            "path": str(output.relative_to(preview_dir.parents[1])).replace("\\", "/"),
            "crop_px": [0, top, crop_width, top + crop_height],
            "preview_px": list(preview.size),
            "logo_inside_crop": (
                LOGO_X >= 0 and LOGO_Y >= top
                and LOGO_X + LOGO_SIZE <= crop_width
                and LOGO_Y + LOGO_SIZE <= top + crop_height
            ),
        }
    return previews


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--root", required=True, type=Path)
    parser.add_argument("--episode", required=True, type=Path)
    args = parser.parse_args()
    root = args.root.resolve()
    episode = args.episode.resolve()
    env = json.loads((root / "config/ambiente.local.json").read_text(encoding="utf-8-sig"))
    manifest = json.loads((episode / "episode.json").read_text(encoding="utf-8"))
    width = int(manifest["params"]["width"])
    height = int(manifest["params"]["height"])
    rest, expected_title = title_parts(manifest["title"])
    lib = Path(env["lemo_root"])
    node = env["node"]

    final = episode / "thumbnail.jpg"
    source = episode / "stills/thumbnail-source.jpg"
    layout_path = episode / "validation/thumbnail-layout.json"
    report_path = episode / "validation/thumbnail-report.json"
    preview_dir = episode / "validation/thumbnail-previews"
    temporary = episode / "thumbnail.rendering.jpg"
    previous = None
    if final.exists():
        try:
            existing_report = json.loads(report_path.read_text(encoding="utf-8"))
        except (FileNotFoundError, json.JSONDecodeError):
            existing_report = {}
        if existing_report.get("sha256") != sha256(final):
            previous = preserve_previous(final)
    try:
        command = [
            node,
            str(episode / "tools/thumbnail.mjs"),
            str(episode),
            str(source),
            str(temporary),
            str(layout_path),
            f"{FRAME_TIME:.2f}",
            f"{width}x{height}",
            manifest["title"],
            rest,
            *TITLE_LINES,
        ]
        subprocess.run(command, cwd=lib, check=True)
        if not temporary.is_file():
            raise RuntimeError("O navegador não produziu a imagem temporária.")
        with Image.open(temporary) as image:
            image.load()
            if image.format != "JPEG" or image.size != (width, height):
                raise ValueError(f"Imagem inesperada: formato={image.format}, dimensões={image.size}.")
        temporary.replace(final)

        with Image.open(final) as thumbnail:
            thumbnail.load()
            logo = Image.open(Path(env["lemo_root"]) / "assets/branding/logo-ese.png")
            logo.load()
            layout = json.loads(layout_path.read_text(encoding="utf-8"))
            bounds = layout["logoBounds"]
            x, y = round(bounds["x"]), round(bounds["y"])
            logo_width, logo_height = round(bounds["width"]), round(bounds["height"])
            if (logo_width, logo_height) != (LOGO_SIZE, LOGO_SIZE):
                raise ValueError(f"Tamanho do logo divergente: {logo_width}x{logo_height}.")
            if (x, y) != (LOGO_X, LOGO_Y):
                raise ValueError(f"Posição do logo divergente: {x},{y}.")
            subject = layout["subjectBoundsEstimate"]
            no_overlap = x >= subject["right"] or x + logo_width <= subject["x"] or y >= subject["bottom"] or y + logo_height <= subject["y"]
            subject_safe = subject["y"] >= 250 and subject["bottom"] <= 1440
            crops = generate_previews(thumbnail, preview_dir)
            if not all(item["logo_inside_crop"] for item in crops.values()):
                raise ValueError("O logo não permanece inteiro em todos os recortes conservadores.")
            if not no_overlap or not subject_safe:
                raise ValueError("O logo cobre o assunto ou o assunto sai da zona segura vertical.")
            if logo.size != (1254, 1254) or "A" not in logo.getbands():
                raise ValueError("A fonte do logo oficial não corresponde ao PNG RGBA 1254x1254.")
            logo.close()

            checks = [
                {
                    "name": "resolução, proporção e formato",
                    "ok": thumbnail.size == (width, height) and thumbnail.format == "JPEG",
                    "evidence": f"{thumbnail.width}x{thumbnail.height}, JPEG quality 95; proporção {thumbnail.width}:{thumbnail.height}",
                },
                {
                    "name": "texto derivado literalmente do título de episode.json",
                    "ok": layout["displayedText"] == expected_title and layout["title"] == manifest["title"],
                    "evidence": layout["displayedText"],
                },
                {
                    "name": "logo oficial em dimensão e posição definidas",
                    "ok": logo_width == round(width * 0.15) and (x, y) == (LOGO_X, LOGO_Y),
                    "evidence": f"{logo_width}x{logo_height} px em x={x}, y={y}; margem direita {width - x - logo_width} px",
                },
                {
                    "name": "logo dentro da zona segura vertical e dos recortes centrais",
                    "ok": y >= 250 and y + logo_height <= 1440 and all(item["logo_inside_crop"] for item in crops.values()),
                    "evidence": "inteiro nos recortes 2:3, 3:4 e 1:1; y=1229–1391 px",
                },
                {
                    "name": "logo à direita, sem cobrir a Terra de papel na zona segura",
                    "ok": no_overlap and subject_safe and x >= subject["right"],
                    "evidence": f"Terra estimada x={subject['x']}–{subject['right']}, y={subject['y']}–{subject['bottom']}; separação horizontal de {x - subject['right']} px",
                },
                {
                    "name": "pré-visualizações reduzidas",
                    "ok": all(item["preview_px"][0] == PREVIEW_WIDTH for item in crops.values()),
                    "evidence": json.dumps({key: value["preview_px"] for key, value in crops.items()}, ensure_ascii=False),
                },
            ]
            if not all(item["ok"] for item in checks):
                raise ValueError("Falha nos checks da thumbnail: " + json.dumps([c for c in checks if not c["ok"]], ensure_ascii=False))

        report = {
            "file": "thumbnail.jpg",
            "sha256": sha256(final),
            "source_frame": {
                "file": "stills/thumbnail-source.jpg",
                "rendered_from": "página do episódio, código atual de src/, sem legendas",
                "mp4_reference": f"{episode.name}.mp4",
                "time_seconds": FRAME_TIME,
                "scene": 1,
                "moment": "cascas do campo verde-água desviam partículas âmbar ao redor da Terra",
            },
            "dimensions": {"width": width, "height": height},
            "title": manifest["title"],
            "displayed_text": expected_title,
            "typography": layout["font"],
            "logo": {
                "source": "logo-ese.png (Lemo/assets/branding; dependência somente de leitura)",
                "source_px": layout["logoSourcePx"],
                "bounds_px": [x, y, x + logo_width, y + logo_height],
                "safe_crop_checks": {key: value["logo_inside_crop"] for key, value in crops.items()},
            },
            "subject_bounds_estimate_px": [
                subject["x"], subject["y"], subject["right"], subject["bottom"],
            ],
            "logo_clear_of_subject": no_overlap and subject_safe and x >= subject["right"],
            "previews": crops,
            "checks": checks,
            "previous_thumbnail_preserved_as": previous,
        }
        report_path.write_text(json.dumps(report, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
        print(f"thumbnail.jpg: {width}x{height}; {len(checks)} verificações estruturais; 3 recortes reduzidos.")
    finally:
        if temporary.exists():
            temporary.unlink()


if __name__ == "__main__":
    main()
