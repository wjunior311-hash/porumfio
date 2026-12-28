# Mapa do projeto · Por Um Fio + Breu

Leia este arquivo antes de qualquer tarefa neste repositório. Ele resume o que foi decidido e feito nas conversas com o Wagner, para não precisar reler tudo. Atualize a seção "Estado atual" sempre que fechar uma tarefa.

Atualizado em 28/12/2026.

## Como o Wagner trabalha

- Escreve em português e espera resposta em português.
- **Mostrar antes de aplicar.** Nada vai para o app ou para o banco sem uma prévia aprovada. Palavras dele: "Quero ver tudo antes de você fazer definitivamente".
- Antes de começar uma tarefa nova, perguntar "posso começar?".
- Lugares nunca têm nome, só características. A exceção é a Tutela, que ele mesmo nomeou.
- Nada de clichê. Nada de cruz, nem em imagem (ele pediu para apagar as cruzes).
- Termos do livro, não de costura. Vocabulário de costura é só da personagem Celeste. Termos fixos que ficam: despojos, patamar, presságio, pederneira, essência, investida, brecha, resíduo.
- Imagens: ele gera no ChatGPT dele e me manda. Eu só escrevo os prompts, sem mãos (saem deformadas) e sem texto. Logo e texto eu aplico depois.
- Vídeo vertical 9:16, com o texto longe das bordas que o WhatsApp e o Instagram cobrem.
- Terror pesado é liberado na mesa dele. O único limite dos jogadores é violência sexual.
- Não usar a construção "como quem..." nos textos.

## Repositório e deploy

- Repo: `wjunior311-hash/porumfio`. Site: https://wjunior311-hash.github.io/porumfio/ (o Breu fica em `/breu/`).
- O GitHub Pages publica a pasta inteira (`path: '.'`). Tudo o que entra no repo fica público, este arquivo inclusive. **Nunca** commitar segredos de personagem, SQL com seed secreto ou chaves.
- Commit: `git -c user.name="Claude" -c user.email="noreply@anthropic.com" commit`, com as linhas de coautoria e de sessão que o sistema indicar.
- Antes do push: `git pull -q --rebase`. Depois: conferir o deploy com `gh run list -L 1`. Se não disparar: `gh workflow run deploy.yml --ref main`.
- Os módulos usam `?v=N` para furar o cache. Ao mudar um arquivo, suba o número dele em quem o importa e em `breu/index.html`. Versões atuais: `breu.js?v=124`, `mesa.css?v=50`, `breu.css?v=25`, `mapa.js?v=64`, `mesa.js?v=88`, `riscar.js?v=2`, `regras.js?v=11`.
- Para checar a sintaxe ESM: `cp arquivo.js /tmp/x.mjs && node --check /tmp/x.mjs`. O `node --check` direto no .js deixa passar erro de ESM, e um erro desses já derrubou a página do jogador.
- O ambiente de testes (`/home/claude/teste`: `roda.sh`, `pres.py`, `fakesb.js`, fixtures) **não fica salvo entre sessões**. Se sumir, precisa ser refeito.

## Banco (Supabase)

- Projeto `pziqkepgluxvdikllfwq` ("por-um-fio").
- O MCP do Supabase (`execute_sql`) voltou a funcionar em 10/12. Se falhar de novo com "password authentication failed", o plano B é abrir o SQL Editor no navegador do app, colar o SQL, e o Wagner aperta Run.
- Tabelas do Breu: `breu_characters`, `breu_cenas`, `breu_tokens` (kind: circulo, pc, npc, assombro), `breu_members` (role 'gm'), `breu_state`, `breu_rolls`, com realtime.
- Tabelas da Mesa Posta: `mp_pjs` (7 personagens, com segredos no campo `dados`) e `mp_convites`, com RLS. RPCs para anon: `mp_responder`, `mp_meu`, `mp_vagas`. Só o mestre lê (`mp_eh_mestre()`).
- **Ainda não existe separação por campanha no banco.** Tudo do Breu é uma campanha só.

## O app do Breu (pasta `breu/`)

| Arquivo | O que faz |
| --- | --- |
| breu.js | Entrada: login, ficha, abas, liga mapa, mesa, TV e som |
| mesa.js | A mesa online: rolagens, prancha do mestre, `riscar()` |
| mapa.js | Mapa com peças, círculos riscados (tamanho livre, alça, podem ser atacados) |
| riscar.js | Modal de riscar círculo: modo, tamanho, até 2 raízes, essência, mutirão, Raiz da noite |
| cenas-vivas.js | Cenários desenhados em código |
| presencial.js, tv.js | Modo presencial e tela de TV |
| regras.js, conteudo.js, guia*.js, ass-texto.js | Regras, ofícios, guia e textos dos Assombros |
| armas.js | Armas; o símbolo de essência usa as imagens `img/tracos/ess-*.webp` |
| som.js, sangue.js, fisico.js | Trilhas e efeitos, sangue na tela, dados físicos |
| mesa-posta/ | O convite interativo da Mesa Posta |

