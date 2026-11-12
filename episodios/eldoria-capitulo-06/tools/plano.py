"""Plano temporal do Capítulo 6 (fonte única para timeline, storyboard e roteiro editável): 120 BPM, 11 cenas cortadas em meio compasso,
110 s com a vinheta em 107 s, âncora de início de cada fala e quem fala."""
T_TOTAL, O_T0, FPS, BPM = 110.0, 107.0, 30, 120
BOUNDS = [0, 9, 18, 26, 34, 45, 54, 66, 77, 87, 97, 110]
TITLES = ['O RETORNO', 'A HORA VERMELHA', 'O VALE VERMELHO', 'A DECISÃO', 'VAU-DO-FERRO', 'ALÉM DA PONTE', 'A PONTE',
          'O CÉU ESCURECE', 'IGNIRA CONTRA A COROA', 'ENTRE AS SOMBRAS', 'O ROSTO DA AMEAÇA']
ANCHOR = {'l01': 0.5, 'nara1': 9.3, 'iros1': 12.4, 'l02': 15.0, 'iros2': 18.4, 'kael1': 22.0, 'kael2': 26.4, 'nara2': 29.9, 'thessa1': 31.8,
          'l03': 34.4, 'kael3': 38.7, 'thessa2': 40.7, 'nara3': 45.4, 'iros3': 48.6, 'thessa3': 54.6, 'kael4': 60.2, 'l04': 62.6,
          'l05': 66.6, 'l06': 71.2, 'iros4': 74.5, 'nara4': 77.4, 'kael5': 80.1, 'kael6': 84.6, 'l07': 87.4, 'iros5': 90.5, 'thessa4': 94.3,
          'kael7': 97.3, 'l08': 102.4}
QUESTION = 'l08'
OFFSCREEN = set()
# A caixa muda de Ignira ("…", sem voz, fora do .srt) é calculada em make_timeline.py: logo depois da legenda de kael7, 2,0 s (timeline.json → silent_box).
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
