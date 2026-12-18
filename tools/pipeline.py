"""Orquestrador local E SE...?: sem chamadas a modelos, instalações ou repetição automática."""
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

import ambiente
import episodios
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


class StepFailed(ValueError):
    """Erro de execução de `run`; carrega o resultado parcial para a saída estruturada (--json)."""

    def __init__(self, message, results=(), step=None, log=None):
        super().__init__(message)
        self.results, self.step, self.log = list(results), step, log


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
        # Resolução única (tools/ambiente.py): o JSON original, só com as chaves ausentes preenchidas.
        self.env, self.resolved_env = ambiente.load(self.root)
        self.lib = Path(self.env['lemo_root']).resolve()
        self.episode = episodios.resolve(self.root, episode)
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

    @property
    def episode_id(self):
        return episodios.episode_id(self.root, self.episode)

    def expand(self, value):
        values = {k: v for k, v in self.manifest.items() if isinstance(v, (str, int, float))}
        values.update(self.manifest.get('params', {}))
        values.update({k: str(v) for k, v in self.env.items() if isinstance(v, (str, int, float))})
        values.update(root=str(self.root), episode=str(self.episode), lib=str(self.lib),
                      slug=self.episode.name)  # {slug} é o nome da pasta; o identificador completo é episode_id
        if '{yt_skills}' in str(value):
            from hookscore_pt import skills_root
            values['yt_skills'] = str(skills_root())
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
        current = old.get('fingerprint') == key and outputs is not None and outputs == old.get('outputs')
        status = 'passed' if (old.get('status') == 'passed' and current) else 'stale'
        reason = 'Insumos e saídas conferidos por SHA-256.' if status == 'passed' else 'Sem resultado válido para os insumos atuais.'
        if old.get('status') == 'review-pending' and current:
            status, reason = 'pending-review', 'Arquivo pronto; reprodução contínua ou revisão final pendente.'
        if old.get('status') == 'agent-reviewed' and current:
            status, reason = 'pending-human', 'Inspeção do agente registrada; falta a aprovação humana (audição/decisão perceptual).'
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
                   LEMO_OPUSCAR_HOME=str(self.lib), ESE_PIPELINE='1')  # ESE_PIPELINE libera as ferramentas históricas declaradas
        ff = self.env.get('ffmpeg')
        if ff and Path(ff).parent != Path('.'):  # nome simples já é resolvido pelo PATH
            env['PATH'] = str(Path(ff).parent) + os.pathsep + env.get('PATH', '')
        if self.env.get('browser'):
            env['PLAYWRIGHT_CHROME'] = self.env['browser']
        return env

    def run(self, target, progress=print):
        """Executa `target` e suas dependências; devolve [{id, status, elapsed_seconds?, log?}].

        `progress` recebe as linhas CACHE/RUN/PASS (None as suprime, para a saída estruturada). Etapas bloqueadas,
        pendentes de revisão ou com erro levantam StepFailed (subclasse de ValueError) com o resultado parcial.
        """
        say = progress or (lambda *_a, **_k: None)
        results = []
        for sid in self.order([target]):
            step = self.by_id[sid]
            current = self.inspect(sid)
            if current['status'] == 'passed':
                self.record({'step': sid, 'event': 'cache_hit'})
                say('CACHE ' + sid, flush=True)
                results.append({'id': sid, 'status': 'cached'})
                continue
            if current['status'] == 'pending-human':
                raise StepFailed(sid + ': aguardando aprovação humana. O agente não pode ouvir nem decidir isto; peça ao usuário '
                                 'e aguarde `approve --human`.', results, sid)
            if current['status'] in ('missing', 'blocked'):
                raise StepFailed(sid + ': ' + current['reason'], results, sid)
            if current['status'] == 'pending-review':
                raise StepFailed(sid + ': arquivo pronto; concluir a revisão final antes de aprovar a entrega.', results, sid)
            if step.get('kind') == 'review':
                raise StepFailed('Revisão necessária: ' + sid + '. Inspecione as evidências e use approve com uma nota.', results, sid)
            key = self.fingerprint(step)
            command = [self.expand(x) for x in step['command']]
            if not command or not isinstance(step['command'], list):
                raise ValueError('command deve ser uma lista de argumentos.')
            record = {'status': 'running', 'fingerprint': key, 'started_at': now(), 'command': command}
            self.state['steps'][sid] = record; self.save()
            log_dir = self.episode / 'logs'; log_dir.mkdir(exist_ok=True)
            log = log_dir / (sid + '-' + uuid.uuid4().hex[:10] + '.log')
            started = time.monotonic()
            say('RUN ' + sid + ' (log: ' + str(log) + ')', flush=True)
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
                results.append({'id': sid, 'status': 'failed', 'elapsed_seconds': record['elapsed_seconds'], 'log': str(log)})
                raise StepFailed(f'{sid}: {record["error"]}\nLog: {log}\n{tail}', results, sid, str(log)) from exc
            record.update(log=str(log), elapsed_seconds=round(time.monotonic() - started, 3), finished_at=now())
            self.save(); self.record({'step': sid, 'event': 'completed', 'elapsed_seconds': record['elapsed_seconds']})
            say('PASS ' + sid + f' ({record["elapsed_seconds"]} s)', flush=True)
            results.append({'id': sid, 'status': 'passed', 'elapsed_seconds': record['elapsed_seconds'], 'log': str(log)})
        return results

    def resolve_glob(self, pattern):
        raw = Path(self.expand(pattern))
        raw = raw if raw.is_absolute() else self.episode / raw
        return sorted(Path(p) for p in glob.glob(str(raw), recursive=True) if Path(p).is_file())

    def label(self, path):
        for base in (self.episode, self.lib):
            if inside(path, base):
                return str(path.relative_to(base)).replace('\\', '/')
        return str(path)

    @staticmethod
    def md_section(text, title):
        match = re.search(r'^#+\s*' + re.escape(title) + r'[^\n]*\n(.*?)(?=^#+\s|\Z)', text, re.I | re.S | re.M)
        return match.group(1) if match else None

    def approve(self, sid, note, inspected=(), read=(), human=False):
        step = self.by_id.get(sid)
        if not step or step.get('kind') != 'review':
            raise ValueError('approve aceita somente uma etapa kind=review.')
        if len(note.strip()) < 12:
            raise ValueError('Registre uma nota concreta de revisão (mínimo 12 caracteres).')
        for dep in step.get('deps', []):
            if self.inspect(dep)['status'] != 'passed':
                raise ValueError('Dependência sem evidência válida: ' + dep)
        rule = step.get('review', {})
        evidence = {}
        if rule:
            evidence = self.review_evidence(sid, rule, inspected, read)
        # A aprovação registra o que foi declarado como inspecionado; nunca prova que alguém viu ou ouviu.
        completion = None
        if rule.get('completion'):
            report = next(self.episode / o for o in step['outputs'] if o.endswith('.md'))
            section = self.md_section(report.read_text(encoding='utf-8'), rule['completion']) or ''
            states = re.findall(r'^(?:Estado:\s*)?(CONCLUÍDA|PENDENTE)\s*$', section, re.M | re.I)
            if len(states) != 1:
                raise ValueError('Informe CONCLUÍDA ou PENDENTE na seção ' + rule['completion'] + '.')
            completion = states[0].upper()
            # Verificações obrigatórias declaradas no manifesto: qualquer "não" mantém a entrega pendente.
            for item in rule.get('completion_requires', []):
                answers = re.findall(r'^[-*\s]*' + re.escape(item) + r':\s*(sim|não)\.?\s*$', section, re.M | re.I)
                if len(answers) != 1:
                    raise ValueError(f'Informe "{item}: sim" ou "{item}: não" na seção {rule["completion"]}.')
                if answers[0].lower() != 'sim':
                    completion = 'PENDENTE'
        key = self.fingerprint(step)
        outputs = self.files(step['outputs'], output=True)
        status = 'agent-reviewed' if (rule.get('human') and not human) else 'passed'
        if completion == 'PENDENTE':
            status = 'review-pending'
        self.state['steps'][sid] = {'status': status, 'fingerprint': key, 'outputs': outputs, 'note': note,
                                  'by': 'human' if human else 'agent', 'evidence': evidence, 'approved_at': now()}
        self.save(); self.record({'step': sid, 'event': 'review_recorded', 'note': note, 'by': 'human' if human else 'agent'})
        return status

    def report_files(self, sid, rule, text):
        """Arquivos citados na seção "Evidências inspecionadas" do relatório (caminho relativo ou nome único)."""
        seen = self.md_section(text, 'Evidências inspecionadas') or ''
        names = re.findall(r'[\w./\\-]+\.(?:png|jpe?g|webp|gif|mp4|wav|json|md|srt)\b', seen, re.I)
        pool = {}
        for pattern in list(rule.get('coverage', [])) + list(self.by_id[sid]['inputs']):
            try:
                for f in self.resolve_glob(pattern):
                    pool.setdefault(f.name, set()).add(f)
            except (ValueError, KeyError):
                pass
        found = []
        for name in dict.fromkeys(names):
            direct = self.episode / name
            if direct.is_file():
                found.append(str(direct))
            elif len(pool.get(Path(name).name, ())) == 1:
                found.append(str(next(iter(pool[Path(name).name]))))
        return found

    def sheet_sources(self, files):
        """Imagens cobertas por folhas inspecionadas, desde que nem a folha nem a imagem tenham mudado.

        Índices antigos, sem hash por imagem, não comprovam cobertura: refazer a folha.
        """
        index = self.episode / 'validation/folhas/indice.json'
        if not index.is_file():
            return set()
        covered = set()
        for name, info in read_json(index).items():
            label = 'validation/folhas/' + name
            if files.get(label) and files[label] == info.get('sha256'):
                covered.update(rel for rel, sha in info.get('fontes_sha256', {}).items()
                               if (self.episode / rel).is_file() and digest_file(self.episode / rel) == sha)
        return covered

    def review_evidence(self, sid, rule, inspected, read):
        """Confere o que o revisor declarou ter aberto/lido contra o relatório e contra a cobertura exigida."""
        if not inspected and (rule.get('inspected_min', 0) or rule.get('coverage')):
            report = next((self.episode / o for o in self.by_id[sid]['outputs'] if o.endswith('.md')), None)
            if report and report.is_file():
                inspected = self.report_files(sid, rule, report.read_text(encoding='utf-8'))
        files = {}
        for pattern in inspected:
            found = self.resolve_glob(pattern)
            if not found:
                raise ValueError('Evidência declarada não existe: ' + pattern)
            files.update({self.label(f): digest_file(f) for f in found})
        if len(files) < rule.get('inspected_min', 0):
            raise ValueError(f'{sid}: declare ao menos {rule["inspected_min"]} arquivos inspecionados com --inspected '
                             f'(recebidos {len(files)}).')
        report_path = next((self.episode / o for o in self.by_id[sid]['outputs'] if o.endswith('.md')), None)
        text = report_path.read_text(encoding='utf-8') if report_path and report_path.is_file() else ''
        if rule.get('inspected_min', 0) or rule.get('coverage'):
            seen = self.md_section(text, 'Evidências inspecionadas')
            skipped = self.md_section(text, 'Não inspecionado')
            if seen is None or skipped is None:
                raise ValueError(f'{sid}: o relatório precisa das seções "Evidências inspecionadas" e "Não inspecionado".')
            missing = [n for n in files if Path(n).name not in seen]
            if missing:
                raise ValueError(f'{sid}: o relatório não lista estas evidências: ' + ', '.join(missing[:8]))
            covered = self.sheet_sources(files)
            for pattern in rule.get('coverage', []):
                unopened = [self.label(f) for f in self.resolve_glob(pattern)
                            if self.label(f) not in files and self.label(f) not in covered and f.name not in skipped]
                if unopened:
                    raise ValueError(f'{sid}: {len(unopened)} arquivo(s) de {pattern} nem inspecionados nem listados em '
                                     '"Não inspecionado": ' + ', '.join(unopened[:8]))
        recorded_read = {}
        for pattern in rule.get('read', []):
            path = Path(self.expand(pattern))
            if not any(Path(r).name == path.name for r in read):
                raise ValueError(f'{sid}: declare a leitura de {path.name} com --read (guia obrigatório desta etapa).')
            if path.is_file():
                recorded_read[self.label(path)] = digest_file(path)
        for name in rule.get('checks', []):
            if name == 'yt-script':
                from yt_script import assert_current
                assert_current(self.root, self.episode, self.manifest)
            if name == 'tratamento':
                import regras
                failed = [f'{n}: {e}' for n, ok, e in regras.treatment_checks(self.root, self.manifest, self.episode) if not ok]
                if failed:
                    raise ValueError('TREATMENT.md incompleto: ' + ' | '.join(failed))
        return {'inspected': files, 'read': recorded_read, 'report_sha256': digest_file(report_path) if text else None}


