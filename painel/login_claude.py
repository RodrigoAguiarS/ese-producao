"""Login oficial do Claude Code aberto pelo painel: `claude auth login --claudeai`.

O Claude Code abre o navegador e guarda o próprio login; o painel não vê nem guarda a credencial. Se o site mostrar um
código, o painel só o repassa ao processo.
"""
import os
import re
import subprocess
import threading
from pathlib import Path

from sessao_claude import agrupar, ambiente, executavel

PRAZO = 600
ENDERECO = re.compile(r'https://(?:[\w-]+\.)*(?:claude\.ai|claude\.com|anthropic\.com)/\S+(?=\s)')
FALHA = 'O login não foi concluído. Tente entrar de novo.'


class Login:
    def __init__(self, engine, comando=None):
        self.engine, self.comando, self.trava = Path(engine), comando, threading.RLock()
        self.proc = self.fechar_grupo = None
        self.estado, self.endereco, self.erro = 'parado', None, None

    def situacao(self):
        with self.trava:
            return {'estado': self.estado, 'endereco': self.endereco, 'erro': self.erro}

    def entrar(self):
        with self.trava:
            if self.estado != 'aguardando':
                self.proc = subprocess.Popen(
                    (self.comando or executavel()) + ['auth', 'login', '--claudeai'], cwd=self.engine, env=ambiente(),
                    stdin=subprocess.PIPE, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, bufsize=0,
                    creationflags=getattr(subprocess, 'CREATE_NO_WINDOW', 0))
                self.fechar_grupo = agrupar(self.proc)
                self.estado, self.endereco, self.erro = 'aguardando', None, None
                threading.Thread(target=self.ler, args=(self.proc,), daemon=True).start()
                relogio = threading.Timer(PRAZO, self.parar, (self.proc, 'falhou', 'O prazo de 10 minutos para entrar '
                                                              'acabou. Tente entrar de novo.'))
                relogio.daemon = True
                relogio.start()
            return self.situacao()

    def ler(self, proc):
        saida = b''
        while bloco := os.read(proc.stdout.fileno(), 4096):  # o pedido do código não termina em quebra de linha
            saida = (saida + bloco)[-20000:]
            achado = ENDERECO.search(saida.decode('utf-8', 'replace'))
            with self.trava:
                if achado and proc is self.proc:
                    self.endereco = achado[0]
        codigo = proc.wait()
        proc.stdout.close()
        with self.trava:
            if proc is not self.proc or self.estado != 'aguardando':
                return
            self.endereco = None
            if codigo == 0:
                self.estado = 'concluido'
            else:
                self.estado = 'falhou'
                self.erro = ('O código não foi aceito. Entre de novo para receber outro.'
                             if b"code wasn't accepted" in saida else FALHA)

    def codigo(self, valor):
        valor = valor.strip() if isinstance(valor, str) else ''
        if not re.fullmatch(r'[\w#.~+/=-]{4,2000}', valor, re.A):
            raise ValueError('Cole o código inteiro mostrado pelo site do Claude.')
        with self.trava:
            if self.estado != 'aguardando':
                raise ValueError('Esse login já terminou. Comece outro.')
            try:
                self.proc.stdin.write(valor.encode('ascii') + b'\n')
            except OSError:
                raise ValueError(FALHA) from None
        return self.situacao()

    def cancelar(self):
        return self.parar(self.proc, 'parado', None)

    def parar(self, proc, estado, erro):
        with self.trava:
            if proc is self.proc and self.estado == 'aguardando':
                self.estado, self.endereco, self.erro = estado, None, erro
                if self.fechar_grupo:
                    self.fechar_grupo()
                else:
                    proc.kill()
        return self.situacao()
