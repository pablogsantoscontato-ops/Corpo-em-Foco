# Corpo em Foco

Calcule seu **IMC**, veja a **faixa de peso saudável** para a sua altura, seu **metabolismo basal**, o **gasto diário de calorias** e a **água recomendada**. Tem dicas práticas, perguntas frequentes e a **Nina**, uma assistente que explica o resultado e tira dúvidas.

**Site:** https://pablogsantoscontato-ops.github.io/Corpo-em-Foco/

## O que tem

- **Calculadora** com validação de cada campo e máscara automática: a vírgula entra sozinha na altura (172 → 1,72) e no peso (685 → 68,5).
- **Resultado** com medidor animado, categoria da OMS, faixa de peso saudável, metabolismo basal, gasto diário, água e calorias por refeição.
- **Cuidados**: para menores de 18 anos, indica as curvas de crescimento em vez das faixas de adultos. Para 65 anos ou mais, mostra um aviso, e para IMC muito baixo, uma recomendação de procurar um médico.
- **Dicas** em cartões 3D que viram, com filtros por tema.
- **FAQ** com 12 perguntas e busca.
- **Nina (chat)**:
  - calcula o IMC direto da conversa ("70 kg e 1,70 m") e preenche a calculadora
  - explica o seu resultado e responde às perguntas da FAQ
  - aceita comandos (`/ajuda`, `/limpar`, `/tema`, `/3d`…)
  - em mensagens de sofrimento, indica o CVV (188) e o SAMU (192)
- **Visual 3D**: hélice de DNA em 3D no fundo (canvas, sem bibliotecas), medidor 3D flutuando, cartões que inclinam com o mouse e transições 3D entre páginas.
- **Tema claro e escuro**, mais um **modo leve** que desliga as animações.
- **Responsivo**: celular (com menu na parte de baixo), tablet e computador.

## Desempenho

- A hélice roda a 30 quadros por segundo no celular, com resolução limitada, e reduz os pontos sozinha em aparelhos lentos.
- As animações pausam quando a aba fica escondida ou quando o medidor sai da tela.
- O desfoque de vidro (o mais pesado) só é usado no topo e no menu do celular.

## Cálculos

| Medida | Fórmula |
| --- | --- |
| IMC | peso ÷ altura² |
| Faixa saudável | 18,5 × altura² até 24,9 × altura² |
| Metabolismo basal | Mifflin-St Jeor: 10 × peso + 6,25 × altura(cm) − 5 × idade + 5 (homens) ou − 161 (mulheres) |
| Gasto diário | basal × fator de atividade (1,2 / 1,375 / 1,55 / 1,725) |
| Água | 35 ml × peso |

## Privacidade

Tudo é calculado no navegador. Nenhum dado é enviado, e uma política de segurança (CSP) bloqueia scripts externos e conexões. O site só guarda no aparelho o tema escolhido e se o 3D está ligado.

## Estrutura

```
index.html        páginas: calculadora, dicas, FAQ e sobre
css/style.css     visual, temas e layout responsivo
js/tema.js        aplica o tema antes de a página aparecer
js/fx.js          hélice 3D, inclinação dos cartões, revelação ao rolar
js/app.js         cálculos, dicas, FAQ, chat da Nina e navegação
images/favicon.svg
```

> Este site é informativo e não substitui avaliação médica ou nutricional.

## Créditos

Criado por **Pablo Santos**, com a ajuda do **Claude** (Anthropic) e de outras IAs.
