// ── Dashboard data cards (governance + themed risk + RCSA metrics) ──
function renderMeasureSummary(assessment) {
  // The Control 1/2/3 cards moved into the per-lens Reporting screens; the main
  // dashboard keeps the (DORA) Capability Lens and the Planning extract. All
  // lens-specific analysis lives in the reports now, so force the DORA lens here.
  if (typeof activeLens !== 'undefined') activeLens = 'dora';
  if (typeof updateSiteSubtitle === 'function') updateSiteSubtitle();
  // The Capability Lens card now lives in the DORA Reporting screen; the main
  // dashboard keeps only the Planning extract (+ Assessment History).
  const planSlot = document.getElementById("planning-card-row");
  if (planSlot) planSlot.innerHTML = renderPlanningCard(assessment);
}

// ── Control 1 · Applicable DORA articles/RTS objectives covered by Policies and Group Standards card ──────────────────
// The Gate-1 view: of the DORA obligations, how many have an owned policy /
// group-standard statement. Uncovered obligations (no statement at all) are the
// compliance gap and are listed in red. Reads buildDoraObligations.
//
// Two sortable tables: per-article coverage, and the uncovered-obligations
// action list. Both carry the Capability the DORA upload links each article to.

// ── Table A: per-article coverage ──
let _d1aRows = [], _d1aSort = { col: null, dir: 1 };
const D1A_FIELD = { pillar: r => (typeof activeLens !== 'undefined' && activeLens !== 'dora') ? (r.group || '') : doraPillarShortForCap(r.capability), article: r => r.article || '', capability: r => r.capability || '', covered: r => r.pct };
function d1aSortRows() {
  if (!_d1aSort.col) return _d1aRows;
  const f = D1A_FIELD[_d1aSort.col] || D1A_FIELD.article, dir = _d1aSort.dir;
  return _d1aRows.slice().sort((a, b) => {
    const va = f(a), vb = f(b);
    if (typeof va === 'number' && typeof vb === 'number') return (va - vb) * dir || a.article.localeCompare(b.article);
    return String(va).localeCompare(String(vb)) * dir;
  });
}
function d1aHead() {
  const arrow = c => _d1aSort.col === c ? `<span class="mrt-arrow">${_d1aSort.dir === 1 ? '▲' : '▼'}</span>` : '';
  const th = (k, label, cls) => `<th class="mrt-sort${cls ? ' ' + cls : ''}" onclick="sortDora1Art('${k}')">${label}${arrow(k)}</th>`;
  return `<tr>${th('pillar', escHtml(lensGroupLabel()))}${th('article', escHtml(lensLabel()) + ' reference')}${th('capability', 'Capability')}${th('covered', 'Objectives covered')}</tr>`;
}
// Lens-aware pillar tag for an article/coverage row: DORA from the capability
// name (unchanged), MiCA/NIST from the row's group.
function lensRowPillarTag(r) {
  if (typeof activeLens !== 'undefined' && activeLens !== 'dora') return pillarTag(pillarShortById(r.group || '__other'));
  return pillarTag(doraPillarShortForCap(r.capability));
}
function d1aBody(rows) {
  return rows.map(r => {
    const full = r.covered === r.total;
    return `<tr>
      <td class="pil-col">${lensRowPillarTag(r)}</td>
      <td class="dora-art-c">${escHtml(r.article)}</td>
      <td class="dora-cap-c">${escHtml(r.capability) || '<span class="src-zero">—</span>'}</td>
      <td class="dora-artcov-c">
        <div class="dora-frac"><span class="dora-frac-num ${full ? '' : 'dora-frac-partial'}">${r.covered}<span class="dora-frac-den">/${r.total}</span></span>
        <span class="dora-mini-bar"><i style="width:${r.pct}%"></i></span></div>
      </td>
    </tr>`;
  }).join('');
}
function sortDora1Art(col) {
  if (_d1aSort.col === col) _d1aSort.dir *= -1; else _d1aSort = { col, dir: 1 };
  const tb = document.getElementById('d1a-tbody'), th = document.getElementById('d1a-thead');
  if (tb) tb.innerHTML = d1aBody(d1aSortRows());
  if (th) th.innerHTML = d1aHead();
}

// ── Table B: uncovered obligations (action list) ──
let _d1uRows = [], _d1uSort = { col: null, dir: 1 };
const D1U_FIELD = { pillar: r => (typeof activeLens !== 'undefined' && activeLens !== 'dora') ? (r.group || '') : doraPillarShortForCap(r.capability), article: r => r.article || '', capability: r => r.capability || '', obligation: r => r.obligationId || '', requirement: r => r.requirement || '' };
function d1uSortRows() {
  if (!_d1uSort.col) return _d1uRows;
  const f = D1U_FIELD[_d1uSort.col] || D1U_FIELD.article, dir = _d1uSort.dir;
  return _d1uRows.slice().sort((a, b) => String(f(a)).localeCompare(String(f(b)), undefined, { numeric: true }) * dir);
}
function d1uHead() {
  const arrow = c => _d1uSort.col === c ? `<span class="mrt-arrow">${_d1uSort.dir === 1 ? '▲' : '▼'}</span>` : '';
  const th = (k, label) => `<th class="mrt-sort" onclick="sortDora1Unc('${k}')">${label}${arrow(k)}</th>`;
  return `<tr>${th('pillar', escHtml(lensGroupLabel()))}${th('article', escHtml(lensLabel()) + ' ref')}${th('capability', 'Capability')}${th('obligation', 'Paragraph')}${th('requirement', 'Objective')}</tr>`;
}
function d1uBody(rows) {
  return rows.map(o => `<tr>
    <td class="pil-col">${lensRowPillarTag(o)}</td>
    <td class="dora-uncov-art">${escHtml(o.article)}</td>
    <td class="dora-uncov-cap">${escHtml(o.capability) || '—'}</td>
    <td class="dora-uncov-obl">${escHtml(o.obligationId)}</td>
    <td class="dora-uncov-req">${escHtml(o.requirement)}</td>
  </tr>`).join('');
}
function sortDora1Unc(col) {
  if (_d1uSort.col === col) _d1uSort.dir *= -1; else _d1uSort = { col, dir: 1 };
  const tb = document.getElementById('d1u-tbody'), th = document.getElementById('d1u-thead');
  if (tb) tb.innerHTML = d1uBody(d1uSortRows());
  if (th) th.innerHTML = d1uHead();
}

function renderDoraCoverageCard(assessment) {
  const model = buildDoraObligations(
    lensRows(assessment), assessment.policyRows || [], assessment.riskPolicyFacts || []);
  const LBL = lensLabel(), UNIT = activeFramework().unitLabel;
  const title = `Control 1 &middot; Applicable ${escHtml(LBL)} ${escHtml(UNIT)} objectives covered by Policies and Group Standards`;
  const header = (icon, desc) => `
    <div class="measure-card-header">
      <span class="measure-icon">${icon}</span>
      <div style="flex:1"><h3 class="measure-card-title">${title}</h3><p class="measure-card-desc">${desc}</p></div>
    </div>`;

  if (!model.totalObligations) {
    const hint = activeLens === 'dora'
      ? 'No DORA mapping uploaded yet. Use <b>+ New / Edit Assessment → Import DORA Mapping</b>.'
      : `No ${escHtml(LBL)} mapping loaded for this assessment yet. Switch on ${escHtml(LBL)}, then import its objective mapping (the same wizard writes to the ${escHtml(LBL)} module).`;
    return `<div class="card measure-card">${header('⚖️', 'The regulatory obligation universe — mapped to owned policy &amp; group-standard statements.')}
      <p class="policy-no-data" style="margin:.5rem 0">${hint}</p></div>`;
  }

  const covered   = model.coveredObligations;
  const total     = model.totalObligations;
  const uncovered = total - covered;
  const pct       = model.completenessPct;
  const desc = `<b>${covered}</b> of <b>${total}</b> ${escHtml(LBL)} objectives covered by a statement &middot; <b>${pct}%</b> complete &middot; <b class="${uncovered ? 'dora-gap-num' : ''}">${uncovered}</b> uncovered.`;

  _d1aRows = model.articles.map(a => {
    const cov = a.obligations.filter(o => o.covered).length, tot = a.obligations.length;
    return { article: a.article, capability: a.capability || '', group: a.group || '', covered: cov, total: tot, pct: tot ? Math.round(100 * cov / tot) : 0 };
  });
  _d1aSort = { col: null, dir: 1 };
  _d1uRows = model.obligations.filter(o => !o.covered);
  _d1uSort = { col: null, dir: 1 };

  const uncovBlock = _d1uRows.length ? `
    <div class="dora-uncov-block collapsed">
      <div class="dora-uncov-hdr" onclick="toggleActBlock(this)"><span class="act-caret">▾</span> To reach 100% — objectives with no owned statement (${_d1uRows.length})</div>
      <div class="act-body rcsa-table-wrap">
        <table class="dora-uncov-tbl">
          <thead id="d1u-thead">${d1uHead()}</thead>
          <tbody id="d1u-tbody">${d1uBody(d1uSortRows())}</tbody>
        </table>
      </div>
    </div>` : `<p class="dora-all-covered">✓ Every DORA obligation is backed by an owned statement.</p>`;

  return `
    <div class="card measure-card">
      ${header('⚖️', desc)}
      ${cmProgressBar(pct)}
      ${uncovBlock}
    </div>`;
}

// Collapse / expand an action-list block (shared by all three Control cards).
function toggleActBlock(hdr) {
  const b = hdr.closest('.act-block, .dora-uncov-block');
  if (b) b.classList.toggle('collapsed');
}

// Shared "at a glance" progress bar (green fill on a red track). Used by all
// three Control cards so they read consistently.
function cmProgressBar(pct) {
  return `<div class="dora-bar-wrap">
      <div class="dora-bar"><i class="dora-bar-fill" style="width:${pct}%"></i></div>
      <span class="dora-bar-pct">${pct}%</span>
    </div>`;
}

// ── Risk-profile table (shared by the governance + Pre-DORA cards) ──
// "Elevated risks only" is a shared, persisted toggle across every risk-profile
// card on the screen.
function toggleRpElevated(el) {
  window._rpElevated = el.checked;
  document.querySelectorAll('.rp-card').forEach(c => c.classList.toggle('rp-elevated', el.checked));
  document.querySelectorAll('.rp-elev-toggle').forEach(cb => { cb.checked = el.checked; });
}
function rpElevToggle() {
  const on = window._rpElevated !== false;   // default ON
  return `<label class="rp-toggle"><input type="checkbox" class="rp-elev-toggle" ${on ? 'checked' : ''} onchange="toggleRpElevated(this)"> Elevated risks only</label>`;
}
function rpResCell(k) {
  if (k.band === 'na') return '<span class="rp-res rp-res-na">Not assessed</span>';
  const cls = { extreme: 'rp-res-extreme', significant: 'rp-res-significant', moderate: 'rp-res-moderate', low: 'rp-res-low', none: 'rp-res-low' }[k.band];
  const lbl = { extreme: 'Extreme', significant: 'Significant', moderate: 'Moderate', low: 'Low', none: 'Low' }[k.band];
  return `<span class="rp-res ${cls}">${lbl} &middot; ${k.residual}</span>`;
}
function rpFrac(n, d, eff) {
  const w = d > 0 ? Math.round(100 * n / d) : 0;
  const num = n === 0 ? `<span class="rp-zero">0</span>` : `${n}`;
  return `<div class="rp-frac"><span class="rp-frac-num">${num}<span class="rp-den">/${d}</span></span><span class="rp-bar${eff ? ' rp-bar-eff' : ''}"><i style="width:${w}%"></i></span></div>`;
}
function rpConfCell(k) {
  if (k.conf === 'na') return '<span class="rp-conf rp-conf-na">n/a</span>';
  const cls = { low: 'rp-conf-low', med: 'rp-conf-med', high: 'rp-conf-high' }[k.conf];
  const lbl = { low: 'Low', med: 'Medium', high: 'High' }[k.conf];
  return `<span class="rp-conf ${cls}">${lbl} &middot; ${k.testedPct}%</span>`;
}
// risks: finalized per-risk profile (buildRiskProfile). wrap: box the table in a
// bordered panel (for embedding in a cell); false renders the bare table.
function renderRiskProfileTable(risks, wrap) {
  if (!risks || !risks.length) return '<div class="rp-empty">No risks mapped &mdash; coverage gap.</div>';
  const body = risks.map(k => {
    const cls = 'rp-row' + (k.isAct ? ' rp-act' : (k.elevated ? ' rp-elev' : ''));
    const owner = (k.owner || '').trim();
    return `<tr class="${cls}">
      <td><div class="rp-title">${escHtml(k.title)}</div>${owner ? `<div class="rp-owner">Risk owner &middot; ${escHtml(owner)}</div>` : ''}</td>
      <td class="rp-num">${rpResCell(k)}</td>
      <td class="rp-num">${rpFrac(k.implemented, k.active)}</td>
      <td class="rp-num">${rpFrac(k.tested, k.active)}</td>
      <td class="rp-num">${rpFrac(k.effective, k.active, true)}</td>
      <td class="rp-num">${rpConfCell(k)}</td>
    </tr>`;
  }).join('');
  const allClear = risks.some(k => k.isAct || k.elevated)
    ? ''
    : `<tr class="rp-allclear"><td colspan="6">No elevated risks &mdash; all well-controlled.</td></tr>`;
  const table = `<table class="rp-table">
      <thead><tr><th>Risk</th><th class="rp-num">Residual</th><th class="rp-num">Implemented</th><th class="rp-num">Tested</th><th class="rp-num">Effective</th><th class="rp-num">Confidence</th></tr></thead>
      <tbody>${body}${allClear}</tbody></table>`;
  return wrap ? `<div class="rp-panel">${table}</div>` : table;
}

// ── Sources — policy-import summary (main working screen) ──────────
// One row per capability × document from the policy upload: how many
// risk-treatment measures (statements) it holds and its approval status.
let _srcRows = [];
let _srcSort = { col: 'capName', dir: 1 };
const SRC_STATUS_RANK = { approved: 0, partial: 1, draft: 2 };
const SRC_FIELD = {
  pillar:   r => r.pillarShort || '',
  capName:  r => r.capName || '',
  document: r => r.document || '',
  type:     r => r.type || '',
  tracked:  r => r.riskTracked || 0,
  imp:       r => r.imp || 0,
  part:      r => r.part || 0,
  unknown:   r => r.unknown || 0,
  excE:      r => r.excE || 0,
  excWT:     r => r.excWT || 0,
  excWP:     r => r.excWP || 0,
  status:   r => SRC_STATUS_RANK[r.status] ?? 9,
};
function srcSortRows() {
  const f = SRC_FIELD[_srcSort.col] || SRC_FIELD.capName;
  const dir = _srcSort.dir;
  return _srcRows.slice().sort((a, b) => {
    const va = f(a), vb = f(b);
    if (typeof va === 'number' && typeof vb === 'number') return (va - vb) * dir;
    return String(va).localeCompare(String(vb)) * dir;
  });
}
function srcHead() {
  const arrow = c => _srcSort.col === c ? `<span class="mrt-arrow">${_srcSort.dir === 1 ? '▲' : '▼'}</span>` : '';
  const th = (k, label, cls) => `<th class="mrt-sort${cls ? ' ' + cls : ''}" onclick="sortSourcesTable('${k}')">${label}${arrow(k)}</th>`;
  return `<tr>
    ${th('pillar', 'DORA Pillar')}
    ${th('capName', 'Capability')}
    ${th('document', 'Document')}
    ${th('type', 'Type')}
    ${th('tracked', 'Control backed statements', 'src-track-h')}
    ${th('imp', 'I', 'src-disp')}
    ${th('part', 'PI', 'src-disp')}
    ${th('unknown', 'U', 'src-disp')}
    ${th('excE', 'E', 'src-disp')}
    ${th('excWT', 'WT', 'src-disp')}
    ${th('excWP', 'WP', 'src-disp')}
    ${th('status', 'Document status', 'src-status')}
    <th class="src-risks-h">Risks</th>
  </tr>`;
}
function srcBody(rows) {
  const badge = r => {
    const map = { approved: ['gov-approved', 'Approved'], draft: ['gov-draft', 'Draft'], partial: ['gov-partial', 'Partial'] };
    const [cls, txt] = map[r.status];
    return `<span class="gov-badge ${cls}" title="${r.approved} approved &middot; ${r.draft} draft (of ${r.total})">${txt}</span>`;
  };
  const disp = (n, cls, tip) => `<td class="src-disp ${n ? cls : ''}" title="${tip}">${n ? n : '<span class="src-zero">·</span>'}</td>`;
  const trackCell = r => {
    const w = r.total > 0 ? Math.round(100 * r.riskTracked / r.total) : 0;
    return `<div class="rp-track"><span class="rp-track-num">${r.riskTracked}<span class="rp-den"> / ${r.total}</span></span><span class="rp-track-bar"><i style="width:${w}%"></i></span></div>`;
  };
  const riskList = r => (r.risks && r.risks.length)
    ? r.risks.map(k => `<div class="src-risk-item" title="${escHtml(k.title)}">${escHtml(k.title)}</div>`).join('')
    : '<span class="src-zero">—</span>';
  return rows.map(r => `<tr>
    <td class="pil-col">${pillarTag(r.pillarShort)}</td>
    <td class="src-cap" title="${r.capName}">${shortName(r.capName)}</td>
    <td class="src-doc"><div class="src-doc-name" title="${escHtml(r.document)}">${r.document}</div></td>
    <td class="src-type">${r.type}</td>
    <td class="src-track" title="${r.riskTracked} of ${r.total} statement(s) backed by a control">${trackCell(r)}</td>
    ${disp(r.imp, 'src-disp-imp', `${r.imp || 0} statement(s) marked Implemented`)}
    ${disp(r.part, 'src-disp-temp', `${r.part || 0} statement(s) marked Part-implemented`)}
    ${disp(r.unknown, 'src-disp-perm', `${r.unknown || 0} statement(s) Unknown or blank (a blank is never treated as implemented)`)}
    ${disp(r.excE, 'src-disp-perm', `${r.excE || 0} Exemption (E): objective applies but cannot be implemented (technical)`)}
    ${disp(r.excWT, 'src-disp-temp', `${r.excWT || 0} Waiver Temporary (WT): applies but need time / a new tool`)}
    ${disp(r.excWP, 'src-disp-perm', `${r.excWP || 0} Waiver Permanent (WP): applies but we will not build it (regulatory)`)}
    <td class="src-status">${badge(r)}</td>
    <td class="src-risks">${riskList(r)}</td>
  </tr>`).join('');
}
function sortSourcesTable(col) {
  if (_srcSort.col === col) _srcSort.dir *= -1;
  else _srcSort = { col, dir: 1 };
  const tb = document.getElementById('src-tbody');
  const th = document.getElementById('src-thead');
  if (tb) tb.innerHTML = srcBody(srcSortRows());
  if (th) th.innerHTML = srcHead();
}

