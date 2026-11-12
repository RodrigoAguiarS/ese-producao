"""Plano temporal do Capítulo 7 (fonte única para timeline, storyboard e roteiro editável): 120 BPM, 11 cenas cortadas em meio compasso,
115 s com a vinheta em 112 s, âncora de início de cada fala e quem fala. As falas só de texto de Aurin ficam em falas-texto.json."""
T_TOTAL, O_T0, FPS, BPM = 115.0, 112.0, 30, 120
BOUNDS = [0, 9, 17, 27, 36, 45, 54, 62, 74, 87, 98, 115]
TITLES = ['A MANHÃ FRIA', 'A PERGUNTA SEM RESPOSTA', 'O FRISO', 'A PASSAGEM', 'O SINAL', 'O MONUMENTO', 'MIL ANOS',
          'AURIN E O AVESSO', 'O SACRIFÍCIO', 'A CONFIRMAÇÃO', 'ELA AINDA ESPERA']
ANCHOR = {'l01': 0.2, 'iros1': 4.4, 'thessa1': 7.1, 'kael1': 9.4, 'kael2': 13.2, 'l02': 17.2, 'iros2': 21.45, 'iros3': 25.1,
          'nara1': 27.6, 'kael3': 34.0, 'l03': 36.4, 'nara2': 40.2, 'thessa2': 42.9, 'iros4': 45.6, 'kael4': 48.2, 'l04': 50.7,
          'kael5': 54.5, 'l05': 57.0, 'l06': 62.5, 'l07': 70.6, 'l08': 80.0, 'l09': 84.2, 'kael6': 87.6, 'ignira1': 92.3, 'kael7': 95.5,
          'iros5': 98.4, 'nara3': 101.2, 'ignira2': 104.0, 'l10': 107.2}
QUESTION = 'l10'
OFFSCREEN = set()
NS = len(BOUNDS) - 1


def speaker(k):
    for s in ('kael', 'nara', 'iros', 'thessa', 'ignira'):
        if k.startswith(s):
            return s
    return 'narrador'


def scene_of(t):
    for i in range(NS):
        if BOUNDS[i] <= t < BOUNDS[i + 1]:
            return i + 1
    return NS
