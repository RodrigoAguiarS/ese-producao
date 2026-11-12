"""Plano temporal do Capítulo 10 (fonte única para timeline, storyboard e roteiro editável): 120 BPM, 12 cenas cortadas em meio compasso,
120 s com a vinheta em 117 s, âncora de início de cada fala e quem fala. Aurin só em texto (falas-texto.json)."""
T_TOTAL, O_T0, FPS, BPM = 120.0, 117.0, 30, 120
BOUNDS = [0, 8, 17, 29, 35, 46, 55, 63, 79, 88, 100, 108, 120]
TITLES = ['A ESCOLHA SUSPENSA', 'O DILEMA', 'AS CONSEQUÊNCIAS', 'A PERGUNTA A IGNIRA', 'O QUE A JORNADA ENSINOU', 'O ANEL',
          'A FRONTEIRA CEDE', 'OS QUATRO JUNTOS', 'A ÚLTIMA BRASA', 'AURIN', 'O REFLEXO SE PARTE', 'O AMANHECER']
ANCHOR = {'l01': 0.3, 'kael1': 6.0, 'kael2': 8.3, 'kael3': 12.4, 'iros1': 17.3, 'thessa1': 21.0, 'nara1': 24.7,
          'kael4': 29.3, 'ignira1': 32.55, 'l02': 35.3, 'iros2': 39.4, 'thessa2': 43.3, 'iros3': 46.3, 'kael5': 50.6,
          'l03': 55.3, 'thessa3': 60.3, 'nara2': 63.3, 'thessa4': 65.6, 'nara3': 68.6, 'iros4': 71.2, 'kael6': 75.0,
          'l04': 79.3, 'ignira2': 83.4, 'kael7': 85.6, 'kael8': 96.9, 'iros5': 100.3, 'l05': 108.3, 'l06': 112.6}
QUESTION = 'l06'
OFFSCREEN = set()
NS = len(BOUNDS) - 1
# silêncios reais (zero digital em todos os stems), usados também pelo áudio e pela timeline
ASK_SILENCE = (31.85, 32.4)       # antes da resposta de Ignira
AURIN_SILENCE = (90.6, 91.3)     # antes de Aurin aparecer (o primeiro som depois é a expiração dela)
SILENCES = (ASK_SILENCE, AURIN_SILENCE)


def speaker(k):
    for s in ('kael', 'nara', 'iros', 'thessa', 'ignira', 'aurin'):
        if k.startswith(s):
            return s
    return 'narrador'


def scene_of(t):
    for i in range(NS):
        if BOUNDS[i] <= t < BOUNDS[i + 1]:
            return i + 1
    return NS
