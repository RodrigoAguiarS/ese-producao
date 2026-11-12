"""Plano temporal do Capítulo 9 (fonte única para timeline, storyboard e roteiro editável): 120 BPM, 11 cenas cortadas em meio compasso,
115 s com a vinheta em 112 s, âncora de início de cada fala e quem fala. Ignira fala (três frases)."""
T_TOTAL, O_T0, FPS, BPM = 115.0, 112.0, 30, 120
BOUNDS = [0, 9, 18, 27, 36, 45, 54, 61, 82, 89, 102, 115]
TITLES = ['A TRILHA GELADA', 'A SUBIDA', 'O SANTUÁRIO DE AURIN', 'AS ESTRUTURAS ANTIGAS', 'O BRASEIRO APAGADO', 'A PAREDE CEDE',
          'PREPARAÇÃO', 'A BATALHA DO SANTUÁRIO', 'OS QUATRO NO BRASEIRO', 'O SACRIFÍCIO', 'A ESCOLHA']
ANCHOR = {'l01': 0.3, 'kael1': 4.6, 'thessa1': 9.1, 'nara1': 11.72, 'iros1': 14.88, 'l02': 18.4, 'thessa2': 23.6,
          'l03': 27.3, 'iros2': 30.5, 'thessa3': 33.35, 'l04': 36.9, 'kael2': 40.4, 'nara2': 45.2, 'iros3': 47.4, 'l05': 50.15,
          'thessa4': 54.2, 'kael3': 57.35, 'thessa5': 61.6, 'nara3': 64.0, 'iros4': 67.3, 'kael4': 70.05, 'l06': 72.5, 'thessa6': 76.2,
          'kael5': 78.9, 'l07': 82.9, 'nara4': 86.9, 'ignira1': 89.4, 'thessa7': 92.7, 'ignira2': 95.7, 'kael6': 98.8,
          'ignira3': 102.4, 'l08': 107.4}
QUESTION = 'l08'
OFFSCREEN = set()
NS = len(BOUNDS) - 1
# silêncios reais (zero digital em todos os stems), usados também pelo áudio e pela timeline
ENTER_SILENCE = (36.0, 36.7)     # ao entrar no salão do braseiro
AFTER_SILENCE = (82.0, 82.7)     # depois da última sombra
SILENCES = (ENTER_SILENCE, AFTER_SILENCE)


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
