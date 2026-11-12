"""Plano temporal do Capítulo 5 (fonte única para timeline, storyboard e roteiro editável): 120 BPM, 11 cenas cortadas em meio compasso,
110 s com a vinheta em 107 s, âncora de início de cada fala e quem fala."""
T_TOTAL, O_T0, FPS, BPM = 110.0, 107.0, 30, 120
BOUNDS = [0, 10, 20, 29, 37, 45, 55, 65, 78, 86, 97, 110]
TITLES = ['AS CICATRIZES', 'A FENDA INCOMUM', 'DUAS CAMADAS', 'A LUZ DE IGNIRA', 'A TRAVESSIA', 'O AVESSO', 'EXPLORAÇÃO',
          'OS ESPECTROS', 'A FENDA SE FECHA', 'A FUGA', 'A PAREDE FINA']
ANCHOR = {'l01': 0.6, 'nara1': 5.0, 'thessa1': 7.3, 'l02': 10.5, 'iros1': 20.4, 'iros2': 22.5, 'nara2': 26.3, 'l03': 29.3, 'ignira1': 33.5,
          'kael1': 37.2, 'thessa2': 40.3, 'l04': 46.0, 'ignira2': 51.0, 'iros3': 55.6, 'nara3': 58.8, 'thessa3': 61.4, 'l05': 65.5,
          'thessa4': 68.7, 'nara4': 71.0, 'ignira3': 73.4, 'iros4': 78.2, 'thessa5': 81.0, 'kael2': 83.35, 'l06': 93.3, 'iros5': 97.2,
          'iros6': 100.2, 'l07': 102.7}
QUESTION = 'l07'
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
