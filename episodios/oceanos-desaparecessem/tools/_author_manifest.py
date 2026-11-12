"""Ferramenta de autoria inicial do manifesto (não faz parte do pipeline de retomada)."""
import json
from pathlib import Path
P = Path(__file__).resolve().parents[1]
p = P / 'episode.json'
M = json.loads(p.read_text(encoding='utf-8-sig'))
steps = {s['id']: s for s in M['steps']}
ROOT = 'G:\\ese-producao\\episodios\\'
THREE = ["{lib}/core/lib.js", "{lib}/core/three/post.js", "{lib}/node_modules/three/package.json", "{lib}/node_modules/three/build",
         "{lib}/node_modules/three/examples/jsm/postprocessing", "{lib}/node_modules/three/examples/jsm/shaders",
         "{lib}/node_modules/three/examples/jsm/math", "{lib}/node_modules/three/examples/jsm/environments"]
OUTRO = ["{lib}/core/branding/ese-outro/ese-outro.js", "{lib}/core/branding/ese-outro/ese-outro.config.json",
         "{lib}/core/branding/ese-outro/fonts", "{lib}/assets/branding/logo-ese.png"]
PW = ["{lib}/node_modules/playwright-core/package.json", "{lib}/node_modules/playwright-core/lib"]
PAGE = ["index.html", "src", "assets", "fonts", "timeline.json", "outro.json", "{lib}/core/render/*.mjs", *THREE, *OUTRO, *PW]
RT = {"runtime_dependencies": ["Node 24.13.0", "playwright-core 1.63.0", "Chrome resolved by core/render/browser.mjs",
                               "three.js (Lemo node_modules, read-only) + WebGL2 GPU", "Canvas2D",
                               "Inter + JetBrains Mono (OFL, self-hosted)", "Barlow Condensed (official outro)"]}


def add(sid, key, items):
    s = steps[sid]
    s[key] = list(dict.fromkeys(list(s.get(key, [])) + items))


add('direction', 'inputs', ["lines.json", "{root}/PRODUCAO.md", "{lib}/AGENTS.md", "{lib}/DIRECTOR.md", "{lib}/TECHNIQUE.md",
                            "{lib}/output/CATALOGO-ESTILOS-E-SE.md", "{lib}/core/branding/ese-outro/README.md",
                            ROOT + "oceano-no-interior-da-terra\\TREATMENT.md", ROOT + "campo-magnetico-desaparecesse\\TREATMENT.md"])
steps['direction']['cache']['params'] = ["preferred_duration", "fps", "rate", "lufs"]
if 'assets' not in steps:
    assets = {"id": "assets", "deps": ["preflight"],
              "inputs": ["tools/prepare_assets.py", "{lib}/output/terra-com-aneis/src/coastlines.geojson",
                         "{lib}/node_modules/playwright-core/package.json", "{lib}/node_modules/three/package.json"],
              "outputs": ["assets/color.png", "assets/normal.png", "assets/water.png", "assets/plankton.png", "assets/clouds.png",
                          "assets/height_rg.png", "assets/model.json", "fonts/Inter.ttf", "fonts/JetBrainsMono.ttf",
                          "fonts/OFL-inter.txt", "fonts/OFL-jetbrainsmono.txt", "sources/dependencies.json"],
              "command": ["{python}", "-B", "tools/prepare_assets.py"], "timeout_seconds": 1800,
              "cache": {"params": [], "env": ["python", "node", "ffmpeg"], "manifest": []},
              "runtime_dependencies": ["numpy", "scipy (KD-tree, ndimage)", "Pillow",
                                       "Natural Earth 1:110m coastline (public domain, read-only copy in Lemo)",
                                       "Inter + JetBrains Mono (Google Fonts, OFL)"]}
    idx = [s['id'] for s in M['steps']].index('voice-check') + 1
    M['steps'].insert(idx, assets)
    steps['assets'] = assets
add('timeline', 'inputs', ["tools/make_timeline.py", "tools/common.py", "{lib}/core/branding/ese-outro/ese-outro.js",
                           "{lib}/core/branding/ese-outro/ese-outro.config.json", "{lib}/core/branding/ese-outro/tools/plan.mjs",
                           "sources/dependencies.json"])
steps['timeline']['deps'] = ["voice-check", "assets"]
steps['events']['inputs'] = PAGE[:]
steps['events']['deps'] = ["timeline", "assets"]
steps['events'].update(RT)
add('audio', 'inputs', ["tools/common.py", "{lib}/core/branding/ese-outro/audio/ese_outro_audio.py", "{lib}/core/audio/sfx.py",
                        "sources/dependencies.json"])