DECISIONS_HEADER = ('# Decisões e restrições do episódio\n\n'
                    'Registro append-only. Gravar aqui, na hora, toda decisão do usuário, restrição e exceção. '
                    'Sobrevive à compactação do contexto: reler antes de continuar.\n\n')
NOTES_HEADER = ('# Pendências e avaliações do episódio\n\n'
                'Registro append-only. Não é insumo de nenhuma etapa: não invalida aprovações. '
                'O que muda o filme vai para DECISOES.md.\n\n')


def decide(root, slug, text, kind='decisao'):
    """Decisões são insumo da direção e a reabrem; pendências e avaliações só acompanham o episódio."""
    folder = episodios.resolve(root, slug)
    if not (folder / 'episode.json').is_file():
        raise ValueError('Episódio inexistente: ' + str(slug))
    if kind in ('decisao', 'restricao', 'pedido'):
        path, header, prefix = folder / 'DECISOES.md', DECISIONS_HEADER, 'D'
    elif kind in ('pendencia', 'avaliacao'):
        path, header, prefix = folder / 'PENDENCIAS.md', NOTES_HEADER, 'P'
    else:
        raise ValueError('tipo deve ser decisao, restricao, pedido, pendencia ou avaliacao.')
    if len(text.strip()) < 8:
        raise ValueError('Descreva a decisão com clareza.')
    if not path.exists():
        path.write_text(header, encoding='utf-8')
    used = re.findall(rf'^- {prefix}(\d{{3,}}) \[', path.read_text(encoding='utf-8'), re.M)
    key = f'{prefix}{max(map(int, used), default=0) + 1:03d}'
    with path.open('a', encoding='utf-8') as out:
        out.write(f'- {key} [{kind}] {now()[:10]}: {text.strip()}\n')
    print(f'Registrado {key} em {path.name}.')


