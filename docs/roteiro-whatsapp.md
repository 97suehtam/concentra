# Roteiro de postagens e robô de notícias do canal

Rascunho de 05/12/2026 para a sessão de amanhã (06/12). Canal: https://whatsapp.com/channel/0029VbE02WG3wtaztIXUCo3k

## Decidido em 05/12/2026

- Horários aprovados: robô às 8h, post do roteiro às 12h e notícia às 18h–19h.
- **Festas:**
  - 24/12 às 18h: Feliz Natal;
  - 25/12 ao meio-dia: post leve com o jogo "Assume a bateria";
  - 31/12 às 18h: Feliz 2027;
  - 01/01 ao meio-dia: "faltam 29 dias".
  - As escolas pulam 25/12 e 01/01, então a Escola do dia vai até **09/01** (a tabela abaixo é do rascunho, antes dessa mudança).
- Lançamento em 06/12: boas-vindas às 12h e sambas às 18h. A enquete da escola do coração fica para 13/12, às 18h.
- **Posts prontos, um arquivo por dia:** `posts/roteiro/AAAA-MM-DD.md`, gerados por `node --env-file=.env scripts/whatsapp/gerar-roteiro.mjs`. Rodar de novo regera tudo a partir do banco, então ajustes feitos à mão nos arquivos se perdem.
- **Robô:** `scripts/whatsapp/robo.mjs`, rodado pela tarefa agendada "Concentra · rascunhos do canal do WhatsApp" (Claude no computador, todo dia às 8h).
  - Escreve `posts/diario/AAAA-MM-DD.md`, que fica fora do git.
  - O post é feito à mão pelo Matheus.

## Calendário tático (definido pelo Matheus em 05/12/2026)

| Período | Evento da Liga-SP | O que publicar |
|---|---|---|
| 05 e 06/12 | Minidesfiles e lançamento dos sambas na Fábrica do Samba | Ordem do dia, resumo dos 15 minutos de pista de cada escola, enquete de destaque da noite |
| 19/12 a 24/01 | Ensaios técnicos no Anhembi (entrada gratuita) | Agenda toda quinta, alerta de clima e portões no dia, termômetro pós-ensaio (canto, bateria, evolução) |
| 30/01, 05, 06 e 07/02 | Desfiles oficiais (Acesso II, Especial, Acesso I) | Horário real de entrada na pista, bastidores da concentração, alertas de ingresso e bilheteria, guia da transmissão |
| Apuração e 13/02 | Notas e Desfile das Campeãs | Placar por quesito em tempo real, quem subiu e quem caiu, ordem das Campeãs |
| Março a novembro | Entressafra ("mercado da bola" do samba) | Dança das cadeiras (carnavalescos, intérpretes, mestres e casais), enredos de 2028, eliminatórias nas quadras |

**Já está no roteiro (`posts/roteiro/`):**
- **05/12:** post "agora" com a ordem do 1º dia dos minidesfiles.
- **06/12:** ordem do 2º dia e enquete do destaque.
- **Ensaios técnicos** (agenda oficial da Liga, publicada em 13/07/2026: ligasp.com.br/veja-a-agenda-de-ensaios-tecnicos-para-o-carnaval-sp-2027):
  - agenda às 18h nas quintas 17/12, 07/01, 14/01 e 21/01;
  - aviso às 15h em cada dia de ensaio: 19/12, 08 a 10/01, 15 a 17/01 e 22 a 24/01;
  - cada "Escola do dia" traz também a data e a hora do ensaio da escola.
- **Termômetro pós-ensaio e alerta de clima (no robô desde 05/12/2026, com ok do Matheus):** a tarefa agendada, nos dias de ensaio, busca a previsão do tempo para a noite em São Paulo (Climatempo, INMET ou CGE) e escreve uma linha de clima pronta para o post das 15h. No dia seguinte a cada ensaio (e em 06 e 07/12, depois dos minidesfiles), procura matérias sobre a noite anterior e rascunha o "Termômetro" com canto, bateria e evolução só onde alguma fonte comentou, com os links. Se não houver cobertura, avisa e não inventa. Continua só rascunhando: quem posta é o Matheus.

## A ideia em uma frase

Todo dia o canal tem **um post fixo do roteiro** (preparado com antecedência) e, quando houver, **uma notícia do dia** que o robô encontra e já entrega redigida. O Matheus revisa e posta. São no máximo 2 posts por dia, e na semana do desfile pode chegar a 3.

## Horários

