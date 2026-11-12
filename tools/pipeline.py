"""Local E SE...? orchestrator. No model calls, installs or automatic retries."""
import argparse
import contextlib
import datetime as dt
import glob
import json
import os
import re
import shutil
import subprocess
import sys
import time
import uuid
import zipfile
from pathlib import Path

from cache import atomic_json, digest, digest_file, inside, read_json

ROOT = Path(__file__).resolve().parents[1]
SAFE_ID = re.compile(r'^[a-z0-9][a-z0-9_-]*$')


def now():
    return dt.datetime.now(dt.timezone.utc).isoformat()


def execute(command, cwd, env, stream, timeout):
    """Own child process group; stop only processes started by this invocation."""
    options = {'creationflags': subprocess.CREATE_NEW_PROCESS_GROUP} if os.name == 'nt' else {'start_new_session': True}
    child = subprocess.Popen(command, cwd=cwd, env=env, stdout=stream,
                             stderr=subprocess.STDOUT, **options)
    try:
        return child.wait(timeout=timeout)
    except BaseException:
        if child.poll() is None:
            if os.name == 'nt':
                subprocess.run(['taskkill', '/PID', str(child.pid), '/T', '/F'],
                               stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, check=False)
            else:
                import signal
                os.killpg(child.pid, signal.SIGKILL)
            child.wait(timeout=10)
        raise


@contextlib.contextmanager
def lock(episode):
    # OS releases the byte lock even after a crash; never delete the lock file.
    with (episode / '.production.lock').open('a+b') as stream:
        stream.seek(0, 2)
        if stream.tell() == 0:
            stream.write(b'0'); stream.flush()
        stream.seek(0)
        try:
            if os.name == 'nt':
                import msvcrt
                msvcrt.locking(stream.fileno(), msvcrt.LK_NBLCK, 1)
            else:
                import fcntl
                fcntl.flock(stream, fcntl.LOCK_EX | fcntl.LOCK_NB)
        except OSError as exc:
            raise ValueError('Outra operação mantém este episódio bloqueado.') from exc
        try:
            yield
        finally:
            stream.seek(0)
            if os.name == 'nt':
                msvcrt.locking(stream.fileno(), msvcrt.LK_UNLCK, 1)
            else:
                fcntl.flock(stream, fcntl.LOCK_UN)


