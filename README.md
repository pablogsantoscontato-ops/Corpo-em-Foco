# Corpo em Foco

Calcule seu **IMC**, veja a **faixa de peso saudável** para a sua altura, seu **metabolismo basal**, o **gasto diário de calorias** e a **água recomendada**. Tem dicas práticas, perguntas frequentes e a **Nina**, uma assistente que explica o resultado e tira dúvidas.

**Site:** https://pablogsantoscontato-ops.github.io/Corpo-em-Foco/

## O que tem

**Calculadora**
- Validação de cada campo e máscara automática: a vírgula entra sozinha na altura (172 → 1,72) e no peso (685 → 68,5).
- Mostra medidor animado, categoria da OMS, faixa de peso saudável, metabolismo basal, gasto diário, água e calorias por refeição.
- Botões para registrar o peso do dia e salvar no perfil.
- Cuidados para menores de 18 anos, idosos e IMC muito baixo.

**Acompanhamento** (tudo fica guardado só no seu navegador)
- **Painel**:
  - peso atual com variação e IMC
  - água de hoje e exercício da semana, com botões rápidos (+250 ml, +30 min…)
  - semana, sequência de dias e gráficos de 90 dias, 14 dias e 8 semanas
  - lembrete para baixar a cópia de segurança
- **Registrar**:
  - peso, cintura, água, treinos, refeições, disposição (1 a 5) e observação, em qualquer dia
  - prévia do IMC do dia
  - editar e excluir com confirmação e botão Desfazer
  - histórico com filtros, busca e "mostrar mais"
  - **buscar um dia específico**: digite 15/03/2027, 11/12, dezembro, 12/2026, 2027 ou uma palavra da observação ou da descrição de um treino. A data exata mostra o dia completo, com descrição, e botões para editar ou adicionar treino
- **Treinos (academia, corrida, corda e mais)**:
  - registro rápido em três toques: o que fez (Braços, Peito, Pernas… ou Corrida, Caminhada, Pular corda, Bicicleta, Natação, Esteira, Futebol, Dança, Luta, Funcional, Yoga, Alongamento), quanto tempo (15 min a 2 horas) e pronto. Exemplo: "treinei braço 45 min e já era"
  - distância e ritmo automático (min/km) para corrida, caminhada, bicicleta e similares; descrição livre de cada treino
  - "Mais detalhes" abre horário, tipo, grupos e exercícios para quem quer anotar tudo (o site lembra a escolha)
  - vários treinos no mesmo dia, cada um com horário de início e fim (a duração sai sozinha) ou só os minutos
  - tipo (musculação, cardio, funcional, esporte, alongamento) e vários grupos musculares de uma vez, com atalhos como "Peito + Tríceps" e "Pernas"
  - exercícios com séries, repetições e carga; sugestões de exercícios para os grupos marcados
  - "Repetir o último treino" com as mesmas cargas, "última vez" e recorde de cada exercício, aviso de novo recorde
  - sugestão do próximo treino pelo descanso de cada grupo (48 horas) e aviso se o grupo foi treinado ontem
- **Gráficos**:
  - períodos de 7 dias a 5 anos, "Tudo" ou personalizado
  - agrupamento automático por dia, semana, mês ou ano (no máximo ~120 pontos), então 30 anos de dados abrem sem travar
  - peso com faixa saudável e meta, IMC, água, exercício, treinos, volume (séries × repetições × carga), grupos musculares, horário dos treinos, distância, evolução de carga por exercício, refeições, disposição, cintura e exercício por dia da semana
  - feitos em SVG, sem biblioteca: se adaptam a qualquer tela e mostram o valor ao passar o mouse, tocar ou usar as setas do teclado
- **Calendário**:
  - visão de mês ou do ano inteiro, de 2026 (quando o site foi criado) até o ano atual; os anos novos aparecem sozinhos
  - cor por dias registrados, água, exercício, disposição ou peso
  - toque em um dia para ver, editar ou excluir; mostra também o total por ano
- **Metas e perfil**:
  - nome, sexo, nascimento (a idade se atualiza sozinha), altura e atividade
  - metas de peso (com data opcional), água, exercício semanal e refeições
  - progresso com tendência das últimas semanas