// ── Ownership — who owns our policy statements (and their controls) ──
// One row per accountable owner within a document: statements owned and the
// controls operationalising them. Reads buildPolicyOwnership. Sortable.
let _ownRows = [], _ownSort = { col: 'capName', dir: 1 }, _ownDimLabel = 'Capability';
const OWN_FIELD = {
  capName:    r => r.capName || '',
  document:   r => r.document || '',
  owner:      r => r.owner || '',
  statements: r => r.statements || 0,
  controls:   r => { const t = (r.ctrlImpl || 0) + (r.ctrlDraft || 0); return t ? (r.ctrlImpl || 0) / t : -1; },
};
// Stacked bar of the owner's controls: draft (blue) + implemented (green).
function ownCtrlBar(r) {
  const draft = r.ctrlDraft || 0, impl = r.ctrlImpl || 0, tot = draft + impl;
  if (!tot) return '<span class="src-zero">—</span>';
  const pctD = 100 * draft / tot, pctI = 100 * impl / tot;
  return `<div class="exm-bar" title="${impl} implemented · ${draft} draft (of ${tot} control${tot === 1 ? '' : 's'})">
    <span class="exm-bar-num">${impl}<span class="exm-den">/${tot}</span></span>
    <span class="exm-track exm-stack">
      <i class="exm-seg-draft" style="width:${pctD}%" title="Draft controls: ${draft}"></i>
      <i class="exm-seg-impl" style="width:${pctI}%" title="Implemented controls: ${impl}"></i>
    </span>
  </div>`;
}
function ownSortRows() {
  const f = OWN_FIELD[_ownSort.col] || OWN_FIELD.capName, dir = _ownSort.dir;
  return _ownRows.slice().sort((a, b) => {
    const va = f(a), vb = f(b);
    if (typeof va === 'number' && typeof vb === 'number') return (va - vb) * dir || a.capName.localeCompare(b.capName) || a.owner.localeCompare(b.owner);
    return String(va).localeCompare(String(vb)) * dir || a.owner.localeCompare(b.owner);
  });
}
function ownHead() {
  const arrow = c => _ownSort.col === c ? `<span class="mrt-arrow">${_ownSort.dir === 1 ? '▲' : '▼'}</span>` : '';
  const th = (k, label, cls) => `<th class="mrt-sort${cls ? ' ' + cls : ''}" onclick="sortOwnershipTable('${k}')">${label}${arrow(k)}</th>`;
  const ctrlLbl = 'Controls owned — <span class="exm-th-draft">draft</span> · <span class="exm-th-impl">implemented</span>';
  return `<tr>${th('capName', escHtml(_ownDimLabel))}${th('document', 'Document')}${th('owner', 'Owner')}${th('statements', 'Statements owned', 'own-num')}${th('controls', ctrlLbl)}</tr>`;
}
function ownBody(rows) {
  return rows.map(r => `<tr>
    <td class="src-cap" title="${escHtml(r.capName)}">${escHtml(shortName(r.capName))}</td>
    <td class="src-doc"><div class="src-doc-name" title="${escHtml(r.document)}">${escHtml(r.document)}</div></td>
    <td class="own-owner${r.owner === 'Unassigned' ? ' own-unassigned' : ''}">${escHtml(r.owner)}</td>
    <td class="own-num">${r.statements}</td>
    <td>${ownCtrlBar(r)}</td>
  </tr>`).join('');
}
function sortOwnershipTable(col) {
  if (_ownSort.col === col) _ownSort.dir *= -1;
  else _ownSort = { col, dir: 1 };
  const tb = document.getElementById('own-tbody');
  const th = document.getElementById('own-thead');
  if (tb) tb.innerHTML = ownBody(ownSortRows());
  if (th) th.innerHTML = ownHead();
}
function renderOwnershipCard(assessment) {
  const LPol = (typeof lensPolicy === 'function') ? lensPolicy(assessment) : (assessment.policyRows || []);
  const LFac = (typeof lensFacts === 'function') ? lensFacts(assessment) : (assessment.riskPolicyFacts || []);
  const capNameFn = (typeof lensCapName === 'function') ? (id => lensCapName(assessment, id)) : null;
  _ownDimLabel = (typeof lensDimLabel === 'function') ? lensDimLabel() : 'Capability';
  const docCaps = (typeof buildStatementDocCaps === 'function') ? buildStatementDocCaps(assessment) : null;
  const rows = buildPolicyOwnership(LPol, LFac, capNameFn, docCaps);
  const header = desc => `
    <div class="measure-card-header">
      <span class="measure-icon">👤</span>
      <div style="flex:1"><h3 class="measure-card-title">Policy statement ownership</h3><p class="measure-card-desc">${desc}</p></div>
    </div>`;
  if (!rows.length) {
    return `<div class="card measure-card">${header('Who is accountable for each policy and group-standard statement, and the controls behind them. Import policy data to populate this.')}<p class="policy-no-data" style="margin:.5rem 0">No policy data uploaded yet.</p></div>`;
  }
  const owners = new Set(rows.map(r => r.owner)); owners.delete('Unassigned');
  const totalStmts = rows.reduce((s, r) => s + r.statements, 0);
  const totalCtrls = rows.reduce((s, r) => s + r.controls, 0);
  const desc = `<b>${owners.size}</b> accountable owner${owners.size === 1 ? '' : 's'} across ${rows.length} document assignment${rows.length === 1 ? '' : 's'} &middot; ${totalStmts} statements &middot; ${totalCtrls} controls.`;

  _ownRows = rows;
  _ownSort = { col: 'capName', dir: 1 };
  const copyBtn = (typeof actCopyBtn === 'function') ? actCopyBtn() : '';
  return `
    <div class="card measure-card">
      ${header(desc)}
      <div class="act-block collapsed">
        <div class="act-hdr" onclick="toggleActBlock(this)"><span class="act-caret">▾</span> Ownership detail table ${copyBtn}</div>
        <div class="act-body"><div class="rcsa-table-wrap">
          <table class="src-table own-table">
            <colgroup><col class="own-c-cap"><col class="own-c-doc"><col class="own-c-owner"><col class="own-c-num"><col class="own-c-bar"></colgroup>
            <thead id="own-thead">${ownHead()}</thead>
            <tbody id="own-tbody">${ownBody(ownSortRows())}</tbody>
          </table>
        </div></div>
      </div>
    </div>`;
}

// ── Full DORA → Control traceability (one flat, Excel-filterable table) ──
function copyTraceTable(btn) {
  const table = btn.closest('.card').querySelector('table.trace-tbl');
  if (!table) return;
  const tsv = [...table.querySelectorAll('tr')].map(tr =>
    [...tr.querySelectorAll('th,td')].map(c => (c.innerText || '').trim().replace(/\s+/g, ' ')).join('\t')
  ).join('\n');
  navigator.clipboard.writeText(tsv).then(() => {
    const o = btn.textContent; btn.textContent = 'Copied ✓'; setTimeout(() => { btn.textContent = o; }, 1500);
  }).catch(() => { btn.textContent = 'Copy failed'; });
}
// ── Capability / Service / Category lens — the exec pillar card, scoped to one
// dimension value ──
// A meeting aid: pick a dimension value (DORA Capability / MiCA Service / NIST
// Category) and see its coverage / operationalisation / effectiveness rendered
// as the exact same card the executive report draws per pillar (renderExecPillar),
// so the discussion ties back to the active framework.
let _capLensA = null;
// The dropdown's dimension values for the active lens: DORA uses CONFIG
// capabilities; MiCA/NIST use the per-assessment groups (Services / Categories)
// captured at policy import.
function lensDims(assessment) {
  const isDora = (typeof activeLens === 'undefined') || activeLens === 'dora';
  if (isDora) return (CONFIG.capabilities || []).map(c => ({ id: c.id, name: c.name }));
  const g = (typeof lensGroups === 'function') ? (lensGroups(assessment) || []) : [];
  if (g.length) return g.map(x => ({ id: x.id, name: x.name }));
  // Fallback: derive the dimension values from the statements present.
  const pol = (typeof lensPolicy === 'function') ? lensPolicy(assessment) : [];
  const seen = new Map();
  pol.forEach(pr => { if (!seen.has(pr.capId)) seen.set(pr.capId, (typeof lensCapName === 'function') ? lensCapName(assessment, pr.capId) : pr.capId); });
  return [...seen].map(([id, name]) => ({ id, name }));
}
function renderCapabilityLensCard(assessment) {
  _capLensA = assessment;
  const dims = lensDims(assessment);
  if (!dims.length) return '';
  const dimLbl = (typeof lensDimLabel === 'function') ? lensDimLabel() : 'Capability';
  const trace   = buildTraceabilityRows(assessment);
  const present = new Set(trace.rows.map(r => r.capability).filter(Boolean));
  // Only dimension values with mapped data get a button; fall back to all of them.
  const shown = dims.filter(c => present.has(c.name));
  _capLensDims = shown.length ? shown : dims;
  _capLensSel = null;
  // Open on the worst-rated one — the capability the board is most likely to ask about.
  const RANK = { red: 0, amber: 1, green: 2 };
  const ragOf = c => { const s = buildCapabilitySummary(assessment, c.id, 'all'); return s && s.hasData ? (RANK[s.rag] ?? 3) : 4; };
  const worst = _capLensDims.reduce((best, c) => (ragOf(c) < ragOf(best) ? c : best), _capLensDims[0]);
  const firstCap = _capLensDims.find(c => c.id === _capLensCapId) || worst;
  // On DORA Reporting the capability is picked from the By DORA pillar table
  // above (boardOpenLens), so the live view carries no picker of its own; the
  // MiCA / NIST reports have no such table and keep the buttons.
  const isDora = (typeof activeLens === 'undefined') || activeLens === 'dora';
  const how = isDora
    ? `Pick a ${escHtml(dimLbl.toLowerCase())} in <b>By ${escHtml(lensGroupLabel())}</b> above, open an article, then select any item for its details.`
    : 'Open an article, then select any item for its details.';
  return `
    <div class="card measure-card caplens-card bd-lens">
      <div class="bd-lens-hd">
        <div>
          <h3 class="measure-card-title">Live view &mdash; trace a ${escHtml(dimLbl.toLowerCase())} to its ${escHtml(lensLabel())} objectives</h3>
          <p class="measure-card-desc">From ${escHtml(lensLabel())} objective to the policy statement and the control that proves it. ${how}</p>
        </div>
        <div class="caplens-src-lbl">Source
          <div class="caplens-src" role="tablist" aria-label="Statement source">
            ${CAPLENS_SOURCES.map(([v, l]) => `<button type="button" class="cls-tab${v === _capLensSource ? ' cls-tab-on' : ''}" role="tab" aria-selected="${v === _capLensSource}" data-src="${v}" onclick="capLensSetSource('${v}')">${v === 'all' ? escHtml(lensLabel()) : l}</button>`).join('')}
          </div>
        </div>
      </div>
      ${isDora ? '' : `<nav class="bd-pills" id="caplens-pills" aria-label="${escHtml(dimLbl)}">${capLensPills(firstCap.id)}</nav>`}
      <div id="caplens-body">${capLensBody(assessment, firstCap.id)}</div>
    </div>`;
}
// Statement-source lens: DORA (all sources combined), Policy (Local Policy
// statements only), Group Standard only. Re-scopes the scorecard and trace.
const CAPLENS_SOURCES = [['all', 'DORA'], ['policy', 'Policy'], ['group', 'Group Standard']];
let _capLensSource = 'all';
let _capLensCapId = null;
let _capLensDims = [];
let _capLensMode = 'all';   // trace filter — see CAPLENS_MODES
let _capLensSel = null;     // selected trace item key (o0-1, o0-1-s0, o0-1-s0-k1)
let _capLensOpen = {};      // article index → open; unset = the mode's default
// Trace filters. "all" starts every article collapsed; the others open the
// articles that have something to show.
const CAPLENS_MODES = [
  ['all',       'Everything'],
  ['undoc',     'Not documented'],
  ['unimpl',    'Not implemented'],
  ['uneff',     'Not effective'],
];
function capLensPills(activeId) {
  return _capLensDims.map(c => {
    const s = _capLensA ? buildCapabilitySummary(_capLensA, c.id, 'all') : null;
    const rag = s && s.hasData ? s.rag : '';
    const on = c.id === activeId;
    return `<button type="button" class="bd-pill${on ? ' is-on' : ''}" data-cap="${escHtml(c.id)}" aria-pressed="${on}" onclick="updateCapabilityLens('${escHtml(c.id)}')"><i class="bd-dot bd-dot-${rag || 'none'}" aria-hidden="true"></i>${escHtml(c.name.replace(/^ICT /, ''))}</button>`;
  }).join('');
}
function capLensRefresh() {
  if (!_capLensA || _capLensCapId == null) return;
  const body = document.getElementById('caplens-body');
  if (!body) return;
  body.innerHTML = capLensBody(_capLensA, _capLensCapId);
  // Keep keyboard focus on the item that was just selected or toggled.
  const keep = _capLensFocus && body.querySelector(`[data-key="${_capLensFocus}"]`);
  if (keep) keep.focus({ preventScroll: true });
  _capLensFocus = null;
}
let _capLensFocus = null;
function updateCapabilityLens(capId) {
  _capLensCapId = capId;
  _capLensSel = null;
  _capLensOpen = {};
  const pills = document.getElementById('caplens-pills');
  if (pills) pills.innerHTML = capLensPills(capId);
  capLensRefresh();
}
function capLensSetSource(src) {
  _capLensSource = src;
  _capLensSel = null;
  _capLensOpen = {};
  document.querySelectorAll('.caplens-src .cls-tab').forEach(b => {
    const on = b.dataset.src === src; b.classList.toggle('cls-tab-on', on); b.setAttribute('aria-selected', on);
  });
  capLensRefresh();
}
function capLensSetMode(mode) { _capLensMode = mode; _capLensSel = null; _capLensOpen = {}; capLensRefresh(); }
function capLensSelect(key) { _capLensSel = _capLensSel === key ? null : key; _capLensFocus = key; capLensRefresh(); }
function capLensToggleArt(i) {
  const open = _capLensOpen[i] !== undefined ? _capLensOpen[i] : _capLensMode !== 'all';
  _capLensOpen[i] = !open;
  _capLensFocus = 'art' + i;
  capLensRefresh();
}
// Short scope note shown when a single source is active.
function capLensSrcNote(source) {
  return source === 'policy' ? ' · Local Policy only'
       : source === 'group'  ? ' · Group Standard only' : '';
}

// The selected capability: summary, three-stage scorecard, then the trace.
function capLensBody(a, capId) {
  _capLensCapId = capId;
  const s = buildCapabilitySummary(a, capId, _capLensSource);
  const sc = s.scorecard;
  const rag = BD_RAG[s.rag] || null;
  const tree = buildCapabilityTree(a, capId, _capLensSource);
  const trace = renderCapTrace(tree, _capLensSource);
  const cell = (label, m, unit) => `<div class="exsum-cell bd-mini"><span class="exsum-lbl">${label}</span><b>${m.d ? m.pct + '%' : '—'}</b><span class="exsum-frac">${m.d ? `${m.n} of ${m.d} ${unit}` : `No ${unit} yet`}</span></div>`;
  return `
    <div class="bd-lens-sum">
      <div class="bd-lens-id">
        <span class="bd-lens-meta">${escHtml(s.short || '')}${rag ? ` · <b class="bd-txt-${s.rag}">${rag.label}</b>` : ''}${capLensSrcNote(_capLensSource)}</span>
        <h4 class="bd-lens-name">${escHtml(s.name || '')}</h4>
        <p class="bd-lens-sentence">${trace.sentence}</p>
      </div>
      <div class="caplens-scorecard bd-minis">
        ${cell('Documented', sc.documented, 'objectives')}${cell('Implemented', sc.operationalised, 'statements')}${cell('Effective', sc.effective, 'live controls')}
      </div>
    </div>
    <div class="bd-lens-bar">
      <div class="bd-seg" role="group" aria-label="Show">
        ${CAPLENS_MODES.map(([v, l]) => `<button type="button" aria-pressed="${v === _capLensMode}" onclick="capLensSetMode('${v}')">${l}${v === 'all' ? '' : ` <span class="bd-seg-n">${trace.counts[v]}</span>`}</button>`).join('')}
      </div>
      <div class="bd-legend">
        <span><i class="bd-dot bd-dot-ok" aria-hidden="true"></i>Effective</span>
        <span><i class="bd-dot bd-dot-warn" aria-hidden="true"></i>Live, not yet effective</span>
        <span><i class="bd-dot bd-dot-draft" aria-hidden="true"></i>Draft</span>
        <span><i class="bd-dot bd-dot-gap" aria-hidden="true"></i>Gap</span>
      </div>
    </div>
    <div class="bd-trace">${trace.html}</div>`;
}