class Pipeline:
    def __init__(self, root, episode):
        self.root = Path(root).resolve()
        self.env = read_json(self.root / 'config/ambiente.local.json')
        self.lib = Path(self.env['lemo_root']).resolve()
        raw = Path(episode)
        self.episode = (raw if raw.is_absolute() else self.root / 'episodios' / raw).resolve()
        if not inside(self.episode, self.root / 'episodios') or self.episode == self.root / 'episodios':
            raise ValueError('O episódio deve estar dentro de ese-producao/episodios/.')
        if inside(self.episode, self.lib):
            raise ValueError('Produção dentro do Lemo não é permitida por esta camada.')
        self.manifest = read_json(self.episode / 'episode.json')
        if self.manifest.get('schema_version') != 1:
            raise ValueError('schema_version de episode.json deve ser 1.')
        self.steps = self.manifest.get('steps', [])
        self.by_id = {}
        for step in self.steps:
            sid = step.get('id', '')
            if not SAFE_ID.fullmatch(sid) or sid in self.by_id:
                raise ValueError('ID de etapa inválido ou repetido: ' + sid)
            if step.get('kind', 'command') not in ('command', 'review'):
                raise ValueError('kind inválido: ' + sid)
            if not step.get('inputs') or not step.get('outputs'):
                raise ValueError('Cada etapa deve declarar inputs e outputs: ' + sid)
            if step.get('kind', 'command') == 'command' and not step.get('command'):
                raise ValueError('Comando ausente: ' + sid)
            scope = step.get('cache')
            if 'cache' in step:
                allowed = {'params', 'env', 'manifest', 'deps'}
                if not isinstance(scope, dict) or set(scope) - allowed:
                    raise ValueError('Escopo de cache inválido: ' + sid)
                for name in allowed:
                    keys = scope.get(name, [])
                    if not isinstance(keys, list) or any(not isinstance(k, str) for k in keys) or len(set(keys)) != len(keys):
                        raise ValueError('cache.' + name + ' deve ser lista de chaves únicas: ' + sid)
                if not set(scope.get('deps', step.get('deps', []))) <= set(step.get('deps', [])):
                    raise ValueError('cache.deps deve ser subconjunto de deps: ' + sid)
                if set(scope.get('manifest', [])) & {'steps', 'params'}:
                    raise ValueError('Declare parâmetros em cache.params, não o manifesto inteiro: ' + sid)
            self.by_id[sid] = step
        self.order(list(self.by_id))  # validates unknown dependencies and cycles
        self.state_path = self.episode / 'production-state.json'
        self.state = read_json(self.state_path) if self.state_path.exists() else {
            'schema_version': 1, 'steps': {}, 'updated_at': now()}
        if self.state.get('schema_version') != 1 or not isinstance(self.state.get('steps'), dict):
            raise ValueError('Checkpoint inválido; preservar e investigar, sem reiniciar silenciosamente.')

    def expand(self, value):
        values = {k: v for k, v in self.manifest.items() if isinstance(v, (str, int, float))}
        values.update(self.manifest.get('params', {}))
        values.update({k: str(v) for k, v in self.env.items() if isinstance(v, (str, int, float))})
        values.update(root=str(self.root), episode=str(self.episode), lib=str(self.lib),
                      slug=self.episode.name)
        return str(value).format_map(values)

    def order(self, targets):
        result, visiting, seen = [], set(), set()
        def visit(sid):
            if sid not in self.by_id:
                raise ValueError('Etapa desconhecida: ' + sid)
            if sid in visiting:
                raise ValueError('Ciclo de dependências em ' + sid)
            if sid in seen:
                return
            visiting.add(sid)
            for dep in self.by_id[sid].get('deps', []):
                visit(dep)
            visiting.remove(sid); seen.add(sid); result.append(sid)
        for target in targets:
            visit(target)
        return result

    def files(self, patterns, output=False):
        result = {}
        for pattern in patterns:
            raw = Path(self.expand(pattern))
            raw = raw if raw.is_absolute() else self.episode / raw
            if output and not inside(raw, self.episode):
                raise ValueError('Saída fora do episódio: ' + str(raw))
            found = [Path(p) for p in glob.glob(str(raw), recursive=True)]
            files = set()
            for item in found:
                if output and not inside(item, self.episode):
                    raise ValueError('Saída/symlink fora do episódio: ' + str(item))
                if item.is_dir():
                    files.update(p for p in item.rglob('*') if p.is_file())
                elif item.is_file():
                    files.add(item)
            if not files:
                raise ValueError('Arquivo obrigatório ausente: ' + str(raw))
            for item in sorted(files):
                if output and not inside(item, self.episode):
                    raise ValueError('Saída fora do episódio: ' + str(item))
                if item.name == 'production-state.json' or inside(item, self.episode / 'logs'):
                    raise ValueError('Estado/logs não podem ser inputs/outputs de produção.')
                result[str(item.resolve())] = digest_file(item)
        return result

    def fingerprint(self, step):
        for pattern in step['outputs']:
            candidate = Path(self.expand(pattern))
            if not inside(candidate if candidate.is_absolute() else self.episode / candidate, self.episode):
                raise ValueError('Saída fora do episódio: ' + str(candidate))
        # Old manifests retain the exact conservative fingerprint and checkpoints.
        # New manifests opt in; all deps still gate execution in inspect/approve.
        if 'cache' in step:
            scope = step['cache']
            select = lambda source, keys: {k: source[k] for k in keys if k in source}
            deps = {d: {k: self.state['steps'].get(d, {}).get(k) for k in ('fingerprint', 'outputs')}
                    for d in scope.get('deps', step.get('deps', []))}
            engine = {name: digest_file(self.root / 'tools' / name)
                      for name in ('pipeline.py', 'cache.py') if (self.root / 'tools' / name).is_file()}
            return digest({'version': 2, 'step': step, 'inputs': self.files(step['inputs']),
                           'deps': deps, 'env': select(self.env, scope.get('env', [])),
                           'params': select(self.manifest.get('params', {}), scope.get('params', [])),
                           'manifest': select(self.manifest, scope.get('manifest', [])),
                           'command': [self.expand(v) for v in step.get('command', [])],
                           'engine': engine})
        code = {p.name: digest_file(p) for p in (self.root / 'tools').glob('*.py')}
        deps = {d: {k: self.state['steps'].get(d, {}).get(k) for k in ('fingerprint', 'outputs')}
                for d in step.get('deps', [])}
        return digest({'step': step, 'inputs': self.files(step['inputs']), 'deps': deps,
                       'env': self.env, 'params': self.manifest.get('params', {}),
                       'style': self.manifest.get('style'),
                       'engine': code})

    def inspect(self, sid, memo=None):
        memo = {} if memo is None else memo
        if sid in memo:
            return memo[sid]
        step = self.by_id[sid]
        for dep in step.get('deps', []):
            if self.inspect(dep, memo)['status'] != 'passed':
                memo[sid] = {'id': sid, 'status': 'blocked', 'reason': 'Dependência inválida: ' + dep}
                return memo[sid]
        old = self.state['steps'].get(sid, {})
        try:
            key = self.fingerprint(step)
        except (ValueError, OSError, KeyError) as exc:
            memo[sid] = {'id': sid, 'status': 'missing', 'reason': str(exc)}
            return memo[sid]
        try:
            outputs = self.files(step['outputs'], output=True)
        except (ValueError, OSError, KeyError):
            outputs = None
        status = 'passed' if (old.get('status') == 'passed' and old.get('fingerprint') == key
                              and outputs is not None and outputs == old.get('outputs')) else 'stale'
        reason = 'Insumos e saídas conferidos por SHA-256.' if status == 'passed' else 'Sem resultado válido para os insumos atuais.'
        if old.get('status') in ('failed', 'running'):
            reason = 'Execução anterior falhou ou foi interrompida; reexecutar esta etapa.'
        memo[sid] = {'id': sid, 'status': status, 'reason': reason}
        return memo[sid]

    def save(self):
        self.state['updated_at'] = now()
        atomic_json(self.state_path, self.state)

    def record(self, data):
        path = self.episode / 'logs/history.jsonl'
        path.parent.mkdir(exist_ok=True)
        with path.open('a', encoding='utf-8') as out:
            out.write(json.dumps({'at': now(), **data}, ensure_ascii=False) + '\n')

    def environment(self):
        env = os.environ.copy()
        env.update(PYTHONUTF8='1', PYTHONIOENCODING='utf-8', PYTHONDONTWRITEBYTECODE='1',
                   LEMO_OPUSCAR_HOME=str(self.lib))
        ff = self.env.get('ffmpeg')
        if ff:
            env['PATH'] = str(Path(ff).parent) + os.pathsep + env.get('PATH', '')
        if self.env.get('browser'):
            env['PLAYWRIGHT_CHROME'] = self.env['browser']
        return env

    def run(self, target):
        for sid in self.order([target]):
            step = self.by_id[sid]
            current = self.inspect(sid)
            if current['status'] == 'passed':
                self.record({'step': sid, 'event': 'cache_hit'})
                print('CACHE ' + sid, flush=True)
                continue
            if current['status'] in ('missing', 'blocked'):
                raise ValueError(sid + ': ' + current['reason'])
            if step.get('kind') == 'review':
                raise ValueError('Revisão necessária: ' + sid + '. Inspecione as evidências e use approve com uma nota.')
            key = self.fingerprint(step)
            command = [self.expand(x) for x in step['command']]
            if not command or not isinstance(step['command'], list):
                raise ValueError('command deve ser uma lista de argumentos.')
            record = {'status': 'running', 'fingerprint': key, 'started_at': now(), 'command': command}
            self.state['steps'][sid] = record; self.save()
            log_dir = self.episode / 'logs'; log_dir.mkdir(exist_ok=True)
            log = log_dir / (sid + '-' + uuid.uuid4().hex[:10] + '.log')
            started = time.monotonic()
            print('RUN ' + sid + ' (log: ' + str(log) + ')', flush=True)
            try:
                with log.open('w', encoding='utf-8') as stream:
                    stream.write(json.dumps(command, ensure_ascii=False) + '\n'); stream.flush()
                    returncode = execute(command, cwd=self.episode, env=self.environment(), stream=stream,
                                         timeout=step.get('timeout_seconds', 3600))
                if returncode:
                    raise ValueError('Código de saída ' + str(returncode))
                if self.fingerprint(step) != key:
                    raise ValueError('Inputs foram alterados durante a etapa. Separe fontes e saídas.')
                outputs = self.files(step['outputs'], output=True)
                record.update(status='passed', outputs=outputs)
            except (Exception, KeyboardInterrupt) as exc:
                record.update(status='failed', error=str(exc) or 'Interrompido')
                record.update(log=str(log), elapsed_seconds=round(time.monotonic() - started, 3), finished_at=now())
                self.save(); self.record({'step': sid, 'event': 'failed', **record})
                tail = '\n'.join(log.read_text(encoding='utf-8', errors='replace').splitlines()[-12:])[-2400:]
                raise ValueError(f'{sid}: {record["error"]}\nLog: {log}\n{tail}') from exc
            record.update(log=str(log), elapsed_seconds=round(time.monotonic() - started, 3), finished_at=now())
            self.save(); self.record({'step': sid, 'event': 'completed', 'elapsed_seconds': record['elapsed_seconds']})
            print('PASS ' + sid + f' ({record["elapsed_seconds"]} s)', flush=True)

    def approve(self, sid, note):
        step = self.by_id.get(sid)
        if not step or step.get('kind') != 'review':
            raise ValueError('approve aceita somente uma etapa kind=review.')
        if len(note.strip()) < 12:
            raise ValueError('Registre uma nota concreta de revisão (mínimo 12 caracteres).')
        for dep in step.get('deps', []):
            if self.inspect(dep)['status'] != 'passed':
                raise ValueError('Dependência sem evidência válida: ' + dep)
        # Approval never claims that a model/human actually viewed or listened.
        key = self.fingerprint(step)
        outputs = self.files(step['outputs'], output=True)
        self.state['steps'][sid] = {'status': 'passed', 'fingerprint': key, 'outputs': outputs,
                                  'note': note, 'approved_at': now()}
        self.save(); self.record({'step': sid, 'event': 'review_recorded', 'note': note})


