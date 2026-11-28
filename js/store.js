/* Camada de dados.

   De onde vêm os projetos:
   - data/projects.json (no repositório) é a lista OFICIAL. É ela que o
     portfólio lê. O HUB carrega esse arquivo ao abrir.
   - O navegador guarda uma cópia (localStorage) para você editar.
   - Ao editar, a cópia fica "com alterações não publicadas" até você
     clicar em Publicar (ou automaticamente, se estiver configurado),
     que grava o data/projects.json no GitHub (ver js/github.js). */
window.HUB = window.HUB || {};

(function () {
  const KEY = 'hub:data';
  const SCHEMA_VERSION = 2;
  const DATA_URL = 'data/projects.json';
  const listeners = [];

  // Formato de um projeto. Novos campos entram aqui com valor padrão.
  function normalizeProject(p = {}) {
    const now = new Date().toISOString();
    const pi = p.portfolioInfo || {};
    return {
      id: p.id || HUB.utils.uid(),
      title: p.title || 'Sem nome',
      description: p.description || '',
      thumbnail: p.thumbnail || '',
      status: ['andamento', 'pausado', 'finalizado'].includes(p.status) ? p.status : 'andamento',
      progress: Math.max(0, Math.min(100, Number(p.progress) || 0)),
      source: ['claude', 'externa', 'manual'].includes(p.source) ? p.source : 'claude',
      aiName: p.aiName || '',
      links: {
        github: p.links?.github || '',
        vercel: p.links?.vercel || '',
        others: Array.isArray(p.links?.others) ? p.links.others.filter(l => l && l.url) : []
      },
      tags: Array.isArray(p.tags) ? p.tags : [],
      inPortfolio: !!p.inPortfolio,
      // Textos que aparecem no site do portfólio (vazio = usa os dados do HUB).
      portfolioInfo: {
        title: pi.title || '',
        tipo: { pt: pi.tipo?.pt || '', en: pi.tipo?.en || '' },
        desc: { pt: pi.desc?.pt || '', en: pi.desc?.en || '' },
        stack: Array.isArray(pi.stack) ? pi.stack : [],
        cor: pi.cor || ''
      },
      createdAt: p.createdAt || now,
      updatedAt: p.updatedAt || now,
      finishedAt: p.finishedAt || null
    };
  }

  function defaultPortfolio() {
    return normalizeProject({
      id: 'portfolio',
      title: 'Meu Portfólio',
      description: 'Site de portfólio para o mercado de trabalho.',
      tags: ['portfólio']
    });
  }

  function defaultState() {
    return {
      version: SCHEMA_VERSION,
      settings: { theme: 'dark' },
      portfolio: defaultPortfolio(),
      projects: [],
      sync: { dirty: false, remoteUpdatedAt: null }
    };
  }

  // Migrações: quando o formato mudar, adicione um passo aqui.
  function migrate(data) {
    if (!data || typeof data !== 'object') return defaultState();
    if ((data.version || 1) < 2) {
      // v1 guardava tudo só no navegador. A partir da v2 a lista oficial é
      // o data/projects.json; guardamos uma cópia de segurança da v1.
      try { localStorage.setItem('hub:backup-v1', JSON.stringify(data)); } catch (e) {}
      return { ...defaultState(), settings: { theme: 'dark', ...(data.settings || {}) } };
    }
    return {
      version: SCHEMA_VERSION,
      settings: { theme: 'dark', ...(data.settings || {}) },
      portfolio: normalizeProject({ ...(data.portfolio || defaultPortfolio()), id: 'portfolio' }),
      projects: (data.projects || []).map(normalizeProject),
      sync: { dirty: !!data.sync?.dirty, remoteUpdatedAt: data.sync?.remoteUpdatedAt || null }
    };
  }

  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      return raw ? migrate(JSON.parse(raw)) : defaultState();
    } catch (e) {
      console.warn('[HUB] Falha ao ler dados, usando padrão.', e);
      return defaultState();
    }
  }

  let state = load();

  function persist() {
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch (e) {
      HUB.utils.toast('Não foi possível salvar: armazenamento cheio. Use imagens menores ou URLs.');
      console.error(e);
    }
    listeners.forEach(fn => fn(state));
  }

  // Toda edição marca "alterações não publicadas".
  function changed() {
    state.sync.dirty = true;
    persist();
  }

  function touch(p, patch) {
    const wasDone = p.status === 'finalizado';
    Object.assign(p, patch, { updatedAt: new Date().toISOString() });
    if (p.status === 'finalizado' && !wasDone) { p.finishedAt = p.updatedAt; p.progress = 100; }
    if (p.status !== 'finalizado') p.finishedAt = null;
    return normalizeProject(p);
  }

  function applyRemote(remote) {
    state.portfolio = normalizeProject({ ...(remote.portfolio || defaultPortfolio()), id: 'portfolio' });
    state.projects = (remote.projects || []).map(normalizeProject);
    state.sync = { dirty: false, remoteUpdatedAt: remote.updatedAt || null };
  }

  HUB.store = {
    get state() { return state; },
    subscribe(fn) { listeners.push(fn); },

    getProject(id) {
      return id === 'portfolio' ? state.portfolio : state.projects.find(p => p.id === id);
    },

    saveProject(data) {
      if (data.id === 'portfolio') {
        state.portfolio = touch(state.portfolio, data);
      } else {
        const idx = state.projects.findIndex(p => p.id === data.id);
        if (idx >= 0) state.projects[idx] = touch(state.projects[idx], data);
        else {
          const fresh = normalizeProject({ ...data, id: undefined });
          const status = fresh.status;
          fresh.status = 'andamento';
          state.projects.unshift(touch(fresh, { status }));
        }
      }
      changed();
    },

    deleteProject(id) {
      state.projects = state.projects.filter(p => p.id !== id);
      changed();
    },

    toggleFinished(id) {
      const p = this.getProject(id);
      if (!p) return;
      const next = p.status === 'finalizado'
        ? { status: 'andamento', progress: Math.min(p.progress, 95) }
        : { status: 'finalizado' };
      this.saveProject({ ...p, ...next });
    },

    setTheme(theme) {
      state.settings.theme = theme;
      persist();
    },

    /* ----- Sincronização com data/projects.json ----- */

    // O que vai para o arquivo publicado (sem tema nem configurações).
    publicData() {
      return {
        schema: SCHEMA_VERSION,
        updatedAt: new Date().toISOString(),
        portfolio: state.portfolio,
        projects: state.projects
      };
    },

    // Busca a lista oficial. Se não houver alterações locais, ela substitui a cópia do navegador.
    // Devolve 'updated' | 'kept-local' | 'unavailable'.
    async pull({ force = false } = {}) {
      let remote;
      try {
        const res = await fetch(DATA_URL + '?t=' + Date.now(), { cache: 'no-store' });
        if (!res.ok) throw new Error(res.status);
        remote = await res.json();
      } catch (e) {
        console.info('[HUB] data/projects.json indisponível (abrindo como arquivo local?)', e);
        return 'unavailable';
      }
      if (state.sync.dirty && !force) return 'kept-local';
      applyRemote(remote);
      persist();
      return 'updated';
    },

    markPublished(updatedAt) {
      state.sync = { dirty: false, remoteUpdatedAt: updatedAt };
      persist();
    },

    exportAll() { return state; },

    importAll(data) {
      // Aceita backups de qualquer versão (inclusive a v1).
      if (!data || !Array.isArray(data.projects)) throw new Error('Backup sem lista de projetos');
      state.portfolio = normalizeProject({ ...(data.portfolio || defaultPortfolio()), id: 'portfolio' });
      state.projects = data.projects.map(normalizeProject);
      changed();
    }
  };
})();