add('audio', 'outputs', ["validation/sound-metrics.json", "audio/score-events.json"])
steps['audio'].update({"runtime_dependencies": ["numpy", "scipy", "soundfile", "ese_outro_audio (official)", "synthesis only, no samples"]})
add('audio-review', 'inputs', ["validation/sound-metrics.json", "validation/takes-asr.json"])
for sid in ['readcheck', 'render']:
    steps[sid]['inputs'] = list(dict.fromkeys(steps[sid]['inputs'] + PAGE))
    steps[sid].update(RT)
add('proof', 'inputs', PAGE + ["tools/common.py", "tools/check_page.mjs", "{lib}/styles/teardown/DEMO.md", "{lib}/styles/teardown/STYLE.md",
                               ROOT + "campo-magnetico-desaparecesse\\contact-sheet.jpg", ROOT + "oceano-no-interior-da-terra\\contact-sheet.jpg",
                               "sources/dependencies.json"])
steps['proof'].update(RT)
add('proof', 'outputs', ["strips", "validation/page-checks.json", "validation/proof-index.json"])
add('visual-review', 'inputs', ["strips", "validation/page-checks.json", "validation/proof-index.json"])
add('validate', 'inputs', PAGE + ["tools/common.py", "sources/dependencies.json", "validation/page-checks.json", "validation/proof-index.json",
                                  "validation/sound-metrics.json", "strips", "validation/visual-review.md",
                                  "{lib}/styles/teardown/STYLE.md", "{lib}/core/branding/ese-outro/ese-outro.config.json"])
add('validate', 'outputs', ["validation/final-sheet.jpg", "stills/final"])
steps['validate'].update(RT)
add('deliver', 'inputs', ["validation/final-sheet.jpg"])
M['title'] = "E se todos os oceanos da Terra sumissem?"
M['style'] = "teardown"
M['editorial_order'] = ("após oceano-no-interior-da-terra (engraving), que sucede campo-magnetico-desaparecesse (paper-lantern); "
                        "ordem pelos registros dos manifestos, sem uso de mtime")
M['previous_episodes'] = [
    {"slug": "oceano-no-interior-da-terra", "style": "engraving", "record": ROOT + "oceano-no-interior-da-terra\\TREATMENT.md",
     "proof": ROOT + "oceano-no-interior-da-terra\\contact-sheet.jpg", "external": False},
    {"slug": "campo-magnetico-desaparecesse", "style": "paper-lantern", "record": ROOT + "campo-magnetico-desaparecesse\\TREATMENT.md",
     "proof": ROOT + "campo-magnetico-desaparecesse\\contact-sheet.jpg", "external": False}]
M['exceptions'] = [
    {"item": "fps", "decision": "30 fps, sempre animado em uns (nenhum quadro repetido por passo), em vez dos 24 fps do STYLE.",
     "reason": "A vinheta oficial e o validador/preflight do canal fixam 30 fps; o requisito de fundo do estilo é movimento liso e determinístico em uns. STYLE.md e validador não foram alterados. Divergência registrada para decisão do usuário."},
    {"item": "loudness", "decision": "−16 LUFS pelo contrato oficial do canal; STYLE cita −14. Pico ≤ −1 dBTP.",
     "reason": "Divergência registrada no tratamento; configuração padrão solicitada pelo usuário."},
    {"item": "legenda", "decision": "Faixa de legenda acima de y=1440 e x≤960, não nos 12 % inferiores do STYLE.",
     "reason": "Contrato do canal para evitar a interface inferior do Shorts."},
    {"item": "objeto sem CAD", "decision": "Planeta modelado a partir de dimensões publicadas (NASA, NOAA) e costas Natural Earth; relevo do fundo é modelo esquemático declarado na tela.",
     "reason": "O STYLE prevê esse caso: sem arquivos, usar só dimensões publicadas e dizer que é um modelo."}]
M['params'].update({"asr_model": "small",
                    "asr_prompt": "Português brasileiro. Oceanos, evaporação, planícies abissais, dorsais, fossas, plâncton, cadeia alimentar, secas extremas, rotas marítimas. Canal E Se."})
M['dependencies'] = {"picture": "three.js r170 + WebGL2 (Lemo node_modules, read-only), post.js DOF/AO/bloom, Canvas2D marks; all scene code original",
                     "audio": "numpy, scipy, soundfile, shared ese_outro_audio; original synthesis, no samples",
                     "voice": "edge-tts via shared voz.py", "asr": "faster-whisper small via shared tecnico.py",
                     "render": "Node + playwright-core + Chrome via shared core/render",
                     "fonts": "Inter and JetBrains Mono, Google Fonts, SIL OFL, self-hosted",
                     "data": "Natural Earth 1:110m coastline (public domain, no borders); relief is a procedural schematic model calibrated to NOAA mean depth",
                     "artwork": "all original code; official channel logo only"}
p.write_text(json.dumps(M, ensure_ascii=False, indent=2), encoding='utf-8')
print([s['id'] for s in M['steps']])
