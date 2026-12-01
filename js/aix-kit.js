/* AA AI EXAM — kit: card builders, SVG drawing and the solvers behind every generated problem.
   Every generator computes its own answer with the real algorithm (minimax, alpha-beta, A*, AC-3, truth tables,
   enumeration, forward-backward, grid-world transitions), so new numbers never need a hand-written key. */
(function () {
  const E = GR.esc;
  const K = (GR.aix = {});
  const r = (x, d = 3) => { const m = 10 ** d; return Math.round(x * m) / m; };
  const f2 = (x) => r(x, 2).toFixed(2), f3 = (x) => r(x, 3).toFixed(3);
  K.r = r; K.f2 = f2; K.f3 = f3;

  /* ---------- card builders ---------- */
  K.T = (title, text) => ({ k: "learn", title, text });
  K.Q = (prompt, opts, why, stim) => ({ k: "mcq", prompt, opts, why, stim });
  K.TF = (prompt, truth, jo, why, stim) => ({ k: "tfj", prompt, truth, jo, why, stim });
  K.N = (prompt, answer, tol, why, stim, unit) => ({ k: "num", prompt, answer, tol, why, stim, unit });
  K.NS = (prompt, fields, why, stim) => ({ k: "nums", prompt, fields, why, stim });
  K.TAP = (prompt, svg, answer, why, o) => Object.assign({ k: "tap", prompt, svg, answer: answer.map(String), why }, o || {});
  K.PICK = (prompt, opts, why, stim) => ({ k: "mcq", grid: true, prompt, opts, why, stim });
  K.M = (prompt, pairs, why) => ({ k: "match", prompt, pairs, why });
  K.BN = (prompt, bins, items, why) => ({ k: "bins", prompt, bins, items, why });
  K.O = (prompt, lines, why, extra) => ({ k: "ord", prompt, lines, why, extra });
  K.RK = (prompt, items, why) => ({ k: "rank", prompt, items, why });
  K.fig = (s) => `<div class="ex-fig">${s}</div>`;
  K.f = (s) => `<div class="ex-f">${s}</div>`;
  K.note = (s) => `<div class="ex-note">${s}</div>`;
  /* real math: D`…` is a display equation, I`…` inline. Both are tagged templates over String.raw,
     so LaTeX backslashes are written once. Use \lt / \gt instead of < >, since the text goes through innerHTML.
     KaTeX (loaded from the CDN in the HTML) typesets them; GR.typeset is called by the session runner and the hub. */
  K.D = (s, ...v) => `<div class="ex-m">\\[${String.raw(s, ...v)}\\]</div>`;
  K.I = (s, ...v) => `\\(${String.raw(s, ...v)}\\)`;
  GR.typeset = (el) => { if (!el || !window.renderMathInElement) return; try { window.renderMathInElement(el, { delimiters: [{ left: "\\[", right: "\\]", display: true }, { left: "\\(", right: "\\)", display: false }], throwOnError: false }); } catch (e) { console.error(e); } };
  K.table = (head, rows) => `<table class="ex-t"><tr>${head.map((h) => `<th>${h}</th>`).join("")}</tr>${rows.map((rw) => `<tr>${rw.map((c, i) => (i === 0 ? `<th>${c}</th>` : `<td>${c}</td>`)).join("")}</tr>`).join("")}</table>`;
  /* a few wrong numbers near the right one, for multiple choice */
  K.near = (rng, v, d = 3, n = 3) => { const out = new Set([r(v, d)]), tries = [v * 1.5, v * 0.6, 1 - v, v + 0.1, v - 0.1, v * 2, v / 2, v + 0.05]; rng.shuffle(tries).forEach((x) => { if (out.size <= n && x > 0 && x < 1 && Math.abs(x - v) > 0.01) out.add(r(x, d)); }); while (out.size <= n) out.add(r(rng(), d)); return [...out].map((x) => x.toFixed(d)); };

  /* ---------- svg ---------- */
  const svg = (w, h, inner) => `<svg viewBox="0 0 ${w} ${h}" width="${w}" xmlns="http://www.w3.org/2000/svg" font-family="Inter,Segoe UI,system-ui,sans-serif">${inner}</svg>`;
  const tx = (x, y, s, o = {}) => `<text x="${(+x).toFixed(1)}" y="${(+y).toFixed(1)}" text-anchor="${o.a || "middle"}" dominant-baseline="central" font-size="${o.fs || 14}" font-weight="${o.fw || 600}" fill="${o.c || "var(--ink)"}"${o.it ? ' font-style="italic"' : ""}${o.mono ? ' font-family="JetBrains Mono,Consolas,monospace"' : ""}>${s}</text>`;
  const ln = (x1, y1, x2, y2, o = {}) => `<line x1="${(+x1).toFixed(1)}" y1="${(+y1).toFixed(1)}" x2="${(+x2).toFixed(1)}" y2="${(+y2).toFixed(1)}" stroke="${o.c || "var(--mute)"}" stroke-width="${o.w || 1.6}"${o.dash ? ` stroke-dasharray="${o.dash}"` : ""}/>`;
  const arrow = (x1, y1, x2, y2, o = {}) => { const a = Math.atan2(y2 - y1, x2 - x1), L = 10, W = 5, bx = x2 - L * Math.cos(a), by = y2 - L * Math.sin(a);
    const p = [[x2, y2], [bx - W * Math.sin(a), by + W * Math.cos(a)], [bx + W * Math.sin(a), by - W * Math.cos(a)]];
    return ln(x1, y1, bx, by, o) + `<polygon points="${p.map((q) => q.map((v) => v.toFixed(1)).join(",")).join(" ")}" fill="${o.c || "var(--mute)"}"/>`; };
  /* shorten a segment so it starts/ends at circle edges */
  const trim = (x1, y1, x2, y2, r1, r2) => { const d = Math.hypot(x2 - x1, y2 - y1) || 1, ux = (x2 - x1) / d, uy = (y2 - y1) / d; return [x1 + ux * r1, y1 + uy * r1, x2 - ux * r2, y2 - uy * r2]; };
  K.svg = svg; K.tx = tx; K.ln = ln; K.arrow = arrow; K.trim = trim;
  const tapG = (id, inner, tap) => (tap ? `<g data-pa="tap" data-t="${id}">${inner}</g>` : `<g>${inner}</g>`);
  K.tapG = tapG;

  /* ---------- line chart (for "pick the right graph" and read-off questions) ---------- */
  K.chart = (series, o = {}) => { const w = o.w || 300, h = o.h || 170, x0 = 38, x1 = w - 12, y0 = h - 28, y1 = 12, xs = o.xs || series[0].map((_, i) => i), ymin = o.ymin ?? 0, ymax = o.ymax ?? 1;
    const X = (i) => x0 + ((xs[i] - xs[0]) / (xs[xs.length - 1] - xs[0] || 1)) * (x1 - x0), Y = (v) => y0 - ((v - ymin) / (ymax - ymin)) * (y0 - y1); let g = "";
    (o.yt || [ymin, (ymin + ymax) / 2, ymax]).forEach((v) => (g += ln(x0, Y(v), x1, Y(v), { c: "var(--rule)", w: 1 }) + tx(x0 - 6, Y(v), String(v), { a: "end", fs: 11, fw: 500, c: "var(--mute)" })));
    xs.forEach((v, i) => (g += tx(X(i), y0 + 14, (o.xl || ((q) => q))(v), { fs: 11, fw: 500, c: "var(--mute)" })));
    const cols = o.cols || ["var(--or)", "var(--blue)", "var(--gold)"];
    series.forEach((s, k) => { g += `<path d="${s.map((v, i) => `${i ? "L" : "M"}${X(i).toFixed(1)},${Y(v).toFixed(1)}`).join("")}" fill="none" stroke="${cols[k]}" stroke-width="2.4"/>`; if (o.dots !== false) s.forEach((v, i) => (g += `<circle cx="${X(i).toFixed(1)}" cy="${Y(v).toFixed(1)}" r="3.5" fill="${cols[k]}"/>`)); });
    if (o.title) g += tx(x0, 6, o.title, { a: "start", fs: 11, c: "var(--ink2)" });
    return svg(w, h, g); };

  /* ======================================================================
     GAME TREES: minimax and alpha-beta
     ====================================================================== */
  const LET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  /* shape: children per level, e.g. [3,3] = MAX root, 3 MIN nodes with 3 leaves each */
  K.genTree = (rng, shape, lo = -5, hi = 15) => { let leaf = 0;
    const mk = (d, type) => (d === shape.length ? { leaf: true, v: rng.int(lo, hi), id: "L" + leaf++ } : { type, kids: Array.from({ length: Array.isArray(shape[d]) ? rng.pick(shape[d]) : shape[d] }, () => mk(d + 1, type === "max" ? "min" : "max")) });
    const root = mk(0, "max"); root.id = "root"; let q = root.kids.slice(), k = 0; while (q.length) { const n = q.shift(); if (!n.leaf) { n.id = LET[k++]; q.push(...n.kids); } }
    return root; };
  K.minimax = (n) => (n.leaf ? n.v : (n.mv = n.type === "max" ? Math.max(...n.kids.map(K.minimax)) : Math.min(...n.kids.map(K.minimax))));
  K.inner = (root) => { const out = [], q = [root]; while (q.length) { const n = q.shift(); if (!n.leaf) { if (n !== root) out.push(n); q.push(...n.kids); } } return out; };
  K.leaves = (root) => { const out = [], go = (n) => (n.leaf ? out.push(n) : n.kids.forEach(go)); go(root); return out; };
  /* AIMA alpha-beta. rev = right-to-left. Returns the nodes it visits and the value each one returns. */
  K.alphabeta = (root, rev) => { const seen = new Set(), val = {}, ab = {};
    const go = (n, a, b) => { seen.add(n.id); if (n.leaf) return (val[n.id] = n.v); let v = n.type === "max" ? -Infinity : Infinity;
      for (const k of rev ? n.kids.slice().reverse() : n.kids) { const x = go(k, a, b);
        if (n.type === "max") { v = Math.max(v, x); if (v >= b) { ab[n.id] = [a, b]; return (val[n.id] = v); } a = Math.max(a, v); }
        else { v = Math.min(v, x); if (v <= a) { ab[n.id] = [a, b]; return (val[n.id] = v); } b = Math.min(b, v); } }
      ab[n.id] = [a, b]; return (val[n.id] = v); };
    go(root, -Infinity, Infinity); return { seen, val, ab, pruned: K.leaves(root).filter((l) => !seen.has(l.id)).map((l) => l.id) }; };
  /* draw: label(n) gives the text inside internal nodes; tap = leaves are tappable; cross = Set of leaf ids to strike */
  K.drawTree = (root, o = {}) => { const lv = K.leaves(root), gap = o.gap || 46, w = Math.max(320, lv.length * gap + 40), depth = (n) => (n.leaf ? 0 : 1 + Math.max(...n.kids.map(depth))), D = depth(root), lh = o.lh || 78, h = D * lh + 60;
    const pos = {}; lv.forEach((l, i) => (pos[l.id] = [20 + gap / 2 + i * gap + (w - 40 - lv.length * gap) / 2, 30 + D * lh]));
    const place = (n, d) => { if (n.leaf) { pos[n.id][1] = 30 + D * lh; return pos[n.id]; } const ps = n.kids.map((k) => place(k, d + 1)); return (pos[n.id] = [ps.reduce((a, p) => a + p[0], 0) / ps.length, 30 + d * lh]); };
    place(root, 0); let edges = "", nodes = "";
    const walk = (n) => { if (n.leaf) return; n.kids.forEach((k) => { const [x1, y1] = pos[n.id], [x2, y2] = pos[k.id]; const cut = o.cross && (k.leaf ? o.cross.has(k.id) : K.leaves(k).every((l) => o.cross.has(l.id))); edges += ln(x1, y1 + 14, x2, y2 - 15, { c: cut ? "var(--or)" : "var(--mute)", dash: cut ? "4 4" : null }); walk(k); }); };
    walk(root);
    const draw = (n) => { const [x, y] = pos[n.id];
      if (n.leaf) { const cut = o.cross && o.cross.has(n.id), box = `<rect class="hit" x="${x - 17}" y="${y - 14}" width="34" height="28" rx="5" fill="var(--card)" stroke="var(--mute)" stroke-width="1.5"/>${tx(x, y, n.v, { fs: 14, mono: true })}${cut ? ln(x - 15, y - 12, x + 15, y + 12, { c: "var(--or)", w: 2.4 }) + ln(x - 15, y + 12, x + 15, y - 12, { c: "var(--or)", w: 2.4 }) : ""}`;
        nodes += tapG(n.id, box, o.tap); return; }
      const up = n.type === "max", s = 19, pts = up ? `${x},${y - s} ${x - s * 1.1},${y + s * 0.75} ${x + s * 1.1},${y + s * 0.75}` : `${x},${y + s} ${x - s * 1.1},${y - s * 0.75} ${x + s * 1.1},${y - s * 0.75}`;
      const lab = o.label ? o.label(n) : "";
      nodes += `<polygon points="${pts}" fill="var(--paper)" stroke="${up ? "var(--ink2)" : "var(--blue)"}" stroke-width="1.8"/>${tx(x, y + (up ? 4 : -4), lab, { fs: 13, mono: true })}${n.id !== "root" ? tx(x - 30, y, n.id, { fs: 13, fw: 700, c: "var(--or)" }) : ""}`;
      n.kids.forEach(draw); };
    draw(root);
    const legend = `${tx(10, 12, "▲ MAX", { a: "start", fs: 11, c: "var(--ink2)" })}${tx(64, 12, "▼ MIN", { a: "start", fs: 11, c: "var(--blue)" })}`;
    return svg(w, h, legend + edges + nodes); };

  /* ======================================================================
     GRAPH SEARCH: BFS, DFS, UCS, greedy, A*
     ====================================================================== */
  /* layered random graph S → … → G with integer costs and a consistent heuristic */
  K.genGraph = (rng) => { const cols = [["S"], ["A", "B"], ["C", "D"], ["E", "F"], ["G"]], pos = {}, W = 520, H = 230;
    cols.forEach((c, i) => c.forEach((n, j) => (pos[n] = [40 + i * ((W - 80) / 4), c.length === 1 ? H / 2 : 50 + j * (H - 100) + rng.int(-14, 14)])));
    const E2 = new Map(), add = (a, b) => { const k = [a, b].sort().join(""); if (!E2.has(k)) E2.set(k, { a, b, c: rng.int(1, 9) }); };
    for (let i = 0; i < cols.length - 1; i++) { cols[i].forEach((a) => { const t = rng.shuffle(cols[i + 1]); add(a, t[0]); if (t[1] && rng() < 0.6) add(a, t[1]); }); cols[i + 1].forEach((b) => { if (![...E2.values()].some((e) => e.b === b || e.a === b)) add(rng.pick(cols[i]), b); }); }
    if (rng() < 0.7) add("A", "B"); if (rng() < 0.5) add("C", "D"); if (rng() < 0.4) add(rng.pick(["A", "B"]), rng.pick(["E", "F"]));
    const edges = [...E2.values()], nodes = Object.keys(pos), nb = (n) => edges.filter((e) => e.a === n || e.b === n).map((e) => [e.a === n ? e.b : e.a, e.c]).sort((x, y) => (x[0] < y[0] ? -1 : 1));
    const d = {}; nodes.forEach((n) => (d[n] = Infinity)); d.G = 0; const todo = new Set(nodes); while (todo.size) { const u = [...todo].sort((x, y) => d[x] - d[y])[0]; todo.delete(u); nb(u).forEach(([v, c]) => { if (d[u] + c < d[v]) d[v] = d[u] + c; }); }
    const fac = rng.pick([0.6, 0.7, 0.8, 0.9, 1]), h = {}; nodes.forEach((n) => (h[n] = Math.floor(d[n] * fac)));
    return { pos, edges, nodes, nb, h, dstar: d, W, H }; };
  /* tie-break: priority, then alphabetical. A node is skipped if it was already expanded (graph search). Goal tested when selected. */
  K.search = (g, algo, start = "S", goal = "G") => { let fr = [{ n: start, g: 0, path: [start], t: 0 }], t = 1; const done = new Set(), order = [];
    const pri = (x) => (algo === "ucs" ? x.g : algo === "greedy" ? g.h[x.n] : algo === "astar" ? x.g + g.h[x.n] : 0);
    while (fr.length) { let i = 0;
      if (algo === "bfs") i = 0; else if (algo === "dfs") i = fr.length - 1; else fr.forEach((x, j) => { const a = fr[i]; if (pri(x) < pri(a) || (pri(x) === pri(a) && x.n < a.n)) i = j; });
      const cur = fr.splice(i, 1)[0]; if (done.has(cur.n)) continue; done.add(cur.n); order.push(cur);
      if (cur.n === goal) return { order, path: cur.path, cost: cur.g };
      const kids = g.nb(cur.n).filter(([v]) => !done.has(v)); (algo === "dfs" ? kids.slice().reverse() : kids).forEach(([v, c]) => fr.push({ n: v, g: cur.g + c, path: cur.path.concat(v), t: t++ })); }
    return { order, path: null, cost: Infinity }; };
  K.drawGraph = (g, o = {}) => { let s = ""; g.edges.forEach((e) => { const [x1, y1] = g.pos[e.a], [x2, y2] = g.pos[e.b], on = o.path && o.path.some((n, i) => i && ((o.path[i - 1] === e.a && n === e.b) || (o.path[i - 1] === e.b && n === e.a)));
      s += ln(x1, y1, x2, y2, { c: on ? "var(--or)" : "var(--mute)", w: on ? 3 : 1.6 }); const mx = (x1 + x2) / 2, my = (y1 + y2) / 2; s += `<rect x="${mx - 10}" y="${my - 10}" width="20" height="20" rx="4" fill="var(--paper)"/>` + tx(mx, my, e.c, { fs: 13, mono: true, c: "var(--ink2)" }); });
    g.nodes.forEach((n) => { const [x, y] = g.pos[n]; s += tapG(n, `<circle class="hit" cx="${x}" cy="${y}" r="17" fill="var(--card)" stroke="${n === "S" || n === "G" ? "var(--or)" : "var(--ink2)"}" stroke-width="1.8"/>${tx(x, y, n, { fs: 15, fw: 700 })}${o.h !== false ? tx(x, y + 29, "h=" + g.h[n], { fs: 11.5, fw: 500, c: "var(--blue)", mono: true }) : ""}`, o.tap); });
    return svg(g.W, g.H + 24, s); };

  /* Romania (the textbook map) */
  const RO = { Arad: [91, 492], Bucharest: [400, 327], Craiova: [253, 288], Drobeta: [165, 299], Eforie: [562, 293], Fagaras: [305, 449], Giurgiu: [375, 270], Hirsova: [534, 350], Iasi: [473, 506], Lugoj: [165, 379], Mehadia: [168, 339], Neamt: [406, 537], Oradea: [131, 571], Pitesti: [320, 368], Rimnicu: [233, 410], Sibiu: [207, 457], Timisoara: [94, 410], Urziceni: [456, 350], Vaslui: [509, 444], Zerind: [108, 531] };
  const ROE = [["Arad", "Zerind", 75], ["Arad", "Sibiu", 140], ["Arad", "Timisoara", 118], ["Zerind", "Oradea", 71], ["Oradea", "Sibiu", 151], ["Timisoara", "Lugoj", 111], ["Lugoj", "Mehadia", 70], ["Mehadia", "Drobeta", 75], ["Drobeta", "Craiova", 120], ["Craiova", "Rimnicu", 146], ["Craiova", "Pitesti", 138], ["Sibiu", "Fagaras", 99], ["Sibiu", "Rimnicu", 80], ["Rimnicu", "Pitesti", 97], ["Fagaras", "Bucharest", 211], ["Pitesti", "Bucharest", 101], ["Bucharest", "Giurgiu", 90], ["Bucharest", "Urziceni", 85], ["Urziceni", "Hirsova", 98], ["Hirsova", "Eforie", 86], ["Urziceni", "Vaslui", 142], ["Vaslui", "Iasi", 92], ["Iasi", "Neamt", 87]];
  const SLD = { Arad: 366, Bucharest: 0, Craiova: 160, Drobeta: 242, Eforie: 161, Fagaras: 176, Giurgiu: 77, Hirsova: 151, Iasi: 226, Lugoj: 244, Mehadia: 241, Neamt: 234, Oradea: 380, Pitesti: 100, Rimnicu: 193, Sibiu: 253, Timisoara: 329, Urziceni: 80, Vaslui: 199, Zerind: 374 };
  K.RO = RO; K.SLD = SLD; K.ROE = ROE;
  K.roNb = (c) => ROE.filter((e) => e[0] === c || e[1] === c).map((e) => [e[0] === c ? e[1] : e[0], e[2]]);
  /* A* as traced in the course solutions: TREE search (no explored set; going back to the parent's city is generated too), goal test on expansion */
  K.roAstar = (start, goal = "Bucharest", max = 40) => { let fr = [{ n: start, g: 0, path: [start], t: 0 }], t = 1; const order = [], gen = [];
    while (fr.length && order.length < max) { let i = 0; fr.forEach((x, j) => { const a = fr[i], fx = x.g + SLD[x.n], fa = a.g + SLD[a.n]; if (fx < fa || (fx === fa && x.t < a.t)) i = j; });
      const cur = fr.splice(i, 1)[0]; order.push(cur); if (cur.n === goal) return { order, gen, path: cur.path, cost: cur.g };
      K.roNb(cur.n).forEach(([v, c]) => { const x = { n: v, g: cur.g + c, path: cur.path.concat(v), t: t++, from: cur.n }; fr.push(x); gen.push(x); }); }
    return { order, gen, path: null, cost: Infinity }; };
  K.drawRomania = (o = {}) => { const X = (x) => 20 + ((x - 91) / (562 - 91)) * 560, Y = (y) => 20 + ((571 - y) / (571 - 270)) * 300; let s = "";
    ROE.forEach(([a, b, c]) => { const on = o.path && o.path.some((n, i) => i && ((o.path[i - 1] === a && n === b) || (o.path[i - 1] === b && n === a))); s += ln(X(RO[a][0]), Y(RO[a][1]), X(RO[b][0]), Y(RO[b][1]), { c: on ? "var(--or)" : "var(--mute)", w: on ? 3 : 1.4 });
      s += tx((X(RO[a][0]) + X(RO[b][0])) / 2, (Y(RO[a][1]) + Y(RO[b][1])) / 2 - 7, c, { fs: 10, fw: 500, c: "var(--ink2)", mono: true }); });
    Object.entries(RO).forEach(([n, [x, y]]) => { const hi = o.mark && o.mark.includes(n); s += tapG(n, `<circle class="hit" cx="${X(x)}" cy="${Y(y)}" r="${o.tap ? 8 : 5}" fill="${hi ? "var(--or)" : "var(--ink2)"}" stroke="var(--paper)"/>${tx(X(x) + 9, Y(y) + 9, n + (o.h ? ` <tspan fill="var(--blue)" font-weight="500">${SLD[n]}</tspan>` : ""), { a: "start", fs: 11, fw: 600 })}`, o.tap); });
    return svg(620, 350, s); };

  /* ======================================================================
     CSP: AC-3, forward checking, brute-force solutions
     ====================================================================== */
  /* csp = {vars:[], dom:{v:[vals]}, cons:[[x,y,ok(vx,vy)]]} (binary constraints, both directions derived) */
  K.arcs = (csp) => csp.cons.flatMap(([x, y, ok]) => [[x, y, ok], [y, x, (a, b) => ok(b, a)]]);
  K.ac3 = (csp, dom0) => { const dom = {}; Object.keys(dom0).forEach((v) => (dom[v] = dom0[v].slice())); const arcs = K.arcs(csp), q = arcs.slice();
    while (q.length) { const [x, y, ok] = q.shift(), before = dom[x].length; dom[x] = dom[x].filter((a) => dom[y].some((b) => ok(a, b)));
      if (dom[x].length !== before) arcs.forEach((arc) => { if (arc[1] === x && arc[0] !== y) q.push(arc); }); }
    return dom; };
  K.fc = (csp, dom0, x, val) => { const dom = {}; Object.keys(dom0).forEach((v) => (dom[v] = dom0[v].slice())); dom[x] = [val];
    K.arcs(csp).forEach(([y, z, ok]) => { if (z === x && y !== x) dom[y] = dom[y].filter((a) => ok(a, val)); }); return dom; };
  K.solutions = (csp, dom) => { const out = [], vs = csp.vars, asg = {};
    const go = (i) => { if (i === vs.length) return out.push(Object.assign({}, asg)); for (const v of dom[vs[i]]) { asg[vs[i]] = v; if (csp.cons.every(([x, y, ok]) => asg[x] === undefined || asg[y] === undefined || ok(asg[x], asg[y]))) go(i + 1); delete asg[vs[i]]; } };
    go(0); return out; };
  /* domain table; removed values tappable */
  K.drawDomains = (vars, vals, dom, o = {}) => { const cw = o.cw || 58, rh = 34, w = 90 + vals.length * cw, h = 34 + vars.length * rh; let s = "";
    vals.forEach((v, j) => (s += tx(90 + j * cw + cw / 2, 16, o.valName ? o.valName(v) : v, { fs: 12.5, c: "var(--ink2)" })));
    vars.forEach((x, i) => { const y = 34 + i * rh; s += tx(10, y + rh / 2, o.varName ? o.varName(x) : x, { a: "start", fs: 13, fw: 700 });
      vals.forEach((v, j) => { const cx = 90 + j * cw, inD = dom[x].includes(v), id = `${x}=${v}`;
        if (!inD) { s += `<rect x="${cx + 4}" y="${y + 4}" width="${cw - 8}" height="${rh - 8}" rx="5" fill="none" stroke="var(--rule)" stroke-dasharray="3 3"/>`; return; }
        s += tapG(id, `<rect class="hit" x="${cx + 4}" y="${y + 4}" width="${cw - 8}" height="${rh - 8}" rx="5" fill="var(--card)" stroke="var(--mute)" stroke-width="1.5"/>${tx(cx + cw / 2, y + rh / 2, o.valName ? o.valName(v) : v, { fs: 13, mono: true })}${o.cross && o.cross.includes(id) ? ln(cx + 8, y + rh - 8, cx + cw - 8, y + 8, { c: "var(--or)", w: 2.4 }) : ""}`, o.tap); }); });
    return svg(w, h, s); };
  /* constraint graph on a circle */
  K.drawCG = (vars, edges, o = {}) => { const W = o.w || 240, H = o.h || 200, cx = W / 2, cy = H / 2, R = Math.min(W, H) / 2 - 26, p = {}; vars.forEach((v, i) => { const a = -Math.PI / 2 + (i * 2 * Math.PI) / vars.length; p[v] = [cx + R * Math.cos(a), cy + R * Math.sin(a)]; });
    let s = ""; edges.forEach(([a, b]) => { const [x1, y1, x2, y2] = trim(p[a][0], p[a][1], p[b][0], p[b][1], 18, 18); s += ln(x1, y1, x2, y2, { c: "var(--ink2)", w: 2 }); });
    vars.forEach((v) => (s += `<circle cx="${p[v][0]}" cy="${p[v][1]}" r="18" fill="var(--card)" stroke="var(--or)" stroke-width="1.8"/>` + tx(p[v][0], p[v][1], v, { fs: 13, fw: 700 })));
    return svg(W, H, s); };

  /* ======================================================================
     PROPOSITIONAL LOGIC
     ====================================================================== */
  const V = (n) => ({ op: "v", n }), not = (a) => ({ op: "not", a }), bin = (op) => (a, b) => ({ op, a, b });
  K.L = { V, not, and: bin("and"), or: bin("or"), imp: bin("imp"), iff: bin("iff"), T: { op: "T" }, F: { op: "F" } };
  K.ev = (f, m) => ({ v: () => m[f.n], T: () => true, F: () => false, not: () => !K.ev(f.a, m), and: () => K.ev(f.a, m) && K.ev(f.b, m), or: () => K.ev(f.a, m) || K.ev(f.b, m), imp: () => !K.ev(f.a, m) || K.ev(f.b, m), iff: () => K.ev(f.a, m) === K.ev(f.b, m) }[f.op])();
  const SYM = { and: "∧", or: "∨", imp: "⇒", iff: "⇔" };
  K.str = (f, top = true) => { if (f.op === "v") return f.n; if (f.op === "T") return "True"; if (f.op === "F") return "False"; if (f.op === "not") return "¬" + K.str(f.a, false); const s = `${K.str(f.a, false)} ${SYM[f.op]} ${K.str(f.b, false)}`; return top ? s : `(${s})`; };
  K.models = (vars) => Array.from({ length: 2 ** vars.length }, (_, i) => { const m = {}; vars.forEach((v, j) => (m[v] = !((i >> (vars.length - 1 - j)) & 1))); return m; });
  K.mstr = (m) => Object.entries(m).map(([k, v]) => `${k}=${v ? "T" : "F"}`).join(", ");
  K.entails = (a, b, vars) => K.models(vars).every((m) => !K.ev(a, m) || K.ev(b, m));
  K.randF = (rng, vars, d) => { if (d === 0 || rng() < 0.25) return rng() < 0.3 ? not(V(rng.pick(vars))) : V(rng.pick(vars)); const op = rng.pick(["and", "or", "imp", "or", "and", "iff"]); const f = bin(op)(K.randF(rng, vars, d - 1), K.randF(rng, vars, d - 1)); return rng() < 0.15 ? not(f) : f; };
  K.drawTT = (vars, cols, o = {}) => { const ms = K.models(vars), cw = 46, fw = o.fw || 150, rh = 26, w = vars.length * cw + cols.length * fw + 16, h = 30 + ms.length * rh; let s = "";
    vars.forEach((v, j) => (s += tx(8 + j * cw + cw / 2, 15, v, { fs: 13, fw: 700 }))); cols.forEach((c, j) => (s += tx(8 + vars.length * cw + j * fw + fw / 2, 15, c.label, { fs: 12.5, fw: 700, c: "var(--ink2)" })));
    ms.forEach((m, i) => { const y = 30 + i * rh, inner = `<rect class="hit" x="4" y="${y + 2}" width="${w - 8}" height="${rh - 4}" rx="4" fill="${o.tap ? "var(--card)" : "transparent"}" stroke="${o.tap ? "var(--rule)" : "none"}"/>` + vars.map((v, j) => tx(8 + j * cw + cw / 2, y + rh / 2, m[v] ? "T" : "F", { fs: 13, mono: true, c: m[v] ? "var(--ink)" : "var(--mute)" })).join("") + cols.map((c, j) => tx(8 + vars.length * cw + j * fw + fw / 2, y + rh / 2, c.hide ? "?" : K.ev(c.f, m) ? "T" : "F", { fs: 13, mono: true })).join("");
      s += tapG("r" + i, inner, o.tap); });
    return svg(w, h, s); };

  /* ======================================================================
     BAYES NETS: exact inference by enumeration over Boolean nodes
     ====================================================================== */
  /* net = {order:[names], par:{X:[parents]}, cpt:{X:{"TF": p(X=true | parents=T,F)}}} — cpt keys are parent values as T/F, "" for roots */
  K.bnJoint = (net, asg) => net.order.reduce((p, x) => { const key = net.par[x].map((u) => (asg[u] ? "T" : "F")).join(""), pt = net.cpt[x][key]; return p * (asg[x] ? pt : 1 - pt); }, 1);
  K.bnQuery = (net, x, ev) => { const hid = net.order.filter((v) => v !== x && !(v in ev)); let pt = 0, pf = 0;
    for (let i = 0; i < 2 ** hid.length; i++) { const asg = Object.assign({}, ev); hid.forEach((h, j) => (asg[h] = !((i >> j) & 1))); pt += K.bnJoint(net, Object.assign({}, asg, { [x]: true })); pf += K.bnJoint(net, Object.assign({}, asg, { [x]: false })); }
    return { p: pt / (pt + pf), pt, pf }; };
  K.bnProb = (net, ev) => { const hid = net.order.filter((v) => !(v in ev)); let s = 0; for (let i = 0; i < 2 ** hid.length; i++) { const asg = Object.assign({}, ev); hid.forEach((h, j) => (asg[h] = !((i >> j) & 1))); s += K.bnJoint(net, asg); } return s; };
  /* draw nodes at given positions with CPT captions */
  K.drawBN = (net, pos, o = {}) => { const W = o.w || 520, H = o.h || 300; let s = "";
    net.order.forEach((x) => net.par[x].forEach((u) => { const [x1, y1, x2, y2] = trim(pos[u][0], pos[u][1], pos[x][0], pos[x][1], 24, 25); s += arrow(x1, y1, x2, y2, { c: "var(--ink2)", w: 1.8 }); }));
    net.order.forEach((x) => { const [cx, cy] = pos[x]; s += tapG(x, `<circle class="hit" cx="${cx}" cy="${cy}" r="23" fill="var(--card)" stroke="${o.hi && o.hi.includes(x) ? "var(--or)" : "var(--ink2)"}" stroke-width="${o.hi && o.hi.includes(x) ? 3 : 1.8}"/>${tx(cx, cy, o.short ? o.short(x) : x, { fs: 13, fw: 700 })}`, o.tap);
      if (o.cap && o.cap[x]) o.cap[x].forEach((line, i) => (s += tx(cx + (o.capDx ? o.capDx(x) : 30), cy - 8 + i * 15, line, { a: o.capA ? o.capA(x) : "start", fs: 11.5, fw: 500, c: "var(--ink2)", mono: true }))); });
    return svg(W, H, s); };

  /* ======================================================================
     HMM: forward (filtering), backward (smoothing), prediction for a 2-state chain
     ====================================================================== */
  /* m = {prior: P(x0), a: P(x_t|x_t-1), b: P(x_t|¬x_t-1), sens:[[P(e|x), P(e|¬x)], ...]}; ev[t] = array of booleans per sensor */
  K.hmmLik = (m, e) => { let lt = 1, lf = 1; m.sens.forEach(([px, pnx], i) => { lt *= e[i] ? px : 1 - px; lf *= e[i] ? pnx : 1 - pnx; }); return [lt, lf]; };
  K.hmmForward = (m, ev) => { let f = m.prior; const out = [];
    ev.forEach((e) => { const pred = m.a * f + m.b * (1 - f), [lt, lf] = K.hmmLik(m, e), ut = lt * pred, uf = lf * (1 - pred); out.push({ pred, ut, uf, f: (f = ut / (ut + uf)) }); }); return out; };
  K.hmmSmooth = (m, ev) => { const fw = K.hmmForward(m, ev), T = ev.length, bs = []; let b = [1, 1]; bs[T - 1] = b.slice();
    for (let t = T - 1; t >= 1; t--) { const [lt, lf] = K.hmmLik(m, ev[t]); b = [m.a * lt * b[0] + (1 - m.a) * lf * b[1], m.b * lt * b[0] + (1 - m.b) * lf * b[1]]; bs[t - 1] = b.slice(); }
    return fw.map((x, t) => { const st = x.f * bs[t][0], sf = (1 - x.f) * bs[t][1]; return { f: x.f, b: bs[t], s: st / (st + sf) }; }); };
  /* two-state transition diagram */
  K.drawChain = (lab, a, b, o = {}) => { const W = 440, H = 170; let s = "", L = [120, 95], R = [320, 95];
    s += `<path d="M${L[0] + 20},${L[1] - 22} Q220,20 ${R[0] - 20},${R[1] - 22}" fill="none" stroke="var(--ink2)" stroke-width="1.8"/>` + arrow(R[0] - 32, R[1] - 30, R[0] - 21, R[1] - 23, { c: "var(--ink2)" }) + tx(220, 40, o.hide && o.hide.includes("ab") ? "?" : f2(1 - a), { fs: 13, mono: true });
    s += `<path d="M${R[0] - 20},${R[1] + 22} Q220,170 ${L[0] + 20},${L[1] + 22}" fill="none" stroke="var(--ink2)" stroke-width="1.8"/>` + arrow(L[0] + 32, L[1] + 30, L[0] + 21, L[1] + 23, { c: "var(--ink2)" }) + tx(220, 150, o.hide && o.hide.includes("ba") ? "?" : f2(b), { fs: 13, mono: true });
    s += `<path d="M${L[0] - 26},${L[1] - 10} C${L[0] - 90},${L[1] - 60} ${L[0] - 90},${L[1] + 60} ${L[0] - 26},${L[1] + 10}" fill="none" stroke="var(--ink2)" stroke-width="1.8"/>` + arrow(L[0] - 40, L[1] + 18, L[0] - 26, L[1] + 10, { c: "var(--ink2)" }) + tx(L[0] - 82, L[1], o.hide && o.hide.includes("aa") ? "?" : f2(a), { fs: 13, mono: true });
    s += `<path d="M${R[0] + 26},${R[1] - 10} C${R[0] + 90},${R[1] - 60} ${R[0] + 90},${R[1] + 60} ${R[0] + 26},${R[1] + 10}" fill="none" stroke="var(--ink2)" stroke-width="1.8"/>` + arrow(R[0] + 40, R[1] + 18, R[0] + 26, R[1] + 10, { c: "var(--ink2)" }) + tx(R[0] + 82, R[1], o.hide && o.hide.includes("bb") ? "?" : f2(1 - b), { fs: 13, mono: true });
    [[L, lab[0]], [R, lab[1]]].forEach(([p, t]) => (s += `<circle cx="${p[0]}" cy="${p[1]}" r="27" fill="var(--card)" stroke="var(--or)" stroke-width="1.8"/>` + tx(p[0], p[1], t, { fs: 12.5, fw: 700 })));
    return svg(W, H, s); };

  /* ======================================================================
     GRID WORLD (4×3, wall at (2,2), +1 at (4,3), −1 at (4,2))
     ====================================================================== */
  const GW = { w: 4, h: 3, wall: "2,2", plus: "4,3", minus: "4,2" };
  K.GW = GW;
  const DIRS = { U: [0, 1], D: [0, -1], L: [-1, 0], R: [1, 0] }, PERP = { U: ["L", "R"], D: ["L", "R"], L: ["U", "D"], R: ["U", "D"] };
  K.gwMove = (s, d) => { const [x, y] = s.split(",").map(Number), nx = x + DIRS[d][0], ny = y + DIRS[d][1]; return nx < 1 || nx > GW.w || ny < 1 || ny > GW.h || `${nx},${ny}` === GW.wall ? s : `${nx},${ny}`; };
  K.gwStep = (dist, a) => { const out = {}, add = (s, p) => (out[s] = (out[s] || 0) + p); Object.entries(dist).forEach(([s, p]) => { add(K.gwMove(s, a), p * 0.8); PERP[a].forEach((d) => add(K.gwMove(s, d), p * 0.1)); }); return out; };
  K.gwRun = (start, acts) => acts.reduce((d, a) => K.gwStep(d, a), { [start]: 1 });
  K.cells = () => { const out = []; for (let y = GW.h; y >= 1; y--) for (let x = 1; x <= GW.w; x++) if (`${x},${y}` !== GW.wall) out.push(`${x},${y}`); return out; };
  K.drawGrid = (o = {}) => { const c = o.c || 74, W = 40 + GW.w * c, H = 30 + GW.h * c; let s = "";
    for (let y = GW.h; y >= 1; y--) for (let x = 1; x <= GW.w; x++) { const id = `${x},${y}`, px = 30 + (x - 1) * c, py = 6 + (GW.h - y) * c;
      if (id === GW.wall) { s += `<rect x="${px}" y="${py}" width="${c}" height="${c}" fill="var(--mute)" opacity=".55"/>`; continue; }
      const lab = o.label ? o.label(id) : "", term = id === GW.plus ? "+1" : id === GW.minus ? "−1" : "";
      s += tapG(id, `<rect class="hit" x="${px + 2}" y="${py + 2}" width="${c - 4}" height="${c - 4}" rx="4" fill="${o.heat && o.heat[id] ? `color-mix(in srgb,var(--or) ${Math.round(15 + 70 * o.heat[id])}%,var(--paper))` : "var(--card)"}" stroke="var(--rule)" stroke-width="1.5"/>${term ? tx(px + c - 14, py + 14, term, { fs: 12, fw: 700, c: id === GW.plus ? "var(--green)" : "var(--bad)" }) : ""}${id === o.start ? tx(px + 14, py + 14, "S", { fs: 12, fw: 800, c: "var(--or)" }) : ""}${lab ? tx(px + c / 2, py + c / 2 + 2, lab, { fs: 14, mono: true }) : ""}`, o.tap); }
    for (let x = 1; x <= GW.w; x++) s += tx(30 + (x - 0.5) * c, H - 12, x, { fs: 12, c: "var(--mute)" }); for (let y = 1; y <= GW.h; y++) s += tx(15, 6 + (GW.h - y + 0.5) * c, y, { fs: 12, c: "var(--mute)" });
    return svg(W, H, s); };
})();
