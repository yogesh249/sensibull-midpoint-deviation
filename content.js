/* Sensibull Midpoint Deviation
 * Finds the SELL PE and SELL CE nearest to SPOT, takes their midpoint, and shows
 * (SPOT - midpoint) next to the summary row. Font size of the value grows with distance.
 *
 * Sensibull's styled-components class names (sc-xxxx, cBbeyY ...) are regenerated on
 * every build, so NOTHING below depends on them. Only stable hooks are used:
 *   #new-ticker-text .instrument-ltp   -> SPOT
 *   .instrument-label                  -> a position row's label (B/S, strike, CE/PE)
 *   .summary-item                      -> closed positions (ignored)
 *   .secondary-summary                 -> summary strip where the result is injected
 */
(() => {
  'use strict';

  // ---- Config: font-size slabs (px). First slab whose `max` > distance wins. ----
  const SLABS = [
    { max: 25, size: 14 },
    { max: 50, size: 16 },
    { max: 70, size: 18 },
    { max: 100, size: 20 },
    { max: Infinity, size: 24 },
  ];
  const ATTR = 'data-smd-root';

  const num = (s) => {
    const n = parseFloat(String(s).replace(/[^\d.\-]/g, ''));
    return Number.isFinite(n) ? n : null;
  };

  function getSpot() {
    const el =
      document.querySelector('#new-ticker-text .instrument-ltp') ||
      document.querySelector('#new-ticker-text [class*="instrument-ltp"]') ||
      document.querySelector('.instrument-ltp');
    return el ? num(el.textContent) : null;
  }

  // Parse one .instrument-label -> { side:'B'|'S', strike, type:'CE'|'PE' } or null
  function parseLabel(label) {
    const clone = label.cloneNode(true);
    clone.querySelectorAll('.atm-dist, [data-smd-root]').forEach((n) => n.remove());

    let side = null;
    for (const sp of clone.querySelectorAll('span')) {
      const t = sp.textContent.trim();
      if (t === 'B' || t === 'S') { side = t; break; }
    }
    if (!side) return null;

    let strike = null;
    for (const p of clone.querySelectorAll('p')) {
      const t = p.textContent.trim().replace(/,/g, '');
      if (/^\d+(\.\d+)?$/.test(t)) { strike = parseFloat(t); break; }
    }
    if (strike === null) return null;

    // join text nodes with spaces: textContent glues "24900" + "PE" and breaks \b
    const walker = document.createTreeWalker(clone, NodeFilter.SHOW_TEXT);
    const parts = [];
    while (walker.nextNode()) parts.push(walker.currentNode.nodeValue);
    const m = parts.join(' ').match(/(?:\b|\d)(CE|PE)\b/);
    return { side, strike, type: m ? m[1] : null };
  }

  function getSellLegs() {
    const legs = [];
    document.querySelectorAll('.instrument-label').forEach((label) => {
      if (label.closest('.summary-item')) return; // closed positions
      const r = parseLabel(label);
      if (r && r.side === 'S' && r.type) legs.push(r);
    });
    return legs;
  }

  function compute() {
    const spot = getSpot();
    if (spot === null) return { error: 'no spot' };
    const legs = getSellLegs();
    const nearest = (type) =>
      legs.filter((l) => l.type === type)
        .map((l) => l.strike)
        .sort((a, b) => Math.abs(a - spot) - Math.abs(b - spot))[0];
    const pe = nearest('PE');
    const ce = nearest('CE');
    if (pe === undefined || ce === undefined) return { error: 'need 1 sell PE and 1 sell CE', spot };
    const mid = (pe + ce) / 2;
    return { spot, pe, ce, mid, dev: spot - mid };
  }

  const sizeFor = (d) => SLABS.find((s) => d < s.max).size;
  const fmt = (n) => Math.round(n).toLocaleString('en-IN');
  const signed = (n) => (n > 0 ? '+' : n < 0 ? '−' : '') + fmt(Math.abs(n));

  // ---- Where to inject ----
  // We clone the 5th row of .secondary-summary's first block (e.g. "Add. ELM (expiry)")
  // so the new row inherits the exact same classes/layout. No custom widths are set.
  function findRow() {
    const sec = document.querySelector('.secondary-summary');
    const first = sec && sec.children[0];
    const fifth = first && first.children[4];
    return fifth && !fifth.hasAttribute(ATTR) ? fifth : null;
  }

  function buildRow(fifth, key) {
    const c = fifth.cloneNode(true);
    c.setAttribute(ATTR, key);
    c.removeAttribute('id');
    c.querySelectorAll('[id]').forEach((n) => n.removeAttribute('id'));
    c.querySelectorAll('svg, button, [role="tooltip"], img').forEach((n) => n.remove());
    const ps = c.querySelectorAll('p');
    if (ps.length >= 2) {
      c._label = ps[0];
      c._value = ps[ps.length - 1];
    } else {
      // unknown structure: plain two-column row
      c.innerHTML = '';
      c.style.cssText = 'display:flex;justify-content:space-between;align-items:center;';
      c._label = document.createElement('span');
      c._value = document.createElement('span');
      c.append(c._label, c._value);
    }
    // wipe any nested content, keep the element (and its classes) for styling
    c._label.textContent = 'Deviation from midpoint';
    c._value.textContent = '';
    return c;
  }

  function ensureRow(key, prev, fifth) {
    let r = document.querySelector(`[${ATTR}="${key}"]`);
    if (!r || !r._value) {
      if (r) r.remove();
      r = buildRow(fifth, key);
    }
    if (r.previousElementSibling !== prev || r.parentNode !== prev.parentNode) {
      prev.parentNode.insertBefore(r, prev.nextSibling);
    }
    return r;
  }

  function ensureFloat() {
    let f = document.querySelector(`[${ATTR}="float"]`);
    if (!f) {
      f = document.createElement('div');
      f.setAttribute(ATTR, 'float');
      f.style.cssText =
        'position:fixed;bottom:12px;right:12px;z-index:99999;background:#fff;color:#222;font-size:14px;' +
        'border:1px solid #ccc;border-radius:6px;padding:6px 10px;box-shadow:0 2px 8px rgba(0,0,0,.15);';
      document.body.appendChild(f);
    }
    return f;
  }

  function setRow(row, label, value, size, bold) {
    const sig = label + '|' + value + '|' + size;
    if (row.dataset.sig === sig) return;
    row._label.textContent = label;
    row._value.textContent = value;
    row._value.style.fontSize = size;
    row._value.style.fontWeight = bold ? '600' : '';
    row.dataset.sig = sig;
  }

  function render() {
    const r = compute();
    const fifth = findRow();
    const devTxt = r.error ? 'n/a' : signed(r.dev);
    const size = r.error ? '' : sizeFor(Math.abs(r.dev)) + 'px';
    const midLabel = r.error ? 'Midpoint' : `Mid of ${fmt(r.pe)} PE / ${fmt(r.ce)} CE`;
    const midTxt = r.error ? '—' : fmt(r.mid);

    if (!fifth) {
      document.querySelectorAll(`[${ATTR}="dev"],[${ATTR}="mid"]`).forEach((n) => n.remove());
      const f = ensureFloat();
      const t = r.error ? `Deviation from midpoint: n/a (${r.error})`
        : `Deviation from midpoint: ${devTxt}  |  Mid ${midTxt} (${fmt(r.pe)} PE / ${fmt(r.ce)} CE)`;
      if (f.textContent !== t) f.textContent = t;
      return;
    }
    const fl = document.querySelector(`[${ATTR}="float"]`);
    if (fl) fl.remove();

    const dev = ensureRow('dev', fifth, fifth);
    const mid = ensureRow('mid', dev, fifth);
    setRow(dev, 'Deviation from midpoint', devTxt, size, !r.error);
    setRow(mid, midLabel, midTxt, '', false);
  }

  // ---- Keep it alive across React re-renders ----
  let queued = false;
  const schedule = () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => { queued = false; try { render(); } catch (e) { console.debug('[SMD]', e); } });
  };

  new MutationObserver((muts) => {
    // ignore changes caused by our own element
    if (muts.every((m) => m.target.closest && m.target.closest(`[${ATTR}]`))) return;
    schedule();
  }).observe(document.body, { childList: true, subtree: true, characterData: true });

  setInterval(schedule, 1000); // safety net
  schedule();
})();