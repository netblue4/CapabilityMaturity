// Hidden Prompt Console.
// All AI-prompt generators are reachable only from here (the ✨ buttons were
// removed from the cards), so nothing about prompts shows in the normal UI
// during a demo. The console is opened by clicking the unlabelled header
// hotspot 4 times in quick succession.

var _pcClicks = 0, _pcTimer = null;
function promptHotspot() {
  _pcClicks++;
  if (_pcTimer) clearTimeout(_pcTimer);
  _pcTimer = setTimeout(() => { _pcClicks = 0; }, 1200);
  if (_pcClicks >= 4) { _pcClicks = 0; if (_pcTimer) clearTimeout(_pcTimer); showPromptConsole(); }
}

function _pcEsc(s) { return (typeof escHtml === 'function') ? escHtml(s) : String(s == null ? '' : s); }
function _pcAssessments() {
  const list = (typeof db !== 'undefined' && db.assessments) ? db.assessments.slice() : [];
  return list.sort((a, b) => String(b.date || b.quarter || b.id).localeCompare(String(a.date || a.quarter || a.id)));
}
function _pcActive() { const s = document.getElementById('pc-assessment'); const list = _pcAssessments(); return (s && list.find(a => a.id === s.value)) || list[0] || null; }
function _pcLens() { const s = document.getElementById('pc-lens'); return (s && s.value) || 'dora'; }

// Set the shared context, then open a popup. DORA-authoring prompts always use
// the DORA lens; the risk prompts use the lens picked in the console.
function _pcLaunch(fn, forceDora) {
  const a = _pcActive();
  if (!a) { alert('No assessment yet — import one or load demo data first.'); return; }
  if (typeof setPromptContext === 'function') setPromptContext(a, forceDora ? 'dora' : _pcLens());
  if (typeof fn === 'function') fn();
}
// Risk prompts stay one-risk-at-a-time in a single popup (lens follows the
// console lens picker). Each Risk-design card deep-links straight to its prompt
// via setPromptKind; the risk itself is still picked inside the popup.
function pcRiskPrompt(kind) {
  _pcLaunch(() => {
    if (typeof window.openPromptsModal === 'function') window.openPromptsModal();
    if (kind && typeof setPromptKind === 'function') setPromptKind(kind);
  }, false);
}
function pcArticleObj() { _pcLaunch(window.openArticleObjModal, true); }
function pcObjMap() { _pcLaunch(window.openObjMapModal, true); }
function pcIntents() { _pcLaunch(window.openIntentsModal, true); }
function pcLinkControls() { _pcLaunch(window.openLinkCtrlModal, true); }
function pcOperationalise() { _pcLaunch(window.openCtrlDescModal, true); }
function pcCtrlDesign() { _pcLaunch(window.openCtrlDesignModal, true); }
function pcAttest() { _pcLaunch(window.openAttestModal, true); }
function pcCbi() { if (typeof showCbiView === 'function') showCbiView(); }

function showPromptConsole() {
  const list = _pcAssessments();
  const asel = document.getElementById('pc-assessment');
  if (asel) asel.innerHTML = list.length ? list.map(a => `<option value="${_pcEsc(a.id)}">${_pcEsc(a.name || a.quarter || a.id)}</option>`).join('') : '<option value="">(no assessments — import or load demo data)</option>';
  renderPromptIndex();
  if (typeof showView === 'function') showView('prompts');
}