// Objective → statement → control, one row per objective, so the whole chain is
// on screen at once. Gaps are drawn as dashed empty slots. Status rolls up the
// worst level below: 0 effective · 1 live, not yet effective · 2 draft · 3 gap.
function renderCapTrace(arts, source) {
  const LL = (typeof lensLabel === 'function') ? lensLabel() : 'DORA';
  const ST = [
    { key: 'ok',    label: 'Effective' },
    { key: 'warn',  label: 'Live, not yet effective' },
    { key: 'draft', label: 'Draft' },
    { key: 'gap',   label: 'Gap' },
  ];
  const mode = _capLensMode;
  const cLevel = c => c.status === 'Implemented' ? (c.effectiveness === 'Effective' ? 0 : 1) : 2;
  const sLevel = s => s.controls.length ? Math.max(...s.controls.map(cLevel)) : 3;
  const oLevel = o => o.covered !== 'Yes' ? 3 : (o.statements.length ? Math.max(...o.statements.map(sLevel)) : 3);
  const isUncovered = o => !o.unmapped && (o.covered !== 'Yes' || !o.statements.length);
  const excOf = s => /^(E|WT|WP)\b/.test(s.disposition || '') ? String(s.disposition).replace(/^\w+\s*—\s*/, '') : '';
  const sel = _capLensSel;
  const on = k => k === sel ? ' is-sel' : '';
  const pick = k => `data-key="${k}" onclick="capLensSelect('${k}')" aria-pressed="${k === sel}"`;
  const chip = lvl => `<span class="bd-chip bd-tone-${ST[lvl].key}">${ST[lvl].label}</span>`;
  let detail = '';
  const setDetail = (kind, code, title, lvl, labelOverride, says, rows) => {
    detail = `<div class="bd-detail" role="region" aria-label="Details">
      <div class="bd-detail-main">
        <span class="bd-detail-kind">${kind}${code ? ` · <span class="bd-detail-code">${escHtml(code)}</span>` : ''}</span>
        <h4 class="bd-detail-title">${escHtml(title)}</h4>
        <span class="bd-chip bd-tone-${ST[lvl].key}">${labelOverride || ST[lvl].label}</span>
        <p class="bd-detail-says">${escHtml(says)}</p>
      </div>
      <dl>${rows.filter(r => r[1]).map(([k, v]) => `<div><dt>${escHtml(k)}</dt><dd>${escHtml(v)}</dd></div>`).join('')}</dl>
      <button type="button" class="bd-detail-close" onclick="capLensSelect('${sel}')" aria-label="Close details">×</button>
    </div>`;
  };

  // Each article's objectives; unmapped statements sit under one pseudo-objective.
  const objsOf = a => a.noArt
    ? [{ id: '', text: '', covered: 'Yes', statements: a.objectives.flatMap(o => o.statements), unmapped: true }]
    : a.objectives;
  // What each filter keeps of an objective: its statements (and their controls),
  // or null when nothing in it matches.
  const keep = o => {
    const unc = isUncovered(o);
    if (mode === 'all') return { stmts: o.statements.map(s => ({ s, ctrls: s.controls })) };
    if (mode === 'undoc') return unc ? { stmts: [] } : null;
    if (mode === 'unimpl') {
      const st = unc ? [] : o.statements.filter(s => !s.controls.length).map(s => ({ s, ctrls: [] }));
      return st.length ? { stmts: st } : null;
    }
    if (mode === 'uneff') {
      const st = unc ? [] : o.statements.map(s => ({ s, ctrls: s.controls.filter(c => cLevel(c) > 0) })).filter(x => x.ctrls.length);
      return st.length ? { stmts: st } : null;
    }
    return null;
  };

  // Counts for the filter buttons, over the whole capability.
  const counts = { attention: 0, undoc: 0, unimpl: 0, uneff: 0 };
  let total = 0;
  arts.forEach(a => objsOf(a).forEach(o => {
    if (!o.unmapped) { total++; if (oLevel(o) > 0) counts.attention++; if (isUncovered(o)) counts.undoc++; }
    if (isUncovered(o)) return;
    o.statements.forEach(s => { if (!s.controls.length) counts.unimpl++; counts.uneff += s.controls.filter(c => cLevel(c) > 0).length; });
  }));

  const chev = '<svg class="bd-art-chev" width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true"><path d="M2.5 5L7 9.5L11.5 5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const html = arts.map((a, ai) => {
    const objs = objsOf(a);
    const kept = objs.map((o, oi) => ({ o, oi, k: keep(o) })).filter(x => x.k);
    if (!kept.length) return '';
    const open = _capLensOpen[ai] !== undefined ? _capLensOpen[ai] : mode !== 'all';
    const worst = Math.max(...objs.map(o => o.unmapped ? Math.max(0, ...o.statements.map(sLevel)) : oLevel(o)));
    const needs = objs.filter(o => !o.unmapped && oLevel(o) > 0).length;
    const covered = a.noArt ? 0 : a.objectives.filter(o => !isUncovered(o)).length;
    const meta = a.noArt ? `${objs[0].statements.length} statement${objs[0].statements.length === 1 ? '' : 's'}`
      : mode === 'all' ? `${covered} of ${a.objectives.length} objectives covered${needs ? ` · ${needs} need${needs === 1 ? 's' : ''} attention` : ''}`
      : `${kept.length} matching objective${kept.length === 1 ? '' : 's'}`;
    const rows = !open ? '' : kept.map(({ o, oi, k }) => {
      const lvl = oLevel(o);
      const oKey = `o${ai}-${oi}`;
      const before = detail;
      const unc = isUncovered(o);
      if (sel === oKey) setDetail(`${LL} objective`, o.id, o.text || o.id, lvl, unc ? 'Coverage gap' : '',
        unc ? 'No policy or group-standard statement covers this objective, so nothing commits us to it yet.'
          : lvl === 0 ? 'Every control beneath this objective is live and rated effective.'
          : 'Covered by policy, but at least one control beneath it is not yet proven to work.',
        [['Article', a.article], ['Policy statements', String(o.statements.length)]]);
      const objCell = o.unmapped
        ? `<div class="bd-obj bd-obj-none">Not mapped to a ${escHtml(LL)} objective</div>`
        : `<button type="button" class="bd-obj${on(oKey)}" ${pick(oKey)}><span class="bd-obj-id"><i class="bd-dot bd-dot-${ST[lvl].key}" aria-hidden="true"></i>${escHtml(o.id || '')}</span><span class="bd-obj-text">${escHtml(o.text || '')}</span></button>`;
      const stmts = unc
        ? `<button type="button" class="bd-gap${on(oKey)}" ${pick(oKey)}><b>No policy statement</b><span>Nothing in our policies or group standards covers this objective yet.</span></button>`
        : k.stmts.map(({ s, ctrls }) => {
          const si = o.statements.indexOf(s);
          const sKey = `${oKey}-s${si}`;
          const slvl = sLevel(s);
          const exc = excOf(s);
          const declared = !s.controls.length && /^(Implemented|Part-implemented)$/.test(s.disposition || '');
          const gapNote = exc ? `No control — exception disclosed (${exc}).`
            : declared ? 'Self-declared implemented, but no control tracks it.'
            : 'Nothing puts this statement into practice yet.';
          if (sel === sKey) setDetail('Policy statement', s.ref, s.header || s.ref, slvl, s.controls.length ? '' : 'No control',
            s.controls.length ? `Put into practice by ${s.controls.length} control${s.controls.length > 1 ? 's' : ''}.` : gapNote,
            [['Document', s.document], ['Source', s.source], ['Exception', exc || 'None'], ['Implements', o.unmapped ? '' : `${o.id} — ${o.text || ''}`]]);
          const ctrlHtml = s.controls.length
            ? ctrls.map(c => {
              const ki = s.controls.indexOf(c);
              const kKey = `${sKey}-k${ki}`;
              const klvl = cLevel(c);
              const p = bdCtrlParts(c.name);
              if (sel === kKey) setDetail('Control', p.num, p.name, klvl, '',
                klvl === 0 ? 'Live and rated effective in the latest RCSA.' : klvl === 1 ? 'Live, but the latest RCSA has not rated it effective.' : 'Designed but not yet live.',
                [['Implements statement', `${s.ref || ''} — ${s.header || ''}`], ['Document', s.document], ['Origin', c.provenance]]);
              return `<button type="button" class="bd-ctrl bd-ctrl-${ST[klvl].key}${on(kKey)}" ${pick(kKey)}><span class="bd-ctrl-top"><span class="bd-code">${escHtml(p.num)}</span>${chip(klvl)}</span><span class="bd-ctrl-name">${escHtml(p.name)}</span></button>`;
            }).join('')
            : `<button type="button" class="bd-gap${exc ? ' bd-gap-exc' : ''}${on(sKey)}" ${pick(sKey)}><b>No control</b><span>${escHtml(gapNote)}</span></button>`;
          return `<div class="bd-stmt-row">
            <button type="button" class="bd-stmt${on(sKey)}" ${pick(sKey)}>
              <span class="bd-code">${escHtml(s.ref || '')}</span>
              <span class="bd-stmt-head">${escHtml(s.header || s.ref || '')}</span>
              <span class="bd-stmt-doc">${escHtml(s.document || '')}</span>
              ${exc ? `<span class="bd-chip bd-tone-muted">${escHtml(exc)}</span>` : ''}
            </button>
            <div class="bd-ctrls">${ctrlHtml}</div>
          </div>`;
        }).join('');
      // The details box opens directly beneath the row that holds the selection.
      const here = detail !== before ? detail : '';
      return `<div class="bd-obj-row${here ? ' has-detail' : ''}">${objCell}<div class="bd-stmts">${stmts}</div></div>${here}`;
    }).join('');
    return `<section class="bd-art${open ? ' is-open' : ''}">
      <button type="button" class="bd-art-hd" data-key="art${ai}" aria-expanded="${open}" onclick="capLensToggleArt(${ai})">
        <i class="bd-dot bd-dot-${ST[worst].key}" aria-hidden="true"></i>
        <span class="bd-art-title">${escHtml(a.article)}</span>
        <span class="bd-art-meta">${meta}</span>${chev}
      </button>
      ${open ? `<div class="bd-art-body"><div class="bd-trace-head" aria-hidden="true"><span>${escHtml(LL)} objective</span><span>Documented</span><span>Implemented / Effective</span></div>${rows}</div>` : ''}
    </section>`;
  }).join('');

  const EMPTY = {
    all: 'Nothing mapped yet.',
    undoc: `Every applicable ${escHtml(LL)} objective is covered by a policy statement.`,
    unimpl: 'Every policy statement has at least one control.',
    uneff: 'Every control here is live and rated effective.',
  };
  const body = !arts.length
    ? `<div class="bd-empty">No ${escHtml(lensRef())}s mapped to this ${escHtml(((typeof lensDimLabel === 'function') ? lensDimLabel() : 'capability').toLowerCase())} yet.</div>`
    : html || `<div class="bd-empty">${EMPTY[mode]}</div>`;
  const sentence = !total ? 'No objectives mapped yet.'
    : counts.attention ? `${counts.attention} of ${total} objective${total > 1 ? 's' : ''} need${counts.attention === 1 ? 's' : ''} attention.`
    : 'Every objective traces through to an effective control.';
  return { html: body, counts, sentence: escHtml(sentence) };
}
function renderTraceabilityCard(assessment) {
  const t = buildTraceabilityRows(assessment);
  const LL  = (typeof lensLabel === 'function') ? lensLabel() : 'DORA';
  const GL  = (typeof lensGroupLabel === 'function') ? lensGroupLabel() : 'DORA Pillar';
  const DL  = (typeof lensDimLabel === 'function') ? lensDimLabel() : 'Capability';
  const title = `${escHtml(LL)} &rarr; Control traceability (full export)`;
  // Remember the assessment + lens for the "Map a new article" authoring popup
  // (DORA only — it emits the Import DORA Mapping columns).
  const isDora = (typeof activeLens === 'undefined') || activeLens === 'dora';
  _amA = assessment;
  _amLens = (typeof activeLens !== 'undefined') ? activeLens : 'dora';
  // AI-prompt launchers live only in the hidden Prompt Console (not on the cards).
  const header = desc => `
    <div class="measure-card-header">
      <span class="measure-icon">🧬</span>
      <div style="flex:1"><h3 class="measure-card-title">${title}</h3><p class="measure-card-desc">${desc}</p></div>
      ${t.rows.length ? `<div class="trace-hdr-btns"><button class="btn btn-outline" onclick="copyTraceTable(this)">⧉ Copy for Excel</button></div>` : ''}
    </div>`;
  if (!t.rows.length) {
    return `<div class="card measure-card">${header(`One row per ${escHtml(LL)} objective &times; statement &times; control — the full traceability spine. Import ${escHtml(LL)}, policy and risk data to populate.`)}<p class="policy-no-data" style="margin:.5rem 0">No data yet.</p></div>`;
  }
  const T = t.totals;
  const desc = `${T.rows} rows &middot; <b>${T.objectives}</b> objectives (${T.covered} covered) &middot; <b>${T.statements}</b> statements &middot; <b>${T.controls}</b> controls. One row per objective &times; statement &times; control (left-joined — gaps and unmapped statements show as blank cells). Copy to Excel and filter; the ⚑ First-row flags let you count distinct objectives / statements / controls with one filter.`;

  const yn = v => v === 'Yes' ? '<span class="ev-yes">Yes</span>' : (v === 'No' || v === 'Uncovered') ? `<span class="ev-no">${v}</span>` : (v || '');
  const docBadge = st => { const m = { approved: ['gov-approved', 'Approved'], partial: ['gov-partial', 'Partial'], draft: ['gov-draft', 'Draft'] }; const g = m[st]; return g ? `<span class="gov-badge ${g[0]}">${g[1]}</span>` : ''; };
  const stCell = v => v === 'Implemented' ? '<span class="ev-yes">Implemented</span>' : v === 'Draft' ? '<span class="ev-mid">Draft</span>' : (v || '');
  const effCell = v => v === 'Effective' ? '<span class="ev-yes">Effective</span>' : v === 'Not yet' ? '<span class="ev-mid">Not yet</span>' : (v || '');
  const opCell = v => v === 'Live' ? '<span class="ev-yes">Live</span>' : v === 'Draft' ? '<span class="ev-mid">Draft</span>' : (v || '');
  const flag = v => v === 'Yes' ? '<span class="tr-flag">✓</span>' : '';

  const body = t.rows.map(r => `<tr>
    <td>${pillarTag(r.pillar)}</td>
    <td class="tr-art">${escHtml(r.article)}</td>
    <td class="tr-obl">${escHtml(r.objectiveId)}</td>
    <td class="tr-req">${escHtml(r.objective)}</td>
    <td class="tr-c">${yn(r.covered)}</td>
    <td>${escHtml(r.capability)}</td>
    <td>${escHtml(r.document)}</td>
    <td class="tr-c">${docBadge(r.docStatus)}</td>
    <td>${escHtml(r.source)}</td>
    <td class="tr-ref"><span class="dora-ref">${escHtml(r.statementRef)}</span></td>
    <td>${escHtml(r.statementHeader)}</td>
    <td class="tr-detail">${escHtml(r.statementDetail)}</td>
    <td>${escHtml(r.statementOwner)}</td>
    <td>${escHtml(r.disposition)}</td>
    <td class="tr-c">${yn(r.backed)}</td>
    <td class="tr-c">${opCell(r.stmtOperationalised)}</td>
    <td>${escHtml(r.control)}</td>
    <td class="tr-detail">${escHtml(r.controlDescription)}</td>
    <td>${escHtml(r.controlOwner)}</td>
    <td>${escHtml(r.provenance)}</td>
    <td class="tr-c">${stCell(r.controlStatus)}</td>
    <td class="tr-c">${effCell(r.effectiveness)}</td>
    <td class="tr-c">${flag(r.firstObj)}</td>
    <td class="tr-c">${flag(r.firstStmt)}</td>
    <td class="tr-c">${flag(r.firstCtrl)}</td>
  </tr>`).join('');

  const th = `<tr>
    <th>${escHtml(GL)}</th><th>Article/RTS</th><th>Objective</th><th>Objective text</th><th class="tr-c">Objective covered</th>
    <th>${escHtml(DL)}</th><th>Document</th><th class="tr-c">Document status</th><th>Source</th><th>Statement ref</th><th>Statement header</th><th>Statement detail</th><th>Accountability</th><th>Disposition</th><th class="tr-c">Backed by control</th><th class="tr-c" title="Statement-level: Live = has a live control, Draft = only draft controls">Statement operationalised</th>
    <th>Control No. &amp; Name</th><th>Control description</th><th>Control owner</th><th>Provenance</th><th class="tr-c">Control status</th><th class="tr-c">Effectiveness</th>
    <th class="tr-c" title="First row for this objective">⚑ First obj</th><th class="tr-c" title="First row for this statement">⚑ First stmt</th><th class="tr-c" title="First row for this control">⚑ First ctrl</th>
  </tr>`;

  return `
    <div class="card measure-card">
      ${header(desc)}
      <div class="rcsa-table-wrap trace-wrap">
        <table class="trace-tbl">
          <thead>${th}</thead>
          <tbody>${body}</tbody>
        </table>
      </div>
    </div>`;
}

// ── Risk & control (full extract) — for the Risk Oversight Committee ──
// One row per RCSA risk × control, over the WHOLE register (every non-closed
// control), INCLUDING controls not mapped to a DORA policy statement. The DORA →
// Control traceability table above stays DORA-scoped (for the DORA forum); this
// wider extract is what the Risk Oversight Committee reports on. The "DORA
// statement ref(s)" column shows which controls are DORA-linked vs standalone.
function copyExtractTable(btn) {
  const table = btn.closest('.card').querySelector('table.rcx-tbl');
  if (!table) return;
  const tsv = [...table.querySelectorAll('tr')].map(tr =>
    [...tr.querySelectorAll('th,td')].map(c => (c.innerText || '').trim().replace(/\s+/g, ' ')).join('\t')
  ).join('\n');
  navigator.clipboard.writeText(tsv).then(() => {
    const o = btn.textContent; btn.textContent = 'Copied ✓'; setTimeout(() => { btn.textContent = o; }, 1500);
  }).catch(() => { btn.textContent = 'Copy failed'; });
}
function renderRiskControlExtract(assessment) {
  const capName = id => (CONFIG.capabilities || []).find(c => c.id === id)?.name || id || '';
  const facts = (assessment.riskPolicyFacts || []).filter(f => !ftIsClosedControl(f) && (f.controlName || '').trim());
  // Remember the assessment + lens for the AI Prompts popup (opened later, from
  // this card). The ROC report is pinned to DORA, so prompts reason over DORA.
  _promptsA = assessment;
  _promptsLens = (typeof activeLens !== 'undefined') ? activeLens : 'dora';
  const hasRisk = facts.some(f => (f.riskTitle || '').trim());
  const title = 'Risk &amp; control (full extract)';
  const header = desc => `
    <div class="measure-card-header">
      <span class="measure-icon">🗂️</span>
      <div style="flex:1"><h3 class="measure-card-title">${title}</h3><p class="measure-card-desc">${desc}</p></div>
      ${facts.length ? `<div class="trace-hdr-btns"><button class="btn btn-outline" onclick="copyExtractTable(this)">⧉ Copy for Excel</button></div>` : ''}
    </div>`;
  if (!facts.length) {
    return `<div class="card measure-card">${header('One row per RCSA risk &times; control over the whole register — for Risk Oversight Committee reporting. Import risk &amp; control data to populate.')}<p class="policy-no-data" style="margin:.5rem 0">No risk data yet.</p></div>`;
  }
  const risks = new Set(facts.map(f => f.capId + '|' + (f.riskTitle || ''))).size;
  const mapped = facts.filter(f => (f.matchedPolicyRows || []).length).length;
  const desc = `${facts.length} rows &middot; <b>${risks}</b> risk(s) &middot; <b>${facts.length - mapped}</b> control row(s) not mapped to a DORA statement. The full RCSA register (every non-closed control), <b>wider than the DORA traceability above</b> — use this for the Risk Oversight Committee. The DORA &rarr; Control traceability table stays DORA-scoped.${hasRisk ? ' Use <b>✨ Prompts</b> to generate an AI prompt for one risk at a time.' : ''}`;

  const stCell = f => ftIsImplemented(f) ? '<span class="ev-yes">Implemented</span>' : '<span class="ev-mid">Draft</span>';
  const ragCell = v => { const n = (v || '').toLowerCase(); if (!n || n.includes('grey') || n.includes('gray') || n.includes('not')) return '<span class="src-zero">—</span>'; if (n.includes('green')) return `<span class="ev-yes">${escHtml(v)}</span>`; if (n.includes('red')) return `<span class="ev-no">${escHtml(v)}</span>`; return `<span class="ev-mid">${escHtml(v)}</span>`; };
  const effCell = f => !ftIsImplemented(f) ? '<span class="src-zero">—</span>'
    : ftIsNotAssessed(f) ? '<span class="ev-no">Not assessed</span>'
    : ftIsEffective(f) ? '<span class="ev-yes">Effective</span>'
    : '<span class="ev-mid">Not effective</span>';
  const rows = facts.slice().sort((a, b) =>
    capName(a.capId).localeCompare(capName(b.capId)) || (a.riskTitle || '').localeCompare(b.riskTitle || '')
    || (a.controlNumber || '').localeCompare(b.controlNumber || '')).map(f => {
    const refs = (f.matchedPolicyRows || []).map(m => m.statementRef).filter(Boolean).join(', ');
    const ctrl = (f.controlNumber ? f.controlNumber + ' — ' : '') + (f.controlName || '');
    return `<tr>
      <td>${escHtml(capName(f.capId))}</td>
      <td class="tr-req">${escHtml(f.riskTitle || '')}</td>
      <td class="tr-detail">${escHtml(f.riskDesc || '')}</td>
      <td>${escHtml(f.riskOwner || '')}</td>
      <td class="tr-c">${f.inherentScore != null ? f.inherentScore : ''}</td>
      <td class="tr-c">${f.residualScore != null ? f.residualScore : ''}</td>
      <td>${escHtml(ctrl)}</td>
      <td>${escHtml(f.controlOwner || '')}</td>
      <td class="tr-detail">${escHtml(f.controlDesc || '')}</td>
      <td class="tr-c">${stCell(f)}</td>
      <td class="tr-c">${ragCell(f.designAssess)}</td>
      <td class="tr-c">${ragCell(f.opAssess)}</td>
      <td class="tr-c">${effCell(f)}</td>
      <td class="tr-c">${escHtml(f.lastAssessDate || '')}</td>
      <td class="tr-ref">${refs ? refs.split(', ').map(r => `<span class="dora-ref">${escHtml(r)}</span>`).join(' ') : '<span class="src-zero">— not DORA-mapped</span>'}</td>
    </tr>`;
  }).join('');
  const th = `<tr>
    <th>Capability</th><th>Risk</th><th>Risk description</th><th>Risk owner</th><th class="tr-c">Inherent</th><th class="tr-c">Residual</th>
    <th>Control No. &amp; Name</th><th>Control owner</th><th>Control description</th><th class="tr-c">Status</th>
    <th class="tr-c">Design</th><th class="tr-c">Operating</th><th class="tr-c">Effectiveness</th><th class="tr-c">Last assessed</th><th>DORA statement ref(s)</th>
  </tr>`;
  return `
    <div class="card measure-card">
      ${header(desc)}
      <div class="rcsa-table-wrap trace-wrap">
        <table class="trace-tbl rcx-tbl">
          <thead>${th}</thead>
          <tbody>${rows}</tbody>
        </table>
      </div>
    </div>`;
}