def new_episode(root, slug):
    if not SAFE_ID.fullmatch(slug):
        raise ValueError('Use slug com letras minúsculas, números e hífens.')
    target = root / 'episodios' / slug
    if target.exists():
        raise ValueError('Pasta já existe; nenhum arquivo sobrescrito.')
    target.mkdir()
    for name in ('src', 'tools', 'audio', 'validation', 'stills', 'logs'):
        (target / name).mkdir()
    channel = read_json(root / 'config/canal.json')
    manifest = read_json(root / 'config/pipeline-template.json')
    manifest.update(title='', style=None, previous_episodes=[], exceptions=[],
                    params={k: channel[k] for k in ('width', 'height', 'fps', 'voice', 'rate', 'pitch',
                            'preferred_duration', 'duration_range', 'scenes', 'outro_duration', 'lufs')
                            if k in channel})
    atomic_json(target / 'episode.json', manifest)
    atomic_json(target / 'production-state.json', {'schema_version': 1, 'steps': {}, 'updated_at': now()})
    atomic_json(target / 'lines.json', [])
    print('Criado ' + str(target) + '. Preencha o brief, tratamento, falas e scripts autorais antes de executar.')


def doctor(root):
    config = read_json(root / 'config/ambiente.local.json')
    lib = Path(config['lemo_root'])
    checks = []
    for name in ('AGENTS.md', 'DIRECTOR.md', 'TECHNIQUE.md', 'core/render/video.mjs',
                 'output/CATALOGO-ESTILOS-E-SE.md', 'output/QUALITY-GUIDELINES-E-SE.md'):
        checks.append({'item': name, 'ok': (lib / name).is_file()})
    for name in ('python', 'node', 'ffmpeg'):
        command = config.get(name, '')
        try:
            flag = '-version' if name == 'ffmpeg' else '--version'
            result = subprocess.run([command, flag], capture_output=True, text=True,
                                    encoding='utf-8', errors='replace', timeout=10)
            checks.append({'item': name, 'ok': result.returncode == 0,
                           'version': (result.stdout + result.stderr).splitlines()[0]})
        except (OSError, subprocess.SubprocessError, IndexError) as exc:
            checks.append({'item': name, 'ok': False, 'detail': str(exc)})
    ff = Path(config.get('ffmpeg', ''))
    checks.append({'item': 'ffprobe (ao lado do ffmpeg)',
                   'ok': ff.with_name('ffprobe.exe' if os.name == 'nt' else 'ffprobe').is_file()})
    script = 'import importlib.util,json; print(json.dumps({n:importlib.util.find_spec(n) is not None for n in ["numpy","scipy","soundfile","PIL","edge_tts","faster_whisper"]}))'
    try:
        result = subprocess.run([config['python'], '-B', '-c', script], capture_output=True,
                                text=True, timeout=10)
        modules = json.loads(result.stdout)
        checks.extend({'item': name, 'ok': ok} for name, ok in modules.items())
    except (OSError, subprocess.SubprocessError, ValueError):
        checks.append({'item': 'módulos Python', 'ok': False})
    # Only locate browser files; do not launch a browser or download anything.
    browser_root = Path(os.environ.get('PLAYWRIGHT_BROWSERS_PATH') or
                        (Path(os.environ.get('LOCALAPPDATA', str(Path.home()))) / 'ms-playwright'))
    browsers = list(browser_root.glob('chromium_headless_shell-*/chrome-win*/headless_shell.exe'))
    browsers += list(browser_root.glob('chromium-*/chrome-win*/chrome.exe'))
    explicit = config.get('browser')
    checks.append({'item': 'browser (presença; sem execução)',
                   'ok': Path(explicit).is_file() if explicit else bool(browsers)})
    checks.append({'item': 'playwright-core', 'ok': (lib / 'node_modules/playwright-core/package.json').exists()})
    print(json.dumps({'checks': checks, 'note': 'Não instala nem testa render, rede TTS ou carregamento dos modelos.'}, ensure_ascii=False, indent=2))
    return 0 if all(c['ok'] for c in checks) else 1


