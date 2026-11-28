/* Componentes visuais: funções que recebem dados e devolvem HTML.
   Para criar um novo tipo de bloco, adicione uma função aqui. */
window.HUB = window.HUB || {};

(function () {
  const { esc, safeUrl, initials, colorFor, formatDate } = HUB.utils;

  const STATUS_LABEL = { andamento: 'Em andamento', pausado: 'Pausado', finalizado: 'Finalizado' };

  // Endereço do site no ar (Vercel ou primeiro "outro link").
  function liveUrl(p) {
    return safeUrl(p.links?.vercel) || safeUrl(p.links?.others?.[0]?.url) || '';
  }

  // Miniatura: imagem escolhida por você > print automático do site > iniciais.
  // Os prints ficam em assets/shots/<id>.jpg e são gerados pelo GitHub Actions
  // (.github/workflows/screenshots.yml) a cada publicação e toda segunda-feira.
  function thumb(p) {
    const src = safeUrl(p.thumbnail, true);
    if (!src && p.id && liveUrl(p)) {
      return `<img class="is-shot" src="assets/shots/${encodeURIComponent(p.id)}.jpg" alt="${esc(p.title)}" loading="lazy" onerror="this.replaceWith(HUB.components.fallbackNode(this.alt))">`;
    }
    if (src) return `<img src="${esc(src)}" alt="${esc(p.title)}" loading="lazy" onload="if(this.naturalWidth/this.naturalHeight<1.3)this.classList.add('is-logo')" onerror="this.replaceWith(HUB.components.fallbackNode(this.alt))">`;
    return `<div class="thumb-fallback" style="background:${colorFor(p.title)}">${esc(initials(p.title))}</div>`;
  }

  function fallbackNode(title) {
    const d = document.createElement('div');
    d.className = 'thumb-fallback';
    d.style.background = colorFor(title);
    d.textContent = initials(title);
    return d;
  }

  function sourceBadge(p) {
    if (p.source === 'externa') {
      return `<span class="badge badge-externa">${esc(p.aiName || 'IA externa')}</span>`;
    }
    if (p.source === 'manual') return `<span class="badge badge-manual">Sem IA</span>`;
    return `<span class="badge badge-claude">Claude</span>`;
  }

  function links(p) {
    const items = [];
    const gh = safeUrl(p.links.github);
    const vc = safeUrl(p.links.vercel);
    if (gh) items.push({ label: 'GitHub', url: gh, icon: '⌥' });
    if (vc) items.push({ label: 'Vercel', url: vc, icon: '▲' });
    p.links.others.forEach(l => {
      const u = safeUrl(l.url);
      if (u) items.push({ label: l.label || 'Link', url: u, icon: '↗' });
    });
    if (!items.length) return '<span class="muted" style="font-size:13px">Sem links ainda</span>';
    return items.map(i =>
      `<a class="link-chip" href="${esc(i.url)}" target="_blank" rel="noopener noreferrer"><span aria-hidden="true">${i.icon}</span>${esc(i.label)}</a>`
    ).join('');
  }

  function progress(p) {
    return `
      <div class="progress" title="Progresso">
        <div class="progress-bar" role="progressbar" aria-valuenow="${p.progress}" aria-valuemin="0" aria-valuemax="100">
          <div class="progress-fill" style="width:${p.progress}%"></div>
        </div>
        <span>${p.progress}%</span>
      </div>`;
  }

  function projectCard(p) {
    const done = p.status === 'finalizado';
    const tags = p.tags.map(t => `<span class="tag">#${esc(t)}</span>`).join('');
    const dateInfo = done && p.finishedAt
      ? `Finalizado em ${formatDate(p.finishedAt)}`
      : `Atualizado em ${formatDate(p.updatedAt)}`;
    return `
      <article class="folder ${done ? 'is-done' : ''}" data-id="${esc(p.id)}">
        <div class="folder-thumb">${thumb(p)}</div>
        <div class="folder-body">
          <h3 class="folder-title">${esc(p.title)}</h3>
          <div class="badges">
            ${sourceBadge(p)}
            <span class="badge badge-${p.status}">${STATUS_LABEL[p.status]}</span>
            ${p.inPortfolio ? '<span class="badge badge-portfolio">No portfólio</span>' : ''}
          </div>
          ${p.description ? `<p class="folder-desc">${esc(p.description)}</p>` : ''}
          ${progress(p)}
          <div class="links">${links(p)}</div>
          ${tags ? `<div class="badges">${tags}</div>` : ''}
          <small class="muted">${dateInfo}</small>
          <div class="folder-actions">
            <button class="btn btn-sm" data-action="toggle">${done ? '↺ Reabrir' : '✓ Finalizar'}</button>
            <button class="btn btn-sm btn-ghost" data-action="edit">Editar</button>
          </div>
        </div>
      </article>`;
  }

  function portfolioHero(p) {
    return `
      <div class="folder-thumb">${thumb(p)}</div>
      <div class="portfolio-info" data-id="portfolio">
        <div>
          <h1>${esc(p.title)}</h1>
          <div class="badges">${sourceBadge(p)}<span class="badge badge-${p.status}">${STATUS_LABEL[p.status]}</span></div>
        </div>
        ${p.description ? `<p class="muted" style="margin:0">${esc(p.description)}</p>` : ''}
        ${progress(p)}
        <div class="links">${links(p)}</div>
        <div><button class="btn btn-sm" data-action="edit">Editar portfólio</button></div>
      </div>`;
  }

  function stats(projects) {
    const total = projects.length;
    const done = projects.filter(p => p.status === 'finalizado').length;
    const doing = projects.filter(p => p.status === 'andamento').length;
    const claude = projects.filter(p => p.source === 'claude').length;
    const ext = projects.filter(p => p.source === 'externa').length;
    const avg = total ? Math.round(projects.reduce((s, p) => s + p.progress, 0) / total) : 0;
    const item = (v, l) => `<div class="stat"><div class="stat-value">${v}</div><div class="stat-label">${l}</div></div>`;
    return item(total, 'Projetos') + item(doing, 'Em andamento') + item(done, 'Finalizados')
      + item(`${claude}/${ext}`, 'Claude / IA externa') + item(avg + '%', 'Progresso médio');
  }

  function otherLinkRow(l = {}) {
    return `
      <div class="other-link-row">
        <input class="input" data-k="label" placeholder="Nome (ex.: Figma)" value="${esc(l.label || '')}">
        <input class="input" data-k="url" placeholder="https://…" value="${esc(l.url || '')}">
        <button type="button" class="btn btn-icon btn-ghost" data-remove-link aria-label="Remover link">✕</button>
      </div>`;
  }

  HUB.components = { projectCard, portfolioHero, stats, otherLinkRow, thumb, fallbackNode, STATUS_LABEL };
})();
