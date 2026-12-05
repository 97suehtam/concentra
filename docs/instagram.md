# Instagram do Concentra

Kit para criar o perfil e os primeiros posts. O WhatsApp é o canal de aviso; o Instagram é a vitrine: é onde a galera do samba já está e onde o app é descoberto. Tudo aponta para o app.

## 1. Criar a conta (10 minutos, no celular)

1. Instagram › seu perfil › nome de usuário › **Adicionar conta** › Criar nova conta. Use um e-mail que seja do projeto.
2. **@ (em ordem de preferência):** `concentra.carnaval` (igual ao domínio), `concentracarnaval`, `concentra.carnavalsp`, `app.concentra`.
3. **Nome (aparece na busca, vale palavra-chave):** `Concentra · Carnaval SP 2027`
4. **Foto:** `web/public/icon-512.png`, a mesma do canal do WhatsApp (o tambor no fundo lima aparece bem no círculo).
5. Configurações › Tipo de conta › **Mudar para conta profissional** › **Criador de conteúdo**, categoria "App" ou "Entretenimento". Isso libera estatísticas, agendamento pelo Meta Business Suite (grátis) e, mais adiante, a API oficial de publicação, se um dia quisermos automatizar.
6. Ligar a **verificação em duas etapas** (Configurações › Central de contas › Senha e segurança).

### Bio (até 150 caracteres, colar como está)

```
O Carnaval SP 2027 no seu bolso 🥁
Escolas, sambas, ensaios e ingressos
Acesso II 30/01 · Especial 05 e 06/02
👇 Monte sua grade
```

### Link da bio

```
https://concentra-carnaval.com/?utm_source=instagram&utm_campaign=bio
```

Com o `utm_source=instagram` antes do `#`, a Vercel mostra quantas visitas vieram do Instagram. Em "Links", adicione também o canal do WhatsApp com o nome "Avisos no WhatsApp".

### Destaques (capas lisas nas cores do app: lima, lavanda, rosa, amarelo e céu)

| Destaque | O que guardar |
|---|---|
| Desfiles | Ordem das noites e horários |
| Ensaios | Agenda de cada semana e alertas |
| Ingressos | Onde comprar (só o link oficial) |
| Como chegar | Metrô, portões e dicas |
| Campeãs | Hall e, depois da apuração, o resultado |

## 2. Primeiros 9 posts (a grade de abertura)

Publicar os 3 primeiros no mesmo dia, para o perfil não abrir vazio, e depois 1 por dia. Os prints de tela são do próprio app (conteúdo nosso). Legenda sempre termina com "Link na bio".

| # | Formato | Tema | Ideia |
|---|---|---|---|
| 1 | Carrossel | Apresentação | "O que é o Concentra": capa com o logo, depois 4 prints (Home por noite, página da escola, Minha grade, Hall das campeãs) |
| 2 | Reels | Monte sua grade | Gravação de tela de 15 s favoritando escolas da noite do Especial |
| 3 | Carrossel | Minidesfiles | Ordem dos minidesfiles de 05 e 06/12 (texto do roteiro em cards) |
| 4 | Carrossel | Calendário 2027 | Minidesfiles, ensaios técnicos, as 4 noites no Anhembi, apuração e Campeãs |
| 5 | Reels | Assume a Bateria | Gravação do jogo com o placar no fim: "Quanto você tira na bateria?" |
| 6 | Carrossel | Hall das campeãs | Ranking de títulos (Vai-Vai 15, Mocidade 13, Nenê 11) e a campeã mais recente |
| 7 | Carrossel | Ensaios técnicos | Agenda completa de 19/12 a 24/01, um card por fim de semana |
| 8 | Imagem | Contagem | "Faltam X dias para o Anhembi" |
| 9 | Carrossel | Como chegar | Metrô, portões e o que levar |

Formato: retrato **1080 × 1350** (4:5) no feed, **1080 × 1920** nos Reels e stories. Fundo escuro, lima neon e as fontes do app (Bricolage Grotesque nos títulos, Geist no texto), para o perfil ter a cara do app.

### Legenda modelo (post 1)

```
Todo o Carnaval de São Paulo 2027 num lugar só 🥁

📅 a ordem de cada noite no Anhembi
🎶 os sambas 2027 e os clipes oficiais
⭐ sua grade de escolas e a contagem até a sua escola desfilar
🏆 todas as campeãs desde 1950

É grátis e abre no navegador, sem instalar nada. Link na bio 👆

#carnavalsp #carnavalsp2027 #sambodromodoanhembi #escoladesamba #sambaenredo
```

## 3. Rotina (aproveitando o roteiro do WhatsApp)

O robô das 8h já rascunha o conteúdo do dia em `posts/diario/`. Desde 05/12/2026 ele também monta **o post do feed do dia**: legenda pronta na seção "Instagram (legenda)" do `.md` e as imagens 1080×1350 em `posts/diario/AAAA-MM-DD-instagram/` (geradas por `node scripts/instagram/dia.mjs <json>`, a partir de um JSON de slides: capa, lista, texto, fim). Ele não publica: você sobe as imagens e cola a legenda. O mesmo tema vira:

- **Stories todo dia:** o post do roteiro em 1 ou 2 telas, com figurinhas de **enquete**, **quiz** ("Quem tem mais títulos?") e **contagem regressiva** para 30/01 (quem toca é lembrado no dia).
- **Feed 3 vezes por semana:** carrossel da "Escola do dia" (fundação, bairro, títulos, enredo 2027, quando desfila) e as agendas de ensaio às quintas.
- **Reels 1 vez por semana:** gravação de tela do app ou vídeo próprio de ensaio, com áudio da biblioteca do Instagram.
- **Ensaios técnicos:** stories ao vivo da arquibancada (seus), alerta de clima às 15h e o termômetro no dia seguinte.

## 4. Regras

- **Imagens:** só prints do app, artes nossas, fotos próprias ou do Wikimedia Commons com crédito. Nada de repostar foto ou vídeo de escola, imprensa ou fotógrafo sem autorização, mesmo com crédito. Os logos das escolas (da Liga-SP) só aparecem dentro de prints do app, nunca como arte principal de um post.
- **Música:** só a biblioteca de músicas do próprio Instagram, que já é licenciada. Nunca subir áudio de samba baixado do YouTube ou do Spotify, nem escrever a letra na legenda.
- **Notícia:** sempre com a fonte na legenda ("via @...") e com palavras próprias.
- **Não é perfil oficial:** deixar claro que é um app de fã, independente da Liga-SP e das escolas. Marcar escolas e a Liga só quando o post for sobre elas.
- **Comentários:** responder dúvidas e ativar o filtro de palavras ofensivas (Configurações › Comentários › Ocultar comentários ofensivos). Rivalidade de torcida no limite do respeito; ofensa é apagada.