function renderPromptIndex() {
  const host = document.getElementById('pc-index'); if (!host) return;
  const card = (title, desc, onclick, note, info) => `<div class="pc-item">
    <div class="pc-item-main"><div class="pc-item-title">${_pcEsc(title)}</div><div class="pc-item-desc">${_pcEsc(desc)}</div></div>
    ${info ? `<button class="btn pc-info" title="How to write a control" onclick="${info}">ℹ Guide</button>` : ''}
    <button class="btn btn-primary pc-open" onclick="${onclick}">Open</button>
    ${note ? `<div class="pc-item-note">${_pcEsc(note)}</div>` : ''}
  </div>`;
  host.innerHTML = `
    <div class="pc-group"><div class="pc-group-hd">1 · Onboard new Regulatory Requirement</div>
      ${card('Create Regulatory Objectives from a Requirement', 'Paste a new regulation (e.g. a DORA article / RTS) → a clean set of objectives, one obligation each. Refine them with the LLM.', 'pcArticleObj()')}
    </div>
    <div class="pc-group"><div class="pc-group-hd">2 · Policies &amp; Standards Design</div>
      ${card('Map Regulatory Objectives to Policy & Standard Statements', 'Paste the agreed objectives + tick documents → each objective mapped to your statements, in the Import DORA Mapping columns.', 'pcObjMap()')}
      ${card('Decompose Policy & Standard Statements into Intents', 'Author the shared intent unit once: tick statements → break each into its intents (one requirement each, every clause covered). Paste into Import Statement Intents so every control / attestation prompt reads the same intents.', 'pcIntents()')}
      ${card('Link Existing Controls to Policy & Standard Statements', 'Pick risks + policies / standards → map your existing controls to statements by intent.', 'pcLinkControls()')}
    </div>
    <div class="pc-group"><div class="pc-group-hd">3 · Control Design</div>
      ${card('Design Existing Controls to meet Policy & Standard Statement Intents', 'Expand a policy / standard, tick controls → reason through the rewrite, then build operational control(s) + control test(s) to the CSA standard.', 'pcOperationalise()', '', 'showControlGuideModal()')}
      ${card('Create New Controls to meet Policy & Standard Statement Intents', 'No existing control yet: tick one or more statements → propose a control set (grouping allowed), confirm, then build operational control(s) + control test(s) to the CSA standard.', 'pcCtrlDesign()', '', 'showControlGuideModal()')}
    </div>
    <div class="pc-group"><div class="pc-group-hd">4 · Risk Design — one risk at a time (pick the risk inside; follows the lens picker)</div>
      ${card('Validate the risk', 'Check the risk description is genuinely related to — and a threat to — the objectives it is mapped to; returns an improved description if not.', "pcRiskPrompt('validate')")}
      ${card('Control coverage', 'Look at the statements and the controls behind them → propose new draft controls where a statement is not yet met by a live control.', "pcRiskPrompt('coverage')")}
      ${card('Reduce number of controls', 'Find controls that pursue the same objective and merge / reword them into one, keeping full coverage.', "pcRiskPrompt('reduce')")}
      ${card('Risk rationale & tier', 'Produce the Inherent + Residual rationales and per-category tier selections. The risk’s data is appended automatically.', "pcRiskPrompt('rating')")}
    </div>
    <div class="pc-group"><div class="pc-group-hd">5 · Reporting</div>
      ${card('Policy and Standards Attestation', 'Pick one or more statements → break each into intents, match the implementing controls, and write the attestation (Met / Met by design / Partially / Not met, reflecting control effectiveness).', 'pcAttest()')}
      ${card('CBI evidence-pack generator', 'Map CBI Section-4 questions to your DORA objectives, then generate the Strengths / Weaknesses / maturity table for Excel.', 'pcCbi()', 'Has its own assessment picker.')}
    </div>`;
}

if (typeof window !== 'undefined') {
  window.promptHotspot = promptHotspot;
  window.showPromptConsole = showPromptConsole;
  window.renderPromptIndex = renderPromptIndex;
  window.pcRiskPrompt = pcRiskPrompt;
  window.pcArticleObj = pcArticleObj;
  window.pcObjMap = pcObjMap;
  window.pcIntents = pcIntents;
  window.pcLinkControls = pcLinkControls;
  window.pcOperationalise = pcOperationalise;
  window.pcCtrlDesign = pcCtrlDesign;
  window.pcAttest = pcAttest;
  window.pcCbi = pcCbi;
}
