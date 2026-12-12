"""Etapa voice dos episódios novos: a mesma geração de tools/voz.py, com o teto de gasto fora da identidade da etapa.

O teto (`params.voice_max_new_characters`) limita quantos caracteres novos uma execução pode enviar ao ElevenLabs; não altera
o áudio. Em `params.elevenlabs` ele entraria em cache.params, e voltar a zero depois do lote refaria voz, timeline, som e provas
com resultado idêntico. Por isso fica em uma chave própria, que o template não declara em cache.params.

Episódios criados antes continuam chamando tools/voz.py com `params.elevenlabs.max_new_characters`; voz.py não muda.
"""
from __future__ import annotations

import argparse
import subprocess
import sys
from pathlib import Path

import voz

CHAVE = 'voice_max_new_characters'
CHAVE_ANTIGA = 'params.elevenlabs.max_new_characters'


def com_teto(params):
    """Cópia de params com o teto no lugar que voz.py lê; o episode.json não é alterado."""
    cfg = params.get('elevenlabs') or {}
    if isinstance(cfg, dict) and cfg.get('max_new_characters', 0) != 0:
        raise ValueError(f'Neste episódio o teto fica em params.{CHAVE}; deixar {CHAVE_ANTIGA} em 0 '
                         '(ela participa da identidade da voz e refaria as etapas seguintes).')
    limit = params.get(CHAVE, 0)
    if type(limit) is not int or limit < 0:
        raise ValueError(f'{CHAVE} deve ser inteiro não negativo.')
    return {**params, 'elevenlabs': {**cfg, 'max_new_characters': limit}} if isinstance(cfg, dict) else params


def generate(root, episode, plan_only=False):
    """voz.generate inteiro (validações, cache, Edge); só o ramo do ElevenLabs recebe o teto da chave própria."""
    original = voz.generate_elevenlabs

    def elevenlabs(root, episode, params, lines, env, plan_only=False):
        return original(root, episode, com_teto(params), lines, env, plan_only)

    voz.generate_elevenlabs = elevenlabs
    try:
        return voz.generate(root, episode, plan_only)
    except ValueError as exc:
        raise ValueError(str(exc).replace(f'definir {CHAVE_ANTIGA}', f'definir params.{CHAVE}')) from exc
    finally:
        voz.generate_elevenlabs = original


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--root', type=Path, required=True)
    parser.add_argument('--episode', type=Path, required=True)
    parser.add_argument('--plan', action='store_true', help='Mostra consumo ElevenLabs sem gerar áudio nem escrever arquivos.')
    args = parser.parse_args()
    try:
        generate(args.root, args.episode, args.plan)
    except (ValueError, OSError, subprocess.SubprocessError) as exc:
        sys.exit(str(exc))