def backup(p):
    dest = p.root / 'backups' / (p.episode.name + '-' + dt.datetime.now().strftime('%Y%m%d-%H%M%S') + '-' + uuid.uuid4().hex[:6] + '.zip')
    dest.parent.mkdir(exist_ok=True)
    count = 0
    with zipfile.ZipFile(dest, 'x', compression=zipfile.ZIP_DEFLATED) as archive:
        for source in sorted(p.episode.rglob('*')):
            if source.is_file() and source.name != '.production.lock':
                if not inside(source, p.episode):
                    raise ValueError('Backup recusou symlink externo: ' + str(source))
                archive.write(source, source.relative_to(p.episode)); count += 1
    print(f'Backup completo: {dest} ({count} arquivos). Cópia local; mantenha também backup em outro dispositivo.')


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--root', type=Path, default=ROOT)
    sub = parser.add_subparsers(dest='action', required=True)
    sub.add_parser('doctor')
    sub.add_parser('list')
    new = sub.add_parser('new'); new.add_argument('episode')
    for name in ('status', 'run', 'approve', 'backup'):
        command = sub.add_parser(name); command.add_argument('episode')
        if name in ('run', 'approve'):
            command.add_argument('stage')
        if name == 'run':
            command.add_argument('--dry-run', action='store_true')
        if name == 'approve':
            command.add_argument('--note', required=True)
    args = parser.parse_args()
    root = args.root.resolve()
    if args.action == 'doctor':
        return doctor(root)
    if args.action == 'new':
        new_episode(root, args.episode); return 0
    if args.action == 'list':
        for path in sorted((root / 'episodios').glob('*/episode.json')):
            data = read_json(path)
            print(json.dumps({'episode': path.parent.name, 'title': data.get('title'),
                              'style': data.get('style'), 'editorial_order': data.get('editorial_order')}, ensure_ascii=False))
        return 0
    p = Pipeline(root, args.episode)
    if args.action == 'status' or (args.action == 'run' and args.dry_run):
        ids = p.order([args.stage]) if args.action == 'run' else p.order(list(p.by_id))
        memo = {}
        print(json.dumps([p.inspect(s, memo) for s in ids], ensure_ascii=False, indent=2))
        return 0
    with lock(p.episode):
        # Reload after locking, in case another process updated the checkpoint.
        p = Pipeline(root, args.episode)
        if args.action == 'run':
            p.run(args.stage)
        elif args.action == 'approve':
            p.approve(args.stage, args.note); print('Revisão registrada: ' + args.stage)
        elif args.action == 'backup':
            backup(p)
    return 0


if __name__ == '__main__':
    try:
        sys.exit(main())
    except (ValueError, OSError, KeyError, json.JSONDecodeError) as exc:
        print('ERRO: ' + str(exc), file=sys.stderr)
        sys.exit(1)
