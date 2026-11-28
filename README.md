# HUB de Projetos

Hub pessoal para organizar todos os meus projetos feitos com o Claude ou com IAs externas: progresso, status, links (GitHub, Vercel e outros), miniatura e uma aba separada para o projeto do portfólio.

Feito em **HTML, CSS e JavaScript puros**, sem build. Para ver a lista publicada, abra pelo GitHub Pages (ou um servidor local, ex.: `npx serve`); abrindo o `index.html` direto como arquivo a lista começa vazia.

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
- **Publicar** a lista no GitHub, que alimenta o portfólio automaticamente
- **Exportar / Importar** backup em JSON

## Onde os dados ficam (e como o portfólio se atualiza)

A lista oficial de projetos é o arquivo **`data/projects.json`** deste repositório.

1. O HUB carrega esse arquivo ao abrir.
2. Quando você edita, a mudança fica salva no navegador e aparece **"● Alterações não publicadas"**.
3. Clique em **Publicar** (ou deixe "Publicar automaticamente" ligado). O HUB grava o `data/projects.json` no GitHub.
4. O GitHub Pages atualiza em cerca de 1 minuto, e o **portfólio** (que lê `https://gabrielsr12.github.io/hub/data/projects.json`) passa a mostrar a lista nova. Só entram no portfólio os projetos com **"Incluir no portfólio"** marcado.

### Configurar a publicação (uma vez por navegador)

1. Crie um token em <https://github.com/settings/personal-access-tokens/new> (Fine-grained):
   - *Repository access*: **Only select repositories → hub**
   - *Permissions → Repository permissions → Contents*: **Read and write**
2. No HUB, clique em **⚙** e cole o token. Ele fica salvo só naquele navegador.

No campo **"Como aparece no portfólio"** de cada projeto você define nome, tipo, descrição em PT/EN, tecnologias e cor da capa. Campos vazios usam os dados normais do projeto.

Backup: em **⚙** você exporta/importa um `.json` com tudo.

## Miniaturas (print dos sites)

Cada projeto com link da Vercel (ou outro link) ganha como miniatura um **print da página inicial do site**. Quem tira os prints é o GitHub Actions (`.github/workflows/screenshots.yml`), que salva em `assets/shots/<id>.jpg`:

- sempre que o `data/projects.json` muda (ou seja, depois de cada **Publicar**);
- toda segunda-feira, para acompanhar as mudanças dos sites;
- quando você quiser: aba **Actions → Prints dos projetos → Run workflow**.

Se você colocar uma imagem própria no campo "Miniatura", ela tem prioridade sobre o print. Projetos sem site mostram as iniciais.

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
assets/shots/       prints dos sites (gerados automaticamente)
scripts/screenshots.mjs  script que tira os prints
data/projects.json  lista oficial de projetos (lida pelo HUB e pelo portfólio)
js/github.js        publicação do data/projects.json pela API do GitHub
js/store.js         dados: formato do projeto, salvar/carregar, migrações
js/components.js    HTML dos cards, do portfólio e das estatísticas
js/app.js           eventos da interface e inicialização
```

### Como adicionar novas funções

- **Novo campo no projeto:** adicione em `normalizeProject()` no `store.js` (com valor padrão), no formulário do `index.html`, em `openForm()`/`readForm()` no `app.js` e na exibição em `components.js`.
- **Mudar o formato dos dados:** aumente `SCHEMA_VERSION` e escreva o passo em `migrate()`, para os dados antigos continuarem funcionando.
- **Trocar o GitHub por um banco online** (Supabase, Firebase…): reescreva `pull()` no `store.js` e `publish()` no `github.js`.
- **Nova aba:** adicione um botão `.tab` com `data-tab="nome"` e uma `<section id="tab-nome" class="tab-panel">`.
