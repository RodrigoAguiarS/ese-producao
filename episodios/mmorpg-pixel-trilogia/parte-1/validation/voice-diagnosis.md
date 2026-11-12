# Diagnóstico das tomadas — v2

ASR real da primeira geração apresentou três falhas e uma divergência menor:

- `s1-disclaimer`: ouviu numericamente “16 bits” em vez do texto por extenso. Não é divergência de valor. Mudar somente texto exibido para “16 bits” e manter `say` com “dezesseis bits”; não regenerar som desnecessariamente.
- `s2-choice`: transcreveu “Nilo escora a espada” em vez de “Nilo escolhe a espada”. Sem audição disponível para desambiguar, substituir por uma frase mais clara: “Nilo será um guerreiro.” e gerar essa tomada novamente. Não aceitar a palavra divergente como fala correta.
- `s5-loot`: início transcrito “Dan experiência”. Embora acima do limiar, trocar início para “Nilo ganha experiência” e regenerar para melhorar o contexto lexical.
- `s8-cta`: transcreveu “Inscreva-se no IC”. O README oficial da vinheta registra a confusão “E SE”/“IC”. Usar expectativa ASR alternativa apenas para esse nome, mantendo voz/texto do canal. Isso é uma exceção do reconhecedor documentada, não confirmação por audição.

Nenhuma audição humana foi realizada neste diagnóstico. O ASR não substitui a escuta.
