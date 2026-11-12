"""Plano temporal do Capítulo 4 (fonte única para timeline, storyboard e roteiro editável): 120 BPM, 10 cenas cortadas em compasso
ou meio compasso, 105 s com a vinheta em 102 s, âncora de início de cada fala e quem fala."""
T_TOTAL, O_T0, FPS, BPM = 105.0, 102.0, 30, 120
BOUNDS = [0, 9, 19, 27, 39, 48, 56, 64, 80, 89, 105]
TITLES = ['A ESTRADA VERMELHA', 'PEDRARRUBRA', 'O ALERTA', 'THESSA', 'ELA RECONHECE IGNIRA', 'A LUZ VERMELHA', 'O ATAQUE',
          'A BATALHA DA MURALHA', 'O SÍMBOLO', 'OS QUATRO']
ANCHOR = {'l01': 1.8, 'iros1': 6.7, 'l02': 9.4, 'l03': 19.3, 'thessa1': 23.8, 'thessa2': 30.8, 'kael1': 33.9, 'thessa3': 35.9,
          'thessa4': 39.65, 'kael2': 42.5, 'thessa5': 45.95, 'l04': 48.3, 'iros2': 51.9, 'l05': 56.3, 'thessa6': 60.9,
          'l06': 64.4, 'iros3': 72.4, 'l07': 75.6, 'iros4': 82.4, 'nara1': 86.4, 'thessa7': 89.3, 'l08': 94.9, 'l09': 97.96}
QUESTION = 'l09'
OFFSCREEN = {'thessa1'}   # voz fora de quadro: retrato em silhueta


def speaker(k):
    for s in ('kael', 'nara', 'iros', 'thessa'):
        if k.startswith(s):
            return s
    return 'narrador'


def scene_of(t):
    for i in range(10):
        if BOUNDS[i] <= t < BOUNDS[i + 1]:
            return i + 1
    return 10