// ── Risk control-action list (ROC report) ────────────────────────
// One compact row per risk, over the WHOLE register, for the Risk Oversight
// Committee: at a glance, which risks need attention and which are ok.
//   Action badge    — ✓ green when every control is effective; ⚠ amber when
//                     draft / not-assessed / not-effective controls are
//                     outstanding; red when the risk has no controls.
//   Control numbers — Draft · Implemented · Tested · Effective · Not assessed
//                     (the Control-maturity breakdown, in the card's order).
//   Defensibility   — how well-evidenced the assessment is = % of controls
//                     tested: ≥80 green · 50–79 amber · <50 red.
// Each control number carries a QoQ movement mark coloured by whether the risk
// got BETTER (green) or WORSE (red), with the arrow showing the direction; ● is
// no change / new. The control names sit behind a per-row collapse so, collapsed,
// it is a numbers-only snapshot that can be pasted into another report.
let _ralRows = [], _ralSort = { col: 'action', dir: -1 };
const RAL_DEF_GREEN = 80, RAL_DEF_YELLOW = 50;   // tested-% thresholds for defensibility
function buildRiskActionRows(currentA, prevA) {
  const capName = id => (CONFIG.capabilities || []).find(c => c.id === id)?.name || id || '';
  const groupsOf = a => {
    const g = {};
    ((a && a.riskPolicyFacts) || []).filter(f => !ftIsClosedControl(f) && (f.controlName || '').trim()).forEach(f => {
      const rk = f.capId + '|' + ftNorm(f.riskTitle);
      const grp = g[rk] || (g[rk] = { key: rk, capId: f.capId, title: (f.riskTitle || '').trim() || '(untitled risk)', owner: '', residual: 0, ctrls: new Map() });
      if (!grp.owner && (f.riskOwner || '').trim()) grp.owner = f.riskOwner.trim();
      if ((f.residualScore || 0) > grp.residual) grp.residual = f.residualScore || 0;
      const ck = f.capId + '|' + ftNorm(f.controlNumber) + '|' + ftNorm(f.controlName);
      let c = grp.ctrls.get(ck);
      if (!c) { c = { label: (f.controlNumber ? f.controlNumber + ' — ' : '') + (f.controlName || '').trim(), owner: '', impl: false, assessed: false, eff: false }; grp.ctrls.set(ck, c); }
      if (ftIsImplemented(f)) c.impl = true;
      if (!ftIsNotAssessed(f)) c.assessed = true;                 // has a design/operating verdict
      if (ftIsEffective(f)) c.eff = true;                         // green design + operating
      if ((f.controlOwner || '').trim() && !c.owner) c.owner = f.controlOwner.trim();
    });
    return g;
  };
  const metrics = grp => {
    const ctrls = [...grp.ctrls.values()];
    const live = ctrls.filter(c => c.impl);
    const draftList = ctrls.filter(c => !c.impl);                 // not yet live
    const naList = live.filter(c => !c.assessed);                 // live, no verdict
    return {
      total: ctrls.length, draft: draftList.length, implemented: live.length,
      tested: live.filter(c => c.assessed).length, effective: live.filter(c => c.eff).length,
      notAssessed: naList.length, draftList, naList,
    };
  };
  const cur = groupsOf(currentA), prev = groupsOf(prevA);
  return Object.values(cur).map(grp => {
    const m = metrics(grp);
    const pg = prev[grp.key];
    const pm = pg ? metrics(pg) : null;
    const pv = k => pm ? pm[k] : null;
    return {
      key: grp.key, title: grp.title, capName: capName(grp.capId), owner: grp.owner || 'Unassigned',
      residual: grp.residual, residualPrev: pg ? pg.residual : null,
      total: m.total,
      draft: m.draft, draftPrev: pv('draft'),
      implemented: m.implemented, implementedPrev: pv('implemented'),
      tested: m.tested, testedPrev: pv('tested'),
      effective: m.effective, effectivePrev: pv('effective'),
      notAssessed: m.notAssessed, notAssessedPrev: pv('notAssessed'),
      draftList: m.draftList, naList: m.naList, isNew: !pg,
    };
  });
}
// Attention level: 2 = no controls (worst), 1 = action outstanding, 0 = all effective.
function ralActionLevel(r) { if (!r.total) return 2; if (r.effective === r.total) return 0; return 1; }
function ralActionBadge(r) {
  if (!r.total) return `<span class="ral-badge ral-b-red" title="No controls treat this risk">⚠ No controls</span>`;
  if (r.effective === r.total) return `<span class="ral-badge ral-b-green" title="Every control is effective — no action">✓ OK</span>`;
  const bits = [];
  if (r.draft) bits.push(`${r.draft} draft to review`);
  if (r.notAssessed) bits.push(`${r.notAssessed} not assessed to test`);
  const notEff = Math.max(0, r.tested - r.effective);
  if (notEff) bits.push(`${notEff} tested but not effective`);
  return `<span class="ral-badge ral-b-amber" title="${bits.join(' · ') || 'controls not all effective'}">⚠ Action</span>`;
}
function ralDefBadge(r) {
  if (!r.total) return `<span class="ral-badge ral-b-red" title="No controls to test">n/a</span>`;
  const pct = Math.round(100 * r.tested / r.total);
  const cls = pct >= RAL_DEF_GREEN ? 'ral-b-green' : pct >= RAL_DEF_YELLOW ? 'ral-b-amber' : 'ral-b-red';
  const word = pct >= RAL_DEF_GREEN ? 'Defensible' : pct >= RAL_DEF_YELLOW ? 'Borderline' : 'Weak — most controls untested';
  return `<span class="ral-badge ${cls}" title="${r.tested}/${r.total} controls tested — ${word}">${pct}% tested</span>`;
}
const RAL_FIELD = {
  capName: r => r.capName, title: r => r.title, owner: r => r.owner, residual: r => r.residual || 0,
  draft: r => r.draft, implemented: r => r.implemented, tested: r => r.tested,
  effective: r => r.effective, notAssessed: r => r.notAssessed,
  // Default: most attention first — level, then not-assessed, then draft.
  action: r => ralActionLevel(r) * 1000 + r.notAssessed * 10 + r.draft,
  def: r => r.total ? r.tested / r.total : -1,
};
function ralSortRows() {
  const f = RAL_FIELD[_ralSort.col] || RAL_FIELD.action, dir = _ralSort.dir;
  return _ralRows.slice().sort((a, b) => {
    const va = f(a), vb = f(b);
    if (typeof va === 'number' && typeof vb === 'number') return (va - vb) * dir || a.title.localeCompare(b.title);
    return String(va).localeCompare(String(vb)) * dir || a.title.localeCompare(b.title);
  });
}
// QoQ movement mark. goodDown=true → a fall is an improvement (Residual, Draft,
// Not-assessed); false → a rise is the improvement (Implemented, Tested, Effective).
// Colour = improved (green) / worsened (red); arrow = actual direction.
function ralMove(cur, prev, isNew, goodDown) {
  if (isNew || prev == null) return '<span class="ral-dot ral-new" title="new this quarter">●</span>';
  const d = cur - prev;
  if (d === 0) return '<span class="ral-dot" title="no change">●</span>';
  const improved = goodDown ? d < 0 : d > 0;
  const arrow = d < 0 ? '▼' : '▲';
  return `<span class="${improved ? 'ral-good' : 'ral-bad'}" title="${improved ? 'improved' : 'worsened'} by ${Math.abs(d)}">${arrow} ${Math.abs(d)}</span>`;
}
function ralHead() {
  const arrow = c => _ralSort.col === c ? `<span class="mrt-arrow">${_ralSort.dir === 1 ? '▲' : '▼'}</span>` : '';
  const th = (k, l, cls, title) => `<th class="mrt-sort${cls ? ' ' + cls : ''}"${title ? ` title="${title}"` : ''} onclick="sortRiskActionList('${k}')">${l}${arrow(k)}</th>`;
  return `<tr>${th('capName', 'Capability')}${th('title', 'Risk')}${th('action', 'Action', 'ral-badge-col', 'Does this risk need attention?')}${th('owner', 'Risk owner')}${th('residual', 'Residual', 'ral-num', 'Current residual score')}${th('draft', 'Draft', 'ral-num', 'Controls not yet live — risk owner reviews to make live')}${th('implemented', 'Implemented', 'ral-num', 'Live controls')}${th('tested', 'Tested', 'ral-num', 'Live & assessed — have an RCSA verdict')}${th('effective', 'Effective', 'ral-num', 'Assessed effective in the RCSA')}${th('notAssessed', 'Not assessed', 'ral-num', 'Live controls with no RCSA verdict — control owners to test')}${th('def', 'Defensibility', 'ral-badge-col', 'How well-evidenced the assessment is — % of controls tested')}</tr>`;
}
function ralBody(rows) {
  return rows.map(r => {
    const hasDetail = r.draftList.length || r.naList.length;
    const caret = hasDetail ? '<span class="ral-caret">▸</span>' : '<span class="ral-caret ral-caret-none">·</span>';
    const main = `<tr class="ral-row" onclick="toggleRalRow(this)">
      <td class="ral-cap" title="${escHtml(r.capName)}">${escHtml((typeof shortName === 'function') ? shortName(r.capName) : r.capName)}</td>
      <td class="ral-risk">${caret}<span class="ral-risk-t">${escHtml(r.title)}</span></td>
      <td class="ral-badge-col">${ralActionBadge(r)}</td>
      <td class="ral-owner${r.owner === 'Unassigned' ? ' own-unassigned' : ''}">${escHtml(r.owner)}</td>
      <td class="ral-num">${r.residual || '—'} ${ralMove(r.residual, r.residualPrev, r.isNew, true)}</td>
      <td class="ral-num${r.draft ? ' ral-has' : ''}">${r.draft} ${ralMove(r.draft, r.draftPrev, r.isNew, true)}</td>
      <td class="ral-num">${r.implemented} ${ralMove(r.implemented, r.implementedPrev, r.isNew, false)}</td>
      <td class="ral-num">${r.tested} ${ralMove(r.tested, r.testedPrev, r.isNew, false)}</td>
      <td class="ral-num">${r.effective} ${ralMove(r.effective, r.effectivePrev, r.isNew, false)}</td>
      <td class="ral-num${r.notAssessed ? ' ral-has' : ''}">${r.notAssessed} ${ralMove(r.notAssessed, r.notAssessedPrev, r.isNew, true)}</td>
      <td class="ral-badge-col">${ralDefBadge(r)}</td>
    </tr>`;
    const dl = (lbl, cls, items) => `<div class="ral-dl"><b class="${cls}">${lbl}</b> ${items}</div>`;
    const detail = `<tr class="ral-detail" hidden><td colspan="11">
      ${r.draftList.length ? dl('Draft — risk owner to review:', 'ral-lbl-draft', r.draftList.map(c => escHtml(c.label)).join(' · ')) : ''}
      ${r.naList.length ? dl('Not assessed — control owners to test:', 'ral-lbl-na', r.naList.map(c => escHtml(c.label) + (c.owner ? ` <span class="ral-co">(${escHtml(c.owner)})</span>` : '')).join(' · ')) : ''}
      ${!hasDetail ? '<div class="ral-dl ral-none">No outstanding control actions for this risk.</div>' : ''}
    </td></tr>`;
    return main + detail;
  }).join('');
}
function sortRiskActionList(col) {
  if (_ralSort.col === col) _ralSort.dir *= -1; else _ralSort = { col, dir: (col === 'title' || col === 'owner') ? 1 : -1 };
  const tb = document.getElementById('ral-tbody'), th = document.getElementById('ral-thead');
  if (tb) tb.innerHTML = ralBody(ralSortRows());
  if (th) th.innerHTML = ralHead();
}
function toggleRalRow(tr) {
  const d = tr.nextElementSibling;
  if (!d || !d.classList.contains('ral-detail')) return;
  d.hidden = !d.hidden;
  const c = tr.querySelector('.ral-caret');
  if (c && !c.classList.contains('ral-caret-none')) c.textContent = d.hidden ? '▸' : '▾';
}
function renderRiskActionList(currentA, prevA) {
  _ralRows = buildRiskActionRows(currentA, prevA);
  _ralSort = { col: 'action', dir: -1 };
  const prevL = (typeof execQtr === 'function' && prevA) ? execQtr(prevA) : '';
  const title = 'Risk control-action list';
  const header = desc => `<div class="measure-card-header"><span class="measure-icon">✅</span>
    <div style="flex:1"><h3 class="measure-card-title">${title}</h3><p class="measure-card-desc">${desc}</p></div></div>`;
  if (!_ralRows.length) {
    return `<div class="card measure-card">${header('One row per risk — attention status, the Control-maturity breakdown and how defensible each assessment is. Import risk &amp; control data to populate.')}<p class="policy-no-data" style="margin:.5rem 0">No risk data yet.</p></div>`;
  }
  const desc = `One row per risk. <b>Action</b>: <span class="ral-badge ral-b-green">✓ OK</span> every control effective · <span class="ral-badge ral-b-amber">⚠ Action</span> draft/not-assessed/not-effective outstanding · <span class="ral-badge ral-b-red">⚠ No controls</span>. <b>Defensibility</b> = % of controls tested (≥${RAL_DEF_GREEN} green · ${RAL_DEF_YELLOW}–${RAL_DEF_GREEN - 1} amber · &lt;${RAL_DEF_YELLOW} red). Movement vs ${prevL || 'the previous quarter'}: <span class="ral-good">green = improved</span> · <span class="ral-bad">red = worsened</span> · <span class="ral-dot">●</span> no change. Click a risk for the control names (collapsed = numbers-only snapshot); click a column to sort.`;
  return `<div class="card measure-card ral-card">
    ${header(desc)}
    <div class="rcsa-table-wrap">
      <table class="trace-tbl ral-tbl">
        <thead id="ral-thead">${ralHead()}</thead>
        <tbody id="ral-tbody">${ralBody(ralSortRows())}</tbody>
      </table>
    </div>
  </div>`;
}

// ── Control 2 action list: statements with no control ─────────────
let _c2gapRows = [], _c2gapSort = { col: null, dir: 1 };
const EXC_RANK = { '': 0, WT: 1, E: 2, WP: 3 };
const C2GAP_FIELD = {
  pillar: r => r.pillarShort || '',
  capName: r => r.capName || '', document: r => r.document || '', source: r => r.source || '',
  ref: r => r.ref || '', header: r => r.header || '', owner: r => r.owner || '',
  exception: r => EXC_RANK[r.exception] ?? 0,
};
function c2gapSortRows() {
  if (!_c2gapSort.col) return _c2gapRows;
  const f = C2GAP_FIELD[_c2gapSort.col] || C2GAP_FIELD.capName, dir = _c2gapSort.dir;
  return _c2gapRows.slice().sort((a, b) => {
    const va = f(a), vb = f(b);
    if (typeof va === 'number' && typeof vb === 'number') return (va - vb) * dir || (a.ref || '').localeCompare(b.ref || '');
    return String(va).localeCompare(String(vb), undefined, { numeric: true }) * dir;
  });
}
function c2gapHead() {
  const arrow = c => _c2gapSort.col === c ? `<span class="mrt-arrow">${_c2gapSort.dir === 1 ? '▲' : '▼'}</span>` : '';
  const th = (k, label) => `<th class="mrt-sort" onclick="sortC2Gap('${k}')">${label}${arrow(k)}</th>`;
  return `<tr>${th('pillar', 'DORA Pillar')}${th('capName', 'Capability')}${th('document', 'Document')}${th('source', 'Source')}${th('ref', 'Statement ref')}${th('header', 'Statement header')}${th('owner', 'Owner')}${th('exception', 'Exception')}</tr>`;
}
function c2gapBody(rows) {
  return rows.map(r => `<tr>
    <td class="pil-col">${pillarTag(r.pillarShort)}</td>
    <td class="act-cap" title="${escHtml(r.capName)}">${escHtml(shortName(r.capName))}</td>
    <td>${escHtml(r.document)}</td>
    <td>${escHtml(r.source)}</td>
    <td class="act-ref"><span class="dora-ref">${escHtml(r.ref)}</span></td>
    <td>${escHtml(r.header)}</td>
    <td>${escHtml(r.owner) || '<span class="src-zero">—</span>'}</td>
    <td>${r.exception ? `<span class="act-exc">${escHtml(r.exception)}</span>` : '<span class="src-zero">—</span>'}</td>
  </tr>`).join('');
}
function sortC2Gap(col) {
  if (_c2gapSort.col === col) _c2gapSort.dir *= -1; else _c2gapSort = { col, dir: 1 };
  const tb = document.getElementById('c2gap-tbody'), th = document.getElementById('c2gap-thead');
  if (tb) tb.innerHTML = c2gapBody(c2gapSortRows());
  if (th) th.innerHTML = c2gapHead();
}

function renderSourcesCard(assessment) {
  const rows = buildGovernanceRows(assessment.policyRows || [], assessment.riskPolicyFacts || []);
  const cov  = buildStatementCoverage(assessment.policyRows || [], assessment.riskPolicyFacts || []);
  const title = 'Control 2 &middot; Policy & Group Standard statement operationalised by controls';
  const header = desc => `
    <div class="measure-card-header">
      <span class="measure-icon">🗂️</span>
      <div style="flex:1"><h3 class="measure-card-title">${title}</h3><p class="measure-card-desc">${desc}</p></div>
    </div>`;
  if (!rows.length) {
    return `<div class="card measure-card">${header('The policy upload &mdash; the statements that make up our risk-treatment measures, and whether a control backs each one.')}<p class="policy-no-data" style="margin:.5rem 0">No policy data uploaded yet.</p></div>`;
  }
  const gap = cov.total - cov.backed;
  const desc = `<b>${cov.backed}</b> of <b>${cov.total}</b> policy &amp; group-standard statements backed by a control &middot; <b>${cov.backedPct}%</b> &middot; <b class="${gap ? 'dora-gap-num' : ''}">${gap}</b> with no control.`;

  const capPillar = buildCapPillar(assessment.doraRows || [], assessment.policyRows || [], assessment.riskPolicyFacts || []);
  rows.forEach(r => { r.pillarShort = doraPillarShortFor('', '', r.capId, capPillar); });
  cov.uncovered.forEach(r => { r.pillarShort = doraPillarShortFor('', '', r.capId, capPillar); });
  _srcRows = rows;
  _srcSort = { col: 'capName', dir: 1 };
  _c2gapRows = cov.uncovered;
  _c2gapSort = { col: null, dir: 1 };

  const gapBlock = _c2gapRows.length ? `
    <div class="act-block collapsed">
      <div class="act-hdr" onclick="toggleActBlock(this)"><span class="act-caret">▾</span> To reach 100% — statements with no control (${_c2gapRows.length})</div>
      <div class="rcsa-table-wrap act-body">
        <table class="act-tbl">
          <thead id="c2gap-thead">${c2gapHead()}</thead>
          <tbody id="c2gap-tbody">${c2gapBody(c2gapSortRows())}</tbody>
        </table>
      </div>
    </div>` : `<p class="dora-all-covered">✓ Every statement is backed by a control.</p>`;

  return `
    <div class="card measure-card">
      ${header(desc)}
      ${cmProgressBar(cov.backedPct)}
      ${gapBlock}
    </div>`;
}

// ── Planning — RTM → Controls (flat, Excel-filterable) ────────────
function copyPlanningTable(btn) {
  const table = btn.closest('.card').querySelector('.plan-table');
  if (!table) return;
  const tsv = [...table.querySelectorAll('tr')].map(tr =>
    [...tr.querySelectorAll('th,td')].map(c => (c.innerText || '').trim().replace(/\s+/g, ' ')).join('\t')
  ).join('\n');
  navigator.clipboard.writeText(tsv).then(() => {
    const old = btn.textContent; btn.textContent = 'Copied ✓';
    setTimeout(() => { btn.textContent = old; }, 1500);
  }).catch(() => { btn.textContent = 'Copy failed'; });
}

