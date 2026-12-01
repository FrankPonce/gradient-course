/* AA AI EXAM — the program (GR.course "aix") and its hub page (#/exam, also #/path/aix).
   Sessions are free to open in any order (course.free) and never run out of lives (course.noLives). */
(function () {
  const K = GR.aix, U = K.U, E = GR.esc;
  const L = (title, cards, kind = "learn") => ({ title, cards, kind });
  const learn = (u) => u.learn.map((l) => L(l.title, l.cards));
  const allTF = () => [].concat(U.search.tf, U.games.tf, U.local.tf, U.logic.tf, U.prob.tf, U.bn.tf);
  /* a mock exam: one problem per assignment topic, in exam order */
  const mock = (rng) => rng.shuffle(allTF()).slice(0, 6).map(K.tf)
    .concat(U.search.exam(rng).slice(1, 4), U.games.exam(rng).slice(0, 4), U.local.exam(rng).slice(0, 2), U.csp.exam(rng).slice(0, 3), U.logic.exam(rng).slice(3, 5), U.prob.joint(rng).slice(0, 1), U.prob.exam(rng).slice(1, 2), U.bn.exam(rng).slice(0, 2), U.hmm.exam(rng).slice(1, 3), U.mdp.exam(rng).slice(0, 2));
  const lightning = (rng) => rng.shuffle(allTF()).slice(0, 14).map(K.tf);
  const roulette = (rng) => { const gens = [U.search.exam, U.search.order, U.games.exam, U.local.exam, U.csp.exam, U.csp.menu, U.logic.exam, U.prob.joint, U.prob.exam, U.bn.exam, U.bn.sprinkler, U.hmm.exam, U.mdp.exam, U.mdp.extra]; return rng.shuffle(gens).slice(0, 4).flatMap((g) => rng.shuffle(g(rng)).slice(0, 3)); };

  const units = [
    { title: "Agents and problem solving", sub: "Turing test, rationality, environments, PEAS, formulation", lessons: learn(U.agents).concat([L("Drill: agents and environments", U.agents.drill, "drill")]) },
    { title: "Search and A*", sub: "BFS, DFS, UCS, greedy, A*, heuristics (Assignment 1)", lessons: learn(U.search).concat([L("Drill: expansion orders", U.search.order, "drill"), L("Drill: search true or false", U.search.drill, "drill"), L("Assignment problem: A* on Romania", U.search.exam, "pr")]) },
    { title: "Games: minimax and alpha-beta", sub: "Game trees, pruning, move order (Assignment 1)", lessons: learn(U.games).concat([L("Assignment problem: game tree", U.games.exam, "pr"), L("Drill: game trees", U.games.drill, "drill")]) },
    { title: "Local search and genetic algorithms", sub: "Hill climbing, annealing, beam, tabu, GA (Assignment 2)", lessons: learn(U.local).concat([L("Drill: local search", U.local.drill, "drill"), L("Assignment problem: GA and annealing", U.local.exam, "pr")]) },
    { title: "Constraint satisfaction", sub: "Constraint graphs, arc consistency, forward checking (Assignment 2)", lessons: learn(U.csp).concat([L("Assignment problem: class scheduling", U.csp.exam, "pr"), L("Assignment problem: menu planning", U.csp.menu, "pr"), L("Drill: CSPs", U.csp.drill, "drill")]) },
    { title: "Logic and entailment", sub: "Models, entailment, validity, translation (Assignment 3)", lessons: learn(U.logic).concat([L("Drill: entailment", U.logic.drill, "drill"), L("Assignment problem: logic", U.logic.exam, "pr")]) },
    { title: "Probability and Bayes' rule", sub: "Joint tables, conditioning, base rates, independence (Assignments 3–4)", lessons: learn(U.prob).concat([L("Drill: joint distributions", U.prob.drill, "drill"), L("Assignment problem: Bayes and independence", U.prob.exam, "pr")]) },
    { title: "Bayesian networks", sub: "Structure, Markov blanket, enumeration (Assignment 4)", lessons: learn(U.bn).concat([L("Drill: networks", U.bn.drill, "drill"), L("Assignment problem: enumeration", U.bn.exam, "pr"), L("Assignment problem: sprinkler network", U.bn.sprinkler, "pr")]) },
    { title: "Reasoning over time", sub: "Markov chains, filtering, smoothing (Assignment 5)", lessons: learn(U.hmm).concat([L("Drill: chains and filtering", U.hmm.drill, "drill"), L("Assignment problem: filtering and smoothing", U.hmm.exam, "pr")]) },
    { title: "MDPs and the grid world", sub: "Stochastic moves, policies, utilities (Assignment 5)", lessons: learn(U.mdp).concat([L("Drill: grid world", U.mdp.drill, "drill"), L("Assignment problem: grid transitions", U.mdp.exam, "pr")]) },
    { title: "NLP and GenAI", sub: "Grammars, ambiguity, noisy channel, LLMs", lessons: learn(U.theory).concat([L("Drill: NLP and GenAI", U.theory.drill, "drill")]) },
    { title: "Mock exams", sub: "Mixed problems, new numbers every time", noTest: true, lessons: [L("Lightning round: true or false", lightning, "drill"), L("Mock exam A", mock, "pr"), L("Mock exam B", mock, "pr"), L("Mock exam C", mock, "pr"), L("Problem roulette", roulette, "drill")] },
  ];
  GR.course("aix", { title: "AA AI EXAM", short: "AA AI EXAM", color: "#D02A34", blurb: "Every assignment problem type from the course, rebuilt with new numbers each run.", units, free: true, noLives: true });
  const C = GR.courses.aix;
  C.nodes.forEach((n) => { if (n.kind === "test") n.title = `${C.units[n.unit].title}: topic test`; });
  const byTitle = (t) => C.nodes.find((n) => n.title === t);

  /* ---------- 6-day plan (exam 1: Mon 7 Dec 2026, 10:00) ---------- */
  const EXAM = new Date(2026, 11, 7, 10, 0), RETAKE = new Date(2026, 11, 16, 14, 30), START = new Date(2026, 11, 1);
  const unitNodes = (ui) => C.nodes.filter((n) => n.unit === ui);
  const PLAN = [
    { d: "Tue 1 Dec", t: "Search", u: [0, 1], tip: "Do both A* learns, then run the Romania problem until you're getting it right on the first try." },
    { d: "Wed 2 Dec", t: "Games and local search", u: [2, 3], tip: "Game trees come up every exam. Do the tree problem at least three times: left-to-right and right-to-left pruning." },
    { d: "Thu 3 Dec", t: "CSPs and logic", u: [4, 5], tip: "Arc consistency vs. forward checking is the classic trap. Know which one looks at pairs of unassigned variables." },
    { d: "Fri 4 Dec", t: "Probability and Bayes nets", u: [6, 7], tip: "Practice enumeration until the sums feel mechanical. Write out every term." },
    { d: "Sat 5 Dec", t: "Time, MDPs and NLP", u: [8, 9, 10], tip: "Filtering is always predict, then update. Grid world: push the distribution one action at a time." },
    { d: "Sun 6 Dec", t: "Mock exams", u: [11], tip: "Take mock A, review the misses, then redo the topic tests for your weakest two topics." },
  ];
  const dayIdx = () => Math.floor((Date.now() - START.getTime()) / 864e5);
  const done = () => (GR.state.path && GR.state.path.aix && GR.state.path.aix.done) || {};
  const href = (n) => `#/learn/aix/${n.id}`;
  const KN = { learn: "Learn", drill: "Drill", pr: "Problem", test: "Test" };
  const nextUp = () => { const d = done(), di = Math.max(0, Math.min(PLAN.length - 1, dayIdx())); const pool = PLAN.slice(di).concat(PLAN.slice(0, di)).flatMap((p) => p.u.flatMap(unitNodes)); return pool.find((n) => !d[n.id]) || null; };

  const SHEET = [
    ["Search", `${K.f("BFS  FIFO · complete · optimal if step costs equal · O(b^d) time and space\nDFS  LIFO · not complete or optimal · O(bm) space\nUCS  lowest g · optimal (costs > 0) · = A* with h = 0 · = BFS if costs equal\nGreedy f = h · not complete or optimal\nA*  f = g + h · optimal if h admissible (tree) / consistent (graph)\nf = (2−w)g + wh : w=0 UCS, w=1 A*, w=2 greedy, optimal for 0 ≤ w ≤ 1")}<p>A* traces: tree search, every neighbor (even the parent), goal test on <b>expansion</b>.</p>`],
    ["Games", `${K.f("MAX: v = max(v, child); if v ≥ β prune; α = max(α, v)\nMIN: v = min(v, child); if v ≤ α prune; β = min(β, v)")}<p>Alpha-beta = same value as minimax. Pruning depends on child order; best case O(b<sup>m/2</sup>).</p>`],
    ["Local search", `<p>SA accepts a worse move with e<sup>ΔE/T</sup>: T = 0 → hill climbing, T = ∞ → random walk. Beam k = 1 → hill climbing; unlimited beam from one start → BFS. GA N = 1 → random walk. GA selection: P = fitness / Σ fitness.</p>`],
    ["CSP", `<p>X, D, C. Unary constraints shrink domains; binary constraints are graph edges. FC: after assigning X, prune X's neighbors only. AC-3: every arc, re-queue on change, also between unassigned variables. With ≠ constraints AC prunes only around singleton domains.</p>`],
    ["Logic", `${K.f("α ⊨ β  iff  M(α) ⊆ M(β)  iff  α ∧ ¬β unsatisfiable\nA ⇒ B ≡ ¬A ∨ B ≡ ¬B ⇒ ¬A        False ⊨ anything, anything ⊨ True")}<p>Drop a conjunct: entailment kept. Drop a disjunct: not kept. Look for a counterexample row.</p>`],
    ["Probability", `${K.f("P(a|b) = P(a,b)/P(b)    P(a|b) = P(b|a)P(a)/P(b)\nP(b) = P(b|a)P(a) + P(b|¬a)P(¬a)\nindependent: P(a,b) = P(a)P(b)")}`],
    ["Bayes nets", `${K.f("P(x1..xn) = Π P(xi | parents(Xi))\nP(X|e) = α Σ_hidden P(X, e, hidden)\nparams: Σ 2^(#parents)")}<p>Markov blanket = parents + children + children's other parents.</p>`],
    ["HMM", `${K.f("predict: P(x_t+1|e1:t) = Σ P(x_t+1|x_t) P(x_t|e1:t)\nupdate:  P(x_t+1|e1:t+1) = α P(e_t+1|x_t+1) · predict\nsmooth:  P(x_k|e1:t) = α f1:k × b_k+1:t, b = Σ P(e|x') b' P(x'|x)")}<p>Multiple sensors: multiply their likelihoods.</p>`],
    ["MDP", `${K.f("move: 0.8 intended, 0.1 each perpendicular, wall → stay\nU = Σ γ^t R(s_t)     U(s) = R(s) + γ max_a Σ P(s'|s,a) U(s')")}`],
  ];

  const hub = (main) => {
    GR.state.pathLast = GR.state.pathLast || "aix";
    const d = done(), all = C.nodes, n = all.filter((x) => d[x.id]).length, probs = all.filter((x) => x.kind === "pr"), pd = probs.filter((x) => d[x.id]).length;
    const ms = EXAM - Date.now(), days = Math.ceil(ms / 864e5), hrs = Math.max(0, Math.floor(ms / 36e5)), di = dayIdx(), nx = nextUp();
    const count = ms > 0 ? (days > 1 ? `<b>${days}</b><span>days to exam 1<br>Mon 7 Dec, 10:00, Arken Armfelt</span>` : `<b>${hrs}h</b><span>to exam 1<br>Mon 7 Dec, 10:00</span>`) : RETAKE > Date.now() ? `<b>${Math.ceil((RETAKE - Date.now()) / 864e5)}</b><span>days to exam 2<br>Wed 16 Dec, 14:30</span>` : `<b>Done</b><span>Both exam dates have passed.</span>`;
    const chip = (x) => `<a href="${href(x)}" class="${d[x.id] ? "done" : ""}" title="${E(x.title)}">${KN[x.kind] || "Session"}<em>${E(x.title.replace(/^(Drill|Assignment problem|Learn): /, "").replace(/: topic test$/, ""))}</em></a>`;
    main.innerHTML = `<div class="exh">
      <header class="hero"><div><h1>AA AI EXAM</h1><p class="lead">Every problem type from assignments 1–5, rebuilt so the numbers change each run: A* traces, game trees, arc consistency, entailment, Bayes, enumeration, filtering, grid worlds. Open sessions in any order, and there are no lives to lose.</p>
        <div class="exh-row">${nx ? `<a class="btn primary" href="${href(nx)}">${n ? "Continue" : "Start"}: ${E(nx.title)}</a>` : ""}<a class="btn" href="${href(byTitle("Mock exam A"))}">Take a mock exam</a><a class="btn" href="${href(byTitle("Lightning round: true or false"))}">Lightning true/false</a></div></div>
        <div class="exh-count">${count}</div></header>
      <dl class="prg-stats" style="--pc:var(--or)"><div><dt>Sessions</dt><dd class="num">${n}<small>/${all.length}</small></dd></div><div><dt>Assignment problems</dt><dd class="num">${pd}<small>/${probs.length}</small></dd></div><div><dt>Topics</dt><dd class="num">${C.units.length}</dd></div></dl>
      <h2 class="exh-h">Six days, one plan</h2>
      <div class="exh-days">${PLAN.map((p, i) => { const ns = p.u.flatMap(unitNodes), f = ns.filter((x) => d[x.id]).length; return `<section class="exh-day ${i === di ? "today" : ""}"><h3>${i === di ? "Today · " : ""}${p.d}: ${p.t}</h3><p class="dd">${f}/${ns.length} done · ${E(p.tip)}</p><ul>${ns.map((x) => `<li><a href="${href(x)}" class="${d[x.id] ? "done" : ""}"><span>${E(x.title)}</span><span class="st">${d[x.id] ? (x.kind === "test" || x.kind === "pr" ? Math.round((d[x.id].bestAcc ?? d[x.id].acc) * 100) + "%" : "Done") : KN[x.kind]}</span></a></li>`).join("")}</ul></section>`; }).join("")}
        <section class="exh-day ${di >= 6 ? "today" : ""}"><h3>Mon 7 Dec: exam day</h3><p class="dd">Exam 1 at 10:00 (Arken Armfelt A102). Retake Wed 16 Dec, 14:30.</p><ul><li><a href="#/exam" data-sheet="1"><span>Read the cheat sheet (bottom of this page)</span><span class="st">5 min</span></a></li><li><a href="${href(byTitle("Lightning round: true or false"))}"><span>One lightning round to warm up</span><span class="st">Drill</span></a></li></ul></section></div>
      <h2 class="exh-h">Topics</h2>
      <div class="exh-topics">${C.units.map((u) => { const ns = unitNodes(u.i), f = ns.filter((x) => d[x.id]).length; return `<section class="exh-t"><h3>${E(u.title)}</h3><p>${E(u.sub)}</p><div class="bar"><i style="width:${(f / ns.length) * 100}%"></i></div><div class="exh-ses">${ns.map(chip).join("")}</div></section>`; }).join("")}</div>
      <h2 class="exh-h" id="exh-sheet">Cheat sheet</h2>
      <div class="exh-sheet">${SHEET.map(([t, b]) => `<details><summary>${t}</summary>${b}</details>`).join("")}</div></div>`;
  };
  GR.routes = GR.routes || {};
  GR.routes.exam = hub;
  const orig = GR.routes.path;
  GR.routes.path = (main, cid) => (cid === "aix" ? hub(main) : orig(main, cid));
})();