- **Configurações**:
  - tema escuro, claro ou do sistema, liga/desliga do 3D e **tamanho do texto** (normal, grande, muito grande)
  - cópia de segurança (.json), planilha geral (.csv) e planilha de treinos (.csv, uma linha por exercício) para Excel e Google Planilhas
  - importar arrastando o arquivo, com prévia, validação linha a linha e escolha entre juntar ou substituir
  - modelos das duas planilhas e apagar tudo

**Outros**
- **Dicas** em cartões 3D com filtros, **FAQ** com busca, página **Sobre**.
- **Nina (chat)**:
  - calcula o IMC pela conversa e responde dúvidas
  - registra no painel ("hoje pesei 70,5 kg", "bebi 2 copos", "caminhei 30 min", "treinei peito e tríceps das 7 às 8h30", "treinei braço 40 min", "pulei corda 20 minutos", "corri 5 km em 28 min ontem"), sempre pedindo confirmação, com Desfazer
  - sugere o treino do dia ("o que treino hoje?") e resume a semana ("meus treinos")
  - resume seu progresso e quanto falta para a meta
  - "aumentar a letra" e "letra normal" mudam o tamanho do texto
  - em mensagens de sofrimento, indica o CVV (188)
- **Visual 3D**: hélice de DNA no fundo, medidor 3D, cartões com inclinação e transições entre páginas. Tem modo leve.
- **Responsivo**: menu inferior no celular e no tablet, menu completo no computador. Testado de 320 px (celular pequeno) a 1280 px, nos três tamanhos de texto, sem nada saindo da tela.
- **Fácil para idosos**: botão **A+** no topo aumenta o texto de todo o site (1,15× ou 1,3×) e fica salvo; botões grandes, frases simples e registro de treino sem precisar digitar.

## Feito para durar

- HTML, CSS e JavaScript puro, sem bibliotecas, sem etapa de build e sem serviços externos (só as fontes do Google, que têm fonte reserva do sistema).
- Os dados têm número de versão e uma função de migração, então cópias antigas continuam abrindo em versões futuras.
- Cada valor é validado ao ler e ao importar. Se o armazenamento estiver corrompido, o site guarda uma cópia do conteúdo estragado antes de recomeçar.
- As datas são tratadas no horário local, ao meio-dia, para que horário de verão e anos bissextos não causem erros.
- Registros começam em 01/01/2026 (o site foi criado em dezembro de 2026); datas anteriores são recusadas no formulário e ignoradas, com aviso, ao importar.
- No navegador os dados ficam num formato compacto (nomes de exercícios guardados uma vez só); a cópia .json continua legível.
- Testado com 31 anos de registros diários (2026 a 2056, 11.303 dias, com treino, exercícios, descrição e observação quase todo dia): ocupa cerca de 2,1 MB, salvar leva cerca de 50 ms, os gráficos de "Tudo" abrem em cerca de 80 ms e a busca por data em cerca de 25 ms, no computador e no celular.
- Registros antigos (versão 1, só minutos e tipo de exercício) viram treinos simples automaticamente.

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

Tudo é calculado e guardado no navegador (localStorage). Nenhum dado é enviado, e uma política de segurança (CSP) bloqueia scripts externos e conexões. Para levar seus registros a outro aparelho, use a cópia de segurança em Configurações.

## Estrutura

```
index.html        páginas: calculadora, painel, registrar, gráficos, calendário, metas, configurações, dicas, FAQ e sobre
css/style.css     visual, temas e layout responsivo
js/tema.js        aplica o tema antes de a página aparecer
js/fx.js          hélice 3D, inclinação dos cartões, revelação ao rolar
js/treino.js      grupos musculares, exercícios, validação dos treinos, recordes e sugestões
js/dados.js       datas, armazenamento com versão e migração, importar e exportar
js/graficos.js    gráficos em SVG (linha e barras) e agrupamento por período
js/app.js         calculadora, dicas, FAQ, chat da Nina e navegação
js/painel.js      painel, registrar, gráficos, calendário, metas e configurações
images/favicon.svg
```

> Este site é informativo e não substitui avaliação médica ou nutricional.

## Créditos

Criado por **Pablo Santos**, com a ajuda do **Claude** (Anthropic) e de outras IAs.