def fit_decisions(text, limit=6000, name='DECISOES.md'):
    """Encurta cada decisão quando o conjunto é longo; nenhuma some, inclusive as mais recentes."""
    if len(text) <= limit:
        return text
    entries = re.split(r'\n(?=- [DP]\d{3,} )', text)
    size = max(150, limit // len(entries))
    short = [e if len(e) <= size else e[:size].rstrip() + ' […]' for e in entries]
    return '\n'.join(short) + f'\n(Registros com […] foram encurtados: ler o texto completo em {name}.)'


def context(root, slug=None):
    """Resumo curto para retomar após compactação ou nova sessão: decisões, pendências e regras que não podem se perder."""
    root = Path(root)
    episodes = [d for d in episodios.discover(root) if (d / 'DECISOES.md').is_file()]
    if slug:
        target = episodios.resolve(root, slug)
    elif episodes:
        target = max(episodes, key=lambda d: max((d / n).stat().st_mtime if (d / n).exists() else 0 for n in
                                                 ('DECISOES.md', 'PENDENCIAS.md', 'production-state.json')))
    else:
        return 'Nenhum episódio com DECISOES.md. Regras: PRODUCAO.md.'
    ident = episodios.episode_id(root, target)
    lines = [f'CONTEXTO DO EPISÓDIO {ident} (reler decisões antes de agir; STYLE.md e regras valem inteiros):']
    decisions = target / 'DECISOES.md'
    if decisions.exists():
        lines.append(fit_decisions(decisions.read_text(encoding='utf-8').split('\n\n', 2)[-1].strip()))
    notes = target / 'PENDENCIAS.md'
    if notes.exists():
        lines.append('Pendências e avaliações:')
        lines.append(fit_decisions(notes.read_text(encoding='utf-8').split('\n\n', 2)[-1].strip(), 3000, notes.name))
    try:
        p = Pipeline(root, ident)
        # Um só memo: cada etapa é conferida uma vez. Sem ele, o hook ultrapassa seu tempo limite.
        memo = {}
        for sid in p.by_id:
            p.inspect(sid, memo)
        pending = [f"{sid}={memo[sid]['status']}" for sid in p.by_id if memo[sid]['status'] != 'passed']
        lines.append('Etapas não concluídas: ' + (', '.join(pending[:12]) or 'nenhuma'))
        waits = [s for s in p.by_id if memo[s]['status'] == 'pending-human']
        if waits:
            lines.append('AGUARDA HUMANO (não aprovar): ' + ', '.join(waits))
    except (ValueError, OSError, KeyError):
        lines.append('Estado do episódio ilegível; rodar status.')
    lines.append('Inegociáveis: Lemo somente leitura; FPS e invariantes do STYLE.md; tratamento antes do demo; português brasileiro no vídeo e na documentação técnica; nunca registrar inspeção ou audição que não ocorreu; storyboard pedido exige aprovação do usuário.')
    return '\n'.join(lines)


def new_episode(root, slug, perfil=None, momentos=None):
    """Cria episodios/<slug>/ no primeiro nível (a pasta episodios/ é criada se faltar). Nunca sobrescreve."""
    root = Path(root)
    episodios.check_slug(slug)
    momentos_row = None
    if momentos:
        from catalogo import momentos_prepare
        momentos_row = momentos_prepare(root, momentos)
        if perfil not in (None, 'short-vertical'):
            raise ValueError('Momentos Históricos usa o perfil short-vertical.')
        perfil = 'short-vertical'
    target = episodios.base(root) / slug
    if target.exists() or target.is_symlink():
        raise ValueError('Pasta já existe; nenhum arquivo sobrescrito.')
    if episodios.base(root).exists() and not episodios.base(root).is_dir():
        raise ValueError('episodios existe, mas não é uma pasta.')
    # Conferir tudo antes de criar pastas: um erro não pode deixar o episódio pela metade.
    channel = read_json(root / 'config/canal.json')
    if channel.get('production_ready', True) is not True:
        raise ValueError('Canal configurado, mas integração de produção ainda pendente; nenhum episódio criado.')
    manifest = read_json(root / 'config/pipeline-template.json')
    perfil = perfil or channel['perfil_padrao']
    if perfil not in channel['perfis']:
        raise ValueError('Perfil desconhecido: ' + perfil + '. Disponíveis: ' + ', '.join(channel['perfis']))
    episodios.base(root).mkdir(exist_ok=True)  # checkout novo: só aqui, depois de toda a validação
    target.mkdir()
    for name in ('src', 'tools', 'audio', 'validation', 'stills', 'logs'):
        (target / name).mkdir()
    # fps fica nulo de propósito: o FPS é o do estilo e o preflight exige a citação.
    params = {k: channel['perfis'][perfil][k] for k in ('width', 'height', 'preferred_duration', 'duration_range')}
    params.update({k: channel[k] for k in ('voice', 'rate', 'pitch', 'outro_duration', 'lufs')})
    params['voice_provider'] = channel.get('voice_provider', 'edge')
    if 'elevenlabs' in channel:
        params['elevenlabs'] = channel['elevenlabs']
    params.update(fps=None, fps_evidence=None)
    if params['voice_provider'] != 'edge':
        # O gerador do Edge só é insumo de quem usa o Edge.
        for step in manifest['steps']:
            if step['id'] == 'voice':
                step['inputs'] = [i for i in step['inputs'] if not i.endswith('core/tts/tts_zh.py')]
    manifest.update(title='', style=None, perfil=perfil, previous_episodes=[], exceptions=[], params=params)
    if momentos_row:
        manifest.update(title=momentos_row['Título'], style='hd-2d', serie={'id': 'momentos-historicos', 'episodio': momentos})
        # A identidade editorial do episódio participa da direção sem consumir o catálogo mutável.
        for step in manifest['steps']:
            if step['id'] == 'direction' and 'cache' in step:
                step['cache'].setdefault('manifest', []).append('serie')
    atomic_json(target / 'episode.json', manifest)
    atomic_json(target / 'production-state.json', {'schema_version': 1, 'steps': {}, 'updated_at': now()})
    atomic_json(target / 'lines.json', [])
    if manifest.get('pipeline_revision', 0) >= 9:
        from yt_script import PLAN, blank_plan
        atomic_json(target / PLAN, blank_plan())
    (target / 'DECISOES.md').write_text(DECISIONS_HEADER, encoding='utf-8')
    if momentos_row:
        decide(root, slug, 'Série Momentos Históricos; ID ' + momentos + '; acontecimento: ' + momentos_row['Acontecimento'] +
               '; título: ' + momentos_row['Título'] + '; fontes iniciais: ' + momentos_row['Fontes'] +
               '. Vídeo e documentos técnicos em português brasileiro. Diretrizes da série registradas na criação '
               '(fonte: MOMENTOS-HISTORICOS.md):\n\n' + momentos_row['_diretrizes'], 'pedido')
        from catalogo import momentos_sync
        momentos_sync(root)
    print('Criado ' + str(target) + '. Preencha o brief, tratamento, falas e scripts autorais antes de executar.')


MIN_PYTHON = (3, 9)
# Módulos que o doctor procura; requirements/base.txt e requirements/edge.txt declaram os pacotes correspondentes.
REQUIRED_MODULES = ('numpy', 'scipy', 'soundfile', 'PIL', 'faster_whisper')
EDGE_MODULES = ('edge_tts',)


def version_tuple(text):
    """(maior, menor) de "Python 3.11.9" ou "v24.13.0"; None se não reconhecer."""
    match = re.search(r'(\d+)\.(\d+)', text or '')
    return (int(match.group(1)), int(match.group(2))) if match else None


def doctor(root, provider=None):
    """Diagnóstico somente leitura do ambiente resolvido por tools/ambiente.py; não instala nem baixa nada."""
    root = Path(root)
    if provider is None:
        channel = root / 'config/canal.json'
        provider = read_json(channel).get('voice_provider', 'edge') if channel.is_file() else 'edge'
    checks = []
    try:
        config, resolved = ambiente.load(root)
    except ValueError as exc:
        print(json.dumps({'checks': [{'item': 'ambiente (config/ambiente.local.json ou LEMO_OPUSCAR_HOME)', 'ok': False,
                                      'detail': str(exc)}],
                          'note': 'Não instala nem testa render, rede TTS ou carregamento dos modelos.'},
                         ensure_ascii=False, indent=2))
        return 1
    lib = Path(config['lemo_root'])
    for warning in resolved['avisos']:
        checks.append({'item': 'LEMO_OPUSCAR_HOME × lemo_root', 'ok': True, 'detail': 'aviso: ' + warning})
    checks.append({'item': 'lemo_root (pasta)', 'ok': lib.is_dir(), 'origem': resolved['fonte']['lemo_root'],
                   'detail': 'Pasta encontrada.' if lib.is_dir() else 'Pasta inexistente: ' + str(lib)})
    for name in ('AGENTS.md', 'DIRECTOR.md', 'TECHNIQUE.md', 'core/render/video.mjs',
                 'output/CATALOGO-ESTILOS-E-SE.md', 'output/QUALITY-GUIDELINES-E-SE.md'):
        checks.append({'item': name, 'ok': (lib / name).is_file()})
    for name in ('python', 'node', 'ffmpeg'):
        command = config.get(name, '')
        try:
            flag = '-version' if name == 'ffmpeg' else '--version'
            result = subprocess.run([ambiente.locate(command) or command, flag], capture_output=True, text=True,
                                    encoding='utf-8', errors='replace', timeout=10)
            checks.append({'item': name, 'ok': result.returncode == 0, 'origem': resolved['fonte'][name],
                           'version': (result.stdout + result.stderr).splitlines()[0]})
        except (OSError, subprocess.SubprocessError, IndexError) as exc:
            checks.append({'item': name, 'ok': False, 'detail': str(exc)})
    # Versões mínimas sustentadas pelo código/pacotes: Python 3.9 (is_relative_to e união de dicionários, verificados por análise
    # estática; os testes só rodaram em versões mais novas) e o `engines.node` do package.json do Lemo, quando declarado.
    by_item = {c['item']: c for c in checks}
    if by_item.get('python', {}).get('ok'):
        found = version_tuple(by_item['python']['version'])
        checks.append({'item': f'python >= {MIN_PYTHON[0]}.{MIN_PYTHON[1]}', 'ok': found is None or found >= MIN_PYTHON,
                       'detail': by_item['python']['version']})
    try:
        required = re.search(r'>=\s*(\d+)', str(read_json(lib / 'package.json').get('engines', {}).get('node', '')))
    except (OSError, ValueError, AttributeError):
        required = None
    if required and by_item.get('node', {}).get('ok'):
        found = version_tuple(by_item['node']['version'])
        checks.append({'item': f'node >= {required.group(1)} (engines do Lemo)',
                       'ok': found is None or found[0] >= int(required.group(1)), 'detail': by_item['node']['version']})
    ff = Path(ambiente.locate(config.get('ffmpeg', '')) or config.get('ffmpeg', ''))
    checks.append({'item': 'ffprobe (ao lado do ffmpeg)',
                   'ok': ff.with_name('ffprobe.exe' if os.name == 'nt' else 'ffprobe').is_file()})
    wanted = list(REQUIRED_MODULES) + (list(EDGE_MODULES) if provider == 'edge' else [])
    script = f'import importlib.util,json; print(json.dumps({{n:importlib.util.find_spec(n) is not None for n in {wanted!r}}}))'
    try:
        result = subprocess.run([ambiente.locate(config['python']) or config['python'], '-B', '-c', script], capture_output=True,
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
    explicit = config.get('browser')  # opcional: sem caminho, procura o Chromium do Playwright
    checks.append({'item': 'browser (presença; sem execução)',
                   'ok': Path(explicit).is_file() if explicit else bool(browsers)})
    checks.append({'item': 'playwright-core', 'ok': (lib / 'node_modules/playwright-core/package.json').exists()})
    print(json.dumps({'checks': checks, 'note': 'Não instala nem testa render, rede TTS ou carregamento dos modelos.'}, ensure_ascii=False, indent=2))
    return 0 if all(c['ok'] for c in checks) else 1


def backup(p):
    dest = p.root / 'backups' / (p.episode_id.replace('/', '__') + '-' + dt.datetime.now().strftime('%Y%m%d-%H%M%S') + '-' + uuid.uuid4().hex[:6] + '.zip')
    dest.parent.mkdir(exist_ok=True)
    count = 0
    with zipfile.ZipFile(dest, 'x', compression=zipfile.ZIP_DEFLATED) as archive:
        for source in sorted(p.episode.rglob('*')):
            if source.is_file() and source.name != '.production.lock':
                if not inside(source, p.episode):
                    raise ValueError('Backup recusou symlink externo: ' + str(source))
                archive.write(source, source.relative_to(p.episode)); count += 1
    print(f'Backup completo: {dest} ({count} arquivos). Cópia local; mantenha também backup em outro dispositivo.')


def select_channel_root(root, channel=None):
    """Canal omitido conserva a raiz e os contratos existentes do E SE."""
    root = Path(root).resolve()
    if channel is None or channel == 'ese':
        return root
    if not isinstance(channel, str) or not SAFE_ID.fullmatch(channel):
        raise ValueError('ID de canal inválido.')
    candidate = (root / 'canais' / channel).resolve()
    if not inside(candidate, root) or candidate == root:
        raise ValueError('Canal deve ficar dentro da pasta canais/.')
    config = candidate / 'config/canal.json'
    if not inside(config.resolve(), candidate) or not config.is_file():
        raise ValueError('Canal inexistente ou configuração fora de sua pasta: ' + channel)
    if read_json(config).get('channel_id') != channel:
        raise ValueError('channel_id não corresponde ao canal selecionado.')
    return candidate


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--root', type=Path, default=ROOT)
    sub = parser.add_subparsers(dest='action', required=True)
    sub.add_parser('doctor')
    sub.add_parser('list')
    new = sub.add_parser('new'); new.add_argument('episode'); new.add_argument('--perfil')
    new.add_argument('--momentos', help='ID editorial de MOMENTOS-HISTORICOS.md; não duplica episódio vinculado')
    mom = sub.add_parser('momentos', help='acompanhar Momentos Históricos sem iniciar produção')
    mom.add_argument('operation', choices=('status', 'sync', 'check'), default='status', nargs='?')
    mom.add_argument('--importar-historico', action='store_true', help='importar entregas históricas com hashes conferidos')
    ctx = sub.add_parser('contexto'); ctx.add_argument('episode', nargs='?')
    dec = sub.add_parser('decidir'); dec.add_argument('episode'); dec.add_argument('texto')
    dec.add_argument('--tipo', default='decisao')
    est = sub.add_parser('estudo-demo'); est.add_argument('episode')
    ras = sub.add_parser('rastreio', help='confere arquivos consumidos e não declarados'); ras.add_argument('episode')
    fol = sub.add_parser('folha'); fol.add_argument('episode')
    fol.add_argument('--video'); fol.add_argument('--tempos'); fol.add_argument('--a-cada', type=float)
    fol.add_argument('--imagens'); fol.add_argument('--nome', default='folha')
    fol.add_argument('--largura', type=int, default=270); fol.add_argument('--colunas', type=int)
    for name in ('status', 'run', 'approve', 'backup'):
        command = sub.add_parser(name); command.add_argument('episode')
        if name in ('status', 'run'):
            command.add_argument('--json', action='store_true',
                                 help='saída em JSON: status e run --dry-run imprimem a lista de etapas; run imprime um objeto de resultado')
        if name in ('run', 'approve'):
            command.add_argument('stage')
        if name == 'run':
            command.add_argument('--dry-run', action='store_true')
        if name == 'approve':
            command.add_argument('--note', required=True)
            command.add_argument('--inspected', default='', help='globs separados por ; dos arquivos realmente abertos')
            command.add_argument('--read', default='', help='guias lidos, separados por ;')
            command.add_argument('--human', action='store_true', help='SOMENTE o usuário: aprovação perceptual humana')
    for command in sub.choices.values():
        command.add_argument('--canal', metavar='ID', help='Canal explícito; omitido mantém E SE.')
    args = parser.parse_args()
    root = select_channel_root(args.root, args.canal)
    if args.action == 'momentos':
        from catalogo import momentos_read, momentos_sync, momentos_summary
        if args.importar_historico and args.operation != 'sync':
            raise ValueError('--importar-historico exige momentos sync.')
        if args.operation == 'sync':
            result = momentos_sync(root, import_history=args.importar_historico)
        else:
            _, rows = momentos_read(root)
            result = momentos_summary(rows)
            if args.operation == 'check':
                from catalogo import momentos_links
                momentos_links(root, rows)
                for row in rows:
                    if row['Status'] in ('PRODUZIDO', 'PUBLICADO'):
                        from catalogo import momentos_path, momentos_proof
                        if row['Manifesto'] == '—' or not momentos_proof(root, row, momentos_path(root, row['Manifesto']).parent):
                            raise ValueError('Evidência de conclusão inválida: ' + row['ID'])
                result['check'] = 'ok'
        print(json.dumps(result, ensure_ascii=False))
        return 0
    if args.action == 'doctor':
        return doctor(root)
    if args.action == 'new':
        new_episode(root, args.episode, args.perfil, args.momentos); return 0
    if args.action == 'contexto':
        print(context(root, args.episode)); return 0
    if args.action == 'decidir':
        decide(root, args.episode, args.texto, args.tipo); return 0
    if args.action == 'folha':
        from folha import make
        split = lambda v: [x.strip() for x in (v or '').split(';') if x.strip()]
        if not args.video and not args.imagens:
            raise ValueError('folha: informe --video ou --imagens.')
        make(Pipeline(root, args.episode), args.nome, video=args.video,
             times=[float(t) for t in split(args.tempos)] or None, every=args.a_cada,
             images=split(args.imagens) or None, width=args.largura, columns=args.colunas)
        return 0
    if args.action == 'estudo-demo':
        from tecnico import estudo_demo
        with lock(Pipeline(root, args.episode).episode):
            estudo_demo(Pipeline(root, args.episode))
        return 0
    if args.action == 'rastreio':
        from tecnico import traceability
        with lock(Pipeline(root, args.episode).episode):
            traceability(Pipeline(root, args.episode))
        return 0
    if args.action == 'list':
        # Identificador = caminho relativo a episodios/ (primeiro nível: o slug); agrupamentos aninhados entram.
        for folder in episodios.discover(root):
            ident = episodios.episode_id(root, folder)
            try:
                data = read_json(folder / 'episode.json')
            except (OSError, ValueError) as exc:
                print(json.dumps({'episode': ident, 'erro': 'episode.json ilegível: ' + exc.__class__.__name__}, ensure_ascii=False))
                continue
            print(json.dumps({'episode': ident, 'title': data.get('title'),
                              'style': data.get('style'), 'editorial_order': data.get('editorial_order')}, ensure_ascii=False))
        return 0
    if args.action == 'run' and args.json and not args.dry_run:
        return run_json(root, args)  # inclui as falhas anteriores à execução, no mesmo formato
    p = Pipeline(root, args.episode)
    if args.action == 'status' or (args.action == 'run' and args.dry_run):
        ids = p.order([args.stage]) if args.action == 'run' else p.order(list(p.by_id))
        memo = {}
        results = [p.inspect(s, memo) for s in ids]
        if args.json:
            print(json.dumps(results, ensure_ascii=False, indent=2))
            return 0
        # Saída curta: uma linha com o que passou e uma por etapa não concluída (motivo resumido).
        done = [r['id'] for r in results if r['status'] == 'passed']
        print('passed: ' + (', '.join(done) or 'nenhuma'))
        for r in results:
            if r['status'] != 'passed':
                print(f"{r['status']}: {r['id']} — {r['reason'][:140]}")
        return 0
    with lock(p.episode):
        # Reload after locking, in case another process updated the checkpoint.
        p = Pipeline(root, args.episode)
        if args.action == 'run':
            p.run(args.stage)
        elif args.action == 'approve':
            split = lambda v: [x.strip() for x in v.split(';') if x.strip()]
            status = p.approve(args.stage, args.note, split(args.inspected), split(args.read), args.human)
            detail = {'passed': '', 'review-pending': ' (arquivo pronto; revisão final PENDENTE)',
                      'agent-reviewed': ' (inspeção do agente; PENDENTE de aprovação humana)'}
            print('Revisão registrada: ' + args.stage + detail[status])
        elif args.action == 'backup':
            backup(p)
    if args.action in ('run', 'approve'):
        result = momentos_after(root, p)
        if result:
            print('Momentos Históricos: catálogo sincronizado; próximo pendente: ' +
                  (result['proximo']['ID'] if result['proximo'] else 'nenhum'))
    return 0


def momentos_after(root, p):
    """Sincroniza MOMENTOS-HISTORICOS.md se o episódio estiver vinculado; devolve o resumo ou None."""
    series = p.manifest.get('serie', {})
    catalog = root / 'MOMENTOS-HISTORICOS.md'
    linked = isinstance(series, dict) and series.get('id') == 'momentos-historicos'
    if catalog.is_file():
        # Episódios antigos podem ser vinculados só pela tabela, sem reescrever o manifesto.
        relative = (p.episode / 'episode.json').relative_to(root).as_posix()
        linked = linked or any(relative in [c.strip() for c in line.split('|')]
                               for line in catalog.read_text(encoding='utf-8').splitlines() if line.startswith('| MH-'))
    if not linked:
        return None
    from catalogo import momentos_sync
    return momentos_sync(root)


def run_json(root, args):
    """`run --json` (execução real): um único objeto JSON na saída padrão; código de saída 0 só se tudo passou.

    Campos: episode, stage, ok, steps [{id, status: passed|cached|failed, elapsed_seconds?, log?}], failed_step,
    log, error, momentos. As linhas de progresso não são impressas; o texto do erro também vai para a saída de erro.
    Falhas anteriores à execução (episódio inexistente, manifesto inválido, bloqueio) usam o mesmo formato.
    """
    out = {'episode': str(args.episode), 'stage': args.stage, 'ok': False, 'steps': [],
           'failed_step': None, 'log': None, 'error': None}
    try:
        p = Pipeline(root, args.episode)
        out['episode'] = p.episode_id
        with lock(p.episode):
            p = Pipeline(root, args.episode)
            try:
                out['steps'] = p.run(args.stage, progress=None)
            except StepFailed as exc:
                out.update(steps=exc.results, failed_step=exc.step, log=exc.log)
                raise
        out['ok'] = True
        result = momentos_after(root, p)
        if result:
            out['momentos'] = {'sincronizado': True, 'proximo': result['proximo']['ID'] if result['proximo'] else None}
    except (ValueError, OSError, KeyError, json.JSONDecodeError) as exc:
        out['error'] = str(exc)
        if out['steps'] and not out['failed_step']:  # a etapa passou; falhou depois (catálogo)
            out['error'] = 'Etapas concluídas, mas a sincronização do catálogo falhou: ' + str(exc)
        print('ERRO: ' + out['error'], file=sys.stderr)
    out['ok'] = out['ok'] and out['error'] is None
    print(json.dumps(out, ensure_ascii=False, indent=2))
    return 0 if out['ok'] else 1


if __name__ == '__main__':
    try:
        sys.exit(main())
    except (ValueError, OSError, KeyError, json.JSONDecodeError) as exc:
        print('ERRO: ' + str(exc), file=sys.stderr)
        sys.exit(1)
