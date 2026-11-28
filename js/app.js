/* Inicialização e eventos da interface. */
(function () {
  const { store, components: C, utils: U } = HUB;
  const $ = sel => document.querySelector(sel);

  const ui = {
    grid: $('#project-grid'),
    empty: $('#empty-state'),
    stats: $('#stats'),
    pGrid: $('#portfolio-grid'),
    pEmpty: $('#portfolio-empty'),
    pHero: $('#portfolio-hero'),
    dialog: $('#project-dialog'),
    form: $('#project-form'),
    otherLinks: $('#other-links'),
    thumbPreview: $('#thumb-preview')
  };

  const filters = { search: '', status: '', source: '', sort: 'updated' };

  /* ---------- Renderização ---------- */
  function filtered() {
    const q = filters.search.toLowerCase();
    let list = store.state.projects.filter(p =>
      (!filters.status || p.status === filters.status) &&
      (!filters.source || p.source === filters.source) &&
      (!q || [p.title, p.description, p.aiName, ...p.tags].join(' ').toLowerCase().includes(q))
    );
    const sorters = {
      updated: (a, b) => b.updatedAt.localeCompare(a.updatedAt),
      progress: (a, b) => b.progress - a.progress,
      title: (a, b) => a.title.localeCompare(b.title, 'pt-BR')
    };
    return list.sort(sorters[filters.sort]);
  }

  function render() {
    const list = filtered();
    ui.grid.innerHTML = list.map(C.projectCard).join('');
    ui.empty.hidden = list.length > 0;
    ui.stats.innerHTML = C.stats(store.state.projects);

    const inPortfolio = store.state.projects.filter(p => p.inPortfolio);
    ui.pHero.innerHTML = C.portfolioHero(store.state.portfolio);
    ui.pGrid.innerHTML = inPortfolio.map(C.projectCard).join('');
    ui.pEmpty.hidden = inPortfolio.length > 0;

    document.documentElement.dataset.theme = store.state.settings.theme;
  }

  /* ---------- Abas ---------- */
  function showTab(name) {
    document.querySelectorAll('.tab').forEach(t => {
      const active = t.dataset.tab === name;
      t.classList.toggle('is-active', active);
      t.setAttribute('aria-selected', active);
    });
    document.querySelectorAll('.tab-panel').forEach(p => { p.hidden = p.id !== 'tab-' + name; });
    history.replaceState(null, '', '#' + name);
  }

  /* ---------- Formulário ---------- */
  function setThumbPreview(url, title) {
    ui.thumbPreview.innerHTML = C.thumb({ thumbnail: url, title: title || '?' });
  }

  function toggleAiField() {
    $('#ai-name-field').style.visibility = ui.form.elements.source.value === 'externa' ? 'visible' : 'hidden';
  }

  function openForm(id) {
    const p = id ? store.getProject(id) : null;
    ui.form.reset();
    const f = ui.form.elements;
    f.id.value = p?.id || '';
    f.title.value = p?.title || '';
    f.description.value = p?.description || '';
    f.thumbnail.value = p?.thumbnail?.startsWith('data:') ? '' : (p?.thumbnail || '');
    f.thumbnail.dataset.upload = p?.thumbnail?.startsWith('data:') ? p.thumbnail : '';
    f.status.value = p?.status || 'andamento';
    f.progress.value = p?.progress ?? 0;
    $('#progress-out').textContent = f.progress.value;
    f.source.value = p?.source || 'claude';
    f.aiName.value = p?.aiName || '';
    f.github.value = p?.links.github || '';
    f.vercel.value = p?.links.vercel || '';
    f.tags.value = (p?.tags || []).join(', ');
    f.inPortfolio.checked = !!p?.inPortfolio;
    f.inPortfolio.closest('.check').hidden = id === 'portfolio';
    const pi = p?.portfolioInfo || {};
    f.pfTitle.value = pi.title || '';
    f.pfCor.value = /^#[0-9a-f]{6}$/i.test(pi.cor || '') ? pi.cor : '#4070f4';
    f.pfTipoPt.value = pi.tipo?.pt || '';
    f.pfTipoEn.value = pi.tipo?.en || '';
    f.pfDescPt.value = pi.desc?.pt || '';
    f.pfDescEn.value = pi.desc?.en || '';
    f.pfStack.value = (pi.stack || []).join(', ');
    $('#pf-details').hidden = id === 'portfolio';
    $('#pf-details').open = false;
    ui.otherLinks.innerHTML = (p?.links.others || []).map(C.otherLinkRow).join('');
    $('#dialog-title').textContent = id === 'portfolio' ? 'Editar portfólio' : p ? 'Editar projeto' : 'Novo projeto';
    $('#btn-delete').hidden = !p || id === 'portfolio';
    setThumbPreview(p?.thumbnail, p?.title);
    toggleAiField();
    ui.dialog.showModal();
    f.title.focus();
  }

  function readForm() {
    const f = ui.form.elements;
    return {
      id: f.id.value || undefined,
      title: f.title.value.trim(),
      description: f.description.value.trim(),
      thumbnail: f.thumbnail.value.trim() || f.thumbnail.dataset.upload || '',
      status: f.status.value,
      progress: Number(f.progress.value),
      source: f.source.value,
      aiName: f.source.value === 'externa' ? f.aiName.value.trim() : '',
      links: {
        github: U.safeUrl(f.github.value),
        vercel: U.safeUrl(f.vercel.value),
        others: [...ui.otherLinks.querySelectorAll('.other-link-row')].map(row => ({
          label: row.querySelector('[data-k=label]').value.trim(),
          url: U.safeUrl(row.querySelector('[data-k=url]').value)
        })).filter(l => l.url)
      },
      tags: f.tags.value.split(',').map(t => t.trim()).filter(Boolean),
      inPortfolio: f.inPortfolio.checked,
      portfolioInfo: {
        title: f.pfTitle.value.trim(),
        tipo: { pt: f.pfTipoPt.value.trim(), en: f.pfTipoEn.value.trim() },
        desc: { pt: f.pfDescPt.value.trim(), en: f.pfDescEn.value.trim() },
        stack: f.pfStack.value.split(',').map(t => t.trim()).filter(Boolean),
        cor: f.pfCor.value
      }
    };
  }

  /* ---------- Publicação (data/projects.json no GitHub) ---------- */
  const sync = { busy: false, timer: null, error: '' };

  function renderSync() {
    const el = $('#sync-status');
    const btn = $('#btn-publish');
    el.className = 'sync-status';
    if (sync.busy) { el.textContent = 'Publicando…'; }
    else if (sync.error) { el.textContent = '⚠ ' + sync.error; el.classList.add('is-dirty'); }
    else if (store.state.sync.dirty) { el.textContent = '● Alterações não publicadas'; el.classList.add('is-dirty'); }
    else if (store.state.sync.remoteUpdatedAt) { el.textContent = '✓ Publicado'; el.classList.add('is-ok'); }
    else { el.textContent = ''; }
    btn.disabled = sync.busy;
  }

  async function publish() {
    if (!HUB.github.config().token) {
      U.toast('Configure o token do GitHub para publicar.');
      openSettings();
      return;
    }
    sync.busy = true; sync.error = ''; renderSync();
    try {
      const updatedAt = await HUB.github.publish(store.publicData());
      store.markPublished(updatedAt);
      U.toast('Publicado! O portfólio atualiza em cerca de 1 minuto.');
    } catch (e) {
      sync.error = e.message;
      U.toast('Não foi possível publicar: ' + e.message);
    } finally {
      sync.busy = false; renderSync();
    }
  }

  // Depois de salvar, publica sozinho se a opção estiver ligada.
  function autoPublish() {
    const c = HUB.github.config();
    if (!c.auto || !c.token || !store.state.sync.dirty) return;
    clearTimeout(sync.timer);
    sync.timer = setTimeout(publish, 1500);
  }

  function openSettings() {
    const c = HUB.github.config();
    const f = $('#settings-form').elements;
    f.token.value = c.token;
    f.owner.value = c.owner;
    f.repo.value = c.repo;
    f.branch.value = c.branch;
    f.auto.checked = c.auto;
    $('#settings-dialog').showModal();
  }

  /* ---------- Eventos ---------- */
  function bind() {
    document.querySelectorAll('.tab').forEach(t => t.addEventListener('click', () => showTab(t.dataset.tab)));

    $('#filter-search').addEventListener('input', e => { filters.search = e.target.value; render(); });
    $('#filter-status').addEventListener('change', e => { filters.status = e.target.value; render(); });
    $('#filter-source').addEventListener('change', e => { filters.source = e.target.value; render(); });
    $('#filter-sort').addEventListener('change', e => { filters.sort = e.target.value; render(); });

    $('#btn-new').addEventListener('click', () => openForm(null));

    // Cliques nos cards (delegação de eventos: funciona para cards criados depois).
    document.querySelector('main').addEventListener('click', e => {
      const btn = e.target.closest('[data-action]');
      if (!btn) return;
      const id = btn.closest('[data-id]').dataset.id;
      if (btn.dataset.action === 'edit') openForm(id);
      if (btn.dataset.action === 'toggle') {
        const wasDone = store.getProject(id).status === 'finalizado';
        store.toggleFinished(id);
        U.toast(wasDone ? 'Projeto reaberto' : 'Projeto finalizado 🎉');
      }
    });

    $('#btn-theme').addEventListener('click', () => {
      store.setTheme(store.state.settings.theme === 'light' ? 'dark' : 'light');
    });

    // Formulário
    document.querySelectorAll('dialog [data-close]').forEach(b => b.addEventListener('click', () => b.closest('dialog').close()));
    ui.form.elements.progress.addEventListener('input', e => { $('#progress-out').textContent = e.target.value; });
    ui.form.elements.source.addEventListener('change', toggleAiField);
    ui.form.elements.status.addEventListener('change', e => {
      if (e.target.value === 'finalizado') { ui.form.elements.progress.value = 100; $('#progress-out').textContent = 100; }
    });
    ui.form.elements.thumbnail.addEventListener('input', e => setThumbPreview(e.target.value || ui.form.elements.thumbnail.dataset.upload, ui.form.elements.title.value));

    $('#thumb-file').addEventListener('change', async e => {
      const file = e.target.files[0];
      if (!file) return;
      try {
        const data = await U.resizeImage(file);
        ui.form.elements.thumbnail.value = '';
        ui.form.elements.thumbnail.dataset.upload = data;
        setThumbPreview(data, ui.form.elements.title.value);
      } catch { U.toast('Não consegui ler essa imagem.'); }
      e.target.value = '';
    });
    $('#thumb-clear').addEventListener('click', () => {
      ui.form.elements.thumbnail.value = '';
      ui.form.elements.thumbnail.dataset.upload = '';
      setThumbPreview('', ui.form.elements.title.value);
    });

    $('#btn-add-link').addEventListener('click', () => ui.otherLinks.insertAdjacentHTML('beforeend', C.otherLinkRow()));
    ui.otherLinks.addEventListener('click', e => {
      if (e.target.closest('[data-remove-link]')) e.target.closest('.other-link-row').remove();
    });

    ui.form.addEventListener('submit', e => {
      e.preventDefault();
      const data = readForm();
      if (!data.title) return ui.form.elements.title.focus();
      store.saveProject(data);
      ui.dialog.close();
      U.toast('Salvo!');
    });

    $('#btn-delete').addEventListener('click', () => {
      const id = ui.form.elements.id.value;
      if (id && confirm('Excluir este projeto? Essa ação não pode ser desfeita.')) {
        store.deleteProject(id);
        ui.dialog.close();
        U.toast('Projeto excluído');
      }
    });

    // Publicação e configurações
    $('#btn-publish').addEventListener('click', publish);
    $('#btn-settings').addEventListener('click', openSettings);
    $('#settings-form').addEventListener('submit', e => {
      e.preventDefault();
      const f = e.target.elements;
      HUB.github.saveConfig({
        token: f.token.value.trim(), owner: f.owner.value.trim(), repo: f.repo.value.trim(),
        branch: f.branch.value.trim() || 'main', auto: f.auto.checked
      });
      $('#settings-dialog').close();
      sync.error = '';
      renderSync();
      U.toast('Configurações salvas');
      autoPublish();
    });
    $('#btn-discard').addEventListener('click', async () => {
      if (!confirm('Descartar as alterações deste navegador e voltar para a versão publicada?')) return;
      const r = await store.pull({ force: true });
      $('#settings-dialog').close();
      U.toast(r === 'updated' ? 'Voltou para a versão publicada' : 'Não consegui carregar a versão publicada.');
    });

    // Backup
    $('#btn-export').addEventListener('click', () => {
      U.download(`hub-backup-${new Date().toISOString().slice(0, 10)}.json`, store.exportAll());
    });
    $('#btn-export-portfolio').addEventListener('click', () => {
      const projects = store.state.projects.filter(p => p.inPortfolio);
      U.download('portfolio-projetos.json', { portfolio: store.state.portfolio, projects });
    });
    $('#input-import').addEventListener('change', async e => {
      const file = e.target.files[0];
      if (!file) return;
      try {
        const data = JSON.parse(await file.text());
        if (!confirm('Importar vai substituir os dados atuais do HUB. Continuar?')) return;
        store.importAll(data);
        U.toast('Backup importado!');
      } catch { U.toast('Arquivo JSON inválido.'); }
      finally { e.target.value = ''; }
    });
  }

  store.subscribe(render);
  store.subscribe(renderSync);
  store.subscribe(autoPublish);
  bind();
  render();
  renderSync();
  showTab(location.hash === '#portfolio' ? 'portfolio' : 'projects');

  // Carrega a lista oficial publicada (data/projects.json).
  store.pull().then(r => {
    if (r === 'kept-local') U.toast('Você tem alterações não publicadas neste navegador.');
    renderSync();
  });
})();