function renderPlanningCard(assessment) {
  const rows = buildPlanningRows(assessment.policyRows || [], assessment.riskPolicyFacts || []);
  const title = '3 &middot; Planning &mdash; Risk-Treatment Measures to Controls';
  const desc  = 'Which controls implement which RTMs — one row per control-to-statement mapping (with its risk), plus unmapped pre-DORA controls as capability rows. Copy into Excel and filter by capability, RTM or control. The <b>Exception</b> column shows the E / WT / WP code from the policy upload. Use <b>RTM Source</b>, <b>Planning Status</b> and <b>Statement Owner</b> to reconcile with the exec-report funnel (each layer has a ℹ Detail popup with the exact filter).';
  const tools = `<div class="plan-tools">
    <button class="btn-link" onclick="showPlanningGuide()">ℹ Instructions &amp; prompts</button>
    ${rows.length ? `<button class="btn-link plan-copy" onclick="copyPlanningTable(this)">⧉ Copy for Excel</button>` : ''}
  </div>`;
  const header = `
    <div class="measure-card-header">
      <span class="measure-icon">🧭</span>
      <div style="flex:1"><h3 class="measure-card-title">${title}</h3><p class="measure-card-desc">${desc}</p></div>
      ${tools}
    </div>`;
  if (!rows.length) {
    return `<div class="card measure-card">${header}<p class="policy-no-data" style="margin:.5rem 0">No policy data uploaded yet.</p></div>`;
  }
  const typeCell = t => t ? `<span class="plan-type">${t}</span>` : '';
  const statusCell = s => s ? `<span class="plan-status ${s === 'Implemented' ? 'plan-st-impl' : 'plan-st-draft'}">${s}</span>` : '';
  const PLAN_ST_CLS = { 'Built new': 'plan-ps-built', 'Reused pre-DORA': 'plan-ps-reused', 'Drafted': 'plan-ps-drafted', 'Uncovered': 'plan-ps-uncovered', 'Pre-DORA (unmapped)': 'plan-ps-predora' };
  const planCell = s => s ? `<span class="plan-ps ${PLAN_ST_CLS[s] || ''}">${escHtml(s)}</span>` : '';
  const rowCls = r => r.controlName ? (r.preDora ? 'plan-predora' : '') : 'plan-gap';
  const body = rows.map(r => `<tr${rowCls(r) ? ` class="${rowCls(r)}"` : ''}>
    <td class="plan-cap" title="${r.capName}">${shortName(r.capName)}</td>
    <td class="plan-doc">${escHtml(r.document)}</td>
    <td class="plan-src">${escHtml(r.source)}</td>
    <td class="plan-ref">${escHtml(r.ref)}</td>
    <td class="plan-hdr">${escHtml(r.header)}</td>
    <td class="plan-detail"><div class="plan-desc-clip" title="${escHtml(r.detail)}">${escHtml(r.detail)}</div></td>
    <td class="plan-owner">${escHtml(r.owner)}</td>
    <td class="plan-exc">${escHtml(r.exception)}</td>
    <td class="plan-plan">${planCell(r.planStatus)}</td>
    <td class="plan-risk">${escHtml(r.risk)}</td>
    <td class="plan-owner">${escHtml(r.riskOwner || '')}</td>
    <td class="plan-ctrl">${r.controlName ? escHtml(r.controlName) : '<span class="plan-none">— no control mapped —</span>'}</td>
    <td class="plan-owner">${escHtml(r.controlOwner || '')}</td>
    <td class="plan-type-c">${typeCell(r.controlType)}</td>
    <td class="plan-status-c">${statusCell(r.controlStatus)}</td>
    <td class="plan-desc"><div class="plan-desc-clip" title="${escHtml(r.desc)}">${escHtml(r.desc)}</div></td>
  </tr>`).join('');
  return `
    <div class="card measure-card">
      ${header}
      <div class="rcsa-table-wrap trace-wrap">
        <table class="plan-table">
          <thead><tr>
            <th>Capability</th><th>Document</th><th>RTM Source</th><th>Statement Ref</th><th>Statement Header</th><th>Statement Detail</th>
            <th>Statement Owner</th><th>Exception</th><th>Planning Status</th><th>Risk</th><th>Risk Owner</th><th>Control Name</th><th>Control Owner</th><th>Control Type</th><th>Control Status</th><th>Control Description</th>
          </tr></thead>
          <tbody>${body}</tbody>
        </table>
      </div>
    </div>`;
}

// ── Planning guide (in-app instructions + AI prompts) ─────────────
// All three prompts operate on ONE shared 14-column table (progressive
// enrichment). Prompt 1 builds the table; you review it in Excel; Prompt 2
// appends the resolution columns; Prompt 3 appends the description column.
// Every prompt re-emits the WHOLE table so it round-trips Excel ↔ AI tool.
const PLAN_SHARED_COLS = `Capability | Control Name | Statement Ref | Control Objective | Expected Evidence | Verdict | Matched Existing Control | Existing Statement Ref | Confidence | Why | Description | Control Status | Control Reason | Ready-To-Adapt Description`;

const PLAN_PROMPT_1 = `ROLE
You are an IT risk & control analyst integrating newly generated risk-treatment-controls into an
existing DORA control framework without creating duplicates. This is step 2a of Governance-Control 2
(Operationalisation).

TASK
Build the SHARED WORKING TABLE. For each NEW CANDIDATE risk-treatment-control, extract its objective
and expected evidence, then decide whether an EXISTING risk-treatment-control already achieves the
same objective. Compare on OBJECTIVE / INTENT — what the control is trying to achieve — NOT on
wording, control name, or format.

THE SHARED WORKING TABLE (14 columns — every later prompt reuses this exact table)
${PLAN_SHARED_COLS}
You fill columns 1–10 now. Leave columns 11–14 EMPTY (later prompts fill them):
 1  Capability                — from the candidate
 2  Control Name              — the candidate's name
 3  Statement Ref             — the new statement ref the candidate operationalises
 4  Control Objective         — extracted from the candidate's description (what it achieves)
 5  Expected Evidence         — extracted from the candidate's description (what proves it)
 6  Verdict                   — DUPLICATE or NEW
 7  Matched Existing Control  — for DUPLICATE, the existing control's name (else blank)
 8  Existing Statement Ref    — for DUPLICATE, that control's statement ref (else blank)
 9  Confidence                — H / M / L
 10 Why                       — one line: the shared objective (DUPLICATE) or the gap (NEW)
 11–14 Description | Control Status | Control Reason | Ready-To-Adapt Description — leave blank

HOW TO READ THE INPUTS
- EXISTING INVENTORY is a tab-separated export with columns:
  Capability | Document | Statement Ref | Statement Header | Risk | Control Name |
  Control Type | Control Status | Control Description
  The control's objective lives in "Control Description". For newer controls it is stated
  explicitly (Objective / Description / Expected evidence). For older Pre-DORA controls it is
  usually NOT explicit — DERIVE the objective by reading the description.
- NEW CANDIDATES each have a name and a description containing objective + expected evidence.

RULES
1. Only compare controls within the SAME capability.
2. A candidate is a DUPLICATE only if an existing control's objective would already satisfy
   the candidate's objective (fully or substantially). Overlapping topic alone is not enough.
3. Be conservative: if unsure, mark confidence Medium or Low rather than forcing DUPLICATE.
4. A candidate may match more than one existing control — pick the single best match and name
   any others in the "Why" note.
5. Never invent controls, refs, or capabilities that are not in the inputs.

OUTPUT
Return ONLY the shared working table as TAB-SEPARATED values inside a code block: a header row
of all 14 column names, then one row per candidate (most-confident duplicates first, then the
NEW ones). Keep all 14 columns present even where empty, so it pastes straight into Excel.

=== EXISTING INVENTORY (paste the Planning card "Copy for Excel", filtered to one capability) ===
<PASTE HERE>

=== NEW CANDIDATE CONTROLS (from your generation step, same capability) ===
<PASTE HERE>`;

const PLAN_PROMPT_2 = `ROLE
You are an IT risk & control analyst resolving each row of the shared working table (step 2a of
Governance-Control 2, Operationalisation).

CONTEXT
This is the SAME table Prompt 1 produced. Since then a human has reviewed and corrected
columns 6–9 (Verdict, Matched Existing Control, Existing Statement Ref, Confidence) in Excel.
Trust those human values. Now fill the resolution columns for every row.

THE SHARED WORKING TABLE (14 columns)
${PLAN_SHARED_COLS}
Fill columns 11–13 (leave 14 for Prompt 3):
 11 Description     — the existing control's updated link line. This tags the existing control
      so it also evidences the new RTM. Use EXACTLY this house format, listing every Policy &
      Group Standard statement the control now links to — its own «Existing Statement Ref»
      first, then the newly-linked «Statement Ref» (comma-separated inside the brackets):
      • DUPLICATE → Control is linked to the following Policy & Group Standard statements: («Existing Statement Ref», «Statement Ref»)
      • NEW        → leave blank (Prompt 3 writes the ready-to-adapt description)
 12 Control Status  — DUPLICATE → "Proposed Close"   |   NEW → "Implemented"
 13 Control Reason  —
      • DUPLICATE → use EXACTLY this wording, substituting the placeholders:
        Proposed Close — already mapped to «Matched Existing Control» «Existing Statement Ref»
      • NEW        → leave blank

RULES
- Do NOT change columns 1–10; echo them back exactly as received.
- Use only the values already in the row; do not invent refs or controls.
- Keep the DUPLICATE Description and Reason wording exactly as specified — the Description must
  start with "Control is linked to the following Policy & Group Standard statements:" and list
  the refs in brackets.

OUTPUT
Return ONLY the full shared working table as TAB-SEPARATED values inside a code block: the
14-column header row, then every input row with columns 11–13 now filled and 14 still blank.

=== SHARED WORKING TABLE (paste your reviewed Prompt 1 table) ===
<PASTE HERE>`;

const PLAN_PROMPT_3 = `ROLE
You are an IT risk & control analyst preparing genuinely-new risk-treatment-controls for the
operational team to implement (step 2a of Governance-Control 2, Operationalisation).

CONTEXT
This is the SAME table, now carrying Prompt 2's resolution columns. For each NEW row (Verdict
= NEW, Control Status = Implemented) write the description the operational team will adopt so
the control evidences its objective.

THE SHARED WORKING TABLE (14 columns)
${PLAN_SHARED_COLS}
Fill column 14 only:
 14 Ready-To-Adapt Description — for NEW rows, write TWO parts:
      (a) the house link line FIRST, EXACTLY in this format, using the row's own «Statement Ref»:
          Control is linked to the following Policy & Group Standard statements: («Statement Ref»)
      (b) then a plain-operational-language paragraph that meets the Control Objective and
          produces the Expected Evidence: state the specific activity performed, how often, by
          whom, and the artefact that proves it — written so an assessor could verify it.
      For DUPLICATE rows leave this blank.

RULES
- Do NOT change columns 1–13; echo them back exactly as received.
- Always start a NEW row's description with the house link line above, then the paragraph.
- Ground the description in the row's Control Objective and Expected Evidence; invent no scope.
- Keep it concise and practical for an operational owner to action.

OUTPUT
Return ONLY the full shared working table as TAB-SEPARATED values inside a code block: the
14-column header row, then every input row with column 14 filled for NEW rows.

=== SHARED WORKING TABLE (paste your Prompt 2 table) ===
<PASTE HERE>`;

// ── Coverage · Governance-Control 1 prompts (1a → 1d) ────────────
// 1a · Define the applicable DORA articles/RTS — the Statement of Applicability.
const PLAN_PROMPT_SOA = `ROLE
You are an IT compliance analyst building a DORA Statement of Applicability (SOA) — the baseline
list of every DORA article and Regulatory Technical Standard (RTS/ITS) that applies to us. This
is step 1a of Governance-Control 1 (Coverage).

TASK
From the DORA source index, list every article and RTS/ITS and decide whether it is in scope for
our entity, with a one-line rationale. The in-scope rows are our completeness baseline.

HOW TO READ THE INPUTS
- DORA SOURCE INDEX: DORA articles and RTS/ITS with their titles (and a short summary where available).
- SCOPE NOTES: what applies to us — entity type, services, anything owned by a group function or
  another entity, and voluntary regimes we have or have not adopted (e.g. Article 45 information-sharing).

RULES
1. One row per article or RTS/ITS.
2. In-Scope = Yes unless a scope note clearly excludes it (out of scope, owned elsewhere, or
   voluntary-not-adopted) — then No, with the reason.
3. Never invent article numbers or RTS not present in the source index.
4. Keep the rationale to one line.

OUTPUT
Return ONLY a table as TAB-SEPARATED values in a code block, header row first:
DORA Ref | Title | Chapter | In-Scope | Rationale
Order by DORA Ref. In-scope rows are the SOA baseline; out-of-scope rows are your documented exclusions.

=== DORA SOURCE INDEX ===
<PASTE HERE>

=== SCOPE NOTES (what applies to us) ===
<PASTE HERE>`;

// 1b · Decompose the SOA into explicit, actionable digital-resilience objectives.
const PLAN_PROMPT_OBJECTIVES = `ROLE
You are an IT risk analyst translating dense DORA regulatory text into explicit, actionable
digital-resilience objectives our operational teams can execute rather than interpret. This is
step 1b of Governance-Control 1 (Coverage).

TASK
For the DORA article/RTS, decompose its requirement text into one or more digital-
resilience objectives. Each objective is a single, testable outcome in plain operational language
(what must be true) — not a restatement of the legal text.

RULES
1. Only decompose the provided article or RTS.
2. A dense article usually yields several objectives — split them; never merge unrelated requirements.
3. Each objective is a concrete outcome ("X is maintained / tested / performed"), specific enough
   to later attach a risk-treatment-control and an evidence test.
4. Preserve traceability: every objective carries its source DORA Ref.
5. Invent no requirements not present in the text.

OUTPUT
Return ONLY a table as TAB-SEPARATED values in a code block, header row first:
DORA Article/RTS Name | DORA Ref | Digital-Resilience Objective | Source Note
Objective ID = «DORA Ref»-1, -2, … Order grouped by DORA Ref.

=== DORA Article/RTS (paste step 1a output, in-scope rows) ===
<PASTE HERE>`;

// 1c · Map objectives to capabilities and draft the policy / group-standard statements.
const PLAN_PROMPT_STATEMENTS = `ROLE
You are an IT policy author integrating DORA into our IT landscape by writing digital-resilience
objectives into our ICT risk policy and group-standard statements. This is step 1c of
Governance-Control 1 (Coverage).

TASK
For each objective, (a) identify the owning IT capability and the policy or group standard it
belongs in, and (b) draft the policy/group-standard statement that writes the objective into that
document. Match on meaning, using the capability list as a guide.

HOW TO READ THE INPUTS
- OBJECTIVES (from step 1b, tab-separated): DORA Ref | Objective ID | Digital-Resilience Objective
- CAPABILITIES: our IT capability list (and, where available, the document each maps to).
- EXISTING DOCUMENTS: our current policies and group standards (name + type Local Policy / Group Standard).

RULES
1. Route each objective to exactly one owning capability and one target document; if it spans
   several, pick the best home and name the others in a note.
2. Draft a POLICY REQUIREMENT (what we require), not a control (how we do it) — the risk-treatment-
   control comes later, in Operationalisation (Governance-Control 2).
3. Local Policy statements are full and descriptive; Group Standard statements are shorter and
   principle-level.
4. Propose a statement ref in our house format if one isn't obvious (e.g. «doc code»-«n») and flag
   it as proposed.
5. One output row per objective. Invent no capabilities or documents not provided.

OUTPUT
Return ONLY a table as TAB-SEPARATED values in a code block, header row first:
DORA Ref | Objective ID | Capability | Target Document | Type | Proposed Statement Ref | Draft Statement Header | Draft Statement Text
Order grouped by Capability then Target Document.

=== OBJECTIVES (paste step 1b output) ===
<PASTE HERE>

=== CAPABILITIES (our IT capability list) ===
<PASTE HERE>

=== EXISTING DOCUMENTS (policies & group standards) ===
<PASTE HERE>`;

// 1d · Record the mapping as coverage evidence (Governance-Control 1): statements ↔ DORA, gaps.
const PLAN_PROMPT_DORA = `ROLE
You are an IT compliance analyst mapping DORA (Regulation (EU) 2022/2554, its RTS/ITS, and the
major-incident criteria (MIC) and reporting (MIR) standards) to an organisation's policy
statements, to prove regulatory coverage.

TASK
For every DORA requirement, find the policy statement(s) that satisfy it. Match on MEANING —
what the requirement demands vs what the statement requires — NOT on capability labels or
wording. A requirement may be satisfied by several statements; a statement may satisfy several
requirements. If no statement adequately covers a requirement, flag it as a GAP.

HOW TO READ THE INPUTS
- DORA MAP (tab-separated): Article | Digital Resilience Objective | Capability
  "Digital Resilience Objective" is the requirement to satisfy. "Capability" is DORA's own
  capability label.
- POLICY STATEMENTS (tab-separated): Capability | Type | Document | Statement Ref |
  Statement Header | Statement | Owner | Control
  For LOCAL POLICY rows the "Statement" text is full and descriptive — match on it.
  For GROUP STANDARDS rows the "Statement" text is often BLANK — match on the Statement Header
  and the Control name instead, and LOWER your confidence accordingly.

RULES
1. The two files use DIFFERENT capability taxonomies (the DORA map is finer-grained; the
   statements are coarser, with a catch-all such as "Ops"). Use capability only as a HINT to
   narrow candidates — never require the labels to match. Match on the requirement meaning.
2. A DORA requirement may map to MANY statements — list them all, one output row per
   (requirement x matched statement).
3. If a requirement has no adequate statement, output ONE row for it with Matched Statement Ref
   blank and Gap = Yes — this is a coverage gap to disclose (your exception evidence).
4. Confidence: High = statement text clearly satisfies the requirement; Medium = partial or
   inferred; Low = matched only on a Group-Standard header/control name (no statement text).
5. Never invent statement refs. IGNORE section-header separator rows in the statements file
   (rows that carry only a capability name with an empty Statement Ref).

OUTPUT
Return ONLY a table as TAB-SEPARATED values in a code block, header row first:
DORA Ref | Digital Resilience Objective | DORA Capability | Matched Statement Ref | Statement Header | Match Basis | Confidence | Gap
- "Match Basis": statement-text | header/control-name | none (gap).
- Order: matched requirements first (grouped by DORA Ref), then all Gap rows last.

=== DORA MAP (paste the DORA-to-capability mapping) ===
<PASTE HERE>

=== POLICY STATEMENTS (paste the policy-statement export) ===
<PASTE HERE>`;

function copyGuidePrompt(btn) {
  const pre = btn.closest('.guide-prompt').querySelector('pre');
  navigator.clipboard.writeText(pre.textContent).then(() => {
    const old = btn.textContent; btn.textContent = 'Copied ✓';
    setTimeout(() => { btn.textContent = old; }, 1500);
  }).catch(() => { btn.textContent = 'Copy failed'; });
}

