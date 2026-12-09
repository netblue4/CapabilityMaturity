// ── Statement Intents Import ───────────────────────────────────────
// A statement intent is the shared decomposition unit used by the Operationalise,
// Design-controls and Attestation prompts: one coherent requirement of a policy /
// group-standard statement that one control can satisfy. Previously each prompt
// re-derived intents on the fly; now they are authored once (the "Decompose
// statements into intents" prompt), imported here, and stored on the assessment
// as statementIntents[] — the single source every prompt reads, exactly as DORA
// objectives are stored once in the mapping.
//
// Shape: one row per intent — { capId, statementRef, statementHeader, n, intent,
// source }. n is the 1-based ordinal within its statement. Join key to a
// statement is capId + '||' + ftNorm(statementRef), resolved from the DORA policy
// register on import.
(function () {
  let _iRows = [];    // raw parsed CSV rows (objects keyed by header)
  let _iEntries = []; // transformed intent entries

  function initStatementIntentsImport() {
    _iRows = []; _iEntries = [];
    const fi = document.getElementById('si-file-input'); if (fi) fi.value = '';
    const info = document.getElementById('si-upload-info'); if (info) info.textContent = '';
    showSiSection('si-upload');
    const nameEl = document.getElementById('si-assessment-name');
    if (nameEl) {
      const a = editingId ? db.assessments.find(x => x.id === editingId) : null;
      nameEl.textContent = a ? (a.label + ' · ' + formatDate(a.date)) : '(no assessment selected)';
    }
  }

  // Quote-aware CSV parse (commas + newlines inside quotes are data).
  function siParseCSV(text) {
    const s = String(text).replace(/\r\n?/g, '\n');
    const grid = []; let row = [], cur = '', inQ = false;
    for (let i = 0; i < s.length; i++) {
      const ch = s[i];
      if (inQ) { if (ch === '"') { if (s[i + 1] === '"') { cur += '"'; i++; } else inQ = false; } else cur += ch; }
      else if (ch === '"') inQ = true;
      else if (ch === ',') { row.push(cur); cur = ''; }
      else if (ch === '\n') { row.push(cur); grid.push(row); row = []; cur = ''; }
      else cur += ch;
    }
    if (cur !== '' || row.length) { row.push(cur); grid.push(row); }
    if (!grid.length) return { headers: [], rows: [] };
    const headers = grid[0].map(h => h.trim());
    const rows = [];
    for (let r = 1; r < grid.length; r++) {
      const vals = grid[r];
      if (vals.length === 1 && vals[0].trim() === '') continue;
      const obj = {}; headers.forEach((h, i) => { obj[h] = (vals[i] || '').trim(); });
      rows.push(obj);
    }
    return { headers, rows };
  }

  function _iGet(row, names) { for (const n of names) { if (row[n] != null && String(row[n]).trim()) return String(row[n]).trim(); } return ''; }

  // Resolve statement ref → { capId, header } from the DORA policy register.
  function siPolicyIndex(assessment) {
    const idx = {};
    ((assessment && assessment.policyRows) || []).forEach(pr => {
      const k = ftNorm(pr.statementRef); if (!k || (k in idx)) return;
      idx[k] = { capId: pr.capId, header: (pr.statementHeader || '').trim() };
    });
    return idx;
  }

  // One entry per intent, numbered within its statement, joined to the register.
  function buildIntentEntries(rows, assessment) {
    const idx = siPolicyIndex(assessment);
    const counters = {}; const out = [];
    (rows || []).forEach(r => {
      const ref = _iGet(r, ['Statement Ref', 'Statement Reference', 'Statement', 'Ref']);
      const intent = _iGet(r, ['Intent', 'Statement Intent', 'Intent text']);
      if (!ref || !intent) return;
      const k = ftNorm(ref);
      const m = idx[k];
      counters[k] = (counters[k] || 0) + 1;
      out.push({
        capId: m ? m.capId : '', statementRef: ref, statementHeader: m ? m.header : '',
        n: counters[k], intent: intent,
        source: _iGet(r, ['Source', 'Source clause', 'Source clause(s)', 'Clause']),
        matched: !!m,
      });
    });
    return out;
  }

  function handleStatementIntentsFile(input) {
    const file = input.files[0]; if (!file) return;
    const reader = new FileReader();
    reader.onload = function (e) {
      const { headers, rows } = siParseCSV(e.target.result);
      if (!rows.length) { alert('No data rows found in the CSV file.'); return; }
      const hasRef = headers.some(h => /^(statement ref|statement reference|statement|ref)$/i.test(h));
      const hasIntent = headers.some(h => /^(intent|statement intent|intent text)$/i.test(h));
      if (!hasRef || !hasIntent) {
        alert('This does not look like a Statement Intents file — expected a "Statement Ref" column and an "Intent" column.\nColumns found: ' + headers.join(', '));
        return;
      }
      const assessment = editingId ? db.assessments.find(a => a.id === editingId) : null;
      _iRows = rows;
      _iEntries = buildIntentEntries(rows, assessment);
      const info = document.getElementById('si-upload-info');
      const stmts = new Set(_iEntries.map(e => e.capId + '||' + ftNorm(e.statementRef))).size;
      const orphans = _iEntries.filter(e => !e.matched).length;
      if (info) info.textContent = `${file.name} — ${_iEntries.length} intents across ${stmts} statement${stmts === 1 ? '' : 's'}${orphans ? `, ${orphans} not matched to a statement` : ''}.`;
      renderSiReview();
      showSiSection('si-review');
    };
    reader.readAsText(file);
  }

  function renderSiReview() {
    const esc = s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    const assessment = editingId ? db.assessments.find(a => a.id === editingId) : null;
    // Group by statement, in file order.
    const byStmt = new Map();
    _iEntries.forEach(e => {
      const k = e.capId + '||' + ftNorm(e.statementRef);
      let g = byStmt.get(k);
      if (!g) { g = { ref: e.statementRef, header: e.statementHeader, matched: e.matched, intents: [] }; byStmt.set(k, g); }
      g.intents.push(e);
    });
    // Statements in the register that received NO intents (a decomposition gap).
    const pol = (assessment && assessment.policyRows) || [];
    const seen = new Set([...byStmt.keys()]);
    const missing = [];
    const seenRef = new Set();
    pol.forEach(pr => {
      const k = pr.capId + '||' + ftNorm(pr.statementRef);
      if (seen.has(k) || seenRef.has(k)) return; seenRef.add(k);
      missing.push({ ref: pr.statementRef, header: pr.statementHeader || '' });
    });

    const total = _iEntries.length, stmts = byStmt.size, orphans = _iEntries.filter(e => !e.matched).length;
    const countEl = document.getElementById('si-review-count');
    if (countEl) countEl.textContent = `${total} intents · ${stmts} statement${stmts === 1 ? '' : 's'}`
      + (orphans ? ` · ${orphans} intent${orphans === 1 ? '' : 's'} not matched to a statement` : '')
      + (missing.length ? ` · ${missing.length} statement${missing.length === 1 ? '' : 's'} with no intents yet` : ' · every statement has intents');

    const wrap = document.getElementById('si-review-wrap');
    if (!wrap) return;
    const body = [...byStmt.values()].map(g => `<tr class="${g.matched ? 'si-row-ok' : 'si-row-orphan'}">
        <td class="si-ref">${esc((g.ref || '') + (g.matched ? '' : ' ⚠'))}<br><span class="si-hdr">${esc(g.header || (g.matched ? '' : 'no matching statement'))}</span></td>
        <td><ol class="si-intent-list">${g.intents.map(it => `<li>${esc(it.intent)}${it.source ? `<span class="si-src"> — ${esc(it.source)}</span>` : ''}</li>`).join('')}</ol></td>
      </tr>`).join('');
    const missBlock = missing.length
      ? `<p class="si-miss">Statements with no intents yet (decompose these before relying on the prompts): ${missing.map(m => esc(m.ref)).join(', ')}</p>` : '';
    wrap.innerHTML = `<div class="rcsa-table-wrap"><table class="ev-soa-tbl si-tbl">
      <thead><tr><th>Statement</th><th>Intents</th></tr></thead>
      <tbody>${body}</tbody></table></div>${missBlock}`;
  }

  function saveStatementIntentsImport() {
    const assessment = editingId ? db.assessments.find(a => a.id === editingId) : null;
    if (!assessment) { alert('No assessment open — return to an assessment before saving.'); return; }
    assessment.statementIntents = _iEntries.map(e => ({
      capId: e.capId, statementRef: e.statementRef, statementHeader: e.statementHeader,
      n: e.n, intent: e.intent, source: e.source,
    }));
    assessment.statementIntentsMeta = {
      uploadDate: new Date().toISOString().slice(0, 10),
      total: _iEntries.length,
      statements: new Set(_iEntries.map(e => e.capId + '||' + ftNorm(e.statementRef))).size,
    };
    saveToLocalStorage();
    loadFromLocalStorage();
    openAssessmentForm(editingId);
  }

  function showSiSection(id) {
    ['si-upload', 'si-review'].forEach(s => { const el = document.getElementById(s); if (el) el.style.display = s === id ? 'block' : 'none'; });
  }

  // ── Download the recorded intents as CSV (round-trip: edit, re-upload to replace) ──
  function _siCsvCell(s) { s = String(s == null ? '' : s); return /[",\n\r]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; }
  function downloadStatementIntentsCsv() {
    const assessment = editingId ? db.assessments.find(a => a.id === editingId) : null;
    const rows = (_iEntries.length ? _iEntries : ((assessment && assessment.statementIntents) || []));
    if (!rows || !rows.length) { alert('No statement intents to download yet — generate them with the "Decompose statements into intents" prompt, then upload once.'); return; }
    const cols = ['Statement Ref', 'Intent', 'Source'];
    const lines = [cols.map(_siCsvCell).join(',')];
    rows.forEach(e => { lines.push([e.statementRef || '', e.intent || '', e.source || ''].map(_siCsvCell).join(',')); });
    const csv = '﻿' + lines.join('\r\n');
    const label = assessment ? (assessment.label || assessment.id) : 'export';
    const name = ('Statement-Intents-' + label + '.csv').replace(/[^\w.\-]+/g, '_');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = name;
    document.body.appendChild(a); a.click(); document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1500);
  }

  window.initStatementIntentsImport = initStatementIntentsImport;
  window.handleStatementIntentsFile = handleStatementIntentsFile;
  window.saveStatementIntentsImport = saveStatementIntentsImport;
  window.downloadStatementIntentsCsv = downloadStatementIntentsCsv;
  // Shared read helper for the prompts: stored intents for one statement, ordered.
  window.statementIntentsFor = function (assessment, capId, ref) {
    const list = (assessment && assessment.statementIntents) || [];
    const k = (capId == null ? '' : capId) + '||' + (typeof ftNorm === 'function' ? ftNorm(ref) : String(ref || '').toUpperCase());
    return list.filter(e => ((e.capId == null ? '' : e.capId) + '||' + (typeof ftNorm === 'function' ? ftNorm(e.statementRef) : String(e.statementRef || '').toUpperCase())) === k)
      .sort((a, b) => (a.n || 0) - (b.n || 0));
  };
})();