## Regras do Breu decididas (7/dez)

- O trecho do círculo desgasta 2 por investida que falha (3 em terra seca).
- Essência num traço dá +1 dado.
- Até 2 raízes por traço. Cada raiz extra tira 1 dado. Uma rolagem e uma força para todas as raízes. No máximo 1 essência.
- Mutirão: +1 dado, e quem ajuda pode emprestar uma raiz (dentro do limite de 2).
- Raiz da noite (Riscador): escolhe uma raiz que não conhece, até as avançadas, e usa até a aurora com −1 dado.
- Nomes do livro: Trecho largo, Elo forte, Círculo de vila. "Mestre do ofício" substitui "Mestria".

## Campanhas

| Campanha | Estado |
| --- | --- |
| O Riscador da Vila | Terminada. Todos os dados atuais do Breu são dela (6 fichas, 7 cenas, 198 rolagens em 10/12) |
| Lua Nova | Ainda não começou. Campanha do próximo ano, online |
| Mesa Posta | One-shot de Natal planejada para 15/12, **não aconteceu**. Vai entrar dentro da Lua Nova, num momento do meio da campanha, como uma cena vivida pelos jogadores na pele dos NPCs |

## Mesa Posta

- **Mundo:** na Mesa Posta, apaga-se o fogo e põe-se um prato virado para cada morto do ano. Num **abrigo de estrada** (não "pouso"), um homem ferido pede abrigo: o Hóspede, Inocêncio. Tem a Semente atrás da orelha, que derruba todos quando ele assobia, as 4 Provas e a escada da Sombra.
- **Personagens:** Zefa, Davi, Luzia, Nina, Severino, e os extras Jonas (Guardião, 20) e Dalva (Caçadora, 27, começa com Sombra 1). Os 7 entram em pé de igualdade nas perguntas do convite. Zefa e Severino saem sempre entre os 5 primeiros, sem aparecer na tela (regra dentro de `mp_responder`).
- **Convite:** https://wjunior311-hash.github.io/porumfio/breu/mesa-posta/ (lista do mestre em `#mestre`).
- **Documentos:**
  - Roteiro da one-shot: https://claude.ai/artifact/WRf4MPjdtCbFRYFFNyoH7h
  - Dossiê "o sistema da noite" (fase 2 do beta, com prompts de imagem, vídeo e Suno): https://claude.ai/artifact/EPnVe5EZXdv8hDDbnBQHhV
  - Dossiê do beta 2.0: https://claude.ai/artifact/5dcoGdJQyMxNR2SjQ7aM2T
  - Prévia da campanha no app: https://claude.ai/artifact/LMnK4eWD6a3taEzDbjFVJh
- **Imagens que chegaram em 10 e 11/12** (mapas do abrigo e do porão, Tobías, bode, estojo, Caderno de Pele, Velho, Marca da Fome, 12 pranchas do teaser) e o teaser v1 de 36 s ficaram só na área de trabalho daquela sessão, que não é salva. Se precisar delas de novo, peça ao Wagner que reenvie.

## Estado atual (28/12)

- **Feito e no ar:**
  - convite da Mesa Posta, com banco, 7 cadeiras e a regra da Zefa e do Severino;
  - círculos com várias raízes no mapa;
  - regras de 7/dez.
- **Planejado, nunca aplicado:**
  - separação de campanhas por link;
  - prancha do mestre unificada (online e presencial);
  - ficha com escada da Sombra, Marcas e Semente;
  - segredos (sussurro, carta, voto);
  - caderno do jogador;
  - efeitos por fase;
  - abertura e viradas em vídeo.
  
  Tudo está descrito no dossiê "o sistema da noite".
- **A sessão de 15/12 não aconteceu.** A Mesa Posta vai virar um episódio dentro da Lua Nova (ideia do Wagner: algo que eles tomam ou cheiram leva a mente para os NPCs da Mesa Posta).
- **Próximo grande trabalho:** desenhar a Lua Nova inteira, com mais complexidade, e afastar o Breu de O Ciclo das Trevas.
- **Pendentes da lista antiga:**
  - caderno do jogador com a roda da essência;
  - prompts para refazer a arte das armas;
  - estilos de fala por sotaque;
  - resumo da sessão 2, que o Wagner ia mandar.