function showPlanningGuide() {
  const promptBlock = (label, text) => `
    <div class="guide-prompt">
      <div class="guide-prompt-hd"><span>${label}</span><button class="btn-link guide-copy" onclick="copyGuidePrompt(this)">⧉ Copy prompt</button></div>
      <pre>${escHtml(text)}</pre>
    </div>`;
  const body = `
    <p class="guide-intro">This is the governance workflow that moves DORA from regulatory text to operational reality: <b>DORA article/RTS → digital-resilience objective → policy/group-standard statement → risk-treatment-control</b>. It is delivered as two governance processes — <b>Coverage (Governance-Control 1)</b> and <b>Operationalisation (Governance-Control 2)</b> — with an AI prompt for each step. <span class="guide-do">Effectiveness (Governance-Control 3) is inherited from the business-as-usual RCSA and is handled outside this tool, so it isn't covered here.</span></p>

    <h3 class="guide-proc-h">1 · Coverage — Governance-Control 1</h3>
    <p class="guide-intro" style="margin-top:0">DORA article/RTS → objective → policy/group-standard statement. Prove every applicable DORA objective is covered by an owned policy or group-standard statement.</p>
    <ol class="guide-steps">
      <li><b>1a · Define the applicable DORA articles &amp; RTS</b> — extract every in-scope article and RTS/ITS to set the completeness baseline (the DORA Statement of Applicability). <span class="guide-do">Prompt 1a builds the SOA from your DORA source index + scope notes.</span></li>
      <li><b>1b · Decompose the SOA into digital-resilience objectives</b> — translate dense regulatory text into explicit, actionable objectives so teams execute instructions rather than interpret law. <span class="guide-do">Prompt 1b turns each in-scope article/RTS into testable objectives.</span></li>
      <li><b>1c · Map to capabilities &amp; write the policy statements</b> — route each objective to its owning capability/policy and draft the policy/group-standard statement that writes it in (executive approval of the policy provides the mandate). <span class="guide-do">Prompt 1c maps objectives to capabilities and drafts the statements.</span></li>
      <li><b>1d · Record the mapping as coverage evidence</b> — map the owned statements back to the DORA requirements, with a gap flag for anything uncovered (your exception evidence). <span class="guide-do">Prompt 1d produces the coverage matrix + gaps.</span></li>
    </ol>
    ${promptBlock('Prompt 1a — Define applicable DORA articles &amp; RTS (the SOA)', PLAN_PROMPT_SOA)}
    ${promptBlock('Prompt 1b — Decompose into digital-resilience objectives', PLAN_PROMPT_OBJECTIVES)}
    ${promptBlock('Prompt 1c — Map to capabilities &amp; draft policy statements', PLAN_PROMPT_STATEMENTS)}
    ${promptBlock('Prompt 1d — Coverage evidence: statements ↔ DORA, with gaps', PLAN_PROMPT_DORA)}

    <h3 class="guide-proc-h">2 · Operationalisation — Governance-Control 2</h3>
    <p class="guide-intro" style="margin-top:0">… → risk-treatment-controls. Operationalise every statement with a risk-treatment-control (new or adopted), rationalising duplicates and logging exceptions. Steps 2a–2c below run on <b>one shared 14-column table</b> — each prompt fills its own columns and re-emits the whole table, so it round-trips cleanly between Excel and your AI tool. Filter this card to one capability, <b>Copy for Excel</b>, then run the prompts in order.</p>
    <p class="guide-intro" style="margin-top:.2rem"><code>Capability · Control Name · Statement Ref · Control Objective · Expected Evidence · Verdict · Matched Existing Control · Existing Statement Ref · Confidence · Why · Description · Control Status · Control Reason · Ready-To-Adapt Description</code></p>
    <ol class="guide-steps">
      <li><b>Prep the sources</b> — add the new document's statements to the policy upload file, re-import, and <b>Generate</b> a draft risk + draft risk-treatment-control per new statement (objective, description &amp; expected evidence held in the control description).</li>
      <li><b>2a · Find duplicates (Prompt 1)</b> — for each new candidate risk-treatment-control it extracts the objective and expected evidence, then decides whether an existing control already achieves the same objective, marking each <b>Duplicate</b> or <b>New</b> and filling columns 1–10. <span class="guide-do">Do: Copy for Excel (filtered to the capability) as the existing inventory, then run Prompt 1.</span></li>
      <li><b>Review in Excel</b> — paste Prompt 1's table and human-check the judgement columns (<b>Verdict, Matched Existing Control, Existing Statement Ref, Confidence</b>), correcting anything the AI got wrong.</li>
      <li><b>2a · Resolve (Prompt 2)</b> — for each duplicate it links the existing control to the new statement and closes the duplicate; for each new control it marks it ready to implement, filling <b>Description</b> (the house link line), <b>Control Status</b> and <b>Control Reason</b>. <span class="guide-do">Do: paste your reviewed table, then run Prompt 2.</span></li>
      <li><b>2a · Ready-to-adapt description (Prompt 3)</b> — for each genuinely-new control it writes the operational description the team will adopt, filling <b>Ready-To-Adapt Description</b> (house link line + a plain-English operational paragraph). <span class="guide-do">Do: paste Prompt 2's table, then run Prompt 3.</span></li>
      <li><b>2b · Record &amp; apply</b> — take the finished table and apply it in Riskonnect (close duplicates, adopt the new descriptions, capture owner + implementation status), then re-import the risk data. This is the statement → risk-treatment-control mapping evidence for Governance-Control 2; anything still Draft or Uncovered is your backlog.</li>
    </ol>
    ${promptBlock('Prompt 1 — Build the table &amp; find duplicates (step 2a)', PLAN_PROMPT_1)}
    ${promptBlock('Prompt 2 — Resolve (Description / Status / Reason) (step 2a)', PLAN_PROMPT_2)}
    ${promptBlock('Prompt 3 — Ready-to-adapt description (step 2a)', PLAN_PROMPT_3)}

    <p class="guide-intro" style="margin-top:1rem">All three governance processes feed a single tracked risk, <b>“Non-compliance with ICT regulation (DORA)”</b>, so the programme is governed like every other material exposure.</p>`;
  document.getElementById('modal-title').textContent = 'Governance workflow — Coverage & Operationalisation (AI prompts)';
  document.getElementById('modal-body').innerHTML = body;
  const m = document.getElementById('ratings-modal');
  const box = m.querySelector('.modal-box');
  if (box) box.classList.add('modal-wide');
  m.style.display = 'flex';
}

// ── Control Operationalisation Coverage — per document, with the risk profile ──
function renderGovernanceCard(assessment) {
  const rows  = buildGovernanceRows(assessment.policyRows || [], assessment.riskPolicyFacts || []);
  const title = 'Control Operationalisation Coverage';
  let desc = 'Are our policies and group standards approved, and what risk sits behind each? One row per document.';
  if (rows.length) {
    const totalStmts = rows.reduce((a, r) => a + r.total, 0);
    const apprStmts  = rows.reduce((a, r) => a + r.approved, 0);
    const pct = totalStmts ? Math.round(100 * apprStmts / totalStmts) : 0;
    desc = `${apprStmts} of ${totalStmts} policy statements approved (${pct}%) across ${rows.length} documents.`;
  }
  const elevOn = window._rpElevated !== false;   // default ON
  const header = `
    <div class="measure-card-header">
      <span class="measure-icon">⚖️</span>
      <div style="flex:1"><h3 class="measure-card-title">${title}</h3><p class="measure-card-desc">${desc}</p></div>
      ${rows.length ? rpElevToggle() : ''}
    </div>`;
  if (!rows.length) {
    return `<div class="card measure-card">${header}<p class="policy-no-data" style="margin:.5rem 0">No policy data uploaded yet.</p></div>`;
  }

  const statusBadge = r => {
    const map = { approved: ['gov-approved', 'Approved'], draft: ['gov-draft', 'Draft'], partial: ['gov-partial', 'Partial'] };
    const [cls, txt] = map[r.status];
    return `<span class="gov-badge ${cls}" title="${r.approved} approved · ${r.draft} draft (of ${r.total})">${txt}</span>`;
  };
  const trackCell = r => {
    const w = r.total > 0 ? Math.round(100 * r.riskTracked / r.total) : 0;
    return `<div class="rp-track"><span class="rp-track-num">${r.riskTracked}<span class="rp-den"> / ${r.total}</span></span><span class="rp-track-bar"><i style="width:${w}%"></i></span></div>`;
  };

  const body = rows.map(r => `<tr class="gp-row">
    <td class="gp-cap" title="${r.capName}">${shortName(r.capName)}</td>
    <td class="gp-doc"><div class="gp-doc-name">${r.document}</div><div class="gp-doc-sub">${r.type} &middot; ${statusBadge(r)}</div></td>
    <td class="gp-track" title="${r.riskTracked} of ${r.total} statement(s) tracked as risk(s)">${trackCell(r)}</td>
    <td class="gp-risks">${renderRiskProfileTable(r.risks, true)}</td>
  </tr>`).join('');

  return `
    <div class="card measure-card gov-profile rp-card${elevOn ? ' rp-elevated' : ''}" id="gov-profile-card">
      ${header}
      <div class="rcsa-table-wrap">
        <table class="gp-table">
          <colgroup><col class="gp-c-cap"><col class="gp-c-doc"><col class="gp-c-track"><col class="gp-c-risks"></colgroup>
          <thead><tr>
            <th>Capability</th>
            <th>Document</th>
            <th class="gp-track-h" title="Statements tracked as a risk / total statements in the document">Risk-tracked statements</th>
            <th>Risks behind this document</th>
          </tr></thead>
          <tbody>${body}</tbody>
        </table>
      </div>
    </div>`;
}

// ── Risks & their Controls — full risk register ───────────────────
// One row per ICT risk: the assurance behind it (residual, implemented, tested,
// effective, confidence) plus how many treating controls come from each source
// (Local Policy / Group Standards / pre-DORA).
let _rrRows = [];
let _rrSort = { col: null, dir: 1 };
let _rrCapPillar = {};
const RR_CONF_RANK = { na: 0, low: 1, med: 2, high: 3 };
const RR_FIELD = {
  pillar:      r => doraPillarShort(_rrCapPillar[r.capId]),
  capName:     r => r._capName || '',
  title:       r => r.title || '',
  residual:    r => r.residual || 0,
  implemented: r => r.active ? r.implemented / r.active : -1,
  tested:      r => r.active ? r.tested / r.active : -1,
  effective:   r => r.active ? r.effective / r.active : -1,
  conf:        r => RR_CONF_RANK[r.conf] ?? 0,
  srcLoc:      r => r.srcLoc || 0,
  srcGrp:      r => r.srcGrp || 0,
  srcPre:      r => r.srcPre || 0,
};
function rrSortRows() {
  if (!_rrSort.col) return _rrRows;   // default: buildRiskProfile's worst-first order
  const f = RR_FIELD[_rrSort.col] || RR_FIELD.capName;
  const dir = _rrSort.dir;
  return _rrRows.slice().sort((a, b) => {
    const va = f(a), vb = f(b);
    if (typeof va === 'number' && typeof vb === 'number') return (va - vb) * dir || (a._capName || '').localeCompare(b._capName || '') || (a.title || '').localeCompare(b.title || '');
    return String(va).localeCompare(String(vb)) * dir || (a.title || '').localeCompare(b.title || '');
  });
}
function rrHead() {
  const arrow = c => _rrSort.col === c ? `<span class="mrt-arrow">${_rrSort.dir === 1 ? '▲' : '▼'}</span>` : '';
  const th = (k, label, cls) => `<th class="mrt-sort${cls ? ' ' + cls : ''}" onclick="sortRiskRegister('${k}')">${label}${arrow(k)}</th>`;
  return `<tr>
    ${th('pillar', 'DORA Pillar')}
    ${th('capName', 'Capability')}
    ${th('title', 'Risk')}
    ${th('residual', 'Residual', 'rp-num')}
    ${th('implemented', 'Implemented', 'rp-num')}
    ${th('tested', 'Tested', 'rp-num')}
    ${th('effective', 'Effective', 'rp-num')}
    ${th('conf', 'Confidence', 'rp-num')}
    ${th('srcLoc', 'Local Policy', 'rp-num rr-src')}
    ${th('srcGrp', 'Group Std', 'rp-num rr-src')}
    ${th('srcPre', 'Pre-DORA', 'rp-num rr-src')}
  </tr>`;
}
function rrBody(rows) {
  const srcCell = n => n ? `<b>${n}</b>` : '<span class="src-zero">·</span>';
  return rows.map(k => {
    const cls = 'rp-row' + (k.isAct ? ' rp-act' : (k.elevated ? ' rp-elev' : ''));
    const owner = (k.owner || '').trim();
    return `<tr class="${cls}">
      <td class="pil-col">${pillarTag(doraPillarShort(_rrCapPillar[k.capId]))}</td>
      <td class="rr-cap" title="${escHtml(k._capName)}">${escHtml(shortName(k._capName))}</td>
      <td><div class="rp-title">${escHtml(k.title)}</div>${owner ? `<div class="rp-owner">Risk owner &middot; ${escHtml(owner)}</div>` : ''}</td>
      <td class="rp-num">${rpResCell(k)}</td>
      <td class="rp-num">${rpFrac(k.implemented, k.active)}</td>
      <td class="rp-num">${rpFrac(k.tested, k.active)}</td>
      <td class="rp-num">${rpFrac(k.effective, k.active, true)}</td>
      <td class="rp-num">${rpConfCell(k)}</td>
      <td class="rp-num rr-src" title="${k.srcLoc || 0} treating control(s) from Local Policy">${srcCell(k.srcLoc)}</td>
      <td class="rp-num rr-src" title="${k.srcGrp || 0} treating control(s) from Group Standards">${srcCell(k.srcGrp)}</td>
      <td class="rp-num rr-src" title="${k.srcPre || 0} treating pre-DORA control(s)">${srcCell(k.srcPre)}</td>
    </tr>`;
  }).join('');
}
function sortRiskRegister(col) {
  if (_rrSort.col === col) _rrSort.dir *= -1;
  else _rrSort = { col, dir: (col === 'capName' || col === 'title') ? 1 : -1 };
  const tb = document.getElementById('rr-tbody');
  const th = document.getElementById('rr-thead');
  if (tb) tb.innerHTML = rrBody(rrSortRows());
  if (th) th.innerHTML = rrHead();
}

// ── Control 3 action list: backing controls not yet live/effective ─
let _c3gapRows = [], _c3gapSort = { col: null, dir: 1 };
const C3_STATUS_RANK = { draft: 0, implemented: 1 };
const C3GAP_FIELD = {
  pillar:     r => r.pillarShort || '',
  capName:    r => r.capName || '',
  control:    r => (r.number ? r.number + ' ' : '') + (r.name || ''),
  provenance: r => r.provenance || '',
  status:     r => C3_STATUS_RANK[r.status] ?? 0,
  effective:  r => r.effective ? 1 : 0,
};
function c3gapSortRows() {
  if (!_c3gapSort.col) return _c3gapRows;
  const f = C3GAP_FIELD[_c3gapSort.col] || C3GAP_FIELD.capName, dir = _c3gapSort.dir;
  return _c3gapRows.slice().sort((a, b) => {
    const va = f(a), vb = f(b);
    if (typeof va === 'number' && typeof vb === 'number') return (va - vb) * dir || (a.name || '').localeCompare(b.name || '');
    return String(va).localeCompare(String(vb), undefined, { numeric: true }) * dir;
  });
}
function c3gapHead() {
  const arrow = c => _c3gapSort.col === c ? `<span class="mrt-arrow">${_c3gapSort.dir === 1 ? '▲' : '▼'}</span>` : '';
  const th = (k, label) => `<th class="mrt-sort" onclick="sortC3Gap('${k}')">${label}${arrow(k)}</th>`;
  return `<tr>${th('pillar', 'DORA Pillar')}${th('capName', 'Capability')}${th('control', 'Control Number &amp; Name')}${th('provenance', 'Provenance')}${th('status', 'Status')}${th('effective', 'Effective')}<th>Statement ref(s)</th><th>Risk(s)</th></tr>`;
}
function c3gapBody(rows) {
  const ctrl = r => (r.number ? r.number + ' — ' : '') + r.name;
  const statusCell = r => r.status === 'implemented' ? '<span class="ev-yes">Live</span>' : '<span class="act-todo">Not live</span>';
  const effCell = r => r.status !== 'implemented' ? '<span class="src-zero">—</span>'
    : r.blindSpot ? '<span class="act-todo">Not assessed</span>'
    : r.effective ? '<span class="ev-yes">Effective</span>'
    : '<span class="ev-mid">Not effective</span>';
  return rows.map(r => `<tr>
    <td class="pil-col">${pillarTag(r.pillarShort)}</td>
    <td class="act-cap" title="${escHtml(r.capName)}">${escHtml(shortName(r.capName))}</td>
    <td>${escHtml(ctrl(r))}</td>
    <td>${escHtml(r.provenance)}</td>
    <td>${statusCell(r)}</td>
    <td>${effCell(r)}</td>
    <td class="act-refs">${r.refs.map(x => `<span class="dora-ref">${escHtml(x)}</span>`).join(' ') || '<span class="src-zero">—</span>'}</td>
    <td class="act-risks">${r.risks.map(escHtml).join('; ') || '<span class="src-zero">—</span>'}</td>
  </tr>`).join('');
}
function sortC3Gap(col) {
  if (_c3gapSort.col === col) _c3gapSort.dir *= -1; else _c3gapSort = { col, dir: 1 };
  const tb = document.getElementById('c3gap-tbody'), th = document.getElementById('c3gap-thead');
  if (tb) tb.innerHTML = c3gapBody(c3gapSortRows());
  if (th) th.innerHTML = c3gapHead();
}

function renderRiskRegisterCard(assessment) {
  const capName = id => (CONFIG.capabilities || []).find(c => c.id === id)?.name || id;
  const risks = buildRiskProfile(assessment.riskPolicyFacts || []);
  risks.forEach(k => { k._capName = capName(k.capId); });
  const ops = buildBackingControlOps(assessment.policyRows || [], assessment.riskPolicyFacts || []);
  const title = 'Control 3 &middot; Effectiveness oversight — identifying ineffective controls';
  const elevOn = window._rpElevated !== false;
  const header = desc => `
    <div class="measure-card-header">
      <span class="measure-icon">🎯</span>
      <div style="flex:1"><h3 class="measure-card-title">${title}</h3><p class="measure-card-desc">${desc}</p></div>
      ${risks.length ? rpElevToggle() : ''}
    </div>`;
  if (!risks.length) {
    return `<div class="card measure-card">${header('Every ICT risk, the controls that back our statements, and whether oversight holds a current RCSA verdict on each — identifying the ineffective ones for remediation.')}<p class="policy-no-data" style="margin:.5rem 0">No risk data uploaded yet.</p></div>`;
  }
  const blind = ops.blindSpots.length, identified = ops.identified.length;
  // Oversight headline (the measure this control attests to): live controls with a
  // current RCSA verdict; blind spots are the only gap. Outcome shown, owner-attributed.
  const desc = `<b>${ops.assured}</b> of <b>${ops.implemented}</b> live controls carry a current RCSA verdict &middot; <b>${ops.assuredPct}%</b> &middot; <b class="${blind ? 'dora-gap-num' : ''}">${blind}</b> not assessed (oversight gap). Outcome — owner-remediated: <b>${ops.liveEffective}</b>/${ops.implemented} effective${identified ? `, <b>${identified}</b> identified not-effective` : ''}.`;

  _rrCapPillar = buildCapPillar(assessment.doraRows || [], assessment.policyRows || [], assessment.riskPolicyFacts || []);
  ops.blindSpots.forEach(r => { r.pillarShort = doraPillarShortFor('', '', r.capId, _rrCapPillar); });
  _rrRows = risks;
  _rrSort = { col: null, dir: 1 };
  _c3gapRows = ops.blindSpots;
  _c3gapSort = { col: null, dir: 1 };

  const gapBlock = _c3gapRows.length ? `
    <div class="act-block collapsed">
      <div class="act-hdr" onclick="toggleActBlock(this)"><span class="act-caret">▾</span> To reach 100% oversight — live controls not yet assessed (${_c3gapRows.length})</div>
      <div class="rcsa-table-wrap act-body">
        <table class="act-tbl">
          <thead id="c3gap-thead">${c3gapHead()}</thead>
          <tbody id="c3gap-tbody">${c3gapBody(c3gapSortRows())}</tbody>
        </table>
      </div>
    </div>` : (ops.implemented ? `<p class="dora-all-covered">✓ Every live control has a current RCSA verdict; ineffective ones are identified for remediation.</p>` : '');

  return `
    <div class="card measure-card rp-card${elevOn ? ' rp-elevated' : ''}">
      ${header(desc)}
      ${cmProgressBar(ops.assuredPct)}
      ${gapBlock}
    </div>`;
}

// ── IT Risk & Control Framework card (per policy type) ─────────────
// The assurance + residual-risk layer: same risk-profile table as the other
// cards, scoped by what a control evidences, plus a measure-axis rollup.
function renderFrameworkCard(assessment, theme) {
  const fc = buildFrameworkCard(assessment.policyRows || [], assessment.riskPolicyFacts || [], theme.key);
  const title = `IT Risk &amp; Control Framework &mdash; ${theme.name}`;
  const desc  = theme.desc;
  const elevOn = window._rpElevated !== false;

  const pills = [];
  if (fc.measTotal != null) {
    pills.push(`<span class="fwk-pill fwk-pill-accent" title="risk-treatment measures of this type evidenced by a live control">${fc.measOped} / ${fc.measTotal} operationalised</span>`);
  } else {
    pills.push(`<span class="fwk-pill fwk-pill-count">${fc.risks.length} risk${fc.risks.length === 1 ? '' : 's'}</span>`);
  }
  if (fc.severe)      pills.push(`<span class="fwk-pill fwk-pill-danger">${fc.severe} severe residual</span>`);
  if (fc.notAssessed) pills.push(`<span class="fwk-pill fwk-pill-ghost">${fc.notAssessed} not assessed</span>`);
  if (fc.weakestConf) {
    const cls = fc.weakestConf === 'Low' ? 'fwk-pill-danger' : fc.weakestConf === 'Medium' ? 'fwk-pill-warn' : 'fwk-pill-ok';
    pills.push(`<span class="fwk-pill ${cls}">weakest confidence ${fc.weakestConf}</span>`);
  }

  const header = `
    <div class="measure-card-header">
      <span class="measure-icon">🛡️</span>
      <div style="flex:1"><h3 class="measure-card-title">${title}</h3><p class="measure-card-desc">${desc}</p></div>
      ${fc.risks.length ? rpElevToggle() : ''}
    </div>`;
  if (!fc.risks.length) {
    return `<div class="card measure-card">${header}<p class="policy-no-data" style="margin:.5rem 0">No controls evidencing ${theme.name.toLowerCase()} yet.</p></div>`;
  }
  return `
    <div class="card measure-card rp-card${elevOn ? ' rp-elevated' : ''}">
      ${header}
      <div class="fwk-rollup">${pills.join('')}</div>
      <div class="rcsa-table-wrap">${renderRiskProfileTable(fc.risks, true)}</div>
    </div>`;
}