| Horário | O quê |
|---|---|
| **8h** | O robô roda, lê as notícias e deixa os rascunhos prontos |
| **12h** | Post do roteiro (hora do almoço, quando mais gente abre o WhatsApp) |
| **18h–19h** | Notícia do dia, se houver uma que valha a pena |

## Parte 1: Roteiro por dia

### Fase 1: "Escola do dia" (07/12 a 07/01)

Uma escola por dia, na ordem dos desfiles, começando pelo Especial. São 32 escolas em 32 dias. Cada post traz:
- o enredo 2027;
- a noite e a posição em que a escola desfila;
- os títulos que ela tem;
- o link para a página da escola no app.

Esses dados já estão no banco e no `titulos.json`, então os 32 posts podem ser gerados de uma vez e revisados amanhã.

| Dia | Escola | Desfila | Títulos no Especial |
|---|---|---|---|
| seg 07/12 | Pérola Negra | Especial · sex 05/02 | — |
| ter 08/12 | Vai-Vai | Especial · sex 05/02 | 15 |
| qua 09/12 | Barroca Zona Sul | Especial · sex 05/02 | — |
| qui 10/12 | Dragões da Real | Especial · sex 05/02 | — |
| sex 11/12 | Acadêmicos do Tatuapé | Especial · sex 05/02 | 2 |
| sáb 12/12 | Mocidade Unida da Mooca | Especial · sex 05/02 | — |
| dom 13/12 | Camisa Verde e Branco | Especial · sex 05/02 | 9 |
| seg 14/12 | Império de Casa Verde | Especial · sáb 06/02 | 3 |
| ter 15/12 | Gaviões da Fiel | Especial · sáb 06/02 | 4 |
| qua 16/12 | Mocidade Alegre | Especial · sáb 06/02 | 13 |
| qui 17/12 | Tom Maior | Especial · sáb 06/02 | — |
| sex 18/12 | Estrela do Terceiro Milênio | Especial · sáb 06/02 | — |
| sáb 19/12 | Colorado do Brás | Especial · sáb 06/02 | — |
| dom 20/12 | Acadêmicos do Tucuruvi | Especial · sáb 06/02 | — |
| seg 21/12 | X-9 Paulistana | Acesso I · dom 07/02 | 2 |
| ter 22/12 | Dom Bosco de Itaquera | Acesso I · dom 07/02 | — |
| qua 23/12 | Rosas de Ouro | Acesso I · dom 07/02 | 8 |
| qui 24/12 | Águia de Ouro | Acesso I · dom 07/02 | 1 |
| sex 25/12 | Unidos de Vila Maria | Acesso I · dom 07/02 | — |
| sáb 26/12 | Mancha Verde | Acesso I · dom 07/02 | 2 |
| dom 27/12 | Morro da Casa Verde | Acesso I · dom 07/02 | — |
| seg 28/12 | Independente Tricolor | Acesso I · dom 07/02 | — |
| ter 29/12 | Unidos de Santa Bárbara | Acesso II · sáb 30/01 | — |
| qua 30/12 | Brinco da Marquesa | Acesso II · sáb 30/01 | — |
| qui 31/12 | Unidos do Peruche | Acesso II · sáb 30/01 | 5 |
| sex 01/01 | Imperatriz da Pauliceia | Acesso II · sáb 30/01 | — |
| sáb 02/01 | Imperador do Ipiranga | Acesso II · sáb 30/01 | — |
| dom 03/01 | Nenê de Vila Matilde | Acesso II · sáb 30/01 | 11 |
| seg 04/01 | Unidos de São Lucas | Acesso II · sáb 30/01 | — |
| ter 05/01 | Torcida Jovem | Acesso II · sáb 30/01 | — |
| qua 06/01 | Primeira da Cidade Líder | Acesso II · sáb 30/01 | — |
| qui 07/01 | Camisa 12 | Acesso II · sáb 30/01 | — |

Para decidir amanhã:
- **24, 25 e 31/12 e 01/01:** pouca gente abre o canal nesses dias. Uma opção é usar posts leves (Feliz Natal, Feliz Ano Novo) e empurrar as escolas um dia.
- **Escolas sem título no Especial:** o post destaca o enredo e os títulos que elas têm nos grupos de acesso, que também estão no `titulos.json`.
- **Antes dos 4 posts de lançamento:** eles ficam para 06/12 ou entram antes da Pérola Negra.

### Fase 2: Temas da semana (08/01 a 29/01)

O post diário passa a girar pela semana:

| Dia | Tema | Exemplo |
|---|---|---|
| seg | Contagem regressiva + grade | "Faltam 22 dias. Já montou sua grade?" |
| ter | Ensaios técnicos da semana | Agenda de quem ensaia no Anhembi (quando a Liga divulgar) |
| qua | Você sabia? (Hall das campeãs) | Empates, viradas, a campeã de 30 anos atrás |
| qui | Ingressos | Setores, onde comprar (Clube do Ingresso), o que muda em cada setor |
| sex | Como chegar | Metrô Portuguesa-Tietê, ônibus, carro e volta de madrugada |
| sáb | Enquete | "Qual comissão de frente você quer ver?" / "Quem leva o título?" |
| dom | Melhores da semana | Os posts e notícias que mais deram cliques (Vercel) |

### Fase 3: Semana do desfile

| Dia | Posts |
|---|---|
| sex 29/01 | "Amanhã começa! Acesso II no Anhembi": ordem das 10 escolas |
| **sáb 30/01** | Manhã: checklist (documento, ingresso, capa de chuva). Noite: "Começou!", com link da grade |
| seg 01/02 a qui 04/02 | Uma escola do Especial por post: "faltam X dias" + samba |
| **sex 05/02** | Manhã: ordem da 1ª noite do Especial. 1 h antes: abertura dos portões e como chegar |
| **sáb 06/02** | Igual à sexta, com a 2ª noite |
| **dom 07/02** | Acesso I: ordem das 8 escolas |
| **ter 09/02 (apuração, a confirmar)** | Ao vivo: campeã, quem sobe e quem cai. Link do Hall atualizado no mesmo dia |
| **sáb 13/02** | Desfile das Campeãs: ordem e despedida ("até 2028") |

## Parte 2: O robô de notícias

### O que ele faz, todo dia às 8h

1. Roda o coletor que já existe (`npm run coletar`). Hoje ele lê Liga-SP, SASP, SRzd e Canal do Carnaval, e acha de 1 a 6 notícias por dia.
2. Separa só o que é **novo desde a última rodada** (guarda os links já vistos em `posts/vistos.json`).
3. Dá uma nota para cada notícia e escolhe **no máximo 2**:
   - vem da Liga-SP (oficial);
   - cita escola do Especial;
   - fala de ingresso, ensaio técnico, ordem dos desfiles, apuração ou samba;
   - descarta repetidas, como a mesma notícia em dois sites.
4. Escreve o rascunho no tom do canal:
   - 2 ou 3 linhas **com palavras próprias**, a partir do título (não copia o texto da matéria, por direito autoral);
   - o crédito da fonte e o link da matéria;
   - o link da escola no app, com `?utm_source=whatsapp&utm_campaign=noticia`.
5. Junta o post do roteiro do dia e salva tudo em `posts/AAAA-MM-DD.md`.
6. **Avisa você** com os textos prontos para copiar.

### O que ele não faz

- **Não posta sozinho.** O WhatsApp não tem API oficial para publicar em canais, e mesmo que tivesse, cada post passa por você. Você copia, cola e publica, o que leva cerca de 1 minuto por dia.
- Não inventa notícia: sem notícia relevante, o rascunho diz "hoje não tem notícia que valha post".

### Onde ele roda (decidir amanhã)

| Opção | Como funciona | Prós | Contras |
|---|---|---|---|
| **A. Tarefa agendada no Claude, no seu computador** (recomendada) | Todo dia às 8h abre uma sessão que roda o coletor e escreve os rascunhos. Avisa no celular | Usa tudo que já existe aqui e pode ler a matéria para resumir melhor | O computador precisa estar ligado às 8h (se não estiver, roda quando ligar) |
| B. Tarefa na nuvem (Claude) | O mesmo, rodando a partir do repositório no GitHub | Funciona com o computador desligado | Os rascunhos chegam como relatório da tarefa, não como arquivo aqui |
| C. E-mail para você mesmo | O script manda os rascunhos para o seu e-mail via Resend | Simples, chega em qualquer lugar | Gasta 1 dos 100 e-mails diários e precisa da chave do Resend no agendador |

### De quebra

O coletor pode rodar **gravando no banco** (precisa da service role no `.env`). Aí a aba Notícias do app se atualiza sozinha todo dia, além do canal.

## Checklist para amanhã

1. Decidir horários, os feriados e onde o robô roda.
2. Eu gero os 32 posts da "Escola do dia" de uma vez. Você revisa e ajusta o tom.
3. Montar os posts da fase 2 para janeiro.
4. Criar a tarefa agendada do robô e fazer uma rodada de teste juntos.
5. Medir: depois de uma semana, ver na Vercel quantas visitas vieram de `utm_source=whatsapp`.
