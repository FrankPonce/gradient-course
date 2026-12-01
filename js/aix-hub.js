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
  ].concat(U.walk.map((w) => ({ title: `Step by step: ${w.a}`, sub: w.sub, noTest: true, walk: true, lessons: w.lessons.map((l) => L(l.title, l.cards)) })));
  GR.course("aix", { title: "AA AI EXAM", short: "AA AI EXAM", color: "#D02A34", blurb: "Every assignment problem type from the course, rebuilt with new numbers each run.", units, free: true, noLives: true });
  const C = GR.courses.aix;
  C.nodes.forEach((n) => { if (n.kind === "test") n.title = `${C.units[n.unit].title}: topic test`; });
  const byTitle = (t) => C.nodes.find((n) => n.title === t);

  /* ---------- 6-day plan (exam 1: Mon 7 Dec 2026, 10:00) ---------- */
  const EXAM = new Date(2026, 11, 7, 10, 0), RETAKE = new Date(2026, 11, 16, 14, 30), START = new Date(2026, 11, 1);
  const unitNodes = (ui) => C.nodes.filter((n) => n.unit === ui);
  /* each day: topic units, then the matching assignment walkthroughs (w = walkthrough title prefixes) */
  const PLAN = [
    { d: "Tue 1 Dec", t: "Search", u: [0, 1], w: ["A1 Q1", "A1 Q2", "A1 Q3", "A1 Q4"], tip: "Do both A* learns, then run the Romania problem until you're getting it right on the first try." },
    { d: "Wed 2 Dec", t: "Games and local search", u: [2, 3], w: ["A1 Q5", "A2 Q1", "A2 Q5"], tip: "Game trees come up every exam. Do the tree problem at least three times: left-to-right and right-to-left pruning." },
    { d: "Thu 3 Dec", t: "CSPs and logic", u: [4, 5], w: ["A2 Q3", "A2 Q4", "A3 Q1", "A3 Q2"], tip: "Arc consistency vs. forward checking is the classic trap. Know which one looks at pairs of unassigned variables." },
    { d: "Fri 4 Dec", t: "Probability and Bayes nets", u: [6, 7], w: ["A3 Q4", "A3 Q5", "A3 Q6", "A4 Q1", "A4 Q5"], tip: "Practice enumeration until the sums feel mechanical. Write out every term." },
    { d: "Sat 5 Dec", t: "Time, MDPs and NLP", u: [8, 9, 10], w: ["A5 Q1", "A5 Q2"], tip: "Filtering is always predict, then update. Grid world: push the distribution one action at a time." },
    { d: "Sun 6 Dec", t: "Mock exams", u: [11], w: [], tip: "Take mock A, review the misses, then redo the topic tests for your weakest two topics." },
  ];
  const walkNodes = C.nodes.filter((n) => C.units[n.unit].walk);
  const dayNodes = (p) => p.u.flatMap(unitNodes).concat(p.w.flatMap((w) => walkNodes.filter((n) => n.title.startsWith(w + " ") || n.title.startsWith(w + ":") || n.title.startsWith(w + "–"))));
  const dayIdx = () => Math.floor((Date.now() - START.getTime()) / 864e5);
  const done = () => (GR.state.path && GR.state.path.aix && GR.state.path.aix.done) || {};
  const href = (n) => `#/learn/aix/${n.id}`;
  const KN = { learn: "Learn", drill: "Drill", pr: "Problem", test: "Test" };
  const nextUp = () => { const d = done(), di = Math.max(0, Math.min(PLAN.length - 1, dayIdx())); const pool = PLAN.slice(di).concat(PLAN.slice(0, di)).flatMap(dayNodes); return pool.find((n) => !d[n.id]) || null; };

  const SHEET = [
    ["Search", `${K.D`\begin{array}{lll} \textbf{BFS} & \text{FIFO} & \text{complete; optimal if step costs equal; } O(b^d)\\ \textbf{DFS} & \text{LIFO} & \text{not complete or optimal; } O(bm) \text{ space}\\ \textbf{UCS} & g(n) & \text{optimal; } = \text{A}^* \text{ with } h = 0\\ \textbf{Greedy} & h(n) & \text{not complete or optimal}\\ \textbf{A}^* & g(n)+h(n) & \text{optimal if } h \text{ admissible (tree) / consistent (graph)} \end{array}` + K.D`f(n) = (2-w)\,g(n) + w\,h(n): \quad w{=}0 \text{ UCS},\ w{=}1\ \text{A}^*,\ w{=}2 \text{ greedy; optimal for } 0 \le w \le 1`}<p>A* traces: tree search, every neighbor (even the parent), goal test on <b>expansion</b>.</p>`],
    ["Games", `${K.D`\begin{aligned} \textbf{MAX:}\ \ & v \leftarrow \max(v, \text{child}), && \text{if } v \ge \beta \text{ prune}, && \alpha \leftarrow \max(\alpha, v)\\ \textbf{MIN:}\ \ & v \leftarrow \min(v, \text{child}), && \text{if } v \le \alpha \text{ prune}, && \beta \leftarrow \min(\beta, v) \end{aligned}`}<p>Alpha-beta = same value as minimax. Pruning depends on child order; best case O(b<sup>m/2</sup>).</p>`],
    ["Local search", `${K.D`P(\text{accept worse}) = e^{\Delta E/T}: \quad T \to 0 \Rightarrow \text{hill climbing}, \quad T = \infty \Rightarrow \text{random walk}, \qquad P_{\text{GA}}(i) = \frac{f(i)}{\sum_j f(j)}`}<p>Beam k = 1 → hill climbing; unlimited beam from one start → BFS. GA with N = 1 → random walk.</p>`],
    ["CSP", `<p>X, D, C. Unary constraints shrink domains; binary constraints are graph edges. FC: after assigning X, prune X's neighbors only. AC-3: every arc, re-queue on change, also between unassigned variables. With ≠ constraints AC prunes only around singleton domains.</p>`],
    ["Logic", `${K.D`\begin{gathered} \alpha\models\beta \iff M(\alpha)\subseteq M(\beta) \iff \alpha\land\lnot\beta \text{ unsatisfiable}\\ A\Rightarrow B \equiv \lnot A \lor B \equiv \lnot B \Rightarrow \lnot A, \qquad \text{False} \models \text{anything}, \quad \text{anything} \models \text{True} \end{gathered}`}<p>Drop a conjunct: entailment kept. Drop a disjunct: not kept. Look for a counterexample row.</p>`],
    ["Probability", `${K.D`\begin{gathered} P(a\mid b) = \frac{P(a,b)}{P(b)} = \frac{P(b\mid a)\,P(a)}{P(b)}, \qquad P(b) = P(b\mid a)P(a) + P(b\mid\lnot a)P(\lnot a)\\ \text{independent: } P(a,b) = P(a)\,P(b) \end{gathered}`}`],
    ["Bayes nets", `${K.D`\begin{gathered} P(x_1,\dots,x_n) = \prod_i P\big(x_i\mid\text{parents}(X_i)\big), \qquad \mathbf{P}(X\mid e) = \alpha\sum_{y}\mathbf{P}(X,e,y)\\ \#\text{numbers} = \sum_i 2^{|\text{parents}(X_i)|} \end{gathered}`}<p>Markov blanket = parents + children + children's other parents.</p>`],
    ["HMM", `${K.D`\begin{aligned} \text{predict: } \mathbf{P}(X_{t+1}\mid e_{1:t}) &= \sum\nolimits_{x_t}\mathbf{P}(X_{t+1}\mid x_t)\,P(x_t\mid e_{1:t})\\ \text{update: } \mathbf{P}(X_{t+1}\mid e_{1:t+1}) &= \alpha\,\mathbf{P}(e_{t+1}\mid X_{t+1})\,\mathbf{P}(X_{t+1}\mid e_{1:t})\\ \text{smooth: } \mathbf{P}(X_k\mid e_{1:t}) &= \alpha\,\mathbf{f}_{1:k}\times\mathbf{b}_{k+1:t} \end{aligned}`}<p>Multiple sensors: multiply their likelihoods.</p>`],
    ["MDP", `${K.D`\begin{gathered} 0.8 \text{ intended},\ 0.1 \text{ each perpendicular},\ \text{wall} \Rightarrow \text{stay}\\ U = \sum_t \gamma^t R(s_t), \qquad U(s) = R(s) + \gamma\max_a\sum_{s'}P(s'\mid s,a)\,U(s') \end{gathered}`}`],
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
      <dl class="prg-stats" style="--pc:var(--or)"><div><dt>Sessions</dt><dd class="num">${n}<small>/${all.length}</small></dd></div><div><dt>Assignment problems</dt><dd class="num">${pd}<small>/${probs.length}</small></dd></div><div><dt>Walkthroughs</dt><dd class="num">${walkNodes.filter((x) => d[x.id]).length}<small>/${walkNodes.length}</small></dd></div></dl>
      <h2 class="exh-h">Step by step: the assignments</h2><p class="lead" style="margin-top:0">One lesson per assignment question. Each card is one step of the written solution, with a “your turn” check at the end.</p>
      <div class="exh-days">${C.units.filter((u) => u.walk).map((u) => { const ns = unitNodes(u.i), f = ns.filter((x) => d[x.id]).length; return `<section class="exh-day"><h3>${E(u.title.replace("Step by step: ", ""))}</h3><p class="dd">${f}/${ns.length} done · ${E(u.sub)}</p><ul>${ns.map((x) => `<li><a href="${href(x)}" class="${d[x.id] ? "done" : ""}"><span>${E(x.title)}</span><span class="st">${d[x.id] ? "Done" : (Array.isArray(x.cards) ? x.cards.length : "") + " steps"}</span></a></li>`).join("")}</ul></section>`; }).join("")}</div>
      <h2 class="exh-h">Six days, one plan</h2>
      <div class="exh-days">${PLAN.map((p, i) => { const ns = dayNodes(p), f = ns.filter((x) => d[x.id]).length; return `<section class="exh-day ${i === di ? "today" : ""}"><h3>${i === di ? "Today · " : ""}${p.d}: ${p.t}</h3><p class="dd">${f}/${ns.length} done · ${E(p.tip)}</p><ul>${ns.map((x) => `<li><a href="${href(x)}" class="${d[x.id] ? "done" : ""}"><span>${E(x.title)}</span><span class="st">${d[x.id] ? (x.kind === "test" || x.kind === "pr" ? Math.round((d[x.id].bestAcc ?? d[x.id].acc) * 100) + "%" : "Done") : C.units[x.unit].walk ? "Steps" : KN[x.kind]}</span></a></li>`).join("")}</ul></section>`; }).join("")}
        <section class="exh-day ${di >= 6 ? "today" : ""}"><h3>Mon 7 Dec: exam day</h3><p class="dd">Exam 1 at 10:00 (Arken Armfelt A102). Retake Wed 16 Dec, 14:30.</p><ul><li><a href="#/exam" data-sheet="1"><span>Read the cheat sheet (bottom of this page)</span><span class="st">5 min</span></a></li><li><a href="${href(byTitle("Lightning round: true or false"))}"><span>One lightning round to warm up</span><span class="st">Drill</span></a></li></ul></section></div>
      <h2 class="exh-h">Topics</h2>
      <div class="exh-topics">${C.units.filter((u) => !u.walk).map((u) => { const ns = unitNodes(u.i), f = ns.filter((x) => d[x.id]).length; return `<section class="exh-t"><h3>${E(u.title)}</h3><p>${E(u.sub)}</p><div class="bar"><i style="width:${(f / ns.length) * 100}%"></i></div><div class="exh-ses">${ns.map(chip).join("")}</div></section>`; }).join("")}</div>
      <h2 class="exh-h" id="exh-sheet">Cheat sheet</h2>
      <div class="exh-sheet">${SHEET.map(([t, b]) => `<details><summary>${t}</summary>${b}</details>`).join("")}</div></div>`;
    GR.typeset(main);
  };
  GR.routes = GR.routes || {};
  GR.routes.exam = hub;
  const orig = GR.routes.path;
  GR.routes.path = (main, cid) => (cid === "aix" ? hub(main) : orig(main, cid));
})();