// ── Shared 4-table body (used by the card AND import review screens) ──
function renderFactSummaryTables(curr, prevF) {
  curr  = curr  || {};
  prevF = prevF || {};

  // ── Trend arrow ───────────────────────────────────────────────
  function arrow(cv, pv) {
    if (pv === null || pv === undefined) return '';
    const d = cv - pv;
    if (d > 0) return `<span class="ft-trend-up"> ▲${d}</span>`;
    if (d < 0) return `<span class="ft-trend-dn"> ▼${Math.abs(d)}</span>`;
    return '';
  }

  // ── Build lookup from previous rows ──────────────────────────
  function prevMap(rows, keyFn) {
    const m = {};
    (rows || []).forEach(r => { m[keyFn(r)] = r; });
    return m;
  }

  // ── REMOVED rows: in prev but not in current ──────────────────
  function removedRows(currRows, prevRows, keyFn) {
    const currKeys = new Set((currRows || []).map(keyFn));
    return (prevRows || []).filter(r => !currKeys.has(keyFn(r)));
  }

  // ── Table 1: Policy Objectives ────────────────────────────────
  function renderPoTable() {
    const rows = curr.policyObjectives || [];
    const pm   = prevMap(prevF.policyObjectives, r => r.capId + '||' + r.document);
    const gone = removedRows(rows, prevF.policyObjectives, r => r.capId + '||' + r.document);

    if (!rows.length && !gone.length) return '';

    const activeHtml = rows.map(r => {
      const p = pm[r.capId + '||' + r.document];
      return `<tr>
        <td class="ft-td-cap">${shortName(r.capName)}</td>
        <td class="ft-td-doc">${r.document}</td>
        <td class="ft-col-ps">${r.ps1}${arrow(r.ps1, p?.ps1)}</td>
        <td class="ft-col-ps">${r.ps2}${arrow(r.ps2, p?.ps2)}</td>
        <td class="ft-col-ps">${r.ps3}${arrow(r.ps3, p?.ps3)}</td>
      </tr>`;
    }).join('');

    const removedHtml = gone.map(r => `<tr class="ft-row-removed">
      <td class="ft-td-cap">${shortName(r.capName)}</td>
      <td class="ft-td-doc">${r.document}&nbsp;<span class="ft-removed-badge">REMOVED</span></td>
      <td class="ft-col-ps ft-removed-val">${r.ps1}</td>
      <td class="ft-col-ps ft-removed-val">${r.ps2}</td>
      <td class="ft-col-ps ft-removed-val">${r.ps3}</td>
    </tr>`).join('');

    return `
      <div class="ft-section">
        <div class="ft-section-hdr ft-hdr-ps">Policy Objectives</div>
        <div class="rcsa-table-wrap">
          <table class="rcsa-metrics-table ft-sub-table">
            <thead><tr>
              <th class="ft-th-cap">Capability</th>
              <th class="ft-th-doc">Document</th>
              <th class="ft-col-ps ft-sub-hdr" title="Total statements">Total</th>
              <th class="ft-col-ps ft-sub-hdr" title="Local Policy">LocPol</th>
              <th class="ft-col-ps ft-sub-hdr" title="Group Standard">GrpStd</th>
            </tr></thead>
            <tbody>${activeHtml}${removedHtml}</tbody>
          </table>
        </div>
      </div>`;
  }

  // ── Tables 2 & 3: LocPol / GrpStd Controls ───────────────────
  // Column order: Inherent · Residual · Open · Draft · Controls · Impl · Assessed · Eff · Partly · Not Ass.
  // Identical structure to Operational except "Document" replaces "Risk Title"
  function renderControlTable(fsKey, title, colCls) {
    const rows = curr[fsKey] || [];
    const pm   = prevMap(prevF[fsKey], r => r.capId + '||' + r.document);
    const gone = removedRows(rows, prevF[fsKey], r => r.capId + '||' + r.document);

    if (!rows.length && !gone.length) return '';

    const KEYS = ['open','draft','controls','implemented','assessed','effective','partly','notAssessed'];

    function scoreCell(val, removed) {
      return `<td class="${colCls}${removed ? ' ft-removed-val' : ''}">${val != null ? val.toFixed(1) : '—'}</td>`;
    }
    function dataCells(r, p, cls, removed) {
      return KEYS.map(k =>
        `<td class="${cls}${removed ? ' ft-removed-val' : ''}">${r[k] ?? 0}${removed ? '' : arrow(r[k] ?? 0, p?.[k])}</td>`
      ).join('');
    }

    const activeHtml = rows.map(r => {
      const p = pm[r.capId + '||' + r.document];
      return `<tr>
        <td class="ft-td-cap">${shortName(r.capName)}</td>
        <td class="ft-td-doc">${r.document}</td>
        ${scoreCell(r.inherentScore, false)}
        ${scoreCell(r.residualScore, false)}
        ${dataCells(r, p, colCls, false)}
      </tr>`;
    }).join('');

    const removedHtml = gone.map(r => `<tr class="ft-row-removed">
      <td class="ft-td-cap">${shortName(r.capName)}</td>
      <td class="ft-td-doc">${r.document}&nbsp;<span class="ft-removed-badge">REMOVED</span></td>
      ${scoreCell(r.inherentScore, true)}
      ${scoreCell(r.residualScore, true)}
      ${dataCells(r, null, colCls, true)}
    </tr>`).join('');

    return `
      <div class="ft-section">
        <div class="ft-section-hdr ${colCls.replace('ft-col-','ft-hdr-')}">${title}</div>
        <div class="rcsa-table-wrap">
          <table class="rcsa-metrics-table ft-sub-table">
            <thead><tr>
              <th class="ft-th-cap">Capability</th>
              <th class="ft-th-doc">Document</th>
              <th class="${colCls} ft-sub-hdr" title="Inherent risk score">Inherent</th>
              <th class="${colCls} ft-sub-hdr" title="Residual risk score">Residual</th>
              <th class="${colCls} ft-sub-hdr" title="Open risks">Open</th>
              <th class="${colCls} ft-sub-hdr" title="Draft risks">Draft</th>
              <th class="${colCls} ft-sub-hdr" title="Total controls">Controls</th>
              <th class="${colCls} ft-sub-hdr" title="Implemented">Impl</th>
              <th class="${colCls} ft-sub-hdr" title="Assessed">Assessed</th>
              <th class="${colCls} ft-sub-hdr" title="Effective">Effective</th>
              <th class="${colCls} ft-sub-hdr" title="Partly effective">Partly</th>
              <th class="${colCls} ft-sub-hdr" title="Not assessed">Not Ass.</th>
            </tr></thead>
            <tbody>${activeHtml}${removedHtml}</tbody>
          </table>
        </div>
      </div>`;
  }

  // ── Table 4: Pre-DORA Operational ────────────────────────────
  function renderOpTable() {
    const rows = curr.operational || [];
    const keyFn = r => r.capId + '||' + ftNorm(r.riskTitle || '');
    const pm   = prevMap(prevF.operational, keyFn);
    const gone = removedRows(rows, prevF.operational, keyFn);

    if (!rows.length && !gone.length) return '';

    const KEYS = ['open','draft','controls','implemented','assessed','effective','partly','notAssessed'];

    function numCells(r, p, removed) {
      return KEYS.map(k =>
        `<td class="ft-col-p${removed ? ' ft-removed-val' : ''}">${r[k] ?? 0}${removed ? '' : arrow(r[k] ?? 0, p?.[k])}</td>`
      ).join('');
    }
    function scoreCell(val, removed) {
      return `<td class="ft-col-p${removed ? ' ft-removed-val' : ''}">${val != null ? val.toFixed(1) : '—'}</td>`;
    }

    const activeHtml = rows.map(r => {
      const p = pm[keyFn(r)];
      return `<tr>
        <td class="ft-td-cap">${shortName(r.capName)}</td>
        <td class="ft-td-rtitle" title="${r.riskTitle || ''}">${r.riskTitle || '—'}</td>
        ${scoreCell(r.inherentScore, false)}
        ${scoreCell(r.residualScore, false)}
        ${numCells(r, p, false)}
      </tr>`;
    }).join('');

    const removedHtml = gone.map(r => `<tr class="ft-row-removed">
      <td class="ft-td-cap">${shortName(r.capName)}&nbsp;<span class="ft-removed-badge">REMOVED</span></td>
      <td class="ft-td-rtitle ft-removed-val">${r.riskTitle || '—'}</td>
      ${scoreCell(r.inherentScore, true)}
      ${scoreCell(r.residualScore, true)}
      ${numCells(r, null, true)}
    </tr>`).join('');

    return `
      <div class="ft-section">
        <div class="ft-section-hdr ft-hdr-p">Pre-DORA Operational</div>
        <div class="rcsa-table-wrap">
          <table class="rcsa-metrics-table ft-sub-table">
            <thead><tr>
              <th class="ft-th-cap">Capability</th>
              <th class="ft-th-rtitle">Risk Title</th>
              <th class="ft-col-p ft-sub-hdr" title="Inherent risk score">Inherent</th>
              <th class="ft-col-p ft-sub-hdr" title="Residual risk score">Residual</th>
              <th class="ft-col-p ft-sub-hdr" title="Open risk">Open</th>
              <th class="ft-col-p ft-sub-hdr" title="Draft risk">Draft</th>
              <th class="ft-col-p ft-sub-hdr" title="Total controls">Controls</th>
              <th class="ft-col-p ft-sub-hdr" title="Implemented">Impl</th>
              <th class="ft-col-p ft-sub-hdr" title="Assessed">Assessed</th>
              <th class="ft-col-p ft-sub-hdr" title="Effective">Effective</th>
              <th class="ft-col-p ft-sub-hdr" title="Partly effective">Partly</th>
              <th class="ft-col-p ft-sub-hdr" title="Not assessed">Not Ass.</th>
            </tr></thead>
            <tbody>${activeHtml}${removedHtml}</tbody>
          </table>
        </div>
      </div>`;
  }

  return renderPoTable() +
    renderControlTable('locPolControls', 'DORA — Local Policy Controls', 'ft-col-d') +
    renderControlTable('grpStdControls', 'DORA — Group Standard Controls', 'ft-col-g') +
    renderOpTable();
}

// ── Policy Operationalisation + Cross Team Cooperation KPI sections ──
function renderKpiSection(curr, prevF, currA, prevA) {
  const ks     = curr?.kpiSummary  || {};
  const prevKs = prevF?.kpiSummary || {};

  function pct(n, d)  { return d > 0 ? Math.round((n / d) * 100) : null; }
  function ppArrow(cv, pv, lowerIsBetter) {
    if (pv == null || cv == null) return '';
    const d = cv - pv;
    if (!d) return '';
    const good = lowerIsBetter ? d < 0 : d > 0;
    return good
      ? `<span class="ft-trend-up"> ▲${Math.abs(d)}pp</span>`
      : `<span class="ft-trend-dn"> ▼${Math.abs(d)}pp</span>`;
  }
  function nArrow(cv, pv, lowerIsBetter) {
    if (pv == null || cv == null) return '';
    const d = cv - pv;
    if (!d) return '';
    const good = lowerIsBetter ? d < 0 : d > 0;
    return good
      ? `<span class="ft-trend-up"> ▲${Math.abs(d)}</span>`
      : `<span class="ft-trend-dn"> ▼${Math.abs(d)}</span>`;
  }

  // Generic count/rate row: numKey/denKey read from current (c) and previous (p) sub-objects.
  function row(label, sub, c, p, numKey, denKey, lowerIsBetter, subTitle) {
    if (!c) return '';
    const cp  = pct(c[numKey], c[denKey]);
    const pp2 = p ? pct(p[numKey], p[denKey]) : null;
    const titleAttr = subTitle ? ` title="${subTitle}"` : '';
    return `<tr>
      <td class="kpi-td-label">${label}</td>
      <td class="kpi-td-sub"${titleAttr}>${sub}</td>
      <td class="kpi-td-count">${c[numKey]}/${c[denKey]}${nArrow(c[numKey], p?.[numKey], lowerIsBetter)}</td>
      <td class="kpi-td-pct">${cp != null ? cp+'%' : '—'}${ppArrow(cp, pp2, lowerIsBetter)}</td>
    </tr>`;
  }

  function tableBlock(title, rows) {
    if (!rows.length) return '';
    return `
      <div class="ft-section">
        <div class="ft-section-hdr kpi-section-hdr">${title}</div>
        <div class="rcsa-table-wrap">
          <table class="rcsa-metrics-table ft-sub-table kpi-table">
            <thead><tr>
              <th class="kpi-td-label">KPI</th>
              <th class="kpi-td-sub">Description</th>
              <th class="kpi-td-count">Count</th>
              <th class="kpi-td-pct">Rate</th>
            </tr></thead>
            <tbody>${rows.join('')}</tbody>
          </table>
        </div>
      </div>`;
  }

  // ── Block 1: Policy Operationalisation ──────────────────────────
  const polRows = [];
  polRows.push(row('LocPol Coverage', 'Local-policy statements referenced by ≥1 control (any status)',
    ks.locPolCoverage, prevKs.locPolCoverage, 'covered', 'total', false));
  polRows.push(row('LocPol Blind Spots', 'Statements with no implemented control',
    ks.locPolOperationalisation, prevKs.locPolOperationalisation, 'blindSpots', 'total', true));
  polRows.push(row('GrpStd Coverage', 'Group-standard requirements referenced by ≥1 control (any status)',
    ks.grpStdCoverage, prevKs.grpStdCoverage, 'covered', 'total', false));
  polRows.push(row('GrpStd Operationalised', 'Requirements with ≥1 implemented control',
    ks.grpStdOperationalisation, prevKs.grpStdOperationalisation, 'operationalised', 'total', false));
  polRows.push(row('Orphan Controls', 'Policy controls citing a ref not in the policy register',
    ks.orphanControls, prevKs.orphanControls, 'orphans', 'total', true));
  if (ks.policyControlEffectiveness && ks.policyControlEffectiveness.total > 0) {
    polRows.push(row('Policy Control Effectiveness', 'Implemented policy controls rated effective (green design + op)',
      ks.policyControlEffectiveness, prevKs.policyControlEffectiveness, 'effective', 'total', false));
  } else if (ks.policyControlEffectiveness) {
    polRows.push(`<tr>
      <td class="kpi-td-label">Policy Control Effectiveness</td>
      <td class="kpi-td-sub">Implemented policy controls rated effective (green design + op)</td>
      <td class="kpi-td-count kpi-not-recorded" colspan="2">No implemented policy controls yet</td>
    </tr>`);
  }
  polRows.push(row('GrpStd Localisation', 'Requirements a local policy maps to (via cited ref)',
    ks.grpStdLocalisation, prevKs.grpStdLocalisation, 'localised', 'total', false));
  if (ks.chainCompleteness) {
    const c = ks.chainCompleteness, p = prevKs.chainCompleteness;
    const cp = pct(c.complete, c.total), pp2 = p ? pct(p.complete, p.total) : null;
    const gaps = (c.details || [])
      .filter(d => !d.complete)
      .map(d => {
        const missing = ['Policy','Risk','Control','Assessed']
          .filter((_, i) => ![d.hasPolicy,d.hasRisk,d.hasControl,d.hasAssessment][i]);
        return `${shortName(d.capName)}: missing ${missing.join(', ')}`;
      }).join('\n');
    polRows.push(`<tr>
      <td class="kpi-td-label">Full Chain Complete</td>
      <td class="kpi-td-sub" title="${gaps}">Policy → Risk → Control → Assessment (hover for gaps)</td>
      <td class="kpi-td-count">${c.complete}/${c.total}${nArrow(c.complete, p?.complete, false)}</td>
      <td class="kpi-td-pct">${cp != null ? cp+'%' : '—'}${ppArrow(cp, pp2, false)}</td>
    </tr>`);
  }

  // ── Block 2: Cross Team Cooperation (manual KPIs) ───────────────
  const ctcRows = [];

  // Manual KPIs from config
  (CONFIG.kpis || []).forEach(kpi => {
    const cv = currA?.kpiValues?.[kpi.id];
    const pv = prevA?.kpiValues?.[kpi.id];
    const hasData = cv && (cv.d > 0);
    if (!hasData) {
      ctcRows.push(`<tr>
        <td class="kpi-td-label">${kpi.label}</td>
        <td class="kpi-td-sub">${kpi.description}</td>
        <td class="kpi-td-count kpi-not-recorded" colspan="2">Not recorded this period</td>
      </tr>`);
      return;
    }
    const cp = pct(cv.n, cv.d);
    const pp2 = (pv && pv.d > 0) ? pct(pv.n, pv.d) : null;
    ctcRows.push(`<tr>
      <td class="kpi-td-label">${kpi.label}</td>
      <td class="kpi-td-sub">${kpi.description}</td>
      <td class="kpi-td-count">${cv.n}/${cv.d}${nArrow(cv.n, pv?.n, false)}</td>
      <td class="kpi-td-pct">${cp != null ? cp+'%' : '—'}${ppArrow(cp, pp2, false)}</td>
    </tr>`);
  });

  const filteredCtc = ctcRows.filter(Boolean);
  return tableBlock('Cross Team Cooperation', filteredCtc);
}

// ── Risk themes (by control type) ────────────────────────────
const RISK_THEMES = [
  { key: 'locPol',      name: 'Local Policy',   dora: true,  rowBy: 'document', rowHeader: 'Local policy',   covPrefix: 'Policy Operationalisation Coverage',  desc: 'Every control evidencing a local policy — new or reused pre-DORA — the risks they touch and the control assurance behind them.', covDesc: "Operational compliance is measured by the percentage of each local policy's controls that are owned, implemented and assessed." },
  { key: 'grpStd',      name: 'Group Standard', dora: true,  rowBy: 'document', rowHeader: 'Group standard', covPrefix: 'Policy Operationalisation Coverage',  desc: 'Every control evidencing a group standard — new or reused pre-DORA — the risks they touch and the control assurance behind them.', covDesc: "Operational compliance is measured by the percentage of each group standard's controls that are owned, implemented and assessed." },
  { key: 'operational', name: 'Pre-DORA',       dora: false, rowBy: 'risk',     rowHeader: 'Risk',           covPrefix: 'Control Operationalisation Coverage', desc: 'Pre-DORA operational controls — narrow disruption-risk scope &amp; operational controls.', covDesc: "Operational compliance is measured by the percentage of each risk's controls that are owned, implemented and assessed." },
];

// Main (working) screen: only the Pre-DORA control-operationalisation card.
// The Local Policy / Group Standard operationalisation cards were removed.
function renderThemedRiskSection(assessment, prev) {
  return `<div class="theme-block">${renderRiskRegisterCard(assessment)}</div>`;
}

// Quarter-over-quarter arrow — green when the change is in the good direction.
function qoqArrow(curr, prev, lowerIsBetter) {
  if (prev == null || curr == null) return '';
  const d = Math.round((curr - prev) * 10) / 10;
  if (!d) return '';
  const good = lowerIsBetter ? d < 0 : d > 0;
  return ` <span class="qoq ${good ? 'qoq-good' : 'qoq-bad'}" title="was ${prev} last period">${d > 0 ? '▲' : '▼'}${Math.abs(d)}</span>`;
}

