# HUB de Projetos

Hub pessoal para organizar todos os meus projetos feitos com o Claude ou com IAs externas: progresso, status, links (GitHub, Vercel e outros), miniatura e uma aba separada para o projeto do portfólio.

Feito em **HTML, CSS e JavaScript puros**, sem build. Basta abrir o `index.html` no navegador.

## Funcionalidades

- Projetos em blocos no formato de **pasta**, com miniatura (URL ou upload de imagem)
- **Progresso** de 0 a 100% e status: em andamento, pausado ou finalizado
- Botão **Finalizar / Reabrir** direto no card
- Links de **GitHub**, **Vercel** e quantos **outros links** quiser
- Etiqueta de origem: **Claude** ou **IA externa** (com o nome da IA)
- Busca, filtros por status e origem, ordenação
- Painel com totais e progresso médio
- Tema **azul marinho** (padrão) e **tema claro** pelo botão ☀/☾
- Aba **Portfólio**: card do próprio projeto de portfólio + lista dos projetos marcados com “Incluir no portfólio”
- **Exportar / Importar** backup em JSON e exportar só a lista do portfólio

## Onde os dados ficam

Os dados ficam salvos no `localStorage` do navegador. Isso significa que:

- cada navegador/computador tem os seus próprios dados;
- limpar os dados do navegador apaga o HUB. **Use "Exportar" de vez em quando** para guardar um backup `.json`;
- para levar os dados para outro computador, exporte em um e importe no outro.

## Publicar no GitHub Pages

1. Crie um repositório no GitHub (ex.: `hub`) e envie estes arquivos.
2. No repositório: **Settings → Pages → Branch: `main` / pasta `/ (root)` → Save**.
3. O site fica em `https://SEU-USUARIO.github.io/hub/`.

Também funciona na Vercel: importe o repositório e publique sem configuração (é um site estático).

## Estrutura do código

```
index.html          estrutura da página, abas e formulário
css/styles.css      visual; cores dos temas nas variáveis no topo
js/utils.js         funções auxiliares (ids, segurança de links, imagens, download)
js/seed.js          projetos cadastrados no código (aparecem em qualquer navegador)
js/store.js         dados: formato do projeto, salvar/carregar, migrações
js/components.js    HTML dos cards, do portfólio e das estatísticas
js/app.js           eventos da interface e inicialização
```

### Cadastrar um projeto direto no código

Projetos em `js/seed.js` aparecem no HUB em qualquer navegador (no celular, em outro computador…). Copie um bloco, dê um `id` único começando com `seed-` e, se quiser, coloque a miniatura em `assets/thumbs/`. Projetos criados pela tela continuam salvos só no navegador.

### Como adicionar novas funções

- **Novo campo no projeto:** adicione em `normalizeProject()` no `store.js` (com valor padrão), no formulário do `index.html`, em `openForm()`/`readForm()` no `app.js` e na exibição em `components.js`.
- **Mudar o formato dos dados:** aumente `SCHEMA_VERSION` e escreva o passo em `migrate()`, para os dados antigos continuarem funcionando.
- **Trocar o localStorage por um banco online** (Supabase, Firebase…): reescreva só `load()` e `persist()` no `store.js`.
- **Nova aba:** adicione um botão `.tab` com `data-tab="nome"` e uma `<section id="tab-nome" class="tab-panel">`.
