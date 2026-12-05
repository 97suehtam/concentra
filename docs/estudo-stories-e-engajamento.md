# Estudo: Stories das escolas e régua de engajamento

Escrito em 05/12/2026. É um estudo; nada foi implementado ainda.

## Onde estamos (dados reais de 05/12)

- Site: 178 visitantes e 443 visualizações entre 04/11 e 04/12. 72% das visualizações vêm do celular, e quase todos os visitantes chegam por link direto (WhatsApp ou e-mail).
- Contas: 5 contas criadas e 3 ativas nos últimos 30 dias. São 3 perfis, 1 público, 1 foto e 0 conexões.
- Storage do Supabase (plano grátis, 1 GB): 180 MB já usados pelo `acervo`.
- E-mail (Resend grátis): até 100 por dia e 3.000 por mês.
- Datas do carnaval 2027 (confirmar com a Liga): a terça de carnaval cai em **09/02/2027**, o Especial desfila na sexta 05/02 e no sábado 06/02, e as Campeãs saem no sábado seguinte. Faltam cerca de 9 semanas.

**O que isso significa:** com 5 contas, stories ficariam vazios. Uma roda de stories vazia passa a impressão de site abandonado. Por isso a ordem recomendada é esta:

1. Ligar a régua de comunicação para trazer gente e criar contas.
2. Abrir os stories só quando houver conteúdo, de preferência nos ensaios técnicos de janeiro.

---

## Parte 1: Stories das escolas

### Como funciona para quem usa

- Na **página da escola**, uma faixa de stories ("A quadra hoje") mostra o que a comunidade postou nas últimas 24 h.
- Na **Home**, uma roda de círculos com as escolas que têm story novo, no estilo do Instagram. O anel fica na cor da escola.
- **Para postar:** ter login e perfil 18+. A pessoa escolhe a escola, envia uma foto ou um vídeo curto e escreve uma legenda opcional de até 120 caracteres.
- O story **expira em 24 h**. Os melhores podem ser fixados no "Destaques da escola", escolhidos por você.

### Arquitetura proposta (cabe no que já existe)

Tabela nova `stories` (`sql/014_stories.sql`):

| campo | uso |
|---|---|
| `id`, `autor` (→ perfis), `escola_slug` | quem postou e de qual escola |
| `tipo` (`foto`/`video`), `midia_path`, `poster_path` | arquivo e miniatura |
| `legenda` | até 120 caracteres |
| `status` | `pendente` → `aprovado` / `recusado` (o mesmo modelo das fotos de perfil) |
| `criado_em`, `expira_em` | expira em 24 h; destaques ficam com `expira_em = null` |
| `visualizacoes` | contador simples |

- **Storage:** um bucket privado `stories`, com a pasta `{uid}/` e a mesma política do `avatares`. Só quem é dono do arquivo escreve, e só stories aprovados aparecem para os outros.
- **RLS:** qualquer pessoa logada vê stories aprovados e não expirados. Os stories de quem você bloqueou não aparecem para você, usando a função de bloqueio que já existe.
- **Limpeza:** o `pg_cron` apaga a cada hora os arquivos expirados que não são destaque, para não estourar o 1 GB.
- **Denúncia:** reaproveita a tabela `denuncias` com um novo tipo, `story`. Com 2 denúncias, o story sai do ar sozinho até você revisar.

### Foto × vídeo: o ponto crítico é o custo

| Opção | Custo | Prós | Contras |
|---|---|---|---|
| **A. Só fotos no começo** (recomendada para a fase 1) | Zero | O navegador comprime para ~300 KB (1080px, WebP). 1 GB comporta mais de 2.500 stories. | Não tem vídeo, e vídeo é o que mais engaja em carnaval |
| B. Vídeo no Supabase com limite rígido | Zero até estourar | Simples | Um vídeo de 15 s no celular tem 10 a 30 MB, e o navegador não comprime bem. O tráfego grátis (5 GB por mês) acaba com cerca de 300 visualizações de vídeo |
| C. Vídeo no **Cloudflare Stream** | ~US$ 5 por mês por 1.000 min guardados + US$ 1 por 1.000 min assistidos | Comprime, gera miniatura e adapta à rede (HLS). Com stories de 15 s que expiram, o custo fica perto do mínimo | Exige conta paga e uma Edge Function para gerar o link de envio |
| D. Vercel Blob | Pago pelo tráfego | Já está na Vercel | Não comprime vídeo, então tem o mesmo problema da opção B |

**Recomendação:**
- **Fase 1:** só fotos, com aprovação manual, como já fazemos com os avatares.
- **Fase 2:** se as fotos pegarem, vídeo de até 15 s pelo Cloudflare Stream. Contratar exige sua aprovação.

### Moderação (o mais importante)

Fotos de quadra e de desfile mostram muita gente, e isso inclui crianças. Proposta:

- **Pré-moderação:** nada aparece antes de você aprovar.
  - Pelo SQL, como já fazemos hoje, ou por uma tela simples `#/moderar`, visível só para o seu usuário. Ela teria botões Aprovar e Recusar. Vale construir quando o volume passar de ~10 por dia.
- **Regras na tela de envio** (é preciso marcar que concorda para postar):
  - não postar crianças identificáveis;
  - não postar a briga ou o constrangimento de alguém;
  - não fazer propaganda;
  - postar só o que você mesmo gravou.