// Plain green/red trend arrow (no number) for dense tables.
// dir: 'upGood' (higher is better) | 'downGood' (lower is better) | 'neutral'.
// prevLabel (optional): word shown in the tooltip instead of the raw number
// (e.g. "Significant" for a residual band) — clearer for executives.
function qoqTrend(curr, prev, dir, prevLabel) {
  if (prev == null || curr == null) return '';
  const d = curr - prev;
  if (!d) return '';
  const up = d > 0;
  const cls = dir === 'neutral' ? 'qoq-neutral' : (dir === 'downGood' ? (up ? 'qoq-bad' : 'qoq-good') : (up ? 'qoq-good' : 'qoq-bad'));
  const was = prevLabel != null ? prevLabel : prev;
  return ` <span class="qoq ${cls}" title="was ${was} last period">${up ? '▲' : '▼'}</span>`;
}

// ── Risk Management — Portfolio Health Card ──────────────────
// theme (optional) = { key, name, dora }: scopes the card to one control type.
// prev (optional) = previous assessment, for quarter-over-quarter arrows.
// Radial gauge for the card's headline "% of controls implemented" — the
// single number an exec can point at as "our operational compliance here".
function rmGauge(pct) {
  const p = Math.max(0, Math.min(100, pct || 0));
  const r = 25, c = 2 * Math.PI * r, off = c * (1 - p / 100);
  return `<div class="rm-gauge">
    <svg width="62" height="62" viewBox="0 0 62 62" aria-hidden="true">
      <circle cx="31" cy="31" r="${r}" fill="none" stroke="var(--clr-fill-dark)" stroke-width="7"/>
      <circle cx="31" cy="31" r="${r}" fill="none" stroke="var(--theme-acc,var(--accent))" stroke-width="7"
        stroke-linecap="round" stroke-dasharray="${c.toFixed(1)}" stroke-dashoffset="${off.toFixed(1)}"
        transform="rotate(-90 31 31)"/>
      <text x="31" y="36" text-anchor="middle" font-size="15" font-weight="700" fill="var(--text)">${p}%</text>
    </svg>
    <span class="rm-gauge-cap">Implemented</span>
  </div>`;
}

// Control-assurance funnel for the exec theme cards: Owned → Implemented →
// Tested → Effective, each as a share of this theme's controls. Bars only ever
// shrink down the funnel, so the drop-off ("owned but not proven") is visible.
function rmFunnel(s, sp) {
  const stages = [
    ['Owned',       s.ctrlOwnedPct,     sp && sp.ctrlOwnedPct,     s.ctrlOwned,       'unassigned'],
    ['Implemented', s.implementedPct,   sp && sp.implementedPct,   s.ctrlImplemented, 'not in place'],
    ['Tested',      s.ctrlTestedPct,    sp && sp.ctrlTestedPct,    s.ctrlTested,      'untested'],
    ['Effective',   s.ctrlEffectivePct, sp && sp.ctrlEffectivePct, s.ctrlEffective,   'unproven'],
  ];
  const rows = stages.map(([label, p, prev, n, gap]) => {
    const comp = 100 - p;
    return `
      <div class="rmf-stage">
        <div class="rmf-row">
          <span class="rmf-lbl">${label}</span>
          <span class="rmf-bar"><i style="width:${Math.max(0, Math.min(100, p))}%"></i></span>
          <span class="rmf-val">${p}%${qoqArrow(p, prev, false)}</span>
        </div>
        <div class="rmf-gap">${n}/${s.ctrlCount}${comp ? ` · ${comp}% ${gap}` : ''}</div>
      </div>`;
  }).join('');
  return `<div class="rmf">
    <div class="rmf-title">Control assurance <span class="rmf-note">of ${s.ctrlCount} controls</span></div>
    ${rows}</div>`;
}

function renderRiskPortfolioCard(assessment, theme, prev, opts = {}) {
  const tk = theme ? theme.key : null;
  const s  = buildRiskPortfolioSummary(assessment.riskPolicyFacts || [], tk);
  const sp = prev ? buildRiskPortfolioSummary(prev.riskPolicyFacts || [], tk) : null;
  const title = theme ? `IT Risk &amp; Control Framework — ${theme.name}` : 'Risk Management — Portfolio Health';
  const desc  = theme ? theme.desc
    : 'Operational compliance — are we doing what our local policies, group standards and DORA say we should? The control evidence behind our risk ratings, from the RCSA.';

  if (!s) {
    return `
      <div class="card measure-card">
        <div class="measure-card-header">
          <span class="measure-icon">🛡️</span>
          <div><h3 class="measure-card-title">${title}</h3><p class="measure-card-desc">${desc}</p></div>
        </div>
        <p class="policy-no-data" style="margin:.5rem 0">No ${theme ? theme.name.toLowerCase() + ' controls' : 'risk data'} yet.</p>
      </div>`;
  }

  const tk2 = theme ? theme.key : '';
  const tile = (label, num, sub, cls, onclick) => `
    <div class="rm-tile${onclick ? ' rm-tile-clickable' : ''}"${onclick ? ` onclick="${onclick}" title="Click for the per-risk breakdown"` : ''}>
      <div class="rm-tile-lbl">${label}${onclick ? ' <span class="rm-tile-more">▸</span>' : ''}</div>
      <div class="rm-tile-num ${cls || ''}">${num}</div>
      <div class="rm-tile-sub">${sub}</div>
    </div>`;

  // Exec-report slim card: two risk tiles (Risks Assessed, Severe) plus a
  // control-assurance funnel (Owned → Implemented → Tested → Effective).
  // In-card callouts are dropped here — the exec report summarises them once
  // below all three cards.
  if (opts.exec && theme) {
    const raComp = 100 - s.assessedPct;
    const raSub  = raComp ? `${raComp}% spotted but not yet managed (${s.assessed}/${s.active})` : `all active risks rated (${s.assessed}/${s.active})`;
    const dynDesc = `${s.active} risk${s.active === 1 ? '' : 's'} — ${s.assessedPct}% assessed, ${s.severe} severe. ${s.ctrlCount} control${s.ctrlCount === 1 ? '' : 's'} — ${s.implementedPct}% implemented, ${s.ctrlEffectivePct}% effective.`;
    const slimTiles = [
      tile('Risks Assessed', s.assessedPct + '%' + qoqArrow(s.assessedPct, sp?.assessedPct, false), raSub, ''),
      tile('Severe',         s.severe + qoqArrow(s.severe, sp?.severe, true), `residual ≥ ${s.severeThreshold} (${s.severe}/${s.assessed})`, s.severe > 0 ? 'rm-num-warn' : ''),
    ].join('');
    return `
      <div class="card measure-card rm-card rm-theme-${theme.key}">
        <div class="measure-card-header">
          <span class="measure-icon">🛡️</span>
          <div style="flex:1">
            <h3 class="measure-card-title">${title}</h3>
            <p class="measure-card-desc">${dynDesc}</p>
          </div>
        </div>
        <div class="rm-tiles rm-tiles-slim">${slimTiles}</div>
        ${rmFunnel(s, sp)}
      </div>`;
  }

  // DORA themes swap Risk Reduction (not control-type-attributable) for
  // implemented rate; Pre-DORA keeps the reduction tile with its drill-down.
  const fifthTile = (theme && theme.dora)
    ? tile('Controls Implemented', s.implementedPct + '%' + qoqArrow(s.implementedPct, sp?.implementedPct, false), `of ${theme.name.toLowerCase()} controls implemented (${s.ctrlImplemented}/${s.ctrlCount})`, '')
    : tile('Risk Reduction', (s.reductionPct != null ? s.reductionPct + '%' : '—') + qoqArrow(s.reductionPct, sp?.reductionPct, false), `How far our controls cut risk, from inherent down to residual (${s.avgInherent} → ${s.avgResidual})`, 'rm-num-good', `showRiskReductionModal('${assessment.id}', '${tk2}')`);

  const tiles = [
    tile('Total Risks',      s.total, `${s.open} open · ${s.draft} draft · ${s.closed} closed`, ''),
    tile('Risks Assessed',   s.assessedPct + '%' + qoqArrow(s.assessedPct, sp?.assessedPct, false), `${s.assessed} of ${s.active} active risks rated`, ''),
    tile('Severe',           s.severe + qoqArrow(s.severe, sp?.severe, true), `residual ≥ ${s.severeThreshold} (${s.severe}/${s.assessed} assessed)`, s.severe > 0 ? 'rm-num-warn' : ''),
    tile('Control Coverage', (s.ctrlCoveragePct != null ? s.ctrlCoveragePct + '%' : '—') + qoqArrow(s.ctrlCoveragePct, sp?.ctrlCoveragePct, false), `How much of the control evidence behind our risk ratings has actually been checked (${s.ctrlAssessed}/${s.ctrlTotal})`, ''),
    fifthTile,
    tile('Under-assured',    s.underAssuredCount + qoqArrow(s.underAssuredCount, sp?.underAssuredCount, true), `Risk ratings we couldn't defend to an auditor yet — rated, but the controls weren't checked (${s.underAssuredCount}/${s.assessed})`, s.underAssuredCount > 0 ? 'rm-num-warn' : '', `showUnderAssuredModal('${assessment.id}', '${tk2}')`),
  ].join('');

  // Severity distribution bar — portfolio view only (dropped on theme cards).
  const sevDefs = [
    { k: 'extreme',     label: 'Extreme',     color: '#b34d4d' },
    { k: 'significant', label: 'Significant', color: '#bc7439' },
    { k: 'moderate',    label: 'Moderate',    color: '#d1c73b' },
    { k: 'low',         label: 'Low',         color: '#418f64' },
  ];
  const totalSev = sevDefs.reduce((n, d) => n + s.severity[d.k], 0);
  const segs = totalSev > 0
    ? sevDefs.filter(d => s.severity[d.k] > 0).map(d =>
        `<div class="rm-sev-seg" style="width:${100 * s.severity[d.k] / totalSev}%;background:${d.color}" title="${d.label}: ${s.severity[d.k]}"></div>`).join('')
    : '<div class="rm-sev-empty">No assessed risks yet</div>';
  const legend = sevDefs.map(d =>
    `<span class="rm-sev-leg"><span class="rm-sev-dot" style="background:${d.color}"></span>${d.label} ${s.severity[d.k]}</span>`).join('');
  const sevBlock = theme ? '' : `
      <div class="rm-sev">
        <div class="rm-sev-hdr">Residual severity of assessed risks</div>
        <div class="rm-sev-bar">${segs}</div>
        <div class="rm-sev-legend">${legend}</div>
      </div>`;

  const trunc = t => (t.length > 42 ? t.slice(0, 42) + '…' : t);
  const under = s.underAssuredCount ? `
    <div class="rm-underassured">
      <span class="rm-ua-flag">⚠ ${s.underAssuredCount} assessed ${s.underAssuredCount === 1 ? 'risk' : 'risks'} not backed by control evidence (&lt; ${s.underAssuredFloor}% of controls assessed):</span>
      <span class="rm-ua-list">${s.underAssured.map(trunc).join(' · ')}</span>
      <span class="rm-ua-more" onclick="showUnderAssuredModal('${assessment.id}', '${tk2}')">See all →</span>
    </div>` : '';

  const weak = s.weakMitigationCount ? `
    <div class="rm-underassured">
      <span class="rm-ua-flag">⚠ ${s.weakMitigationCount} ${s.weakMitigationCount === 1 ? 'risk' : 'risks'} where controls aren't earning their keep (&lt; ${s.weakThreshold}% reduction with implemented controls):</span>
      <span class="rm-ua-list">${s.weakMitigation.map(r => `${trunc(r.title)} (${r.reductionPct}%${r.effective ? ', ' + r.effective + ' eff' : ''})`).join(' · ')}</span>
      <span class="rm-ua-more" onclick="showRiskReductionModal('${assessment.id}', '${tk2}')">See all →</span>
    </div>` : '';

  return `
    <div class="card measure-card">
      <div class="measure-card-header">
        <span class="measure-icon">🛡️</span>
        <div>
          <h3 class="measure-card-title">${title}</h3>
          <p class="measure-card-desc">${desc}</p>
        </div>
      </div>
      <button class="btn-link ratings-link" onclick="showMetricsModal('riskPortfolio')">ℹ Metrics</button>
      <div class="rm-tiles">${tiles}</div>
      ${sevBlock}
      ${under}
      ${weak}
    </div>`;
}

// ── Policy Operationalisation Coverage Card ──────────────────
// Per-capability funnel: five independent coverage bars + a confidence chip
// that judges how well risk-assessment claims are backed by control evidence.
const OPCOV_THEME_NAME = { locPol: 'Local Policy', grpStd: 'Group Standard', operational: 'Pre-DORA' };
// Tag naming the other themed report(s) a row's risk also appears in, so a
// cross-theme overlap (e.g. a GrpStd risk keeping a pre-DORA control) reads as
// intentional rather than as duplication.
function opcovAlsoIn(keys) {
  if (!keys || !keys.length) return '';
  const order = { locPol: 0, grpStd: 1, operational: 2 };
  const names = keys.slice().sort((a, b) => (order[a] ?? 9) - (order[b] ?? 9))
    .map(k => OPCOV_THEME_NAME[k] || k);
  return `<span class="opcov-xtheme" title="This risk is also mitigated by ${names.join(' & ')} controls — shown in that report with those controls">↔ also in ${names.join(', ')}</span>`;
}

function renderOpCoverageCard(assessment, theme) {
  const rowBy = theme ? theme.rowBy : null;
  const named = !!rowBy && rowBy !== 'capability';
  const oc = buildOperationalisationCoverage(assessment.riskPolicyFacts || [], theme ? theme.key : null, rowBy, assessment.policyRows || []);
  const ocTitle = theme ? `${theme.covPrefix} — ${theme.name}` : 'Policy Operationalisation Coverage';
  if (!oc.rows.length) {
    return `
      <div class="card measure-card">
        <div class="measure-card-header">
          <span class="measure-icon">🎯</span>
          <div>
            <h3 class="measure-card-title">${ocTitle}</h3>
            <p class="measure-card-desc">${theme && theme.covDesc ? theme.covDesc : "Operational compliance is measured by the percentage of controls that are owned, implemented and assessed."}</p>
          </div>
        </div>
        <p class="policy-no-data" style="margin:.5rem 0">No ${theme ? theme.name.toLowerCase() + ' controls' : 'risk data imported'} yet.</p>
      </div>`;
  }

  const bar = o => {
    const p = o.d > 0 ? Math.round(100 * o.n / o.d) : 0;
    return `<div class="opcov-cell">
      <div class="opcov-bar"><div class="opcov-bar-fill" style="width:${p}%"></div></div>
      <span class="opcov-val"><b>${o.d > 0 ? p + '%' : '—'}</b><span class="opcov-frac">${o.n}/${o.d}</span></span>
    </div>`;
  };

  // Binary Yes/No — Yes only when every risk in the row qualifies.
  const yesNo = o => {
    if (o.d === 0) return `<span class="opcov-yn opcov-yn-na" title="no risks">—</span>`;
    const yes = o.n === o.d;
    return `<span class="opcov-yn ${yes ? 'opcov-yn-yes' : 'opcov-yn-no'}" title="${o.n}/${o.d}">${yes ? 'Yes' : 'No'}</span>`;
  };

  const chipMap = {
    none:     { cls: 'opcov-chip-none',     txt: '– None' },
    low:      { cls: 'opcov-chip-low',      txt: '⚠ Low' },
    building: { cls: 'opcov-chip-building', txt: '◐ Building' },
    ok:       { cls: 'opcov-chip-ok',       txt: '● OK' },
  };

  // Name cell: document rows list each risk beneath the document, with a
  // per-risk cross-theme tag; risk rows tag themselves; capability rows plain.
  const nameCell = r => {
    if (rowBy === 'document') {
      const risks = (r.risks || []).map(rk =>
        `<span class="opcov-risk">${rk.title}${opcovAlsoIn(rk.alsoIn)}</span>`).join('');
      return `<span class="opcov-doc">${r.capName}</span>${risks}`;
    }
    if (named) return `${r.capName}${opcovAlsoIn(r.alsoIn)}`;
    return shortName(r.capName);
  };

  const bodyRows = oc.rows.map(r => {
    const c = chipMap[r.chip] || chipMap.none;
    const title = r.index != null
      ? `Confidence ${r.index}% = control-assessed ÷ risk-assessed`
      : 'No approved risks assessed yet';
    return `<tr>
      <td class="opcov-cap" title="${r.capName}">${nameCell(r)}</td>
      <td>${yesNo(r.approved)}</td>
      <td>${yesNo(r.assessed)}</td>
      <td>${bar(r.owned)}</td>
      <td>${bar(r.implemented)}</td>
      <td>${bar(r.ctrlAssessed)}</td>
      <td class="opcov-chip-cell"><span class="opcov-chip ${c.cls}" title="${title}">${c.txt}</span></td>
    </tr>`;
  }).join('');

  const ru = oc.rollup;
  const rollup = [
    ru.low      ? `<span class="opcov-chip opcov-chip-low">${ru.low} Low</span>` : '',
    ru.building ? `<span class="opcov-chip opcov-chip-building">${ru.building} Building</span>` : '',
    ru.ok       ? `<span class="opcov-chip opcov-chip-ok">${ru.ok} OK</span>` : '',
    ru.none     ? `<span class="opcov-chip opcov-chip-none">${ru.none} None</span>` : '',
  ].filter(Boolean).join('');

  return `
    <div class="card measure-card">
      <div class="measure-card-header">
        <span class="measure-icon">🎯</span>
        <div style="flex:1">
          <h3 class="measure-card-title">${ocTitle}</h3>
          <p class="measure-card-desc">${theme && theme.covDesc ? theme.covDesc : "Operational compliance is measured by the percentage of controls that are owned, implemented and assessed."}</p>
        </div>
        <div class="opcov-rollup">${rollup}</div>
      </div>
      <div class="card-info-links">
        <button class="btn-link ratings-link ratings-link-inline" onclick="showMetricsModal('opCoverage')">ℹ Metrics</button>
        <button class="btn-link ratings-link ratings-link-inline" onclick="showConfidenceModal()">ℹ Confidence</button>
      </div>
      <div class="rcsa-table-wrap">
        <table class="opcov-table${named ? ' opcov-table-named' : ''}">
          <thead><tr>
            <th class="opcov-cap">${theme ? theme.rowHeader : ''}</th>
            <th>Risks Approved<span class="opcov-th-sub">Yes if all open</span></th>
            <th>Risks Assessed<span class="opcov-th-sub">Yes if all rated</span></th>
            <th>Ctrl Owned<span class="opcov-th-sub">owned / controls</span></th>
            <th>Ctrl Impl<span class="opcov-th-sub">impl / controls</span></th>
            <th>Ctrl Assessed<span class="opcov-th-sub">assessed / controls</span></th>
            <th class="opcov-chip-cell">Confidence</th>
          </tr></thead>
          <tbody>${bodyRows}</tbody>
        </table>
      </div>
      ${renderOpCoverageLegend()}
    </div>`;
}

// ── In-card legend (so it travels with the screenshot into slides) ──
function renderOpCoverageLegend() {
  const cfg   = (CONFIG && CONFIG.opCoverage) || {};
  const floor = cfg.ownershipFloorPct != null ? cfg.ownershipFloorPct : 20;
  const low   = cfg.confidenceLowPct  != null ? cfg.confidenceLowPct  : 40;
  const ok    = cfg.confidenceOkPct   != null ? cfg.confidenceOkPct   : 75;
  return `
    <div class="opcov-legend">
      <span class="opcov-legend-lead"><b>Confidence</b> = controls assessed ÷ risks assessed — how well risk conclusions are backed by control evidence:</span>
      <span class="opcov-legend-item"><span class="opcov-chip opcov-chip-ok">● OK</span> evidence keeps pace (≥ ${ok}%)</span>
      <span class="opcov-legend-item"><span class="opcov-chip opcov-chip-building">◐ Building</span> partial evidence (${low}–${ok - 1}%)</span>
      <span class="opcov-legend-item"><span class="opcov-chip opcov-chip-low">⚠ Low</span> risks ran ahead of controls (&lt; ${low}%, or &lt; ${floor}% of controls owned)</span>
      <span class="opcov-legend-item"><span class="opcov-chip opcov-chip-none">– None</span> no risks assessed yet</span>
    </div>`;
}
