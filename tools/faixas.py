"""Separação das faixas de áudio para gravações originais em outra língua (acervo histórico).

Problema (MH-031): a fala original em inglês dentro de `audio/narracao.wav` faz o ASR em português (final-asr) perder o
alinhamento e pular as falas seguintes na faixa de voz isolada (voz × mix < 0,95). Tirar a gravação inteira da narração
quebra a sincronia oficial das legendas, que exige voz audível no início de cada legenda nessa faixa.

Solução: depois de somar a mix, deixar na narração só o início de cada legenda da gravação (de `antes` s antes até
`manter` s depois do t0) e mover o resto da gravação para a faixa de efeitos. A mix não muda (a soma é a mesma); só
muda em que faixa a gravação fica.

Contrato da timeline (o mesmo de MH-003, MH-034, MH-031): `timeline['historic'][nome] = {'t': início no filme,
'win': [a, b] na fonte}` e cada legenda da gravação com `cue['historic'] = nome`.

Uso no `tools/make_audio.py` do episódio, depois de calcular a mix e antes de gravar as faixas:

    sys.path.insert(0, str(next(d for d in Path(__file__).resolve().parents if (d / 'tools/faixas.py').is_file()) / 'tools'))
    from faixas import separar_falas_originais
    voz, efeitos = separar_falas_originais(voz, efeitos, timeline, SR)

e declarar `{root}/tools/faixas.py` nos inputs da etapa `audio`. A etapa `audio-asr` confere o resultado antes da audição.
"""
import numpy as np


def janelas_originais(timeline):
    """[(início, fim, [t0 das legendas])] de cada gravação original, em segundos do filme."""
    result = []
    for name, item in (timeline.get('historic') or {}).items():
        a, b = (float(x) for x in item['win'])
        start = float(item['t'])
        starts = sorted(float(c['t0']) for c in timeline.get('cues', []) if c.get('historic') == name)
        result.append((start, start + (b - a), starts))
    return sorted(result)


def separar_falas_originais(voz, efeitos, timeline, sr, manter=.5, antes=.25):
    """Devolve cópias (voz, efeitos) com cada gravação original movida da voz para os efeitos, exceto o início das legendas.

    `voz` e `efeitos` têm o mesmo número de amostras (mono ou multicanal, eixo 0 = tempo). A soma voz + efeitos é preservada
    amostra a amostra, logo a mix não muda.
    """
    voz = np.array(voz, copy=True)
    efeitos = np.array(efeitos, copy=True)
    if voz.shape != efeitos.shape:
        raise ValueError('Faixas de voz e efeitos com formatos diferentes: ' + f'{voz.shape} × {efeitos.shape}')
    n = len(voz)
    mover = np.zeros(n, bool)
    for start, end, starts in janelas_originais(timeline):
        mover[max(0, round(start * sr)):min(n, round(end * sr))] = True
        for t0 in starts:
            mover[max(0, round((t0 - antes) * sr)):min(n, round((t0 + manter) * sr))] = False
    efeitos[mover] += voz[mover]
    voz[mover] = 0
    return voz, efeitos
