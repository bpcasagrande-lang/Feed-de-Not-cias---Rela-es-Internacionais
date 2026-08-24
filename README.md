# Sistema de Inteligência de Informação para RI

## Como publicar (link público)

O jeito mais simples e estável é a **Vercel** (criadora do Next.js, tem plano gratuito):

1. Crie uma conta em https://github.com (se ainda não tiver) e em https://vercel.com (pode entrar com a conta do GitHub).
2. Crie um repositório novo no GitHub e suba esta pasta inteira nele. No terminal, dentro da pasta do projeto:
   ```
   git init
   git add .
   git commit -m "sistema RI"
   git branch -M main
   git remote add origin https://github.com/SEU_USUARIO/sistema-ri.git
   git push -u origin main
   ```
   (Se preferir, o GitHub também permite arrastar os arquivos direto pelo site, sem usar terminal.)
3. Na Vercel, clique em **"Add New Project"**, selecione o repositório `sistema-ri` e clique em **Deploy**. A Vercel detecta automaticamente que é um projeto Next.js — não precisa configurar nada.
4. (Opcional, para o Resumo do Dia por IA) Em **Project Settings → Environment Variables**, adicione `ANTHROPIC_API_KEY` com sua chave da API da Anthropic. Sem isso, o resumo continua funcionando, só que gerado por um template mais simples em vez de por IA.
5. Em 1–2 minutos a Vercel te dá um link público (algo como `sistema-ri.vercel.app`). Esse é o link que você compartilha — funciona em qualquer computador, sem login.

Qualquer alteração que você (ou eu, te ajudando depois) fizer no código e enviar (`git push`) atualiza o link automaticamente.

## Como o sistema funciona

**Fontes usadas:** feeds RSS reais e públicos de veículos brasileiros (Folha, G1, Estadão, Poder360, CartaCapital, Brasil de Fato, Gazeta do Povo) e internacionais (BBC, Al Jazeera, The Guardian, NYT, Le Monde, Deutsche Welle, Fox News, The Economist), listados em `lib/sources.js`.

**Coleta de notícias:** `pages/api/news.js` busca todos os feeds em paralelo, normaliza os campos (título, resumo, imagem, data, link) e classifica cada item por tema via palavras-chave (`classifyThemes`, em `lib/sources.js`). Se uma fonte falhar, ela é ignorada individualmente (e reportada em `failedSources`) sem derrubar o restante do agregado. O front-end busca esse endpoint a cada 3 minutos para manter o feed atualizado.

**Classificação de espectro político:** cada fonte tem uma classificação aproximada (de esquerda radical a extrema-direita) em `lib/sources.js`, com o campo `spectrumBasis` explicando o raciocínio por trás de cada classificação — inspirada em metodologias públicas conhecidas (AllSides, Media Bias/Fact Check, Ad Fontes Media) mas ajustada editorialmente para o cenário brasileiro. **Isso é uma aproximação, não uma verdade objetiva** — classificar veículos de imprensa é inerentemente contestável, e o arquivo foi deixado comentado para você revisar e ajustar livremente.

**Resumo do dia:** `pages/api/summary.js` seleciona os destaques do dia (Brasil + internacional), e tem um ponto de integração claro com a API da Anthropic (variável `ANTHROPIC_API_KEY`) para gerar o texto corrido com marcações de referência, convertidas depois em meta-links reais. Sem a chave configurada, um fallback por template gera um resumo determinístico (mais mecânico, mas sempre funcional — nunca uma tela vazia).

**Câmbio:** `pages/api/exchange.js` usa a **Frankfurter API** (dados do Banco Central Europeu, gratuita, sem necessidade de chave) para USD, BRL, EUR e JPY, com série histórica configurável (24h / 7 / 30 dias) renderizada com Recharts.

**Principais decisões de arquitetura:**
- Next.js (Pages Router) porque unifica front-end e as rotas de API (backend leve) num único projeto, com deploy de um clique na Vercel.
- Nenhuma chamada de API externa é feita direto do navegador com chaves secretas — tudo passa pelas rotas `/api/*`, que rodam no servidor.
- Tratamento de erro explícito em cada integração externa (notícias, câmbio, IA): nunca uma tela em branco, sempre uma mensagem clara indicando o que falhou.

## Limitação importante desta entrega

Eu construí e organizei todo o código, mas **não tenho acesso à internet no meu ambiente de execução aqui** — por isso não consigo validar ao vivo, a partir daqui, se cada feed RSS específico está no ar, se a API de câmbio responde exatamente como esperado, etc. O código foi escrito para ser robusto a essas falhas (fallbacks, mensagens de erro claras, fontes tratadas individualmente), mas o teste de ponta a ponta em produção só é possível depois do deploy na Vercel. Depois de publicado, veja se: (a) os cards de notícia abrem os links corretos, (b) a aba de câmbio mostra o gráfico, e (c) o resumo do dia aparece como texto corrido com links. Se algum feed específico estiver fora do ar, me avise o nome da fonte que eu ajusto o RSS dela em `lib/sources.js`.
