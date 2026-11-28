/* Publicação no GitHub.
   Grava o data/projects.json do repositório pela API do GitHub, usando um
   token pessoal que fica salvo SÓ neste navegador (nunca vai para o arquivo
   publicado nem para o backup).

   Token recomendado: "Fine-grained token" com acesso apenas ao repositório
   do HUB e permissão "Contents: Read and write". */
window.HUB = window.HUB || {};

(function () {
  const KEY = 'hub:github';
  const DEFAULTS = { owner: 'Gabrielsr12', repo: 'hub', branch: 'main', path: 'data/projects.json', token: '', auto: true };

  function config() {
    try { return { ...DEFAULTS, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; }
    catch (e) { return { ...DEFAULTS }; }
  }

  function saveConfig(c) {
    localStorage.setItem(KEY, JSON.stringify({ ...config(), ...c }));
  }

  // Base64 que aceita acentos e emojis (UTF-8).
  function toBase64(text) {
    const bytes = new TextEncoder().encode(text);
    let bin = '';
    for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
    return btoa(bin);
  }

  async function publish(payload) {
    const c = config();
    if (!c.token) throw new Error('Configure o token do GitHub (botão ⚙).');
    const url = `https://api.github.com/repos/${c.owner}/${c.repo}/contents/${c.path}`;
    const headers = { Authorization: `Bearer ${c.token}`, 'X-GitHub-Api-Version': '2022-11-28' };

    // O GitHub exige o "sha" da versão atual para substituir o arquivo.
    let sha;
    const cur = await fetch(`${url}?ref=${encodeURIComponent(c.branch)}`, {
      headers: { ...headers, Accept: 'application/vnd.github.object+json' }, cache: 'no-store'
    });
    if (cur.ok) sha = (await cur.json()).sha;
    else if (cur.status !== 404) throw new Error(await explain(cur));

    const res = await fetch(url, {
      method: 'PUT',
      headers: { ...headers, Accept: 'application/vnd.github+json', 'Content-Type': 'application/json' },
      body: JSON.stringify({
        message: 'Atualiza projetos pelo HUB',
        content: toBase64(JSON.stringify(payload, null, 2) + '\n'),
        branch: c.branch,
        sha
      })
    });
    if (!res.ok) throw new Error(await explain(res));
    return payload.updatedAt;
  }

  async function explain(res) {
    if (res.status === 401) return 'Token inválido ou expirado.';
    if (res.status === 403) return 'O token não tem permissão de escrita neste repositório.';
    if (res.status === 404) return 'Repositório não encontrado (ou o token não tem acesso a ele).';
    if (res.status === 409) return 'O arquivo mudou no GitHub. Recarregue o HUB e tente de novo.';
    try { return (await res.json()).message || `Erro ${res.status}`; } catch (e) { return `Erro ${res.status}`; }
  }

  HUB.github = { config, saveConfig, publish };
})();
