/* Strukturformeln für den Formeleditor.
   In einer Formel stehen Strukturformeln als
     \smiles{CC(=O)O}            Kurzschreibweise (SMILES), Anordnung berechnet SmilesDrawer
     \struktur{C@0,0/h3;O@1,0…}  gezeichnet (Zeichen-Editor), mit Lage jedes Atoms
   Beide zeichnet dieses Skript selbst als SVG: Valenzstriche, Skelettformel (C ohne Buchstaben),
   freie Elektronenpaare als Striche, Ladungen, Radikale, Keile. SmilesDrawer (MIT) lädt erst bei
   \smiles, der Zeichen-Editor (Kekule.js, MIT) erst beim Zeichnen. */
(function (global) {
  'use strict';

  const SELF_SRC = (typeof document !== 'undefined' && document.currentScript && document.currentScript.src) || '';
  const BASE = SELF_SRC ? SELF_SRC.replace(/[^/?#]*([?#].*)?$/, '') : '';
  const STRUCT_RE = /\\(smiles|struktur)\s*\{/;
  const has = (tex) => STRUCT_RE.test(String(tex || ''));
  const needsSmiles = (tex) => /\\smiles\s*\{/.test(String(tex || ''));
  const escXml = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const r2 = (v) => Math.round(v * 100) / 100;

  /* ---------- Skripte nachladen ---------- */
  const promises = {};
  function loadScript(url, isLoaded, key, onLoadEnough) {
    if (isLoaded()) return Promise.resolve();
    if (!promises[key]) {
      promises[key] = new Promise((resolve, reject) => {
        const sc = document.createElement('script');
        sc.src = url;
        // In Moodle (RequireJS) nicht als AMD-Modul anmelden
        const savedDefine = global.define;
        if (savedDefine && savedDefine.amd) global.define = undefined;
        const done = () => { if (savedDefine) global.define = savedDefine; };
        sc.onload = () => { done(); if (onLoadEnough || isLoaded()) resolve(); else reject(new Error(url)); };
        sc.onerror = () => { done(); reject(new Error(url)); };
        document.head.appendChild(sc);
      }).catch((e) => { promises[key] = null; throw e; });
    }
    return promises[key];
  }
  function loadStyle(url) {
    if (document.querySelector('link[data-struktur="' + url + '"]')) return Promise.resolve();
    return new Promise((resolve) => {
      const l = document.createElement('link');
      l.rel = 'stylesheet'; l.href = url; l.setAttribute('data-struktur', url);
      l.onload = l.onerror = () => resolve();
      document.head.appendChild(l);
    });
  }
  const smilesReady = () => !!(global.SmilesDrawer && global.SmilesDrawer.SvgDrawer);
  function loadSmiles() {
    return loadScript(global.FormelStrukturSmilesUrl || BASE + '../vendor/smiles-drawer/smiles-drawer.min.js', smilesReady, 'smiles');
  }
  /** lädt, was die Formel braucht (nur SmilesDrawer; \struktur zeichnet dieses Skript allein) */
  function load(tex) { return needsSmiles(tex) ? loadSmiles() : Promise.resolve(); }
  function ready(tex) { return !needsSmiles(tex) || smilesReady(); }

  /* ---------- Schreibweise von \struktur ----------
     Atome durch ; getrennt, dann | und die Bindungen.
     Atom:    Symbol@x,y  und Zusätze mit /: h2 (Wasserstoffe), q-1 (Ladung), p90,270 (freie
              Elektronenpaare, Winkel in Grad, 0 = rechts, 90 = oben), e45 (einzelnes Elektron), l (C beschriften)
     Bindung: 0-1 einfach, 0=1 doppelt, 0#1 dreifach, 0^1 Keil, 0~1 gestrichelter Keil (von der ersten Nummer aus)
     Einheit: eine Bindungslänge; y zeigt nach oben. */
  function parse(str) {
    const mol = { atoms: [], bonds: [] };
    const [aPart, bPart] = String(str || '').split('|');
    (aPart || '').split(';').forEach((tok) => {
      tok = tok.trim();
      if (!tok) return;
      const parts = tok.split('/');
      const m = parts[0].match(/^([A-Za-z0-9+\-()]*)@(-?[\d.]+),(-?[\d.]+)$/);
      if (!m) return;
      const a = { s: m[1] || 'C', x: +m[2], y: +m[3], h: 0, q: 0, p: [], e: [], l: false };
      parts.slice(1).forEach((t) => {
        const k = t[0], v = t.slice(1);
        if (k === 'h') a.h = parseInt(v, 10) || 0;
        else if (k === 'q') a.q = parseInt(v, 10) || 0;
        else if (k === 'p') a.p = v.split(',').map(Number).filter((n) => !isNaN(n));
        else if (k === 'e') a.e = v.split(',').map(Number).filter((n) => !isNaN(n));
        else if (k === 'l') a.l = true;
      });
      mol.atoms.push(a);
    });
    (bPart || '').split(';').forEach((tok) => {
      const m = tok.trim().match(/^(\d+)([-=#^~])(\d+)$/);
      if (!m) return;
      const a = +m[1], b = +m[3];
      if (a >= mol.atoms.length || b >= mol.atoms.length || a === b) return;
      const o = { '-': 1, '=': 2, '#': 3, '^': 1, '~': 1 }[m[2]];
      mol.bonds.push({ a, b, o, st: m[2] === '^' ? 'w' : m[2] === '~' ? 'h' : '' });
    });
    return mol;
  }
  function stringify(mol) {
    const atoms = mol.atoms.map((a) => {
      let t = (a.s || 'C') + '@' + r2(a.x) + ',' + r2(a.y);
      if (a.h) t += '/h' + a.h;
      if (a.q) t += '/q' + a.q;
      if (a.p && a.p.length) t += '/p' + a.p.map((v) => Math.round(v)).join(',');
      if (a.e && a.e.length) t += '/e' + a.e.map((v) => Math.round(v)).join(',');
      if (a.l) t += '/l';
      return t;
    });
    const bonds = mol.bonds.map((b) => b.a + (b.st === 'w' ? '^' : b.st === 'h' ? '~' : { 1: '-', 2: '=', 3: '#' }[b.o] || '-') + b.b);
    return atoms.join(';') + '|' + bonds.join(';');
  }
  /* auf Bindungslänge 1 bringen und um den Nullpunkt legen */
  function normalize(mol) {
    const L = mol.bonds.map((b) => Math.hypot(mol.atoms[b.a].x - mol.atoms[b.b].x, mol.atoms[b.a].y - mol.atoms[b.b].y)).filter((v) => v > 1e-6).sort((p, q) => p - q);
    const len = L.length ? L[Math.floor(L.length / 2)] : 1;
    const xs = mol.atoms.map((a) => a.x), ys = mol.atoms.map((a) => a.y);
    const cx = (Math.min(...xs) + Math.max(...xs)) / 2, cy = (Math.min(...ys) + Math.max(...ys)) / 2;
    mol.atoms.forEach((a) => { a.x = (a.x - cx) / len; a.y = (a.y - cy) / len; });
    return mol;
  }

  /* ---------- Zeichnen als SVG ---------- */
  const FONT = "KaTeX_Main,'Times New Roman',serif";
  /* Anzahl der Nicht-H-Atome im zusammenhängenden Teil jedes Atoms */
  function heavyPerPart(mol, nb) {
    const part = mol.atoms.map(() => -1), size = [];
    mol.atoms.forEach((_, i) => {
      if (part[i] >= 0) return;
      const id = size.length; let n = 0; const st = [i]; part[i] = id;
      while (st.length) { const k = st.pop(); if (mol.atoms[k].s !== 'H') n++; nb[k].forEach((j) => { if (part[j] < 0) { part[j] = id; st.push(j); } }); }
      size.push(n);
    });
    return part.map((p) => size[p]);
  }
  function labelled(mol, i, nb, heavy) {
    const a = mol.atoms[i];
    if (a.s !== 'C') return true;
    if (a.l || a.q || a.p.length || a.e.length || !nb[i].length) return true;
    if (nb[i].some((j) => mol.atoms[j].s === 'H')) return true; // Valenzstrichformel mit H: C ausschreiben
    return heavy[i] < 3;
  }
  function chargeText(q) {
    if (!q) return '';
    const n = Math.abs(q);
    return (n > 1 ? n : '') + (q > 0 ? '+' : '\u2212');
  }
  /* Beschriftung mit tiefgestellten Ziffern (CH3, NH2) */
  function textSpans(t) {
    return escXml(t).replace(/(\d+)/g, '<tspan dy="0.13" font-size="0.36">$1</tspan><tspan dy="-0.13"></tspan>');
  }
  function svg(mol, opt) {
    opt = opt || {};
    const A = mol.atoms;
    if (!A.length) return '<span class="fe-struct-empty">[leere Strukturformel]</span>';
    const nb = A.map(() => []);
    mol.bonds.forEach((b) => { nb[b.a].push(b.b); nb[b.b].push(b.a); });
    const heavy = heavyPerPart(mol, nb);
    const lab = A.map((_, i) => labelled(mol, i, nb, heavy));
    // Bildschirmkoordinaten: y nach unten
    const P = A.map((a) => ({ x: a.x, y: -a.y }));
    const out = [];
    const sw = 0.055;
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    const grow = (x, y, r) => { minX = Math.min(minX, x - r); maxX = Math.max(maxX, x + r); minY = Math.min(minY, y - r); maxY = Math.max(maxY, y + r); };
    const line = (x1, y1, x2, y2, w) => out.push('<line x1="' + x1.toFixed(3) + '" y1="' + y1.toFixed(3) + '" x2="' + x2.toFixed(3) + '" y2="' + y2.toFixed(3) + '"' + (w ? ' stroke-width="' + w + '"' : '') + '/>');
    const TRIM = 0.27;
    mol.bonds.forEach((b) => {
      let p = P[b.a], q = P[b.b];
      const dx = q.x - p.x, dy = q.y - p.y, len = Math.hypot(dx, dy) || 1;
      const ux = dx / len, uy = dy / len, nx = -uy, ny = ux;
      const t1 = lab[b.a] ? TRIM : 0, t2 = lab[b.b] ? TRIM : 0;
      const x1 = p.x + ux * t1, y1 = p.y + uy * t1, x2 = q.x - ux * t2, y2 = q.y - uy * t2;
      if (b.st === 'w') {
        const w = 0.09;
        out.push('<polygon class="f" points="' + [x1, y1, x2 + nx * w, y2 + ny * w, x2 - nx * w, y2 - ny * w].map((v) => v.toFixed(3)).join(' ') + '"/>');
        return;
      }
      if (b.st === 'h') {
        for (let k = 1; k <= 6; k++) {
          const f = k / 6, w = 0.09 * f;
          const cx = x1 + (x2 - x1) * f, cy = y1 + (y2 - y1) * f;
          line(cx + nx * w, cy + ny * w, cx - nx * w, cy - ny * w, 0.04);
        }
        return;
      }
      if (b.o === 2) {
        // Zweiter Strich zur Seite der übrigen Nachbarn (im Ring nach innen), sonst beide mittig
        let side = 0;
        nb[b.a].concat(nb[b.b]).forEach((j) => {
          if (j === b.a || j === b.b) return;
          side += (P[j].x - p.x) * nx + (P[j].y - p.y) * ny;
        });
        const terminal = nb[b.a].length === 1 || nb[b.b].length === 1;
        if (Math.abs(side) < 1e-3 || (terminal && (lab[b.a] || lab[b.b]))) {
          const o = 0.07;
          line(x1 + nx * o, y1 + ny * o, x2 + nx * o, y2 + ny * o);
          line(x1 - nx * o, y1 - ny * o, x2 - nx * o, y2 - ny * o);
        } else {
          const s = side > 0 ? 1 : -1, o = 0.16, sh = 0.13;
          line(x1, y1, x2, y2);
          const ax = x1 + ux * (lab[b.a] ? 0 : sh), ay = y1 + uy * (lab[b.a] ? 0 : sh);
          const bx = x2 - ux * (lab[b.b] ? 0 : sh), by = y2 - uy * (lab[b.b] ? 0 : sh);
          line(ax + nx * o * s, ay + ny * o * s, bx + nx * o * s, by + ny * o * s);
        }
        return;
      }
      if (b.o === 3) {
        const o = 0.11;
        line(x1, y1, x2, y2);
        line(x1 + nx * o, y1 + ny * o, x2 + nx * o, y2 + ny * o);
        line(x1 - nx * o, y1 - ny * o, x2 - nx * o, y2 - ny * o);
        return;
      }
      line(x1, y1, x2, y2);
    });
    A.forEach((a, i) => {
      const p = P[i];
      grow(p.x, p.y, 0.2);
      // Richtung, in der keine Bindungen liegen (für H, Elektronen ohne Winkel)
      let sx = 0, sy = 0;
      nb[i].forEach((j) => { sx += P[j].x - p.x; sy += P[j].y - p.y; });
      if (lab[i]) {
        out.push('<text x="' + p.x.toFixed(3) + '" y="' + (p.y + 0.15).toFixed(3) + '" text-anchor="middle">' + textSpans(a.s) + '</text>');
        const w = 0.28 * a.s.replace(/\d/g, '').length;
        grow(p.x, p.y, Math.max(0.3, w / 2 + 0.05));
        if (a.h > 0) {
          const left = sx > 0.3 && Math.abs(sx) > Math.abs(sy);
          const ht = 'H' + (a.h > 1 ? '<tspan dy="0.13" font-size="0.36">' + a.h + '</tspan>' : '');
          const hx = left ? p.x - w / 2 - 0.02 : p.x + w / 2 + 0.02;
          out.push('<text x="' + hx.toFixed(3) + '" y="' + (p.y + 0.15).toFixed(3) + '" text-anchor="' + (left ? 'end' : 'start') + '">' + ht + '</text>');
          grow(left ? hx - 0.5 : hx + 0.5, p.y, 0.3);
        }
      }
      if (a.q) {
        const cx = p.x + (lab[i] ? 0.3 : 0.16), cy = p.y - (lab[i] ? 0.26 : 0.18);
        out.push('<text class="q" x="' + cx.toFixed(3) + '" y="' + cy.toFixed(3) + '">' + chargeText(a.q) + '</text>');
        grow(cx + 0.25, cy - 0.1, 0.2);
      }
      const rad = (deg) => ({ x: Math.cos(deg * Math.PI / 180), y: -Math.sin(deg * Math.PI / 180) });
      // freie Elektronenpaare als Striche (wie in der Schule üblich)
      a.p.forEach((deg) => {
        const d = rad(deg), r = lab[i] ? 0.33 : 0.18, hl = 0.15;
        const cx = p.x + d.x * r, cy = p.y + d.y * r;
        line(cx - d.y * hl, cy + d.x * hl, cx + d.y * hl, cy - d.x * hl, 0.05);
        grow(cx, cy, 0.18);
      });
      a.e.forEach((deg) => {
        const d = rad(deg), r = lab[i] ? 0.33 : 0.18;
        const cx = p.x + d.x * r, cy = p.y + d.y * r;
        out.push('<circle class="f" cx="' + cx.toFixed(3) + '" cy="' + cy.toFixed(3) + '" r="0.05"/>');
        grow(cx, cy, 0.1);
      });
    });
    const pad = 0.12;
    minX -= pad; minY -= pad; maxX += pad; maxY += pad;
    const W = maxX - minX, H = maxY - minY;
    const em = opt.em || 1.35; // Bindungslänge in em
    return '<svg class="fe-struct" xmlns="http://www.w3.org/2000/svg" viewBox="' + [minX, minY, W, H].map((v) => v.toFixed(3)).join(' ') +
      '" width="' + (W * em).toFixed(2) + 'em" height="' + (H * em).toFixed(2) + 'em" style="vertical-align:middle;overflow:visible" role="img" aria-label="' + escXml(opt.label || 'Strukturformel') + '">' +
      '<g fill="none" stroke="currentColor" stroke-width="' + sw + '" stroke-linecap="round" stroke-linejoin="round">' +
      '<style>text{fill:currentColor;stroke:none;font-family:' + FONT + ';font-size:0.46px}text.q{font-size:0.32px}.f{fill:currentColor;stroke:none}</style>' +
      out.join('') + '</g></svg>';
  }

  /* ---------- SMILES -> Moleküldaten (über SmilesDrawer) ---------- */
  const VAL = { C: 4, N: 3, O: 2, S: 2, P: 3, B: 3, F: 1, Cl: 1, Br: 1, I: 1, H: 1, Si: 4, Se: 2 };
  function hydrogens(sym, q, order) {
    let v = VAL[sym];
    if (v == null) return 0;
    if (q) {
      if (sym === 'C' || sym === 'Si') v = 3;
      else if (sym === 'B') v = q < 0 ? 4 : 2;
      else v = v + q; // N+ 4, O+ 3, O- 1, N- 2
    }
    if (sym === 'S' && order > 2) v = order <= 4 ? 4 : 6;
    if (sym === 'P' && order > 3) v = 5;
    return Math.max(0, v - order);
  }
  /* Aromatische Ringe als abwechselnde Doppelbindungen schreiben (Kekulé) */
  function kekulize(n, arBonds, needs) {
    const match = new Array(n).fill(-1);
    const adj = Array.from({ length: n }, () => []);
    arBonds.forEach((b, k) => { adj[b.a].push([b.b, k]); adj[b.b].push([b.a, k]); });
    const todo = [];
    for (let i = 0; i < n; i++) if (needs[i]) todo.push(i);
    const chosen = new Set();
    let steps = 0;
    // so viele Atome wie möglich mit Doppelbindung versorgen: erst ohne Lücke versuchen, dann mit 1, 2, …
    function solve(idx, skips) {
      if (++steps > 50000) return false;
      while (idx < todo.length && match[todo[idx]] >= 0) idx++;
      if (idx >= todo.length) return true;
      const i = todo[idx];
      for (const [j, k] of adj[i]) {
        if (!needs[j] || match[j] >= 0) continue;
        match[i] = j; match[j] = i; chosen.add(k);
        if (solve(idx + 1, skips)) return true;
        match[i] = -1; match[j] = -1; chosen.delete(k);
      }
      return skips > 0 && solve(idx + 1, skips - 1);
    }
    for (let sk = 0; sk <= todo.length; sk++) { steps = 0; if (solve(0, sk)) break; }
    return chosen;
  }
  const smilesCache = new Map();
  function fromSmiles(smiles) {
    smiles = String(smiles || '').trim();
    if (smilesCache.has(smiles)) return smilesCache.get(smiles);
    if (!smilesReady()) throw new Error('SmilesDrawer fehlt');
    const SD = global.SmilesDrawer;
    let tree = null, err = null;
    SD.parse(smiles, (t) => { tree = t; }, (e) => { err = e; });
    if (!tree) throw new Error((err && err.message) || 'SMILES nicht lesbar');
    const drawer = new SD.SvgDrawer({ bondLength: 1, explicitHydrogens: false, compactDrawing: false });
    const pre = drawer.preprocessor;
    pre.initDraw(tree, 'light', false, []);
    pre.processGraph();
    const V = pre.graph.vertices, E = pre.graph.edges;
    const idx = new Map();
    const mol = { atoms: [], bonds: [] };
    V.forEach((v) => {
      if (!v.value.isDrawn) return;
      idx.set(v.id, mol.atoms.length);
      const at = v.value, br = at.bracket;
      let s = at.element;
      if (s.length && s === s.toLowerCase()) s = s[0].toUpperCase() + s.slice(1);
      mol.atoms.push({ s, x: v.position.x, y: -v.position.y, h: 0, q: br ? (br.charge || 0) : 0, p: [], e: [], l: false,
        _br: br ? (br.hcount || 0) : null, _ar: at.isPartOfAromaticRing });
    });
    const ar = [];
    E.forEach((e) => {
      if (!idx.has(e.sourceId) || !idx.has(e.targetId)) return;
      const b = { a: idx.get(e.sourceId), b: idx.get(e.targetId), o: { '-': 1, '=': 2, '#': 3, '$': 3 }[e.bondType] || 1, st: '' };
      if (e.wedge === 'up') b.st = 'w'; else if (e.wedge === 'down') b.st = 'h';
      if (e.isPartOfAromaticRing && b.o === 1) { b._ar = true; ar.push(b); }
      mol.bonds.push(b);
    });
    if (ar.length) {
      const order = mol.atoms.map(() => 0);
      mol.bonds.forEach((b) => { if (!b._ar) { order[b.a] += b.o; order[b.b] += b.o; } });
      const arDeg = mol.atoms.map(() => 0);
      ar.forEach((b) => { arDeg[b.a]++; arDeg[b.b]++; });
      // ein Atom braucht eine Doppelbindung, wenn nach allen Einfachbindungen noch eine Wertigkeit frei ist
      const needs = mol.atoms.map((a, i) => a._ar && a._br == null && hydrogens(a.s, a.q, order[i] + arDeg[i]) > 0
        || (a._ar && a._br != null && hydrogens(a.s, a.q, order[i] + arDeg[i]) - a._br > 0));
      const chosen = kekulize(mol.atoms.length, ar, needs);
      ar.forEach((b, k) => { if (chosen.has(k)) b.o = 2; });
    }
    const order = mol.atoms.map(() => 0);
    mol.bonds.forEach((b) => { order[b.a] += b.o; order[b.b] += b.o; delete b._ar; });
    mol.atoms.forEach((a, i) => {
      a.h = a._br != null ? a._br : hydrogens(a.s, a.q, order[i]);
      delete a._br; delete a._ar;
    });
    normalize(mol);
    smilesCache.set(smiles, mol);
    return mol;
  }

  /* ---------- Formel zerlegen und zeichnen ---------- */
  /* Teilt die Formel in Mathe-Stücke und Strukturformeln (nur auf oberster Ebene) */
  function split(tex) {
    const src = String(tex || '');
    const out = [];
    let last = 0, depth = 0;
    for (let i = 0; i < src.length; i++) {
      const c = src[i];
      if (c === '\\') {
        const m = src.slice(i).match(/^\\(smiles|struktur)\s*\{/);
        if (m) {
          let d = 1, j = i + m[0].length;
          for (; j < src.length && d > 0; j++) { if (src[j] === '{') d++; else if (src[j] === '}') d--; }
          const body = src.slice(i + m[0].length, d === 0 ? j - 1 : src.length);
          if (depth === 0) {
            if (i > last) out.push({ t: 'math', s: src.slice(last, i) });
            out.push({ t: m[1], s: body, start: i, end: j });
          } else {
            // verschachtelt (z. B. in \frac): als Text stehen lassen
            out.push({ t: 'math', s: src.slice(last, i) + '\\text{[Strukturformel]}' });
          }
          last = j; i = j - 1;
          continue;
        }
        i++;
        continue;
      }
      if (c === '{') depth++;
      else if (c === '}') depth = Math.max(0, depth - 1);
    }
    if (last < src.length) out.push({ t: 'math', s: src.slice(last) });
    return out;
  }
  function structHtml(part, opt) {
    try {
      const mol = part.t === 'smiles' ? (smilesReady() ? fromSmiles(part.s) : null) : parse(part.s);
      if (!mol) return '<span class="fe-struct-wait">' + escXml(part.s) + '</span>';
      return svg(mol, { em: opt && opt.em, label: part.t === 'smiles' ? 'Strukturformel ' + part.s : 'Strukturformel' });
    } catch (e) {
      return '<span class="fe-struct-err" title="' + escXml(e.message || '') + '" style="color:#c0392b">[' + escXml(part.s) + ']</span>';
    }
  }
  /** Formel mit Strukturformeln als HTML; mathFn zeichnet die Mathe-Stücke (z. B. mit KaTeX) */
  function render(tex, mathFn, opt) {
    return split(tex).map((p) => {
      if (p.t === 'math') return p.s.trim() ? mathFn(p.s) : (p.s ? ' ' : '');
      return structHtml(p, opt);
    }).join('');
  }

  /* ---------- Zeichen-Editor (Kekule.js) ---------- */
  const kekuleReady = () => !!(global.Kekule && global.Kekule.LOADED && global.Kekule.Editor && global.Kekule.Editor.Composer);
  function loadKekule() {
    const base = global.FormelStrukturKekuleBase || BASE + '../vendor/kekule/';
    return loadStyle(base + 'themes/default/kekule.css').then(() => loadScript(base + 'kekule.js?modules=chemWidget&min=true', kekuleReady, 'kekule', true))
      .then(() => new Promise((resolve, reject) => {
        // Kekule lädt seine Teile selbst nach
        let n = 0;
        (function wait() { if (kekuleReady()) resolve(); else if (++n > 400) reject(new Error('kekule')); else setTimeout(wait, 50); })();
      }));
  }
  const K_LEN = 0.8; // Bindungslänge im Zeichen-Editor
  function toKekule(mol) {
    const K = global.Kekule;
    const m = new K.Molecule();
    const atoms = mol.atoms.map((a) => {
      const at = /^[A-Z][a-z]?$/.test(a.s) ? new K.Atom() : new K.Pseudoatom();
      if (at instanceof K.Atom) at.setSymbol(a.s); else at.setText(a.s);
      at.setCoord2D({ x: a.x * K_LEN, y: a.y * K_LEN });
      if (a.q) at.setCharge(a.q);
      const addMarker = (deg, count) => {
        const mk = new K.ChemMarker.UnbondedElectronSet();
        mk.setElectronCount(count);
        mk.setCoord2D({ x: Math.cos(deg * Math.PI / 180) * 0.3, y: Math.sin(deg * Math.PI / 180) * 0.3 });
        at.appendMarker(mk);
      };
      a.p.forEach((d) => addMarker(d, 2));
      a.e.forEach((d) => addMarker(d, 1));
      m.appendNode(at);
      return at;
    });
    mol.bonds.forEach((b) => {
      const bd = new K.Bond();
      bd.setConnectedObjs([atoms[b.a], atoms[b.b]]);
      bd.setBondOrder(b.o);
      if (b.st === 'w') bd.setStereo(K.BondStereo.UP);
      else if (b.st === 'h') bd.setStereo(K.BondStereo.DOWN);
      m.appendConnector(bd);
    });
    return m;
  }
  function fromKekule(objs) {
    const K = global.Kekule;
    const mol = { atoms: [], bonds: [] };
    const map = new Map();
    const mols = [];
    (objs || []).forEach((o) => {
      if (o instanceof K.StructureFragment) mols.push(o);
      else if (o && o.getChildren) { const ch = o.getChildren(); (ch || []).forEach((c) => { if (c instanceof K.StructureFragment) mols.push(c); }); }
    });
    mols.forEach((m) => {
      const flat = m;
      const nodes = [], conns = [];
      for (let i = 0; i < flat.getNodeCount(); i++) nodes.push(flat.getNodeAt(i));
      for (let i = 0; i < flat.getConnectorCount(); i++) conns.push(flat.getConnectorAt(i));
      nodes.forEach((n) => {
        const c = n.getAbsCoord2D ? n.getAbsCoord2D() : n.getCoord2D();
        let s = 'C';
        if (n instanceof K.Atom) s = n.getSymbol() || 'C';
        else if (n.getText) s = (n.getText() || '').replace(/[^A-Za-z0-9+\-()]/g, '') || 'R';
        else if (n.getAbbr) s = n.getAbbr() || 'R';
        const a = { s, x: c.x, y: c.y, h: 0, q: Math.round(n.getCharge ? n.getCharge() || 0 : 0), p: [], e: [], l: false };
        if (n instanceof K.Atom && n.getImplicitHydrogenCount) { try { a.h = n.getImplicitHydrogenCount() || 0; } catch (_) { a.h = 0; } }
        const markers = n.getMarkersOfType ? n.getMarkersOfType(K.ChemMarker.UnbondedElectronSet) || [] : [];
        markers.forEach((mk) => {
          const mc = mk.getCoord2D ? mk.getCoord2D() : null;
          const deg = mc && (mc.x || mc.y) ? Math.atan2(mc.y, mc.x) * 180 / Math.PI : 90;
          const cnt = mk.getElectronCount ? mk.getElectronCount() : 2;
          (cnt >= 2 ? a.p : a.e).push((deg + 360) % 360);
        });
        // Radikal ohne gezeichnetes Elektron: Punkt oben rechts
        if (n.getRadical && n.getRadical() && !a.e.length) a.e.push(45);
        map.set(n, mol.atoms.length);
        mol.atoms.push(a);
      });
      conns.forEach((cn) => {
        const objsC = cn.getConnectedObjs ? cn.getConnectedObjs() : [];
        if (objsC.length !== 2 || !map.has(objsC[0]) || !map.has(objsC[1])) return;
        const b = { a: map.get(objsC[0]), b: map.get(objsC[1]), o: Math.min(3, Math.max(1, Math.round(cn.getBondOrder ? cn.getBondOrder() || 1 : 1))), st: '' };
        if (cn.getBondOrder && cn.getBondOrder() === 10) b.o = 1; // aromatisch ohne Kekulé-Form
        const st = cn.getStereo ? cn.getStereo() : 0;
        if (st === K.BondStereo.UP) b.st = 'w';
        else if (st === K.BondStereo.DOWN) b.st = 'h';
        mol.bonds.push(b);
      });
    });
    return mol.atoms.length ? normalize(mol) : mol;
  }

  /** Öffnet den Zeichen-Editor in host; onDone(\struktur-Text) oder onCancel() */
  function openDrawer(host, initial, onDone, onCancel) {
    const wrap = document.createElement('div');
    wrap.className = 'fe-draw';
    wrap.innerHTML = '<div class="fe-draw-head"><span class="fe-draw-title">Strukturformel zeichnen</span>' +
      '<span class="fe-draw-hint">Links: Bindungen, Atome, Ringe, Ladungen und Elektronenpaare (+/−). Klick auf ein Atom oder eine Bindung ändert es.</span></div>' +
      '<div class="fe-draw-host"><p class="fe-draw-wait">Zeichen-Editor wird geladen …</p></div>' +
      '<div class="fe-draw-bar"><button type="button" class="fe-btn-sm fe-draw-cancel">Abbrechen</button><button type="button" class="fe-btn-sm primary fe-draw-ok" disabled>Übernehmen</button></div>';
    host.appendChild(wrap);
    const box = wrap.querySelector('.fe-draw-host');
    const ok = wrap.querySelector('.fe-draw-ok');
    let composer = null;
    const close = () => { try { if (composer && composer.finalize) composer.finalize(); } catch (_) { /* egal */ } wrap.remove(); };
    wrap.querySelector('.fe-draw-cancel').addEventListener('click', () => { close(); if (onCancel) onCancel(); });
    ok.addEventListener('click', () => {
      let mol = null;
      try {
        const K = global.Kekule;
        const doc = composer.getChemObj();
        mol = fromKekule(doc ? [doc] : composer.exportObjs(K.Molecule));
      } catch (e) { mol = null; }
      close();
      if (mol && mol.atoms.length) onDone('\\struktur{' + stringify(mol) + '}');
      else if (onCancel) onCancel();
    });
    const start = initial ? (initial.t === 'smiles' ? loadSmiles().then(() => fromSmiles(initial.s)) : Promise.resolve(parse(initial.s))) : Promise.resolve(null);
    Promise.all([loadKekule(), start]).then(([, mol]) => {
      box.textContent = '';
      const K = global.Kekule;
      composer = new K.Editor.Composer(box);
      composer.setDimension('100%', '100%');
      if (composer.setCommonToolButtons) composer.setCommonToolButtons(['undo', 'redo', 'copy', 'cut', 'paste', 'zoomIn', 'zoomOut', 'reset']);
      if (mol && mol.atoms.length) { try { composer.setChemObj(toKekule(mol)); } catch (_) { /* leer beginnen */ } }
      // größer als Kekules Vorgabe, damit Atome und Elektronenpaare gut zu treffen sind
      try { const ed = composer.getEditor(); if (ed && ed.setZoom) ed.setZoom(1.8); } catch (_) { /* egal */ }
      ok.disabled = false;
    }).catch((e) => {
      if (global.console) console.warn('Zeichen-Editor:', e); // eslint-disable-line no-console
      box.innerHTML = '<p class="fe-draw-wait">Der Zeichen-Editor konnte nicht geladen werden.</p>';
    });
    return { close };
  }

  global.FormelStruktur = { has, needsSmiles, load, ready, render, split, parse, stringify, svg, fromSmiles, openDrawer, loadKekule, loadSmiles, version: '1.0' };
})(typeof window !== 'undefined' ? window : globalThis);
