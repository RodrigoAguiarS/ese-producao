"""Plano temporal do Capítulo 8 (fonte única para timeline, storyboard e roteiro editável): 120 BPM, 11 cenas cortadas em meio compasso,
115 s com a vinheta em 112 s, âncora de início de cada fala e quem fala. Ignira não fala neste capítulo."""
T_TOTAL, O_T0, FPS, BPM = 115.0, 112.0, 30, 120
BOUNDS = [0, 9, 19, 29, 39, 48, 62, 72, 81, 91, 100, 115]
TITLES = ['O QUE ESTAMOS SALVANDO', 'OS REGISTROS', 'OS SINAIS', 'O CONFRONTO', 'A LINHAGEM', 'PEDAÇOS DAQUELA NOITE',
          'O CONFLITO', 'NARA ENTRE OS DOIS', 'O MAPA', 'THESSA GUIA', 'RUMO AO NORTE']
ANCHOR = {'l01': 0.3, 'kael1': 5.0, 'iros1': 9.1, 'l02': 11.6, 'iros2': 15.15, 'l03': 19.3, 'iros3': 22.5, 'nara1': 26.3,
          'kael2': 29.15, 'thessa1': 31.83, 'l04': 33.7, 'kael3': 37.1, 'thessa2': 39.1, 'thessa3': 42.3,
          'thessa4': 48.4, 'l05': 52.6, 'thessa5': 55.7, 'kael4': 57.9, 'thessa6': 60.1,
          'thessa7': 62.3, 'kael5': 65.9, 'thessa8': 69.2, 'kael6': 72.15, 'nara2': 74.05, 'nara3': 76.85,
          'iros4': 81.3, 'iros5': 84.3, 'kael7': 88.2, 'thessa9': 91.4, 'kael8': 95.8, 'l06': 100.6, 'l07': 107.2}
QUESTION = 'l07'
OFFSCREEN = set()
NS = len(BOUNDS) - 1
# momentos-chave usados também pelo áudio e pela timeline (silêncios reais)
LIE_SILENCE = (32.65, 33.65)     # depois de "Não."
HOLE_SILENCE = (58.95, 60.05)     # o rasgo, entre "Salvar quem?" e "Eu não sei."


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