- **Áudio** (para a fase de vídeo): o samba-enredo tem direitos autorais. Para não criar problema com o ECAD, os vídeos saem sem som ou com o som ambiente da quadra, sem som de faixa adicionado. Vale perguntar a um advogado.
- **Política de Privacidade:** acrescentar a seção "Conteúdo que você publica". É mais um item para a revisão jurídica que já está pendente.
- **Excluir conta:** a Edge Function `excluir-conta` precisa passar a apagar também os arquivos de `stories/{uid}`.

### Tamanho do trabalho (fase 1, só fotos)

- SQL e políticas: tabela, bucket, RLS, cron e denúncia.
- Front: um componente de envio com compressão no navegador, a roda na Home, o visualizador em tela cheia (tocar para avançar, segurar para pausar) e a faixa na página da escola.
- Moderação: consultas no CLAUDE.md e, mais tarde, a tela `#/moderar`.
- Estimativa: uma a duas sessões de trabalho.

---

## Parte 2: Régua de comunicação e engajamento

### Canais disponíveis

| Canal | Situação | Observação |
|---|---|---|
| E-mail (Resend) | Funcionando | Hoje só manda e-mails de login. Para novidades é preciso **opt-in** (LGPD), com a coluna `perfis.aceita_novidades` e um link de descadastro em todo e-mail |
| Web push (PWA) | Não existe | No Android funciona direto. No iPhone só funciona com o site adicionado à Tela de Início (iOS 16.4+). É o canal mais forte na semana do desfile |
| Canal de WhatsApp "Concentra" | Não existe | Grátis e manual, e é por onde as pessoas já chegam (172 dos 178 visitantes vieram por link direto) |
| Dentro do site | Parcial | Cards na Home, conquistas, Modo Fiel |
| Instagram | Não existe | Bom para mostrar os stories da comunidade para fora |

### Gatilhos automáticos (comportamento)

| Quando | O quê | Canal |
|---|---|---|
| Logo depois de criar a conta | Boas-vindas e três atalhos: "escolha sua escola", "monte sua grade" e "veja o Hall das campeãs" | e-mail |
| 2 dias depois, se não escolheu a escola | "Qual é a sua escola?", com os links para as páginas das escolas | e-mail |
| Escolheu uma escola do coração | Os títulos dela e o samba 2027 dela | e-mail |
| Saiu notícia da escola favorita | Resumo semanal só com as escolas da pessoa, para não virar spam | e-mail (semanal) |
| A pessoa sumiu por 21 dias | "O desfile da sua escola é daqui a X dias" | e-mail |
| Story aprovado | "Seu story está no ar" e um botão de compartilhar | push ou e-mail |
| Conquista nova | Mostrada dentro do site | site |
| Na fase 2: alguém pediu conexão | Aviso | push |

### Calendário até o desfile (datas a confirmar)

| Período | Tema | Ações |
|---|---|---|
| **Dezembro (agora)** | "Escolha sua escola" | Opt-in de novidades no perfil. E-mail "3 discos no Spotify e o Hall das campeãs" para quem aceitar. Postar no WhatsApp um card por escola com os títulos (já temos os dados). Lançar o canal de WhatsApp |
| **Janeiro** | Ensaios técnicos no Anhembi | Abrir os **stories (fase 1)** com o mote "mostre o ensaio da sua escola". Lembrete semanal com a agenda de ensaios. Ranking das escolas com mais stories |
| **Semana do desfile** (01 a 06/02) | Grade e logística | Na segunda: "Monte sua grade". Na véspera: "Como chegar ao Anhembi". No dia: push 1 h antes da escola favorita entrar. Stories ao vivo das arquibancadas |
| **Apuração** (terça 09/02) | Torcida | Push quando sair a campeã. O Hall é atualizado no mesmo dia (`baixar.mjs` + `gerar.mjs`) |
| **Campeãs** (sábado seguinte) | Celebração | "Melhores stories do carnaval" como destaques fixos. Pesquisa rápida de satisfação |
| **Depois do carnaval** | Retenção | Um e-mail por mês com novidades das escolas (enredos 2028, quando saírem). Os stories voltam a ficar ativos nos ensaios |

### Regras da régua

- **No máximo 1 e-mail por semana** fora da semana do desfile, para não esgotar o limite do Resend e não irritar ninguém.
- **Todo envio de e-mail continua precisando da sua aprovação**, incluindo a lista de destinatários.
- Medir cada ação na Vercel Analytics com parâmetros UTM (`?utm_source=email&utm_campaign=...`) para saber o que funciona.

### Metas sugeridas até o desfile

- 100 contas criadas (hoje são 5).
- 30% delas com uma escola do coração escolhida.
- 50 stories aprovados nos ensaios técnicos.
- 1.000 visitantes na semana do desfile.

---

## Próximos passos, em ordem

1. Opt-in de novidades no perfil, link de descadastro e e-mail de boas-vindas. É pequeno e libera a régua.
2. Canal de WhatsApp e cards das escolas. Isso é manual: você cria o canal e eu gero as imagens.
3. Stories fase 1, só fotos, até o começo de janeiro.
4. Web push (PWA), antes da semana do desfile.
5. Vídeo nos stories (Cloudflare Stream), se a fase 1 pegar.
