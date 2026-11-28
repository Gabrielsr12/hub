/* Camada de dados.
   Hoje salva no localStorage do navegador. Para trocar por um backend
   no futuro (Supabase, Firebase, API própria…), basta reescrever
   load() e persist() mantendo o mesmo formato de dados. */
window.HUB = window.HUB || {};

(function () {
  const KEY = 'hub:data';
  const SCHEMA_VERSION = 1;
  const listeners = [];

  // Formato de um projeto. Novos campos entram aqui com valor padrão.
  function normalizeProject(p = {}) {
    const now = new Date().toISOString();
    return {
      id: p.id || HUB.utils.uid(),
      title: p.title || 'Sem nome',
      description: p.description || '',
      thumbnail: p.thumbnail || '',
      status: ['andamento', 'pausado', 'finalizado'].includes(p.status) ? p.status : 'andamento',
      progress: Math.max(0, Math.min(100, Number(p.progress) || 0)),
      source: p.source === 'externa' ? 'externa' : 'claude',
      aiName: p.aiName || '',
      links: {
        github: p.links?.github || '',
        vercel: p.links?.vercel || '',
        others: Array.isArray(p.links?.others) ? p.links.others.filter(l => l && l.url) : []
      },
      tags: Array.isArray(p.tags) ? p.tags : [],
      inPortfolio: !!p.inPortfolio,
      createdAt: p.createdAt || now,
      updatedAt: p.updatedAt || now,
      finishedAt: p.finishedAt || null
    };
  }

  function defaultState() {
    return {
      version: SCHEMA_VERSION,
      settings: { theme: 'dark' },
      // O projeto do portfólio fica separado da lista geral (aba própria).
      portfolio: normalizeProject({
        id: 'portfolio',
        title: 'Meu Portfólio',
        description: 'Site de portfólio para o mercado de trabalho. Edite para colocar os links do GitHub e da Vercel.',
        progress: 0,
        tags: ['portfólio']
      }),
      projects: [],
      removedSeeds: []
    };
  }

  // Migrações: quando o formato mudar, adicione um passo aqui.
  function migrate(data) {
    if (!data || typeof data !== 'object') return defaultState();
    // if (data.version < 2) { ...transformações...; data.version = 2; }
    return {
      version: SCHEMA_VERSION,
      settings: { theme: 'dark', ...(data.settings || {}) },
      portfolio: normalizeProject({ ...(data.portfolio || defaultState().portfolio), id: 'portfolio' }),
      projects: (data.projects || []).map(normalizeProject),
      removedSeeds: Array.isArray(data.removedSeeds) ? data.removedSeeds : []
    };
  }

  // Junta os projetos do js/seed.js que ainda não estão salvos no navegador.
  // Projetos que você excluiu não voltam (ficam em removedSeeds).
  function applySeed(st) {
    const seed = HUB.seed || {};
    const ids = new Set(st.projects.map(p => p.id));
    const titles = new Set(st.projects.map(p => p.title.trim().toLowerCase()));
    (seed.projects || []).forEach(sp => {
      // Não duplica: pula se já existe um projeto com o mesmo id ou o mesmo nome.
      if (ids.has(sp.id) || titles.has(sp.title.trim().toLowerCase()) || st.removedSeeds.includes(sp.id)) return;
      st.projects.push(normalizeProject(sp));
    });
    const pl = seed.portfolio?.links;
    if (pl) {
      if (!st.portfolio.links.github) st.portfolio.links.github = pl.github || '';
      if (!st.portfolio.links.vercel) st.portfolio.links.vercel = pl.vercel || '';
    }
    return st;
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

  let state = applySeed(load());

  function persist() {
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch (e) {
      HUB.utils.toast('Não foi possível salvar: armazenamento cheio. Use imagens menores ou URLs.');
      console.error(e);
    }
    listeners.forEach(fn => fn(state));
  }

  function touch(p, patch) {
    const wasDone = p.status === 'finalizado';
    Object.assign(p, patch, { updatedAt: new Date().toISOString() });
    if (p.status === 'finalizado' && !wasDone) { p.finishedAt = p.updatedAt; p.progress = 100; }
    if (p.status !== 'finalizado') p.finishedAt = null;
    return normalizeProject(p);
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
      persist();
    },

    deleteProject(id) {
      state.projects = state.projects.filter(p => p.id !== id);
      if (id.startsWith('seed-') && !state.removedSeeds.includes(id)) state.removedSeeds.push(id);
      persist();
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

    exportAll() { return state; },

    importAll(data) {
      state = applySeed(migrate(data));
      persist();
    }
  };
})();
