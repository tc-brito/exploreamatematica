(() => {
  // outputs/exploracao-matematica/assets/view-tools.js
  var expandIcon = `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 4H4v5m11-5h5v5M4 15v5h5m11-5v5h-5"/></svg>`;
  var collapseIcon = `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9h5V4m11 5h-5V4M4 15h5v5m11-5h-5v5"/></svg>`;
  var expandButton = () => `<button id="expand-stage" title="Expandir visualiza\xE7\xE3o" aria-label="Expandir visualiza\xE7\xE3o" aria-pressed="false">${expandIcon}</button>`;
  function bindExpandedView(target, button2, options = {}) {
    let active = !!options.initialExpanded, previous = null;
    if (active) {
      target.classList.add("expanded-visual");
      document.body.classList.add("visual-expanded");
      button2.innerHTML = collapseIcon;
      button2.title = "Recolher visualiza\xE7\xE3o (Esc)";
      button2.setAttribute("aria-label", button2.title);
      button2.setAttribute("aria-pressed", "true");
    }
    const finish = () => {
      active = false;
      target.classList.remove("expanded-visual");
      document.body.classList.remove("visual-expanded");
      button2.innerHTML = expandIcon;
      button2.title = "Expandir visualiza\xE7\xE3o";
      button2.setAttribute("aria-label", button2.title);
      button2.setAttribute("aria-pressed", "false");
      if (previous?.isConnected) previous.focus({ preventScroll: true });
    };
    const close = async () => {
      if (document.fullscreenElement === target)
        await document.exitFullscreen().catch(() => {
        });
      finish();
    };
    button2.onclick = async () => {
      if (active) {
        await close();
        return;
      }
      previous = document.activeElement;
      active = true;
      target.classList.add("expanded-visual");
      document.body.classList.add("visual-expanded");
      button2.innerHTML = collapseIcon;
      button2.title = "Recolher visualiza\xE7\xE3o (Esc)";
      button2.setAttribute("aria-label", button2.title);
      button2.setAttribute("aria-pressed", "true");
      button2.focus({ preventScroll: true });
      try {
        if (target.requestFullscreen && window.matchMedia("(min-width: 700px)").matches)
          await target.requestFullscreen();
      } catch {
      }
    };
    const changed = () => {
      if (active && !document.fullscreenElement) finish();
    };
    const key = (e) => {
      if (!active || target.querySelector("dialog[open]")) return;
      if (e.key === "Escape") {
        e.preventDefault();
        e.stopImmediatePropagation();
        if (options.onEscape?.()) return;
        close();
      }
      if (e.key === "Tab") {
        const items = [
          ...target.querySelectorAll('button:not([disabled]),input:not([disabled]),select:not([disabled]),summary,[tabindex="0"]')
        ].filter((el) => el.getClientRects().length);
        const first = items[0], last = items.at(-1);
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last?.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first?.focus();
        }
      }
    };
    document.addEventListener("fullscreenchange", changed);
    document.addEventListener("keydown", key, true);
    return () => {
      document.removeEventListener("fullscreenchange", changed);
      document.removeEventListener("keydown", key, true);
      if (active && !options.preserveOnCleanup?.()) close();
    };
  }
  function initContrast() {
    const button2 = document.querySelector("#contrast-toggle");
    const set = (enabled) => {
      document.documentElement.classList.toggle("high-contrast", enabled);
      button2.setAttribute("aria-pressed", String(enabled));
      button2.title = enabled ? "Desativar tema escuro Bloomberg" : "Ativar tema escuro Bloomberg";
      button2.setAttribute("aria-label", button2.title);
      try {
        localStorage.setItem("explore-high-contrast", String(enabled));
      } catch {
      }
    };
    let saved = false;
    try {
      saved = localStorage.getItem("explore-high-contrast") === "true";
    } catch {
    }
    set(saved);
    button2.onclick = () => set(!document.documentElement.classList.contains("high-contrast"));
  }
  function initDesktopViewportTools() {
    const media = matchMedia("(min-width: 901px) and (pointer: fine)"), original = /* @__PURE__ */ new Map();
    const paths = { minus: "M5 12h14", plus: "M5 12h14M12 5v14", reset: "M4 5v6h6M4 11a8 8 0 1 1 1 7" };
    const update = () => {
      for (const [button2, html] of original) if (!button2.isConnected) original.delete(button2);
      else if (!media.matches) {
        button2.innerHTML = html;
        original.delete(button2);
      }
      const reset = document.querySelector("#graph-reset"), plus = document.querySelector("#graph-plus"), expand = document.querySelector(".function-lab #expand-stage");
      if (!media.matches) {
        document.querySelector("#desktop-camera-reset")?.remove();
        if (reset && plus && reset.nextElementSibling !== plus) plus.before(reset);
        return;
      }
      if (reset && expand && reset.nextElementSibling !== expand) expand.before(reset);
      const geometryTools = document.querySelector(".geometry-workbench .studio-toolbar>div");
      if (geometryTools && !geometryTools.querySelector("#desktop-camera-reset")) {
        const button2 = document.createElement("button");
        button2.id = "desktop-camera-reset";
        button2.title = "Restaurar visualiza\xE7\xE3o";
        button2.setAttribute("aria-label", button2.title);
        button2.textContent = "Restaurar";
        button2.onclick = () => document.querySelector("#restore-view")?.click();
        geometryTools.querySelector("#expand-stage")?.before(button2);
      }
      for (const button2 of document.querySelectorAll(".studio-toolbar button")) {
        const kind = /zoom-out|graph-minus/.test(button2.id) ? "minus" : /zoom-in|graph-plus/.test(button2.id) ? "plus" : ["graph-reset", "desktop-camera-reset"].includes(button2.id) ? "reset" : null;
        if (!kind || original.has(button2)) continue;
        original.set(button2, button2.innerHTML);
        button2.innerHTML = `<svg class="viewport-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[kind]}"/></svg>`;
      }
    };
    media.addEventListener("change", update);
    new MutationObserver(update).observe(document.querySelector("#main"), { childList: true, subtree: true });
    update();
  }

  // outputs/exploracao-matematica/assets/math.js
  var choose = (n, k) => {
    if (k < 0 || k > n) return 0;
    let r = 1;
    for (let i = 1; i <= Math.min(k, n - k); i++) r = r * (n - i + 1) / i;
    return Math.round(r);
  };
  var binomial = (n, p) => Array.from(
    { length: n + 1 },
    (_, k) => choose(n, k) * p ** k * (1 - p) ** (n - k)
  );
  function statistics(values, sample = false) {
    if (!values.length || values.some((x) => !Number.isFinite(x)))
      throw Error("Informe ao menos um n\xFAmero finito.");
    const sorted = [...values].sort((a, b) => a - b), n = values.length, mean = values.reduce((a, b) => a + b, 0) / n, median = n % 2 ? sorted[(n - 1) / 2] : (sorted[n / 2 - 1] + sorted[n / 2]) / 2;
    const frequencies = /* @__PURE__ */ new Map();
    values.forEach((v2) => frequencies.set(v2, (frequencies.get(v2) || 0) + 1));
    const max = Math.max(...frequencies.values());
    const variance = sample && n < 2 ? null : values.reduce((s, x) => s + (x - mean) ** 2, 0) / (sample ? n - 1 : n);
    return {
      n,
      mean,
      median,
      modes: max === 1 ? [] : [...frequencies].filter(([, v2]) => v2 === max).map(([k]) => k).sort((a, b) => a - b),
      variance,
      std: variance === null ? null : Math.sqrt(variance),
      range: sorted[n - 1] - sorted[0],
      min: sorted[0],
      max: sorted[n - 1],
      sorted,
      frequencies
    };
  }
  function parseData(text) {
    const tokens = text.trim().split(/[;\s]+/).filter(Boolean);
    if (!tokens.length || tokens.length > 500)
      throw Error(
        "Use de 1 a 500 valores, separados por espa\xE7o ou ponto e v\xEDrgula."
      );
    const values = tokens.map((t) => Number(t.replace(",", ".")));
    if (values.some((v2) => !Number.isFinite(v2) || Math.abs(v2) > 1e9))
      throw Error(
        "Use apenas n\xFAmeros entre \u22121 bilh\xE3o e 1 bilh\xE3o. Exemplo: 4; 5,5; 7."
      );
    return values;
  }
  function conditional(a, b, c, d) {
    const total = a + b + c + d;
    return {
      total,
      pa: total ? (a + b) / total : null,
      pb: total ? (a + c) / total : null,
      pab: total ? a / total : null,
      paGivenB: a + c ? a / (a + c) : null,
      pbGivenA: a + b ? a / (a + b) : null
    };
  }
  function solidMetrics(type, a, h, b) {
    let area, volume, formulaA, formulaV, vertices2 = null, edges = null, faces = null, g = null;
    if (type === "cubo") {
      area = 6 * a * a;
      volume = a ** 3;
      formulaA = "6a\xB2";
      formulaV = "a\xB3";
      vertices2 = 8;
      edges = 12;
      faces = 6;
    }
    if (type === "prisma") {
      area = 2 * (a * b + a * h + b * h);
      volume = a * b * h;
      formulaA = "2(ab + ah + bh)";
      formulaV = "abh";
      vertices2 = 8;
      edges = 12;
      faces = 6;
    }
    if (type === "piramide") {
      g = Math.hypot(h, a / 2);
      area = a * a + 2 * a * g;
      volume = a * a * h / 3;
      formulaA = "a\xB2 + 2a\u2113";
      formulaV = "a\xB2h / 3";
      vertices2 = 5;
      edges = 8;
      faces = 5;
    }
    if (type === "cilindro") {
      area = 2 * Math.PI * a * (a + h);
      volume = Math.PI * a * a * h;
      formulaA = "2\u03C0r(r + h)";
      formulaV = "\u03C0r\xB2h";
      g = h;
    }
    if (type === "cone") {
      g = Math.hypot(a, h);
      area = Math.PI * a * (a + g);
      volume = Math.PI * a * a * h / 3;
      formulaA = "\u03C0r(r + g)";
      formulaV = "\u03C0r\xB2h / 3";
    }
    if (type === "esfera") {
      area = 4 * Math.PI * a * a;
      volume = 4 * Math.PI * a ** 3 / 3;
      formulaA = "4\u03C0r\xB2";
      formulaV = "4\u03C0r\xB3 / 3";
    }
    return { area, volume, formulaA, formulaV, vertices: vertices2, edges, faces, g };
  }
  function mesh(type, a, h, b) {
    if (type === "cubo" || type === "prisma") {
      let x = a / 2, y = (type === "cubo" ? a : h) / 2, z = (type === "cubo" ? a : b) / 2;
      return {
        vertices: [
          [-x, -y, -z],
          [x, -y, -z],
          [x, y, -z],
          [-x, y, -z],
          [-x, -y, z],
          [x, -y, z],
          [x, y, z],
          [-x, y, z]
        ],
        faces: [
          [0, 1, 2, 3],
          [4, 7, 6, 5],
          [0, 4, 5, 1],
          [3, 2, 6, 7],
          [0, 3, 7, 4],
          [1, 5, 6, 2]
        ],
        poly: true
      };
    }
    if (type === "piramide")
      return {
        vertices: [
          [-a / 2, -h / 2, -a / 2],
          [a / 2, -h / 2, -a / 2],
          [a / 2, -h / 2, a / 2],
          [-a / 2, -h / 2, a / 2],
          [0, h / 2, 0]
        ],
        faces: [
          [0, 3, 2, 1],
          [0, 1, 4],
          [1, 2, 4],
          [2, 3, 4],
          [3, 0, 4]
        ],
        poly: true
      };
    const vertices2 = [], faces = [], N = 64;
    if (type === "esfera") {
      const rows = 24;
      for (let j = 0; j <= rows; j++)
        for (let i = 0; i < N; i++) {
          const t = Math.PI * j / rows, p = 2 * Math.PI * i / N;
          vertices2.push([
            a * Math.sin(t) * Math.cos(p),
            a * Math.cos(t),
            a * Math.sin(t) * Math.sin(p)
          ]);
        }
      for (let j = 0; j < rows; j++)
        for (let i = 0; i < N; i++)
          faces.push([
            j * N + i,
            j * N + (i + 1) % N,
            (j + 1) * N + (i + 1) % N,
            (j + 1) * N + i
          ]);
      return { vertices: vertices2, faces, poly: false };
    }
    for (let i = 0; i < N; i++)
      vertices2.push([
        a * Math.cos(2 * Math.PI * i / N),
        -h / 2,
        a * Math.sin(2 * Math.PI * i / N)
      ]);
    faces.push(Array.from({ length: N }, (_, i) => N - 1 - i));
    if (type === "cone") {
      vertices2.push([0, h / 2, 0]);
      for (let i = 0; i < N; i++) faces.push([i, (i + 1) % N, N]);
    } else {
      for (let i = 0; i < N; i++)
        vertices2.push([
          a * Math.cos(2 * Math.PI * i / N),
          h / 2,
          a * Math.sin(2 * Math.PI * i / N)
        ]);
      faces.push(Array.from({ length: N }, (_, i) => N + i));
      for (let i = 0; i < N; i++)
        faces.push([i, (i + 1) % N, N + (i + 1) % N, N + i]);
    }
    return { vertices: vertices2, faces, poly: false };
  }

  // outputs/exploracao-matematica/assets/geometry-model.js
  var SOLID_NAMES = {
    cubo: "Cubo",
    prisma: "Prisma retangular",
    piramide: "Pir\xE2mide quadrangular",
    cilindro: "Cilindro",
    cone: "Cone",
    esfera: "Esfera"
  };
  var FACE_COLORS = [
    "#c5d9b0",
    "#8fb28b",
    "#d7e3c2",
    "#a8c99f",
    "#c4d5ad",
    "#e1e9cf"
  ];
  var add = (a, b) => a.map((v2, i) => v2 + b[i]);
  var norm = (v2) => Math.hypot(...v2);
  var scale = (v2, k) => v2.map((x) => x * k);
  var cross = (a, b) => [
    a[1] * b[2] - a[2] * b[1],
    a[2] * b[0] - a[0] * b[2],
    a[0] * b[1] - a[1] * b[0]
  ];
  function area3D(points) {
    let result = 0;
    for (let i = 1; i < points.length - 1; i++)
      result += norm(
        cross(
          add(points[i], scale(points[0], -1)),
          add(points[i + 1], scale(points[0], -1))
        )
      ) / 2;
    return result;
  }
  var CAMERA_VIEWS = {
    perspective: { label: "Perspectiva 3D", rx: 0.38, ry: 0.56 },
    front: { label: "Frontal", rx: 0, ry: 0 },
    right: { label: "Lateral direita", rx: 0, ry: -Math.PI / 2 },
    left: { label: "Lateral esquerda", rx: 0, ry: Math.PI / 2 },
    top: { label: "Superior", rx: Math.PI / 2, ry: 0 },
    bottom: { label: "Inferior", rx: -Math.PI / 2, ry: 0 },
    back: { label: "Traseira", rx: 0, ry: Math.PI }
  };
  function defaultGeometry() {
    return {
      type: "cubo",
      a: 4,
      h: 6,
      b: 3,
      frustum: false,
      top: 2,
      faces: false,
      edges: false,
      vertices: false,
      measure: false,
      guide: false,
      diagonal: false,
      triangleApothem: false,
      triangleEdge: false,
      view: "solid",
      camera: "perspective",
      opening: 0,
      cut: 60,
      separation: 0,
      revolution: 0,
      axis: "y",
      part: "whole",
      capHeight: 2,
      wedge: 90,
      rx: 0.38,
      ry: 0.56,
      zoom: 1
    };
  }
  var face = (points, i = 0, extra = {}) => ({
    points,
    color: FACE_COLORS[i % 6],
    ...extra
  });
  function cuboidNet(a, h, b, t) {
    const q = t * Math.PI / 2, C = Math.cos(q), S = Math.sin(q), base = [
      [-a / 2, 0, -b / 2],
      [a / 2, 0, -b / 2],
      [a / 2, 0, b / 2],
      [-a / 2, 0, b / 2]
    ], north = (u, v2) => [u, v2 * C, -b / 2 - v2 * S], south = (u, v2) => [u, v2 * C, b / 2 + v2 * S], west = (u, v2) => [-a / 2 - v2 * S, v2 * C, u], east = (u, v2) => [a / 2 + v2 * S, v2 * C, u], panel = (fn, w) => [
      fn(-w / 2, 0),
      fn(w / 2, 0),
      fn(w / 2, h),
      fn(-w / 2, h)
    ], top = (u, v2) => [
      u,
      h * C + v2 * Math.sin(2 * q),
      -b / 2 - h * S + v2 * Math.cos(2 * q)
    ];
    return [
      face(base, 0),
      face(panel(north, a), 1),
      face(panel(south, a), 2),
      face(panel(west, b), 3),
      face(panel(east, b), 4),
      face([top(-a / 2, 0), top(a / 2, 0), top(a / 2, b), top(-a / 2, b)], 5)
    ];
  }
  function pyramidNet(a, h, t) {
    const q = (Math.PI - Math.atan2(h, a / 2)) * t, C = Math.cos(q), S = Math.sin(q), v2 = h * C + a / 2 * S, w = h * S - a / 2 * C;
    return [
      face(
        [
          [-a / 2, 0, -a / 2],
          [a / 2, 0, -a / 2],
          [a / 2, 0, a / 2],
          [-a / 2, 0, a / 2]
        ],
        0
      ),
      face(
        [
          [-a / 2, 0, -a / 2],
          [a / 2, 0, -a / 2],
          [0, v2, -a / 2 - w]
        ],
        1
      ),
      face(
        [
          [a / 2, 0, -a / 2],
          [a / 2, 0, a / 2],
          [a / 2 + w, v2, 0]
        ],
        2
      ),
      face(
        [
          [a / 2, 0, a / 2],
          [-a / 2, 0, a / 2],
          [0, v2, a / 2 + w]
        ],
        3
      ),
      face(
        [
          [-a / 2, 0, a / 2],
          [-a / 2, 0, -a / 2],
          [-a / 2 - w, v2, 0]
        ],
        4
      )
    ];
  }
  function cylinderNet(r, h, t, N = 80) {
    const k = (1 - t) / r, bend = (s) => Math.abs(k) < 1e-8 ? [s, 0] : [Math.sin(k * s) / k, (Math.cos(k * s) - 1) / k], result = [], q = t * Math.PI / 2;
    for (let i = 0; i < N; i++) {
      let p = bend(-Math.PI * r + 2 * Math.PI * r * i / N), n = bend(-Math.PI * r + 2 * Math.PI * r * (i + 1) / N);
      result.push(
        face(
          [
            [p[0], 0, p[1]],
            [n[0], 0, n[1]],
            [n[0], h, n[1]],
            [p[0], h, p[1]]
          ],
          2,
          { smooth: true }
        )
      );
    }
    for (let side of [-1, 1]) {
      let pts = [];
      for (let i = 0; i < N; i++) {
        const angle = 2 * Math.PI * i / N, x = r * Math.sin(angle), z = r * (Math.cos(angle) - 1);
        pts.push([
          x,
          (side === 1 ? h : 0) - side * z * Math.sin(q),
          z * Math.cos(q)
        ]);
      }
      result.push(face(pts, side === 1 ? 1 : 0));
    }
    return result;
  }
  function coneNet(r, h, t, N = 96) {
    let g = Math.hypot(r, h), alpha = Math.asin(r / g), beta = alpha + (Math.PI / 2 - alpha) * t, phi2 = 2 * Math.PI * Math.sin(alpha) / Math.sin(beta), base = (i) => [
      g * Math.sin(beta) * Math.sin(-phi2 / 2 + phi2 * i / N),
      0,
      g * Math.sin(beta) * Math.cos(-phi2 / 2 + phi2 * i / N)
    ], apex = [0, g * Math.cos(beta), 0], result = [];
    for (let i = 0; i < N; i++)
      result.push(face([apex, base(i), base(i + 1)], 2, { smooth: true }));
    const q = Math.PI * t, pts = [];
    for (let i = 0; i < N; i++) {
      let angle = 2 * Math.PI * i / N, z = r * (Math.cos(angle) - 1);
      pts.push([
        r * Math.sin(angle),
        -z * Math.sin(q),
        g * Math.sin(beta) + z * Math.cos(q)
      ]);
    }
    result.push(face(pts, 1));
    return result;
  }
  function capMetrics(r, h) {
    const curved = 2 * Math.PI * r * h, base = Math.PI * (2 * r * h - h * h), volume = Math.PI * h * h * (r - h / 3);
    return {
      curved,
      base,
      total: curved + base,
      volume,
      baseRadius: Math.sqrt(Math.max(0, 2 * r * h - h * h))
    };
  }
  function wedgeMetrics(r, degrees) {
    const fraction = degrees / 360, curved = fraction * 4 * Math.PI * r * r, cut = degrees > 0 && degrees < 360 ? Math.PI * r * r : 0;
    return {
      curved,
      cut,
      total: curved + cut,
      volume: fraction * 4 * Math.PI * r ** 3 / 3
    };
  }
  function sphericalCap(r, h, N = 64, rows = 26) {
    const limit = Math.acos(Math.max(-1, Math.min(1, (r - h) / r))), p = (j, i) => {
      let t = limit * j / rows, a = 2 * Math.PI * i / N;
      return [
        r * Math.sin(t) * Math.cos(a),
        r * Math.cos(t),
        r * Math.sin(t) * Math.sin(a)
      ];
    }, out = [];
    for (let j = 0; j < rows; j++)
      for (let i = 0; i < N; i++)
        out.push(
          face([p(j, i), p(j, i + 1), p(j + 1, i + 1), p(j + 1, i)], 2, {
            smooth: true
          })
        );
    if (h > 0 && h < 2 * r)
      out.push(
        face(
          Array.from({ length: N }, (_, i) => p(rows, i)),
          0
        )
      );
    return out;
  }
  function revolutionProfile(type, r, h, top = 0) {
    if (type === "cilindro")
      return [
        [0, -h / 2, 0],
        [r, -h / 2, 0],
        [r, h / 2, 0],
        [0, h / 2, 0]
      ];
    if (type === "cone")
      return [
        [0, -h / 2, 0],
        [r, -h / 2, 0],
        ...top > 0 ? [[top, h / 2, 0]] : [],
        [0, h / 2, 0]
      ];
    return Array.from({ length: 49 }, (_, j) => {
      let a = Math.PI * j / 48;
      return [r * Math.sin(a), r * Math.cos(a), 0];
    });
  }
  var revolvePoint = ([x, y], phi2, axis = "y") => axis === "y" ? [x * Math.cos(phi2), y, x * Math.sin(phi2)] : [y, x * Math.cos(phi2), x * Math.sin(phi2)];
  function revolutionMesh(type, r, h, degrees, axis = "y", top = 0) {
    const angle = degrees * Math.PI / 180, steps = Math.max(1, Math.ceil(degrees / 5)), profile = revolutionProfile(type, r, h, top), out = [];
    if (degrees <= 0) return [];
    for (let j = 0; j < profile.length; j++) {
      let next = (j + 1) % profile.length;
      if (Math.abs(profile[j][0]) + Math.abs(profile[next][0]) < 1e-8) continue;
      for (let i = 0; i < steps; i++) {
        const a = angle * i / steps, b = angle * (i + 1) / steps;
        out.push(
          face(
            [
              revolvePoint(profile[j], a, axis),
              revolvePoint(profile[next], a, axis),
              revolvePoint(profile[next], b, axis),
              revolvePoint(profile[j], b, axis)
            ],
            j === 0 ? 0 : 2,
            { smooth: true }
          )
        );
      }
    }
    if (degrees < 360) {
      out.push(
        face(
          profile.map((p) => revolvePoint(p, 0, axis)),
          4,
          { cut: true }
        )
      );
      out.push(
        face(
          profile.map((p) => revolvePoint(p, angle, axis)),
          1,
          { cut: true }
        )
      );
    }
    return out;
  }
  function solidScene(s) {
    let faces, poly = ["cubo", "prisma", "piramide"].includes(s.type), a = s.a, h = s.type === "cubo" ? a : s.h, b = s.type === "cubo" ? a : s.b;
    const truncated = isFrustum(s);
    if (s.view === "section") faces = sectionScene(s);
    else if (s.view === "net") {
      const t = s.opening / 100;
      faces = truncated ? frustumNet(s.type, a, s.top, h, t) : s.type === "piramide" ? pyramidNet(a, h, t) : s.type === "cilindro" ? cylinderNet(a, h, t) : s.type === "cone" ? coneNet(a, h, t) : cuboidNet(a, h, b, t);
    } else if (s.view === "revolution")
      faces = revolutionMesh(
        s.type,
        a,
        h,
        s.revolution,
        s.axis,
        truncated ? s.top : 0
      );
    else if (s.type === "esfera" && s.part === "cap")
      faces = sphericalCap(a, s.capHeight);
    else if (s.type === "esfera" && s.part === "wedge")
      faces = revolutionMesh("esfera", a, h, s.wedge);
    else if (truncated) faces = frustumMesh(s.type, a, s.top, h);
    else {
      let m = mesh(s.type, a, h, b);
      faces = m.faces.map(
        (f, i) => face(
          f.map((j) => m.vertices[j]),
          i,
          { smooth: !m.poly && f.length <= 4 }
        )
      );
    }
    if (s.view === "net" && (s.type === "cilindro" || truncated && s.type === "cone" && Math.abs(s.a - s.top) < 1e-6)) {
      const q = Math.PI / 2 * s.opening / 100;
      faces = faces.map((f) => ({
        ...f,
        points: f.points.map(([x, y, z]) => [
          x,
          y * Math.cos(q) - z * Math.sin(q),
          y * Math.sin(q) + z * Math.cos(q)
        ])
      }));
    }
    if (s.view === "exploded") {
      faces = faces.map((f, i) => {
        let c = f.points.reduce(
          (v2, p) => add(v2, scale(p, 1 / f.points.length)),
          [0, 0, 0]
        ), offset = poly ? scale(c, 1.8 / (norm(c) || 1)) : i === 0 ? [0, -1.8, 0] : (s.type === "cilindro" || truncated) && i === 1 ? [0, 1.8, 0] : [0, 0.3, 0];
        return { ...f, points: f.points.map((p) => add(p, offset)) };
      });
    }
    return { faces, poly };
  }
  function sanitizeGeometry(raw) {
    const s = defaultGeometry();
    if (!raw || typeof raw !== "object") return s;
    for (const k of Object.keys(s)) {
      if (typeof s[k] === "number" && Number.isFinite(raw[k])) s[k] = raw[k];
      if (typeof s[k] === "boolean" && typeof raw[k] === "boolean") s[k] = raw[k];
      if (typeof s[k] === "string" && typeof raw[k] === "string") s[k] = raw[k];
    }
    const clamp = (k, min, max) => s[k] = Math.max(min, Math.min(max, s[k]));
    if (!SOLID_NAMES[s.type]) s.type = "cubo";
    if (!Object.hasOwn(CAMERA_VIEWS, s.camera) && s.camera !== "custom")
      s.camera = "perspective";
    if (raw.camera === void 0 && (raw.rx !== void 0 || raw.ry !== void 0))
      s.camera = "custom";
    if (!["solid", "net", "exploded", "revolution", "section"].includes(s.view))
      s.view = "solid";
    if (s.view === "revolution" && !["cilindro", "cone", "esfera"].includes(s.type))
      s.view = "solid";
    if (s.type === "esfera" && ["net", "exploded"].includes(s.view))
      s.view = "solid";
    if (!["whole", "cap", "wedge"].includes(s.part)) s.part = "whole";
    if (!["x", "y"].includes(s.axis)) s.axis = "y";
    clamp("a", 0.5, 20);
    clamp("h", isFrustum(s) ? 0.01 : 0.5, 20);
    clamp("b", 0.5, 20);
    clamp("top", 0.01, s.a);
    if (s.view === "section" && !["cone", "piramide"].includes(s.type))
      s.view = "solid";
    clamp("cut", 5, 95);
    clamp("separation", 0, 100);
    clamp("opening", 0, 100);
    clamp("revolution", 0, 360);
    clamp("capHeight", 0.05, 2 * s.a);
    clamp("wedge", 1, 360);
    clamp("zoom", 0.4, 2);
    clamp("rx", -Math.PI, Math.PI);
    clamp("ry", -100, 100);
    if (raw.studio && typeof raw.studio === "object" && JSON.stringify(raw.studio).length < 1e5) s.studio = raw.studio;
    return s;
  }
  var isFrustum = (s) => s.frustum && ["cone", "piramide"].includes(s.type);
  function frustumMetrics(type, a, b, h) {
    const cone = type === "cone", g = Math.hypot(h, (a - b) / (cone ? 1 : 2));
    return {
      area: cone ? Math.PI * (a * a + b * b + (a + b) * g) : a * a + b * b + 2 * (a + b) * g,
      volume: (cone ? Math.PI : 1) * h * (a * a + a * b + b * b) / 3,
      g,
      vertices: cone ? null : 8,
      edges: cone ? null : 12,
      faces: cone ? 3 : 6
    };
  }
  function frustumMesh(type, a, b, h, N = 96) {
    const ring = (r, y) => type === "piramide" ? [
      [-r / 2, y, -r / 2],
      [r / 2, y, -r / 2],
      [r / 2, y, r / 2],
      [-r / 2, y, r / 2]
    ] : Array.from({ length: N }, (_, i) => [
      r * Math.cos(2 * Math.PI * i / N),
      y,
      r * Math.sin(2 * Math.PI * i / N)
    ]);
    const lower = ring(a, -h / 2), upper = ring(b, h / 2), n = lower.length;
    return [
      face(lower, 0),
      face(upper, 1),
      ...lower.map(
        (p, i) => face([p, lower[(i + 1) % n], upper[(i + 1) % n], upper[i]], i + 2, {
          smooth: type === "cone"
        })
      )
    ];
  }
  function frustumNet(type, a, b, h, t, N = 96) {
    if (type === "piramide") {
      const g2 = Math.hypot(h, (a - b) / 2), start = Math.atan2(h, (a - b) / 2), theta = start + (Math.PI - start) * t;
      const north = (u, v2) => [
        u,
        v2 * Math.sin(theta),
        -a / 2 + v2 * Math.cos(theta)
      ], south = (u, v2) => [u, v2 * Math.sin(theta), a / 2 - v2 * Math.cos(theta)], west = (u, v2) => [-a / 2 + v2 * Math.cos(theta), v2 * Math.sin(theta), u], east = (u, v2) => [a / 2 - v2 * Math.cos(theta), v2 * Math.sin(theta), u];
      const panel = (fn) => [
        fn(-a / 2, 0),
        fn(a / 2, 0),
        fn(b / 2, g2),
        fn(-b / 2, g2)
      ];
      const top = (u, v2) => [
        u,
        g2 * Math.sin(theta) + v2 * Math.sin(Math.PI * t),
        -a / 2 + g2 * Math.cos(theta) + v2 * Math.cos(Math.PI * t)
      ];
      return [
        face(
          [
            [-a / 2, 0, -a / 2],
            [a / 2, 0, -a / 2],
            [a / 2, 0, a / 2],
            [-a / 2, 0, a / 2]
          ],
          0
        ),
        ...[north, east, south, west].map((fn, i) => face(panel(fn), i + 1)),
        face([top(-b / 2, 0), top(b / 2, 0), top(b / 2, b), top(-b / 2, b)], 5)
      ];
    }
    if (Math.abs(a - b) < 1e-6) return cylinderNet(a, h, t, N);
    const g = Math.hypot(h, a - b), L = g * a / (a - b), l = g * b / (a - b), alpha = Math.asin((a - b) / g), beta = alpha + (Math.PI / 2 - alpha) * t, phi2 = 2 * Math.PI * Math.sin(alpha) / Math.sin(beta);
    const point = (v2, i) => [
      v2 * Math.sin(beta) * Math.sin(-phi2 / 2 + phi2 * i / N),
      (L - v2) * Math.cos(beta),
      v2 * Math.sin(beta) * Math.cos(-phi2 / 2 + phi2 * i / N)
    ];
    const out = Array.from(
      { length: N },
      (_, i) => face([point(L, i), point(L, i + 1), point(l, i + 1), point(l, i)], 2, {
        smooth: true
      })
    );
    const q = Math.PI * t;
    out.push(
      face(
        Array.from({ length: N }, (_, i) => {
          const angle = 2 * Math.PI * i / N, z = a * (Math.cos(angle) - 1);
          return [
            a * Math.sin(angle),
            -z * Math.sin(q),
            L * Math.sin(beta) + z * Math.cos(q)
          ];
        }),
        0
      )
    );
    out.push(
      face(
        Array.from({ length: N }, (_, i) => {
          const angle = 2 * Math.PI * i / N;
          return [
            b * Math.sin(angle),
            (L - l) * Math.cos(beta),
            l * Math.sin(beta) + b * (Math.cos(angle) - 1)
          ];
        }),
        1
      )
    );
    return out;
  }
  function sectionMetrics(s) {
    const height2 = s.h * s.cut / 100, top = s.a * (1 - s.cut / 100), upperHeight = s.h - height2;
    const original = solidMetrics(s.type, s.a, s.h, s.b), trunk = frustumMetrics(s.type, s.a, top, height2), removed = solidMetrics(s.type, top, upperHeight, s.b);
    return { height: height2, top, upperHeight, original, trunk, removed };
  }
  function sectionScene(s) {
    const m = sectionMetrics(s), cutY = -s.h / 2 + m.height, gap = (s.a + s.h) * 0.25 * s.separation / 100;
    const lower = frustumMesh(s.type, s.a, m.top, m.height).map((f, i) => ({
      ...f,
      cutSurface: i === 1,
      points: f.points.map((p) => add(p, [0, -s.h / 2 + m.height / 2, 0]))
    }));
    const upper = mesh(s.type, m.top, m.upperHeight, s.b);
    return lower.concat(
      upper.faces.map(
        (indices, i) => face(
          indices.map(
            (k) => add(upper.vertices[k], [0, cutY + m.upperHeight / 2 + gap, 0])
          ),
          i,
          { removed: true, smooth: !upper.poly && indices.length <= 4 }
        )
      )
    );
  }

  // outputs/exploracao-matematica/assets/function-exploration-state.js
  function explorationState(raw = {}) {
    const defaults2 = { a: 1, b: 1, h: 0, k: 0, x: 1, delta: 1, lo: -1, hi: 1, n: 12, composeX: 0, expression: "x+1", order: "fg", inverseLo: 0, inverseHi: 5, showDerivative: false };
    const values = { ...defaults2 };
    for (const k of Object.keys(defaults2)) {
      const v2 = raw?.values?.[k];
      if (typeof defaults2[k] === "number" && Number.isFinite(v2)) values[k] = Math.max(-1e4, Math.min(1e4, v2));
    }
    values.n = Math.max(2, Math.min(100, Math.round(values.n)));
    if (typeof raw?.values?.expression === "string") values.expression = raw.values.expression.slice(0, 240);
    if (["fg", "gf", "both"].includes(raw?.values?.order)) values.order = raw.values.order;
    values.showDerivative = raw?.values?.showDerivative === true;
    const fallback = [{ expression: "-x", lo: -5, hi: 0, left: true, right: false }, { expression: "x", lo: 0, hi: 5, left: true, right: true }];
    const parts = Array.isArray(raw?.parts) && raw.parts.length ? raw.parts.slice(0, 5).map((p) => ({ expression: String(p.expression ?? "x").slice(0, 240), lo: Number.isFinite(p.lo) ? p.lo : 0, hi: Number.isFinite(p.hi) ? p.hi : 5, left: p.left === true, right: p.right === true })) : fallback;
    const colors3 = {};
    for (const [key, value] of Object.entries(raw?.colors || {})) {
      if (/^(transform|tangent|integral|pieces|compose|inverse)-[0-9]$/.test(key) && /^#[0-9a-f]{6}$/i.test(value)) colors3[key] = value;
    }
    const visibility = {};
    for (const [key, value] of Object.entries(raw?.visibility || {})) {
      if (/^(transform|tangent|integral|pieces|compose|inverse)-(?:[0-9]|aux|fg|gf)$/.test(key) && typeof value === "boolean") visibility[key] = value;
    }
    const styles = {};
    for (const [key, value] of Object.entries(raw?.styles || {})) {
      if (/^(base|transform|tangent|integral|pieces|compose|inverse)-(?:[0-9]|aux|fg|gf)$/.test(key) && ["solid", "dashed", "dotted"].includes(value)) styles[key] = value;
    }
    return { styles, visibility, colors: colors3, mode: ["none", "transform", "tangent", "integral", "pieces", "compose", "inverse"].includes(raw?.mode) ? raw.mode : "none", selected: Number.isInteger(raw?.selected) && raw.selected >= 0 && raw.selected <= 5 ? raw.selected : null, values, parts };
  }

  // outputs/exploracao-matematica/assets/function-math.js
  var PALETTE = [
    ["#111111", "Preto"],
    ["#2563eb", "Azul"],
    ["#dc2626", "Vermelho"],
    ["#15803d", "Verde"],
    ["#db2777", "Rosa"],
    ["#7c3aed", "Roxo"],
    ["#ea580c", "Laranja"],
    ["#d4a600", "Amarelo"]
  ];
  var FAMILIES = [
    ["afim", "Fun\xE7\xE3o afim"],
    ["quadratica", "Fun\xE7\xE3o quadr\xE1tica"],
    ["exponencial", "Fun\xE7\xE3o exponencial"],
    ["logistica", "Fun\xE7\xE3o log\xEDstica"],
    ["logaritmica", "Fun\xE7\xE3o logar\xEDtmica"],
    ["trigonometrica", "Fun\xE7\xE3o trigonom\xE9trica"],
    ["modular", "Fun\xE7\xE3o modular"]
  ];
  var PARAMS = {
    afim: [
      ["a", "Inclina\xE7\xE3o", -5, 5, 0.1],
      ["b", "Coeficiente linear", -5, 5, 0.1]
    ],
    quadratica: [
      ["a", "Coeficiente de x\xB2", -5, 5, 0.1],
      ["b", "Coeficiente de x", -5, 5, 0.1],
      ["c", "Termo constante", -5, 5, 0.1]
    ],
    exponencial: [
      ["a", "Multiplicador", -5, 5, 0.1],
      ["b", "Base positiva", 0.1, 5, 0.1],
      ["c", "Deslocamento vertical", -5, 5, 0.1]
    ],
    logistica: [
      ["a", "Amplitude do crescimento", 0.1, 20, 0.1],
      ["b", "Taxa de crescimento", -4, 4, 0.1],
      ["c", "Centro da transi\xE7\xE3o", -6, 6, 0.1],
      ["d", "Deslocamento vertical", -5, 5, 0.1]
    ],
    logaritmica: [
      ["a", "Multiplicador", -5, 5, 0.1],
      ["b", "Base (b > 0; b \u2260 1)", 0.1, 5, 0.1],
      ["c", "Deslocamento horizontal", -5, 5, 0.1],
      ["d", "Deslocamento vertical", -5, 5, 0.1]
    ],
    trigonometrica: [
      ["a", "Deslocamento vertical", -5, 5, 0.1],
      ["b", "Amplitude", -5, 5, 0.1],
      ["c", "Frequ\xEAncia angular", -5, 5, 0.1],
      ["d", "Fase \xB7 radianos", -6.3, 6.3, 0.05]
    ],
    modular: [
      ["a", "Multiplicador", -5, 5, 0.1],
      ["b", "Deslocamento horizontal", -5, 5, 0.1],
      ["c", "Deslocamento vertical", -5, 5, 0.1]
    ]
  };
  function makeCurve(type = "quadratica", index = 0) {
    const c = {
      id: index + 1,
      type,
      a: 1,
      b: 0,
      c: 0,
      d: 0,
      trig: "sin",
      color: PALETTE[[1, 2, 3, 5][index % 4]][0],
      visible: true,
      domain: false,
      min: -10,
      max: 10
    };
    if (type === "exponencial" || type === "logaritmica") c.b = 2;
    if (type === "logistica") Object.assign(c, { a: 8, b: 1, c: 0, d: 0 });
    if (type === "trigonometrica") Object.assign(c, { a: 0, b: 1, c: 1, d: 0 });
    return c;
  }
  function makeExpression(index = 0) {
    return {
      strokeWidth: 1,
      expression: "",
      color: PALETTE[index % PALETTE.length][0],
      visible: true,
      showEquation: false,
      min: "",
      max: ""
    };
  }
  function defaultFunctions() {
    return {
      mode: "families",
      active: 0,
      curves: [makeCurve()],
      comparisons: [makeExpression(2)],
      points: [],
      xmin: -10,
      xmax: 10,
      ymin: -6,
      ymax: 6,
      free: {
        equations: [makeExpression()],
        points: [],
        xmin: -5,
        xmax: 5,
        ymin: -2,
        ymax: 8,
        width: 1e3,
        height: 700,
        widthCm: 15,
        heightCm: 10,
        axesBold: false,
        showOrigin: false,
        tickMode: "regular",
        xstep: "",
        ystep: "",
        xlabel: "x",
        ylabel: "y",
        radians: false,
        grid: false,
        legend: true
      }
    };
  }
  function familyError(c) {
    if (c.type === "exponencial" && c.b <= 0)
      return "A base exponencial deve ser positiva.";
    if (c.type === "logaritmica" && (c.b <= 0 || Math.abs(c.b - 1) < 1e-12))
      return "O logaritmo exige base positiva e diferente de 1.";
    if (c.domain && !(c.min < c.max))
      return "O in\xEDcio do dom\xEDnio deve ser menor que o fim.";
    return "";
  }
  function familyValue(c, x) {
    if (!Number.isFinite(x) || familyError(c) || c.domain && (x < c.min || x > c.max))
      return NaN;
    const { a, b, d } = c, k = c.c;
    switch (c.type) {
      case "afim":
        return a * x + b;
      case "quadratica":
        return a * x * x + b * x + k;
      case "exponencial":
        return a * b ** x + k;
      case "logistica": {
        const z = -b * (x - k);
        return a * (z > 700 ? 0 : z < -700 ? 1 : 1 / (1 + Math.exp(z))) + d;
      }
      case "logaritmica":
        return x > k ? a * Math.log(x - k) / Math.log(b) + d : NaN;
      case "modular":
        return a * Math.abs(x - b) + k;
      case "trigonometrica": {
        let t = k * x + d;
        if (c.trig === "tan" && Math.abs(Math.cos(t)) < 1e-10) return NaN;
        return a + b * (c.trig === "cos" ? Math.cos(t) : c.trig === "tan" ? Math.tan(t) : Math.sin(t));
      }
      default:
        return NaN;
    }
  }
  var num = (n) => Number(n.toFixed(4)).toLocaleString("pt-BR", {
    maximumFractionDigits: 4,
    useGrouping: false
  });
  function familyMathML(c) {
    const v2 = (s) => `<mi>${s}</mi>`, op = (s) => `<mo>${s}</mo>`;
    const x = v2("x"), a = v2("a"), b = v2("b"), cc = v2("c"), d = v2("d"), plus = op("+");
    const body = {
      afim: a + x + plus + b,
      quadratica: a + `<msup>${x}<mn>2</mn></msup>` + plus + b + x + plus + cc,
      exponencial: a + op("\xB7") + `<msup>${b}${x}</msup>` + plus + cc,
      logistica: `<mfrac>${a}<mrow><mn>1</mn>${plus}<msup><mi mathvariant="normal">e</mi><mrow>${op("\u2212")}${b}${op("(")}${x}${op("\u2212")}${cc}${op(")")}</mrow></msup></mrow></mfrac>${plus}${d}`,
      logaritmica: a + op("\xB7") + `<msub><mi mathvariant="normal">log</mi>${b}</msub>` + op("(") + x + op("\u2212") + cc + op(")") + plus + d,
      modular: a + op("|") + x + op("\u2212") + b + op("|") + plus + cc,
      trigonometrica: a + plus + b + op("\xB7") + `<mi mathvariant="normal">${c.trig === "cos" ? "cos" : c.trig === "tan" ? "tan" : "sen"}</mi>` + op("(") + cc + x + plus + d + op(")")
    }[c.type];
    return `<math xmlns="http://www.w3.org/1998/Math/MathML" display="inline"><mrow>${body}</mrow></math>`;
  }
  function trigSummaryMathML(c) {
    const esc4 = (s) => String(s).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
    const numerator = c.trig === "tan" ? `<mi mathvariant="normal">\u03C0</mi>` : `<mrow><mn>2</mn><mi mathvariant="normal">\u03C0</mi></mrow>`, T = period(c);
    const body = T ? `<mspace width=".35em"/><mo>\xB7</mo><mspace width=".35em"/><mi mathvariant="normal">T</mi><mo>=</mo><mfrac>${numerator}<mrow><mo>|</mo><mi mathvariant="normal">c</mi><mo>|</mo></mrow></mfrac><mo>=</mo><mfrac>${numerator}<mrow><mo>|</mo><mn>${num(c.c)}</mn><mo>|</mo></mrow></mfrac><mo>\u2248</mo><mn>${num(T)}</mn><mspace width=".3em"/><mtext>rad</mtext>` : "<mtext> \xB7 Sem per\xEDodo fundamental positivo</mtext>";
    return `<math xmlns="http://www.w3.org/1998/Math/MathML" display="inline"><mstyle mathvariant="normal"><mtext>f(x) = ${esc4(familyFormula(c))}</mtext>${body}${c.trig !== "tan" ? `<mtext> \xB7 Amplitude = |b| = ${num(Math.abs(c.b))}</mtext>` : ""}</mstyle></math>`;
  }
  function familyFormula(c, symbolic = false) {
    const trig = c.trig === "cos" ? "cos" : c.trig === "tan" ? "tan" : "sen";
    if (symbolic)
      return {
        afim: "ax + b",
        quadratica: "ax\xB2 + bx + c",
        exponencial: "a \xB7 b\u02E3 + c",
        logistica: "a / [1 + e^(\u2212b(x \u2212 c))] + d",
        logaritmica: "a \xB7 log\u1D66(x \u2212 c) + d",
        modular: "a \xB7 |x \u2212 b| + c",
        trigonometrica: "a + b \xB7 " + trig + "(cx + d)"
      }[c.type];
    const sum = (terms) => {
      let out = "";
      for (const [v2, label] of terms) {
        if (v2 === 0) continue;
        const mag = Math.abs(v2), part = (label ? mag === 1 ? "" : num(mag) + (label === "x" || label === "x\xB2" ? "" : " \xB7 ") : num(mag)) + label;
        out += (out ? v2 < 0 ? " \u2212 " : " + " : v2 < 0 ? "\u2212" : "") + part;
      }
      return out || "0";
    };
    const shift = (v2) => v2 === 0 ? "" : v2 < 0 ? " \u2212 " + num(-v2) : " + " + num(v2);
    switch (c.type) {
      case "afim":
        return sum([
          [c.a, "x"],
          [c.b, ""]
        ]);
      case "quadratica":
        return sum([
          [c.a, "x\xB2"],
          [c.b, "x"],
          [c.c, ""]
        ]);
      case "exponencial":
        return num(c.a) + " \xB7 (" + num(c.b) + ")\u02E3" + shift(c.c);
      case "logistica":
        return num(c.a) + " / [1 + e^(" + num(-c.b) + " \xB7 (x" + shift(-c.c) + "))]" + shift(c.d);
      case "logaritmica":
        return num(c.a) + " \xB7 log[" + num(c.b) + "](x" + shift(-c.c) + ")" + shift(c.d);
      case "modular":
        return sum([
          [c.a, "|x" + shift(-c.b) + "|"],
          [c.c, ""]
        ]);
      case "trigonometrica":
        return sum([
          [c.a, ""],
          [
            c.b,
            trig + "(" + sum([
              [c.c, "x"],
              [c.d, ""]
            ]) + ")"
          ]
        ]);
    }
  }
  function naturalDomain(c) {
    if (c.type === "logaritmica") return `x > ${num(c.c)}`;
    if (c.type === "trigonometrica" && c.trig === "tan") {
      if (c.c === 0)
        return Math.abs(Math.cos(c.d)) < 1e-10 ? "Dom\xEDnio vazio" : "\u211D";
      return "x \u2260 (\u03C0/2 + k\u03C0 \u2212 d)/c, k \u2208 \u2124";
    }
    return "\u211D";
  }
  function period(c) {
    if (c.type !== "trigonometrica" || !c.c || !c.b) return null;
    return (c.trig === "tan" ? Math.PI : 2 * Math.PI) / Math.abs(c.c);
  }
  function familyBreaks(c, lo, hi) {
    if (c.type === "logaritmica") return [c.c];
    if (c.type !== "trigonometrica" || c.trig !== "tan" || !c.c) return [];
    const v2 = [c.c * lo + c.d, c.c * hi + c.d].sort((a, b) => a - b), out = [];
    for (let k = Math.ceil((v2[0] - Math.PI / 2) / Math.PI); k <= Math.floor((v2[1] - Math.PI / 2) / Math.PI) && out.length < 300; k++)
      out.push((Math.PI / 2 + k * Math.PI - c.d) / c.c);
    return out.sort((a, b) => a - b);
  }
  function piLabel(x) {
    if (Math.abs(x) < 1e-9) return "0";
    let f = x / Math.PI;
    for (let q of [1, 2, 3, 4, 6, 8, 12]) {
      let p = Math.round(f * q);
      if (Math.abs(f - p / q) < 1e-7) {
        let sign = p < 0 ? "\u2212" : "", n = Math.abs(p);
        return sign + (n === 1 ? "" : n) + "\u03C0" + (q === 1 ? "" : "/" + q);
      }
    }
    return num(x);
  }
  var funcs = {
    sin: Math.sin,
    sen: Math.sin,
    cos: Math.cos,
    tan: (x) => Math.abs(Math.cos(x)) < 1e-10 ? NaN : Math.tan(x),
    tg: (x) => Math.abs(Math.cos(x)) < 1e-10 ? NaN : Math.tan(x),
    sqrt: Math.sqrt,
    raiz: Math.sqrt,
    abs: Math.abs,
    ln: Math.log,
    log: Math.log10,
    exp: Math.exp
  };
  function compileExpression(source, parameters = {}) {
    const parameterNames = ["a", "b", "c", "d"].filter(
      (k) => Object.hasOwn(parameters, k)
    );
    if (typeof source !== "string" || !source.trim())
      throw Error("Digite uma express\xE3o.");
    if (source.length > 240) throw Error("Use at\xE9 240 caracteres por express\xE3o.");
    let text = source.trim().toLowerCase().replace(/^(?:[fghpq]\(x\)|y)\s*=\s*/, "").replaceAll("\u03C0", "pi").replaceAll("\u2212", "-").replaceAll("\xD7", "*").replaceAll("\xB7", "*").replaceAll("\xF7", "/").replaceAll("\xB2", "^2").replaceAll("\xB3", "^3").replace(/(\d),(\d)/g, "$1.$2");
    if (parameterNames.length) text = text.replace(/([abcd])x\b/g, "$1*x");
    let opening = true;
    text = text.replace(/\|/g, () => {
      let t = opening ? "abs(" : ")";
      opening = !opening;
      return t;
    });
    if (!opening) throw Error("Feche o m\xF3dulo com | ou use abs(x).");
    const tokens = [];
    let pos = 0;
    while (pos < text.length) {
      if (/\s/.test(text[pos])) {
        pos++;
        continue;
      }
      const sub6 = text.slice(pos);
      let m;
      if (m = sub6.match(/^(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?/)) {
        tokens.push({ type: "num", v: Number(m[0]) });
        pos += m[0].length;
      } else if (m = sub6.match(/^[a-z]+/)) {
        const word = m[0];
        if (!["x", "pi", "e", ...parameterNames, ...Object.keys(funcs)].includes(
          word
        ))
          throw Error(`S\xEDmbolo n\xE3o reconhecido: ${word}.`);
        tokens.push({ type: "name", v: word });
        pos += word.length;
      } else if ("+-*/^()".includes(text[pos]))
        tokens.push({ type: text[pos], v: text[pos++] });
      else throw Error(`Caractere n\xE3o permitido: ${text[pos]}.`);
      if (tokens.length > 180) throw Error("Simplifique a express\xE3o.");
    }
    const expanded = [];
    for (const token of tokens) {
      const prev = expanded.at(-1), ends = prev && (prev.type === "num" || prev.type === ")" || prev.type === "name" && ["x", "pi", "e", ...parameterNames].includes(prev.v)), starts = token.type === "num" || token.type === "name" || token.type === "(";
      if (ends && starts) expanded.push({ type: "*" });
      expanded.push(token);
    }
    let i = 0, depth = 0;
    const peek = () => expanded[i]?.type, take = () => expanded[i++];
    function expr(min = 0) {
      if (++depth > 30) throw Error("Express\xE3o muito aninhada.");
      let t = take(), node;
      if (!t) throw Error("Express\xE3o incompleta.");
      if (t.type === "+" || t.type === "-")
        node = { op: t.type === "-" ? "neg" : "pos", a: expr(25) };
      else if (t.type === "num") node = { op: "num", v: t.v };
      else if (t.type === "name") {
        if (["x", "pi", "e"].includes(t.v)) node = { op: t.v };
        else if (parameterNames.includes(t.v)) node = { op: "parameter", v: t.v };
        else {
          if (peek() !== "(") throw Error(`Use ${t.v}(\u2026).`);
          take();
          node = { op: "call", fn: t.v, a: expr() };
          if (take()?.type !== ")") throw Error("Falta fechar um par\xEAntese.");
        }
      } else if (t.type === "(") {
        node = expr();
        if (take()?.type !== ")") throw Error("Falta fechar um par\xEAntese.");
      } else throw Error("Confira os operadores e par\xEAnteses.");
      while (true) {
        let op = peek(), power = { "+": 10, "-": 10, "*": 20, "/": 20, "^": 30 }[op];
        if (power === void 0 || power < min) break;
        take();
        node = { op, a: node, b: expr(op === "^" ? power : power + 1) };
      }
      depth--;
      return node;
    }
    const ast = expr();
    if (i !== expanded.length)
      throw Error("H\xE1 um par\xEAntese ou operador fora de posi\xE7\xE3o.");
    function run(n, x) {
      switch (n.op) {
        case "num":
          return n.v;
        case "parameter":
          return Number(parameters[n.v]);
        case "x":
          return x;
        case "pi":
          return Math.PI;
        case "e":
          return Math.E;
        case "neg":
          return -run(n.a, x);
        case "pos":
          return run(n.a, x);
        case "call":
          return funcs[n.fn](run(n.a, x));
        case "+":
          return run(n.a, x) + run(n.b, x);
        case "-":
          return run(n.a, x) - run(n.b, x);
        case "*":
          return run(n.a, x) * run(n.b, x);
        case "/": {
          let b = run(n.b, x);
          return b === 0 ? NaN : run(n.a, x) / b;
        }
        case "^":
          return run(n.a, x) ** run(n.b, x);
      }
    }
    const evaluate = (x) => {
      const y = run(ast, x);
      return Number.isFinite(y) ? y : NaN;
    };
    evaluate.ast = ast;
    return evaluate;
  }
  function finiteInput(text) {
    if (/x/i.test(String(text).replace(/exp/gi, "")))
      throw Error("Informe um valor num\xE9rico, sem a vari\xE1vel x.");
    const n = compileExpression(String(text))(0);
    if (!Number.isFinite(n))
      throw Error("Informe um n\xFAmero finito, como 2,5 ou pi/2.");
    return n;
  }
  function sanitizeFunctions(raw) {
    let out = defaultFunctions();
    if (raw?.exploration) out.exploration = explorationState(raw.exploration);
    if (!raw || typeof raw !== "object") return out;
    const finite = (n, f2, min, max) => typeof n === "number" && Number.isFinite(n) ? Math.max(min, Math.min(max, n)) : f2;
    if (Array.isArray(raw.curves) && raw.curves.length) {
      out.curves = raw.curves.slice(0, 4).map((c, i) => {
        let type = FAMILIES.some(([v2]) => v2 === c.type) ? c.type : "afim", d = makeCurve(type, i);
        for (const k of ["a", "b", "c", "d"])
          d[k] = finite(c[k], d[k], -1e3, 1e3);
        d.trig = ["sin", "cos", "tan"].includes(c.trig) ? c.trig : "sin";
        d.visible = c.visible !== false;
        d.domain = c.domain === true;
        d.min = finite(c.min, -10, -1e4, 1e4);
        d.max = finite(c.max, 10, -1e4, 1e4);
        d.color = PALETTE.some(([v2]) => v2 === c.color) ? c.color : d.color;
        return d;
      });
    } else if (raw.type) {
      let c = makeCurve(raw.type);
      ["a", "b", "c"].forEach((k) => c[k] = finite(raw[k], c[k], -1e3, 1e3));
      out.curves = [c];
    }
    for (const k of ["xlabelDx", "xlabelDy", "ylabelDx", "ylabelDy"])
      out[k] = finite(raw[k], 0, -200, 200);
    out.active = Math.round(finite(raw.active, 0, 0, out.curves.length - 1));
    if (Array.isArray(raw.points))
      out.points = raw.points.slice(0, 12).filter((p) => p && Number.isFinite(p.x) && Number.isFinite(p.y)).map((p) => ({
        x: p.x,
        y: p.y,
        label: String(p.label || "").slice(0, 24),
        project: p.project !== false,
        axisValues: typeof p.axisValues === "boolean" ? p.axisValues : p.project !== false || Math.abs(p.x) < 1e-9 || Math.abs(p.y) < 1e-9,
        showCoordinates: typeof p.showCoordinates === "boolean" ? p.showCoordinates : !p.label,
        xValueDx: finite(p.xValueDx, 0, -200, 200),
        xValueDy: finite(p.xValueDy, 0, -200, 200),
        yValueDx: finite(p.yValueDx, 0, -200, 200),
        yValueDy: finite(p.yValueDy, 0, -200, 200),
        labelDx: finite(p.labelDx, 0, -200, 200),
        labelDy: finite(p.labelDy, 0, -200, 200)
      }));
    out.mode = raw.mode === "free" ? "free" : "families";
    for (const k of ["xmin", "xmax", "ymin", "ymax"])
      out[k] = finite(raw[k], out[k], -1e4, 1e4);
    if (out.xmin >= out.xmax) {
      out.xmin = -10;
      out.xmax = 10;
    }
    if (out.ymin >= out.ymax) {
      out.ymin = -6;
      out.ymax = 6;
    }
    const readExpression = (c, i) => {
      c = c && typeof c === "object" ? c : {};
      return {
        strokeWidth: finite(c.strokeWidth, 1, 0.25, 6),
        expression: String(c.expression ?? "").slice(0, 240),
        color: PALETTE.some(([v2]) => v2 === c.color) ? c.color : PALETTE[i % 8][0],
        visible: c.visible !== false,
        showEquation: c.showEquation === true,
        min: String(c.min ?? "").slice(0, 40),
        max: String(c.max ?? "").slice(0, 40)
      };
    };
    if (Array.isArray(raw.comparisons))
      out.comparisons = raw.comparisons.slice(0, 5).map(readExpression);
    if (!out.comparisons.length) out.comparisons = [makeExpression(2)];
    const f = raw.free;
    if (f && typeof f === "object") {
      for (const k of ["xmin", "xmax", "ymin", "ymax"])
        out.free[k] = finite(f[k], out.free[k], -1e4, 1e4);
      for (const k of ["width", "height"])
        out.free[k] = Math.round(
          finite(
            f[k],
            out.free[k],
            k === "width" ? 320 : 240,
            k === "width" ? 2e3 : 1600
          )
        );
      out.free.widthCm = finite(f.widthCm, 15, 6, 30);
      out.free.heightCm = finite(f.heightCm, 10, 4, 25);
      for (const k of ["xlabelDx", "xlabelDy", "ylabelDx", "ylabelDy"])
        out.free[k] = finite(f[k], 0, -200, 200);
      out.free.axesBold = f.axesBold === true;
      out.free.showOrigin = f.showOrigin === true;
      out.free.tickMode = f.tickMode === "points" ? "points" : "regular";
      for (const k of ["xstep", "ystep"]) {
        const rawStep = String(f[k] ?? "").slice(0, 40);
        try {
          const n = finiteInput(rawStep);
          out.free[k] = n > 0 ? rawStep : "";
        } catch {
          out.free[k] = "";
        }
      }
      for (const k of ["xlabel", "ylabel"])
        if (typeof f[k] === "string") out.free[k] = f[k].slice(0, 30);
      for (const k of ["radians", "grid", "legend"]) out.free[k] = f[k] === true;
      if (Array.isArray(f.equations) && f.equations.length)
        out.free.equations = f.equations.slice(0, 5).map(readExpression);
      if (Array.isArray(f.points))
        out.free.points = f.points.slice(0, 12).filter((p) => Number.isFinite(p.x) && Number.isFinite(p.y)).map((p) => ({
          x: finite(p.x, 0, -1e4, 1e4),
          y: finite(p.y, 0, -1e4, 1e4),
          label: String(p.label || "").slice(0, 24),
          project: p.project !== false,
          axisValues: typeof p.axisValues === "boolean" ? p.axisValues : p.project !== false || Math.abs(p.x) < 1e-9 || Math.abs(p.y) < 1e-9,
          showCoordinates: typeof p.showCoordinates === "boolean" ? p.showCoordinates : !p.label,
          xValueDx: finite(p.xValueDx, 0, -200, 200),
          xValueDy: finite(p.xValueDy, 0, -200, 200),
          yValueDx: finite(p.yValueDx, 0, -200, 200),
          yValueDy: finite(p.yValueDy, 0, -200, 200),
          labelDx: finite(p.labelDx, 0, -200, 200),
          labelDy: finite(p.labelDy, 0, -200, 200)
        }));
      if (out.free.xmin >= out.free.xmax) {
        out.free.xmin = -5;
        out.free.xmax = 5;
      }
      if (out.free.ymin >= out.free.ymax) {
        out.free.ymin = -2;
        out.free.ymax = 8;
      }
    }
    return out;
  }
  function trigBounds(c) {
    if (c.type !== "trigonometrica" || c.trig === "tan" || familyError(c))
      return null;
    if (!c.b || !c.c) {
      const y = familyValue(c, c.domain ? c.min : 0);
      return { min: y, max: y };
    }
    const full = { min: c.a - Math.abs(c.b), max: c.a + Math.abs(c.b) };
    if (!c.domain || Math.abs(c.c * (c.max - c.min)) >= 2 * Math.PI) return full;
    const [lo, hi] = [c.c * c.min + c.d, c.c * c.max + c.d].sort((a, b) => a - b), shift = c.trig === "cos" ? 0 : Math.PI / 2;
    const values = [familyValue(c, c.min), familyValue(c, c.max)];
    for (let k = Math.ceil((lo - shift) / Math.PI); k <= Math.floor((hi - shift) / Math.PI); k++)
      values.push(c.a + c.b * (k % 2 === 0 ? 1 : -1));
    return { min: Math.min(...values), max: Math.max(...values) };
  }

  // outputs/exploracao-matematica/assets/geometry-appearance.js
  var SOLID_PALETTES = { didactic: "Bases e faces", green: "Verde", blue: "Azul", amber: "\xC2mbar", purple: "Violeta", teal: "Turquesa", custom: "Personalizada" };
  var colors = { green: "#70a58a", blue: "#619bc6", amber: "#e3a24a", purple: "#a68ac7", teal: "#54a8a1" };
  var lateral = ["#619bc6", "#e3a24a", "#a68ac7", "#54a8a1", "#b0bd6f", "#c78264"];
  function appearance(raw = {}) {
    return { palette: Object.hasOwn(SOLID_PALETTES, raw.palette) ? raw.palette : "didactic", color: typeof raw.solidColor === "string" && /^#[0-9a-f]{6}$/i.test(raw.solidColor) ? raw.solidColor : "#70a58a", transparency: Number.isFinite(raw.transparency) ? Math.max(0, Math.min(85, raw.transparency)) : 0, edges: true };
  }
  function faceColor(f, i, a) {
    if (a.palette === "custom") return a.color;
    if (a.palette !== "didactic") return colors[a.palette];
    if (f.group === "base") return colors.green;
    if (f.id === "lateral" || f.smooth) return colors.blue;
    const index = f.id?.startsWith("side") ? Number(f.id.slice(4)) : i;
    return lateral[Math.abs(index) % lateral.length];
  }
  var sub = (a, b) => a.map((x, i) => x - b[i]);
  var cross2 = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  var dot = (a, b) => a.reduce((v2, x, i) => v2 + x * b[i], 0);
  function featureEdges(faces) {
    const edges = /* @__PURE__ */ new Map();
    for (const f of faces) {
      let n = [0, 0, 0];
      for (let i = 1; i < f.points.length - 1 && Math.hypot(...n) < 1e-9; i++) n = cross2(sub(f.points[i], f.points[0]), sub(f.points[i + 1], f.points[0]));
      const len = Math.hypot(...n);
      if (len < 1e-9) continue;
      n = n.map((x) => x / len);
      for (let i = 0; i < f.points.length; i++) {
        const p = f.points[i], q = f.points[(i + 1) % f.points.length];
        if (Math.hypot(...sub(p, q)) < 1e-7) continue;
        const key = [p, q].map((p2) => p2.map((x) => x.toFixed(6)).join(",")).sort().join("|");
        if (!edges.has(key)) edges.set(key, { p, q, normals: [] });
        edges.get(key).normals.push(n);
      }
    }
    return [...edges.values()].filter((e) => e.normals.length === 1 || e.normals.some((n) => Math.abs(dot(n, e.normals[0])) < Math.cos(0.25))).map(({ p, q }) => [p, q]);
  }

  // outputs/exploracao-matematica/assets/geometry-nested.js
  var NESTED_SOLIDS = { prism: "Prisma", cylinder: "Cilindro", pyramid: "Pir\xE2mide", cone: "Cone", sphere: "Esfera" };
  var NESTED_PAIRS = Object.fromEntries(Object.keys(NESTED_SOLIDS).flatMap((inner) => Object.keys(NESTED_SOLIDS).filter((outer) => outer !== inner).map((outer) => [inner + outer[0].toUpperCase() + outer.slice(1), { inner, outer }])));
  var NESTED_HOSTS = { cylinderPrism: "prism", conePrism: "prism", pyramidPrism: "prism", spherePrism: "prism", conePyramid: "pyramid", spherePyramid: "pyramid", cylinderPyramid: "pyramid", prismPyramid: "pyramid" };
  var NESTED_TYPES = Object.fromEntries(Object.entries({ prismCylinder: "Prisma inscrito no cilindro", prismPyramid: "Prisma inscrito na pir\xE2mide", prismCone: "Prisma inscrito no cone", prismSphere: "Prisma inscrito na esfera", cylinderPyramid: "Cilindro inscrito na pir\xE2mide", pyramidCylinder: "Pir\xE2mide inscrita no cilindro", pyramidCone: "Pir\xE2mide inscrita no cone", pyramidSphere: "Pir\xE2mide inscrita na esfera", coneSphere: "Cone inscrito na esfera", sphereCube: "Esfera inscrita no cubo", cubeSphere: "Cubo inscrito na esfera", cylinderSphere: "Cilindro inscrito na esfera", coneCylinder: "Cone inscrito no cilindro", sphereCylinder: "Esfera inscrita no cilindro", cylinderCube: "Cilindro inscrito no cubo", cubeCylinder: "Cubo inscrito no cilindro", cylinderPrism: "Cilindro inscrito no prisma regular", conePrism: "Cone inscrito no prisma regular", pyramidPrism: "Pir\xE2mide inscrita no prisma regular", spherePrism: "Esfera inscrita no prisma regular", conePyramid: "Cone inscrito na pir\xE2mide regular", spherePyramid: "Esfera inscrita na pir\xE2mide regular", sphereCone: "Esfera inscrita no cone", cylinderCone: "Cilindro inscrito no cone" }).sort((a, b) => a[1].localeCompare(b[1], "pt-BR")));
  var positionNestedFaces = (faces, s) => faces.map((f) => ({ ...f, points: f.points.map(([x, y, z]) => [x, y + (s.centerY || 0), z]) }));
  function nestedSolids(s) {
    const R = s.a, n = s.n || 4, ap = R / (2 * Math.tan(Math.PI / n));
    let inner, outer, relation2;
    switch (s.nested) {
      case "prismCylinder":
      case "pyramidCylinder": {
        inner = { shape: s.nested === "prismCylinder" ? "regularPrism" : "regularPyramid", n, a: 2 * R * Math.sin(Math.PI / n) };
        outer = { shape: "cilindro" };
        relation2 = "Os v\xE9rtices da base regular tocam a circunfer\xEAncia do cilindro; as alturas coincidem.";
        break;
      }
      case "prismCone": {
        const H = s.h * s.nestedRatio, r = R * (1 - s.nestedRatio);
        inner = { shape: "regularPrism", n, a: 2 * r * Math.sin(Math.PI / n), h: H, centerY: -s.h / 2 + H / 2 };
        outer = { shape: "cone" };
        relation2 = "Os v\xE9rtices superiores do prisma tocam o cone. A base inferior est\xE1 no plano da base do cone.";
        break;
      }
      case "prismPyramid":
      case "cylinderPyramid": {
        const t = s.nestedRatio, H = s.h * t;
        inner = { shape: s.nested === "prismPyramid" ? "regularPrism" : "cilindro", n, a: (s.nested === "prismPyramid" ? R : ap) * (1 - t), h: H, centerY: -s.h / 2 + H / 2 };
        outer = { shape: "regularPyramid", n };
        relation2 = "O s\xF3lido apoia-se na base da pir\xE2mide e toca suas faces na se\xE7\xE3o superior, por semelhan\xE7a.";
        break;
      }
      case "pyramidCone":
        inner = { shape: "regularPyramid", n, a: 2 * R * Math.sin(Math.PI / n) };
        outer = { shape: "cone" };
        relation2 = "A pir\xE2mide compartilha o v\xE9rtice e a altura do cone, com os v\xE9rtices da base na circunfer\xEAncia.";
        break;
      case "prismSphere": {
        const half = R * s.nestedRatio, r = Math.sqrt(R * R - half * half);
        inner = { shape: "regularPrism", n, a: 2 * r * Math.sin(Math.PI / n), h: 2 * half };
        outer = { shape: "esfera" };
        relation2 = "Todos os v\xE9rtices do prisma pertencem \xE0 esfera: R\xB2 = \u03C1\xB2 + (h/2)\xB2.";
        break;
      }
      case "pyramidSphere":
      case "coneSphere": {
        const y = -R * s.nestedRatio, r = Math.sqrt(R * R - y * y), H = R - y;
        inner = { shape: s.nested === "pyramidSphere" ? "regularPyramid" : "cone", n, a: s.nested === "pyramidSphere" ? 2 * r * Math.sin(Math.PI / n) : r, h: H, centerY: (R + y) / 2 };
        outer = { shape: "esfera" };
        relation2 = "O v\xE9rtice superior e a borda da base pertencem \xE0 esfera; a altura e o raio obedecem \xE0 se\xE7\xE3o circular.";
        break;
      }
      case "sphereCone": {
        const g = Math.hypot(R, s.h), r = R * s.h / (R + g);
        inner = { shape: "esfera", a: r, centerY: -s.h / 2 + r };
        outer = { shape: "cone" };
        relation2 = "A esfera toca a base e a superf\xEDcie lateral do cone: r = R\xB7h / (R + g), com g a geratriz do cone.";
        break;
      }
      case "cylinderCone": {
        const t = s.nestedRatio, H = s.h * t;
        inner = { shape: "cilindro", a: R * (1 - t), h: H, centerY: -s.h / 2 + H / 2 };
        outer = { shape: "cone" };
        relation2 = "A base inferior do cilindro est\xE1 na base do cone. Por semelhan\xE7a, r/R + h/H = 1; a circunfer\xEAncia superior toca a superf\xEDcie lateral.";
        break;
      }
      case "cubeSphere":
        inner = { shape: "cubo", a: 2 * R / Math.sqrt(3) };
        outer = { shape: "esfera", a: R };
        relation2 = "A diagonal espacial do cubo \xE9 o di\xE2metro da esfera: a\u221A3 = 2R.";
        break;
      case "sphereCylinder":
        inner = { shape: "esfera", a: R };
        outer = { shape: "cilindro", a: R, h: 2 * R };
        relation2 = "O cilindro tem raio R e altura 2R; a esfera toca as bases e a superf\xEDcie lateral.";
        break;
      case "cylinderCube":
        inner = { shape: "cilindro", a: R, h: 2 * R };
        outer = { shape: "cubo", a: 2 * R };
        relation2 = "O di\xE2metro e a altura do cilindro coincidem com a aresta do cubo: a = 2R.";
        break;
      case "cubeCylinder":
        inner = { shape: "cubo", a: Math.SQRT2 * R };
        outer = { shape: "cilindro", a: R, h: Math.SQRT2 * R };
        relation2 = "A diagonal da face do cubo coincide com o di\xE2metro da base: a\u221A2 = 2R; h = a.";
        break;
      case "coneCylinder":
        inner = { shape: "cone", a: R };
        outer = { shape: "cilindro", a: R };
        relation2 = "Cone e cilindro t\xEAm o mesmo raio e a mesma altura.";
        break;
      case "cylinderPrism":
        inner = { shape: "cilindro", a: ap };
        outer = { shape: "regularPrism", n };
        relation2 = "O raio do cilindro \xE9 o ap\xF3tema da base regular: r = a / [2 tan(\u03C0/n)]. As alturas coincidem.";
        break;
      case "conePrism":
        inner = { shape: "cone", a: ap };
        outer = { shape: "regularPrism", n };
        relation2 = "A base do cone \xE9 o c\xEDrculo inscrito na base do prisma; o v\xE9rtice est\xE1 no centro da base superior.";
        break;
      case "pyramidPrism":
        inner = { shape: "regularPyramid", n };
        outer = { shape: "regularPrism", n };
        relation2 = "Prisma e pir\xE2mide compartilham a base e a altura. O volume da pir\xE2mide \xE9 um ter\xE7o do volume do prisma.";
        break;
      case "spherePrism":
        inner = { shape: "esfera", a: ap };
        outer = { shape: "regularPrism", n, h: 2 * ap };
        relation2 = "A esfera toca as duas bases e todas as faces laterais: R = ap e h = 2R.";
        break;
      case "conePyramid":
        inner = { shape: "cone", a: ap };
        outer = { shape: "regularPyramid", n };
        relation2 = "Cone e pir\xE2mide compartilham o v\xE9rtice e a altura; a base circular est\xE1 inscrita na base regular.";
        break;
      case "spherePyramid": {
        const g = Math.hypot(s.h, ap), r = ap * s.h / (ap + g);
        inner = { shape: "esfera", a: r, centerY: -s.h / 2 + r };
        outer = { shape: "regularPyramid", n };
        relation2 = "A esfera toca a base e todas as faces laterais. Seu raio \xE9 R = ap\xB7h / (ap + g), com g o ap\xF3tema lateral.";
        break;
      }
      case "cylinderSphere": {
        const half = R * s.nestedRatio;
        inner = { shape: "cilindro", a: Math.sqrt(R * R - half * half), h: 2 * half };
        outer = { shape: "esfera", a: R };
        relation2 = "O raio r e a meia altura do cilindro satisfazem r\xB2 + (h/2)\xB2 = R\xB2.";
        break;
      }
      default:
        inner = { shape: "esfera", a: R };
        outer = { shape: "cubo", a: 2 * R };
        relation2 = "A aresta do cubo \xE9 o di\xE2metro da esfera: a = 2R.";
    }
    const clean = { ...s, centerY: 0, spherePart: "whole", frustum: false, points: [], segments: [], planes: [], angles: [], labels: {} };
    return { inner: { ...clean, ...inner }, outer: { ...clean, ...outer }, name: NESTED_TYPES[s.nested] || NESTED_TYPES.sphereCube, relation: relation2 };
  }

  // outputs/exploracao-matematica/assets/geometry-platonic.js
  var PLATONIC_NAMES = { tetraedro: "Tetraedro", cubo: "Cubo \xB7 Hexaedro", octaedro: "Octaedro", dodecaedro: "Dodecaedro", icosaedro: "Icosaedro" };
  var sub2 = (a, b) => a.map((x, i) => x - b[i]);
  var dot2 = (a, b) => a.reduce((v2, x, i) => v2 + x * b[i], 0);
  var cross3 = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  var norm2 = (v2) => Math.hypot(...v2);
  var unit = (v2) => v2.map((x) => x / norm2(v2));
  function hull(vertices2) {
    const sets = /* @__PURE__ */ new Map(), N = vertices2.length;
    for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++) for (let k = j + 1; k < N; k++) {
      let n = cross3(sub2(vertices2[j], vertices2[i]), sub2(vertices2[k], vertices2[i]));
      if (norm2(n) < 1e-8) continue;
      n = unit(n);
      const distances = vertices2.map((p) => dot2(n, sub2(p, vertices2[i])));
      if (distances.some((d) => d > 1e-7) && distances.some((d) => d < -1e-7)) continue;
      const ids = distances.flatMap((d, i2) => Math.abs(d) < 1e-7 ? [i2] : []), key = ids.join(",");
      if (sets.has(key)) continue;
      const center2 = [0, 1, 2].map((a) => ids.reduce((sum, i2) => sum + vertices2[i2][a], 0) / ids.length);
      if (dot2(n, center2) < 0) n = n.map((x) => -x);
      const u = unit(sub2(vertices2[ids[0]], center2)), v2 = cross3(n, u);
      ids.sort((a, b) => Math.atan2(dot2(sub2(vertices2[a], center2), v2), dot2(sub2(vertices2[a], center2), u)) - Math.atan2(dot2(sub2(vertices2[b], center2), v2), dot2(sub2(vertices2[b], center2), u)));
      sets.set(key, ids);
    }
    return [...sets.values()];
  }
  var phi = (1 + Math.sqrt(5)) / 2;
  var ico = [];
  for (const a of [-1, 1]) for (const b of [-phi, phi]) ico.push([0, a, b], [a, b, 0], [b, 0, a]);
  var cube = [];
  for (const a of [-1, 1]) for (const b of [-1, 1]) for (const c of [-1, 1]) cube.push([a, b, c]);
  var vertices = { tetraedro: [[1, 1, 1], [1, -1, -1], [-1, 1, -1], [-1, -1, 1]], cubo: cube, octaedro: [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]], icosaedro: ico };
  vertices.dodecaedro = hull(ico).map((ids) => [0, 1, 2].map((a) => ids.reduce((v2, i) => v2 + ico[i][a], 0) / ids.length));
  var templates = Object.fromEntries(Object.entries(vertices).map(([key, vertices2]) => [key, { vertices: vertices2, polygons: hull(vertices2) }]));
  var truncatedTemplates = /* @__PURE__ */ new Map();
  function truncatedTemplate(shape, amount) {
    if (truncatedTemplates.has(shape + amount)) return truncatedTemplates.get(shape + amount);
    const original = templates[shape] || templates.tetraedro, p = original.polygons[0].length, t = amount / (2 + 2 * Math.cos(Math.PI / p)), vertices2 = [], directed = /* @__PURE__ */ new Map(), neighbors = original.vertices.map(() => /* @__PURE__ */ new Set());
    const cut = (a, b) => {
      const key = a + "," + b;
      if (!directed.has(key)) {
        directed.set(key, vertices2.length);
        vertices2.push(original.vertices[a].map((v2, i) => v2 * (1 - t) + original.vertices[b][i] * t));
      }
      neighbors[a].add(b);
      return directed.get(key);
    };
    const polygons = original.polygons.map((face3) => face3.flatMap((v2, i) => {
      const next = face3[(i + 1) % face3.length];
      return [cut(v2, next), cut(next, v2)];
    }));
    original.vertices.forEach((center2, i) => {
      const ids = [...neighbors[i]].map((j) => cut(i, j)), normal = unit(center2), u = unit(sub2(vertices2[ids[0]], center2)), v2 = unit(cross3(normal, u));
      ids.sort((a, b) => Math.atan2(dot2(sub2(vertices2[a], center2), v2), dot2(sub2(vertices2[a], center2), u)) - Math.atan2(dot2(sub2(vertices2[b], center2), v2), dot2(sub2(vertices2[b], center2), u)));
      polygons.push(ids);
    });
    const result = { vertices: vertices2, polygons };
    truncatedTemplates.set(shape + amount, result);
    return result;
  }
  function platonicModel(shape, a = 4, truncated = false) {
    const amount = truncated === true ? 1 : Math.max(0, Math.min(1, Number(truncated) || 0)), t = amount > 0 ? truncatedTemplate(shape, amount) : templates[shape] || templates.tetraedro, edge = norm2(sub2((templates[shape] || templates.tetraedro).vertices[(templates[shape] || templates.tetraedro).polygons[0][0]], (templates[shape] || templates.tetraedro).vertices[(templates[shape] || templates.tetraedro).polygons[0][1]])), vertices2 = t.vertices.map((p) => p.map((x) => x * a / edge)), edges = /* @__PURE__ */ new Map();
    const faces = t.polygons.map((indices, i) => {
      indices.forEach((v2, j) => {
        const b = indices[(j + 1) % indices.length], key = [v2, b].sort((a2, b2) => a2 - b2).join(",");
        if (!edges.has(key)) edges.set(key, { a: v2, b, faces: [] });
        edges.get(key).faces.push("poly" + i);
      });
      return { indices: [...indices], points: indices.map((i2) => vertices2[i2]), id: "poly" + i, group: "lateral", smooth: false };
    });
    return { vertices: vertices2, faces, edges: [...edges.values()] };
  }
  function platonicMeasures(shape, a, truncated = false) {
    const m = platonicModel(shape, a, truncated);
    let area = 0, volume = 0;
    for (const f of m.faces) for (let i = 1; i < f.points.length - 1; i++) {
      const [p, q, r] = [f.points[0], f.points[i], f.points[i + 1]];
      area += norm2(cross3(sub2(q, p), sub2(r, p))) / 2;
      volume += dot2(p, cross3(q, r)) / 6;
    }
    return { base: 0, topBase: 0, perimeter: 0, apothem: 0, g: 0, lateral: area, area, volume: Math.abs(volume), height: Math.max(...m.vertices.map((p) => p[1])) - Math.min(...m.vertices.map((p) => p[1])) };
  }

  // outputs/exploracao-matematica/assets/geometry-workbench-model.js
  var sub3 = (a, b) => a.map((x, i) => x - b[i]);
  var dot3 = (a, b) => a.reduce((n, x, i) => n + x * b[i], 0);
  var unit2 = (v2) => scale(v2, 1 / (norm(v2) || 1));
  var SPHERE_PARTS = { whole: "Esfera completa", cap: "Calota esf\xE9rica", wedge: "Cunha esf\xE9rica", lune: "Fuso esf\xE9rico" };
  var solidName = (s) => s.shape === "esfera" ? SPHERE_PARTS[s.spherePart || "whole"] : SHAPES[s.shape] + (s.tool === "platonic" && s.truncate ? " truncado" : "");
  var SHAPES = { tetraedro: "Tetraedro", octaedro: "Octaedro", dodecaedro: "Dodecaedro", icosaedro: "Icosaedro", cubo: "Cubo", prisma: "Prisma retangular", regularPrism: "Prisma regular", piramide: "Pir\xE2mide quadrangular", regularPyramid: "Pir\xE2mide regular", cilindro: "Cilindro", cone: "Cone", esfera: "Esfera" };
  var VISIBLE_SHAPES = Object.fromEntries(["cubo", "regularPrism", "cilindro", "regularPyramid", "cone", "esfera"].map((key) => [key, SHAPES[key]]));
  var EXPERIENCES = { platonic: "S\xF3lidos de Plat\xE3o", pair: "S\xF3lido e Planifica\xE7\xE3o", compare: "Comparar s\xF3lidos", slice: "Plano m\xF3vel e se\xE7\xE3o", revolution: "Revolu\xE7\xE3o", nested: "Inscritos e circunscritos" };
  var REVOLUTION_SHAPES = { cilindro: "Cilindro", cone: "Cone", esfera: "Esfera" };
  var isPlatonic = (s) => Object.hasOwn(PLATONIC_NAMES, s.shape) && (s.shape !== "cubo" || s.tool === "platonic");
  var isPyramid = (s) => ["piramide", "regularPyramid", "cone"].includes(s.shape);
  var isRound = (s) => ["cilindro", "cone", "esfera"].includes(s.shape);
  var height = (s) => s.shape === "cubo" ? s.a : s.shape === "esfera" ? 2 * s.a : s.h;
  var defaults = () => ({ mode: "explore", truncate: false, truncation: 100, platonicOpening: 100, platonicSpeed: 1, revolutionSpeed: 1, platonicNet: false, triangleApothem: false, triangleVertex: false, triangleFace: false, radicalA: 1, radicalH: 1, radicalG: 1, secondRadicalA: 1, secondRadicalH: 1, secondRadicalG: 1, axisOrigin: "auto", showVertexCoordinates: false, showAxes: false, showGrid: false, axisExtent: 12, axisStep: 2, axisX: "x", axisY: "y", axisZ: "z", tool: "pair", lockProportions: false, motion: "revolve", revolutionAngle: 180, revolutionSpan: 0, revolutionAxis: "y", netOpening: 100, palette: "didactic", solidColor: "#70a58a", transparency: 0, outlineEdges: true, spherePart: "whole", capHeight: 2, wedgeAngle: 90, shape: "cubo", a: 4, b: 3, h: 6, n: 4, dimensionDrivers: ["a", "h"], frustum: false, top: 2, rx: 0.38, ry: 0.56, zoom: 1, face: "", highlight: "all", k: 2, tilt: 0, azimuth: 0, offset: 0, second: "cilindro", secondN: 4, secondDimensionDrivers: ["a", "h"], secondRx: 0.38, secondRy: 0.56, secondZoom: 1, secondTransparency: 0, secondOutlineEdges: true, secondA: 4, secondH: 6, secondB: 3, link: "none", nested: "cylinderSphere", nestedRatio: 0.7, cavalieri: "shear", level: 0.5, shear: 2, showLabels: false, showVertices: false, showMeasures: true, hiddenEdges: true, fill: true, lineWidth: 1.5, widthCm: 15, heightCm: 10, exact: true, hideAnswers: false, measureA: true, measureH: true, measureB: true, measureG: true, triangleLabels: {}, labels: {}, points: [], segments: [], planes: [], angles: [], selected: [], coordinateMode: false, construction: "segment", vertexIndex: 0, segmentIndex: 0, sceneTitle: "Hip\xF3tese", scenePhase: "Hip\xF3tese" });
  var number = (v2, d, lo, hi) => Number.isFinite(v2) ? Math.min(hi, Math.max(lo, v2)) : d;
  var choice = (v2, list, d) => list.includes(v2) ? v2 : d;
  var short = (v2, d = "") => typeof v2 === "string" ? v2.slice(0, 80) : d;
  function sanitizeStudio(raw = {}) {
    const d = defaults(), s = { ...d };
    for (const k of Object.keys(d)) if (typeof d[k] === "boolean" && typeof raw[k] === "boolean") s[k] = raw[k];
    for (const [k, lo, hi] of [["revolutionSpeed", 0.25, 2], ["platonicSpeed", 0.25, 2], ["platonicOpening", 0, 100], ["truncation", 0, 100], ["axisExtent", 1, 30], ["axisStep", 0.5, 10], ["secondN", 3, 6], ["secondRx", -Math.PI, Math.PI], ["secondRy", -100, 100], ["secondZoom", 0.4, 2.5], ["secondTransparency", 0, 85], ["capHeight", 0.05, 40], ["wedgeAngle", 1, 360], ["revolutionSpan", 0, 160], ["revolutionAngle", 0, 360], ["netOpening", 0, 100], ["a", 0.5, 20], ["h", 0.5, 20], ["b", 0.5, 20], ["top", 0.1, 20], ["n", 3, 6], ["rx", -Math.PI, Math.PI], ["ry", -100, 100], ["zoom", 0.4, 2.5], ["k", 0.25, 3], ["tilt", -90, 90], ["azimuth", -180, 180], ["offset", -1, 1], ["secondA", 0.5, 20], ["secondH", 0.5, 20], ["secondB", 0.5, 20], ["nestedRatio", 0.1, 0.95], ["level", 0, 1], ["shear", -8, 8], ["lineWidth", 0.5, 5], ["widthCm", 3, 30], ["heightCm", 3, 25], ["vertexIndex", 0, 100], ["segmentIndex", 0, 40]]) s[k] = number(raw[k], d[k], lo, hi);
    for (const key of ["axisX", "axisY", "axisZ"]) s[key] = short(raw[key], d[key]).trim().slice(0, 12) || d[key];
    for (const key of ["radicalA", "radicalH", "radicalG", "secondRadicalA", "secondRadicalH", "secondRadicalG"]) s[key] = [1, 2, 3].includes(raw[key]) ? raw[key] : 1;
    s.hiddenEdges = true;
    s.measureB = false;
    s.lockProportions = false;
    s.lineWidth = 1.5;
    s.hideAnswers = false;
    s.axisOrigin = choice(raw.axisOrigin, ["auto", "base", "center", ...Array.from({ length: 100 }, (_, i) => String(i))], "auto");
    s.spherePart = choice(raw.spherePart, Object.keys(SPHERE_PARTS), "whole");
    s.wedgeAngle = Math.round(s.wedgeAngle);
    s.revolutionAngle = Math.round(s.revolutionAngle);
    s.n = Math.round(s.n);
    s.secondN = Math.round(s.secondN);
    s.top = Math.min(s.a, s.top);
    s.shape = choice(raw.shape, Object.keys(SHAPES), "cubo");
    s.second = choice(raw.second, Object.keys(SHAPES), "cilindro");
    s.mode = choice(raw.mode, ["explore", "build", "figure"], "explore");
    s.tool = choice(raw.tool, ["pair", "compare", "decompose", "slice", "scale", "nested", "legacy", "revolution", "platonic"], "pair");
    if (!["nested", "cavalieri"].includes(s.tool) && ["cubo", "esfera"].includes(s.shape)) {
      s.a = 10;
      s.capHeight = Math.min(s.capHeight, 20);
    }
    if (s.tool === "platonic") {
      s.a = 10;
      s.showMeasures = false;
    }
    s.motion = choice(raw.motion, ["rotate", "revolve"], "revolve");
    if (s.tool === "revolution") {
      s.motion = "revolve";
      s.spherePart = "whole";
    }
    s.revolutionAxis = choice(raw.revolutionAxis, ["x", "y"], "y");
    s.highlight = choice(raw.highlight, ["all", "base", "lateral", "volume"], "all");
    s.link = choice(raw.link, ["none", "height", "radius", "base", "baseHeight", "volume"], "none");
    if (s.tool === "compare") {
      s.link = "none";
      if (["cubo", "esfera"].includes(s.second)) s.secondA = 10;
    }
    if (s.tool === "revolution" && !Object.hasOwn(REVOLUTION_SHAPES, s.shape)) s.shape = "cilindro";
    s.nested = choice(raw.nested, Object.keys(NESTED_TYPES), "cylinderSphere");
    s.cavalieri = choice(raw.cavalieri, ["shear", "cone"], "shear");
    s.construction = choice(raw.construction, ["segment", "plane", "angle"], "segment");
    s.sceneTitle = short(raw.sceneTitle, "Hip\xF3tese");
    s.scenePhase = choice(raw.scenePhase, ["Hip\xF3tese", "Experimento", "Conclus\xE3o"], "Hip\xF3tese");
    s.face = short(raw.face);
    const validPoint = (p) => Array.isArray(p) && p.length === 3 && p.every((x) => Number.isFinite(x) && Math.abs(x) <= 100);
    s.points = Array.isArray(raw.points) ? raw.points.slice(0, 24).filter((p) => p && validPoint(p.p)).map((p) => ({ p: p.p, name: short(p.name, "P") })) : [];
    s.triangleLabels = {};
    if (raw.triangleLabels && typeof raw.triangleLabels === "object") {
      for (const [k, v2] of Object.entries(raw.triangleLabels).slice(0, 32)) if (/^[A-Za-z0-9/]{1,12}$/.test(k) && v2 && typeof v2 === "object") s.triangleLabels[k] = { dx: number(v2.dx, 0, -600, 600), dy: number(v2.dy, 0, -600, 600) };
    }
    s.labels = {};
    if (raw.labels && typeof raw.labels === "object") {
      for (const [k, v2] of Object.entries(raw.labels).slice(0, 100)) if (/^\d+$/.test(k) && v2 && typeof v2 === "object") s.labels[k] = { name: short(v2.name), dx: number(v2.dx, 10, -180, 180), dy: number(v2.dy, -12, -180, 180) };
    }
    const ids = (v2) => Array.isArray(v2) && v2.every((i) => Number.isInteger(i) && i >= 0 && i < 100);
    for (const [key, count] of [["segments", 2], ["planes", 3], ["angles", 3]]) s[key] = Array.isArray(raw[key]) ? raw[key].slice(0, 24).filter((v2) => v2 && ids(v2.ids) && v2.ids.length === count && new Set(v2.ids).size === count).map((v2) => ({ ids: v2.ids, name: short(v2.name, key === "segments" ? "d" : "\u03B1"), value: short(v2.value), dx: number(v2.dx, 10, -180, 180), dy: number(v2.dy, -12, -180, 180), ends: choice(v2.ends, ["dot", "arrow", "tick", "none"], "dot") })) : [];
    if (raw.legacy && typeof raw.legacy === "object") {
      const { studio, ...legacy } = raw.legacy;
      s.legacy = sanitizeGeometry(legacy);
    }
    s.capHeight = Math.min(s.capHeight, 2 * s.a);
    const style = appearance(raw);
    s.palette = style.palette;
    s.solidColor = style.color;
    s.transparency = style.transparency;
    s.outlineEdges = style.edges;
    for (const [second, primary] of [["secondRx", "rx"], ["secondRy", "ry"], ["secondZoom", "zoom"], ["secondTransparency", "transparency"], ["secondOutlineEdges", "outlineEdges"], ["secondN", "n"]]) if (raw[second] === void 0) s[second] = s[primary];
    s.dimensionDrivers = dimensionPair(raw.dimensionDrivers);
    s.secondDimensionDrivers = dimensionPair(raw.secondDimensionDrivers);
    s.outlineEdges = true;
    s.secondOutlineEdges = true;
    return s;
  }
  function regularBase(a, n, y = 0) {
    const radius = a / (2 * Math.sin(Math.PI / n));
    return Array.from({ length: n }, (_, i) => [radius * Math.cos(2 * Math.PI * i / n - Math.PI / 2 - Math.PI / n), y, radius * Math.sin(2 * Math.PI * i / n - Math.PI / 2 - Math.PI / n)]);
  }
  var face2 = (points, id, group = "lateral", smooth = false) => ({ points, id, group, smooth });
  function model(s, net = false, opening = 100) {
    if (isPlatonic(s)) return net ? { vertices: [], faces: [], edges: [] } : platonicModel(s.shape, s.a, s.truncate ? s.truncation / 100 : 0);
    const t = Math.max(0, Math.min(100, opening)) / 100;
    const H = height(s), tr = s.frustum && isPyramid(s), regular = s.shape.startsWith("regular");
    let faces = [];
    if (regular) {
      const n = s.n, base = regularBase(s.a, n, net ? 0 : -H / 2), pyramid = s.shape === "regularPyramid", upper = regularBase(pyramid ? tr ? s.top : 0 : s.a, n, net ? H : H / 2);
      faces = [face2(base, "base0", "base")];
      if (!net) {
        if (!pyramid || tr) faces.push(face2(upper, "base1", "base"));
        for (let i = 0; i < n; i++) faces.push(face2(pyramid && !tr ? [base[i], base[(i + 1) % n], [0, H / 2, 0]] : [base[i], base[(i + 1) % n], upper[(i + 1) % n], upper[i]], "side" + i));
      } else {
        const ap = s.a / (2 * Math.tan(Math.PI / n)), delta = pyramid ? ap * (1 - (tr ? s.top / s.a : 0)) : 0;
        const angle = (pyramid ? Math.PI - Math.atan2(H, delta) : Math.PI / 2) * t;
        const distance = H * Math.sin(angle) - delta * Math.cos(angle), y = H * Math.cos(angle) + delta * Math.sin(angle);
        for (let i = 0; i < n; i++) {
          const p = base[i], q = base[(i + 1) % n], mid = scale(add(p, q), 0.5), out = unit2(mid), dir = unit2(sub3(q, p));
          const at = (u) => add(add(mid, scale(out, distance)), [dir[0] * u, y, dir[2] * u]);
          faces.push(face2(pyramid && !tr ? [p, q, at(0)] : [p, q, at((pyramid ? s.top : s.a) / 2), at(-(pyramid ? s.top : s.a) / 2)], "side" + i));
          if (i === 0 && (!pyramid || tr)) {
            const top = regularBase(pyramid ? s.top : s.a, n, H), topMid = scale(add(top[0], top[1]), 0.5), capAngle = Math.PI * t;
            const points = top.map((v2) => {
              const rel = sub3(v2, topMid), u = dot3(rel, dir), w = dot3(rel, out);
              return add(at(u), add(scale(out, w * Math.cos(capAngle)), [0, -w * Math.sin(capAngle), 0]));
            });
            faces.push(face2(points, "base1", "base"));
          }
        }
      }
    } else if (["cubo", "prisma", "piramide"].includes(s.shape)) {
      const fs = s.shape === "piramide" ? tr ? frustumNet("piramide", s.a, s.top, H, net ? t : 0) : pyramidNet(s.a, H, net ? t : 0) : cuboidNet(s.a, H, s.shape === "cubo" ? s.a : s.b, net ? t : 0);
      faces = fs.map((f, i) => face2(f.points.map((p) => add(p, [0, net ? 0 : -H / 2, 0])), i === 0 ? "base0" : i === 5 ? "base1" : "side" + (i - 1), i === 0 || i === 5 ? "base" : "lateral"));
    } else {
      if (net && s.shape === "esfera") return { faces: [], vertices: [], edges: [] };
      const fs = solidScene({ ...s, type: s.shape, view: net ? "net" : "solid", opening: t * 100, part: s.shape === "esfera" ? s.spherePart === "lune" ? "wedge" : s.spherePart || "whole" : "whole", capHeight: s.capHeight, wedge: s.wedgeAngle }).faces;
      let baseIndex = 0, cutIndex = 0;
      faces = fs.filter((f) => s.spherePart !== "lune" || !f.cut).map((f) => {
        if (s.shape === "esfera" && s.spherePart === "wedge" && f.cut) return face2(f.points, "cut" + cutIndex++, "cut", false);
        const flat = f.points.every((p) => Math.abs(p[1] - f.points[0][1]) < 1e-7);
        const base = net ? !f.smooth : (s.shape !== "esfera" || s.spherePart === "cap") && flat;
        return face2(f.points, base ? "base" + baseIndex++ : "lateral", base ? "base" : "lateral", f.smooth);
      });
    }
    const vertices2 = [], lookup = /* @__PURE__ */ new Map(), edges = /* @__PURE__ */ new Map();
    const index = (p) => {
      const k = p.map((x) => x.toFixed(7)).join(",");
      if (!lookup.has(k)) {
        lookup.set(k, vertices2.length);
        vertices2.push(p);
      }
      return lookup.get(k);
    };
    faces.forEach((f) => {
      f.indices = f.points.map(index);
      f.indices.forEach((a, i) => {
        const b = f.indices[(i + 1) % f.indices.length], key = [a, b].sort((x, y) => x - y).join(",");
        if (!edges.has(key)) edges.set(key, { a, b, faces: [] });
        edges.get(key).faces.push(f.id);
      });
    });
    return { faces, vertices: vertices2, edges: [...edges.values()] };
  }
  function measures(s) {
    if (isPlatonic(s)) return platonicMeasures(s.shape, s.a, s.truncate ? s.truncation / 100 : 0);
    if (s.shape === "esfera" && s.spherePart === "lune") {
      const area = 4 * Math.PI * s.a * s.a * s.wedgeAngle / 360;
      return { base: 0, topBase: 0, perimeter: 2 * Math.PI * s.a, apothem: 0, g: 0, lateral: area, area, volume: 0, height: 2 * s.a };
    }
    if (s.shape === "esfera" && s.spherePart === "cap") {
      const m = capMetrics(s.a, s.capHeight);
      return { base: m.base, topBase: 0, perimeter: 2 * Math.PI * m.baseRadius, apothem: 0, g: 0, lateral: m.curved, area: m.total, volume: m.volume, height: s.capHeight };
    }
    if (s.shape === "esfera" && s.spherePart === "wedge") {
      const m = wedgeMetrics(s.a, s.wedgeAngle);
      return { base: m.cut, topBase: 0, perimeter: 0, apothem: 0, g: 0, lateral: m.curved, area: m.total, volume: m.volume, height: 2 * s.a };
    }
    const H = height(s), tr = s.frustum && isPyramid(s), pyramid = isPyramid(s), regular = s.shape.startsWith("regular"), round = isRound(s);
    const n = regular ? s.n : 4, apothem = regular ? s.a / (2 * Math.tan(Math.PI / n)) : s.a / 2;
    const base = s.shape === "esfera" ? 0 : round ? Math.PI * s.a * s.a : s.shape === "prisma" ? s.a * s.b : regular ? n * s.a * apothem / 2 : s.a * s.a;
    const perimeter = round ? 2 * Math.PI * s.a : s.shape === "prisma" ? 2 * (s.a + s.b) : n * s.a;
    const topBase = tr ? base * (s.top / s.a) ** 2 : pyramid ? 0 : base;
    const g = pyramid ? Math.hypot(H, (round ? s.a : apothem) * (1 - (tr ? s.top / s.a : 0))) : H;
    const lateral2 = s.shape === "esfera" ? 4 * Math.PI * s.a * s.a : pyramid ? perimeter * (1 + (tr ? s.top / s.a : 0)) * g / 2 : perimeter * H;
    const volume = s.shape === "esfera" ? 4 * Math.PI * s.a ** 3 / 3 : pyramid ? H * (base + topBase + Math.sqrt(base * topBase)) / 3 : base * H;
    return { base, topBase, perimeter, apothem, g, lateral: lateral2, area: base + topBase + lateral2, volume, height: H };
  }
  function slantData(s) {
    if (!isPyramid(s)) return null;
    const cone = s.shape === "cone", H = height(s), tr = !!s.frustum, baseApothem = cone ? s.a : s.shape.startsWith("regular") ? s.a / (2 * Math.tan(Math.PI / s.n)) : s.a / 2, run = baseApothem * (1 - (tr ? s.top / s.a : 0));
    let p, q;
    if (cone) {
      p = [-s.a * Math.sin(-0.24), -H / 2, s.a * Math.cos(-0.24)];
      q = [-(tr ? s.top : 0) * Math.sin(-0.24), H / 2, (tr ? s.top : 0) * Math.cos(-0.24)];
    } else {
      const n = s.shape.startsWith("regular") ? s.n : 4, base = regularBase(s.a, n, -H / 2), top = regularBase(tr ? s.top : 0, n, H / 2);
      const angle = [3, 5, 6].includes(n) ? -0.24 : 0.56, depth = (p2) => -p2[0] * Math.sin(angle) + p2[2] * Math.cos(angle), edge = base.reduce((best, p2, i) => depth(p2) + depth(base[(i + 1) % n]) > depth(base[best]) + depth(base[(best + 1) % n]) + 1e-9 ? i : best, 0);
      p = scale(add(base[edge], base[(edge + 1) % n]), 0.5);
      q = tr ? scale(add(top[edge], top[(edge + 1) % n]), 0.5) : [0, H / 2, 0];
    }
    return { g: Math.hypot(H, run), run, min: Math.hypot(0.5, run), max: Math.hypot(20, run), p, q, label: cone ? "Geratriz (g)" : "Ap\xF3tema lateral (g)" };
  }
  function dimensionPair(drivers, edited) {
    const pair = Array.isArray(drivers) && drivers.length === 2 && new Set(drivers).size === 2 && drivers.every((k) => ["a", "h", "g"].includes(k)) ? [...drivers] : ["a", "h"];
    return edited ? [...pair.filter((k) => k !== edited), edited].slice(-2) : pair;
  }
  var slantFactor = (s) => s.shape === "cone" ? 1 : s.shape === "regularPyramid" ? 1 / (2 * Math.tan(Math.PI / s.n)) : 0.5;
  function solveDimensions(s, drivers, changes = {}) {
    if (!slantData(s)) throw new RangeError("Este s\xF3lido n\xE3o tem medida lateral.");
    const pair = dimensionPair(drivers), v2 = { a: s.a, h: s.h, g: slantData(s).g, ...changes }, c = slantFactor(s), top = s.frustum ? s.top : 0;
    const dependent = ["a", "h", "g"].find((k) => !pair.includes(k));
    if (dependent === "g") v2.g = Math.hypot(v2.h, c * (v2.a - top));
    if (dependent === "h") v2.h = Math.sqrt(v2.g * v2.g - (c * (v2.a - top)) ** 2);
    if (dependent === "a") v2.a = top + Math.sqrt(v2.g * v2.g - v2.h * v2.h) / c;
    if (!Object.values(v2).every(Number.isFinite) || v2.a < Math.max(0.5, top) - 1e-7 || v2.a > 20 + 1e-7 || v2.h < 0.5 - 1e-7 || v2.h > 20 + 1e-7 || v2.g <= 0) throw new RangeError("Essas medidas n\xE3o formam um s\xF3lido com lado/raio e altura entre 0,5 e 20.");
    return { a: Math.max(0.5, Math.min(20, v2.a)), h: Math.max(0.5, Math.min(20, v2.h)), g: v2.g, drivers: pair };
  }
  function dimensionBounds(s, key, drivers) {
    const pair = dimensionPair(drivers, key), c = slantFactor(s), top = s.frustum ? s.top : 0, amin = Math.max(0.5, top), g = slantData(s).g;
    if (!pair.includes("g")) return key === "a" ? [amin, 20] : [0.5, 20];
    if (pair.includes("a")) return key === "g" ? [Math.hypot(0.5, c * (s.a - top)), Math.hypot(20, c * (s.a - top))] : [Math.max(amin, top + Math.sqrt(Math.max(0, g * g - 400)) / c), Math.min(20, top + Math.sqrt(Math.max(0, g * g - 0.25)) / c)];
    return key === "g" ? [Math.hypot(s.h, c * (amin - top)), Math.hypot(s.h, c * (20 - top))] : [Math.max(0.5, Math.sqrt(Math.max(0, g * g - (c * (20 - top)) ** 2))), Math.min(20, Math.sqrt(Math.max(0, g * g - (c * (amin - top)) ** 2)))];
  }
  function comparison(s) {
    const t = { ...s, radicalA: s.secondRadicalA, radicalH: s.secondRadicalH, radicalG: s.secondRadicalG, dimensionDrivers: s.secondDimensionDrivers, shape: s.second, spherePart: "whole", n: s.secondN ?? s.n, rx: s.secondRx ?? s.rx, ry: s.secondRy ?? s.ry, zoom: s.secondZoom ?? s.zoom, transparency: s.secondTransparency ?? s.transparency, outlineEdges: s.secondOutlineEdges ?? s.outlineEdges, a: s.secondA, b: s.secondB, h: s.secondH, frustum: false, points: [], segments: [], planes: [], angles: [], labels: {} }, m = measures(s);
    if (["height", "baseHeight"].includes(s.link)) {
      t.h = m.height;
      if (t.shape === "cubo") t.a = m.height;
      if (t.shape === "esfera") t.a = m.height / 2;
    }
    if (s.link === "radius") t.a = s.a;
    if (["base", "baseHeight"].includes(s.link) && t.shape !== "esfera") {
      const factor = Math.sqrt(m.base / measures(t).base);
      t.a *= factor;
      if (t.shape === "prisma") t.b *= factor;
    }
    if (s.link === "volume") {
      if (["esfera", "cubo"].includes(t.shape)) t.a *= Math.cbrt(m.volume / measures(t).volume);
      else t.h *= m.volume / measures(t).volume;
    }
    if (s.link === "baseHeight" && t.shape === "cubo" && Math.abs(t.a - m.height) > 1e-7) {
      t.shape = "prisma";
      t.b = t.a;
      t.h = m.height;
    }
    return t;
  }
  function comparisonDimensions(s) {
    const t = comparison(s), simple = ["cubo", "esfera"].includes(t.shape), fields = [{ key: "secondA", value: t.a, label: t.shape === "esfera" || ["cilindro", "cone"].includes(t.shape) ? "Raio (r)" : t.shape === "cubo" ? "Aresta (a)" : "Lado da base (a)", calculated: simple ? s.link !== "none" : ["radius", "base", "baseHeight"].includes(s.link) }];
    if (!simple) fields.push({ key: "secondH", value: t.h, label: "Altura (h)", calculated: ["height", "baseHeight", "volume"].includes(s.link) });
    if (t.shape === "prisma") fields.push({ key: "secondB", value: t.b, label: "Largura (b)", calculated: ["base", "baseHeight"].includes(s.link) });
    return fields;
  }
  function planeNormal(tilt, azimuth) {
    const t = tilt * Math.PI / 180, a = azimuth * Math.PI / 180;
    return [Math.sin(t) * Math.cos(a), Math.cos(t), Math.sin(t) * Math.sin(a)];
  }
  function planeBasis(n) {
    const u = unit2(cross(n, Math.abs(n[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0]));
    return [u, unit2(cross(n, u))];
  }
  function planeThrough(points) {
    const n = cross(sub3(points[1], points[0]), sub3(points[2], points[0]));
    if (norm(n) < 1e-8) throw Error("Escolha tr\xEAs pontos n\xE3o alinhados para definir um plano.");
    const normal = unit2(n);
    return { normal, d: dot3(normal, points[0]) };
  }
  function section(faces, normal, d) {
    const found = [], push = (p) => {
      if (!found.some((q) => norm(sub3(p, q)) < 1e-6)) found.push(p);
    };
    for (const f of faces) for (let i = 0; i < f.points.length; i++) {
      const p = f.points[i], q = f.points[(i + 1) % f.points.length], a = dot3(normal, p) - d, b = dot3(normal, q) - d;
      if (Math.abs(a) < 1e-7) push(p);
      if (a * b < 0) push(add(p, scale(sub3(q, p), a / (a - b))));
    }
    if (found.length < 3) return { points: found, area: 0, sides: [], flat: [] };
    const c = scale(found.reduce((v3, p) => add(v3, p), [0, 0, 0]), 1 / found.length), [u, v2] = planeBasis(normal);
    found.sort((a, b) => Math.atan2(dot3(sub3(a, c), v2), dot3(sub3(a, c), u)) - Math.atan2(dot3(sub3(b, c), v2), dot3(sub3(b, c), u)));
    let points = found.filter((p, i) => norm(cross(sub3(p, found[(i + found.length - 1) % found.length]), sub3(found[(i + 1) % found.length], p))) > 1e-7);
    if (points.length < 3) points = found;
    return { points, area: area3D(points), sides: points.map((p, i) => norm(sub3(points[(i + 1) % points.length], p))), flat: points.map((p) => [dot3(sub3(p, c), u), dot3(sub3(p, c), v2)]) };
  }
  function mobileSection(s) {
    const faces = model(s).faces, normal = planeNormal(s.tilt, s.azimuth), extent = Math.max(...faces.flatMap((f) => f.points.map((p) => Math.abs(dot3(normal, p))))), d = s.offset * extent;
    return { ...section(faces, normal, d), normal, d, extent };
  }
  function exactNumber(x) {
    if (Math.abs(x) < 1e-9) return "0";
    if (Math.abs(x - Math.round(x)) < 1e-8) return String(Math.round(x));
    for (let d = 2; d <= 1e3; d++) if (Math.abs(x * d - Math.round(x * d)) < 1e-8) return `${Math.round(x * d)}/${d}`;
    return String(+x.toFixed(4)).replace(".", ",");
  }
  function radical(x) {
    const square = x * x;
    if (Math.abs(square - Math.round(square)) < 1e-7) {
      let n = Math.round(square), k = 1;
      for (let i = Math.floor(Math.sqrt(n)); i >= 2; i--) if (n % (i * i) === 0) {
        k = i;
        n /= i * i;
        break;
      }
      return n === 1 ? String(k) : `${k === 1 ? "" : k}\u221A${n}`;
    }
    for (let d = 1; d <= 100; d++) if (Math.abs(square * d - Math.round(square * d)) < 1e-8) return `\u221A(${Math.round(square * d)}${d === 1 ? "" : "/" + d})`;
    return "\u2248 " + new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 3 }).format(x);
  }
  function formatMeasure(value, s, pi2 = false) {
    if (!pi2) for (const [key, v2] of [["A", s.a], ["H", s.h], ["G", slantData(s)?.g]]) {
      const n = s["radical" + key];
      if ([2, 3].includes(n) && Number.isFinite(v2) && Math.abs(value - v2) < 1e-8) return new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 1 }).format(value / Math.sqrt(n)) + "\u221A" + n;
    }
    return s.exact ? pi2 ? `${exactNumber(value / Math.PI)}\u03C0` : radical(value) : new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 1 }).format(value);
  }
  function constructionPoints(s) {
    const m = model(s);
    const vertices2 = isRound(s) ? s.shape === "esfera" ? [[0, 0, 0], [s.a, 0, 0], [0, s.a, 0]] : [[0, -s.h / 2, 0], [s.a, -s.h / 2, 0], [0, s.h / 2, 0], ...s.shape === "cilindro" ? [[s.a, s.h / 2, 0]] : []] : m.vertices;
    return [...vertices2, ...s.points.map((p) => p.p)];
  }
  function angleAt(a, b, c) {
    const u = sub3(a, b), v2 = sub3(c, b);
    if (norm(u) * norm(v2) < 1e-9) throw Error("O \xE2ngulo precisa de tr\xEAs pontos distintos.");
    return Math.acos(Math.max(-1, Math.min(1, dot3(u, v2) / (norm(u) * norm(v2))))) * 180 / Math.PI;
  }
  function relation(a, b, c, d) {
    const u = sub3(b, a), v2 = sub3(d, c), size = norm(u) * norm(v2);
    if (size < 1e-9) return "";
    if (norm(cross(u, v2)) / size < 1e-7) return "\u2225";
    if (Math.abs(dot3(u, v2)) / size < 1e-7 && Math.abs(dot3(sub3(c, a), cross(u, v2))) < 1e-7) return "\u22A5";
    return "";
  }
  function readLesson(raw) {
    if (!raw || raw.format !== "explore-geometria" || raw.version !== 1 || !Array.isArray(raw.scenes) || raw.scenes.length > 40) throw Error("Arquivo de aula inv\xE1lido. Use uma sequ\xEAncia exportada por este laborat\xF3rio (at\xE9 40 cenas).");
    return raw.scenes.map((x) => {
      if (!x || typeof x.title !== "string" || !x.state || typeof x.state !== "object") throw Error("Uma das cenas est\xE1 incompleta.");
      return { title: short(x.title), phase: choice(x.phase, ["Hip\xF3tese", "Experimento", "Conclus\xE3o"], "Experimento"), state: sanitizeStudio(x.state) };
    });
  }
  function metricText(s, key) {
    if (s.shape === "esfera" && s.spherePart === "lune") return key === "volume" ? "\u2014" : formatMeasure(measures(s)[key], s, ["area", "lateral", "perimeter"].includes(key));
    const m = measures(s);
    if (s.hideAnswers) return "\u2014";
    if (!s.exact) return new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 3 }).format(m[key]);
    const A = exactNumber(s.a), H = exactNumber(height(s)), T = exactNumber(s.top), tr = s.frustum && isPyramid(s), pyramid = isPyramid(s), regular = s.shape.startsWith("regular");
    const times = (a, b) => a === "1" ? b : b === "1" ? a : `${a}\xB7${b}`;
    const baseAt = (a) => s.shape === "esfera" ? "0" : isRound(s) ? `${exactNumber(a * a)}\u03C0` : s.shape === "prisma" ? exactNumber(a * s.b) : regular ? s.n === 3 ? `${exactNumber(a * a / 4)}\u221A3` : s.n === 4 ? exactNumber(a * a) : s.n === 6 ? `${exactNumber(3 * a * a / 2)}\u221A3` : `${exactNumber(a * a / 4)}\u221A(25 + 10\u221A5)` : exactNumber(a * a);
    const base = baseAt(s.a), top = tr ? baseAt(s.top) : pyramid ? "0" : base;
    if (key === "base") return base;
    if (key === "topBase") return top;
    if (key === "perimeter") return isRound(s) ? `${exactNumber(2 * s.a)}\u03C0` : exactNumber(m.perimeter);
    if (key === "apothem" && regular) return s.n === 3 ? `${exactNumber(s.a / 6)}\u221A3` : s.n === 4 ? exactNumber(s.a / 2) : s.n === 6 ? `${exactNumber(s.a / 2)}\u221A3` : `${A}/[2 tan(36\xB0)]`;
    if (key === "volume") {
      if (s.shape === "esfera") return `${exactNumber(4 * s.a ** 3 / 3)}\u03C0`;
      if (isRound(s)) return `${exactNumber(m.volume / Math.PI)}\u03C0`;
      if (!regular || s.n === 4) return exactNumber(m.volume);
      return `${H}\xB7(${base}${tr ? " + \u221A((" + base + ")\xB7(" + top + ")) + " + top : ""})${pyramid ? "/3" : ""}`;
    }
    const g = regular && s.n === 5 ? `\u221A(${exactNumber(height(s) ** 2)} + [${exactNumber(s.a - (tr ? s.top : 0))}/(2 tan(36\xB0))]\xB2)` : formatMeasure(m.g, s);
    const lateral2 = s.shape === "esfera" ? `${exactNumber(4 * s.a * s.a)}\u03C0` : s.shape === "cilindro" ? `${exactNumber(2 * s.a * s.h)}\u03C0` : s.shape === "cone" ? `${exactNumber(s.a + (tr ? s.top : 0))}\u03C0\xB7${g}` : pyramid ? times(exactNumber((regular ? s.n : 4) * (s.a + (tr ? s.top : 0)) / 2), g) : exactNumber(m.lateral);
    if (key === "lateral") return lateral2;
    if (key === "area") {
      if (s.shape === "esfera" || s.shape === "cilindro") return `${exactNumber(m.area / Math.PI)}\u03C0`;
      if (!regular && !pyramid) return exactNumber(m.area);
      return `${base}${top !== "0" ? " + " + top : ""} + ${lateral2}`;
    }
    return formatMeasure(m[key], s);
  }
  function reorderScenes(scenes, from, to, cursor) {
    if (!Number.isInteger(from) || !Number.isInteger(to) || from < 0 || to < 0 || from >= scenes.length || to >= scenes.length) return cursor;
    const active = scenes[cursor];
    const [moved] = scenes.splice(from, 1);
    scenes.splice(to, 0, moved);
    return active ? scenes.indexOf(active) : -1;
  }
  function removeCreatedPoint(s, index) {
    if (!Number.isInteger(index) || index < 0 || index >= s.points.length) return false;
    const removed = constructionPoints({ ...s, points: [] }).length + index;
    s.points.splice(index, 1);
    for (const key of ["segments", "planes", "angles"]) s[key] = s[key].filter((item) => !item.ids.includes(removed)).map((item) => ({ ...item, ids: item.ids.map((id) => id > removed ? id - 1 : id) }));
    s.labels = Object.fromEntries(Object.entries(s.labels).filter(([id]) => +id !== removed).map(([id, label]) => [+id > removed ? +id - 1 : +id, label]));
    s.selected = [];
    s.vertexIndex = 0;
    s.segmentIndex = 0;
    return true;
  }

  // outputs/exploracao-matematica/assets/geometry-pyramid-triangles.js
  function notableTriangles(s) {
    if (s.mode !== "explore" || s.shape !== "regularPyramid" || s.n !== 4 || s.frustum || ["nested", "cavalieri", "platonic"].includes(s.tool)) return [];
    const base = regularBase(s.a, 4, -s.h / 2), O = [0, -s.h / 2, 0], E = [0, s.h / 2, 0];
    const depth = (p) => p[1] * Math.sin(0.38) + (-p[0] * Math.sin(0.56) + p[2] * Math.cos(0.56)) * Math.cos(0.38);
    let edge = 0;
    for (let i = 1; i < 4; i++) if (depth(base[i]) + depth(base[(i + 1) % 4]) > depth(base[edge]) + depth(base[(edge + 1) % 4]) + 1e-9) edge = i;
    const next = (edge + 1) % 4, index = depth(base[edge]) >= depth(base[next]) ? edge : next, A = base[index], B = base[index === edge ? next : edge], vertex = String.fromCharCode(65 + index), M = A.map((v2, i) => (v2 + B[i]) / 2);
    const rightIndex = base.reduce((best, p, i) => p[0] * Math.cos(0.56) + p[2] * Math.sin(0.56) > base[best][0] * Math.cos(0.56) + base[best][2] * Math.sin(0.56) ? i : best, 0), R = base[rightIndex], rightName = String.fromCharCode(65 + rightIndex);
    return [
      { key: "triangleApothem", name: "Altura e ap\xF3tema da base", color: "#ae5718", points: [E, O, M], names: ["E", "O", "M"], sides: ["h", "ap", "g"], right: 1 },
      { key: "triangleVertex", name: "Aresta lateral e centro da base", color: "#7654ad", points: [E, O, R], names: ["E", "O", rightName], sides: ["h", rightName + "O", "E" + rightName], right: 1 },
      { key: "triangleFace", name: "Metade da face", color: "#1d7395", points: [E, M, R], names: ["E", "M", rightName], sides: ["g", "a/2", "E" + rightName], right: 1 }
    ].filter((t) => s[t.key]);
  }

  // outputs/exploracao-matematica/assets/geometry-reference.js
  function referenceOrigin(s) {
    if (s.mode !== "build") return [0, 0, 0];
    if (s.axisOrigin === "center" || s.shape === "esfera") return [0, 0, 0];
    if (s.axisOrigin === "base" || ["cilindro", "cone"].includes(s.shape)) return [0, -height(s) / 2, 0];
    const vertices2 = constructionPoints({ ...s, points: [] }), index = /^\d+$/.test(s.axisOrigin || "") ? +s.axisOrigin : 0;
    return vertices2[index] || vertices2[0] || [0, 0, 0];
  }
  function referenceGeometry(s) {
    const extent = Math.min(30, Math.max(1, s.axisExtent || 12)), step = Math.min(10, Math.max(0.5, s.axisStep || 2)), grid = [], axes = [];
    if (s.showGrid) for (let i = -Math.floor(extent / step); i <= Math.floor(extent / step); i++) {
      const v2 = i * step;
      grid.push([[-extent, 0, v2], [extent, 0, v2]], [[v2, 0, -extent], [v2, 0, extent]]);
    }
    if (s.showAxes) for (let k = 0; k < 3; k++) {
      const point = (value) => [0, 0, 0].map((_, i) => i === [2, 0, 1][k] ? value : 0), ticks = [];
      for (let i = -Math.floor(extent / step); i <= Math.floor(extent / step); i++) if (i) {
        const value = i * step, p = point(value), q = [...p], r = [...p], j = ([2, 0, 1][k] + 1) % 3;
        q[j] -= extent * 0.012;
        r[j] += extent * 0.012;
        ticks.push({ value, p, q, r });
      }
      axes.push({ name: s[["axisX", "axisY", "axisZ"][k]] || ["x", "y", "z"][k], p: point(-extent), q: point(extent), ticks, color: ["#b05232", "#367c52", "#416ab2"][k] });
    }
    const origin = referenceOrigin(s), move = (p) => p.map((v2, i) => v2 + origin[i]);
    for (let i = 0; i < grid.length; i++) grid[i] = grid[i].map(move);
    for (const axis of axes) {
      axis.p = move(axis.p);
      axis.q = move(axis.q);
      for (const tick of axis.ticks) for (const key of ["p", "q", "r"]) tick[key] = move(tick[key]);
    }
    return { extent, grid, axes, origin };
  }

  // outputs/exploracao-matematica/assets/geometry-workbench-render.js
  var esc = (v2) => String(v2 ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  var radicalSVG = (label) => esc(label).replace(/√([0-9]+)/g, (_, n) => `\u221A<tspan text-decoration="overline" style="text-decoration:overline;text-decoration-skip-ink:none">${n}</tspan>`);
  function faceName(f) {
    if (f.id?.startsWith("poly")) return "Face " + (Number(f.id.slice(4)) + 1);
    if (f.group === "cut") return "Face de corte" + (/^cut\d+$/.test(f.id) ? " " + (Number(f.id.replace("cut", "")) + 1) : "");
    return f.group === "base" ? f.id === "base0" ? "Base inferior" : "Base superior" : f.id === "lateral" ? "Superf\xEDcie lateral" : "Lateral " + String.fromCharCode(65 + (Number(f.id.replace("side", "")) || 0));
  }
  function pointName(s, i) {
    return s.labels[i]?.name || s.points[i - constructionPoints({ ...s, points: [] }).length]?.name || String.fromCharCode(65 + i % 26) + (i >= 26 ? Math.floor(i / 26) : "");
  }
  function project(s, points, flat = false, span = 0, origin = false, fixed = false) {
    const rx = flat ? Math.PI / 2 : s.rx, ry = flat ? 0 : s.ry;
    const rotate = ([x, y, z]) => {
      const u = x * Math.cos(ry) + z * Math.sin(ry), v2 = -x * Math.sin(ry) + z * Math.cos(ry);
      return [u, y * Math.cos(rx) - v2 * Math.sin(rx), y * Math.sin(rx) + v2 * Math.cos(rx)];
    };
    const p = points.map(rotate), min = [0, 1].map((i) => Math.min(...p.map((v2) => v2[i]))), max = [0, 1].map((i) => Math.max(...p.map((v2) => v2[i]))), cx = origin ? 0 : (min[0] + max[0]) / 2, cy = origin ? 0 : (min[1] + max[1]) / 2;
    const factor = (fixed ? 300 / Math.max(span, 1) : Math.min(440 / Math.max(span, max[0] - min[0], 1), 300 / Math.max(span, max[1] - min[1], 1))) * s.zoom;
    const at = (p2) => {
      const v2 = rotate(p2);
      return [300 + (v2[0] - cx) * factor, 195 - (v2[1] - cy) * factor];
    };
    return { rotate, at, factor, points: (ps) => ps.map(at).map((p2) => p2.map((x) => x.toFixed(3)).join(",")).join(" ") };
  }
  function sphereReferenceCurves(s) {
    const sweep = (["wedge", "lune"].includes(s.spherePart) ? s.wedgeAngle : 360) * Math.PI / 180, R = s.a;
    const divisions = Math.max(1, Math.ceil(sweep / (Math.PI / 2))), full = sweep >= 2 * Math.PI - 1e-8, curves = [];
    for (let j = 0; j <= divisions - (full ? 1 : 0); j++) {
      const phi2 = sweep * j / divisions;
      curves.push({ kind: "meridian", points: Array.from({ length: 65 }, (_, i) => {
        const t = Math.PI * i / 64;
        return [R * Math.sin(t) * Math.cos(phi2), R * Math.cos(t), R * Math.sin(t) * Math.sin(phi2)];
      }) });
    }
    for (const latitude of [-Math.PI / 4, 0, Math.PI / 4]) curves.push({ kind: "parallel", points: Array.from({ length: 97 }, (_, i) => {
      const phi2 = sweep * i / 96;
      return [R * Math.cos(latitude) * Math.cos(phi2), R * Math.sin(latitude), R * Math.cos(latitude) * Math.sin(phi2)];
    }) });
    return curves;
  }
  function renderSolid(s, opts = {}) {
    const triangles = opts.net || opts.dimensionOnly ? [] : notableTriangles(s), triangleStyle = { ...s };
    if (triangles.length) s = { ...s, showMeasures: false, showLabels: false, showVertices: false };
    const net = !!opts.net, m = opts.model || model(s, net, opts.opening ?? 100), cp = constructionPoints(s), all = m.faces.flatMap((f) => f.points).concat(!net && (s.shape !== "esfera" || s.spherePart !== "cap" || s.showLabels || s.mode === "build") ? cp : []);
    if (!all.length) return '<text x="300" y="180" text-anchor="middle" fill="currentColor">Sem planifica\xE7\xE3o exata</text>';
    const refs = referenceGeometry(s.mode === "build" && !net ? s : {});
    if (refs.axes.length || refs.grid.length) all.push(...refs.axes.flatMap((axis) => [axis.p, axis.q]), ...refs.grid.flat());
    const t = net ? (opts.opening ?? 100) / 100 : 0, netCamera = net ? { ...s, rx: s.rx * (1 - t) + Math.PI / 2 * t, ry: s.ry * (1 - t) } : s;
    const shift = (p) => [p[0], p[1] + (s.centerY || 0), p[2]], pr = project(s.mode === "build" && s.showVertexCoordinates ? { ...netCamera, zoom: netCamera.zoom * 0.72 } : netCamera, all.map(shift), false, opts.span || 0, opts.origin, opts.fixedSpan), rotate = pr.rotate, at = (p) => pr.at(shift(p)), points = (ps) => ps.map(at).map((p) => p.map((x) => x.toFixed(3)).join(",")).join(" "), ink = s.mode === "figure" ? "#17211c" : "#244e42", lineWidth = s.lineWidth;
    const center2 = scale(all.reduce((a, p) => add(a, p), [0, 0, 0]), 1 / all.length);
    const faceData = m.faces.map((f, i) => {
      const c = scale(f.points.reduce((a, p) => add(a, p), [0, 0, 0]), 1 / f.points.length);
      let n = [0, 0, 0];
      for (let j = 1; j < f.points.length - 1 && norm(n) < 1e-8; j++) n = cross(sub3(f.points[j], f.points[0]), sub3(f.points[j + 1], f.points[0]));
      if (dot3(n, sub3(c, center2)) < 0) n = scale(n, -1);
      return { ...f, i, z: rotate(c)[2], front: net || rotate(n)[2] >= -1e-8 };
    });
    const style = appearance(s);
    const active = (f) => s.face ? f.id === s.face : s.highlight === "all" || s.highlight === "volume" || f.group === s.highlight;
    let html = '<defs><marker id="segment-arrow" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M 0 0 L 10 5 L 0 10" fill="none" stroke="#365c96" stroke-width="1.5"/></marker></defs>';
    for (const [p, q] of refs.grid) html += `<path class="reference-grid" d="M${at(p)}L${at(q)}" stroke="#86998e" opacity=".3" stroke-width=".65" fill="none" pointer-events="none"/>`;
    for (const f of [...faceData].sort((a, b) => a.z - b.z)) {
      const selected = s.face === f.id, color = selected ? "#e8a33c" : faceColor(f, f.i, style);
      html += `<polygon data-face="${esc(f.id)}" points="${points(f.points)}" fill="${s.fill || net ? color : "transparent"}" fill-opacity="${(active(f) ? opts.ghost ? 0.2 : 0.88 : 0.16) * (triangles.length ? 0.13 : 1) * (1 - style.transparency / 100)}" stroke="${net ? ink : "none"}" stroke-width="${net ? lineWidth : 0.35}" class="solid-face"><title>${esc(faceName(f))}</title></polygon>`;
    }
    const byVertex = /* @__PURE__ */ new Map();
    for (const f of faceData) for (const i of f.indices || []) {
      if (!byVertex.has(i)) byVertex.set(i, []);
      byVertex.get(i).push(f);
    }
    if (!net && style.edges) {
      for (const e of m.edges) {
        const adjacent = (byVertex.get(e.a) || []).filter((f) => f.indices.includes(e.b));
        const visible = adjacent.some((f) => f.front), smooth = adjacent.length && adjacent.every((f) => f.smooth), silhouette = adjacent.some((f) => f.front) && adjacent.some((f) => !f.front);
        if (smooth && !silhouette && !e.feature) continue;
        if (!visible && !s.hiddenEdges) continue;
        const p = at(m.vertices[e.a]), q = at(m.vertices[e.b]);
        html += `<path d="M${p}L${q}" fill="none" stroke="${ink}" stroke-width="${lineWidth}" ${visible ? "" : 'stroke-dasharray="5 5" opacity=".65"'}/>`;
      }
    }
    const occupiedLabels = [], solidScreen = m.vertices.map(at), solidBounds = { left: Math.min(...solidScreen.map((p) => p[0])), right: Math.max(...solidScreen.map((p) => p[0])), top: Math.min(...solidScreen.map((p) => p[1])), bottom: Math.max(...solidScreen.map((p) => p[1])) };
    const coordinateOffset = (p, label) => {
      const [x, y] = at(p), w = label.length * 8.6 + 14, h = 23, left = x < (solidBounds.left + solidBounds.right) / 2;
      const candidates = [];
      for (const side of [left, !left]) for (const shiftY of [0, -28, 28, -56, 56, -84, 84, -112, 112, -140, 140, -168, 168]) {
        const cx = side ? solidBounds.left - w / 2 - 14 : solidBounds.right + w / 2 + 14, cy = Math.max(26, Math.min(370, y + shiftY));
        const box = { x: cx - w / 2, y: cy - h, w, h };
        if (box.x < 4 || box.x + w > 596) continue;
        const clashes = occupiedLabels.filter((b) => box.x < b.x + b.w + 6 && box.x + w + 6 > b.x && box.y < b.y + b.h + 5 && box.y + h + 5 > b.y).length;
        candidates.push({ dx: cx - x, dy: cy - y, score: clashes * 1e4 + Math.abs(cx - x) + Math.abs(cy - y) });
      }
      candidates.sort((a, b) => a.score - b.score);
      return candidates[0] || { dx: 10, dy: -24 };
    };
    const text = (p, label, color = ink, dx = 0, dy = 0, extra = "") => {
      const [x, y] = at(p);
      occupiedLabels.push({ x: x + dx - label.length * 4.3 - 7, y: y + dy - 23, w: label.length * 8.6 + 14, h: 23 });
      return `<text x="${x + dx}" y="${y + dy}" fill="${color}" font-family="Arial,sans-serif" font-size="17" text-anchor="middle" paint-order="stroke" stroke="#fff" stroke-width="3" stroke-linejoin="round" ${extra}>${radicalSVG(label)}</text>`;
    };
    const segment = (p, q, label = "", color = "#365c96", dash = false, dx = 0, dy = -12, ends = "none") => {
      const a = at(p), b = at(q);
      let out = `<path d="M${a}L${b}" fill="none" stroke="${color}" stroke-width="${lineWidth}" ${dash ? 'stroke-dasharray="6 4"' : ""} ${ends === "arrow" ? 'marker-start="url(#segment-arrow)" marker-end="url(#segment-arrow)"' : ""}/>`;
      for (const v2 of [a, b]) if (ends === "dot") out += `<circle cx="${v2[0]}" cy="${v2[1]}" r="3" fill="${color}"/>`;
      else if (ends === "tick") {
        const angle = Math.atan2(b[1] - a[1], b[0] - a[0]);
        out += `<path d="M${v2[0] - 4 * Math.sin(angle)},${v2[1] + 4 * Math.cos(angle)}L${v2[0] + 4 * Math.sin(angle)},${v2[1] - 4 * Math.cos(angle)}" stroke="${color}"/>`;
      }
      if (label) {
        const match = /^(a|h|ap|g|r)(?: =|$)/.exec(label), key = match ? "dim" + match[1] : null, manual = key ? s.triangleLabels?.[key] : null, ox = manual?.dx ?? dx, oy = manual?.dy ?? dy;
        out += text(scale(add(p, q), 0.5), label, color, ox, oy, key ? `data-triangle-label="${key}" data-triangle-dx="${ox}" data-triangle-dy="${oy}" style="cursor:move;pointer-events:all;touch-action:none"` : "");
      }
      return out;
    };
    if (opts.dimensionOnly) {
      const H = height(s), a = s.a, key = opts.dimensionOnly, curved = isRound(s), base = s.shape.startsWith("regular") ? regularBase(a, s.n, -H / 2) : null;
      let p, q, name, measured = s[key];
      if (s.shape === "esfera" && s.spherePart === "cap") {
        const y = s.a - s.capHeight, b = Math.sqrt(Math.max(0, 2 * s.a * s.capHeight - s.capHeight * s.capHeight));
        if (key === "capHeight") {
          p = [0, y, 0];
          q = [0, s.a, 0];
          name = "h";
          measured = s.capHeight;
        } else {
          p = [0, y, 0];
          q = [b, y, 0];
          name = "r";
          measured = b;
        }
      } else if (isPlatonic(s)) {
        const e = m.edges[0];
        p = m.vertices[e.a];
        q = m.vertices[e.b];
        name = "a";
      } else if (key === "g" && slantData(s)) {
        const data = slantData(s);
        p = data.p;
        q = data.q;
        name = "g";
        measured = data.g;
      } else if (key === "h") {
        p = [0, -H / 2, 0];
        q = [0, H / 2, 0];
        name = "h";
      } else if (key === "b") {
        p = [a / 2, -H / 2, -s.b / 2];
        q = [a / 2, -H / 2, s.b / 2];
        name = "b";
      } else if (key === "top" && base) {
        [p, q] = regularBase(s.top, s.n, H / 2);
        name = "b menor";
      } else if (key === "top") {
        p = curved ? [0, H / 2, 0] : [-s.top / 2, H / 2, s.top / 2];
        q = [s.top / (curved ? 1 : 2), H / 2, curved ? 0 : s.top / 2];
        name = curved ? "r menor" : "b menor";
      } else {
        p = curved ? [0, s.shape === "esfera" ? 0 : -H / 2, 0] : base ? base[0] : [-a / 2, -H / 2, (s.shape === "prisma" ? s.b : a) / 2];
        q = curved ? [a, s.shape === "esfera" ? 0 : -H / 2, 0] : base ? base[1] : [a / 2, -H / 2, (s.shape === "prisma" ? s.b : a) / 2];
        name = curved ? "r" : "a";
      }
      return `<g class="dimension-highlight" pointer-events="none">${segment(p, q, (s.shape === "esfera" && s.spherePart === "cap" || key === "g" && s.measureG !== false) && s.showMeasures ? "" : name + (s.hideAnswers || s.shape === "esfera" ? "" : " = " + new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 1 }).format(measured)), "#b76330", false, 0, -16, "dot")}</g>`;
    }
    if (!net && s.shape === "esfera" && ["whole", "wedge", "lune"].includes(s.spherePart) && style.edges) {
      for (const curve of sphereReferenceCurves(s)) for (let i = 1; i < curve.points.length; i++) {
        const p = curve.points[i - 1], q = curve.points[i], front = rotate(scale(add(p, q), 0.5))[2] >= 0;
        if (!front && !s.hiddenEdges) continue;
        html += `<path class="sphere-reference ${curve.kind}" d="M${at(p)}L${at(q)}" fill="none" pointer-events="none" stroke="${ink}" stroke-width="${Math.max(1.5, lineWidth)}" ${front ? "" : 'stroke-dasharray="3 4" opacity=".5"'}/>`;
      }
    }
    if (!net && s.shape === "esfera" && s.spherePart === "cap" && s.capHeight >= 2 * s.a - 1e-8) {
      const [x, y] = at([0, 0, 0]);
      html += `<circle class="complete-cap-outline" cx="${x}" cy="${y}" r="${s.a * pr.factor}" fill="none" stroke="${ink}" stroke-width="${lineWidth}"/>`;
    }
    if (!net && s.shape === "esfera" && s.spherePart === "wedge" && s.wedgeAngle < 360) {
      const angle = s.wedgeAngle * Math.PI / 180;
      for (const phi2 of [0, angle]) html += `<path class="wedge-radius" d="M${at([0, 0, 0])}L${at([s.a * Math.cos(phi2), 0, s.a * Math.sin(phi2)])}" fill="none" stroke="${ink}" stroke-width="${lineWidth}"/>`;
    }
    if (opts.section) {
      const sec = opts.section, [u, v2] = planeBasis(sec.normal), c = scale(sec.normal, sec.d), extent = sec.extent || Math.max(s.a, height(s)) * 0.7;
      const corners = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([x, y]) => add(c, add(scale(u, x * extent), scale(v2, y * extent))));
      html += `<polygon points="${points(corners)}" fill="#d39226" fill-opacity=".12" stroke="#a56c13" stroke-dasharray="5 4"/>`;
      if (sec.points.length >= 3) html += `<polygon points="${points(sec.points)}" fill="#e8a33c" fill-opacity=".65" stroke="#8e5713" stroke-width="2.5"/>`;
    }
    if (!net) {
      if (s.showMeasures && s.shape === "esfera" && ["wedge", "lune"].includes(s.spherePart) && s.wedgeAngle < 360) {
        const angle = s.wedgeAngle * Math.PI / 180, r = s.a * 0.4, arc = Array.from({ length: 33 }, (_, i) => [r * Math.cos(angle * i / 32), 0, r * Math.sin(angle * i / 32)]);
        html += `<polyline points="${points(arc)}" fill="none" stroke="#65428d" stroke-width="2"/>` + text([0, 0, 0], s.hideAnswers ? "\u03B8" : `\u03B8 = ${s.wedgeAngle}\xB0`, "#65428d", s.triangleLabels?.dimTheta?.dx ?? 70, s.triangleLabels?.dimTheta?.dy ?? -38, `data-triangle-label="dimTheta" data-triangle-dx="${s.triangleLabels?.dimTheta?.dx ?? 70}" data-triangle-dy="${s.triangleLabels?.dimTheta?.dy ?? -38}" style="cursor:move;pointer-events:all;touch-action:none"`);
      }
      if (s.showMeasures && s.shape === "esfera" && s.spherePart === "cap") {
        const y = s.a - s.capHeight, b = Math.sqrt(Math.max(0, s.a * s.a - y * y));
        if (s.measureH) html += segment([0, y, 0], [0, s.a, 0], `h${s.hideAnswers ? "" : " = " + formatMeasure(s.capHeight, s)}`, "#65428d", true, -28, 0, "tick");
        if (s.measureA && b > 1e-8) html += segment([0, y, 0], [b, y, 0], "r", "#754813", true, 24, -10, "tick");
      }
      if (s.showMeasures && s.measureG !== false && slantData(s)) {
        const data = slantData(s);
        html += segment(data.p, data.q, `g${s.hideAnswers ? "" : " = " + formatMeasure(data.g, s)}`, "#754813", true, 22, 0, "tick");
      }
      if (s.showMeasures && isPlatonic(s) && s.measureA) {
        const edge = m.edges.reduce((best, e) => {
          const depth = (e2) => {
            const p = scale(add(m.vertices[e2.a], m.vertices[e2.b]), 0.5);
            return -p[0] * Math.sin(0.56) + p[2] * Math.cos(0.56);
          };
          return depth(e) > depth(best) ? e : best;
        }, m.edges[0]);
        html += segment(m.vertices[edge.a], m.vertices[edge.b], `a${s.hideAnswers ? "" : " = " + formatMeasure(s.a, s)}`, "#754813", false, 0, 20, "tick");
      }
      if (s.showMeasures && !isPlatonic(s) && !(s.shape === "esfera" && s.spherePart === "cap")) {
        const H = height(s), a = s.a, curved = isRound(s), regular = s.shape.startsWith("regular"), base = regular ? regularBase(a, s.n, -H / 2) : null;
        const frontEdge = base ? base.reduce((best, p, i) => {
          const q = base[(i + 1) % base.length], b = base[best], c = base[(best + 1) % base.length], depth = (v2) => -v2[0] * Math.sin(["regularPrism", "regularPyramid"].includes(s.shape) && [3, 5, 6].includes(s.n) ? -0.24 : 0.56) + v2[2] * Math.cos(["regularPrism", "regularPyramid"].includes(s.shape) && [3, 5, 6].includes(s.n) ? -0.24 : 0.56);
          return depth(p) + depth(q) > depth(b) + depth(c) + 1e-9 ? i : best;
        }, 0) : 0;
        if (s.measureA && s.shape !== "cubo") {
          const p = curved ? [0, s.shape === "esfera" ? 0 : -H / 2, 0] : regular ? base[frontEdge] : [-a / 2, -H / 2, (s.shape === "prisma" ? s.b : a) / 2], q = curved ? [-a * Math.sin(-0.24), s.shape === "esfera" ? 0 : -H / 2, a * Math.cos(-0.24)] : regular ? base[(frontEdge + 1) % base.length] : [a / 2, -H / 2, (s.shape === "prisma" ? s.b : a) / 2];
          html += segment(p, q, `${curved ? "r" : "a"}${s.hideAnswers || s.shape === "esfera" ? "" : " = " + formatMeasure(a, s)}`, "#754813", false, 0, 24, "tick");
        }
        if (s.measureH && !["cubo", "esfera"].includes(s.shape)) html += segment([0, -H / 2, 0], [0, H / 2, 0], `h${s.hideAnswers ? "" : " = " + formatMeasure(H, s)}`, "#65428d", true, -24, 0, "tick");
        if (s.measureB && s.shape === "prisma") html += segment([a / 2, -H / 2, -s.b / 2], [a / 2, -H / 2, s.b / 2], `b${s.hideAnswers ? "" : " = " + formatMeasure(s.b, s)}`, "#365c96", false, 20, 12, "tick");
        if (regular && s.measureG !== false) {
          const mid = scale(add(base[frontEdge], base[(frontEdge + 1) % base.length]), 0.5);
          html += segment([0, -H / 2, 0], mid, `ap${s.hideAnswers ? "" : " = " + formatMeasure(norm(sub3(mid, [0, -H / 2, 0])), s)}`, "#754813", true, 0, -12);
        }
      }
      for (const plane of s.planes) {
        const ps = plane.ids.map((i) => cp[i]);
        if (ps.some((p) => !p)) continue;
        try {
          const p = planeThrough(ps), cut = section(m.faces, p.normal, p.d);
          if (cut.points.length >= 3) html += `<polygon points="${points(cut.points)}" fill="#8e79b0" fill-opacity=".3" stroke="#65428d" stroke-width="2"/>`;
        } catch {
        }
      }
      for (let i = 0; i < s.segments.length; i++) {
        const seg = s.segments[i], [p, q] = seg.ids.map((j) => cp[j]);
        if (!p || !q) continue;
        const label = seg.name + (s.hideAnswers ? "" : " = " + (seg.value || formatMeasure(norm(sub3(p, q)), s)));
        html += segment(p, q, label, "#365c96", false, seg.dx, seg.dy, seg.ends);
      }
      for (const angle of s.angles) {
        const ps = angle.ids.map((i) => cp[i]);
        if (ps.some((p) => !p)) continue;
        const [a, b, c] = ps;
        let theta;
        try {
          theta = angleAt(a, b, c);
        } catch {
          continue;
        }
        const r = Math.min(norm(sub3(a, b)), norm(sub3(c, b))) * 0.18, u = scale(unit2(sub3(a, b)), r), v2 = scale(unit2(sub3(c, b)), r);
        html += segment(a, b, "", "#65428d") + segment(b, c, "", "#65428d");
        if (Math.abs(theta - 90) < 1e-6) html += `<polyline points="${points([add(b, u), add(add(b, u), v2), add(b, v2)])}" stroke="#65428d" stroke-width="2" fill="none"/>`;
        html += text(add(b, add(u, v2)), `${angle.name}${s.hideAnswers ? "" : " = " + theta.toFixed(1).replace(".", ",") + "\xB0"}`, "#65428d", angle.dx, angle.dy);
      }
      if (s.segments.length >= 2) {
        const [a, b] = s.segments.slice(-2), ps = [...a.ids, ...b.ids].map((i) => cp[i]);
        if (ps.every(Boolean)) {
          const rel = relation(...ps);
          if (rel) html += `<text x="300" y="365" text-anchor="middle" font-size="18" fill="${ink}">${esc(a.name)} ${rel} ${esc(b.name)}</text>`;
        }
      }
      if (s.showLabels || s.showVertices !== false || s.mode === "build" && s.showVertexCoordinates) cp.forEach((p, i) => {
        const [x, y] = at(p), label = s.labels[i] || {};
        if (s.showVertices !== false) html += `<circle data-point="${i}" cx="${x}" cy="${y}" r="${s.mode === "build" ? 7 : 3}" fill="${s.selected.includes(i) ? "#e8a33c" : ink}" stroke="white" stroke-width="1.2"/>`;
        if (s.showLabels || s.mode === "build" && s.showVertexCoordinates) {
          const relative = sub3(p, referenceOrigin(s)), coords = s.mode === "build" && s.showVertexCoordinates ? "(" + [relative[2], relative[0], relative[1]].map((v2) => new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 1 }).format(Math.abs(v2) < 1e-8 ? 0 : v2)).join("; ") + ")" : "";
          const key = "coord" + i, position = coords ? s.triangleLabels?.[key] : label, initial = coords ? coordinateOffset(p, (s.showLabels ? pointName(s, i) + " " : "") + coords) : { dx: label.dx ?? 10, dy: label.dy ?? -12 }, dx = position?.dx ?? initial.dx, dy = position?.dy ?? initial.dy;
          html += text(p, (s.showLabels ? pointName(s, i) + (coords ? " " : "") : "") + coords, ink, dx, dy, coords ? `data-triangle-label="${key}" data-triangle-dx="${dx}" data-triangle-dy="${dy}" style="cursor:move;pointer-events:all;touch-action:none"` : `data-label="${i}" style="cursor:move"`);
        }
      });
    }
    if (triangles.length) {
      const labels = /* @__PURE__ */ new Map(), edges = /* @__PURE__ */ new Set(), occupied = [];
      const clearText = (p, label, color, dx = 0, dy = -12, identity = label) => {
        const [x, y] = at(p), w = label.length * 7.4 + 12, h = 22;
        const candidates = [[dx, dy], [dx, -32], [dx, 30], [-48, -12], [48, 12], [-65, 32], [65, -32], [0, 55], [0, -58]];
        let chosen = candidates[0];
        for (const offset2 of candidates) {
          const box = { x: x + offset2[0] - w / 2, y: y + offset2[1] - h, w, h };
          if (!occupied.some((b) => box.x < b.x + b.w + 6 && box.x + box.w + 6 > b.x && box.y < b.y + b.h + 5 && box.y + box.h + 5 > b.y)) {
            chosen = offset2;
            occupied.push(box);
            break;
          }
        }
        const key = identity, manual = triangleStyle.triangleLabels?.[key];
        const offset = manual ? [manual.dx, manual.dy] : chosen;
        return text(p, label, color, ...offset, `data-triangle-dx="${offset[0]}" data-triangle-dy="${offset[1]}" data-triangle-label="${esc(key)}" style="cursor:move;pointer-events:all;touch-action:none"`);
      };
      for (const t2 of triangles) {
        html += `<g class="notable-triangle" data-triangle="${t2.key}" pointer-events="none"><title>${esc(t2.name)}</title><polygon points="${points(t2.points)}" fill="${t2.color}" fill-opacity=".3" stroke="${t2.color}" stroke-width="3" stroke-linejoin="round"/>`;
        const b = t2.points[t2.right], a = t2.points[(t2.right + 2) % 3], c = t2.points[(t2.right + 1) % 3], r = Math.min(norm(sub3(a, b)), norm(sub3(c, b))) * 0.13, u = scale(unit2(sub3(a, b)), r), v2 = scale(unit2(sub3(c, b)), r);
        html += `<polyline points="${points([add(b, u), add(add(b, u), v2), add(b, v2)])}" stroke="${t2.color}" stroke-width="2" fill="none"/>`;
        t2.points.forEach((p, i) => {
          labels.set(t2.names[i], p);
          const q = t2.points[(i + 1) % 3], name = t2.sides[i], edge = [p.join(","), q.join(",")].sort().join("|");
          if (!edges.has(edge) && triangleStyle.showMeasures && (name === "h" ? triangleStyle.measureH : ["g", "ap"].includes(name) ? triangleStyle.measureG !== false : triangleStyle.measureA)) {
            html += clearText(scale(add(p, q), 0.5), formatMeasure(norm(sub3(p, q)), triangleStyle), t2.color, 0, -12, name);
            edges.add(edge);
          }
        });
        html += "</g>";
      }
      for (const [name, p] of labels) {
        if (triangleStyle.showVertices !== false) {
          const [x, y] = at(p);
          html += `<circle cx="${x}" cy="${y}" r="3.5" fill="${ink}" stroke="white"/>`;
        }
        if (triangleStyle.showLabels) html += clearText(p, name, ink, 10, -14);
      }
    }
    for (const axis of refs.axes) {
      if (Math.hypot(...at(axis.q).map((v2, i) => v2 - at(axis.p)[i])) < 1) continue;
      html += `<g class="reference-axis" pointer-events="none"><path d="M${at(axis.p)}L${at(axis.q)}" stroke="${axis.color}" stroke-width="1.3" fill="none" marker-end="url(#segment-arrow)"/>` + text(axis.q, axis.name, axis.color, 8, -10);
      for (const tick of axis.ticks) html += `<path d="M${at(tick.q)}L${at(tick.r)}" stroke="${axis.color}" stroke-width="1"/>` + text(tick.p, new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 1 }).format(tick.value), axis.color, 8, 12, 'class="axis-tick"');
      html += "</g>";
    }
    return html;
  }
  function renderSection(sec, s) {
    if (sec.flat.length < 3 || sec.area < 1e-8) return '<text x="300" y="190" text-anchor="middle" fill="currentColor">O plano n\xE3o forma uma se\xE7\xE3o com \xE1rea.</text>';
    const xs = sec.flat.map((p) => p[0]), ys = sec.flat.map((p) => p[1]);
    const f = Math.min(400 / Math.max(1, Math.max(...xs) - Math.min(...xs)), 260 / Math.max(1, Math.max(...ys) - Math.min(...ys))), cx = (Math.max(...xs) + Math.min(...xs)) / 2, cy = (Math.max(...ys) + Math.min(...ys)) / 2;
    const pts = sec.flat.map(([x, y]) => [300 + (x - cx) * f, 190 - (y - cy) * f]);
    let out = `<polygon points="${pts.map((p) => p.join(",")).join(" ")}" fill="#efd19a" stroke="#9b641d" stroke-width="2"/>`;
    if (!isRound(s)) pts.forEach((p, i) => {
      const q = pts[(i + 1) % pts.length], x = (p[0] + q[0]) / 2, y = (p[1] + q[1]) / 2;
      out += `<text x="${x}" y="${y - 10}" text-anchor="middle" fill="#513514" stroke="#fff" stroke-width="3" paint-order="stroke" font-size="16">${esc(s.hideAnswers ? "\u2113" + (i + 1) : formatMeasure(sec.sides[i], s))}</text>`;
    });
    return out;
  }

  // outputs/exploracao-matematica/assets/geometry-motion.js
  var revolutionShape = (s) => ["cilindro", "cone", "esfera"].includes(s.shape) ? s.shape : "cilindro";
  function revolutionModel(s) {
    const faces = revolutionMesh(revolutionShape(s), s.a, s.h, s.revolutionAngle, s.revolutionAxis, s.frustum && s.shape === "cone" ? s.top : 0).map((f, i) => ({ ...f, points: f.points.map((p) => p.map((v2) => Math.abs(v2) < 1e-9 ? 0 : v2)), id: "revolution" + i, group: f.cut ? "cut" : "lateral" }));
    const vertices2 = [], lookup = /* @__PURE__ */ new Map(), edges = /* @__PURE__ */ new Map();
    const index = (p) => {
      const key = p.map((v2) => v2.toFixed(7)).join(",");
      if (!lookup.has(key)) {
        lookup.set(key, vertices2.length);
        vertices2.push(p);
      }
      return lookup.get(key);
    };
    for (const f of faces) {
      f.indices = f.points.map(index);
      f.indices.forEach((a, i) => {
        const b = f.indices[(i + 1) % f.indices.length], key = [a, b].sort((a2, b2) => a2 - b2).join(",");
        if (!edges.has(key)) edges.set(key, { a, b });
      });
    }
    const edgeKey = (ps) => ps.map((p) => p.map((v2) => v2.toFixed(6)).join(",")).sort().join("|");
    const features = new Set(featureEdges(faces).map(edgeKey));
    for (const edge of edges.values()) edge.feature = features.has(edgeKey([vertices2[edge.a], vertices2[edge.b]]));
    return { faces, vertices: vertices2, edges: [...edges.values()] };
  }
  var revolutionSpan = (s) => Math.max(2 * s.a, s.shape === "esfera" ? 2 * s.a : s.h) * 1.3;
  function renderRevolution(s, flat = false, span = revolutionSpan(s)) {
    const shape = revolutionShape(s), profile = revolutionProfile(shape, s.a, s.h, s.frustum && shape === "cone" ? s.top : 0), extent = span;
    const state2 = { ...s, shape, lineWidth: 1.5, showMeasures: false, showLabels: false, points: [], planes: [], angles: [], segments: [] }, m = revolutionModel(state2);
    const camera = flat ? { ...s, rx: 0, ry: 0, zoom: 1 } : s;
    const pr = project(camera, profile, false, extent, true, true), at = pr.at;
    const mapped = flat ? profile : profile.map((p) => revolvePoint(p, 0, s.revolutionAxis));
    const polygon = pr.points(mapped), H = shape === "esfera" ? s.a : s.h / 2, axis = s.revolutionAxis === "x" && !flat ? [[-H * 1.3, 0, 0], [H * 1.3, 0, 0]] : [[0, -H * 1.3, 0], [0, H * 1.3, 0]];
    let html = !flat && m.faces.length ? renderSolid(state2, { model: m, span: extent, origin: true, fixedSpan: true }) : "";
    html += `<g class="revolution-guide" pointer-events="none"><path d="M${at(axis[0])}L${at(axis[1])}" stroke="#754813" stroke-width="2" stroke-dasharray="7 5"/>${flat || s.revolutionAngle < 360 ? `<polygon points="${polygon}" fill="#e3a24a" fill-opacity="${flat ? 0.3 : 0.16}" stroke="#b76330" stroke-width="2.5"/>` : String("")}<text x="${Math.min(570, Math.max(18, at(axis[1])[0] + 14))}" y="${Math.min(382, Math.max(18, at(axis[1])[1] + 12))}" fill="#754813" font-size="17">${flat ? "eixo" : s.revolutionAxis}</text></g>`;
    if (s.showMeasures) {
      const transform = (p) => flat ? p : revolvePoint(p, 0, s.revolutionAxis), value = (name, n) => name + (s.hideAnswers ? "" : " = " + formatMeasure(n, s));
      const dimension = (p, q, label, dx, dy) => {
        const a = at(transform(p)), b = at(transform(q)), x = (a[0] + b[0]) / 2 + dx, y2 = (a[1] + b[1]) / 2 + dy;
        return `<g class="motion-measure" pointer-events="none"><path d="M${a}L${b}" stroke="#754813" stroke-width="1.5" stroke-dasharray="4 3"/><text x="${x}" y="${y2}" text-anchor="middle" font-size="16" fill="#754813" paint-order="stroke" stroke="#fff" stroke-width="3">${radicalSVG(label)}</text></g>`;
      };
      const y = shape === "esfera" ? 0 : -s.h / 2;
      if (s.measureG !== false && shape === "cone") {
        const data = slantData({ ...s, shape });
        html += dimension(data.p, data.q, value("g", data.g), 24, 0);
      }
      if (s.measureA) html += dimension([0, y, 0], [s.a, y, 0], value("r", s.a), 0, 22);
      if (s.measureH && shape !== "esfera") html += dimension([0, -s.h / 2, 0], [0, s.h / 2, 0], value("h", s.h), -30, 0);
    }
    return html;
  }

  // outputs/exploracao-matematica/assets/geometry-ar-model.js
  var AR_UNIT_METERS = 0.05;
  function arSolid(geometry2) {
    const studio = geometry2.studio;
    const style = appearance(studio || geometry2);
    if (studio && studio.tool !== "legacy") {
      let s2 = sanitizeStudio(studio);
      if (s2.tool === "cavalieri") s2 = { ...s2, shape: s2.cavalieri === "cone" ? "cilindro" : "prisma", frustum: false };
      if (s2.tool === "nested") {
        const { inner: inside, outer: outside, name } = nestedSolids(s2);
        const components = [{ faces: positionNestedFaces(model(outside).faces, outside), outer: true, shape: outside.shape, radius: outside.a, centerY: outside.centerY }, { faces: positionNestedFaces(model(inside).faces, inside), outer: false, shape: inside.shape, radius: inside.a, centerY: inside.centerY }];
        return { faces: components.flatMap((c) => c.faces.map((f) => ({ ...f, arOuter: c.outer }))), components, name, appearance: style };
      }
      if (s2.tool === "revolution" && s2.motion === "revolve") {
        const faces = revolutionModel(s2).faces;
        if (!faces.length) throw Error("A figura est\xE1 plana. Aumente o \xE2ngulo de giro para abrir o s\xF3lido em AR.");
        return { appearance: style, faces, name: "Revolu\xE7\xE3o \xB7 " + SHAPES[s2.shape] + " \xB7 " + Math.round(s2.revolutionAngle) + "\xB0" };
      }
      return { appearance: style, roundSphere: s2.shape === "esfera" && s2.spherePart === "whole", faces: model(s2).faces, name: (s2.frustum && ["cone", "piramide", "regularPyramid"].includes(s2.shape) ? "Tronco de " : "") + solidName(s2) };
    }
    const s = sanitizeGeometry(geometry2);
    s.view = "solid";
    return { appearance: style, roundSphere: s.type === "esfera" && s.part === "whole", faces: solidScene(s).faces.map((f) => ({ ...f, group: f.points.every((p) => Math.abs(p[1] - f.points[0][1]) < 1e-7) ? "base" : "lateral" })), name: (s.frustum ? "Tronco de " : "") + SOLID_NAMES[s.type] };
  }
  var sub4 = (a, b) => a.map((x, i) => x - b[i]);
  var cross4 = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  var dot4 = (a, b) => a.reduce((v2, x, i) => v2 + x * b[i], 0);
  var center = (points) => points.reduce((a, p) => a.map((v2, i) => v2 + p[i] / points.length), [0, 0, 0]);
  var colors2 = [[0.33, 0.58, 0.43, 1], [0.35, 0.54, 0.68, 1], [0.63, 0.46, 0.28, 1], [0.55, 0.43, 0.68, 1], [0.3, 0.57, 0.54, 1], [0.62, 0.65, 0.35, 1]];
  function solidGLB({ faces, name, appearance: style, roundSphere = false, components }) {
    const all = faces.flatMap((f) => f.points);
    if (!all.length || all.some((p) => p.length !== 3 || p.some((v2) => !Number.isFinite(v2)))) throw Error("O s\xF3lido n\xE3o tem uma geometria v\xE1lida para AR.");
    const c = center(all), floor = Math.min(...all.map((p) => p[1])), positions = [], normals = [], vertexColors = [], ranges = [];
    const min = [Infinity, Infinity, Infinity], max = [-Infinity, -Infinity, -Infinity];
    faces.forEach((f, fi) => {
      const faceCenter = center(f.points), color = f.group === "base" ? colors2[0] : colors2[(fi + 1) % colors2.length], start = positions.length / 3;
      for (let i = 1; i < f.points.length - 1; i++) {
        let tri = [f.points[0], f.points[i], f.points[i + 1]], n = cross4(sub4(tri[1], tri[0]), sub4(tri[2], tri[0]));
        let length = Math.hypot(...n);
        if (length < 1e-10) continue;
        if (dot4(n, sub4(faceCenter, c)) < 0) {
          tri = [tri[0], tri[2], tri[1]];
          n = n.map((v2) => -v2);
        }
        n = n.map((v2) => v2 / length);
        for (const p of tri) {
          const q = [(p[0] - c[0]) * AR_UNIT_METERS, (p[1] - floor) * AR_UNIT_METERS, (p[2] - c[2]) * AR_UNIT_METERS];
          positions.push(...q);
          normals.push(...n);
          vertexColors.push(...color);
          q.forEach((v2, j) => {
            min[j] = Math.min(min[j], v2);
            max[j] = Math.max(max[j], v2);
          });
        }
      }
      if (positions.length / 3 > start) {
        const pts = positions.slice(start * 3), lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity];
        for (let j = 0; j < pts.length; j++) {
          const k = j % 3;
          lo[k] = Math.min(lo[k], pts[j]);
          hi[k] = Math.max(hi[k], pts[j]);
        }
        ranges.push({ start, count: positions.length / 3 - start, color: style ? f.arOuter ? "#619bc6" : faceColor(f, fi, style) : null, alpha: f.arOuter ? Math.min(0.2, 1 - (style?.transparency || 0) / 100) : 1 - (style?.transparency || 0) / 100, min: lo, max: hi });
      }
    });
    if (!positions.length) throw Error("O s\xF3lido n\xE3o tem superf\xEDcie para AR.");
    const buffers = [positions, normals, vertexColors].map((a) => new Float32Array(a));
    let offset = 0;
    const views = buffers.map((a) => {
      const b = { buffer: 0, byteOffset: offset, byteLength: a.byteLength, target: 34962 };
      offset += a.byteLength;
      return b;
    });
    const json = { asset: { version: "2.0", generator: "Explore a Matem\xE1tica" }, scene: 0, scenes: [{ nodes: [0] }], nodes: [{ mesh: 0, name }], meshes: [{ primitives: [{ attributes: { POSITION: 0, NORMAL: 1, COLOR_0: 2 }, material: 0, mode: 4 }] }], materials: [{ name: "Faces do s\xF3lido", doubleSided: true, pbrMetallicRoughness: { metallicFactor: 0, roughnessFactor: 0.8 } }], buffers: [{ byteLength: offset }], bufferViews: views, accessors: [{ bufferView: 0, componentType: 5126, count: positions.length / 3, type: "VEC3", min, max }, { bufferView: 1, componentType: 5126, count: positions.length / 3, type: "VEC3" }, { bufferView: 2, componentType: 5126, count: positions.length / 3, type: "VEC4" }] };
    if (style) {
      const materialMap = /* @__PURE__ */ new Map();
      json.materials = [];
      json.meshes[0].primitives = [];
      const linear = (x) => x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4;
      for (const r of ranges) {
        const materialKey = r.color + ":" + r.alpha;
        if (!materialMap.has(materialKey)) {
          const rgb = [1, 3, 5].map((i) => linear(parseInt(r.color.slice(i, i + 2), 16) / 255));
          materialMap.set(materialKey, json.materials.length);
          json.materials.push({ name: r.color, doubleSided: true, alphaMode: r.alpha < 1 ? "BLEND" : "OPAQUE", pbrMetallicRoughness: { baseColorFactor: [...rgb, r.alpha], metallicFactor: 0, roughnessFactor: 0.8 } });
        }
        const a = json.accessors.length;
        json.accessors.push({ bufferView: 0, byteOffset: r.start * 12, componentType: 5126, count: r.count, type: "VEC3", min: r.min, max: r.max }, { bufferView: 1, byteOffset: r.start * 12, componentType: 5126, count: r.count, type: "VEC3" });
        json.meshes[0].primitives.push({ attributes: { POSITION: a, NORMAL: a + 1 }, material: materialMap.get(materialKey), mode: 4 });
      }
      if (style.edges) {
        let edges = components ? components.flatMap((c2) => featureEdges(c2.faces)) : featureEdges(faces);
        if (roundSphere) {
          const radius2 = (Math.max(...all.map((p) => p[0])) - Math.min(...all.map((p) => p[0]))) / 2;
          edges = [];
          for (const axis of ["xy", "xz"]) for (let i = 0; i < 96; i++) {
            const at2 = (t) => {
              const a = t * Math.PI * 2 / 96;
              return axis === "xy" ? [radius2 * Math.cos(a), radius2 * Math.sin(a), 0] : [radius2 * Math.cos(a), 0, radius2 * Math.sin(a)];
            };
            edges.push([at2(i), at2(i + 1)]);
          }
        }
        if (components) for (const component of components.filter((c2) => c2.shape === "esfera")) for (const plane of ["xy", "xz"]) for (let i = 0; i < 96; i++) {
          const at2 = (t) => {
            const angle = t * Math.PI * 2 / 96, r = component.radius;
            return plane === "xy" ? [r * Math.cos(angle), r * Math.sin(angle) + (component.centerY || 0), 0] : [r * Math.cos(angle), component.centerY || 0, r * Math.sin(angle)];
          };
          edges.push([at2(i), at2(i + 1)]);
        }
        const ep = [], en = [], extent = Math.max(...max.map((v2, i) => v2 - min[i])), radius = extent * 45e-4 / AR_UNIT_METERS;
        const unit4 = (v2) => {
          const n = Math.hypot(...v2) || 1;
          return v2.map((x) => x / n);
        };
        const convert = (p) => [(p[0] - c[0]) * AR_UNIT_METERS, (p[1] - floor) * AR_UNIT_METERS, (p[2] - c[2]) * AR_UNIT_METERS];
        for (const [p, q] of edges) {
          const axis = unit4(sub4(q, p)), u = unit4(cross4(axis, Math.abs(axis[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0])), v2 = cross4(axis, u);
          const radial = (i) => u.map((x, k) => x * Math.cos(i * Math.PI / 4) + v2[k] * Math.sin(i * Math.PI / 4));
          for (let i = 0; i < 8; i++) {
            const n = radial(i), m = radial(i + 1), at2 = (p2, n2) => p2.map((x, k) => x + radius * n2[k]);
            for (const [pt, nor] of [[at2(p, n), n], [at2(q, n), n], [at2(q, m), m], [at2(p, n), n], [at2(q, m), m], [at2(p, m), m]]) {
              ep.push(...convert(pt));
              en.push(...nor);
            }
          }
        }
        if (ep.length) {
          const viewStart = json.bufferViews.length;
          for (const array of [ep, en]) {
            const b = new Float32Array(array);
            buffers.push(b);
            json.bufferViews.push({ buffer: 0, byteOffset: offset, byteLength: b.byteLength, target: 34962 });
            offset += b.byteLength;
          }
          const a = json.accessors.length;
          const pmin = [0, 1, 2].map((k) => Math.min(...ep.filter((_, i) => i % 3 === k))), pmax = [0, 1, 2].map((k) => Math.max(...ep.filter((_, i) => i % 3 === k)));
          json.accessors.push({ bufferView: viewStart, componentType: 5126, count: ep.length / 3, type: "VEC3", min: pmin, max: pmax }, { bufferView: viewStart + 1, componentType: 5126, count: ep.length / 3, type: "VEC3" });
          const material = json.materials.length;
          json.materials.push({ name: roundSphere ? "Linhas de refer\xEAncia" : "Arestas", doubleSided: true, pbrMetallicRoughness: { baseColorFactor: [0.012, 0.025, 0.02, 1], metallicFactor: 0, roughnessFactor: 1 } });
          json.meshes[0].primitives.push({ attributes: { POSITION: a, NORMAL: a + 1 }, material, mode: 4 });
          json.buffers[0].byteLength = offset;
        }
      }
    }
    const encoded = new TextEncoder().encode(JSON.stringify(json)), jsonSize = Math.ceil(encoded.length / 4) * 4, total = 12 + 8 + jsonSize + 8 + offset, out = new Uint8Array(total), view = new DataView(out.buffer);
    view.setUint32(0, 1179937895, true);
    view.setUint32(4, 2, true);
    view.setUint32(8, total, true);
    view.setUint32(12, jsonSize, true);
    view.setUint32(16, 1313821514, true);
    out.fill(32, 20, 20 + jsonSize);
    out.set(encoded, 20);
    let at = 20 + jsonSize;
    view.setUint32(at, offset, true);
    view.setUint32(at + 4, 5130562, true);
    at += 8;
    for (const b of buffers) {
      out.set(new Uint8Array(b.buffer), at);
      at += b.byteLength;
    }
    return out;
  }

  // outputs/exploracao-matematica/assets/geometry-ar.js
  var viewerPromise;
  function loadViewer() {
    if (customElements.get("model-viewer")) return Promise.resolve();
    if (!viewerPromise) viewerPromise = new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.type = "module";
      script.src = new URL("./assets/vendor/model-viewer-4.2.0.min.js", document.baseURI).href;
      const timer = setTimeout(() => {
        script.remove();
        viewerPromise = null;
        reject(Error("O visualizador demorou para carregar. Verifique a conex\xE3o e tente novamente."));
      }, 3e4);
      script.onload = () => {
        clearTimeout(timer);
        if (customElements.get("model-viewer")) resolve();
        else {
          viewerPromise = null;
          reject(Error("Este navegador n\xE3o conseguiu carregar o visualizador AR."));
        }
      };
      script.onerror = () => {
        clearTimeout(timer);
        script.remove();
        viewerPromise = null;
        reject(Error("N\xE3o foi poss\xEDvel carregar o visualizador AR. Tente novamente."));
      };
      document.head.append(script);
    });
    return viewerPromise;
  }
  function bindGeometryAR(ctx) {
    const toolbar = document.querySelector(".studio-toolbar>div") || document.querySelector(".geometry-stage .stage-tools");
    if (!toolbar) return () => {
    };
    const button2 = document.createElement("button");
    button2.type = "button";
    button2.className = "geometry-ar-button";
    button2.textContent = "AR";
    button2.title = "Ver o s\xF3lido em realidade aumentada";
    button2.setAttribute("aria-haspopup", "dialog");
    toolbar.append(button2);
    let dialog = null, blobURL = null, disposed = false, supportTimer = 0, styleTimer = 0, changed = false;
    const close = () => {
      clearInterval(supportTimer);
      clearTimeout(styleTimer);
      supportTimer = 0;
      if (dialog) {
        const d = dialog;
        dialog = null;
        if (d.open) d.close();
        d.remove();
      }
      if (blobURL) {
        URL.revokeObjectURL(blobURL);
        blobURL = null;
      }
      if (!disposed && changed) {
        changed = false;
        ctx.render();
        document.querySelector(".geometry-ar-button")?.focus({ preventScroll: true });
      } else if (!disposed && button2.isConnected) button2.focus({ preventScroll: true });
    };
    button2.onclick = async () => {
      if (dialog) return;
      const geometry2 = JSON.parse(JSON.stringify(ctx.state.geometry));
      const d = document.createElement("dialog");
      dialog = d;
      d.className = "geometry-ar-dialog";
      d.setAttribute("aria-labelledby", "ar-title");
      d.innerHTML = '<div class="ar-heading"><h2 id="ar-title">AR</h2><button type="button" class="ar-close" aria-label="Fechar AR">Fechar</button></div><p class="ar-status" role="status">Preparando o s\xF3lido atual\u2026</p><div class="ar-preview"></div><p class="ar-scale-note">Escala inicial: 1 unidade = 5 cm. No ambiente, amplie ou reduza com dois dedos.</p><div class="ar-actions"><button type="button" class="ar-launch primary" disabled>AR</button><button type="button" class="ar-copy">Copiar link para celular</button></div>';
      document.body.append(d);
      d.showModal();
      d.querySelector(".ar-close").onclick = close;
      d.addEventListener("cancel", (e) => {
        e.preventDefault();
        close();
      });
      const style = appearance(geometry2.studio || geometry2);
      const controls = document.createElement("div");
      controls.className = "ar-style-controls";
      controls.innerHTML = `<label>Cores<select class="ar-palette">${Object.entries(SOLID_PALETTES).map(([v2, label]) => `<option value="${v2}" ${style.palette === v2 ? "selected" : ""}>${label}</option>`).join("")}</select></label><label class="ar-custom" ${style.palette === "custom" ? "" : "hidden"}>Cor personalizada<input type="color" class="ar-color" value="${style.color}"></label><label class="ar-transparency-field">Transpar\xEAncia <output>${style.transparency}%</output><input type="range" class="ar-transparency" min="0" max="85" step="5" value="${style.transparency}"></label>`;
      controls.querySelectorAll("input,select").forEach((el) => el.disabled = true);
      d.querySelector(".ar-preview").after(controls);
      const status = d.querySelector(".ar-status"), preview = d.querySelector(".ar-preview"), launch = d.querySelector(".ar-launch");
      d.querySelector(".ar-copy").onclick = async () => {
        const url = new URL(location.href);
        url.hash = "geometria?s=" + encodeURIComponent(JSON.stringify(geometry2));
        try {
          await navigator.clipboard.writeText(url.href);
          status.textContent = "Link copiado. Abra no celular e toque em AR.";
        } catch {
          let input = d.querySelector(".ar-link");
          if (!input) {
            input = document.createElement("input");
            input.className = "ar-link";
            input.readOnly = true;
            input.setAttribute("aria-label", "Link para abrir no celular");
            d.append(input);
          }
          input.value = url.href;
          input.focus();
          input.select();
          status.textContent = "Copie o link abaixo e abra no celular.";
        }
      };
      try {
        const solid = arSolid(geometry2), bytes = solidGLB(solid);
        d.querySelector("#ar-title").textContent = "AR \xB7 " + solid.name;
        await loadViewer();
        if (disposed || dialog !== d) return;
        blobURL = URL.createObjectURL(new Blob([bytes], { type: "model/gltf-binary" }));
        const viewer = document.createElement("model-viewer");
        viewer.setAttribute("ar", "");
        viewer.setAttribute("ar-modes", "webxr quick-look");
        viewer.setAttribute("camera-orbit", "35deg 65deg auto");
        viewer.setAttribute("camera-controls", "");
        viewer.setAttribute("shadow-intensity", ".7");
        viewer.setAttribute("ar-placement", "floor");
        viewer.setAttribute("alt", solid.name + " com as dimens\xF5es atuais");
        viewer.setAttribute("loading", "eager");
        const hidden = document.createElement("span");
        hidden.slot = "ar-button";
        viewer.append(hidden);
        viewer.addEventListener("load", () => {
          if (dialog !== d) return;
          let attempts = 0;
          clearInterval(supportTimer);
          supportTimer = setInterval(() => {
            if (dialog !== d || ++attempts > 30) {
              clearInterval(supportTimer);
              return;
            }
            if (viewer.canActivateAR) {
              launch.disabled = false;
              status.textContent = "Toque em AR e aponte para uma mesa ou para o ch\xE3o. Permita o acesso \xE0 c\xE2mera quando solicitado.";
              clearInterval(supportTimer);
            }
          }, 100);
          launch.disabled = !viewer.canActivateAR;
          status.textContent = viewer.canActivateAR ? "Toque em AR e aponte para uma mesa ou para o ch\xE3o. Permita o acesso \xE0 c\xE2mera quando solicitado." : "AR indispon\xEDvel neste navegador. Abra o link no Safari do iPhone/iPad ou no Chrome de um Android compat\xEDvel com ARCore. Voc\xEA pode explorar o s\xF3lido nesta pr\xE9via.";
        });
        viewer.addEventListener("error", () => {
          launch.disabled = true;
          status.textContent = "N\xE3o foi poss\xEDvel mostrar o s\xF3lido. Feche e toque em AR para tentar novamente.";
        });
        viewer.addEventListener("ar-status", (e) => {
          if (e.detail.status === "failed") {
            status.textContent = "N\xE3o foi poss\xEDvel iniciar AR. Confira a permiss\xE3o da c\xE2mera e use um celular compat\xEDvel.";
            launch.disabled = !viewer.canActivateAR;
          } else if (e.detail.status === "session-started") status.textContent = "Mova o celular devagar para reconhecer uma superf\xEDcie.";
          else if (e.detail.status === "object-placed") status.textContent = "S\xF3lido posicionado. Caminhe ao redor para observar suas faces.";
          else if (e.detail.status === "not-presenting" && viewer.loaded) {
            launch.disabled = !viewer.canActivateAR;
          }
        });
        launch.onclick = () => {
          if (!viewer.canActivateAR) return;
          viewer.activateAR().catch(() => {
            status.textContent = "AR n\xE3o iniciou. Verifique as permiss\xF5es e tente novamente.";
          });
        };
        preview.append(viewer);
        viewer.src = blobURL;
        controls.querySelectorAll("input,select").forEach((el) => el.disabled = false);
        const apply = () => {
          var _a;
          if (dialog !== d) return;
          changed = true;
          const saved = { palette: style.palette, solidColor: style.color, transparency: style.transparency, outlineEdges: style.edges };
          Object.assign(geometry2.studio || (geometry2.studio = {}), saved);
          Object.assign((_a = ctx.state.geometry).studio || (_a.studio = {}), saved);
          launch.disabled = true;
          const next = URL.createObjectURL(new Blob([solidGLB({ ...solid, appearance: style })], { type: "model/gltf-binary" }));
          const previous = blobURL;
          blobURL = next;
          viewer.src = next;
          if (previous) URL.revokeObjectURL(previous);
        };
        controls.querySelector(".ar-palette").onchange = (e) => {
          style.palette = e.target.value;
          controls.querySelector(".ar-custom").hidden = style.palette !== "custom";
          apply();
        };
        controls.querySelector(".ar-color").oninput = (e) => {
          style.color = e.target.value;
          clearTimeout(styleTimer);
          styleTimer = setTimeout(apply, 120);
        };
        controls.querySelector(".ar-transparency").oninput = (e) => {
          style.transparency = +e.target.value;
          controls.querySelector("output").textContent = style.transparency + "%";
          clearTimeout(styleTimer);
          styleTimer = setTimeout(apply, 120);
        };
        if (solid.components) d.querySelector(".ar-scale-note").prepend("Conjunto completo: s\xF3lido inscrito e circunscrito. O externo aparece transparente para revelar o interno. ");
        if (solid.roundSphere) d.querySelector(".ar-scale-note").prepend("Na esfera, os contornos s\xE3o linhas de refer\xEAncia; ela n\xE3o possui arestas. ");
      } catch (error) {
        if (dialog === d) status.textContent = error.message;
      }
    };
    return () => {
      disposed = true;
      close();
      button2.remove();
    };
  }

  // outputs/exploracao-matematica/assets/geometry-platonic-net.js
  var sub5 = (a, b) => a.map((v2, i) => v2 - b[i]);
  var dot5 = (a, b) => a.reduce((s, v2, i) => s + v2 * b[i], 0);
  var cross5 = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  var unit3 = (a) => a.map((v2) => v2 / Math.hypot(...a));
  function polygonsOverlap(a, b) {
    for (const polygon of [a, b]) for (let i = 0; i < polygon.length; i++) {
      const p = polygon[i], q = polygon[(i + 1) % polygon.length], axis = [p[1] - q[1], q[0] - p[0]], project2 = (ps) => ps.map((p2) => dot5(p2, axis)), aa = project2(a), bb = project2(b);
      if (Math.min(Math.max(...aa), Math.max(...bb)) - Math.max(Math.min(...aa), Math.min(...bb)) < 1e-7) return false;
    }
    return true;
  }
  var cache = /* @__PURE__ */ new WeakMap();
  function platonicNet(m) {
    if (cache.has(m)) return cache.get(m);
    const faces = m.faces, adj = faces.map(() => []), edgeMap = /* @__PURE__ */ new Map();
    faces.forEach((f, i) => f.indices.forEach((a, k) => {
      const b = f.indices[(k + 1) % f.indices.length], key = [a, b].sort((a2, b2) => a2 - b2).join(",");
      if (edgeMap.has(key)) {
        const j = edgeMap.get(key);
        adj[i].push({ j, a, b });
        adj[j].push({ j: i, a, b });
      } else edgeMap.set(key, i);
    }));
    const normal = (f) => unit3(cross5(sub5(f.points[1], f.points[0]), sub5(f.points[2], f.points[0]))), root = faces[0], origin = root.points[0], u = unit3(sub5(root.points[1], origin)), v2 = cross5(normal(root), u), placed = /* @__PURE__ */ new Map([[0, root.points.map((p) => [dot5(sub5(p, origin), u), dot5(sub5(p, origin), v2)])]]);
    const candidate = (parent, { j, a, b }) => {
      const source = faces[j], A = m.vertices[a], B = m.vertices[b], u2 = unit3(sub5(B, A)), v3 = cross5(normal(source), u2), flat = source.points.map((p2) => [dot5(sub5(p2, A), u2), dot5(sub5(p2, A), v3)]), parentPoints = placed.get(parent), parentFace = faces[parent], p = parentPoints[parentFace.indices.indexOf(a)], q = parentPoints[parentFace.indices.indexOf(b)], d = sub5(q, p), length = Math.hypot(...d), mean = parentPoints.reduce((s, x) => s.map((v4, i) => v4 + x[i] / parentPoints.length), [0, 0]), side = d[0] * (mean[1] - p[1]) - d[1] * (mean[0] - p[0]), local = flat.reduce((s, p2) => s + p2[1], 0), sign = -Math.sign(side) * Math.sign(local);
      return flat.map(([x, y]) => [p[0] + (d[0] * x - d[1] * y * sign) / length, p[1] + (d[1] * x + d[0] * y * sign) / length]);
    };
    const hinges = /* @__PURE__ */ new Map();
    let visits = 0;
    function search() {
      if (placed.size === faces.length) return true;
      if (++visits > 3e4) return false;
      for (const [parent] of placed) for (const edge of adj[parent]) if (!placed.has(edge.j)) {
        const points = candidate(parent, edge);
        if ([...placed.values()].some((p) => polygonsOverlap(points, p))) continue;
        placed.set(edge.j, points);
        hinges.set(edge.j, { parent, a: edge.a, b: edge.b });
        if (search()) return true;
        placed.delete(edge.j);
        hinges.delete(edge.j);
      }
      return false;
    }
    if (!search()) throw Error("N\xE3o foi poss\xEDvel abrir esta planifica\xE7\xE3o. Ajuste o truncamento.");
    const vertices2 = [], resultFaces = faces.map((f, i) => {
      const points = placed.get(i).map(([x, z]) => [x, 0, z]), indices = points.map((p) => {
        vertices2.push(p);
        return vertices2.length - 1;
      });
      return { ...f, points, indices };
    }), result = { vertices: vertices2, faces: resultFaces, edges: [], hinges: [...hinges] };
    cache.set(m, result);
    return result;
  }
  function platonicUnfold(m, opening = 100) {
    const net = platonicNet(m), t = Math.max(0, Math.min(100, opening)) / 100;
    if (t === 1) return net;
    const root = m.faces[0], origin = root.points[0], u = unit3(sub5(root.points[1], origin)), n = unit3(cross5(sub5(root.points[1], origin), sub5(root.points[2], origin))), v2 = cross5(n, u), base = (p) => {
      const d = sub5(p, origin);
      return [dot5(d, u), -dot5(d, n), dot5(d, v2)];
    }, transforms = /* @__PURE__ */ new Map([[0, base]]), parents = new Map(net.hinges);
    const normal = (points) => unit3(cross5(sub5(points[1], points[0]), sub5(points[2], points[0])));
    const rotate = (p, A, axis, angle) => {
      const d = sub5(p, A), c = Math.cos(angle), s = Math.sin(angle), k = cross5(axis, d);
      return A.map((a, i) => a + d[i] * c + k[i] * s + axis[i] * dot5(axis, d) * (1 - c));
    };
    function transform(i) {
      if (transforms.has(i)) return transforms.get(i);
      const { parent, a, b } = parents.get(i), parentTransform = transform(parent), A = parentTransform(m.vertices[a]), B = parentTransform(m.vertices[b]), axis = unit3(sub5(B, A)), childNormal = normal(m.faces[i].points.map(parentTransform)), parentNormal = normal(m.faces[parent].points.map(parentTransform)), angle = Math.atan2(dot5(axis, cross5(childNormal, parentNormal)), dot5(childNormal, parentNormal)) * t, fn = (p) => rotate(parentTransform(p), A, axis, angle);
      transforms.set(i, fn);
      return fn;
    }
    const vertices2 = [], faces = m.faces.map((face3, i) => {
      const points = face3.points.map(transform(i)), indices = points.map((p) => {
        vertices2.push(p);
        return vertices2.length - 1;
      });
      return { ...face3, points, indices };
    });
    return { vertices: vertices2, faces, edges: [], hinges: net.hinges };
  }
  function advancePlatonicOpening(value, direction, elapsed) {
    const phase = (direction < 0 ? 200 - value : value) + Math.max(0, Math.min(elapsed, 250)) * 0.02, p = (phase % 200 + 200) % 200;
    return { value: p <= 100 ? p : 200 - p, direction: p < 100 ? 1 : -1 };
  }

  // outputs/exploracao-matematica/assets/plot-utils.js
  function cmToPixels(cm, dpi = 96) {
    return Math.round(cm * dpi / 2.54);
  }
  function zoomWindow(view, factor, anchorX = (view.xmin + view.xmax) / 2, anchorY = (view.ymin + view.ymax) / 2) {
    const sx = view.xmax - view.xmin, sy = view.ymax - view.ymin;
    factor = Math.max(
      1e-4 / Math.min(sx, sy),
      Math.min(2e4 / Math.max(sx, sy), factor)
    );
    const axis = (lo, hi, anchor) => {
      let a = anchor + (lo - anchor) * factor, b = anchor + (hi - anchor) * factor;
      if (a < -1e4) {
        b += -1e4 - a;
        a = -1e4;
      }
      if (b > 1e4) {
        a -= b - 1e4;
        b = 1e4;
      }
      return [a, b];
    };
    const [xmin, xmax] = axis(view.xmin, view.xmax, anchorX), [ymin, ymax] = axis(view.ymin, view.ymax, anchorY);
    return { xmin, xmax, ymin, ymax };
  }
  function crc32(bytes) {
    let crc = 4294967295;
    for (const byte of bytes) {
      crc ^= byte;
      for (let k = 0; k < 8; k++) crc = crc >>> 1 ^ (crc & 1 ? 3988292384 : 0);
    }
    return (crc ^ 4294967295) >>> 0;
  }
  function pngWithDpi(bytes, dpi = 300) {
    const input = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
    if (input.length < 33 || input[0] !== 137 || input[1] !== 80)
      throw Error("PNG inv\xE1lido.");
    const chunk = new Uint8Array(21), v2 = new DataView(chunk.buffer);
    v2.setUint32(0, 9);
    chunk.set([112, 72, 89, 115], 4);
    const ppm = Math.round(dpi / 0.0254);
    v2.setUint32(8, ppm);
    v2.setUint32(12, ppm);
    chunk[16] = 1;
    v2.setUint32(17, crc32(chunk.slice(4, 17)));
    const parts = [input.slice(0, 33), chunk];
    let offset = 33;
    while (offset + 12 <= input.length) {
      const len = new DataView(
        input.buffer,
        input.byteOffset + offset,
        4
      ).getUint32(0), end = offset + 12 + len;
      if (end > input.length) throw Error("PNG incompleto.");
      if (String.fromCharCode(...input.slice(offset + 4, offset + 8)) !== "pHYs")
        parts.push(input.slice(offset, end));
      offset = end;
    }
    const out = new Uint8Array(parts.reduce((n, b) => n + b.length, 0));
    let pos = 0;
    for (const p of parts) {
      out.set(p, pos);
      pos += p.length;
    }
    return out;
  }
  function panWindow(view, dx, dy) {
    dx = Math.max(-1e4 - view.xmin, Math.min(1e4 - view.xmax, dx));
    dy = Math.max(-1e4 - view.ymin, Math.min(1e4 - view.ymax, dy));
    return {
      xmin: view.xmin + dx,
      xmax: view.xmax + dx,
      ymin: view.ymin + dy,
      ymax: view.ymax + dy
    };
  }
  function gestureWindow(view, geometry2, start, current2) {
    const midpoint = (ps) => ({
      x: ps.reduce((n, p) => n + p.x, 0) / ps.length,
      y: ps.reduce((n, p) => n + p.y, 0) / ps.length
    });
    const a = midpoint(start), b = midpoint(current2);
    const distance = (ps) => Math.hypot(ps[1].x - ps[0].x, ps[1].y - ps[0].y);
    const factor = start.length === 2 ? Math.max(1, distance(start)) / Math.max(1, distance(current2)) : 1;
    const anchorX = view.xmin + (a.x - geometry2.left) / geometry2.W * (view.xmax - view.xmin);
    const anchorY = view.ymax - (a.y - geometry2.top) / geometry2.H * (view.ymax - view.ymin);
    const next = zoomWindow(view, factor, anchorX, anchorY);
    return panWindow(
      next,
      -(b.x - a.x) * (next.xmax - next.xmin) / geometry2.W,
      (b.y - a.y) * (next.ymax - next.ymin) / geometry2.H
    );
  }

  // outputs/exploracao-matematica/assets/geometry-workbench.js
  var TOOLS = EXPERIENCES;
  var expandedTransfer = null;
  var MODES = { explore: "Explorar", build: "Construir" };
  var download = (content, name, type) => {
    const url = URL.createObjectURL(new Blob([content], { type })), a = document.createElement("a");
    a.href = url;
    a.download = name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1e4);
  };
  var field = (id, label, value, type = "text", attrs = "") => `<label class="studio-field" for="${id}">${label}<input id="${id}" type="${type}" value="${esc(value)}" ${attrs}></label>`;
  var button = (id, label, extra = "") => `<button id="${id}" ${extra}>${label}</button>`;
  var speedSelector = (id, value) => `<label class="field portable-field animation-speed"><span>Velocidade</span><select id="${id}">${[0.25, 0.5, 1, 1.5, 2].map((speed) => `<option value="${speed}" ${speed === value ? "selected" : ""}>${String(speed).replace(".", ",")}\xD7</option>`).join("")}</select></label>`;
  var solidButtons = (selected, target = "primary", options = VISIBLE_SHAPES) => `<div class="solid-buttons${options === PLATONIC_NAMES ? " platonic-buttons" : ""}" role="group" aria-label="${target === "secondary" ? "S\xF3lido da direita" : "S\xF3lido da esquerda"}">${Object.entries(options).map(([key, label]) => `<button id="solid-${target}-${key}" data-solid="${key}" data-solid-target="${target}" aria-pressed="${key === selected}" title="${esc(label)}">${esc(label.replace(" regular", "").replace("Cubo \xB7 Hexaedro", "Hexaedro"))}</button>`).join("")}</div>`;
  var cameraButtons = (target = "primary") => `<div class="camera-buttons" role="group" aria-label="${target === "secondary" ? "Vistas do s\xF3lido da direita" : "Vistas r\xE1pidas"}">${(matchMedia("(min-width:901px) and (pointer:fine)").matches ? [["yz", "Frontal"], ["xz", "Lateral"], ["xy", "Superior"], ["perspective", "Perspectiva"]] : [["xy", "XY"], ["xz", "XZ"], ["yz", "YZ"], ["perspective", "Perspectiva"]]).map(([id, label]) => `<button data-camera="${id}" data-view-target="${target}">${label}</button>`).join("")}</div>`;
  function modeNav(mode) {
    return `<div class="studio-modes" role="group" aria-label="Tarefa de geometria">${Object.entries(MODES).map(([id, name]) => `<button data-mode="${id}" aria-pressed="${(mode === "figure" ? "build" : mode) === id}">${name}</button>`).join("")}</div>`;
  }
  function getScenes() {
    try {
      return readLesson(JSON.parse(localStorage.getItem("explore-geometry-scenes") || '{"format":"explore-geometria","version":1,"scenes":[]}'));
    } catch {
      return [];
    }
  }
  function mountWorkbench(ctx) {
    const { $: $2, state: state2, render: render2, shell: shell2, common: common2, select: select2, range: range2, check: check2, toast: toast2, fmt: fmt2 } = ctx;
    let s = state2.geometry.studio = sanitizeStudio(state2.geometry.studio || { shape: state2.geometry.type, a: state2.geometry.a, b: state2.geometry.b, h: state2.geometry.h });
    if (s.mode === "figure") s.mode = "build";
    if (s.tool === "cavalieri" && s.mode === "explore") s.shape = s.cavalieri === "cone" ? "cilindro" : "prisma";
    if (["decompose", "scale"].includes(s.tool)) s.tool = "pair";
    if (s.tool === "legacy") {
      const old = s.legacy || state2.geometry;
      s.tool = "revolution";
      s.motion = old.view === "revolution" ? "revolve" : "rotate";
      s.revolutionAngle = Math.round(old.revolution ?? 180);
      s.revolutionAxis = old.axis || "y";
    }
    if (s.tool === "revolution") {
      s.motion = "revolve";
      s.spherePart = "whole";
    }
    if (s.tool === "revolution" && !Object.hasOwn(REVOLUTION_SHAPES, s.shape)) s.shape = "cilindro";
    if (s.tool === "platonic" && !Object.hasOwn(PLATONIC_NAMES, s.shape)) s.shape = "tetraedro";
    if (!["platonic", "nested", "cavalieri"].includes(s.tool) && ["prisma", "piramide"].includes(s.shape)) {
      s.shape = s.shape === "prisma" ? "regularPrism" : "regularPyramid";
      s.n = 4;
    }
    s.palette = "didactic";
    state2.geometry.type = s.shape === "regularPrism" ? "prisma" : s.shape === "regularPyramid" ? "piramide" : Object.hasOwn(PLATONIC_NAMES, s.shape) ? "cubo" : s.shape;
    if ((s.shape === "esfera" || s.second === "esfera") && ["base", "baseHeight"].includes(s.link)) s.link = "volume";
    let activeDimension = "", layout = "equal", motionSpan = s.revolutionSpan || revolutionSpan(s);
    s.revolutionSpan = motionSpan;
    let scenes = getScenes(), sceneCursor = -1;
    const sel = (id, label, opts, value) => select2(id, label, Object.entries(opts).map(([k, v2]) => [esc(k), esc(v2)]), String(value));
    const opt = (id, key, options) => sel(id, options.label, options.items, s[key]);
    const slantRange = (state3, id) => {
      const data = slantData(state3);
      return data ? range2(id, s.tool === "compare" ? data.label.replace(" lateral", "") : data.label.replace(" lateral", ""), data.g, data.min, data.max, "any") : "";
    };
    const nestedTool = s.mode === "explore" && s.tool === "nested", comparing = s.mode === "explore" && s.tool === "compare";
    const cp = constructionPoints(s), names2 = Object.fromEntries(cp.map((p, i) => [i, pointName(s, i)]));
    let controls = s.mode === "explore" ? sel("studio-tool", "Experi\xEAncia", TOOLS, s.tool) : "";
    if (!nestedTool && !["cavalieri", "revolution"].includes(s.tool) && s.shape === "esfera") controls += sel("studio-spherePart", "Parte da esfera", SPHERE_PARTS, s.spherePart);
    const polygonNested = nestedTool && /prism|pyramid/i.test(s.nested), nestedPair = NESTED_PAIRS[s.nested] || { inner: "cylinder", outer: "sphere" };
    const fixedSize = !nestedTool && ["cubo", "esfera"].includes(s.shape) && s.tool !== "cavalieri";
    if (s.tool !== "platonic") controls += `<div class="control-section dimension-controls"><h2>Dimens\xF5es</h2>${fixedSize ? "" : range2("studio-a", nestedTool ? ["prism", "pyramid"].includes(nestedPair.outer) ? "Lado da base (a)" : "Raio de refer\xEAncia (R)" : s.shape === "esfera" && s.spherePart !== "whole" ? "Raio da esfera (R)" : isRound(s) ? "Raio (r)" : s.shape === "cubo" || isPlatonic(s) ? "Aresta (a)" : "Lado da base (a)", s.a, 0.5, 20, 0.1)}${!nestedTool && s.shape === "esfera" && s.spherePart === "cap" ? range2("studio-capHeight", "Altura da calota (h)", s.capHeight, 0.05, 2 * s.a, 0.05) : ""}${!nestedTool && s.shape === "esfera" && ["wedge", "lune"].includes(s.spherePart) ? range2("studio-wedgeAngle", s.spherePart === "lune" ? "\xC2ngulo do fuso" : "\xC2ngulo da cunha", s.wedgeAngle, 1, 360, 1, "\xB0") : ""}${(nestedTool ? !s.nested.endsWith("Sphere") && !["sphereCylinder", "spherePrism", "sphereCube", "cubeCylinder", "cylinderCube"].includes(s.nested) : !isPlatonic(s) && !["cubo", "esfera"].includes(s.shape)) ? range2("studio-h", "Altura (h)", s.h, 0.5, 20, 0.1) : ""}${!nestedTool && s.tool !== "platonic" ? slantRange(s, "studio-g") : ""}${!nestedTool && s.shape === "prisma" ? range2("studio-b", "Largura (b)", s.b, 0.5, 20, 0.1) : ""}${polygonNested || !nestedTool && s.shape.startsWith("regular") ? sel("studio-n", "Base", { 3: "Triangular", 4: "Quadrada", 5: "Pentagonal", 6: "Hexagonal" }, s.n) : ""}${!nestedTool && isPyramid(s) ? check2("studio-frustum", "Tronco", s.frustum) : ""}${!nestedTool && s.frustum && isPyramid(s) ? range2("studio-top", s.shape === "cone" ? "Raio menor (r)" : "Lado menor (b)", s.top, 0.1, s.a, 0.1) : ""}</div>`;
    if (s.mode === "explore" && s.shape === "regularPyramid" && s.n === 4 && !s.frustum && !["nested", "cavalieri", "platonic"].includes(s.tool)) controls += `<div class="control-section task-adjustments pyramid-triangle-controls"><h2>Tri\xE2ngulos not\xE1veis</h2>${check2("studio-triangleApothem", "Tri\xE2ngulo 1", s.triangleApothem)}${check2("studio-triangleVertex", "Tri\xE2ngulo 2", s.triangleVertex)}${check2("studio-triangleFace", "Tri\xE2ngulo 3", s.triangleFace)}</div>`;
    if (s.tool === "platonic") {
      controls += `<div class="control-section task-adjustments">${check2("studio-truncate", "Truncar v\xE9rtices", s.truncate)}${s.truncate ? range2("studio-truncation", "Truncamento", s.truncation, 0, 100, 1, "%") : ""}${check2("studio-platonicNet", "Planifica\xE7\xE3o", s.platonicNet)}${s.platonicNet ? range2("studio-platonicOpening", "Abertura", s.platonicOpening, 0, 100, 1, "%") + button("platonic-play", "Animar", 'aria-pressed="false"') + speedSelector("platonic-speed", s.platonicSpeed) : ""}</div>`;
      const m = platonicModel(s.shape, s.a, s.truncate ? s.truncation / 100 : 0);
      controls += `<div class="control-section platonic-info"><h2>Estrutura do s\xF3lido</h2><dl><div><dt>Faces</dt><dd>${m.faces.length}</dd></div><div><dt>V\xE9rtices</dt><dd>${m.vertices.length}</dd></div><div><dt>Arestas</dt><dd>${m.edges.length}</dd></div></dl><div class="platonic-euler"><strong>V + F = A + 2</strong><span>${m.vertices.length} + ${m.faces.length} = ${m.edges.length} + 2</span></div><p class="small">${s.truncate ? "Faces regulares de dois tipos" : (m.faces[0].points.length === 3 ? "Tri\xE2ngulos equil\xE1teros" : m.faces[0].points.length === 4 ? "Quadrados" : "Pent\xE1gonos regulares") + " \xB7 " + m.faces.length + " faces congruentes."}</p><p class="small">Selecione uma face na figura para destac\xE1-la.</p></div>`;
    }
    if (s.mode === "explore" && s.tool === "revolution") controls += `<div class="control-section motion-controls"><h2>Revolu\xE7\xE3o</h2>${sel("studio-revolutionAxis", "Eixo", { y: "Vertical \xB7 y", x: "Horizontal \xB7 x" }, s.revolutionAxis)}${range2("studio-revolutionAngle", "\xC2ngulo de giro", s.revolutionAngle, 0, 360, 1, "\xB0")}<div class="inline-actions">${button("motion-play", "Animar", 'aria-pressed="false"')}${button("motion-zero", "0\xB0")}${button("motion-full", "360\xB0")}</div>${matchMedia("(min-width:601px) and (pointer:fine)").matches ? speedSelector("revolution-speed", s.revolutionSpeed) : ""}</div>`;
    if (s.mode === "explore") {
      if (s.tool === "pair" && s.shape !== "esfera") controls += `<div class="control-section opening-controls"><h2>Planifica\xE7\xE3o</h2>${range2("studio-netOpening", "Abertura", s.netOpening, 0, 100, 1, "%")}<div class="range-ends"><span>Fechado</span><span>Aberto</span></div></div>`;
      if (s.tool === "decompose") controls += sel("studio-highlight", "Destacar regi\xE3o", { all: "S\xF3lido completo", base: "Bases", lateral: "Superf\xEDcie lateral", volume: "Volume" }, s.highlight);
      if (s.tool === "slice") controls += `<div class="control-section task-adjustments"><h2>Posi\xE7\xE3o do plano</h2>${range2("studio-tilt", "Inclina\xE7\xE3o", s.tilt, -90, 90, 1, "\xB0")}${range2("studio-azimuth", "Dire\xE7\xE3o", s.azimuth, -180, 180, 1, "\xB0")}${range2("studio-offset", "Deslocamento relativo", s.offset, -1, 1, 0.01)}<p class="small">0 atravessa o centro; \u22121 e 1 s\xE3o planos de apoio. A se\xE7\xE3o aparece isolada ao lado.</p></div>`;
      if (s.tool === "scale") controls += `<div class="control-section"><h2>Fator de semelhan\xE7a</h2>${range2("studio-k", "Fator k", s.k, 0.25, 3, 0.05)}<p class="small">Todos os comprimentos, inclusive as bases de um tronco, s\xE3o multiplicados por k.</p></div>`;
      if (s.tool === "nested") controls += `<div class="control-section task-adjustments"><h2>Rela\xE7\xE3o entre s\xF3lidos</h2>${sel("nested-inner", "S\xF3lido inscrito", NESTED_SOLIDS, nestedPair.inner)}${sel("nested-outer", "S\xF3lido externo", Object.fromEntries(Object.entries(NESTED_SOLIDS).filter(([key]) => key !== nestedPair.inner)), nestedPair.outer)}${["cylinderSphere", "cylinderCone", "cylinderPyramid", "prismPyramid", "prismCone", "prismSphere", "pyramidSphere", "coneSphere"].includes(s.nested) ? range2("studio-nestedRatio", "Propor\xE7\xE3o", s.nestedRatio, 0.1, 0.95, 0.01) : ""}<p class="small">${esc(nestedSolids(s).relation)}</p></div>`;
      if (s.tool === "cavalieri") controls += `<div class="control-section task-adjustments"><h2>Se\xE7\xF5es correspondentes</h2>${sel("studio-cavalieri", "Experimento", { shear: "Prisma reto e prisma obl\xEDquo", cone: "Cilindro e cone: \xE1reas diferentes" }, s.cavalieri)}${range2("studio-level", "Altura do corte (t/h)", s.level, 0, 1, 0.01)}${s.cavalieri === "shear" ? range2("studio-shear", "Deslocamento do topo", s.shear, -8, 8, 0.1) : ""}</div>`;
    }
    if (s.mode === "build") controls += `<section class="control-section build-construction"><h2>Construir</h2><div class="build-tool-buttons" role="group" aria-label="Ferramentas de constru\xE7\xE3o">${[["segment", "Segmento"], ["plane", "Plano"], ["angle", "\xC2ngulo"]].map(([key, name]) => `<button data-build-tool="${key}" aria-pressed="${s.construction === key}">${name}</button>`).join("")}${button("open-coordinate-point", "Coordenadas")}</div><div hidden>${sel("studio-construction", "Ferramenta", { segment: "Segmento", plane: "Plano", angle: "\xC2ngulo" }, s.construction)}</div><p class="small" id="selection-hint"></p><div class="build-action-row">${sel("point-a", "Primeiro ponto", names2, 0)}${sel("point-b", s.construction === "angle" ? "V\xE9rtice do \xE2ngulo" : "Segundo ponto", names2, 1)}${s.construction !== "segment" ? sel("point-c", "Terceiro ponto", names2, 2) : ""}${button("create-construction", { segment: "Criar segmento", plane: "Criar plano", angle: "Criar \xE2ngulo" }[s.construction], 'class="primary"')}${button("clear-selection", "Limpar sele\xE7\xE3o")}</div></section><details id="coordinate-point-row" class="control-section build-row"><summary>Ponto por coordenadas</summary><div class="build-action-row">${field("point-x", "x", 0, "number", 'min="-100" max="100" step=".1"')}${field("point-y", "y", 0, "number", 'min="-100" max="100" step=".1"')}${field("point-z", "z", 0, "number", 'min="-100" max="100" step=".1"')}${field("point-name", "Nome do ponto", "P")}${button("add-point", "Adicionar ponto")}</div></details>`;
    if (s.mode === "build" && (s.points.length || s.segments.length || s.planes.length || s.angles.length)) controls += `<section class="control-section created-elements"><h2>Elementos criados</h2><ul>${[["points", "Ponto"], ["segments", "Segmento"], ["planes", "Plano"], ["angles", "\xC2ngulo"]].flatMap(([kind, label]) => s[kind].map((item, index) => `<li><span>${label} ${esc(kind === "points" ? item.name : item.ids.map((id) => pointName(s, id)).join("\u2013"))}</span><button data-delete-kind="${kind}" data-delete-index="${index}" aria-label="Excluir ${label.toLowerCase()} ${index + 1}">Excluir</button></li>`)).join("")}</ul></section>`;
    if (s.mode !== "explore") {
      const index = Math.min(Math.floor(s.vertexIndex), cp.length - 1), label = s.labels[index] || {};
      controls += `<details class="control-section build-row"><summary>V\xE9rtices e r\xF3tulos</summary><div class="label-controls">${sel("label-point", "Ponto", names2, index)}${field("label-name", "Nome", label.name || pointName(s, index), "text", 'maxlength="30"')}${range2("label-dx", "Horizontal", label.dx ?? 10, -180, 180, 1)}${range2("label-dy", "Vertical", label.dy ?? -12, -180, 180, 1)}</div></details>`;
      if (s.segments.length) {
        const i = Math.min(Math.floor(s.segmentIndex), s.segments.length - 1), seg = s.segments[i];
        controls += `<details class="control-section build-row"><summary>Segmentos e medidas</summary>${sel("segment-select", "Segmento", Object.fromEntries(s.segments.map((x, j) => [j, x.name])), i)}${sel("segment-start", "Extremidade inicial", names2, seg.ids[0])}${sel("segment-end", "Extremidade final", names2, seg.ids[1])}${field("segment-name", "Identifica\xE7\xE3o", seg.name, "text", 'maxlength="30"')}${field("segment-value", "Medida personalizada (vazio = c\xE1lculo)", seg.value, "text", 'placeholder="Ex.: 4\u221A2" maxlength="40"')}${sel("segment-ends", "Marca nas extremidades", { dot: "Pontos", arrow: "Setas", tick: "Tra\xE7os", none: "Sem marca" }, seg.ends)}${range2("segment-dx", "Posi\xE7\xE3o horizontal do r\xF3tulo", seg.dx, -180, 180, 1)}${range2("segment-dy", "Posi\xE7\xE3o vertical do r\xF3tulo", seg.dy, -180, 180, 1)}${button("remove-segment", "Remover segmento")}</details>`;
      }
      if (s.planes.length || s.angles.length) controls += `<details class="control-section"><summary>Planos e \xE2ngulos (${s.planes.length + s.angles.length})</summary>${s.planes.map((p, i) => `<p>Plano ${p.ids.map((j) => esc(pointName(s, j))).join("")}: <button data-remove-plane="${i}">Remover</button></p>`).join("")}${s.angles.map((p, i) => `<p>\xC2ngulo ${p.ids.map((j) => esc(pointName(s, j))).join("")}: <button data-remove-angle="${i}">Remover</button></p>`).join("")}</details>`;
    }
    controls += `<div class="control-section visual-controls">${range2("studio-transparency", "Transpar\xEAncia", s.transparency, 0, 85, 5, "%")}</div>`;
    controls += `<div id="studio-appearance" class="appearance-controls"><div class="appearance-options">${check2("studio-showLabels", "Nomear pontos", s.showLabels)}${check2("studio-showVertices", "Mostrar v\xE9rtices", s.showVertices)}${check2("studio-showMeasures", "Mostrar medidas principais", s.showMeasures)}${check2("studio-exact", "Manter \u03C0 e radicais", s.exact)}${check2("studio-fill", "Preencher faces", s.fill)}<details><summary>Escolher medidas vis\xEDveis</summary><div class="visible-measures">${check2("studio-measureA", "Aresta / raio", s.measureA)}${check2("studio-measureH", "Altura", s.measureH)}${check2("studio-measureG", "Geratriz / ap\xF3tema lateral", s.measureG)}</div></details></div></div>`;
    if (s.mode === "build") controls += `<section class="control-section build-export"><h2>Baixar figura</h2><div class="coordinate-fields">${field("figure-width", "Largura (cm)", s.widthCm, "number", 'min="3" max="30" step=".1"')}${field("figure-height", "Altura (cm)", s.heightCm, "number", 'min="3" max="25" step=".1"')}</div><p class="small">PNG transparente a 300 dpi.</p>${button("export-png", "PNG", 'class="primary wide-button" aria-label="Baixar PNG" title="Baixar PNG"')}${button("export-svg", "SVG", 'class="wide-button" aria-label="Baixar SVG vetorial" title="Baixar SVG vetorial"')}</section>`;
    if (s.mode === "build") controls += `<details class="control-section build-row axis-controls"><summary>Eixos e grade</summary><div class="origin-control">${sel("studio-axisOrigin", "Origem (0, 0, 0)", s.shape === "esfera" ? { center: "Centro da esfera" } : { auto: "Padr\xE3o", base: "Centro da base", ...!isRound(s) ? Object.fromEntries(constructionPoints({ ...s, points: [] }).map((_, i) => [String(i), "V\xE9rtice " + pointName(s, i)])) : {} }, s.shape === "esfera" ? "center" : s.axisOrigin)}</div><div class="axis-toggles">${check2("studio-showAxes", "Eixos XYZ", s.showAxes)}${check2("studio-showGrid", "Grade no plano XY", s.showGrid)}${check2("studio-showVertexCoordinates", "Coordenadas dos v\xE9rtices", s.showVertexCoordinates)}</div><div class="axis-names">${field("axis-X", "Nome X", s.axisX, "text", 'maxlength="12"')}${field("axis-Y", "Nome Y", s.axisY, "text", 'maxlength="12"')}${field("axis-Z", "Nome Z", s.axisZ, "text", 'maxlength="12"')}</div><div class="axis-sizes">${field("axis-extent", "Extens\xE3o (\xB1)", s.axisExtent, "number", 'min="1" max="30" step="1"')}${field("axis-step", "Intervalo", s.axisStep, "number", 'min=".5" max="10" step=".5"')}</div></details>`;
    const svg = (id, label) => `<svg id="${id}" viewBox="0 0 600 400" role="img" aria-label="${label}" tabindex="0"></svg>`;
    const content = `<div class="workbench-header"><strong id="studio-title" class="visually-hidden"></strong><div id="experience-control"></div><div id="appearance-control"></div><div class="header-view-actions">${button("restore-view", "Restaurar visualiza\xE7\xE3o")}${button("fullscreen-reset", "Reiniciar")}</div></div><div id="task-settings" class="task-settings">${controls}</div><div class="viewport-controls">${comparing ? "" : cameraButtons()}${nestedTool || s.tool === "cavalieri" || s.tool === "compare" ? "" : solidButtons(s.shape, "primary", s.tool === "platonic" ? PLATONIC_NAMES : s.tool === "revolution" ? REVOLUTION_SHAPES : VISIBLE_SHAPES)}<label id="panel-layout-label">Pain\xE9is<select id="panel-layout"><option value="equal">Equilibrados</option><option value="solid">Priorizar s\xF3lido</option><option value="secondary">Priorizar representa\xE7\xE3o</option><option value="onlySolid">S\xF3 s\xF3lido</option><option value="onlySecondary">S\xF3 representa\xE7\xE3o</option></select></label></div><div class="fullscreen-controls" role="group" aria-label="Ajustes do s\xF3lido"><div id="fullscreen-control-content"></div></div><div class="studio-canvases" id="studio-canvases"><figure>${comparing ? `<div class="comparison-head">${solidButtons(s.shape)}${cameraButtons()}</div><div id="compare-primary-controls" class="solid-adjustments" role="group" aria-label="Ajustes do s\xF3lido da esquerda"></div>` : ""}<figcaption id="caption-a"></figcaption>${svg("studio-solid", "S\xF3lido interativo: arraste para girar; setas giram a c\xE2mera")}</figure><figure id="second-figure">${comparing ? `<div class="comparison-head">${solidButtons(s.second, "secondary")}${cameraButtons("secondary")}</div><div id="compare-secondary-controls" class="solid-adjustments" role="group" aria-label="Ajustes do s\xF3lido da direita">${comparisonDimensions(s).filter(({ key }) => !["cubo", "esfera"].includes(s.second) || key !== "secondA").map(({ key, label, value }) => range2("studio-" + key, label, value, 0.5, 20, 0.1)).join("")}${slantRange(comparison(s), "studio-secondG")}${s.second.startsWith("regular") ? sel("studio-secondN", "Base regular", { 3: "Triangular", 4: "Quadrada", 5: "Pentagonal", 6: "Hexagonal" }, s.secondN) : ""}${range2("studio-secondTransparency", "Transpar\xEAncia", s.secondTransparency, 0, 85, 5, "%")}</div>` : ""}<figcaption id="caption-b"></figcaption>${svg("studio-secondary", "Representa\xE7\xE3o correspondente")}</figure></div><div class="studio-toolbar"><span id="studio-hint">Arraste para girar \xB7 Selecione uma face para relacion\xE1-la</span><div>${button("studio-zoom-out", "\u2212", 'aria-label="Diminuir figura"')}${button("studio-zoom-in", "+", 'aria-label="Ampliar figura"')}${expandButton()}</div></div><div id="face-picker" class="face-picker" aria-label="Selecionar face"></div><div id="studio-results" class="studio-results" aria-live="polite"></div><div id="studio-explanation" class="studio-explanation"></div><details class="lesson-sequence" ${Number.isInteger(state2.geometry.studioSceneIndex) ? "open" : ""}><summary>Cenas e sequ\xEAncia de aula <span id="scene-count"></span></summary><div class="scene-tools">${field("scene-title", "T\xEDtulo da cena", s.sceneTitle, "text", 'maxlength="80"')}${sel("scene-phase", "Etapa", { Hip\u00F3tese: "Hip\xF3tese", Experimento: "Experimento", Conclus\u00E3o: "Conclus\xE3o" }, s.scenePhase)}${button("save-scene", "Guardar cena")}</div><ol id="scene-list" class="scene-list"></ol><div class="inline-actions">${button("scene-prev", "Cena anterior")}${button("scene-next", "Pr\xF3xima cena")}${button("export-scenes", "Salvar aula em arquivo")}${button("import-scenes", "Abrir arquivo de aula")}<input hidden id="scene-file" type="file" accept="application/json,.json"></div><p class="small" id="scene-status">As cenas ficam neste navegador. Salve o arquivo para transportar a aula.</p></details>`;
    const markup = shell2("Geometria espacial", "Relacione representa\xE7\xF5es, construa argumentos e prepare suas figuras.", "", content, modeNav(s.mode));
    const transfer = expandedTransfer;
    expandedTransfer = null;
    if (transfer?.element.isConnected) {
      const template = document.createElement("template");
      template.innerHTML = markup;
      $2("#lab-controls").innerHTML = template.content.querySelector("#lab-controls").innerHTML;
      transfer.element.innerHTML = template.content.querySelector(".stage-column").innerHTML;
    } else $2("#main").innerHTML = markup;
    $2(".workspace").classList.add("geometry-workbench");
    $2(".workspace").classList.toggle("build-workbench", s.mode === "build");
    $2("#lab-controls").classList.add("extended-controls");
    $2("#studio-tool")?.closest("label") && $2("#experience-control").append($2("#studio-tool").closest("label"));
    if ($2("#studio-appearance")) $2("#appearance-control").append($2("#studio-appearance"));
    if (s.mode === "build") {
      const body = document.createElement("div");
      body.className = "build-body";
      const tools = document.createElement("aside");
      tools.className = "build-tools";
      tools.setAttribute("aria-label", "Ferramentas de constru\xE7\xE3o");
      const view = document.createElement("div");
      view.className = "build-view";
      const settings = $2("#task-settings"), exports = $2(".build-export");
      settings.before(body);
      body.append(tools, view);
      tools.append(settings, exports);
      for (const selector of [".viewport-controls", ".fullscreen-controls", ".studio-canvases", ".studio-toolbar", "#face-picker", "#studio-results", "#studio-explanation", ".lesson-sequence"]) {
        const element = $2(selector);
        if (element) view.append(element);
      }
    }
    if ($2("#studio-appearance")) {
      const appearance2 = $2("#studio-appearance"), measures2 = appearance2.querySelector(".visible-measures"), details = measures2.closest("details");
      appearance2.open = true;
      appearance2.querySelector(".appearance-options").append(...measures2.children);
      details.remove();
    }
    const axisNames = $2(".axis-names"), axisSizes = $2(".axis-sizes");
    if (axisNames && axisSizes) {
      const row = document.createElement("div");
      row.className = "axis-values";
      axisNames.before(row);
      row.append(axisNames, axisSizes);
    }
    for (const [key, title] of [["triangleApothem", "Tri\xE2ngulo 1: altura e ap\xF3tema da base"], ["triangleVertex", "Tri\xE2ngulo 2: aresta lateral e centro da base"], ["triangleFace", "Tri\xE2ngulo 3: metade da face"]]) $2("#studio-" + key)?.closest("label").setAttribute("title", title);
    const closeAppearance = () => false;
    if ($2(".dimension-controls") && !$2(".dimension-controls").querySelector("label,select,input")) $2(".dimension-controls").remove();
    $2("#studio-spherePart")?.closest("label").classList.add("portable-field");
    for (const id of ["studio-transparency", "studio-secondTransparency"]) $2("#" + id)?.closest("label").classList.add("transparency-control");
    const motionControls = $2(".motion-controls");
    if (motionControls && $2(".dimension-controls")) $2(".dimension-controls").before(motionControls);
    const on = (id, event, fn) => {
      const el = $2("#" + id);
      if (el) el.addEventListener(event, fn);
    };
    on("studio-solidColor", "input", (e) => {
      s.solidColor = e.target.value;
      draw();
    });
    let preserveExpanded = false;
    const remount = () => {
      const target = $2(".stage-column");
      if (target.classList.contains("expanded-visual")) {
        preserveExpanded = true;
        expandedTransfer = { element: target, layout, focusId: document.activeElement?.id };
      }
      state2.geometry.studio = s;
      render2();
    };
    const resetConstruction = () => {
      s.points = [];
      s.segments = [];
      s.planes = [];
      s.angles = [];
      s.labels = {};
      s.selected = [];
      s.face = "";
    };
    document.querySelectorAll("[data-build-tool]").forEach((el) => el.onclick = () => {
      s.construction = el.dataset.buildTool;
      s.coordinateMode = false;
      s.selected = [];
      remount();
    });
    const openCoordinates = () => {
      const row = $2("#coordinate-point-row");
      row.open = true;
      $2(".build-construction .build-action-row").hidden = true;
      $2(".build-construction").append(row);
      row.classList.add("coordinate-active");
      document.querySelectorAll("[data-build-tool]").forEach((el) => el.setAttribute("aria-pressed", "false"));
      $2("#open-coordinate-point").setAttribute("aria-pressed", "true");
      $2("#point-x").focus();
    };
    on("open-coordinate-point", "click", () => {
      s.coordinateMode = true;
      s.selected = [];
      openCoordinates();
    });
    if (s.mode === "build" && s.coordinateMode) openCoordinates();
    document.querySelectorAll("[data-mode]").forEach((el) => el.onclick = () => {
      s.mode = el.dataset.mode;
      if (s.mode === "build") {
        s.showLabels = true;
      }
      s.selected = [];
      remount();
    });
    for (const id of ["nested-inner", "nested-outer"]) on(id, "change", (e) => {
      const current2 = NESTED_PAIRS[s.nested] || { inner: "cylinder", outer: "sphere" }, inner = id === "nested-inner" ? e.target.value : current2.inner;
      let outer = id === "nested-outer" ? e.target.value : current2.outer;
      if (inner === outer) outer = Object.keys(NESTED_SOLIDS).find((k) => k !== inner);
      s.nested = inner + outer[0].toUpperCase() + outer.slice(1);
      s.face = "";
      remount();
    });
    for (const key of ["tool", "shape", "n", "secondN", "frustum", "second", "nested", "cavalieri", "construction", "highlight", "palette", "revolutionAxis", "spherePart"]) on("studio-" + key, key === "frustum" ? "change" : "change", (e) => {
      if (["shape", "tool", "motion"].includes(key)) s.revolutionSpan = 0;
      const previous = { ...s }, lateral2 = !nestedTool && slantData(key === "secondN" ? comparison(s) : s);
      if (key === "tool" && s.mode === "explore") s.fill = true;
      s[key] = key === "frustum" ? e.target.checked : ["n", "secondN"].includes(key) ? +e.target.value : e.target.value;
      if (lateral2 && ["n", "secondN", "frustum"].includes(key)) {
        try {
          const state3 = key === "secondN" ? comparison(s) : s, result = solveDimensions(state3, state3.dimensionDrivers, { g: lateral2.g });
          if (key === "secondN") Object.assign(s, { secondA: result.a, secondH: result.h });
          else Object.assign(s, { a: result.a, h: result.h });
        } catch (error) {
          Object.assign(s, previous);
          e.target[key === "frustum" ? "checked" : "value"] = previous[key];
          toast2(error.message);
          return;
        }
      }
      if (["shape", "n", "frustum"].includes(key)) {
        resetConstruction();
        state2.geometry.type = s.shape === "regularPrism" ? "prisma" : s.shape === "regularPyramid" ? "piramide" : Object.hasOwn(PLATONIC_NAMES, s.shape) ? "cubo" : s.shape;
      }
      if (key === "tool" && s.tool === "nested") s.nested = "cylinderSphere";
      if (key === "nested" && NESTED_HOSTS[s.nested] === "pyramid" && NESTED_HOSTS[previous.nested] !== "pyramid") s.n = 4;
      if (key === "tool" && s.tool !== "platonic" && ["tetraedro", "octaedro", "dodecaedro", "icosaedro"].includes(s.shape)) {
        s.shape = "cubo";
        resetConstruction();
      }
      if (key === "tool" && s.tool === "legacy") {
        state2.geometry.type = ["regularPrism", "regularPyramid"].includes(s.shape) ? s.shape === "regularPrism" ? "prisma" : "piramide" : s.shape;
        Object.assign(state2.geometry, { a: s.a, b: s.b, h: s.h, top: s.top, frustum: s.frustum });
      }
      if (s.shape === "esfera" && s.link === "baseHeight") s.link = "volume";
      remount();
    });
    document.querySelectorAll("[data-solid]").forEach((el) => el.onclick = () => {
      window.getSelection()?.removeAllRanges();
      const shape = el.dataset.solid;
      if (el.dataset.solidTarget === "secondary") {
        if (s.second !== shape) {
          s.secondDimensionDrivers = ["a", "h"];
          if (shape === "regularPyramid") s.secondN = 4;
        }
        s.second = shape;
      } else {
        if (s.shape !== shape) {
          s.dimensionDrivers = ["a", "h"];
          if (shape === "regularPyramid") s.n = 4;
        }
        s.shape = shape;
        s.revolutionSpan = 0;
        resetConstruction();
      }
      if ((s.shape === "esfera" || s.second === "esfera") && ["base", "baseHeight"].includes(s.link)) s.link = "volume";
      remount();
    });
    const dimensionKeys = ["a", "h", "b", "top", "capHeight", "g", "secondG", "secondA", "secondH", "secondB", "tilt", "azimuth", "offset", "revolutionAngle", "wedgeAngle"];
    const geometricKeys = ["a", "h", "b", "top", "capHeight", "g"];
    const slantState = (key) => key.startsWith("second") ? comparison(s) : s;
    const radicalKey = (key) => ({ a: "radicalA", h: "radicalH", g: "radicalG", secondA: "secondRadicalA", secondH: "secondRadicalH", secondG: "secondRadicalG" })[key];
    const factor = (key) => Math.sqrt(s[radicalKey(key)] || 1);
    const actualDimensionValue = (key) => ["g", "secondG"].includes(key) ? slantData(slantState(key)).g : s[key];
    const dimensionValue = (key) => actualDimensionValue(key) / factor(key);
    const dimensionText = (value) => new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 1, useGrouping: false }).format(value);
    const coupledKey = (key) => key.startsWith("second") ? { secondA: "a", secondH: "h", secondG: "g" }[key] : ["a", "h", "g"].includes(key) ? key : null;
    const coupledState = (key) => !nestedTool && slantData(slantState(key)) && coupledKey(key);
    const assignSolved = (key, result) => {
      if (key.startsWith("second")) Object.assign(s, { secondA: result.a, secondH: result.h, secondDimensionDrivers: result.drivers });
      else Object.assign(s, { a: result.a, h: result.h, dimensionDrivers: result.drivers });
    };
    const syncDimensions = () => {
      for (const key of dimensionKeys) {
        const el = $2("#studio-" + key), num2 = $2("#studio-" + key + "-number");
        if (!el) continue;
        const value = dimensionValue(key), baseKey = coupledState(key), state3 = slantState(key);
        if (radicalKey(key) && !baseKey) {
          el.min = 0.5 / factor(key);
          el.max = 20 / factor(key);
        }
        if (baseKey) {
          const [min, max] = dimensionBounds(state3, baseKey, state3.dimensionDrivers);
          el.min = min / factor(key);
          el.max = max / factor(key);
        }
        el.value = value;
        $2("#studio-" + key + "-out").textContent = dimensionText(value);
        if (num2) {
          num2.value = dimensionText(value);
          num2.dataset.edited = "false";
          if (document.activeElement === num2) num2.setSelectionRange(num2.value.length, num2.value.length);
          const calculated = baseKey && !dimensionPair(state3.dimensionDrivers).includes(baseKey);
          num2.classList.toggle("calculated-dimension", !!calculated);
          num2.title = calculated ? "Calculado a partir das duas \xFAltimas medidas editadas. Edite para escolher outra combina\xE7\xE3o." : "Editar medida";
          num2.setAttribute("aria-description", num2.title);
        }
      }
      const top = $2("#studio-top");
      if (top) top.max = s.a;
    };
    function setDimension(key, value) {
      if (key === "revolutionAngle") stopMotion();
      if (["revolutionAngle", "wedgeAngle"].includes(key)) value = Math.round(value);
      value *= factor(key);
      const el = $2("#studio-" + key), lo = radicalKey(key) ? 0.5 : +el.min * factor(key), hi = radicalKey(key) ? 20 : key === "top" ? s.a : key === "capHeight" ? 2 * s.a : +el.max * factor(key);
      let accepted = true;
      try {
        const baseKey = coupledState(key);
        if (baseKey) {
          const state3 = slantState(key), drivers = dimensionPair(state3.dimensionDrivers, baseKey);
          assignSolved(key, solveDimensions(state3, drivers, { [baseKey]: value }));
        } else {
          if (!Number.isFinite(value) || value < lo || value > hi) throw new RangeError(`Use um valor entre ${dimensionText(lo)} e ${dimensionText(hi)}.`);
          if (key === "top" && !nestedTool && slantData(s)) {
            const g = slantData(s).g, result = solveDimensions({ ...s, top: value }, s.dimensionDrivers, { g });
            s.top = value;
            assignSolved(key, result);
          } else s[key] = value;
        }
        s.top = Math.min(s.top, s.a);
        s.capHeight = Math.min(s.capHeight, 2 * s.a);
        if ($2("#studio-capHeight")) $2("#studio-capHeight").max = 2 * s.a;
      } catch (error) {
        accepted = false;
        toast2(error.message);
      }
      syncDimensions();
      draw();
      return accepted;
    }
    for (const key of dimensionKeys) {
      const el = $2("#studio-" + key);
      if (!el) continue;
      const label = el.closest("label"), text = label.querySelector("span").childNodes[0].textContent;
      label.classList.add("dimension-field");
      label.dataset.dimension = key;
      if (["g", "secondG"].includes(key)) label.classList.add("slant-control");
      label.querySelector("output").hidden = true;
      label.querySelector("span").insertAdjacentHTML("beforeend", `<input id="studio-${key}-number" class="dimension-number" type="text" inputmode="decimal" aria-label="${esc(text)}: valor" value="${dimensionText(dimensionValue(key))}">`);
      const num2 = $2("#studio-" + key + "-number");
      if (radicalKey(key)) {
        const caption = document.createElement("span");
        caption.className = "dimension-caption";
        caption.textContent = text;
        const first = label.querySelector("span").childNodes[0];
        first.replaceWith(caption);
        el.min = +el.min / factor(key);
        el.max = +el.max / factor(key);
        num2.insertAdjacentHTML("afterend", `<span class="radical-options">${[2, 3].map((n) => `<button type="button" role="checkbox" aria-checked="${s[radicalKey(key)] === n}" aria-label="${esc(text)}: multiplicar por raiz de ${n}" data-radical="${n}"><math aria-hidden="true"><msqrt><mn>${n}</mn></msqrt></math></button>`).join("")}</span>`);
        label.querySelectorAll("[data-radical]").forEach((btn) => btn.onclick = (e) => {
          e.preventDefault();
          const prop = radicalKey(key), before = s[prop], coefficient = dimensionValue(key), n = +btn.dataset.radical;
          s[prop] = before === n ? 1 : n;
          if (!setDimension(key, coefficient)) {
            s[prop] = before;
            syncDimensions();
          }
          label.querySelectorAll("[data-radical]").forEach((b) => b.setAttribute("aria-checked", String(s[prop] === +b.dataset.radical)));
        });
      }
      const caretAtEnd = () => num2.setSelectionRange(num2.value.length, num2.value.length);
      num2.addEventListener("focus", caretAtEnd);
      num2.addEventListener("click", caretAtEnd);
      num2.dataset.edited = "false";
      num2.addEventListener("input", () => num2.dataset.edited = "true");
      const commit = () => {
        if (num2.dataset.edited !== "true") return;
        const raw = num2.value.trim().replace(",", ".");
        setDimension(key, raw === "" ? NaN : Number(raw));
      };
      if (key === "revolutionAngle") num2.addEventListener("input", stopMotion);
      num2.addEventListener("change", commit);
      num2.addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
          e.preventDefault();
          commit();
        }
        if (["ArrowUp", "ArrowDown"].includes(e.key)) {
          e.preventDefault();
          setDimension(key, Math.max(+el.min, Math.min(+el.max, +(dimensionValue(key) + (e.key === "ArrowUp" ? 1 : -1) * (+el.step || 0.1)).toFixed(6))));
        }
      });
      label.addEventListener("focusin", () => {
        activeDimension = geometricKeys.includes(key) ? key : "";
        draw();
      });
      label.addEventListener("focusout", (e) => {
        if (!label.contains(e.relatedTarget)) {
          activeDimension = "";
          draw();
        }
      });
      label.addEventListener("pointerenter", () => {
        activeDimension = geometricKeys.includes(key) ? key : "";
        draw();
      });
      label.addEventListener("pointerleave", () => {
        if (!label.contains(document.activeElement)) {
          activeDimension = "";
          draw();
        }
      });
      el.addEventListener("input", (e) => setDimension(key, +e.target.value));
    }
    syncDimensions();
    for (const key of ["transparency", "secondTransparency", "netOpening", "k", "nestedRatio", "level", "shear"]) on("studio-" + key, "input", (e) => {
      s[key] = ["wedgeAngle", "revolutionAngle"].includes(key) ? Math.round(+e.target.value) : +e.target.value;
      $2("#studio-" + key + "-out").textContent = fmt2(s[key], 1) + (["tilt", "azimuth", "revolutionAngle", "wedgeAngle"].includes(key) ? "\xB0" : ["netOpening", "transparency", "secondTransparency"].includes(key) ? "%" : "");
      draw();
    });
    document.querySelectorAll("[data-camera]").forEach((el) => el.onclick = () => {
      window.getSelection()?.removeAllRanges();
      const [rx, ry] = el.dataset.camera === "xy" ? [Math.PI / 2, Math.PI / 2] : el.dataset.camera === "xz" ? [0, Math.PI / 2] : el.dataset.camera === "yz" ? [0, 0] : [0.38, 0.56];
      if (comparing && el.dataset.viewTarget === "secondary") Object.assign(s, { secondRx: rx, secondRy: ry });
      else Object.assign(s, { rx, ry });
      draw();
    });
    on("panel-layout", "change", (e) => {
      layout = e.target.value;
      draw();
    });
    on("studio-axisOrigin", "change", (e) => {
      s.axisOrigin = e.target.value;
      draw();
    });
    for (const [id, key, lo, hi] of [["axis-extent", "axisExtent", 1, 30], ["axis-step", "axisStep", 0.5, 10]]) on(id, "input", (e) => {
      const value = +e.target.value;
      if (e.target.value !== "" && Number.isFinite(value) && value >= lo && value <= hi) {
        s[key] = value;
        draw();
      }
    });
    for (const key of ["showAxes", "showGrid"]) on("studio-" + key, "change", (e) => {
      s[key] = e.target.checked;
      draw();
    });
    for (const axis of ["X", "Y", "Z"]) on("axis-" + axis, "input", (e) => {
      s["axis" + axis] = e.target.value.trim().slice(0, 12) || axis.toLowerCase();
      draw();
    });
    for (const [id, key, lo, hi] of [["axis-extent", "axisExtent", 1, 30], ["axis-step", "axisStep", 0.5, 10]]) on(id, "change", (e) => {
      const value = +e.target.value;
      if (!Number.isFinite(value) || value < lo || value > hi) {
        e.target.value = s[key];
        toast2(`Use um valor entre ${lo} e ${hi}.`);
        return;
      }
      s[key] = value;
      draw();
    });
    on("studio-platonicNet", "change", (e) => {
      s.platonicNet = e.target.checked;
      remount();
    });
    on("studio-platonicOpening", "input", (e) => {
      stopPlatonicAnimation();
      s.platonicOpening = +e.target.value;
      $2("#studio-platonicOpening-out").textContent = s.platonicOpening + "%";
      draw();
    });
    on("studio-truncation", "input", (e) => {
      s.truncation = +e.target.value;
      $2("#studio-truncation-out").textContent = s.truncation + "%";
      draw();
      const m = model(s), counts = $2(".platonic-info");
      counts.querySelectorAll("dd").forEach((el, i) => el.textContent = [m.faces.length, m.vertices.length, m.edges.length][i]);
      counts.querySelector(".platonic-euler span").textContent = m.vertices.length + " + " + m.faces.length + " = " + m.edges.length + " + 2";
    });
    on("studio-truncate", "change", (e) => {
      s.truncate = e.target.checked;
      resetConstruction();
      remount();
    });
    for (const key of ["triangleApothem", "triangleVertex", "triangleFace", "showVertexCoordinates", "showVertices", "showLabels", "showMeasures", "exact", "hideAnswers", "fill", "hiddenEdges", "measureA", "measureH", "measureB", "measureG"]) on("studio-" + key, "change", (e) => {
      s[key] = e.target.checked;
      draw();
    });
    for (const [id, key, lo, hi] of [["figure-width", "widthCm", 3, 30], ["figure-height", "heightCm", 3, 25]]) on(id, "change", (e) => {
      if (!e.target.checkValidity() || !Number.isFinite(+e.target.value) || +e.target.value < lo || +e.target.value > hi) {
        e.target.value = s[key];
        toast2(`Use um valor entre ${lo} e ${hi} cm.`);
        return;
      }
      s[key] = +e.target.value;
      draw();
    });
    on("fullscreen-reset", "click", () => {
      s = sanitizeStudio(defaults());
      remount();
    });
    on("restore-view", "click", () => {
      Object.assign(s, { rx: 0.38, ry: 0.56, zoom: 1, secondRx: 0.38, secondRy: 0.56, secondZoom: 1 });
      motionSpan = revolutionSpan(s);
      s.revolutionSpan = motionSpan;
      draw();
    });
    for (const [id, d] of [["studio-zoom-out", -0.15], ["studio-zoom-in", 0.15]]) on(id, "click", () => {
      s.zoom = Math.min(2.5, Math.max(0.4, s.zoom + d));
      if (comparing) s.secondZoom = Math.min(2.5, Math.max(0.4, s.secondZoom + d));
      draw();
    });
    on("label-point", "change", (e) => {
      s.vertexIndex = +e.target.value;
      remount();
    });
    const labelEdit = () => {
      var _a, _b;
      return (_a = s.labels)[_b = Math.min(s.vertexIndex, cp.length - 1)] || (_a[_b] = { name: pointName(s, Math.min(s.vertexIndex, cp.length - 1)), dx: 10, dy: -12 });
    };
    on("label-name", "input", (e) => {
      labelEdit().name = e.target.value;
      draw();
    });
    for (const axis of ["dx", "dy"]) on("label-" + axis, "input", (e) => {
      labelEdit()[axis] = +e.target.value;
      $2("#label-" + axis + "-out").textContent = e.target.value;
      draw();
    });
    const currentSegment = () => s.segments[Math.min(s.segmentIndex, s.segments.length - 1)];
    on("segment-select", "change", (e) => {
      s.segmentIndex = +e.target.value;
      remount();
    });
    for (const key of ["name", "value", "ends", "dx", "dy"]) on("segment-" + key, ["ends"].includes(key) ? "change" : "input", (e) => {
      currentSegment()[key] = ["dx", "dy"].includes(key) ? +e.target.value : e.target.value;
      if ($2("#segment-" + key + "-out")) $2("#segment-" + key + "-out").textContent = e.target.value;
      draw();
    });
    for (const [id, i] of [["segment-start", 0], ["segment-end", 1]]) on(id, "change", (e) => {
      const seg = currentSegment(), idx = +e.target.value;
      if (idx === seg.ids[1 - i]) {
        e.target.value = seg.ids[i];
        toast2("Escolha duas extremidades distintas.");
        return;
      }
      seg.ids[i] = idx;
      draw();
    });
    document.querySelectorAll("[data-delete-kind]").forEach((el) => el.onclick = () => {
      const kind = el.dataset.deleteKind, index = +el.dataset.deleteIndex;
      if (kind === "points") removeCreatedPoint(s, index);
      else if (["segments", "planes", "angles"].includes(kind) && s[kind][index]) {
        s[kind].splice(index, 1);
        s.segmentIndex = 0;
        s.selected = [];
      }
      remount();
    });
    on("remove-segment", "click", () => {
      s.segments.splice(Math.min(s.segmentIndex, s.segments.length - 1), 1);
      s.segmentIndex = 0;
      remount();
    });
    document.querySelectorAll("[data-remove-plane]").forEach((el) => el.onclick = () => {
      s.planes.splice(+el.dataset.removePlane, 1);
      remount();
    });
    document.querySelectorAll("[data-remove-angle]").forEach((el) => el.onclick = () => {
      s.angles.splice(+el.dataset.removeAngle, 1);
      remount();
    });
    function create(ids) {
      try {
        const count = s.construction === "segment" ? 2 : 3;
        if (ids.length !== count || new Set(ids).size !== count) throw Error(`Selecione ${count} pontos distintos.`);
        const ps = ids.map((i) => constructionPoints(s)[i]);
        if (ps.some((p) => !p)) throw Error("Escolha pontos da figura atual.");
        if (s.construction === "plane") planeThrough(ps);
        if (s.construction === "angle") angleAt(...ps);
        if (s.construction === "segment" && norm(sub3(ps[0], ps[1])) < 1e-7) throw Error("Os pontos escolhidos ocupam a mesma posi\xE7\xE3o.");
        const key = { segment: "segments", plane: "planes", angle: "angles" }[s.construction];
        if (s[key].length >= 24) throw Error("Limite de 24 constru\xE7\xF5es deste tipo. Remova uma antes de continuar.");
        s[key].push({ ids, name: s.construction === "angle" ? "\u03B1" : "d" + (s.segments.length || ""), value: "", dx: 10, dy: -12, ends: "dot" });
        s.selected = [];
        remount();
      } catch (e) {
        toast2(e.message);
      }
    }
    on("create-construction", "click", () => create(s.selected.length ? s.selected : [$2("#point-a").value, $2("#point-b").value, ...s.construction === "segment" ? [] : [$2("#point-c").value]].map(Number)));
    on("clear-selection", "click", () => {
      s.selected = [];
      draw();
    });
    on("add-point", "click", () => {
      const p = ["x", "y", "z"].map((k) => +$2("#point-" + k).value);
      if (p.some((x) => !Number.isFinite(x) || Math.abs(x) > 100)) {
        toast2("Use coordenadas entre \u2212100 e 100.");
        return;
      }
      if (s.points.length >= 24) {
        toast2("Limite de 24 pontos adicionados.");
        return;
      }
      const origin = referenceOrigin(s);
      s.points.push({ p: [p[1], p[2], p[0]].map((v2, i) => v2 + origin[i]), name: $2("#point-name").value.slice(0, 30) || "P" });
      s.coordinateMode = true;
      remount();
      $2("#point-x")?.focus();
    });
    const cleanups = [];
    for (const id of ["studio-solid", "studio-secondary"]) {
      const svg2 = $2("#" + id), secondary = comparing && id === "studio-secondary", rxKey = secondary ? "secondRx" : "rx", ryKey = secondary ? "secondRy" : "ry", zoomKey = secondary ? "secondZoom" : "zoom";
      let drag = null;
      svg2.onpointerdown = (e) => {
        const triangle = e.target.closest("[data-triangle-label]"), target = e.target.closest("[data-label]");
        drag = { x: e.clientX, y: e.clientY, startX: e.clientX, startY: e.clientY, triangle: triangle?.dataset.triangleLabel, triangleDx: +triangle?.dataset.triangleDx || 0, triangleDy: +triangle?.dataset.triangleDy || 0, label: target ? +target.dataset.label : null, moved: false };
        svg2.setPointerCapture(e.pointerId);
      };
      svg2.onpointermove = (e) => {
        var _a, _b, _c, _d;
        if (!drag) return;
        const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
        drag.moved || (drag.moved = Math.hypot(e.clientX - drag.startX, e.clientY - drag.startY) > 4);
        if (drag.triangle) {
          s.triangleLabels || (s.triangleLabels = {});
          const l = (_a = s.triangleLabels)[_b = drag.triangle] || (_a[_b] = { dx: drag.triangleDx, dy: drag.triangleDy }), factor2 = 600 / svg2.getBoundingClientRect().width;
          l.dx += dx * factor2;
          l.dy += dy * factor2;
        } else if (drag.label !== null) {
          const l = (_c = s.labels)[_d = drag.label] || (_c[_d] = { name: pointName(s, drag.label), dx: 10, dy: -12 }), factor2 = 600 / svg2.getBoundingClientRect().width;
          l.dx = Math.max(-180, Math.min(180, l.dx + dx * factor2));
          l.dy = Math.max(-180, Math.min(180, l.dy + dy * factor2));
        } else if (!(id === "studio-secondary" && s.tool === "pair")) {
          s[ryKey] += dx * 9e-3;
          s[rxKey] = Math.max(-Math.PI, Math.min(Math.PI, s[rxKey] + dy * 9e-3));
        }
        drag.x = e.clientX;
        drag.y = e.clientY;
        draw();
      };
      svg2.onpointerup = (e) => {
        const moved = drag?.moved;
        drag = null;
        if (moved) return;
        const hit = document.elementFromPoint(e.clientX, e.clientY), p = hit?.closest("[data-point]"), f = hit?.closest("[data-face]");
        if (p && s.mode === "build" && !s.coordinateMode) {
          const i = +p.dataset.point;
          s.selected = s.selected.includes(i) ? s.selected.filter((x) => x !== i) : [...s.selected, i];
          const n = s.construction === "segment" ? 2 : 3;
          if (s.selected.length === n) create(s.selected);
          else draw();
        } else if (f && s.mode === "explore" && ["pair", "platonic"].includes(s.tool)) {
          s.face = s.face === f.dataset.face ? "" : f.dataset.face;
          draw();
        }
      };
      svg2.onpointercancel = svg2.onlostpointercapture = () => drag = null;
      svg2.onkeydown = (e) => {
        if (!["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.key)) return;
        e.preventDefault();
        s[rxKey] += e.key === "ArrowUp" ? -0.12 : e.key === "ArrowDown" ? 0.12 : 0;
        s[ryKey] += e.key === "ArrowLeft" ? -0.12 : e.key === "ArrowRight" ? 0.12 : 0;
        draw();
      };
      const wheel = (e) => {
        e.preventDefault();
        s[zoomKey] = Math.min(2.5, Math.max(0.4, s[zoomKey] * Math.exp(-Math.max(-300, Math.min(300, e.deltaY)) * 2e-3)));
        draw();
      };
      svg2.addEventListener("wheel", wheel, { passive: false });
      cleanups.push(() => svg2.removeEventListener("wheel", wheel));
    }
    on("export-png", "click", () => exportFigure("png"));
    on("export-svg", "click", () => exportFigure("svg"));
    async function exportFigure(type) {
      try {
        const copy = $2("#studio-solid").cloneNode(true);
        copy.querySelectorAll(".dimension-highlight").forEach((el) => el.remove());
        copy.setAttribute("xmlns", "http://www.w3.org/2000/svg");
        copy.setAttribute("width", s.widthCm + "cm");
        copy.setAttribute("height", s.heightCm + "cm");
        copy.removeAttribute("tabindex");
        copy.removeAttribute("id");
        const text = new XMLSerializer().serializeToString(copy);
        if (type === "svg") {
          download(text, "figura-geometria.svg", "image/svg+xml");
          return;
        }
        const url = URL.createObjectURL(new Blob([text], { type: "image/svg+xml" }));
        try {
          const image = new Image();
          await new Promise((resolve, reject) => {
            image.onload = resolve;
            image.onerror = () => reject(Error("Falha ao renderizar a figura. Tente o SVG."));
            image.src = url;
          });
          const canvas = document.createElement("canvas");
          canvas.width = cmToPixels(s.widthCm, 300);
          canvas.height = cmToPixels(s.heightCm, 300);
          const ctx2 = canvas.getContext("2d");
          ctx2.drawImage(image, 0, 0, canvas.width, canvas.height);
          const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/png"));
          if (!blob) throw Error("N\xE3o foi poss\xEDvel gerar o PNG.");
          download(pngWithDpi(await blob.arrayBuffer()), "figura-geometria.png", "image/png");
          toast2(`Figura exportada: ${s.widthCm} \xD7 ${s.heightCm} cm, 300 dpi.`);
        } finally {
          URL.revokeObjectURL(url);
        }
      } catch (e) {
        toast2(e.message);
      }
    }
    function persistScenes() {
      try {
        localStorage.setItem("explore-geometry-scenes", JSON.stringify({ format: "explore-geometria", version: 1, scenes }));
        $2("#scene-status").textContent = "Sequ\xEAncia salva neste navegador. Exporte o arquivo para transport\xE1-la.";
      } catch {
        $2("#scene-status").textContent = "O navegador n\xE3o permitiu salvar. Exporte o arquivo para guardar a sequ\xEAncia.";
      }
      drawScenes();
    }
    function drawScenes() {
      $2("#scene-count").textContent = `(${scenes.length}/40)`;
      $2("#scene-list").innerHTML = scenes.length ? scenes.map((scene, i) => `<li><button data-load-scene="${i}" aria-pressed="${sceneCursor === i}"><span>${esc(scene.phase)}</span>${esc(scene.title)}</button><button data-move-scene="${i}" ${i === 0 ? "disabled" : ""} aria-label="Mover ${esc(scene.title)} para antes">Subir</button><button data-delete-scene="${i}" aria-label="Remover cena ${esc(scene.title)}">Remover</button></li>`).join("") : '<li class="small">Guarde uma hip\xF3tese, altere a figura e acrescente o experimento.</li>';
      $2("#scene-prev").disabled = !scenes.length || sceneCursor <= 0;
      $2("#scene-next").disabled = !scenes.length || sceneCursor >= scenes.length - 1;
      $2("#export-scenes").disabled = !scenes.length;
      document.querySelectorAll("[data-load-scene]").forEach((el) => el.onclick = () => loadScene(+el.dataset.loadScene));
      document.querySelectorAll("[data-move-scene]").forEach((el) => el.onclick = () => {
        const i = +el.dataset.moveScene;
        sceneCursor = reorderScenes(scenes, i, i - 1, sceneCursor);
        state2.geometry.studioSceneIndex = sceneCursor;
        persistScenes();
      });
      document.querySelectorAll("[data-delete-scene]").forEach((el) => el.onclick = () => {
        scenes.splice(+el.dataset.deleteScene, 1);
        sceneCursor = -1;
        delete state2.geometry.studioSceneIndex;
        persistScenes();
      });
    }
    function loadScene(i) {
      if (!scenes[i]) return;
      const next = sanitizeStudio(scenes[i].state);
      next.sceneTitle = scenes[i].title;
      next.scenePhase = scenes[i].phase;
      if (next.tool === "legacy" && next.legacy) Object.assign(state2.geometry, next.legacy);
      state2.geometry.studio = next;
      state2.geometry.studioSceneIndex = i;
      render2();
    }
    if (Number.isInteger(state2.geometry.studioSceneIndex)) sceneCursor = state2.geometry.studioSceneIndex;
    on("scene-title", "input", (e) => s.sceneTitle = e.target.value);
    on("scene-phase", "change", (e) => s.scenePhase = e.target.value);
    on("save-scene", "click", () => {
      if (!s.sceneTitle.trim()) {
        toast2("D\xEA um t\xEDtulo \xE0 cena.");
        return;
      }
      if (scenes.length >= 40) {
        toast2("Limite de 40 cenas. Exporte ou remova uma cena.");
        return;
      }
      scenes.push({ title: s.sceneTitle, phase: s.scenePhase, state: sanitizeStudio(s) });
      sceneCursor = scenes.length - 1;
      state2.geometry.studioSceneIndex = sceneCursor;
      persistScenes();
      toast2("Cena guardada na sequ\xEAncia.");
    });
    on("scene-prev", "click", () => loadScene(sceneCursor - 1));
    on("scene-next", "click", () => loadScene(sceneCursor + 1));
    on("export-scenes", "click", () => download(JSON.stringify({ format: "explore-geometria", version: 1, scenes }, null, 2), "aula-geometria.json", "application/json"));
    on("import-scenes", "click", () => $2("#scene-file").click());
    on("scene-file", "change", async (e) => {
      try {
        const file = e.target.files[0];
        if (!file) return;
        if (file.size > 2e6) throw Error("O arquivo excede 2 MB. Abra uma sequ\xEAncia menor.");
        const imported = readLesson(JSON.parse(await file.text()));
        if (imported.length + scenes.length > 40) throw Error("A importa\xE7\xE3o ultrapassa 40 cenas. Remova cenas ou abra uma sequ\xEAncia menor.");
        scenes.push(...imported);
        persistScenes();
        toast2(`${imported.length} cenas acrescentadas \xE0 sequ\xEAncia.`);
      } catch (error) {
        toast2(error instanceof SyntaxError ? "O arquivo n\xE3o cont\xE9m JSON v\xE1lido." : error.message);
      } finally {
        e.target.value = "";
      }
    });
    const removeExpanded = bindExpandedView($2(".stage-column"), $2("#expand-stage"), { initialExpanded: !!transfer, preserveOnCleanup: () => preserveExpanded, onEscape: closeAppearance });
    let animation = 0, lastFrame = 0, playing = false, revolutionProgress = s.revolutionAngle;
    function syncRevolutionAngle() {
      const value = s.revolutionAngle;
      $2("#studio-revolutionAngle").value = value;
      $2("#studio-revolutionAngle-out").textContent = value + "\xB0";
      if ($2("#studio-revolutionAngle-number")) $2("#studio-revolutionAngle-number").value = value;
    }
    function stopMotion() {
      playing = false;
      cancelAnimationFrame(animation);
      const el = $2("#motion-play");
      if (el) {
        el.textContent = "Animar";
        el.setAttribute("aria-pressed", "false");
      }
    }
    function frame(time) {
      if (!playing) return;
      if (!lastFrame) lastFrame = time;
      const elapsed = time - lastFrame;
      if (elapsed >= 50) {
        lastFrame = time;
        if (s.motion === "revolve") {
          revolutionProgress = Math.min(360, revolutionProgress + elapsed * 0.06 * (matchMedia("(min-width:601px) and (pointer:fine)").matches ? s.revolutionSpeed : 1));
          s.revolutionAngle = Math.round(revolutionProgress);
          syncRevolutionAngle();
        } else s.ry += elapsed * 5e-4;
        draw();
        if (s.motion === "revolve" && s.revolutionAngle === 360) {
          stopMotion();
          return;
        }
      }
      animation = requestAnimationFrame(frame);
    }
    on("motion-play", "click", () => {
      if (playing) {
        stopMotion();
        return;
      }
      if (s.motion === "revolve" && s.revolutionAngle >= 360) {
        s.revolutionAngle = 0;
        syncRevolutionAngle();
      }
      revolutionProgress = s.revolutionAngle;
      playing = true;
      lastFrame = 0;
      $2("#motion-play").textContent = "Pausar";
      $2("#motion-play").setAttribute("aria-pressed", "true");
      animation = requestAnimationFrame(frame);
    });
    on("revolution-speed", "change", (e) => {
      s.revolutionSpeed = +e.target.value;
    });
    on("studio-revolutionAngle", "input", stopMotion);
    for (const [id, value] of [["motion-zero", 0], ["motion-full", 360]]) on(id, "click", () => {
      stopMotion();
      s.revolutionAngle = value;
      syncRevolutionAngle();
      draw();
    });
    cleanups.push(stopMotion);
    let platonicAnimation = 0, platonicPlaying = false, platonicTime = null, platonicDirection = s.platonicOpening >= 100 ? -1 : 1, platonicValue = s.platonicOpening;
    function stopPlatonicAnimation() {
      platonicPlaying = false;
      cancelAnimationFrame(platonicAnimation);
      platonicTime = null;
      const button2 = $2("#platonic-play");
      if (button2) {
        button2.textContent = "Animar";
        button2.setAttribute("aria-pressed", "false");
      }
    }
    function animatePlatonic(time) {
      if (!platonicPlaying) return;
      if (platonicTime === null) platonicTime = time;
      const elapsed = time - platonicTime;
      if (elapsed >= 50) {
        platonicTime = time;
        const next = advancePlatonicOpening(platonicValue, platonicDirection, elapsed * s.platonicSpeed);
        platonicValue = next.value;
        platonicDirection = next.direction;
        s.platonicOpening = Math.round(platonicValue);
        $2("#studio-platonicOpening").value = s.platonicOpening;
        $2("#studio-platonicOpening-out").textContent = s.platonicOpening + "%";
        draw();
      }
      platonicAnimation = requestAnimationFrame(animatePlatonic);
    }
    on("platonic-speed", "change", (e) => {
      s.platonicSpeed = +e.target.value;
    });
    on("platonic-play", "click", () => {
      if (platonicPlaying) {
        stopPlatonicAnimation();
        return;
      }
      platonicValue = s.platonicOpening;
      if (platonicValue >= 100) platonicDirection = -1;
      else if (platonicValue <= 0) platonicDirection = 1;
      platonicPlaying = true;
      platonicTime = null;
      $2("#platonic-play").textContent = "Pausar";
      $2("#platonic-play").setAttribute("aria-pressed", "true");
      platonicAnimation = requestAnimationFrame(animatePlatonic);
    });
    cleanups.push(stopPlatonicAnimation);
    const fullContainer = $2("#fullscreen-control-content");
    const portable = [...document.querySelectorAll(".dimension-controls,.opening-controls,.motion-controls,.visual-controls,.portable-field,.task-adjustments,.comparison-link-controls")];
    for (const el of portable) {
      if (comparing && el.classList.contains("comparison-link-controls")) $2(".viewport-controls").prepend(el);
      else if (comparing) $2("#compare-primary-controls").append(el);
      else fullContainer.append(el);
    }
    if (nestedTool) {
      fullContainer.classList.add("nested-adjustments");
      for (const id of ["nested-inner", "nested-outer"]) fullContainer.prepend($2("#" + id).closest("label"));
    }
    if (comparing) {
      for (const id of ["#compare-primary-controls", "#compare-secondary-controls"]) {
        $2(id).style.setProperty("--comparison-columns", $2(id).querySelectorAll(".field,.check").length);
        for (const label of $2(id).querySelectorAll(".field>span")) {
          const text = label.childNodes[0];
          if (text?.nodeType === 3) text.textContent = text.textContent.replace("Lado da base", "Lado").replace("Base regular", "Base");
        }
      }
      for (const panel of ["#compare-primary-controls", "#compare-secondary-controls"]) {
        const parent = $2(panel), trans = parent.querySelector(".transparency-control"), slant = parent.querySelector(".slant-control");
        if (trans && !slant) {
          const height2 = parent.querySelector('[data-dimension="h"],[data-dimension="secondH"]');
          if (height2) height2.after(trans);
        }
      }
      $2("#experience-control").after($2("#panel-layout-label"));
      const rows = Math.ceil(Math.max(...["#compare-primary-controls", "#compare-secondary-controls"].map((id) => $2(id).querySelectorAll(".field,.check").length)) / 3);
      $2("#studio-canvases").style.setProperty("--comparison-rows", rows);
    }
    if (comparing && matchMedia("(min-width:901px) and (pointer:fine)").matches) {
      for (const id of ["#compare-primary-controls", "#compare-secondary-controls"]) {
        const panel = $2(id), row = document.createElement("div");
        row.className = "comparison-options-row";
        for (const control of panel.querySelectorAll(".field:has(select),.check,.transparency-control")) row.append(control);
        if (row.children.length) panel.append(row);
      }
    }
    if (!comparing) $2("#experience-control").after($2("#panel-layout-label"));
    if (s.tool === "platonic" && $2(".platonic-info")) $2(".viewport-controls").append($2(".platonic-info"));
    if (transfer) {
      layout = transfer.layout || "equal";
      $2("#panel-layout").value = layout;
    }
    function draw() {
      const m = measures(s), round = isRound(s), tool = s.mode === "explore" ? s.tool : "single";
      let title = solidName(s), captionB = "", second = "", first = "", explanation = "", results = "";
      const value = (x, pi2 = false) => s.hideAnswers ? "\u2014" : formatMeasure(x, s, pi2);
      const row = (label, val) => `<div><span>${label}</span><strong>${esc(s.hideAnswers ? "\u2014" : val)}</strong></div>`;
      const spanFor = (a, b) => Math.max(...[a, b].flatMap((x) => model(x).vertices.map((p) => 2 * norm(p))));
      let captionA = solidName(s);
      if (tool === "platonic") {
        first = renderSolid(s);
        if (s.platonicNet) {
          second = renderSolid(s, { net: true, opening: s.platonicOpening, model: platonicUnfold(model(s), s.platonicOpening) });
          captionB = "Planifica\xE7\xE3o \xB7 abertura " + s.platonicOpening + "%";
        }
        captionA = PLATONIC_NAMES[s.shape] + (s.truncate ? " truncado" : "");
      } else if (tool === "revolution") {
        first = s.motion === "revolve" ? renderRevolution(s, false, motionSpan) : renderSolid(s);
        captionA = s.motion === "revolve" ? SHAPES[s.shape] + " \xB7 giro " + fmt2(s.revolutionAngle) + "\xB0" : "Rota\xE7\xE3o \xB7 " + solidName(s);
        if (s.motion === "revolve") {
          second = renderRevolution(s, true, motionSpan);
          captionB = "Figura geradora \xB7 " + (s.shape === "esfera" ? "semic\xEDrculo" : s.shape === "cilindro" ? "ret\xE2ngulo" : s.frustum ? "trap\xE9zio ret\xE2ngulo" : "tri\xE2ngulo ret\xE2ngulo");
        }
      } else if (tool === "pair") {
        first = renderSolid(s);
        if (s.shape !== "esfera") {
          second = renderSolid(s, { net: true, opening: s.netOpening });
          captionB = "Planifica\xE7\xE3o \xB7 abertura " + fmt2(s.netOpening) + "%";
          explanation = "<p>Selecione uma face em qualquer representa\xE7\xE3o. As bases aparecem em verde; as faces laterais t\xEAm cores distintas.</p>";
        } else explanation = "<p>A esfera n\xE3o possui planifica\xE7\xE3o plana exata sem deforma\xE7\xE3o. Explore suas se\xE7\xF5es, escala ou constru\xE7\xE3o por revolu\xE7\xE3o.</p>";
      } else if (tool === "slice") {
        const sec = mobileSection(s);
        first = renderSolid(s, { section: sec });
        second = renderSection(sec, s);
        captionB = sec.area < 1e-8 ? "Plano de apoio / se\xE7\xE3o degenerada" : isRound(s) ? "Se\xE7\xE3o isolada \xB7 malha aproximada" : `Se\xE7\xE3o isolada \xB7 ${sec.points.length} lados`;
        results = row("\xC1rea da se\xE7\xE3o", s.hideAnswers ? "\u2014" : fmt2(sec.area, 3) + " u.a.") + row("Per\xEDmetro", s.hideAnswers ? "\u2014" : fmt2(sec.sides.reduce((a, b) => a + b, 0), 3) + " u.c.");
        explanation = `<p>${isRound(s) ? "Nas superf\xEDcies curvas, a se\xE7\xE3o e suas medidas s\xE3o aproxima\xE7\xF5es da malha." : "O pol\xEDgono \xE9 calculado pela interse\xE7\xE3o do plano com as arestas; os comprimentos est\xE3o indicados na se\xE7\xE3o."} Incline o plano e observe quando muda o n\xFAmero de lados.</p>`;
      } else if (tool === "compare" || tool === "scale") {
        const t = tool === "scale" ? { ...s, a: s.a * s.k, b: s.b * s.k, h: s.h * s.k, top: s.top * s.k, points: s.points.map((p) => ({ ...p, p: scale(p.p, s.k) })) } : comparison(s), n = measures(t), span = spanFor(s, t);
        first = renderSolid(s, { span });
        second = renderSolid(t, { span });
        captionB = tool === "scale" ? `C\xF3pia \xB7 k = ${fmt2(s.k)}` : SHAPES[t.shape];
        results = tool === "scale" ? row("Comprimentos \xB7 k", fmt2(s.k)) + row("\xC1reas \xB7 k\xB2", fmt2(s.k ** 2)) + row("Volumes \xB7 k\xB3", fmt2(s.k ** 3)) : row("Volume A", metricText(s, "volume") + " u.v.") + row("Volume B", metricText(t, "volume") + " u.v.") + row("Raz\xE3o V\u1D66 / V\u2090", s.hideAnswers ? "\u2014" : fmt2(n.volume / m.volume, 3));
        explanation = tool === "scale" ? `<p>V\u2090 = ${esc(metricText(s, "volume"))} e V\u1D66 = ${esc(metricText(t, "volume"))} u.v. Dobrar todos os comprimentos multiplica a \xE1rea por 4 e o volume por 8.</p>` : `<p>A: base ${esc(metricText(s, "base"))} u.a.; altura ${fmt2(m.height)}. B: base ${esc(value(n.base, isRound(t)))} u.a.; altura ${fmt2(n.height)}; raio/lado ${fmt2(t.a)}${t.shape === "prisma" ? "; largura " + fmt2(t.b) : ""}. ${s.link === "baseHeight" ? "Quando base e altura coincidem, o cone ou a pir\xE2mide t\xEAm \u2153 do volume do cilindro ou prisma correspondente." : ""}${t.shape !== s.second ? " O cubo foi convertido em prisma retangular para satisfazer os dois v\xEDnculos." : ""}${t.shape === "esfera" && ["base", "baseHeight"].includes(s.link) ? " A esfera n\xE3o tem base; esse v\xEDnculo n\xE3o se aplica." : ""}</p>`;
      } else if (tool === "nested") {
        let { outer, inner, relation: relationText } = nestedSolids(s);
        if (s.showMeasures && s.nested === "cylinderSphere") {
          const count = constructionPoints(inner).length;
          inner.points = [{ p: [0, 0, 0], name: "O" }, { p: [0, inner.h / 2, 0], name: "M" }, { p: [inner.a, inner.h / 2, 0], name: "P" }];
          inner.segments = [{ ids: [count, count + 1], name: "h/2", dx: -36, dy: -6, ends: "none" }, { ids: [count + 1, count + 2], name: "r", dx: 8, dy: -16, ends: "none" }, { ids: [count, count + 2], name: "R", dx: 36, dy: 12, ends: "none" }];
          inner.angles = [{ ids: [count, count + 1, count + 2], name: "", dx: 0, dy: 20 }];
        }
        if (s.showMeasures && s.nested === "coneCylinder") inner.segments = [{ ids: [1, 2], name: "g", dx: 20, dy: -10, ends: "none" }];
        const scaleSpan = spanFor(outer, inner);
        first = renderSolid({ ...outer, fill: false, showMeasures: s.showMeasures && s.nested !== "cylinderSphere", showLabels: false, points: [], segments: [], planes: [], angles: [] }, { span: scaleSpan, origin: true }) + renderSolid({ ...inner, fill: true, showMeasures: s.showMeasures && s.nested !== "cylinderSphere", showLabels: false, hideAnswers: s.nested === "cylinderSphere" || s.hideAnswers }, { span: scaleSpan, origin: true, ghost: true });
        captionA = NESTED_TYPES[s.nested];
        results = row("Volume interno", value(measures(inner).volume, true) + " u.v.") + row("Volume externo", value(measures(outer).volume, isRound(outer)) + " u.v.");
        explanation = `<p>${relationText}</p>`;
      } else if (tool === "cavalieri") {
        const a = { ...s, shape: s.cavalieri === "cone" ? "cilindro" : "prisma", frustum: false, points: [], segments: [], planes: [], angles: [] }, b = { ...a, shape: s.cavalieri === "cone" ? "cone" : "prisma" }, am = model(a), bm = model(b), H = a.h, d = -H / 2 + s.level * H;
        if (s.cavalieri === "shear") {
          const shear = (p) => [p[0] + s.shear * (p[1] / H + 0.5), p[1], p[2]];
          bm.faces = bm.faces.map((f) => ({ ...f, points: f.points.map(shear) }));
          bm.vertices = bm.vertices.map(shear);
        }
        const sa = section(am.faces, [0, 1, 0], d), sb = section(bm.faces, [0, 1, 0], d), base = measures(a).base, other = s.cavalieri === "cone" ? base * (1 - s.level) ** 2 : base, span = Math.max(...am.vertices.concat(bm.vertices).map((p) => 2 * norm(p)));
        first = renderSolid(a, { model: am, span, section: { ...sa, normal: [0, 1, 0], d, extent: a.a * 1.3 } });
        second = renderSolid(b, { model: bm, span, section: { ...sb, normal: [0, 1, 0], d, extent: b.a * 1.3 } });
        captionA = SHAPES[a.shape];
        captionB = s.cavalieri === "cone" ? "Cone" : "Prisma obl\xEDquo";
        results = row("\xC1rea da se\xE7\xE3o A", value(base, s.cavalieri === "cone") + " u.a.") + row("\xC1rea da se\xE7\xE3o B", value(other, s.cavalieri === "cone") + " u.a.") + row("Altura comum", fmt2(H) + " u.c.");
        explanation = s.cavalieri === "shear" ? `<p>Em toda altura t \u2208 [0, h], A\u2081(t) = A\u2082(t) = ab. As bases est\xE3o entre os mesmos planos paralelos; portanto, pelo princ\xEDpio de Cavalieri, V\u2081 = V\u2082 = ${esc(value(base * H))} u.v. A igualdade vale para todas as alturas, al\xE9m do corte exibido.</p>` : "<p>Acilindro(t) = \u03C0r\xB2 e Acone(t) = \u03C0r\xB2(1 \u2212 t/h)\xB2. As \xE1reas coincidem apenas na base. Assim, a hip\xF3tese de Cavalieri para volumes iguais n\xE3o \xE9 satisfeita; Vcone = Vcilindro / 3.</p>";
      } else first = renderSolid(s);
      if (tool === "decompose") {
        explanation = `<div class="formula-parts" role="group" aria-label="Destacar parcelas da f\xF3rmula"><button data-highlight="base" aria-pressed="${s.highlight === "base"}">A\u1D66${m.topBase ? " + A\u1D66 menor" : ""} = ${esc(metricText(s, "base") + (m.topBase ? " + " + metricText(s, "topBase") : ""))}</button><span>+</span><button data-highlight="lateral" aria-pressed="${s.highlight === "lateral"}">A\u2097 = ${esc(metricText(s, "lateral"))}</button><span>= A\u209C</span><button data-highlight="volume" aria-pressed="${s.highlight === "volume"}">Volume</button></div><p>${s.shape === "esfera" ? "Esfera: A = 4\u03C0r\xB2; V = 4\u03C0r\xB3/3. A esfera n\xE3o tem bases." : isPyramid(s) ? s.frustum ? "Tronco: V = h(A\u1D66 + \u221A(A\u1D66A\u1D66 menor) + A\u1D66 menor)/3. A\u2097 = (P + Pmenor)g/2." : "Cone e pir\xE2mide: V = A\u1D66h/3. A\u2097 = Pg/2; g \xE9 a geratriz ou o ap\xF3tema lateral." : "Prisma e cilindro: V = A\u1D66h. A\u2097 = Ph; P \xE9 o per\xEDmetro da base."}</p>`;
      }
      if (!results) results = row("\xC1rea total", metricText(s, "area") + " u.a.") + row("Volume", metricText(s, "volume") + " u.v.") + (s.shape.startsWith("regular") ? row("Ap\xF3tema da base", metricText(s, "apothem") + " u.c.") : "");
      if (s.shape.startsWith("regular")) explanation += `<p>Base regular: P = ${s.n}a = ${esc(value(m.perimeter))}; ap = a / [2 tan(\u03C0/${s.n})]; A\u1D66 = P \xB7 ap / 2 = ${esc(metricText(s, "base"))} u.a.</p>`;
      if (s.mode === "figure") explanation = `<p>A figura exportada tem ${fmt2(s.widthCm)} \xD7 ${fmt2(s.heightCm)} cm. O fundo \xE9 transparente; tra\xE7os e textos s\xE3o escuros para impress\xE3o.</p>`;
      if (s.mode === "build") {
        const pts = constructionPoints(s);
        explanation = "<p>Selecione dois pontos para criar um segmento ou tr\xEAs para definir um plano ou medir um \xE2ngulo.</p>";
        if (s.segments.length >= 2) {
          const [a, b] = s.segments.slice(-2), ps = [...a.ids, ...b.ids].map((i) => pts[i]);
          if (ps.every(Boolean)) {
            const r = relation(...ps);
            explanation += `<p>${esc(a.name)} ${r || "e"} ${esc(b.name)}: ${r === "\u2225" ? "segmentos paralelos" : r === "\u22A5" ? "segmentos perpendiculares" : "sem rela\xE7\xE3o de paralelismo ou perpendicularidade"}.</p>`;
          }
        }
        $2("#selection-hint").textContent = s.selected.length ? "Selecionados: " + s.selected.map((i) => pointName(s, i)).join(", ") : s.construction === "angle" ? "Selecione tr\xEAs pontos. O segundo \xE9 o v\xE9rtice do \xE2ngulo." : s.construction === "plane" ? "Selecione tr\xEAs pontos para definir o plano." : "Selecione dois pontos para criar o segmento.";
      }
      $2(".geometry-workbench").classList.toggle("comparison-study", tool === "compare");
      $2(".geometry-workbench").classList.toggle("face-study", tool === "pair");
      $2("#studio-title").textContent = s.mode === "explore" ? TOOLS[tool] || title : MODES[s.mode] + " \xB7 " + title;
      $2("#caption-a").textContent = captionA;
      $2("#caption-b").textContent = captionB;
      $2("#studio-solid").innerHTML = first;
      $2("#studio-secondary").innerHTML = second;
      $2("#second-figure").hidden = !second;
      $2("#studio-canvases").classList.toggle("single", !second);
      $2("#studio-canvases").classList.toggle("print-preview", s.mode === "figure");
      $2("#studio-results").innerHTML = results;
      $2("#studio-explanation").innerHTML = s.hideAnswers && s.mode === "explore" ? "<p>Valores ocultos. Desative \u201COcultar valores; manter letras\u201D em Apar\xEAncia e medidas para conferir os resultados.</p>" : explanation;
      $2("#studio-solid").insertAdjacentHTML("beforeend", activeDimension && !["revolution", "nested"].includes(tool) ? renderSolid(s.tool === "nested" && s.mode === "explore" ? { ...s, shape: s.nested === "coneCylinder" ? "cilindro" : "esfera" } : s.tool === "cavalieri" && s.mode === "explore" ? { ...s, shape: s.cavalieri === "cone" ? "cilindro" : "prisma" } : s, { dimensionOnly: activeDimension, ...tool === "compare" ? { span: spanFor(s, comparison(s)) } : {} }) : "");
      if (comparing) for (const field3 of comparisonDimensions(s)) {
        const out = document.querySelector(`[data-comparison-dimension="${field3.key}"]`);
        if (out) out.textContent = fmt2(field3.value);
      }
      const canvases = $2("#studio-canvases");
      canvases.dataset.layout = second ? layout : "equal";
      $2("#panel-layout-label").hidden = !second;
      document.querySelectorAll("[data-camera]").forEach((el) => {
        const camera = el.dataset.camera, secondary = comparing && el.dataset.viewTarget === "secondary", rx = secondary ? s.secondRx : s.rx, ry = secondary ? s.secondRy : s.ry;
        el.setAttribute("aria-pressed", String(camera === "xy" ? rx === Math.PI / 2 && ry === Math.PI / 2 : camera === "xz" ? rx === 0 && ry === Math.PI / 2 : camera === "yz" ? rx === 0 && ry === 0 : rx === 0.38 && ry === 0.56));
      });
      $2("#studio-hint").textContent = s.mode === "build" ? "Selecione os pontos \xB7 Arraste o fundo para girar" : s.mode === "figure" ? "Arraste os r\xF3tulos para ajustar \xB7 Setas giram a figura" : tool === "revolution" && s.motion === "revolve" ? "Escala fixa \xB7 Arraste para girar \xB7 Use \u2212 para enquadrar" : "Arraste para girar \xB7 Role para ampliar";
      const fs = tool === "pair" && s.shape !== "esfera" ? model(s).faces : [], unique = [...new Map(fs.map((f) => [f.id, f])).values()];
      $2("#face-picker").innerHTML = unique.length ? `<span>Relacionar faces</span><button data-pick-face="" aria-pressed="${!s.face}">Todas</button>` + unique.map((f, i) => `<button data-pick-face="${esc(f.id)}" aria-pressed="${s.face === f.id}">${esc(faceName(f))}</button>`).join("") : "";
      document.querySelectorAll("[data-pick-face]").forEach((el) => el.onclick = () => {
        s.face = el.dataset.pickFace;
        draw();
      });
      document.querySelectorAll("[data-highlight]").forEach((el) => el.onclick = () => {
        s.face = "";
        s.highlight = s.highlight === el.dataset.highlight ? "all" : el.dataset.highlight;
        draw();
      });
    }
    draw();
    drawScenes();
    common2();
    if (transfer?.focusId) document.getElementById(transfer.focusId)?.focus({ preventScroll: true });
    return () => {
      cleanups.forEach((fn) => fn());
      removeExpanded();
    };
  }

  // outputs/exploracao-matematica/assets/solid-formulas.js
  var v = (x) => `<mi>${x}</mi>`;
  var pi = v("\u03C0");

  // outputs/exploracao-matematica/assets/geometry-lab.js
  function mountGeometry(ctx) {
    const cleanup = mountWorkbench(ctx), removeAR = bindGeometryAR(ctx);
    return () => {
      removeAR();
      cleanup();
    };
  }

  // outputs/exploracao-matematica/assets/function-workspace.js
  function createHistory(initial) {
    let entries = [JSON.stringify(initial)], index = 0, last = 0;
    return { record(value) {
      const next = JSON.stringify(value);
      if (next === entries[index]) return;
      const now = Date.now();
      entries = entries.slice(0, index + 1);
      if (index > 0 && now - last < 400) entries[index] = next;
      else {
        entries.push(next);
        index++;
      }
      if (entries.length > 80) {
        entries.shift();
        index--;
      }
      last = now;
    }, undo() {
      if (index > 0) {
        last = 0;
        return JSON.parse(entries[--index]);
      }
    }, redo() {
      if (index < entries.length - 1) {
        last = 0;
        return JSON.parse(entries[++index]);
      }
    }, get canUndo() {
      return index > 0;
    }, get canRedo() {
      return index < entries.length - 1;
    } };
  }
  function fitCurves(options) {
    const xs = [], ys = [];
    for (const c of options.curves || []) for (let i = 0; i <= 300; i++) {
      const x = options.xmin + (options.xmax - options.xmin) * i / 300;
      if (x < (c.domainMin ?? -Infinity) || x > (c.domainMax ?? Infinity)) continue;
      const y = c.fn(x);
      if (Number.isFinite(y) && Math.abs(y) <= 1e4) {
        xs.push(x);
        ys.push(y);
      }
    }
    for (const p of options.points || []) if (Number.isFinite(p.x) && Number.isFinite(p.y)) {
      xs.push(p.x);
      ys.push(p.y);
    }
    if (!xs.length) throw Error("Mostre uma curva v\xE1lida para ajustar a janela.");
    ys.sort((a, b) => a - b);
    const low = ys[Math.floor((ys.length - 1) * 0.02)], high = ys[Math.ceil((ys.length - 1) * 0.98)];
    const xmin = Math.min(...xs), xmax = Math.max(...xs), xp = Math.max(0.5, (xmax - xmin) * 0.06), yp = Math.max(0.5, (high - low) * 0.12);
    return { xmin: Math.max(-1e4, xmin - xp), xmax: Math.min(1e4, xmax + xp), ymin: Math.max(-1e4, low - yp), ymax: Math.min(1e4, high + yp) };
  }
  var histories = /* @__PURE__ */ new WeakMap();

  // outputs/exploracao-matematica/assets/function-latex.js
  function latexExpression(source) {
    if (source.length > 240) return source;
    let s = source.trim().replace(/^\$+|\$+$/g, "").replace(/\\(?:left|right)/g, "").replace(/\\[,;! ]/g, " ");
    function group(at) {
      while (/\s/.test(s[at] || "") && at < s.length) at++;
      if (s[at] !== "{") return null;
      let depth = 1, end = at + 1;
      while (end < s.length && depth) {
        if (s[end] === "{") depth++;
        if (s[end] === "}") depth--;
        end++;
      }
      return depth ? null : { text: s.slice(at + 1, end - 1), end };
    }
    let out = "";
    for (let i = 0; i < s.length; ) {
      const cmd = s.slice(i).match(/^\\(dfrac|tfrac|frac|sqrt)\b/);
      if (cmd) {
        let start = i + cmd[0].length, index = null;
        if (cmd[1] === "sqrt" && s[start] === "[") {
          const end = s.indexOf("]", start);
          if (end >= 0) {
            index = s.slice(start + 1, end);
            start = end + 1;
          }
        }
        const a = group(start), b = a && cmd[1] !== "sqrt" ? group(a.end) : null;
        if (a && (cmd[1] === "sqrt" || b)) {
          out += cmd[1] === "sqrt" ? index ? `((${latexExpression(a.text)})^(1/(${latexExpression(index)})))` : `sqrt(${latexExpression(a.text)})` : `((${latexExpression(a.text)})/(${latexExpression(b.text)}))`;
          i = b ? b.end : a.end;
          continue;
        }
      }
      out += s[i++];
    }
    return out.replace(/\\(sin|cos|tan|sen|ln|log|exp|abs|pi)\b/g, "$1").replace(/\\(?:cdot|times)/g, "*").replace(/\\div/g, "/").replace(/\\(?:lvert|rvert|vert)/g, "|").replaceAll("{", "(").replaceAll("}", ")");
  }

  // outputs/exploracao-matematica/assets/function-preview.js
  var esc2 = (s) => String(s).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
  function expressionPreview(source) {
    const ast = compileExpression(latexExpression(source), { a: 1, b: 1, c: 1, d: 1 }).ast;
    return mathPreview(ast);
  }
  function mathPreview(ast) {
    const par = (n) => `<mrow><mo>(</mo>${render2(n)}<mo>)</mo></mrow>`;
    function render2(n) {
      if (n.op === "num") return `<mn>${esc2(n.v)}</mn>`;
      if (n.op === "parameter") return `<mi>${esc2(n.v)}</mi>`;
      if (["x", "pi", "e"].includes(n.op)) return `<mi>${n.op === "pi" ? "\u03C0" : n.op}</mi>`;
      if (n.op === "/") return `<mfrac>${render2(n.a)}${render2(n.b)}</mfrac>`;
      if (n.op === "^") return `<msup>${["num", "x", "parameter", "pi", "e", "call"].includes(n.a.op) ? render2(n.a) : par(n.a)}${render2(n.b)}</msup>`;
      if (n.op === "call") {
        if (["sqrt", "raiz"].includes(n.fn)) return `<msqrt>${render2(n.a)}</msqrt>`;
        if (n.fn === "abs") return `<mrow><mo>|</mo>${render2(n.a)}<mo>|</mo></mrow>`;
        return `<mrow><mi mathvariant="normal">${esc2(n.fn)}</mi>${par(n.a)}</mrow>`;
      }
      if (["neg", "pos"].includes(n.op)) return `<mrow><mo>${n.op === "neg" ? "\u2212" : "+"}</mo>${["+", "-"].includes(n.a.op) ? par(n.a) : render2(n.a)}</mrow>`;
      const child = (v2, right) => n.op === "*" && ["+", "-"].includes(v2.op) || right && n.op === "-" && ["+", "-"].includes(v2.op) ? par(v2) : render2(v2);
      return `<mrow>${child(n.a, false)}<mo>${n.op === "*" ? "\xB7" : n.op === "-" ? "\u2212" : "+"}</mo>${child(n.b, true)}</mrow>`;
    }
    return `<math xmlns="http://www.w3.org/1998/Math/MathML" display="inline">${render2(ast)}</math>`;
  }
  function compositionPreview(outer, inner, order = "fg", parameters = {}) {
    const f = compileExpression(latexExpression(outer), parameters).ast, g = compileExpression(latexExpression(inner)).ast;
    const resolve = (n) => n.op === "parameter" ? { op: "num", v: Number(parameters[n.v]) } : { ...n, ...n.a ? { a: resolve(n.a) } : {}, ...n.b ? { b: resolve(n.b) } : {} };
    const substitute = (n, replacement) => n.op === "x" ? replacement : { ...n, ...n.a ? { a: substitute(n.a, replacement) } : {}, ...n.b ? { b: substitute(n.b, replacement) } : {} };
    return mathPreview(order === "gf" ? substitute(g, resolve(f)) : substitute(resolve(f), g));
  }
  function bindExpressionPreview(input) {
    if (input.dataset.mathPreview) return;
    input.dataset.mathPreview = "true";
    const preview = document.createElement("div");
    preview.className = "function-expression-preview";
    preview.setAttribute("aria-label", "Pr\xE9via da express\xE3o");
    input.closest("label").after(preview);
    const tools = document.createElement("div");
    tools.className = "latex-entry-tools";
    tools.setAttribute("role", "group");
    tools.setAttribute("aria-label", "Inserir express\xE3o em LaTeX");
    for (const [label, before, after] of [["Raiz", "\\sqrt{", "}"], ["Fra\xE7\xE3o", "\\frac{", "}{2}"], ["Pot\xEAncia", "{", "}^{2}"], ["Seno", "\\sin(", ")"], ["Cosseno", "\\cos(", ")"], ["Tangente", "\\tan(", ")"], ["Logaritmo", "\\log(", ")"], ["M\xF3dulo", "\\left|", "\\right|"], ["\u03C0", "\\pi", ""]]) {
      const button2 = document.createElement("button");
      button2.type = "button";
      button2.textContent = { Seno: "sen", Cosseno: "cos", Tangente: "tan", Logaritmo: "log", M\u00F3dulo: "|x|", Pot\u00EAncia: "x\u207F" }[label] || label;
      button2.title = label;
      button2.setAttribute("aria-label", "Inserir " + label.toLowerCase() + " em LaTeX");
      button2.addEventListener("click", () => {
        const start = input.selectionStart ?? input.value.length, end = input.selectionEnd ?? start, selected = label === "\u03C0" ? "" : input.value.slice(start, end) || "x";
        input.setRangeText(before + selected + after, start, end, "end");
        input.focus();
        input.setSelectionRange(start + before.length, start + before.length + selected.length);
        input.dispatchEvent(new Event("input", { bubbles: true }));
      });
      tools.append(button2);
    }
    preview.before(tools);
    const update = () => {
      const desktop = matchMedia("(min-width:901px) and (pointer:fine)").matches;
      preview.hidden = !desktop || !input.value.trim();
      if (preview.hidden) return;
      try {
        preview.innerHTML = (input.dataset.key === "expression" ? "<span>g(x) = </span>" : "") + expressionPreview(input.value);
      } catch {
        preview.textContent = input.value.includes("\\sqrt") ? "Complete a raiz: \\sqrt{x} ou use o bot\xE3o Raiz." : "Complete a express\xE3o para ver a pr\xE9via.";
      }
    };
    input.addEventListener("input", update);
    update();
  }

  // outputs/exploracao-matematica/assets/graph-analysis.js
  function findIntersections(curves, view) {
    const points = [], n = 600, span = view.xmax - view.xmin;
    const tolerance = Math.max(1e-10, (view.ymax - view.ymin) * 1e-9);
    for (let a = 0; a < curves.length; a++)
      for (let b = a + 1; b < curves.length; b++) {
        const f = curves[a].fn, g = curves[b].fn;
        if (!f || !g) continue;
        const diff = (x) => f(x) - g(x);
        const samples = Array.from({ length: n + 1 }, (_, i) => ({
          x: view.xmin + span * i / n
        }));
        samples.forEach((p) => p.d = diff(p.x));
        if (samples.every((p) => Number.isFinite(p.d) && Math.abs(p.d) < tolerance))
          continue;
        const add2 = (x) => {
          const y = f(x), z = g(x);
          if (!Number.isFinite(y) || !Number.isFinite(z) || Math.abs(y - z) > tolerance || y < view.ymin || y > view.ymax)
            return;
          const existing = points.find(
            (p) => Math.abs(p.x - x) < span * 1e-7 && Math.abs(p.y - y) < tolerance * 100
          );
          const names2 = [
            curves[a].name || String(a + 1),
            curves[b].name || String(b + 1)
          ];
          if (existing)
            existing.names = [.../* @__PURE__ */ new Set([...existing.names, ...names2])];
          else if (points.length < 200)
            points.push({ x, y, names: names2, color: curves[a].color });
        };
        for (const x of [
          curves[a].domainMin,
          curves[a].domainMax,
          curves[b].domainMin,
          curves[b].domainMax
        ])
          if (Number.isFinite(x) && x >= view.xmin && x <= view.xmax) add2(x);
        for (let i = 0; i < n; i++) {
          const p = samples[i], q = samples[i + 1];
          if (!Number.isFinite(p.d) || !Number.isFinite(q.d)) continue;
          if (p.d * q.d < 0) {
            let lo = p.x, hi = q.x, dlo = p.d;
            for (let k = 0; k < 55; k++) {
              const mid = (lo + hi) / 2, d = diff(mid);
              if (!Number.isFinite(d)) break;
              if (d === 0) {
                lo = hi = mid;
                break;
              }
              if (Math.sign(d) === Math.sign(dlo)) {
                lo = mid;
                dlo = d;
              } else hi = mid;
            }
            add2((lo + hi) / 2);
          }
        }
        for (let i = 0; i <= n; i++) {
          const p = samples[i], prev = samples[i - 1], next = samples[i + 1];
          if (p.d === 0 && (!prev || prev.d !== 0) && (!next || next.d !== 0))
            add2(p.x);
          if (prev && next && Number.isFinite(p.d) && Math.abs(p.d) < Math.abs(prev.d) && Math.abs(p.d) < Math.abs(next.d)) {
            let lo = prev.x, hi = next.x;
            for (let k = 0; k < 60; k++) {
              const x1 = lo + (hi - lo) / 3, x2 = hi - (hi - lo) / 3;
              if (Math.abs(diff(x1)) < Math.abs(diff(x2))) hi = x2;
              else lo = x1;
            }
            add2((lo + hi) / 2);
          }
        }
      }
    return points.sort((a, b) => a.x - b.x);
  }
  function findSpecialPoints(curves, view, kind = "intersections") {
    if (kind === "intersections")
      return findIntersections(curves, view).map((p) => ({
        ...p,
        kind: "Interse\xE7\xE3o",
        description: p.names.join(" \u2229 ")
      }));
    if (kind === "roots")
      return curves.flatMap(
        (c) => findIntersections([c, { fn: () => 0, name: "eixo x" }], view).map(
          (p) => ({ ...p, kind: "Zero", description: c.name })
        )
      );
    const result = [], n = 600, dx = (view.xmax - view.xmin) / n;
    for (const c of curves) {
      const values = Array.from(
        { length: n + 1 },
        (_, i) => c.fn(view.xmin + i * dx)
      );
      for (let i = 1; i < n; i++) {
        const a = values[i - 1], b = values[i], d = values[i + 1];
        if (![a, b, d].every(Number.isFinite)) continue;
        const sign = b < a && b < d ? 1 : b > a && b > d ? -1 : 0;
        if (!sign) continue;
        let lo = view.xmin + (i - 1) * dx, hi = lo + 2 * dx;
        for (let j = 0; j < 60; j++) {
          const x1 = lo + (hi - lo) / 3, x2 = hi - (hi - lo) / 3;
          if (sign * c.fn(x1) < sign * c.fn(x2)) hi = x2;
          else lo = x1;
        }
        const x = (lo + hi) / 2, y = c.fn(x), eps = dx * 0.01, yl = c.fn(x - eps), yr = c.fn(x + eps);
        if (![y, yl, yr].every(Number.isFinite) || y < view.ymin || y > view.ymax || !(sign * (yl - y) > 0 && sign * (yr - y) > 0))
          continue;
        if (!result.some(
          (p) => p.description === c.name && Math.abs(p.x - x) < dx * 0.01
        ))
          result.push({
            x,
            y,
            kind: sign === 1 ? "M\xEDnimo" : "M\xE1ximo",
            description: c.name
          });
        if (result.length >= 100) return result;
      }
    }
    return result.sort((a, b) => a.x - b.x);
  }

  // outputs/exploracao-matematica/assets/plot.js
  var xml = (s) => String(s).replace(
    /[&<>"']/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]
  );
  var decimal = (n, d = 3) => Number.isFinite(n) ? Number(n.toFixed(d)).toLocaleString("pt-BR", {
    maximumFractionDigits: d,
    useGrouping: false
  }) : "indefinido";
  function niceStep(span, space) {
    const raw = span / space, p = 10 ** Math.floor(Math.log10(raw));
    return [1, 2, 2.5, 5, 10].map((x) => x * p).find((x) => x >= raw) || 10 * p;
  }
  function axisNumber(n, o = {}) {
    return o.professional ? Number(n.toFixed(4)).toLocaleString("pt-BR", {
      maximumFractionDigits: 4,
      useGrouping: true
    }).replaceAll(".", " ") : decimal(n, 4);
  }
  function radianTick(x, top, value, font = 15) {
    const label = piLabel(value), m = label.match(/^([−-]?)([^/]+)\/(\d+)$/);
    if (!m)
      return `<text x="${x}" y="${top + font}" text-anchor="middle">${xml(label)}</text>`;
    const small = font * 0.9, width = Math.max(m[2].length, m[3].length) * small * 0.56 + 4;
    return `<g class="radian-fraction" aria-label="${xml(label)}" font-style="normal" font-size="${small}">${m[1] ? `<text x="${x - width / 2 - 3}" y="${top + font * 1.25}" text-anchor="end">\u2212</text>` : ""}<text x="${x}" y="${top + small}" text-anchor="middle">${xml(m[2])}</text><line x1="${x - width / 2}" x2="${x + width / 2}" y1="${top + font}" y2="${top + font}" stroke="currentColor" stroke-width="0.8"/><text x="${x}" y="${top + font * 1.95}" text-anchor="middle">${xml(m[3])}</text></g>`;
  }
  function graphGeometry(o) {
    const w = o.width || 900, h = o.height || 530, font = o.professional ? 14.6667 : 18, left = Math.max(
      52,
      Math.min(w * 0.35, (o.ylabel || "").length * font * 0.52 + 18),
      Math.min(
        w * 0.25,
        Math.max(axisNumber(o.ymin, o).length, axisNumber(o.ymax, o).length) * font * 0.5 + 16
      )
    ), xNameOffset = Math.max(
      10,
      (o.radians ? piLabel(o.xmax).split("/")[0] : axisNumber(o.xmax, o)).length * font * 0.28 + 4
    ), right = Math.max(
      30,
      Math.min(
        w * 0.32,
        (o.xlabel || "").length * font * 0.52 + xNameOffset + 6
      )
    ), legendCount = o.legend ? o.curves.filter((c) => c.showEquation !== false).length : 0, legendStep = legendCount ? Math.min(20, (h * 0.4 - 20) / legendCount) : 20, top = legendCount ? Math.max(36, 20 + legendCount * legendStep) : 28, bottom = o.radians ? 66 : 54, W = w - left - right, H = h - top - bottom, X = (x) => left + (x - o.xmin) / (o.xmax - o.xmin) * W, Y = (y) => top + (o.ymax - y) / (o.ymax - o.ymin) * H;
    return {
      w,
      h,
      font,
      legendStep,
      xNameOffset,
      left,
      right,
      top,
      bottom,
      W,
      H,
      X,
      Y,
      fromX: (v2) => o.xmin + (v2 - left) / W * (o.xmax - o.xmin),
      fromY: (v2) => o.ymax - (v2 - top) / H * (o.ymax - o.ymin)
    };
  }
  function curvePath(fn, o, breaks = []) {
    const g = graphGeometry(o), { X, Y } = g, span = o.xmax - o.xmin, height2 = o.ymax - o.ymin;
    let d = "", last = null;
    const valid = (p) => Number.isFinite(p.y) && Math.abs(p.y) < 1e100, inside = (p) => valid(p) && p.y >= o.ymin - height2 * 0.25 && p.y <= o.ymax + height2 * 0.25;
    const emit = (p, q) => {
      if (!valid(p) || !valid(q)) {
        last = null;
        return;
      }
      if (!inside(p) && !inside(q) && Math.sign(p.y - (o.ymax + o.ymin) / 2) === Math.sign(q.y - (o.ymax + o.ymin) / 2)) {
        last = null;
        return;
      }
      if (Math.abs(Y(p.y)) > 1e7 || Math.abs(Y(q.y)) > 1e7) {
        last = null;
        return;
      }
      if (!last || Math.abs(last.x - p.x) > span * 1e-8 || Math.abs(last.y - p.y) > height2 * 1e-8)
        d += `M${X(p.x).toFixed(2)},${Y(p.y).toFixed(2)}`;
      d += `L${X(q.x).toFixed(2)},${Y(q.y).toFixed(2)}`;
      last = q;
    };
    function segment(p, q, depth = 0) {
      const x = (p.x + q.x) / 2, m = { x, y: fn(x) }, all = valid(p) && valid(q) && valid(m), curvature = all ? Math.abs(Y(m.y) - (Y(p.y) + Y(q.y)) / 2) : Infinity, range2 = all ? Math.max(
        Math.abs(p.y - q.y),
        Math.abs(p.y - m.y),
        Math.abs(q.y - m.y)
      ) : Infinity;
      if (depth < 9 && (!all || curvature > 1.4 || range2 > height2 * 0.7)) {
        if (!valid(p) && !valid(q) && !valid(m)) {
          last = null;
          return;
        }
        segment(p, m, depth + 1);
        segment(m, q, depth + 1);
        return;
      }
      if (!all || curvature > 40 || range2 > height2 * 4) {
        last = null;
        return;
      }
      emit(p, q);
    }
    const cuts = [
      o.xmin,
      ...breaks.filter((x) => x > o.xmin && x < o.xmax),
      o.xmax
    ];
    for (let k = 0; k < cuts.length - 1; k++) {
      last = null;
      const eps = span * 1e-8, lo = cuts[k] + (k ? eps : 0), hi = cuts[k + 1] - (k < cuts.length - 2 ? eps : 0), n = Math.max(4, Math.ceil(450 * (hi - lo) / span));
      let p = { x: lo, y: fn(lo) };
      for (let i = 1; i <= n; i++) {
        let x = lo + (hi - lo) * i / n, q = { x, y: fn(x) };
        segment(p, q);
        p = q;
      }
    }
    return d;
  }
  function buildGraph(o) {
    const g = graphGeometry(o), { w, h, left, right, top, bottom, W, H, X, Y, font } = g, ink = o.professional ? "#111111" : "#4f5d59", grid = o.professional ? "#dedede" : "#edf0ed", family = o.professional ? "Calibri,Arial,sans-serif" : "DM Sans,Arial,sans-serif", xAxis = Math.max(top, Math.min(h - bottom, Y(0))), yAxis = Math.max(left, Math.min(w - right, X(0)));
    let xstep;
    if (Number.isFinite(o.xstep) && o.xstep > 0) xstep = o.xstep;
    else if (o.radians) {
      let steps = [
        Math.PI / 24,
        Math.PI / 12,
        Math.PI / 6,
        Math.PI / 4,
        Math.PI / 2,
        Math.PI,
        2 * Math.PI,
        4 * Math.PI,
        8 * Math.PI,
        16 * Math.PI,
        32 * Math.PI,
        64 * Math.PI,
        128 * Math.PI,
        256 * Math.PI,
        512 * Math.PI,
        1024 * Math.PI,
        2048 * Math.PI
      ];
      xstep = steps.find((s) => s >= (o.xmax - o.xmin) / (W / 78)) || 4096 * Math.PI;
    } else xstep = niceStep(o.xmax - o.xmin, Math.max(3, W / 75));
    const ystep = Number.isFinite(o.ystep) && o.ystep > 0 ? o.ystep : niceStep(o.ymax - o.ymin, Math.max(3, H / 58)), id = "graph-clip";
    const labelHoles = [];
    let html = `<defs>__LABEL_MASK__<clipPath id="${id}"><rect x="${left}" y="${top}" width="${W}" height="${H}"/></clipPath><marker id="axis-arrow" markerWidth="8" markerHeight="8" refX="7" refY="3" orient="auto" markerUnits="userSpaceOnUse"><path d="M0 0L7 3L0 6" fill="none" stroke="${ink}" stroke-width="1.05"/></marker></defs><g font-family="${family}" font-size="${font}" fill="${ink}">`;
    if (o.legend)
      o.curves.filter((c) => c.showEquation !== false).forEach((c, i) => {
        html += `<line x1="${left}" x2="${left + 23}" y1="${19 + i * g.legendStep}" y2="${19 + i * g.legendStep}" stroke="${c.color}" stroke-width="1.6"/><text x="${left + 33}" y="${24 + i * g.legendStep}" font-size="${Math.min(font, g.legendStep - 2)}">${xml(c.label)}</text>`;
      });
    const regular = (lo, hi, step) => {
      const stride = Math.max(1, Math.ceil((hi - lo) / step / 200)), values = [];
      for (let i = Math.ceil(lo / step / stride) * stride; i <= Math.floor(hi / step); i += stride)
        values.push(i * step);
      return values;
    };
    const xs = regular(o.xmin, o.xmax, xstep), ys = regular(o.ymin, o.ymax, ystep);
    html += `<g class="graph-grid" clip-path="url(#${id})" mask="url(#label-mask)" fill="none" stroke="${grid}" stroke-width=".65">`;
    if (o.grid) {
      for (const x of xs) html += `<path d="M${X(x)} ${top}V${h - bottom}"/>`;
      for (const y of ys) html += `<path d="M${left} ${Y(y)}H${w - right}"/>`;
    }
    html += "</g>";
    const visiblePoints = (o.points || []).filter(
      (p) => p.x >= o.xmin && p.x <= o.xmax && p.y >= o.ymin && p.y <= o.ymax
    );
    const ticks = (values, axis, step) => {
      const special = visiblePoints.filter((p) => typeof p.axisValues === "boolean" ? p.axisValues : p.project || Math.abs(p[axis === "x" ? "y" : "x"]) < 1e-9).map((p) => ({ v: p[axis], owner: p }));
      const all = (o.tickMode === "points" ? [] : values).map((v2) => ({
        v: v2,
        special: false
      }));
      for (const { v: v2, owner } of special) {
        const same = all.find((p) => Math.abs(p.v - v2) < step * 1e-7);
        if (same) {
          same.special = true;
          if (!same.owner || !(same.owner[axis + "ValueDx"] || same.owner[axis + "ValueDy"])) same.owner = owner;
        } else all.push({ v: v2, special: true, owner });
      }
      return all.sort((a, b) => a.v - b.v);
    };
    const xt = ticks(xs, "x", xstep), yt = ticks(ys, "y", ystep), xSkip = Math.max(
      1,
      Math.ceil((o.xmax - o.xmin) / xstep / (W / (o.radians ? 58 : 40)))
    ), ySkip = Math.max(1, Math.ceil((o.ymax - o.ymin) / ystep / (H / 27)));
    for (const t of xt) {
      const u = X(t.v);
      html += `<path d="M${u} ${xAxis - 3}v6" stroke="${ink}" stroke-width=".9"/>`;
      const crowded = !t.special && xt.some((p) => p.special && Math.abs(X(p.v) - u) < (o.radians ? 42 : 28));
      if (Math.abs(t.v) > xstep * 1e-7 && !crowded && (t.special || Math.abs(Math.round(t.v / xstep)) % xSkip === 0)) {
        const dx = t.owner?.xValueDx || 0, dy = t.owner?.xValueDy || 0;
        const text = o.radians ? piLabel(t.v) : axisNumber(t.v, o), frac = o.radians && text.includes("/"), width = (frac ? text.split("/")[0].length : text.length) * font * 0.58 + 8;
        labelHoles.push(
          `<rect x="${u + dx - width / 2}" y="${xAxis + 5 + dy}" width="${width}" height="${frac ? font * 2.1 + 6 : font + 8}" fill="#000"/>`
        );
        html += o.radians ? radianTick(u + dx, xAxis + 8 + dy, t.v, font) : `<text data-axis-value="x" x="${u + dx}" y="${xAxis + font + 8 + dy}" text-anchor="middle">${xml(text)}</text>`;
      }
    }
    for (const t of yt) {
      const v2 = Y(t.v);
      html += `<path d="M${yAxis - 3} ${v2}h6" stroke="${ink}" stroke-width=".9"/>`;
      const crowded = !t.special && yt.some((p) => p.special && Math.abs(Y(p.v) - v2) < font * 1.4);
      if (Math.abs(t.v) > ystep * 1e-7 && !crowded && (t.special || Math.abs(Math.round(t.v / ystep)) % ySkip === 0)) {
        const dx = t.owner?.yValueDx || 0, dy = t.owner?.yValueDy || 0;
        const text = axisNumber(t.v, o), width = text.length * font * 0.58 + 6;
        labelHoles.push(
          `<rect x="${yAxis - 13 - width + dx}" y="${v2 - font * 0.7 + dy}" width="${width + 6}" height="${font + 5}" fill="#000"/>`
        );
        html += `<text data-axis-value="y" x="${yAxis - 10 + dx}" y="${v2 + font * 0.32 + dy}" text-anchor="end">${xml(text)}</text>`;
      }
    }
    html += `<g class="graph-axes" fill="none" stroke="${ink}" stroke-width="1.1"><path d="M${left} ${xAxis}H${w - right}" marker-end="url(#axis-arrow)"/><path d="M${yAxis} ${h - bottom}V${top}" marker-end="url(#axis-arrow)"/></g>`;
    if (o.showOrigin && o.xmin <= 0 && o.xmax >= 0 && o.ymin <= 0 && o.ymax >= 0)
      html += `<text class="origin-label" x="${yAxis - 10}" y="${xAxis + font + 8}" text-anchor="end">0</text>`;
    const xNameSize = Math.min(
      font,
      (right - g.xNameOffset - 4) / Math.max(1, (o.xlabel || "").length * 0.52)
    ), yNameSize = Math.min(
      font,
      (yAxis - 18) / Math.max(1, (o.ylabel || "").length * 0.52)
    );
    html += `<text class="axis-name axis-name-x" x="${w - right + g.xNameOffset + (o.xlabelDx || 0)}" y="${xAxis + font + 9 + (o.xlabelDy || 0)}" text-anchor="start" font-size="${xNameSize}" font-style="normal" font-weight="${o.axesBold ? 700 : 400}">${xml(o.xlabel || "")}</text><text class="axis-name axis-name-y" x="${yAxis - 12 + (o.ylabelDx || 0)}" y="${top - 10 + (o.ylabelDy || 0)}" text-anchor="end" font-size="${yNameSize}" font-style="normal" font-weight="${o.axesBold ? 700 : 400}">${xml(o.ylabel || "")}</text><g clip-path="url(#${id})" mask="url(#label-mask)">`;
    for (const guide2 of o.guides || []) {
      if (guide2.axis === "x" && guide2.value >= o.xmin && guide2.value <= o.xmax) {
        let x = X(guide2.value);
        html += `<path d="M${x} ${top}V${h - bottom}" stroke="${guide2.color || "#857294"}" stroke-dasharray="7 6" stroke-width="1.2"/>`;
      } else if (guide2.axis === "y" && guide2.value >= o.ymin && guide2.value <= o.ymax) {
        let y = Y(guide2.value);
        html += `<path d="M${left} ${y}H${w - right}" stroke="${guide2.color || "#857294"}" stroke-dasharray="7 6" stroke-width="1.2"/><text x="${w - right - 7}" y="${y - 7}" text-anchor="end" font-size="13">${xml(guide2.label || decimal(guide2.value))}</text>`;
      }
    }
    for (const area of o.shading || []) {
      const path = area.points.map(([x, y], i) => `${i ? "L" : "M"}${X(x)},${Y(y)}`).join("") + "Z";
      html += `<path d="${path}" fill="${xml(area.color)}" fill-opacity=".18" stroke="${xml(area.color)}" stroke-width=".5"/>`;
    }
    for (const c of o.curves)
      if (c.fn)
        html += `<path d="${curvePath(c.fn, o, c.breaks || [])}" fill="none" stroke="${c.color}" stroke-width="${o.professional ? c.selected ? Math.max(2.5, c.strokeWidth || 1.3333) : c.strokeWidth || 1.3333 : c.selected ? 3 : 1.8}" stroke-linejoin="round" stroke-linecap="round"${c.dash ? ` stroke-dasharray="${xml(c.dash)}"` : ""}><title>${xml(c.label)}</title></path>`;
    for (const p of o.graphMarks || []) if (Number.isFinite(p.x) && Number.isFinite(p.y)) html += `<circle cx="${X(p.x)}" cy="${Y(p.y)}" r="4.5" fill="${p.open ? "#fff" : xml(p.color)}" stroke="${xml(p.color)}" stroke-width="1.8"/>${p.label ? `<text x="${X(p.x) + 8}" y="${Y(p.y) - 8}" fill="${xml(p.color)}">${xml(p.label)}</text>` : ""}`;
    html += "</g>";
    const occupied = [];
    for (const p of visiblePoints) {
      const x = X(p.x), y = Y(p.y), coordinates = `(${o.radians ? piLabel(p.x) : decimal(p.x)}; ${decimal(p.y)})`, label = [p.label || "", p.showCoordinates ?? !p.label ? coordinates : ""].filter(Boolean).join(" ");
      if (p.project && Math.abs(p.x) > 1e-9 && Math.abs(p.y) > 1e-9)
        html += `<path class="point-projection" d="M${yAxis} ${y}H${x}V${xAxis}" fill="none" stroke="${ink}" stroke-dasharray="4 3" stroke-width=".9"/>`;
      if (!label) {
        html += `<g class="fixed-point"><circle cx="${x}" cy="${y}" r="3.5" fill="${ink}"/></g>`;
        continue;
      }
      const lw = label.length * font * 0.56;
      const candidates = [
        { x: x + 7, y: y - 8, anchor: "start" },
        { x: x + 7, y: y + font + 7, anchor: "start" },
        { x: x - 7, y: y - 8, anchor: "end" },
        { x: x - 7, y: y + font + 7, anchor: "end" }
      ];
      const valid = (c2) => {
        const l2 = c2.anchor === "end" ? c2.x - lw : c2.x;
        return l2 >= 3 && l2 + lw < w - 3 && c2.y - font > 2 && c2.y < h - 3 && !occupied.some(
          (r) => l2 < r.r && l2 + lw > r.l && c2.y > r.t && c2.y - font < r.b
        );
      };
      const base = candidates.find(valid) || candidates[0], c = {
        ...base,
        x: base.x + (p.labelDx || 0),
        y: base.y + (p.labelDy || 0)
      }, l = c.anchor === "end" ? c.x - lw : c.x;
      occupied.push({ l, r: l + lw, t: c.y - font, b: c.y });
      html += `<g class="fixed-point"><circle cx="${x}" cy="${y}" r="3.5" fill="${ink}"/><text x="${c.x}" y="${c.y}" text-anchor="${c.anchor}" font-weight="700" font-style="${p.label ? "italic" : "normal"}">${xml(label)}</text></g>`;
    }
    html += '<g id="graph-trace" aria-hidden="true"></g></g>';
    html = html.replace(
      "__LABEL_MASK__",
      `<mask id="label-mask" maskUnits="userSpaceOnUse" x="0" y="0" width="${w}" height="${h}"><rect width="${w}" height="${h}" fill="#fff"/>${o.transparentLabels ? "" : labelHoles.join("")}</mask>`
    );
    return {
      inner: html,
      geometry: g,
      svg: `<svg xmlns="http://www.w3.org/2000/svg" width="${o.widthCm ? o.widthCm + "cm" : w}" height="${o.heightCm ? o.heightCm + "cm" : h}" viewBox="0 0 ${w} ${h}">${html.replace('<g id="graph-trace" aria-hidden="true"></g>', "")}</svg>`
    };
  }
  function drawGraph(element, o) {
    const result = buildGraph(o);
    element.setAttribute(
      "viewBox",
      `0 0 ${result.geometry.w} ${result.geometry.h}`
    );
    element.setAttribute("width", result.geometry.w);
    element.setAttribute("height", result.geometry.h);
    element.innerHTML = result.inner;
    return result;
  }
  function attachTrace(element, getOptions, onRead) {
    let cachedOptions, intersections = [];
    const show = (x, mouseY = null, scale2 = 1) => {
      let o = getOptions(), g = graphGeometry(o);
      if (x < o.xmin || x > o.xmax) return;
      let candidates = o.curves.map((c2) => ({ ...c2, value: c2.fn?.(x) })).filter(
        (c2) => Number.isFinite(c2.value) && c2.value >= o.ymin && c2.value <= o.ymax
      );
      if (!candidates.length) {
        element.querySelector("#graph-trace").innerHTML = "";
        onRead?.("Nenhuma curva definida nesta coordenada.");
        return;
      }
      if (mouseY !== null)
        candidates.sort(
          (a, b) => Math.abs(g.Y(a.value) - mouseY) - Math.abs(g.Y(b.value) - mouseY)
        );
      if (cachedOptions !== o) {
        intersections = findIntersections(o.curves, o);
        cachedOptions = o;
      }
      let snapped = null;
      if (mouseY !== null) {
        let distance = 14 / scale2;
        for (const p of intersections) {
          const d = Math.hypot(g.X(p.x) - g.X(x), g.Y(p.y) - mouseY);
          if (d < distance) {
            snapped = p;
            distance = d;
          }
        }
      }
      let c = snapped ? {
        color: snapped.color,
        value: snapped.y,
        name: snapped.names.join(" \u2229 ")
      } : candidates[0];
      if (snapped) x = snapped.x;
      let px = g.X(x), py = g.Y(c.value), label = `${snapped ? "Interse\xE7\xE3o " : ""}${c.name || "f"}: (${o.radians ? piLabel(x) : decimal(x)}; ${decimal(c.value)})`, tx = Math.max(g.left + 4, Math.min(g.w - g.right - 290, px + 14)), ty = Math.max(g.top + 24, Math.min(g.h - g.bottom - 12, py - 15));
      element.querySelector("#graph-trace").innerHTML = `<path d="M${px} ${g.top}V${g.h - g.bottom}" stroke="#708472" stroke-width="1" stroke-dasharray="4 5"/><circle cx="${px}" cy="${py}" r="5" fill="${c.color}" stroke="white" stroke-width="2"/><rect x="${tx}" y="${ty - 22}" width="286" height="29" rx="5" fill="#fff" stroke="#bdcdbb"/><text x="${tx + 9}" y="${ty - 3}" font-family="Arial,sans-serif" font-size="15" fill="#243d2e">${xml(label)}</text>`;
      onRead?.(label);
    };
    element.onpointermove = (e) => {
      if (element.dataset.dragging === "true") return;
      const matrix = element.getScreenCTM();
      if (!matrix) return;
      const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(
        matrix.inverse()
      ), o = getOptions(), g = graphGeometry(o);
      if (p.x < g.left || p.x > g.w - g.right || p.y < g.top || p.y > g.h - g.bottom)
        return;
      show(g.fromX(p.x), p.y, Math.hypot(matrix.a, matrix.b));
    };
    element.onpointerleave = () => {
      const group = element.querySelector("#graph-trace");
      if (group) group.innerHTML = "";
    };
    return show;
  }
  function downloadGraph(options, format = "svg") {
    const source = buildGraph(options).svg;
    return new Promise((resolve, reject) => {
      const save = (blob, ext) => {
        const url2 = URL.createObjectURL(blob), a = document.createElement("a");
        a.href = url2;
        a.download = "grafico-matematico." + ext;
        a.click();
        setTimeout(() => URL.revokeObjectURL(url2), 1e3);
        resolve();
      };
      if (format === "svg") {
        save(new Blob([source], { type: "image/svg+xml;charset=utf-8" }), "svg");
        return;
      }
      const url = URL.createObjectURL(
        new Blob([source], { type: "image/svg+xml;charset=utf-8" })
      ), img = new Image();
      img.onload = () => {
        const canvas = document.createElement("canvas");
        canvas.width = options.widthCm ? cmToPixels(options.widthCm, 300) : options.width;
        canvas.height = options.heightCm ? cmToPixels(options.heightCm, 300) : options.height;
        const ctx = canvas.getContext("2d");
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        URL.revokeObjectURL(url);
        canvas.toBlob(async (blob) => {
          if (!blob) {
            reject(Error("N\xE3o foi poss\xEDvel exportar o PNG."));
            return;
          }
          try {
            save(
              options.widthCm ? new Blob([pngWithDpi(await blob.arrayBuffer(), 300)], {
                type: "image/png"
              }) : blob,
              "png"
            );
          } catch (e) {
            reject(e);
          }
        }, "image/png");
      };
      img.onerror = () => {
        URL.revokeObjectURL(url);
        reject(Error("N\xE3o foi poss\xEDvel gerar a imagem."));
      };
      img.src = url;
    });
  }
  function attachGraphZoom(element, getOptions, apply) {
    const wheel = (e) => {
      if (element.dataset.dragging === "true") {
        e.preventDefault();
        return;
      }
      const matrix = element.getScreenCTM();
      if (!matrix) return;
      e.preventDefault();
      const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(
        matrix.inverse()
      ), o = getOptions(), g = graphGeometry(o);
      const x = g.fromX(Math.max(g.left, Math.min(g.w - g.right, p.x))), y = g.fromY(Math.max(g.top, Math.min(g.h - g.bottom, p.y)));
      const delta = e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? 400 : 1);
      apply(
        zoomWindow(
          o,
          Math.exp(Math.max(-0.5, Math.min(0.5, delta * 15e-4))),
          x,
          y
        )
      );
    };
    element.addEventListener("wheel", wheel, { passive: false });
    return () => element.removeEventListener("wheel", wheel);
  }
  function attachGraphPan(element, getOptions, apply) {
    const pointers = /* @__PURE__ */ new Map();
    let gesture = null;
    const reset = () => {
      if (!pointers.size) {
        gesture = null;
        delete element.dataset.dragging;
        return;
      }
      const matrix = element.getScreenCTM();
      if (!matrix) return;
      const inverse = matrix.inverse();
      const positions = [...pointers.values()].slice(0, 2).map((p) => new DOMPoint(p.x, p.y).matrixTransform(inverse));
      const o = getOptions();
      gesture = {
        inverse,
        positions,
        view: { xmin: o.xmin, xmax: o.xmax, ymin: o.ymin, ymax: o.ymax },
        geometry: graphGeometry(o)
      };
      element.dataset.dragging = "true";
    };
    const down = (e) => {
      if (e.button !== 0 || pointers.size >= 2) return;
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      reset();
      element.setPointerCapture(e.pointerId);
      e.preventDefault();
      const trace = element.querySelector("#graph-trace");
      if (trace) trace.innerHTML = "";
    };
    const move = (e) => {
      if (!gesture || !pointers.has(e.pointerId)) return;
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      const current2 = [...pointers.values()].slice(0, 2).map((p) => new DOMPoint(p.x, p.y).matrixTransform(gesture.inverse));
      apply(
        gestureWindow(gesture.view, gesture.geometry, gesture.positions, current2)
      );
      e.preventDefault();
    };
    const up = (e) => {
      if (!pointers.delete(e.pointerId)) return;
      reset();
      if (element.hasPointerCapture(e.pointerId))
        element.releasePointerCapture(e.pointerId);
    };
    for (const [type, fn] of [
      ["pointerdown", down],
      ["pointermove", move],
      ["pointerup", up],
      ["pointercancel", up],
      ["lostpointercapture", up]
    ])
      element.addEventListener(type, fn);
    return () => {
      pointers.clear();
      delete element.dataset.dragging;
      for (const [type, fn] of [
        ["pointerdown", down],
        ["pointermove", move],
        ["pointerup", up],
        ["pointercancel", up],
        ["lostpointercapture", up]
      ])
        element.removeEventListener(type, fn);
    };
  }

  // outputs/exploracao-matematica/assets/function-explorations-math.js
  function derivativeAt(fn, x) {
    const h = 1e-4 * Math.max(1, Math.abs(x)), y = fn(x), left = (y - fn(x - h)) / h, right = (fn(x + h) - y) / h;
    if (![y, left, right].every(Number.isFinite) || Math.abs(left - right) > 0.01 * Math.max(1, Math.abs(left), Math.abs(right))) throw Error("Derivada indefinida ou n\xE3o confi\xE1vel neste ponto. Escolha outro x.");
    return (fn(x + h / 2) - fn(x - h / 2)) / h;
  }
  function integrate(fn, a, b) {
    if (![a, b].every(Number.isFinite)) throw Error("Informe limites finitos.");
    if (a === b) return { signed: 0, area: 0 };
    const sign = a > b ? -1 : 1, lo = Math.min(a, b), hi = Math.max(a, b);
    const quadrature = (absolute) => {
      const f = (x) => {
        const y = fn(x);
        if (!Number.isFinite(y)) throw Error("A fun\xE7\xE3o n\xE3o est\xE1 definida em todo o intervalo. Divida o intervalo.");
        return absolute ? Math.abs(y) : y;
      };
      const sim = (a2, b2, fa, fm, fb) => (b2 - a2) * (fa + 4 * fm + fb) / 6;
      const step = (a2, b2, fa, fm, fb, whole, tol, depth) => {
        const m = (a2 + b2) / 2, l = f((a2 + m) / 2), r = f((m + b2) / 2), L = sim(a2, m, fa, l, fm), R = sim(m, b2, fm, r, fb), error = L + R - whole;
        if (Math.abs(error) <= 15 * tol) return L + R + error / 15;
        if (!depth) throw Error("A integral n\xE3o convergiu. Verifique singularidades ou reduza o intervalo.");
        return step(a2, m, fa, l, fm, L, tol / 2, depth - 1) + step(m, b2, fm, r, fb, R, tol / 2, depth - 1);
      };
      let sum = 0;
      for (let i = 0; i < 32; i++) {
        const x = lo + (hi - lo) * i / 32, y = lo + (hi - lo) * (i + 1) / 32, fa = f(x), fm = f((x + y) / 2), fb = f(y);
        sum += step(x, y, fa, fm, fb, sim(x, y, fa, fm, fb), 1e-7 / 32, 14);
      }
      return sum;
    };
    return { signed: sign * quadrature(false), area: quadrature(true) };
  }
  function inverseOn(fn, a, b) {
    if (!Number.isFinite(a) || !Number.isFinite(b) || a >= b) throw Error("Use um intervalo da fun\xE7\xE3o original com in\xEDcio menor que o fim.");
    const ys = Array.from({ length: 513 }, (_, i) => fn(a + (b - a) * i / 512));
    if (!ys.every(Number.isFinite)) throw Error("A fun\xE7\xE3o precisa estar definida em todo o intervalo da inversa.");
    const increasing = ys.at(-1) > ys[0];
    if (ys.some((y, i) => i && (increasing ? y <= ys[i - 1] : y >= ys[i - 1]))) throw Error("A fun\xE7\xE3o n\xE3o \xE9 estritamente mon\xF3tona neste intervalo. Restrinja o dom\xEDnio, por exemplo x \u2265 0 para x\xB2.");
    const fnInverse = (y) => {
      if (y < Math.min(ys[0], ys.at(-1)) || y > Math.max(ys[0], ys.at(-1))) return NaN;
      let lo = a, hi = b;
      for (let i = 0; i < 60; i++) {
        const m = (lo + hi) / 2;
        if (fn(m) < y === increasing) lo = m;
        else hi = m;
      }
      return (lo + hi) / 2;
    };
    return { fn: fnInverse, min: Math.min(ys[0], ys.at(-1)), max: Math.max(ys[0], ys.at(-1)) };
  }
  function piecewise(parts) {
    const rows = parts.map((p) => {
      const lo = finiteInput(p.lo), hi = finiteInput(p.hi);
      if (lo >= hi) throw Error("Cada trecho precisa ter in\xEDcio menor que o fim.");
      return { ...p, lo, hi, fn: compileExpression(p.expression) };
    }).sort((a, b) => a.lo - b.lo);
    rows.forEach((p, i) => {
      const prev = rows[i - 1];
      if (prev && (p.lo < prev.hi || p.lo === prev.hi && prev.right && p.left)) throw Error("Os intervalos dos trechos n\xE3o podem se sobrepor, inclusive nas extremidades fechadas.");
    });
    return { rows, fn: (x) => {
      const p = rows.find((p2) => (x > p2.lo || p2.left && x === p2.lo) && (x < p2.hi || p2.right && x === p2.hi));
      return p ? p.fn(x) : NaN;
    } };
  }
  function fourDecimals(value) {
    return (Math.abs(value) < 5e-5 ? 0 : value).toLocaleString("pt-BR", { minimumFractionDigits: 4, maximumFractionDigits: 4, useGrouping: false });
  }

  // outputs/exploracao-matematica/assets/function-explorations.js
  var modes = { none: "S\xF3 gr\xE1fico", transform: "Transforma\xE7\xF5es", compose: "Composta", inverse: "Inversa", pieces: "Por partes", tangent: "Derivada e tangente", integral: "Integral e \xE1rea" };
  function mountExplorations({ svg, redraw, free, settings, onSettings }) {
    const desktop = matchMedia("(min-width: 901px) and (pointer: fine)");
    const panel = document.createElement("section");
    panel.className = "function-experiments";
    panel.setAttribute("aria-label", "Explora\xE7\xF5es de fun\xE7\xF5es");
    panel.innerHTML = `<div class="exploration-heading"><label for="exploration-mode">Explorar<select id="exploration-mode">${Object.entries(modes).map(([v2, t]) => `<option value="${v2}">${t}</option>`).join("")}</select></label><label for="exploration-source">Curva selecionada<select id="exploration-source"></select></label><span class="exploration-hint">Clique perto de uma curva para selecion\xE1-la.</span></div><div class="exploration-fields"></div><div class="composition-formula" role="status" aria-label="Resultado da composta" hidden></div><div class="exploration-legend" aria-label="Curvas da explora\xE7\xE3o"></div><p class="exploration-result" role="status"></p>`;
    const nav = document.createElement("nav");
    nav.className = "exploration-shortcuts";
    nav.setAttribute("aria-label", "Escolher explora\xE7\xE3o");
    nav.innerHTML = Object.entries(modes).map(([key, label]) => `<button type="button" data-mode="${key}" aria-pressed="false">${label}</button>`).join("") + '<button type="button" class="sidebar-toggle" aria-controls="lab-controls" aria-expanded="true">Recolher painel</button>';
    const stage = document.querySelector(".function-lab .stage-column");
    const lab = document.querySelector(".function-lab"), controls = document.querySelector("#lab-controls");
    let collapsed = false, origin = null, comparison2 = null, actionRow = null;
    const toggle = nav.querySelector(".sidebar-toggle");
    toggle.onclick = (e) => {
      e.stopPropagation();
      collapsed = !collapsed;
      sidebar();
      toggle.focus();
    };
    function sidebar() {
      lab.classList.toggle("sidebar-collapsed", desktop.matches && collapsed);
      toggle.textContent = collapsed ? "Mostrar painel" : "Recolher painel";
      toggle.setAttribute("aria-expanded", String(!collapsed));
    }
    function compact() {
      var _a;
      const familyLabel = controls.querySelector('label[for="family"]>span');
      if (familyLabel) familyLabel.textContent = desktop.matches ? "Fam\xEDlia" : "Fam\xEDlia da fun\xE7\xE3o";
      const syntax = controls.querySelector(".syntax-help p");
      if (syntax) {
        (_a = syntax.dataset).originalText ?? (_a.originalText = syntax.textContent);
        syntax.textContent = desktop.matches ? "Use x^2 ou LaTeX: \\frac{x}{2}, \\sqrt{x}, x^{2}, \\sin(x) e \\pi. Confirme com Enter. Dom\xEDnio vazio mant\xE9m o dom\xEDnio natural." : syntax.dataset.originalText;
      }
      if (!desktop.matches) {
        for (const box of [origin, comparison2]) if (box) box.replaceWith(...Array.from(box.children).slice(1));
        origin = comparison2 = null;
        return;
      }
      controls.querySelectorAll(".expression-field input").forEach(bindExpressionPreview);
      stage.querySelectorAll(".plot-curve-chip").forEach((chip) => {
        if (chip.nextElementSibling?.classList.contains("base-curve-style")) return;
        const select2 = document.createElement("select");
        select2.className = "base-curve-style";
        const key = `base-${chip.dataset.color}`;
        select2.setAttribute("aria-label", `Tra\xE7o de ${chip.textContent.trim()}`);
        select2.innerHTML = styleOptions(styles[key] || ["solid", "dashed", "dotted"][Number(chip.dataset.color) % 3]);
        select2.onchange = () => {
          styles[key] = select2.value;
          persist();
          redraw();
        };
        chip.after(select2);
      });
      if (free || origin) return;
      const end = controls.querySelector(".comparisons"), items = [];
      for (const el of Array.from(controls.children)) {
        if (el === end) break;
        if (el !== panel) items.push(el);
      }
      origin = document.createElement("details");
      origin.className = "origin-disclosure";
      origin.open = mode === "none";
      origin.innerHTML = "<summary>Fun\xE7\xE3o de origem</summary>";
      controls.prepend(origin);
      origin.append(...items);
      if (end) {
        comparison2 = document.createElement("details");
        comparison2.className = "comparison-disclosure";
        comparison2.innerHTML = "<summary>Comparar fun\xE7\xF5es</summary>";
        end.before(comparison2);
        comparison2.append(end);
      }
    }
    function place() {
      compact();
      sidebar();
      if (desktop.matches) stage.querySelector(".plot-toolbar")?.append(toggle);
      else nav.append(toggle);
      if (desktop.matches && !actionRow) {
        const toolbar = stage.querySelector(".function-view-toolbar"), exports = stage.querySelector(".export-toolbar");
        if (toolbar && exports) {
          actionRow = document.createElement("div");
          actionRow.className = "function-view-actions";
          toolbar.before(actionRow);
          actionRow.append(toolbar, exports);
        }
      }
      if (!desktop.matches && actionRow) {
        actionRow.replaceWith(...actionRow.children);
        actionRow = null;
      }
      if (!desktop.matches) {
        panel.remove();
        nav.remove();
        return;
      }
      if (stage.classList.contains("expanded-visual")) {
        stage.prepend(nav);
        nav.after(panel);
      } else {
        document.querySelector(".function-lab .workspace").before(nav);
        document.querySelector("#lab-controls").prepend(panel);
      }
    }
    const placement = new MutationObserver(place);
    placement.observe(stage, { attributes: true, attributeFilter: ["class"] });
    const fields = panel.querySelector(".exploration-fields"), result = panel.querySelector(".exploration-result"), source = panel.querySelector("#exploration-source");
    const config = explorationState(settings);
    let mode = config.mode, selected = config.selected, bases = [], current2 = null, start = null, drag = null, selectedByUser = selected !== null;
    const colors3 = config.colors, visibility = config.visibility, styles = config.styles;
    const values = config.values;
    let parts = config.parts;
    const persist = () => onSettings?.({ mode, selected, colors: { ...colors3 }, visibility: { ...visibility }, styles: { ...styles }, values: { ...values }, parts: parts.map((p) => ({ ...p })) });
    panel.querySelector("#exploration-mode").value = mode;
    const numeric2 = (key, label, min, max, step = "any") => `<label>${label}<input data-key="${key}" type="number" value="${values[key]}" step="${step}" ${min !== void 0 ? `min="${min}" max="${max}"` : ""}></label>`;
    const slider = (key, label, min, max, step = 0.1) => `<label class="exploration-range"><span>${label}</span><input data-key="${key}" type="range" aria-label="${label}" value="${values[key]}" min="${min}" max="${max}" step="${step}"><output data-value="${key}">${values[key]}</output></label>`;
    const transformControl = (key, label, min, max) => `<div class="transform-control"><div class="transform-control-heading"><label for="transform-${key}"><b>${key}</b><span${["a", "b"].includes(key) ? ' class="visually-hidden"' : ""}>${label}</span></label><input id="transform-${key}" data-key="${key}" type="number" step="any" min="${min}" max="${max}" value="${values[key]}" aria-label="Valor de ${key} \xB7 ${label}"></div><input data-key="${key}" type="range" min="${min}" max="${max}" step="0.1" value="${values[key]}" aria-label="Ajustar ${key} \xB7 ${label}"></div>`;
    function styleOptions(value) {
      return [["solid", "Cont\xEDnuo"], ["dashed", "Tracejado"], ["dotted", "Pontilhado"]].map(([key, label]) => `<option value="${key}" ${value === key ? "selected" : ""}>${label}</option>`).join("");
    }
    const dashFor = { solid: "", dashed: "9 5", dotted: "1 5" };
    function form() {
      panel.classList.toggle("derivative-exploration", mode === "tangent");
      panel.classList.toggle("transform-exploration", mode === "transform");
      panel.classList.toggle("piecewise-exploration", mode === "pieces");
      panel.classList.toggle("integral-exploration", mode === "integral");
      panel.classList.toggle("composition-exploration", mode === "compose");
      panel.classList.toggle("inverse-exploration", mode === "inverse");
      nav.querySelectorAll("[data-mode]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.mode === mode)));
      fields.innerHTML = mode === "transform" ? `${transformControl("a", "Escala vertical", -4, 4)}${transformControl("b", "Escala horizontal", -4, 4)}${transformControl("h", "Deslocamento horizontal", -10, 10)}${transformControl("k", "Deslocamento vertical", -10, 10)}<button type="button" data-reset>Restaurar transforma\xE7\xE3o</button>` : mode === "tangent" ? `${numeric2("x", "Ponto x")}${numeric2("delta", "\u0394x da secante")}<label class="check"><input type="checkbox" data-derivative ${values.showDerivative ? "checked" : ""}> Mostrar curva da derivada</label>` : mode === "integral" ? `${numeric2("lo", "Limite inicial")}${numeric2("hi", "Limite final")}${slider("n", "Ret\xE2ngulos de ponto m\xE9dio", 2, 100, 1)}` : mode === "pieces" ? `${parts.map((p, i) => `<div class="piece-editor" data-piece="${i}"><div class="piece-heading"><strong>Trecho ${i + 1}</strong><button type="button" data-remove="${i}" aria-label="Remover trecho ${i + 1}" ${parts.length === 1 ? "disabled" : ""}>Remover</button></div><label class="piece-expression">Express\xE3o ${i + 1}<input data-part="expression" value="${xml(p.expression)}" maxlength="240"></label><label class="piece-bound">In\xEDcio<input type="number" data-part="lo" value="${p.lo}" step="any" aria-label="In\xEDcio do trecho ${i + 1}"></label><label class="piece-bound">Fim<input type="number" data-part="hi" value="${p.hi}" step="any" aria-label="Fim do trecho ${i + 1}"></label><label class="check"><input type="checkbox" data-part="left" ${p.left ? "checked" : ""}> Fechar in\xEDcio</label><label class="check"><input type="checkbox" data-part="right" ${p.right ? "checked" : ""}> Fechar fim</label></div>`).join("")}<button type="button" data-add ${parts.length >= 5 ? "disabled" : ""}>Adicionar trecho</button>` : mode === "compose" ? `<label>g(x)<input data-key="expression" value="${xml(values.expression)}" maxlength="240" spellcheck="false"></label>${numeric2("composeX", "Ponto de avalia\xE7\xE3o x")}<label>Composta<select data-key="order"><option value="fg">f(g(x))</option><option value="gf" ${values.order === "gf" ? "selected" : ""}>g(f(x))</option><option value="both" ${values.order === "both" ? "selected" : ""}>Comparar as duas</option></select></label>` : mode === "inverse" ? `${numeric2("inverseLo", "In\xEDcio do dom\xEDnio original")}${numeric2("inverseHi", "Fim do dom\xEDnio original")}` : "";
      fields.querySelectorAll("[data-part=expression],[data-key=expression]").forEach(bindExpressionPreview);
    }
    function sync() {
      panel.hidden = !desktop.matches;
      place();
      redraw();
    }
    panel.querySelector("#exploration-mode").onchange = (e) => {
      mode = e.target.value;
      form();
      persist();
      redraw();
    };
    nav.onclick = (e) => {
      if (e.target.closest(".sidebar-toggle")) {
        collapsed = !collapsed;
        sidebar();
        if (collapsed) toggle.focus();
        return;
      }
      const button2 = e.target.closest("[data-mode]");
      if (!button2) return;
      mode = button2.dataset.mode;
      collapsed = false;
      sidebar();
      controls.scrollTop = 0;
      if (origin) origin.open = mode === "none";
      panel.querySelector("#exploration-mode").value = mode;
      form();
      persist();
      redraw();
    };
    source.onchange = () => choose2(Number(source.value));
    panel.addEventListener("input", (e) => {
      const el = e.target;
      if (!el.dataset.key && !el.dataset.part && !el.hasAttribute("data-derivative")) return;
      if (el.type === "number" && (el.value === "" || el.validity.badInput)) return;
      if (el.dataset.key) {
        const key = el.dataset.key;
        values[key] = key === "expression" && desktop.matches ? latexExpression(el.value) : ["expression", "order"].includes(key) ? el.value : Number(el.value);
        panel.querySelector(`[data-value="${key}"]`)?.replaceChildren(document.createTextNode(el.value));
        panel.querySelectorAll(`input[data-key="${key}"]`).forEach((other) => {
          if (other !== el) other.value = el.value;
        });
      }
      if (el.dataset.part) {
        const part = parts[+el.closest("[data-piece]").dataset.piece];
        part[el.dataset.part] = el.dataset.part === "expression" && desktop.matches ? latexExpression(el.value) : el.type === "checkbox" ? el.checked : el.type === "number" ? Number(el.value) : el.value;
      }
      if (el.hasAttribute("data-derivative")) values.showDerivative = el.checked;
      persist();
      redraw();
    });
    panel.addEventListener("change", (e) => {
      const styleKey = e.target.dataset.explorationStyle;
      if (styleKey) {
        styles[styleKey] = e.target.value;
        persist();
        redraw();
        return;
      }
      const visibleKey = e.target.dataset.explorationVisible;
      if (visibleKey) {
        visibility[visibleKey] = e.target.checked;
        persist();
        redraw();
        panel.querySelector(`[data-exploration-visible="${visibleKey}"]`)?.focus({ preventScroll: true });
        return;
      }
      const key = e.target.dataset.explorationColor;
      if (key && /^#[0-9a-f]{6}$/i.test(e.target.value)) {
        colors3[key] = e.target.value;
        persist();
        redraw();
      }
    });
    panel.addEventListener("keydown", (e) => {
      const el = e.target;
      if (e.isComposing || e.key !== "Enter" || el.tagName !== "INPUT" || ["range", "checkbox"].includes(el.type)) return;
      e.preventDefault();
      if (el.type === "number" && (el.value === "" || !el.checkValidity())) {
        el.reportValidity();
        return;
      }
      if (el.type === "number" && (["x", "delta", "composeX"].includes(el.dataset.key) || mode === "integral" && ["lo", "hi"].includes(el.dataset.key))) el.value = Number(el.value).toFixed(4);
      el.dispatchEvent(new Event("input", { bubbles: true }));
      el.blur();
    });
    panel.addEventListener("click", (e) => {
      const b = e.target.closest("button");
      if (!b) return;
      if (b.hasAttribute("data-reset")) Object.assign(values, { a: 1, b: 1, h: 0, k: 0 });
      else if (b.hasAttribute("data-add")) {
        const lo = Number(parts.at(-1).hi);
        parts.push({ expression: "x", lo, hi: lo + 5, left: !parts.at(-1).right, right: true });
      } else if (b.dataset.remove !== void 0) parts.splice(+b.dataset.remove, 1);
      else return;
      form();
      persist();
      redraw();
    });
    function choose2(id) {
      selected = id;
      selectedByUser = true;
      persist();
      redraw();
      if (collapsed) return;
      if (origin && id === 0 && !free) origin.open = true;
      else if (comparison2) comparison2.open = true;
      const input = document.querySelector(id === 0 && !free ? "#value-a" : `#expression-${id - (free ? 0 : 1)}`);
      input?.focus({ preventScroll: true });
      input?.scrollIntoView({ block: "nearest" });
    }
    function decorate(o) {
      current2 = o;
      bases = o.curves.filter((c) => c.sourceIndex !== void 0);
      if (!desktop.matches) {
        panel.hidden = true;
        return o;
      }
      o.curves = o.curves.map((c) => styles[`base-${c.sourceIndex}`] ? { ...c, dash: dashFor[styles[`base-${c.sourceIndex}`]] } : c);
      panel.hidden = false;
      const selectedCurve = bases.find((c) => c.sourceIndex === selected) || bases[0];
      selected = selectedCurve?.sourceIndex ?? null;
      const choice2 = bases.map((c) => `<option value="${c.sourceIndex}" ${c === selectedCurve ? "selected" : ""}>${xml(c.label)}</option>`).join("");
      if (source.innerHTML !== choice2) source.innerHTML = choice2;
      source.disabled = !bases.length;
      document.querySelectorAll(".expression-row,.main-equation").forEach((el) => el.classList.remove("selected-expression"));
      if (selectedByUser) {
        const input = document.querySelector(selected === 0 && !free ? ".main-equation" : `#expression-${selected - (free ? 0 : 1)}`);
        (input?.closest(".expression-row") || input)?.classList.add("selected-expression");
      }
      o = { ...o, curves: o.curves.map((c) => ({ ...c, selected: selectedByUser && c === selectedCurve })), points: [...o.points || []], graphMarks: [], shading: [] };
      result.classList.remove("error");
      result.textContent = "";
      const formula = panel.querySelector(".composition-formula");
      formula.hidden = true;
      formula.replaceChildren();
      panel.querySelector(".exploration-legend").innerHTML = "";
      stage.querySelectorAll(".base-curve-style").forEach((select2) => {
        const key = `base-${select2.previousElementSibling.dataset.color}`;
        if (styles[key]) select2.value = styles[key];
      });
      if (mode === "none") return o;
      try {
        if (!selectedCurve && mode !== "pieces") throw Error("Mostre uma fun\xE7\xE3o v\xE1lida para iniciar a explora\xE7\xE3o.");
        const fn = (x) => x < (selectedCurve?.domainMin ?? -Infinity) || x > (selectedCurve?.domainMax ?? Infinity) ? NaN : selectedCurve.fn(x);
        let lastCurveKey = "";
        const add2 = (fn2, name, color = "#8b2de2", extra = {}) => {
          lastCurveKey = extra.visibilityKey || `${mode}-${o.curves.filter((c) => c.sourceIndex === void 0).length}`;
          o.curves.push({ fn: fn2, name, label: name, color, visibilityKey: lastCurveKey, ...extra });
        };
        const mark = (x, y, open = false, color = "#8b2de2", label = "") => {
          if (Number.isFinite(y)) o.graphMarks.push({ x, y, open, color, label, visibilityKey: lastCurveKey });
        };
        if (mode === "transform") {
          const { a, b, h, k } = values;
          add2((x) => a * fn(b * (x - h)) + k, "Transformada");
        } else if (mode === "tangent") {
          const { x, delta } = values, y = fn(x), m = derivativeAt(fn, x);
          add2((t) => y + m * (t - x), "Tangente", "#e85d04");
          mark(x, y, false, "#e85d04", "T");
          let average = "Indefinida: use \u0394x diferente de zero e um segundo ponto no dom\xEDnio.";
          if (delta !== 0 && Number.isFinite(fn(x + delta))) {
            const sec = (fn(x + delta) - y) / delta;
            add2((t) => y + sec * (t - x), "Secante", "#007fbd");
            mark(x + delta, fn(x + delta));
            average = fourDecimals(sec);
          }
          if (values.showDerivative) add2((t) => {
            try {
              return derivativeAt(fn, t);
            } catch {
              return NaN;
            }
          }, "Derivada num\xE9rica");
          result.innerHTML = `<span class="derivative-label">Derivada</span><strong class="derivative-value">f\u2032(${fourDecimals(x)}) \u2248 ${fourDecimals(m)}</strong><span class="derivative-label">Tangente</span><span class="tangent-equation">T(x) = ${fourDecimals(m)}x ${y - m * x < 0 ? "\u2212" : "+"} ${fourDecimals(Math.abs(y - m * x))}</span><span class="derivative-label">Taxa m\xE9dia</span><strong class="derivative-value">${average}</strong>`;
        } else if (mode === "integral") {
          const { lo, hi, n } = values, { signed, area } = integrate(fn, lo, hi);
          const count = Math.max(2, Math.min(100, Math.round(n))), a = Math.min(lo, hi), b = Math.max(lo, hi), dx = (b - a) / count;
          let midpoint = 0;
          for (let i = 0; i < count; i++) {
            const x = a + i * dx, y = fn(x + dx / 2);
            midpoint += y * dx;
            o.shading.push({ points: [[x, 0], [x, y], [x + dx, y], [x + dx, 0]], color: y >= 0 ? "#3e7495" : "#e85d04" });
          }
          o.guides = [...o.guides || [], { axis: "x", value: lo }, { axis: "x", value: hi }];
          result.innerHTML = `<span class="integral-label">Integral com sinal</span><strong class="integral-value">\u2248 ${fourDecimals(signed)}</strong><span class="integral-label">\xC1rea geom\xE9trica</span><strong class="integral-value">\u2248 ${fourDecimals(area)}</strong><span class="integral-label">Soma (${count} ret\xE2ngulos)</span><strong class="integral-value">\u2248 ${fourDecimals(lo > hi ? -midpoint : midpoint)}</strong><span class="integral-note">Aproxima\xE7\xF5es num\xE9ricas \xB7 ponto m\xE9dio</span>`;
        } else if (mode === "pieces") {
          const p = piecewise(parts);
          for (const row of p.rows) {
            add2((x) => (x > row.lo || row.left && x === row.lo) && (x < row.hi || row.right && x === row.hi) ? row.fn(x) : NaN, `P(x): ${row.expression}`);
            mark(row.lo, row.fn(row.lo), !row.left);
            mark(row.hi, row.fn(row.hi), !row.right);
          }
          result.textContent = "P(x) re\xFAne os trechos. C\xEDrculo vazio: extremidade exclu\xEDda; preenchido: inclu\xEDda.";
        } else if (mode === "compose") {
          const g = compileExpression(values.expression);
          add2(g, "g(x)", "#e40046", { visibilityKey: "compose-aux" });
          if (values.order !== "gf") add2((x) => fn(g(x)), "f(g(x))", "#8b2de2", { visibilityKey: "compose-fg" });
          if (values.order !== "fg") add2((x) => g(fn(x)), "g(f(x))", "#e85d04", { visibilityKey: "compose-gf" });
          result.innerHTML = `<span class="relation-label">Composta</span><strong>${values.order === "both" ? "f(g(x)) e g(f(x))" : values.order === "gf" ? "g(f(x))" : "f(g(x))"}</strong><span class="relation-label">Ponto x</span><strong>${fourDecimals(values.composeX)}</strong>${values.order !== "gf" ? `<span class="relation-label">f(g(x))</span><strong>\u2248 ${Number.isFinite(fn(g(values.composeX))) ? fourDecimals(fn(g(values.composeX))) : "indefinida"}</strong>` : ""}${values.order !== "fg" ? `<span class="relation-label">g(f(x))</span><strong>\u2248 ${Number.isFinite(g(fn(values.composeX))) ? fourDecimals(g(fn(values.composeX))) : "indefinida"}</strong>` : ""}`;
          formula.hidden = false;
          for (const order of values.order === "both" ? ["fg", "gf"] : [values.order]) {
            const row = document.createElement("div"), name = document.createElement("span");
            name.textContent = order === "gf" ? "g(f(x)) =" : "f(g(x)) =";
            row.append(name);
            try {
              const expression = document.createElement("span");
              expression.innerHTML = compositionPreview(selectedCurve.formulaExpression || selectedCurve.label, values.expression, order, selectedCurve.formulaParameters);
              row.append(expression);
            } catch {
              row.append(document.createTextNode(order === "gf" ? "g(f(x))" : "f(g(x))"));
            }
            formula.append(row);
          }
        } else if (mode === "inverse") {
          const inv = inverseOn(fn, values.inverseLo, values.inverseHi);
          o.curves = o.curves.map((c) => c.sourceIndex === selected ? { ...c, fn: (x) => x < values.inverseLo || x > values.inverseHi ? NaN : fn(x) } : c);
          add2(inv.fn, "Inversa num\xE9rica");
          add2((x) => x, "y = x", "#007fbd");
          result.innerHTML = `<span class="relation-label">Dom\xEDnio de f</span><strong>[${fourDecimals(values.inverseLo)}; ${fourDecimals(values.inverseHi)}]</strong><span class="relation-label">Dom\xEDnio de f\u207B\xB9</span><strong>[${fourDecimals(inv.min)}; ${fourDecimals(inv.max)}]</strong><span class="relation-note">Inversa num\xE9rica aproximada. Monotonicidade verificada por amostragem.</span>`;
        }
      } catch (e) {
        result.textContent = e.message;
        result.classList.add("error");
      }
      const extras = o.curves.filter((c) => c.sourceIndex === void 0);
      extras.forEach((c, i) => {
        if (styles[c.visibilityKey]) c.dash = dashFor[styles[c.visibilityKey]];
        const color = colors3[`${mode}-${i}`];
        if (color) {
          for (const mark of o.graphMarks || []) if (mark.color === c.color) mark.color = color;
          c.color = color;
        }
      });
      panel.querySelector(".exploration-legend").innerHTML = extras.map((c, i) => `<div class="exploration-curve-option"><label class="exploration-visible"><input type="checkbox" data-exploration-visible="${xml(c.visibilityKey)}" ${visibility[c.visibilityKey] !== false ? "checked" : ""} aria-label="Mostrar ${xml(c.label)}"><span>${xml(c.label)}</span></label><input class="exploration-color-input" type="color" value="${xml(c.color)}" data-exploration-color="${mode}-${i}" aria-label="Cor de ${xml(c.label)}" title="Alterar cor de ${xml(c.label)}"><select class="exploration-style" data-exploration-style="${xml(c.visibilityKey)}" aria-label="Tra\xE7o de ${xml(c.label)}">${styleOptions(styles[c.visibilityKey] || ["solid", "dashed", "dotted"][(bases.length + i) % 3])}</select></div>`).join("");
      o.curves = o.curves.filter((c) => visibility[c.visibilityKey] !== false);
      o.graphMarks = o.graphMarks.filter((mark) => visibility[mark.visibilityKey] !== false);
      return o;
    }
    function point(e) {
      const m = svg.getScreenCTM();
      return m ? new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse()) : null;
    }
    function down(e) {
      if (!desktop.matches || e.button !== 0) return;
      start = { x: e.clientX, y: e.clientY };
      const p = point(e);
      if (!p || !current2) return;
      const g = graphGeometry(current2);
      if (mode === "tangent" && Math.hypot(p.x - g.X(values.x), p.y - g.Y(bases.find((c) => c.sourceIndex === selected)?.fn(values.x))) < 12) drag = "x";
      if (mode === "integral") {
        if (Math.abs(p.x - g.X(values.lo)) < 10) drag = "lo";
        else if (Math.abs(p.x - g.X(values.hi)) < 10) drag = "hi";
      }
      if (drag) {
        e.stopImmediatePropagation();
        e.preventDefault();
        svg.setPointerCapture(e.pointerId);
        svg.dataset.dragging = "true";
      }
    }
    function move(e) {
      if (!drag) return;
      e.stopImmediatePropagation();
      e.preventDefault();
      const p = point(e), g = graphGeometry(current2);
      values[drag] = current2.xmin + (p.x - g.left) / g.W * (current2.xmax - current2.xmin);
      const el = fields.querySelector(`[data-key="${drag}"]`);
      if (el) el.value = Number(values[drag].toFixed(4));
      persist();
      redraw();
    }
    function up(e) {
      if (drag) {
        drag = null;
        svg.dataset.dragging = "false";
        if (svg.hasPointerCapture(e.pointerId)) svg.releasePointerCapture(e.pointerId);
        e.stopImmediatePropagation();
        return;
      }
      if (!desktop.matches || !start || Math.hypot(e.clientX - start.x, e.clientY - start.y) > 5) return;
      start = null;
      const p = point(e), g = graphGeometry(current2), x = current2.xmin + (p.x - g.left) / g.W * (current2.xmax - current2.xmin);
      if (x < current2.xmin || x > current2.xmax) return;
      const nearest = bases.map((c) => ({ c, d: Math.abs(g.Y(c.fn(x)) - p.y) })).filter((v2) => Number.isFinite(v2.d)).sort((a, b) => a.d - b.d)[0];
      if (nearest && nearest.d < 14) choose2(nearest.c.sourceIndex);
    }
    const cancel = () => {
      drag = null;
      start = null;
      svg.dataset.dragging = "false";
    };
    svg.addEventListener("pointercancel", cancel, true);
    const resize = () => {
      if (!desktop.matches) {
        drag = null;
        document.querySelectorAll(".selected-expression").forEach((el) => el.classList.remove("selected-expression"));
      }
      sync();
    };
    desktop.addEventListener("change", resize);
    for (const [type, fn] of [["pointerdown", down], ["pointermove", move], ["pointerup", up]]) svg.addEventListener(type, fn, true);
    form();
    place();
    return { decorate, cleanup() {
      lab.classList.remove("sidebar-collapsed");
      placement.disconnect();
      nav.remove();
      if (actionRow) actionRow.replaceWith(...actionRow.children);
      svg.removeEventListener("pointercancel", cancel, true);
      desktop.removeEventListener("change", resize);
      for (const [type, fn] of [["pointerdown", down], ["pointermove", move], ["pointerup", up]]) svg.removeEventListener(type, fn, true);
      panel.remove();
    } };
  }

  // outputs/exploracao-matematica/assets/functions-ar-model.js
  function graphARScene(options) {
    const { xmin, xmax, ymin, ymax } = options;
    if (![xmin, xmax, ymin, ymax].every(Number.isFinite) || xmin >= xmax || ymin >= ymax)
      throw Error("A janela do gr\xE1fico n\xE3o \xE9 v\xE1lida para AR.");
    const g = graphGeometry(options), scale2 = 0.8 / Math.max(g.W, g.H), groups = [];
    const point = (x, y, z = 0) => [(x - g.left - g.W / 2) * scale2, (g.top + g.H - y) * scale2, z];
    function group(name, color) {
      const lines = [];
      groups.push({ name, color, lines });
      return (a, b, radius = 8e-4) => {
        if (Math.hypot(...a.map((v2, i) => v2 - b[i])) > 1e-8) lines.push({ a, b, radius });
      };
    }
    function clip(a, b) {
      const dx = b[0] - a[0], dy = b[1] - a[1];
      let lo = 0, hi = 1;
      const ps = [-dx, dx, -dy, dy], qs = [a[0] - g.left, g.left + g.W - a[0], a[1] - g.top, g.top + g.H - a[1]];
      for (let i = 0; i < 4; i++) {
        if (Math.abs(ps[i]) < 1e-12) {
          if (qs[i] < 0) return null;
        } else {
          const t = qs[i] / ps[i];
          if (ps[i] < 0) lo = Math.max(lo, t);
          else hi = Math.min(hi, t);
          if (lo > hi) return null;
        }
      }
      return [[a[0] + lo * dx, a[1] + lo * dy], [a[0] + hi * dx, a[1] + hi * dy]];
    }
    let visible = 0;
    for (const curve of options.curves || []) {
      const line = group(curve.label || curve.name || "Fun\xE7\xE3o", curve.color);
      const fn = (x) => x < (curve.domainMin ?? -Infinity) || x > (curve.domainMax ?? Infinity) ? NaN : curve.fn(x);
      const path = curvePath(fn, options, curve.breaks || []);
      let last = null;
      for (const match of path.matchAll(/([ML])(-?[\d.]+),(-?[\d.]+)/g)) {
        const next = [+match[2], +match[3]];
        if (match[1] === "L" && last) {
          const segment = clip(last, next);
          if (segment) line(point(...segment[0], 2e-3), point(...segment[1], 2e-3), 14e-4);
        }
        last = next;
      }
      if (groups.at(-1).lines.length) visible++;
    }
    if (!visible) throw Error("Nenhuma curva vis\xEDvel nesta janela. Ative uma fun\xE7\xE3o ou ajuste o zoom e tente novamente.");
    const grid = group("Malha", "#c7d1ca"), axis = group("Eixos e valores", "#344c43");
    const step = (span) => {
      const p = 10 ** Math.floor(Math.log10(span / 8));
      return [1, 2, 2.5, 5, 10].map((v2) => v2 * p).find((v2) => v2 >= span / 8);
    };
    const ticks = (min, max) => {
      const d = step(max - min), out = [];
      for (let n = Math.ceil(min / d); n * d <= max + d * 1e-7 && out.length < 20; n++) out.push(Math.abs(n * d) < d * 1e-8 ? 0 : n * d);
      return out;
    };
    const axisX = g.X(Math.max(xmin, Math.min(xmax, 0))), axisY = g.Y(Math.max(ymin, Math.min(ymax, 0)));
    const glyphs = { 0: [[[0, 0], [1, 0], [1, 2], [0, 2], [0, 0]]], 1: [[[0.2, 1.6], [0.6, 2], [0.6, 0]]], 2: [[[0, 2], [1, 2], [1, 1], [0, 1], [0, 0], [1, 0]]], 3: [[[0, 2], [1, 2], [1, 0], [0, 0]], [[0, 1], [1, 1]]], 4: [[[0, 2], [0, 1], [1, 1]], [[1, 2], [1, 0]]], 5: [[[1, 2], [0, 2], [0, 1], [1, 1], [1, 0], [0, 0]]], 6: [[[1, 2], [0, 2], [0, 0], [1, 0], [1, 1], [0, 1]]], 7: [[[0, 2], [1, 2], [0.2, 0]]], 8: [[[0, 1], [0, 2], [1, 2], [1, 0], [0, 0], [0, 1], [1, 1]]], 9: [[[1, 1], [0, 1], [0, 2], [1, 2], [1, 0], [0, 0]]], "-": [[[0, 1], [1, 1]]], ".": [[[0.4, 0], [0.5, 0]]], x: [[[0, 0], [1, 2]], [[0, 2], [1, 0]]], y: [[[0, 2], [0.5, 1], [1, 2]], [[0.5, 1], [0.5, 0]]], e: [[[1, 2], [0, 2], [0, 0], [1, 0]], [[0, 1], [0.8, 1]]], "+": [[[0, 1], [1, 1]], [[0.5, 0.4], [0.5, 1.6]]] };
    function label(text, x, y) {
      const unit4 = 3.6, origin = x - text.length * unit4 * 0.8;
      for (const [i, char] of [...text].entries()) for (const path of glyphs[char] || []) for (let j = 1; j < path.length; j++) {
        const at = (p) => point(origin + (i * 1.6 + p[0]) * unit4, y - p[1] * unit4, 1e-3);
        axis(at(path[j - 1]), at(path[j]), 45e-5);
      }
    }
    const number2 = (n) => Math.abs(n) >= 1e4 || n !== 0 && Math.abs(n) < 1e-3 ? n.toExponential(0) : String(+n.toFixed(4));
    for (const x of ticks(xmin, xmax)) {
      const px = g.X(x);
      if (options.grid !== false && x !== 0) grid(point(px, g.top, -1e-3), point(px, g.top + g.H, -1e-3), 35e-5);
      axis(point(px, axisY - 3), point(px, axisY + 3), 6e-4);
      if (x !== 0) label(number2(x), px, axisY + 16);
    }
    for (const y of ticks(ymin, ymax)) {
      const py = g.Y(y);
      if (options.grid !== false && y !== 0) grid(point(g.left, py, -1e-3), point(g.left + g.W, py, -1e-3), 35e-5);
      axis(point(axisX - 3, py), point(axisX + 3, py), 6e-4);
      if (y !== 0) label(number2(y), axisX - 18, py + 4);
    }
    axis(point(g.left, axisY), point(g.left + g.W, axisY));
    axis(point(axisX, g.top), point(axisX, g.top + g.H));
    for (const dy of [-4, 4]) axis(point(g.left + g.W - 8, axisY + dy), point(g.left + g.W, axisY));
    for (const dx of [-4, 4]) axis(point(axisX + dx, g.top + 8), point(axisX, g.top));
    label("x", g.left + g.W + 12, axisY + 4);
    label("y", axisX, g.top - 8);
    return { name: "Gr\xE1fico de fun\xE7\xF5es", groups: groups.filter((g2) => g2.lines.length) };
  }
  function graphARPose(pose = {}) {
    const finite = (value, fallback) => value !== null && value !== "" && Number.isFinite(Number(value)) ? Number(value) : fallback;
    return { tilt: Math.max(0, Math.min(90, finite(pose.tilt, 90))), height: Math.max(0, Math.min(1.5, finite(pose.height, 0))) };
  }
  function graphGLB(options, requestedPose = {}) {
    const scene = graphARScene(options), pose = graphARPose(requestedPose), angle = (pose.tilt - 90) * Math.PI / 180, c = Math.cos(angle), s = Math.sin(angle);
    const rotate = (p) => [p[0], p[1] * c - p[2] * s, p[1] * s + p[2] * c];
    const meshes = [];
    let floor = Infinity;
    for (const group of scene.groups) {
      const positions = [], normals = [];
      for (const { a, b, radius } of group.lines) {
        const dx = b[0] - a[0], dy = b[1] - a[1], length = Math.hypot(dx, dy), u = [-dy / length, dx / length, 0];
        const radial = (i) => [u[0] * Math.cos(i * Math.PI / 3), u[1] * Math.cos(i * Math.PI / 3), Math.sin(i * Math.PI / 3)];
        for (let i = 0; i < 6; i++) {
          const n = radial(i), m = radial(i + 1);
          for (const [p, normal] of [[a, n], [b, m], [b, n], [a, n], [a, m], [b, m]]) {
            const q = rotate(p.map((v2, k) => v2 + normal[k] * radius));
            positions.push(...q);
            normals.push(...rotate(normal));
            floor = Math.min(floor, q[1]);
          }
        }
      }
      meshes.push({ ...group, positions, normals });
    }
    for (const mesh2 of meshes) for (let i = 1; i < mesh2.positions.length; i += 3) mesh2.positions[i] += pose.height - floor;
    if (pose.height > 0) {
      const positions = [], normals = [];
      for (const [x, z] of [[0.015, 2e-3], [2e-3, 0.015]]) for (const p of [[-x, 0, -z], [x, 0, z], [x, 0, -z], [-x, 0, -z], [-x, 0, z], [x, 0, z]]) {
        positions.push(...p);
        normals.push(0, 1, 0);
      }
      meshes.push({ name: "Refer\xEAncia da superf\xEDcie", color: "#65716b", positions, normals });
    }
    const buffers = [], json = { asset: { version: "2.0", generator: "Explore a Matem\xE1tica" }, scene: 0, scenes: [{ nodes: [0] }], nodes: [{ mesh: 0, name: scene.name }], meshes: [{ primitives: [] }], materials: [], buffers: [{ byteLength: 0 }], bufferViews: [], accessors: [] };
    let offset = 0;
    for (const mesh2 of meshes) {
      const { positions, normals } = mesh2, min = [Infinity, Infinity, Infinity], max = [-Infinity, -Infinity, -Infinity];
      positions.forEach((v2, i) => {
        const k = i % 3;
        min[k] = Math.min(min[k], v2);
        max[k] = Math.max(max[k], v2);
      });
      const view2 = json.bufferViews.length, accessor = json.accessors.length;
      for (const data of [positions, normals]) {
        const bytes = new Float32Array(data);
        buffers.push(bytes);
        json.bufferViews.push({ buffer: 0, byteOffset: offset, byteLength: bytes.byteLength, target: 34962 });
        offset += bytes.byteLength;
      }
      json.accessors.push({ bufferView: view2, componentType: 5126, count: positions.length / 3, type: "VEC3", min, max }, { bufferView: view2 + 1, componentType: 5126, count: normals.length / 3, type: "VEC3" });
      const color = /^#[\da-f]{6}$/i.test(mesh2.color) ? mesh2.color : "#2463eb", linear = (v2) => v2 <= 0.04045 ? v2 / 12.92 : ((v2 + 0.055) / 1.055) ** 2.4;
      json.materials.push({ name: mesh2.name, doubleSided: true, pbrMetallicRoughness: { baseColorFactor: [...[1, 3, 5].map((i) => linear(parseInt(color.slice(i, i + 2), 16) / 255)), 1], metallicFactor: 0, roughnessFactor: 1 } });
      json.meshes[0].primitives.push({ attributes: { POSITION: accessor, NORMAL: accessor + 1 }, material: json.materials.length - 1, mode: 4 });
    }
    json.buffers[0].byteLength = offset;
    const text = new TextEncoder().encode(JSON.stringify(json)), size = Math.ceil(text.length / 4) * 4, out = new Uint8Array(28 + size + offset), view = new DataView(out.buffer);
    view.setUint32(0, 1179937895, true);
    view.setUint32(4, 2, true);
    view.setUint32(8, out.length, true);
    view.setUint32(12, size, true);
    view.setUint32(16, 1313821514, true);
    out.fill(32, 20, 20 + size);
    out.set(text, 20);
    let at = 20 + size;
    view.setUint32(at, offset, true);
    view.setUint32(at + 4, 5130562, true);
    at += 8;
    for (const data of buffers) {
      out.set(new Uint8Array(data.buffer), at);
      at += data.byteLength;
    }
    return out;
  }

  // outputs/exploracao-matematica/assets/functions-ar.js
  function bindFunctionsAR({ getOptions, state: state2, beforeOpen }) {
    const button2 = document.querySelector("#functions-ar");
    const query = new URLSearchParams(location.hash.split("?")[1] || "");
    const pose = graphARPose({ tilt: query.get("arTilt"), height: query.get("arHeight") });
    let dialog = null, blobURL = null, disposed = false, supportTimer = 0, poseTimer = 0;
    function close() {
      clearInterval(supportTimer);
      clearTimeout(poseTimer);
      if (dialog) {
        const d = dialog;
        dialog = null;
        if (d.open) d.close();
        d.remove();
      }
      if (blobURL) {
        URL.revokeObjectURL(blobURL);
        blobURL = null;
      }
      if (!disposed && button2.isConnected) button2.focus({ preventScroll: true });
    }
    button2.onclick = async () => {
      if (dialog) return;
      beforeOpen?.();
      const options = getOptions(), snapshot = JSON.stringify(state2);
      const d = document.createElement("dialog");
      dialog = d;
      d.className = "geometry-ar-dialog functions-ar-dialog";
      d.setAttribute("aria-labelledby", "functions-ar-title");
      d.innerHTML = '<div class="ar-heading"><h2 id="functions-ar-title">AR \xB7 Fun\xE7\xF5es</h2><button type="button" class="ar-close" aria-label="Fechar AR">Fechar</button></div><p class="ar-status" role="status">Preparando o gr\xE1fico atual\u2026</p><fieldset class="ar-pose-controls" disabled><legend>Posi\xE7\xE3o do gr\xE1fico</legend><div class="ar-pose-presets" role="group" aria-label="Orienta\xE7\xE3o do gr\xE1fico"><button type="button" data-tilt="0">Paralelo ao ch\xE3o</button><button type="button" data-tilt="90">Perpendicular ao ch\xE3o</button></div><label for="ar-tilt">Inclina\xE7\xE3o <output id="ar-tilt-value"></output></label><input id="ar-tilt" type="range" min="0" max="90" step="5"><label for="ar-height">Altura acima da superf\xEDcie <output id="ar-height-value"></output></label><input id="ar-height" type="range" min="0" max="150" step="5"></fieldset><div class="ar-preview"></div><div class="functions-ar-legend" aria-label="Fun\xE7\xF5es no gr\xE1fico"></div><p class="ar-scale-note">Escolha a inclina\xE7\xE3o e a altura antes de abrir AR. Na c\xE2mera, arraste para mover sobre a superf\xEDcie, gire com dois dedos e fa\xE7a pin\xE7a para ampliar. No iPhone, volte a esta pr\xE9via para mudar a inclina\xE7\xE3o ou a altura. A pequena marca na superf\xEDcie serve de refer\xEAncia para a altura.</p><div class="ar-actions"><button type="button" class="ar-launch primary" disabled>AR</button><button type="button" class="ar-copy">Copiar link para celular</button></div>';
      document.querySelector(".function-lab .stage-column").append(d);
      d.showModal();
      d.querySelector(".ar-close").onclick = close;
      d.addEventListener("cancel", (e) => {
        e.preventDefault();
        close();
      });
      const status = d.querySelector(".ar-status"), launch = d.querySelector(".ar-launch");
      const poseControls = d.querySelector(".ar-pose-controls"), tilt = d.querySelector("#ar-tilt"), height2 = d.querySelector("#ar-height");
      function showPose() {
        tilt.value = pose.tilt;
        height2.value = Math.round(pose.height * 100);
        d.querySelector("#ar-tilt-value").textContent = pose.tilt + "\xB0";
        d.querySelector("#ar-height-value").textContent = Math.round(pose.height * 100) + " cm";
        poseControls.querySelectorAll("[data-tilt]").forEach((b) => b.setAttribute("aria-pressed", String(+b.dataset.tilt === pose.tilt)));
      }
      showPose();
      const legend = d.querySelector(".functions-ar-legend");
      for (const curve of options.curves) {
        const item = document.createElement("span"), dot6 = document.createElement("i");
        dot6.style.setProperty("--curve-color", curve.color);
        item.append(dot6, document.createTextNode(curve.label));
        legend.append(item);
      }
      d.querySelector(".ar-copy").onclick = async () => {
        const url = new URL(location.href);
        url.hash = "funcoes?s=" + encodeURIComponent(snapshot) + "&arTilt=" + pose.tilt + "&arHeight=" + pose.height;
        try {
          await navigator.clipboard.writeText(url.href);
          status.textContent = "Link copiado. Abra no celular e toque em AR.";
        } catch {
          let input = d.querySelector(".ar-link");
          if (!input) {
            input = document.createElement("input");
            input.className = "ar-link";
            input.readOnly = true;
            input.setAttribute("aria-label", "Link para abrir no celular");
            d.append(input);
          }
          input.value = url.href;
          input.focus();
          input.select();
          status.textContent = "Copie o link abaixo e abra no celular.";
        }
      };
      try {
        const bytes = graphGLB(options, pose);
        await loadViewer();
        if (disposed || dialog !== d) return;
        blobURL = URL.createObjectURL(new Blob([bytes], { type: "model/gltf-binary" }));
        const viewer = document.createElement("model-viewer");
        for (const [key, value] of Object.entries({ ar: "", "ar-modes": "webxr quick-look", "camera-controls": "", "camera-orbit": `0deg ${20 + pose.tilt * 2 / 3}deg auto`, "shadow-intensity": ".3", "ar-placement": "floor", alt: "Gr\xE1fico das fun\xE7\xF5es atuais no plano cartesiano", loading: "eager" })) viewer.setAttribute(key, value);
        const hidden = document.createElement("span");
        hidden.slot = "ar-button";
        viewer.append(hidden);
        let rebuilding = false;
        const support = () => {
          if (dialog !== d) return;
          launch.disabled = rebuilding || !viewer.canActivateAR;
          status.textContent = viewer.canActivateAR ? "Toque em AR e reconhe\xE7a uma mesa ou o ch\xE3o. Depois, arraste o gr\xE1fico para posicion\xE1-lo na superf\xEDcie." : "AR indispon\xEDvel neste navegador. Abra o link no Safari do iPhone/iPad ou no Chrome de um Android compat\xEDvel com ARCore. Voc\xEA pode girar o gr\xE1fico nesta pr\xE9via.";
        };
        viewer.addEventListener("load", () => {
          if (poseTimer) return;
          viewer.updateFraming();
          viewer.cameraOrbit = `0deg ${20 + pose.tilt * 2 / 3}deg auto`;
          viewer.jumpCameraToGoal();
          rebuilding = false;
          support();
          clearInterval(supportTimer);
          let attempts = 0;
          supportTimer = setInterval(() => {
            if (dialog !== d || ++attempts > 30) {
              clearInterval(supportTimer);
              return;
            }
            if (viewer.canActivateAR) {
              support();
              clearInterval(supportTimer);
            }
          }, 100);
        });
        viewer.addEventListener("error", () => {
          launch.disabled = true;
          status.textContent = "N\xE3o foi poss\xEDvel mostrar o gr\xE1fico. Feche e toque em AR para tentar novamente.";
        });
        viewer.addEventListener("ar-status", (e) => {
          if (e.detail.status === "failed") status.textContent = "N\xE3o foi poss\xEDvel iniciar AR. Confira a permiss\xE3o da c\xE2mera e use um celular compat\xEDvel.";
          else if (e.detail.status === "session-started") status.textContent = "Mova o celular devagar para reconhecer uma superf\xEDcie.";
          else if (e.detail.status === "object-placed") status.textContent = "Gr\xE1fico posicionado. Caminhe ao redor para observar as curvas.";
          else if (e.detail.status === "not-presenting") support();
        });
        launch.onclick = () => {
          if (viewer.canActivateAR) viewer.activateAR().catch(() => {
            status.textContent = "AR n\xE3o iniciou. Verifique as permiss\xF5es e tente novamente.";
          });
        };
        const updatePose = () => {
          clearTimeout(poseTimer);
          clearInterval(supportTimer);
          showPose();
          rebuilding = true;
          launch.disabled = true;
          status.textContent = "Atualizando a posi\xE7\xE3o do gr\xE1fico\u2026";
          poseTimer = setTimeout(() => {
            poseTimer = 0;
            if (dialog !== d) return;
            try {
              const next = URL.createObjectURL(new Blob([graphGLB(options, pose)], { type: "model/gltf-binary" })), previous = blobURL;
              blobURL = next;
              viewer.setAttribute("camera-orbit", `0deg ${20 + pose.tilt * 2 / 3}deg auto`);
              viewer.src = next;
              if (previous) URL.revokeObjectURL(previous);
            } catch (error) {
              rebuilding = false;
              status.textContent = error.message;
            }
          }, 120);
        };
        tilt.oninput = () => {
          pose.tilt = +tilt.value;
          updatePose();
        };
        height2.oninput = () => {
          pose.height = +height2.value / 100;
          updatePose();
        };
        poseControls.querySelectorAll("[data-tilt]").forEach((b) => b.onclick = () => {
          pose.tilt = +b.dataset.tilt;
          updatePose();
        });
        poseControls.disabled = false;
        d.querySelector(".ar-preview").append(viewer);
        viewer.src = blobURL;
      } catch (error) {
        if (dialog === d) status.textContent = error.message;
      }
    };
    return () => {
      disposed = true;
      close();
      button2.onclick = null;
    };
  }

  // outputs/exploracao-matematica/assets/functions-lab.js
  var names = ["f", "g", "h", "p", "q", "r"];
  var field2 = (id, label, value, extra = "") => `<label class="field compact-field" for="${id}"><span>${label}</span><input id="${id}" value="${xml(value)}" ${extra}></label>`;
  var numeric = (id, label, value, extra = "") => field2(id, label, value, 'type="number" step="any" ' + extra);
  function viewportFields(o) {
    return `<div class="field-grid">${[
      ["xmin", "x m\xEDnimo"],
      ["xmax", "x m\xE1ximo"],
      ["ymin", "y m\xEDnimo"],
      ["ymax", "y m\xE1ximo"]
    ].map(([k, l]) => field2("window-" + k, l, decimal(o[k], 5))).join(
      ""
    )}</div><button id="apply-window" class="wide-button">Aplicar janela</button><p class="small error" id="window-error" role="status"></p>`;
  }
  function expressionCurve(q, parameters = {}) {
    const fn = compileExpression(q.expression, parameters);
    const min = String(q.min ?? "").trim() === "" ? -Infinity : finiteInput(q.min), max = String(q.max ?? "").trim() === "" ? Infinity : finiteInput(q.max);
    if (min >= max) throw Error("O in\xEDcio do dom\xEDnio deve ser menor que o fim.");
    return (x) => x < min || x > max ? NaN : fn(x);
  }
  function mountFunctions(ctx) {
    const { $: $2, select: select2, check: check2, shell: shell2, common: common2, render: render2, state: state2, toast: toast2 } = ctx, s = state2.functions, free = s.mode === "free";
    const desktopControls = () => matchMedia("(min-width:901px) and (pointer:fine)").matches;
    if (!histories.has(state2)) histories.set(state2, createHistory(s));
    const history = histories.get(state2);
    s.active = 0;
    const c = s.curves[0], f = s.free, rows = free ? f.equations : s.comparisons, windowState = free ? f : s, pinned = free ? f.points : s.points || (s.points = []);
    let experiments;
    let options, raf = 0, previous = 0, paletteTarget = null;
    const playing = /* @__PURE__ */ new Map();
    const nav = `<div class="function-tabs" role="group" aria-label="Modo do laborat\xF3rio"><button id="mode-families" class="${!free ? "selected" : ""}" aria-pressed="${!free}">Fam\xEDlias de fun\xE7\xF5es</button><button id="mode-free" class="${free ? "selected" : ""}" aria-pressed="${free}">Gr\xE1fico para avalia\xE7\xF5es</button></div>`;
    const controls = free ? assessmentControls() : familyControls();
    $2("#main").innerHTML = shell2(
      "Fun\xE7\xF5es",
      free ? "Prepare gr\xE1ficos claros para suas avalia\xE7\xF5es." : "Escolha uma fam\xEDlia, experimente os coeficientes e compare.",
      controls,
      `<div class="plot-toolbar"><div class="plot-curves" id="plot-curves" aria-label="Cores das fun\xE7\xF5es">${(!free ? [c] : []).concat(rows).map(
        (q, i) => `<button class="plot-curve-chip" data-color="${i}" aria-label="Escolher cor de ${names[i]}" aria-expanded="false"><i style="background:${q.color}"></i><span id="chip-label-${i}">${names[i]}(x)</span></button>`
      ).join(
        ""
      )}</div><div id="color-palette" class="plot-palette" hidden role="group" aria-label="Escolha uma cor">${PALETTE.map(([color, label]) => `<button data-palette-color="${color}" style="--swatch:${color}" aria-label="${label}" title="${label}"><i></i></button>`).join("")}<button id="close-palette" aria-label="Fechar cores">\xD7</button></div></div>
 <div class="graph-summary" id="graph-summary"></div><div class="stage graph-stage ${free ? "exam-stage" : ""}"><svg id="function-graph" role="img" tabindex="0" aria-label="Gr\xE1fico de fun\xE7\xF5es"></svg></div><div class="studio-toolbar function-view-toolbar"><span>Arraste para mover \xB7 Role ou fa\xE7a pin\xE7a para dar zoom \xB7 \xCDm\xE3 nas interse\xE7\xF5es</span><div role="group" aria-label="Controles da visualiza\xE7\xE3o"><button id="graph-minus" title="Reduzir zoom" aria-label="Reduzir zoom do gr\xE1fico">\u2212</button><button id="graph-reset" title="Restaurar janela" aria-label="Restaurar janela do gr\xE1fico">\u21BA</button><button id="graph-plus" title="Ampliar zoom" aria-label="Ampliar zoom do gr\xE1fico">+</button>${expandButton()}<button id="functions-ar" title="Ver gr\xE1fico em realidade aumentada" aria-label="Ver gr\xE1fico em realidade aumentada" aria-haspopup="dialog">AR</button></div></div><div class="export-toolbar"><button id="export-svg">\u2193 SVG vetorial</button><button id="export-png">\u2193 PNG</button></div>`,
      nav
    );
    $2(".lab").classList.add("function-lab");
    $2("#lab-controls").classList.add("extended-controls", "function-controls");
    $2("#mode-families").onclick = () => {
      s.mode = "families";
      render2();
    };
    $2("#mode-free").onclick = () => {
      s.mode = "free";
      render2();
    };
    function equationRows() {
      return rows.map(
        (q, i) => `<div class="expression-row"><label class="expression-field" for="expression-${i}"><span>${names[i + (free ? 0 : 1)]}(x) =</span><input id="expression-${i}" value="${xml(q.expression)}" maxlength="240" placeholder="Digite uma fun\xE7\xE3o" autocomplete="off" spellcheck="false"></label><div class="expression-switches">${check2("visible-" + i, "Mostrar", q.visible)}${free ? check2("equation-" + i, "Mostrar equa\xE7\xE3o", q.showEquation) : ""}<button data-remove-expression="${i}" aria-label="Remover fun\xE7\xE3o ${names[i + (free ? 0 : 1)]}" ${rows.length === 1 ? "disabled" : ""}>\xD7</button></div>${free ? `<div class="equation-domain"><span>Dom\xEDnio de x</span>${field2("min-" + i, "M\xEDnimo", q.min, 'placeholder="\u2212\u221E" aria-label="In\xEDcio do dom\xEDnio de ' + names[i] + '"')}${field2("max-" + i, "M\xE1ximo", q.max, 'placeholder="+\u221E" aria-label="Fim do dom\xEDnio de ' + names[i] + '"')}</div>${numeric("stroke-" + i, "Espessura da curva (pt)", q.strokeWidth ?? 1, 'min="0.25" max="6" step="0.25"')}` : ""}<p class="small error" id="expression-error-${i}" role="status"></p></div>`
      ).join("") + `<button id="add-expression" class="wide-button" ${rows.length >= 5 ? "disabled" : ""}>\uFF0B Adicionar fun\xE7\xE3o <span>${rows.length}/5</span></button>`;
    }
    function familyControls() {
      return `<div class="control-title">Comece pela fam\xEDlia</div>${select2("family", "Fam\xEDlia da fun\xE7\xE3o", FAMILIES, c.type)}${c.type === "trigonometrica" ? select2(
        "trig",
        "Raz\xE3o trigonom\xE9trica",
        [
          ["sin", "Seno"],
          ["cos", "Cosseno"],
          ["tan", "Tangente"]
        ],
        c.trig
      ) : ""}<div class="main-equation"><span class="symbolic-formula">${familyMathML(c)}</span>${check2("main-visible", "Mostrar", c.visible)}</div><div class="parameters">${PARAMS[c.type].map(([k, l, min, max, step]) => `<div class="parameter"><label for="coef-${k}"><b>${k}</b><span>${l}</span></label><div class="parameter-values"><input type="range" id="coef-${k}" min="${Math.min(min, c[k])}" max="${Math.max(max, c[k])}" step="${step}" value="${c[k]}" aria-label="Coeficiente ${k}"><input type="number" id="value-${k}" step="any" value="${Number(c[k].toFixed(4))}" aria-label="Valor de ${k}"><button id="play-${k}" aria-label="Animar coeficiente ${k}" aria-pressed="false">\u25B6</button></div></div>`).join("")}</div><button id="stop-animation" class="text-button compact-pause">Pausar anima\xE7\xF5es</button><p class="small error" id="family-error" role="status"></p><details class="control-section main-domain"><summary>Dom\xEDnio da fun\xE7\xE3o principal</summary><p id="natural-domain" class="small"></p>${check2("limit-domain", "Limitar intervalo", c.domain)}<div id="main-domain-fields" class="field-grid" ${c.domain ? "" : "hidden"}>${numeric("domain-min", "In\xEDcio", c.min)}${numeric("domain-max", "Fim", c.max)}</div></details><div class="control-section comparisons"><h2>Comparar com outras fun\xE7\xF5es</h2><p class="small">Digite at\xE9 5 express\xF5es. Use a, b, c e d para acompanhar os coeficientes.</p>${equationRows()}<button id="clear-functions" class="wide-button">Limpar fun\xE7\xF5es</button></div><details class="control-section"><summary>Janela do gr\xE1fico</summary>${viewportFields(s)}</details>${axisPositions()}${specialControls()}<div id="point-list">${pointList()}</div>`;
    }
    function assessmentControls() {
      return `<div class="control-title">Gr\xE1fico para avalia\xE7\xF5es</div>${equationRows()}<details class="syntax-help"><summary>Como escrever as fun\xE7\xF5es</summary><p class="small">Use x^2, 2x, sen(x), cos(x), tan(x), sqrt(x), ln(x), log(x) e |x|. Use pi para \u03C0. Dom\xEDnio vazio mant\xE9m o dom\xEDnio natural.</p></details><details class="control-section"><summary>Janela do gr\xE1fico</summary>${viewportFields(f)}</details><details class="control-section"><summary>Eixos e tipografia</summary><div class="field-grid">${field2("xlabel", "Nome do eixo x", f.xlabel, 'maxlength="30"')}${field2("ylabel", "Nome do eixo y", f.ylabel, 'maxlength="30"')}</div>${axisPositions()}${field2("x-step", "Passo do eixo x", f.xstep, 'placeholder="Autom\xE1tico \xB7 ex.: 1 ou pi/2"')}${field2("y-step", "Passo do eixo y", f.ystep, 'placeholder="Autom\xE1tico \xB7 ex.: 1 ou 0,5"')}<p id="step-error" class="small error" role="status"></p>${select2(
        "tick-mode",
        "Valores nos eixos",
        [
          ["regular", "Gradua\xE7\xE3o regular"],
          ["points", "Apenas pontos destacados"]
        ],
        f.tickMode
      )}${check2("show-origin", "Mostrar zero na origem", f.showOrigin)}${check2("axes-bold", "Nomes dos eixos em negrito", f.axesBold)}${check2("radians", "Eixo x em radianos", f.radians)}${check2("grid", "Mostrar malha", f.grid)}<p class="small">Fonte: Calibri, quando instalada; alternativa sem serifa nos demais dispositivos. Nomes dos eixos sem it\xE1lico.</p></details>${specialControls()}<details class="control-section" id="points-panel"><summary>Inserir coordenadas</summary><div class="field-grid">${field2("point-x", "Coordenada x", "0")}${field2("point-y", "Coordenada y", "0")}</div>${field2("point-label", "Nome do ponto (opcional)", "", 'maxlength="24"')}${check2("point-project", "Proje\xE7\xF5es nos eixos", true)}${check2("point-axis-values", "Valores do ponto nos eixos", true)}${check2("point-coordinates", "Coordenadas junto ao ponto", true)}<button id="add-point" class="wide-button" ${f.points.length >= 12 ? "disabled" : ""}>\uFF0B Inserir ponto</button><p class="small error" id="point-error" role="status"></p><div id="point-list">${pointList()}</div></details><details class="control-section" open><summary>Tamanho da figura \xB7 cm</summary><div class="field-grid">${numeric("width-cm", "Largura (cm)", f.widthCm, 'min="6" max="30"')}${numeric("height-cm", "Altura (cm)", f.heightCm, 'min="4" max="25"')}</div><button id="apply-size" class="wide-button">Aplicar tamanho</button><p class="small error" id="size-error" role="status"></p><p class="small">Fundo transparente \xB7 SVG em tamanho f\xEDsico \xB7 PNG a 300 dpi.</p></details>`;
    }
    function specialControls() {
      return `<details class="control-section" id="special-panel"><summary>Fixar pontos especiais</summary>${select2(
        "special-kind",
        "Tipo de ponto",
        [
          ["intersections", "Interse\xE7\xF5es"],
          ["roots", "Zeros das fun\xE7\xF5es"],
          ["extrema", "M\xE1ximos e m\xEDnimos"]
        ],
        "intersections"
      )}<button id="find-special" class="wide-button">Localizar na janela atual</button><p class="small">Fixe pontos para inclu\xED-los no SVG e no PNG. As coordenadas fixadas permanecem mesmo ao modificar a fun\xE7\xE3o.</p><div id="special-results" aria-live="polite"></div></details>`;
    }
    function positionButtons(target, label) {
      return `<div class="label-position" role="group" aria-label="Posi\xE7\xE3o de ${xml(label)}"><span>${xml(label)}</span><div>${[
        ["left", "M19 12H5m6-6-6 6 6 6", "esquerda"],
        ["up", "M12 19V5m-6 6 6-6 6 6", "cima"],
        ["down", "M12 5v14m-6-6 6 6 6-6", "baixo"],
        ["right", "M5 12h14m-6-6 6 6-6 6", "direita"],
        ["reset", "M5 9a7 7 0 1 1 0 6M5 4v5h5", "posi\xE7\xE3o inicial"]
      ].map(
        ([dir, icon, text]) => `<button type="button" data-label-target="${target}" data-label-dir="${dir}" aria-label="Mover ${xml(label)} para ${text}" title="${text}"><svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="${icon}"/></svg></button>`
      ).join("")}</div></div>`;
    }
    function axisPositions() {
      return `<details class="text-positions"><summary>Posi\xE7\xE3o dos nomes dos eixos</summary>${positionButtons("x", "nome do eixo x")}${positionButtons("y", "nome do eixo y")}<p class="small">As setas movem apenas o texto. O bot\xE3o de restaurar retorna \xE0 posi\xE7\xE3o inicial.</p></details>`;
    }
    function bindPositions() {
      document.querySelectorAll("[data-label-target]").forEach(
        (el) => el.onclick = () => {
          const target = el.dataset.labelTarget, dir = el.dataset.labelDir;
          const valueTarget = target.match(/^value-([xy])-(\d+)$/);
          const isPoint = target.startsWith("point-");
          const obj = valueTarget ? pinned[+valueTarget[2]] : isPoint ? pinned[Number(target.slice(6))] : windowState;
          const prefix = valueTarget ? valueTarget[1] + "Value" : isPoint ? "label" : target + "label";
          if (!obj) return;
          for (const [suffix, delta] of [
            ["Dx", dir === "left" ? -4 : dir === "right" ? 4 : 0],
            ["Dy", dir === "up" ? -4 : dir === "down" ? 4 : 0]
          ])
            obj[prefix + suffix] = dir === "reset" ? 0 : Math.max(
              -200,
              Math.min(200, (obj[prefix + suffix] || 0) + delta)
            );
          if (valueTarget) {
            const axis = valueTarget[1];
            for (const p of pinned) if (Math.abs(p[axis] - obj[axis]) < 1e-9) {
              p[prefix + "Dx"] = obj[prefix + "Dx"];
              p[prefix + "Dy"] = obj[prefix + "Dy"];
            }
          }
          draw();
        }
      );
    }
    function refreshPoints() {
      $2("#point-list").innerHTML = pointList();
      bindPositions();
      document.querySelectorAll("[data-point-option]").forEach((el) => el.onchange = () => {
        const index = el.dataset.pointIndex, key = el.dataset.pointOption;
        pinned[+index][key] = el.checked;
        refreshPoints();
        draw();
        document.querySelector(`[data-point-index="${index}"][data-point-option="${key}"]`)?.focus({ preventScroll: true });
      });
      if ($2("#add-point")) $2("#add-point").disabled = pinned.length >= 12;
      document.querySelectorAll("[data-remove-point]").forEach(
        (el) => el.onclick = () => {
          pinned.splice(+el.dataset.removePoint, 1);
          refreshPoints();
          draw();
        }
      );
    }
    function pointPositions(p, i) {
      const name = p.label || "P" + (i + 1), showValues = p.axisValues !== false;
      return `${p.label || (p.showCoordinates ?? !p.label) ? positionButtons("point-" + i, "texto de " + name) : ""}${showValues && Math.abs(p.x) > 1e-9 ? positionButtons("value-x-" + i, "valor x de " + name) : ""}${showValues && Math.abs(p.y) > 1e-9 ? positionButtons("value-y-" + i, "valor y de " + name) : ""}`;
    }
    function pointList() {
      return pinned.map(
        (p, i) => `<div class="point-row"><span>${xml(p.label || "P" + (i + 1))}: (${decimal(p.x)}; ${decimal(p.y)})</span><button data-remove-point="${i}" aria-label="Remover ponto ${i + 1}">\xD7</button></div><div class="point-display-options" role="group" aria-label="Exibi\xE7\xE3o do ponto ${xml(p.label || "P" + (i + 1))}"><label class="check"><input type="checkbox" data-point-index="${i}" data-point-option="axisValues" ${p.axisValues !== false ? "checked" : ""}> Valores nos eixos</label><label class="check"><input type="checkbox" data-point-index="${i}" data-point-option="showCoordinates" ${p.showCoordinates ?? !p.label ? "checked" : ""}> Coordenadas junto ao ponto</label></div>${pointPositions(p, i)}`
      ).join("");
    }
    function compileRows() {
      const curves = [];
      rows.forEach((q, i) => {
        const error = $2("#expression-error-" + i), input = $2("#expression-" + i);
        error.textContent = "";
        input.removeAttribute("aria-invalid");
        if (!q.expression.trim()) return;
        try {
          const fn = expressionCurve(q, free ? {} : c);
          if (q.visible)
            curves.push({
              fn,
              sourceIndex: i + (free ? 0 : 1),
              formulaExpression: q.expression,
              formulaParameters: free ? {} : { a: c.a, b: c.b, c: c.c, d: c.d },
              domainMin: q.min.trim() ? finiteInput(q.min) : -Infinity,
              domainMax: q.max.trim() ? finiteInput(q.max) : Infinity,
              color: q.color,
              strokeWidth: (q.strokeWidth ?? 1) * 96 / 72,
              name: names[i + (free ? 0 : 1)],
              label: `${names[i + (free ? 0 : 1)]}(x) = ${q.expression}`,
              showEquation: q.showEquation
            });
        } catch (e) {
          error.textContent = e.message;
          input.setAttribute("aria-invalid", "true");
        }
      });
      return curves;
    }
    function draw() {
      let curves = compileRows(), guides = [];
      if (free) {
        options = {
          ...f,
          width: cmToPixels(f.widthCm),
          height: cmToPixels(f.heightCm),
          curves,
          legend: true,
          professional: true,
          guides,
          xstep: f.xstep.trim() ? finiteInput(f.xstep) : void 0,
          ystep: f.ystep.trim() ? finiteInput(f.ystep) : void 0
        };
        $2("#graph-summary").textContent = `${decimal(f.widthCm)} \xD7 ${decimal(f.heightCm)} cm \xB7 Calibri \xB7 fundo transparente`;
      } else {
        const error = familyError(c);
        $2("#family-error").textContent = error;
        $2(".symbolic-formula").innerHTML = familyMathML(c);
        if (c.type === "trigonometrica")
          $2("label[for=coef-b] span").textContent = c.trig === "tan" ? "Escala vertical" : "Amplitude";
        $2("#natural-domain").textContent = "Dom\xEDnio natural: " + naturalDomain(c);
        if (c.visible && !error) {
          curves.unshift({
            fn: (x) => familyValue(c, x),
            sourceIndex: 0,
            formulaExpression: familyFormula(c),
            domainMin: c.domain ? c.min : -Infinity,
            domainMax: c.domain ? c.max : Infinity,
            color: c.color,
            name: "f",
            label: "f(x) = " + familyFormula(c),
            breaks: familyBreaks(c, s.xmin, s.xmax)
          });
          if (c.type === "trigonometrica") {
            if (c.trig === "tan") {
              if (c.b && c.c)
                familyBreaks(c, s.xmin, s.xmax).filter((x) => !c.domain || x >= c.min && x <= c.max).forEach(
                  (x) => guides.push({ axis: "x", value: x, color: c.color })
                );
            } else {
              const b = trigBounds(c);
              if (b) {
                guides.push({
                  axis: "y",
                  value: b.max,
                  color: c.color,
                  label: "m\xE1x. " + decimal(b.max)
                });
                if (b.max !== b.min)
                  guides.push({
                    axis: "y",
                    value: b.min,
                    color: c.color,
                    label: "m\xEDn. " + decimal(b.min)
                  });
              }
            }
          }
        }
        options = {
          ...s,
          width: 1e3,
          height: 490,
          xlabel: "x",
          ylabel: "y",
          curves,
          legend: false,
          radians: c.type === "trigonometrica",
          grid: true,
          guides,
          points: pinned
        };
        let summary = "f(x) = " + familyFormula(c);
        const T = period(c);
        if (c.type === "trigonometrica")
          summary += T ? ` \xB7 T = ${c.trig === "tan" ? "\u03C0" : "2\u03C0"}/|c| = ${c.trig === "tan" ? "\u03C0" : "2\u03C0"}/|${decimal(c.c)}| \u2248 ${decimal(T)} rad` : " \xB7 Sem per\xEDodo fundamental positivo";
        if (c.type === "trigonometrica" && c.trig !== "tan")
          summary += ` \xB7 Amplitude = |b| = ${decimal(Math.abs(c.b))}`;
        $2("#graph-summary").innerHTML = c.type === "trigonometrica" ? trigSummaryMathML(c) : xml(summary);
      }
      if (experiments) options = experiments.decorate(options);
      if (desktopControls()) {
        options.transparentLabels = true;
        options.curves = options.curves.map((curve, i) => ({ ...curve, dash: curve.dash ?? ["", "9 5", "1 5"][i % 3] }));
        const stage = $2(".graph-stage");
        if (!free && stage.clientWidth > 0) options.height = Math.round((options.width || 1e3) * Math.min(1.15, Math.max(0.55, stage.clientHeight / stage.clientWidth)));
        history.record(s);
        if ($2("#function-undo")) {
          $2("#function-undo").disabled = !history.canUndo;
          $2("#function-redo").disabled = !history.canRedo;
        }
      }
      drawGraph($2("#function-graph"), options);
      $2("#function-graph").setAttribute(
        "aria-label",
        `Gr\xE1fico com ${curves.length} fun\xE7\xF5es. Janela x de ${decimal(options.xmin)} a ${decimal(options.xmax)}, y de ${decimal(options.ymin)} a ${decimal(options.ymax)}. Arraste para mover. Role o mouse ou use mais e menos para ajustar o zoom.`
      );
      (!free ? [c] : []).concat(rows).forEach((q, i) => {
        const chip = document.querySelector(`[data-color="${i}"]`);
        chip.querySelector("i").style.background = q.color;
        chip.classList.toggle("muted", !q.visible);
        $2("#chip-label-" + i).textContent = names[i] + "(x)";
        chip.title = !free && i === 0 ? familyFormula(c) : q.expression || "Escolher cor";
      });
    }
    function syncWindow() {
      for (const k of ["xmin", "xmax", "ymin", "ymax"])
        $2("#window-" + k).value = decimal(windowState[k], 5);
    }
    function setWindow(v2) {
      Object.assign(windowState, v2);
      syncWindow();
      draw();
    }
    function resetWindow() {
      const next = free ? { xmin: -5, xmax: 5, ymin: -2, ymax: 8 } : c.type === "trigonometrica" ? { xmin: -2 * Math.PI, xmax: 2 * Math.PI, ymin: -3, ymax: 3 } : c.type === "logistica" ? { xmin: -8, xmax: 8, ymin: -1, ymax: 10 } : { xmin: -10, xmax: 10, ymin: -6, ymax: 6 };
      setWindow(next);
    }
    $2("#apply-window").onclick = () => {
      try {
        const v2 = {};
        for (const k of ["xmin", "xmax", "ymin", "ymax"]) {
          v2[k] = finiteInput($2("#window-" + k).value);
          if (Math.abs(v2[k]) > 1e4)
            throw Error("Use valores entre \u221210.000 e 10.000.");
        }
        if (v2.xmax - v2.xmin < 1e-4 || v2.ymax - v2.ymin < 1e-4)
          throw Error(
            "Use m\xEDnimos menores que os m\xE1ximos, com intervalo de pelo menos 0,0001."
          );
        $2("#window-error").textContent = "";
        setWindow(v2);
      } catch (e) {
        $2("#window-error").textContent = e.message;
      }
    };
    for (const k of ["xmin", "xmax", "ymin", "ymax"])
      $2("#window-" + k).onkeydown = (e) => {
        if (e.key === "Enter") {
          e.preventDefault();
          $2("#apply-window").click();
        }
      };
    if (!free)
      $2("#clear-functions").onclick = () => {
        stopAll();
        s.comparisons = [makeExpression(2)];
        s.curves = [c];
        c.visible = true;
        render2();
      };
    $2("#graph-plus").onclick = () => setWindow(zoomWindow(windowState, 0.8));
    $2("#graph-minus").onclick = () => setWindow(zoomWindow(windowState, 1.25));
    $2("#graph-reset").onclick = resetWindow;
    const desktopActions = document.createElement("div");
    desktopActions.className = "function-desktop-actions";
    desktopActions.innerHTML = '<button id="function-undo" type="button">Desfazer</button><button id="function-redo" type="button">Refazer</button><button id="function-fit" type="button">Ajustar \xE0s curvas</button>';
    desktopActions.querySelector("#function-undo").onclick = () => {
      const value = history.undo();
      if (value) {
        state2.functions = value;
        render2();
      }
    };
    desktopActions.querySelector("#function-redo").onclick = () => {
      const value = history.redo();
      if (value) {
        state2.functions = value;
        render2();
      }
    };
    desktopActions.querySelector("#function-fit").onclick = () => {
      try {
        setWindow(fitCurves(options));
      } catch (e) {
        toast2(e.message);
      }
    };
    desktopActions.querySelector("#function-undo").disabled = !history.canUndo;
    desktopActions.querySelector("#function-redo").disabled = !history.canRedo;
    rows.forEach((q, i) => {
      $2("#expression-" + i).oninput = (e) => {
        q.expression = matchMedia("(min-width:901px) and (pointer:fine)").matches ? latexExpression(e.target.value) : e.target.value;
        draw();
      };
      $2("#expression-" + i).onkeydown = (e) => {
        if (e.key !== "Enter") return;
        e.preventDefault();
        q.expression = matchMedia("(min-width:901px) and (pointer:fine)").matches ? latexExpression(e.target.value) : e.target.value;
        draw();
        if (!$2("#expression-error-" + i).textContent && q.expression.trim())
          toast2("Fun\xE7\xE3o aplicada ao gr\xE1fico.");
      };
      $2("#visible-" + i).onchange = (e) => {
        q.visible = e.target.checked;
        draw();
      };
      if (free) {
        $2("#stroke-" + i).oninput = (e) => {
          const v2 = e.target.valueAsNumber;
          if (Number.isFinite(v2) && v2 >= 0.25 && v2 <= 6) {
            q.strokeWidth = v2;
            e.target.setCustomValidity("");
            draw();
          } else e.target.setCustomValidity("Use de 0,25 a 6 pt.");
        };
        $2("#equation-" + i).onchange = (e) => {
          q.showEquation = e.target.checked;
          draw();
        };
        for (const k of ["min", "max"])
          $2("#" + k + "-" + i).oninput = (e) => {
            q[k] = e.target.value;
            draw();
          };
      }
    });
    document.querySelectorAll("[data-remove-expression]").forEach(
      (el) => el.onclick = () => {
        rows.splice(+el.dataset.removeExpression, 1);
        render2();
      }
    );
    $2("#add-expression").onclick = () => {
      if (rows.length < 5)
        rows.push(makeExpression(rows.length + (free ? 0 : 2)));
      render2();
    };
    document.querySelectorAll("[data-color]").forEach(
      (el) => el.onclick = () => {
        paletteTarget = +el.dataset.color;
        $2("#color-palette").hidden = false;
        document.querySelectorAll("[data-color]").forEach((b) => b.setAttribute("aria-expanded", String(b === el)));
      }
    );
    const closePalette = () => {
      $2("#color-palette").hidden = true;
      document.querySelectorAll("[data-color]").forEach((b) => b.setAttribute("aria-expanded", "false"));
    };
    $2("#close-palette").onclick = closePalette;
    document.querySelectorAll("[data-palette-color]").forEach(
      (el) => el.onclick = () => {
        const list = (!free ? [c] : []).concat(rows);
        if (paletteTarget !== null)
          list[paletteTarget].color = el.dataset.paletteColor;
        draw();
        closePalette();
      }
    );
    $2("#color-palette").onkeydown = (e) => {
      if (e.key === "Escape") closePalette();
    };
    function changeFamily(type) {
      s.curves = [makeCurve(type)];
      if (type === "trigonometrica")
        Object.assign(s, {
          xmin: -2 * Math.PI,
          xmax: 2 * Math.PI,
          ymin: -3,
          ymax: 3
        });
      else if (type === "logistica")
        Object.assign(s, { xmin: -8, xmax: 8, ymin: -1, ymax: 10 });
      render2();
    }
    if (free) {
      for (const k of ["x", "y"]) {
        const el = $2("#" + k + "-step");
        const update = () => {
          try {
            const value = el.value.trim();
            if (value) {
              const n = finiteInput(value);
              if (n <= 0) throw Error("O passo deve ser positivo.");
              if ((f[k + "max"] - f[k + "min"]) / n > 200)
                throw Error(
                  "Use um passo maior: no m\xE1ximo 200 intervalos por eixo."
                );
            }
            f[k + "step"] = value;
            $2("#step-error").textContent = "";
            el.removeAttribute("aria-invalid");
            draw();
          } catch (e) {
            $2("#step-error").textContent = e.message;
            el.setAttribute("aria-invalid", "true");
          }
        };
        el.onchange = update;
        el.onkeydown = (e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            update();
          }
        };
      }
      for (const k of ["xlabel", "ylabel"])
        $2("#" + k).oninput = (e) => {
          f[k] = e.target.value;
          draw();
        };
      $2("#tick-mode").onchange = (e) => {
        f.tickMode = e.target.value;
        draw();
      };
      $2("#show-origin").onchange = (e) => {
        f.showOrigin = e.target.checked;
        draw();
      };
      for (const k of ["radians", "grid"])
        $2("#" + k).onchange = (e) => {
          f[k] = e.target.checked;
          draw();
        };
      $2("#axes-bold").onchange = (e) => {
        f.axesBold = e.target.checked;
        draw();
      };
      $2("#apply-size").onclick = () => {
        const w = +$2("#width-cm").value, h = +$2("#height-cm").value;
        if (!Number.isFinite(w) || !Number.isFinite(h) || w < 6 || w > 30 || h < 4 || h > 25) {
          $2("#size-error").textContent = "Largura: 6\u201330 cm. Altura: 4\u201325 cm.";
          return;
        }
        Object.assign(f, { widthCm: w, heightCm: h });
        $2("#size-error").textContent = "";
        draw();
      };
      for (const id of ["width-cm", "height-cm"])
        $2("#" + id).onkeydown = (e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            $2("#apply-size").click();
          }
        };
      $2("#lab-controls").addEventListener("keydown", (e) => {
        if (e.key !== "Enter" || e.isComposing || e.defaultPrevented || !matchMedia("(min-width:901px) and (pointer:fine)").matches) return;
        const el = e.target;
        if (el.tagName !== "INPUT" || ["checkbox", "range"].includes(el.type)) return;
        e.preventDefault();
        if (!el.checkValidity()) {
          el.reportValidity();
          return;
        }
        if (["point-x", "point-y", "point-label"].includes(el.id)) {
          $2("#add-point").click();
          return;
        }
        el.dispatchEvent(new Event("input", { bubbles: true }));
        el.dispatchEvent(new Event("change", { bubbles: true }));
      });
      $2("#add-point").onclick = () => {
        try {
          if (f.points.length >= 12) return;
          f.points.push({
            x: finiteInput($2("#point-x").value),
            y: finiteInput($2("#point-y").value),
            label: $2("#point-label").value,
            project: $2("#point-project").checked,
            axisValues: $2("#point-axis-values").checked,
            showCoordinates: $2("#point-coordinates").checked
          });
          $2("#point-error").textContent = "";
          refreshPoints();
          draw();
        } catch (e) {
          $2("#point-error").textContent = e.message;
        }
      };
    } else {
      $2("#family").onchange = (e) => changeFamily(e.target.value);
      if ($2("#trig"))
        $2("#trig").onchange = (e) => {
          c.trig = e.target.value;
          draw();
        };
      $2("#main-visible").onchange = (e) => {
        c.visible = e.target.checked;
        draw();
      };
      $2("#limit-domain").onchange = (e) => {
        c.domain = e.target.checked;
        $2("#main-domain-fields").hidden = !c.domain;
        draw();
      };
      for (const k of ["min", "max"])
        $2("#domain-" + k).oninput = (e) => {
          if (Number.isFinite(e.target.valueAsNumber)) {
            c[k] = e.target.valueAsNumber;
            draw();
          }
        };
      for (const [k, , min, max] of PARAMS[c.type]) {
        const update = (v2, write = true) => {
          c[k] = v2;
          $2("#coef-" + k).min = Math.min(min, v2);
          $2("#coef-" + k).max = Math.max(max, v2);
          $2("#coef-" + k).value = v2;
          if (write) $2("#value-" + k).value = Number(v2.toFixed(4));
          draw();
        };
        $2("#coef-" + k).oninput = (e) => {
          stop(k);
          update(+e.target.value);
        };
        const coefficientInput = $2("#value-" + k);
        const fractionEntry = () => ["afim", "quadratica"].includes(c.type) && matchMedia("(min-width:901px) and (pointer:fine)").matches;
        if (fractionEntry()) {
          coefficientInput.type = "text";
          coefficientInput.removeAttribute("step");
          coefficientInput.maxLength = 240;
          coefficientInput.title = "Use decimal, 1/2 ou \\frac{1}{2}. Confirme com Enter.";
        }
        const applyCoefficient = (el, confirm = false) => {
          let v2;
          try {
            v2 = fractionEntry() ? finiteInput(latexExpression(el.value)) : el.valueAsNumber;
          } catch (error) {
            el.setCustomValidity(error.message);
            if (confirm) el.reportValidity();
            return;
          }
          if (Number.isFinite(v2) && Math.abs(v2) <= 1e3) {
            stop(k);
            el.setCustomValidity("");
            if (fractionEntry()) $2("#coef-" + k).step = "any";
            update(v2, false);
          } else {
            el.setCustomValidity("Use um valor entre \u22121.000 e 1.000, como 1/2.");
            if (confirm) el.reportValidity();
          }
        };
        coefficientInput.onkeydown = (e) => {
          if (e.key === "Enter" && !e.isComposing && fractionEntry()) {
            e.preventDefault();
            applyCoefficient(e.target, true);
          }
        };
        coefficientInput.oninput = (e) => {
          applyCoefficient(e.target);
        };
        $2("#play-" + k).onclick = () => {
          if (playing.has(k)) stop(k);
          else {
            c[k] = Math.max(min, Math.min(max, c[k]));
            playing.set(k, { min, max, direction: c[k] >= max ? -1 : 1 });
            $2("#play-" + k).textContent = "\u2161";
            $2("#play-" + k).setAttribute("aria-pressed", "true");
            $2("#play-" + k).setAttribute("aria-label", "Pausar coeficiente " + k);
            if (!raf) {
              previous = 0;
              raf = requestAnimationFrame(animate);
            }
          }
        };
      }
      $2("#stop-animation").onclick = stopAll;
    }
    function stop(k) {
      playing.delete(k);
      const b = $2("#play-" + k);
      if (b) {
        b.textContent = "\u25B6";
        b.setAttribute("aria-pressed", "false");
        b.setAttribute("aria-label", "Animar coeficiente " + k);
      }
      if (!playing.size) {
        cancelAnimationFrame(raf);
        raf = 0;
      }
    }
    function stopAll() {
      for (const k of [...playing.keys()]) stop(k);
    }
    function animate(t) {
      raf = 0;
      if (!playing.size) return;
      if (!previous) previous = t;
      const dt = Math.min((t - previous) / 1e3, 0.1);
      if (t - previous >= 50) {
        previous = t;
        for (const [k, p] of playing) {
          let v2 = c[k] + p.direction * (p.max - p.min) * dt / 9;
          if (v2 > p.max) {
            v2 = p.max;
            p.direction = -1;
          }
          if (v2 < p.min) {
            v2 = p.min;
            p.direction = 1;
          }
          c[k] = v2;
          $2("#coef-" + k).value = v2;
          $2("#value-" + k).value = Number(v2.toFixed(3));
        }
        draw();
      }
      raf = requestAnimationFrame(animate);
    }
    const visibility = () => {
      if (document.hidden) stopAll();
    };
    document.addEventListener("visibilitychange", visibility);
    experiments = mountExplorations({ svg: $2("#function-graph"), redraw: draw, free, settings: s.exploration, onSettings: (value) => {
      s.exploration = value;
    } });
    ($2(".function-view-actions") || $2(".plot-toolbar")).prepend(desktopActions);
    draw();
    attachTrace($2("#function-graph"), () => options);
    const removeZoom = attachGraphZoom(
      $2("#function-graph"),
      () => options,
      setWindow
    );
    const removePan = attachGraphPan(
      $2("#function-graph"),
      () => options,
      setWindow
    );
    $2("#function-graph").onkeydown = (e) => {
      if (["+", "=", "-", "0"].includes(e.key)) {
        e.preventDefault();
        if (e.key === "0") resetWindow();
        else setWindow(zoomWindow(windowState, e.key === "-" ? 1.25 : 0.8));
      }
    };
    for (const format of ["svg", "png"])
      $2("#export-" + format).onclick = async () => {
        try {
          await downloadGraph(
            free ? options : { ...options, legend: true },
            format
          );
          toast2("Figura exportada com fundo transparente.");
        } catch (e) {
          toast2(e.message);
        }
      };
    const removeExpanded = bindExpandedView($2(".stage-column"), $2("#expand-stage"));
    const removeAR = bindFunctionsAR({ getOptions: () => options, state: s, beforeOpen: stopAll });
    refreshPoints();
    $2("#find-special").onclick = () => {
      const found = findSpecialPoints(
        options.curves,
        options,
        $2("#special-kind").value
      );
      $2("#special-results").innerHTML = found.length ? found.slice(0, 30).map(
        (p, i) => `<button class="special-result" data-pin-special="${i}">\uFF0B Fixar ${xml(p.kind)} ${xml(p.description)} \xB7 (${decimal(p.x)}; ${decimal(p.y)})</button>`
      ).join("") : "<p class=small>Nenhum ponto desse tipo encontrado na janela atual.</p>";
      document.querySelectorAll("[data-pin-special]").forEach(
        (el) => el.onclick = () => {
          if (pinned.length >= 12) {
            toast2("Limite de 12 pontos fixados. Remova um para continuar.");
            return;
          }
          const p = found[+el.dataset.pinSpecial];
          if (pinned.some(
            (q) => Math.abs(q.x - p.x) < 1e-7 && Math.abs(q.y - p.y) < 1e-7
          )) {
            el.disabled = true;
            el.textContent = "Ponto j\xE1 fixado";
            return;
          }
          const used = new Set(pinned.map((q) => q.label));
          const label = "ABCDEFGHIJKL".split("").find((l) => !used.has(l)) || "P";
          pinned.push({ x: p.x, y: p.y, label, project: true });
          el.disabled = true;
          el.textContent = `${label} fixado \xB7 (${decimal(p.x)}; ${decimal(p.y)})`;
          refreshPoints();
          draw();
        }
      );
    };
    common2();
    return () => {
      stopAll();
      removeZoom();
      removePan();
      experiments.cleanup();
      removeAR();
      removeExpanded();
      document.removeEventListener("visibilitychange", visibility);
    };
  }

  // outputs/exploracao-matematica/assets/app.js
  var $ = (s) => document.querySelector(s);
  var fmt = (n, d = 2) => n === null || !Number.isFinite(n) ? "\u2014" : n.toLocaleString("pt-BR", { maximumFractionDigits: d });
  var pct = (n) => n === null ? "indefinida" : fmt(n * 100, 1) + "%";
  var esc3 = (s) => String(s).replace(
    /[&<>"']/g,
    (c) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    })[c]
  );
  var icons = {
    geometria: `<path d="M100 28 160 61 160 131 100 165 40 131 40 61Z" fill="#b4cc9d" stroke="#476a43" stroke-width="1.7"/><path d="m40 61 60 35 60-35M100 96v69" fill="none" stroke="#476a43" stroke-width="1.7"/><path d="m100 28 0 69" stroke="#476a43" stroke-dasharray="4 5"/><path d="m40 131 60-34 60 34" fill="none" stroke="#476a43" stroke-dasharray="4 5"/><circle cx="100" cy="96" r="4" fill="#194c40"/>`,
    funcoes: `<path d="M25 135H180M55 165V20" stroke="#b0a5c1"/><path d="M26 38Q90 212 175 40" fill="none" stroke="#8965b2" stroke-width="3"/><path d="M27 140 174 55" stroke="#c0abda" stroke-width="2"/><circle cx="100" cy="118" r="5" fill="#8965b2"/><text x="132" y="148" fill="#8965b2" font-family="Georgia" font-size="18">f(x)</text>`,
    estatistica: `<path d="M30 150H182" stroke="#cabda7"/><rect x="42" y="98" width="23" height="52" rx="3" fill="#e5b981"/><rect x="77" y="63" width="23" height="87" rx="3" fill="#dca264"/><rect x="112" y="31" width="23" height="119" rx="3" fill="#bf7948"/><rect x="147" y="83" width="23" height="67" rx="3" fill="#e5b981"/><path d="M25 81H180" stroke="#976139" stroke-dasharray="5 5"/><circle cx="123" cy="31" r="4" fill="#976139"/>`,
    probabilidade: `<g transform="rotate(-12 80 90)"><rect x="30" y="40" width="92" height="92" rx="15" fill="#d3e1eb" stroke="#56819b" stroke-width="1.5"/><g fill="#56819b"><circle cx="52" cy="62" r="6"/><circle cx="100" cy="62" r="6"/><circle cx="76" cy="86" r="6"/><circle cx="52" cy="110" r="6"/><circle cx="100" cy="110" r="6"/></g></g><circle cx="145" cy="125" r="33" fill="#eef5f8" stroke="#56819b" stroke-width="1.5"/><circle cx="145" cy="125" r="25" fill="none" stroke="#a5bdcb"/><text x="145" y="134" text-anchor="middle" font-size="26" fill="#56819b" font-family="Georgia">\xBD</text>`
  };
  var svgArt = (type) => `<svg viewBox="0 0 210 190" aria-hidden="true">${icons[type]}</svg>`;
  var topics = [
    [
      "funcoes",
      "Fun\xE7\xF5es",
      "Mude os par\xE2metros. Veja cada transforma\xE7\xE3o no gr\xE1fico.",
      ["7 fam\xEDlias", "Editor de gr\xE1ficos"]
    ],
    [
      "geometria",
      "Geometria espacial",
      "Gire, desmonte e descubra o que d\xE1 forma ao espa\xE7o.",
      ["6 s\xF3lidos", "Planifica\xE7\xF5es"]
    ]
  ];
  var state = {
    geometry: defaultGeometry(),
    functions: defaultFunctions(),
    stats: { text: "4; 5; 5; 6; 7; 7; 8; 8; 9; 11", sample: false },
    prob: {
      tab: "simulacao",
      mode: "moeda",
      event: 0,
      p: 0.5,
      counts: [0, 0],
      history: []
    },
    conditional: { a: 30, b: 20, c: 10, d: 40, reverse: false },
    binomial: { n: 5, p: 0.5, tab: "pascal", k: 2 }
  };
  var cleanupLab = () => {
  };
  var current = "inicio";
  var toastTimer;
  var controlsOpen = false;
  function toast(text) {
    $("#toast").textContent = text;
    $("#toast").style.display = "block";
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => $("#toast").style.display = "none", 4e3);
  }
  function range(id, label, v2, min, max, step = 1, suffix = "") {
    return `<label class="field" for="${id}"><span>${label}<output id="${id}-out">${fmt(v2)}${suffix}</output></span><input id="${id}" type="range" min="${min}" max="${max}" step="${step}" value="${v2}"></label>`;
  }
  function select(id, label, options, value) {
    return `<label class="field" for="${id}"><span>${label}</span><select id="${id}">${options.map(([v2, l]) => `<option value="${v2}" ${v2 === value ? "selected" : ""}>${l}</option>`).join("")}</select></label>`;
  }
  function check(id, label, value) {
    return `<label class="check"><input type="checkbox" id="${id}" ${value ? "checked" : ""}>${label}</label>`;
  }
  function metric(label, value, detail = "") {
    return `<div class="metric"><span>${label}</span><strong>${value}</strong>${detail ? `<small>${detail}</small>` : ""}</div>`;
  }
  function bindRange(id, obj, key, callback) {
    $("#" + id).addEventListener("input", (e) => {
      obj[key] = +e.target.value;
      $("#" + id + "-out").textContent = fmt(obj[key]);
      callback();
    });
  }
  var plans = {
    geometria: {
      title: "O que acontece quando o s\xF3lido cresce?",
      time: "15\u201320 min",
      question: "Se a aresta do cubo dobrar, a \xE1rea e o volume tamb\xE9m dobram? Formule uma hip\xF3tese antes de mover o controle.",
      steps: [
        "Antecipar: pe\xE7a que cada grupo registre quanto a \xE1rea e o volume devem crescer ao dobrar a aresta.",
        "Experimentar: comece com a = 2 e passe para a = 4. Compare 24 e 96 u.a.; 8 e 64 u.v.",
        "Explicar: relacione os fatores 4 e 8 com as dimens\xF5es 2 e 3 das f\xF3rmulas. Abra a planifica\xE7\xE3o para contar as faces."
      ],
      answer: "Ao multiplicar todas as dimens\xF5es por k, a \xE1rea \xE9 multiplicada por k\xB2 e o volume por k\xB3. No cubo: dobrar a aresta quadruplica a \xE1rea e multiplica o volume por 8."
    },
    funcoes: {
      title: "Do par\xE2metro \xE0 transforma\xE7\xE3o",
      time: "15\u201320 min",
      question: "Na fun\xE7\xE3o quadr\xE1tica, o que muda quando a passa de positivo para negativo? E quando c aumenta?",
      steps: [
        "Antecipar: desenhe uma hip\xF3tese para y = x\xB2 e y = \u2212x\xB2 antes de alterar a.",
        "Experimentar: altere a e depois c, mantendo b = 0. Compare a abertura, a concavidade e a altura do v\xE9rtice.",
        "Explicar: discuta por que a = 0 deixa de produzir uma fun\xE7\xE3o quadr\xE1tica. Explore a mesma ideia de transforma\xE7\xE3o nas outras fam\xEDlias."
      ],
      answer: "O sinal de a determina a concavidade; |a| influencia a abertura. Somar c desloca verticalmente o gr\xE1fico. Quando a = 0, a express\xE3o se reduz a uma fun\xE7\xE3o afim (ou constante)."
    },
    estatistica: {
      title: "Uma medida conta toda a hist\xF3ria?",
      time: "15 min",
      question: "Acrescente um valor muito alto. Qual medida muda mais: a m\xE9dia ou a mediana? O que acontece com o desvio padr\xE3o?",
      steps: [
        "Antecipar: calcule e registre a m\xE9dia e a mediana do conjunto inicial.",
        "Experimentar: clique em \u201CAdicionar valor extremo\u201D e compare as medidas e o gr\xE1fico.",
        "Explicar: discuta quando a mediana pode representar melhor um conjunto assim\xE9trico e por que dispers\xE3o tamb\xE9m importa."
      ],
      answer: "Valores extremos podem afetar fortemente a m\xE9dia e o desvio padr\xE3o. A mediana depende da posi\xE7\xE3o dos valores ordenados e costuma ser menos sens\xEDvel. Isso n\xE3o significa que ela nunca muda."
    },
    probabilidade: {
      title: "O acaso tem mem\xF3ria?",
      time: "15\u201320 min",
      question: "Se uma moeda mostrar cara cinco vezes seguidas, a probabilidade de cara no pr\xF3ximo lan\xE7amento muda?",
      steps: [
        "Antecipar: registre previs\xF5es para 10 e 1.000 lan\xE7amentos de uma moeda equilibrada.",
        "Experimentar: simule lotes crescentes. Compare a frequ\xEAncia relativa com a probabilidade te\xF3rica.",
        "Explicar: diferencie independ\xEAncia entre lan\xE7amentos e estabiliza\xE7\xE3o da frequ\xEAncia relativa em muitas repeti\xE7\xF5es."
      ],
      answer: "Em lan\xE7amentos independentes de uma moeda equilibrada, P(cara) continua 50%. Frequ\xEAncias relativas tendem a se aproximar da probabilidade com muitas repeti\xE7\xF5es, mas n\xE3o h\xE1 compensa\xE7\xE3o obrigat\xF3ria nem converg\xEAncia monot\xF4nica."
    }
  };
  function home() {
    return `<div class="home"><section class="hero"><div class="hero-copy"><div class="eyebrow"><span class="dot"></span> UM LABORAT\xD3RIO PARA A SALA DE AULA</div><h1>A matem\xE1tica faz<br>mais sentido quando<br><em>voc\xEA explora.</em></h1><p>Transforme conceitos em descobertas. Um espa\xE7o para professores e alunos experimentarem, juntos.</p><a class="cta" href="#geometria">Come\xE7ar a explorar <span>\u2197</span></a></div><div class="hero-art"><svg viewBox="0 0 480 380" aria-hidden="true"><defs><pattern id="gridhero" width="28" height="28" patternUnits="userSpaceOnUse"><path d="M28 0H0V28" fill="none" stroke="#91b79b" stroke-opacity=".13"/></pattern></defs><circle cx="250" cy="190" r="145" fill="none" stroke="#83ab8e" stroke-opacity=".25" stroke-dasharray="3 7"/><path d="M84 280H405M140 330V46" stroke="#81a58c" stroke-opacity=".6"/><path d="M82 111Q218 444 390 76" stroke="#c4d79a" stroke-width="2.5" fill="none"/><g transform="translate(140 58) scale(1.25)"><path d="m90 15 65 37v76l-65 38-65-38V52Z" fill="#d3e9ad" fill-opacity=".8" stroke="#dbefbd"/><path d="m25 52 65 39 65-39M90 91v75" fill="none" stroke="#f3f7df" stroke-width="1.3"/><path d="M90 15V91m-65 37 65-37 65 37" fill="none" stroke="#194c40" stroke-dasharray="4 5"/><path d="m25 52 65 39v75l-65-38Z" fill="#80a77f" fill-opacity=".7"/></g><circle cx="264" cy="275" r="5" fill="#e4f3bc"/><text x="327" y="315" font-family="Georgia" font-style="italic" font-size="25" fill="#b5cda6">f(x)</text><text x="85" y="91" font-family="Georgia" font-size="26" fill="#d5e7bf" transform="rotate(-12 85 91)">\u2211</text><g transform="translate(350 42) rotate(12)"><rect width="52" height="52" rx="11" fill="#f3f4dd"/><g fill="#194c40"><circle cx="15" cy="15" r="3"/><circle cx="37" cy="15" r="3"/><circle cx="26" cy="26" r="3"/><circle cx="15" cy="37" r="3"/><circle cx="37" cy="37" r="3"/></g></g><text x="76" y="335" fill="#bfd4b8" font-size="11" font-family="monospace">OBSERVAR \u2192 CONJECTURAR \u2192 DESCOBRIR</text></svg></div></section><div class="intro-row"><span><b>\u2733</b> Feito para ensinar e aprender</span><span><b>\u2194</b> Interativo, do conceito \xE0 descoberta</span><span><b>\u2713</b> Livre para explorar. Sem cadastro.</span></div><section aria-labelledby="areas-title"><div class="section-title"><div><h2 id="areas-title">Por onde vamos come\xE7ar?</h2><p>Escolha uma \xE1rea. Deixe a curiosidade conduzir.</p></div><span>${String(topics.length).padStart(2, "0")} \xE1reas de explora\xE7\xE3o</span></div><div class="cards">${topics.map(([id, title, desc, tags], i) => `<a class="topic-card" href="#${id}"><div class="card-art"><span class="card-number">0${i + 1} /</span>${svgArt(id)}</div><div class="card-body"><h3>${title}</h3><p>${desc}</p><div class="tags">${tags.map((t) => `<span class="tag">${t}</span>`).join("")}</div><span class="card-link">Abrir laborat\xF3rio <span>\u2197</span></span></div></a>`).join("")}</div></section></div>`;
  }
  function lessonPlan() {
    if (current === "geometria" && state.geometry.type !== "cubo") {
      const type = state.geometry.type, base = plans.geometria;
      const lessons = {
        prisma: [
          "Como o volume responde \xE0 altura?",
          "Mantenha a base do prisma e dobre apenas a altura. A \xE1rea total tamb\xE9m dobra?",
          "Compare alturas 3 e 6 com a mesma base.",
          "O volume dobra. A \xE1rea lateral dobra, mas a \xE1rea das duas bases permanece a mesma."
        ],
        piramide: [
          "Uma pir\xE2mide dentro de um prisma",
          "Compare a pir\xE2mide com um prisma de mesma base e altura. Que rela\xE7\xE3o aparece entre os volumes?",
          "Use uma base quadrada de lado 4 e altura 6; no prisma, configure tamb\xE9m b = 4.",
          "O volume da pir\xE2mide \xE9 um ter\xE7o do volume do prisma de mesma base e altura. O ap\xF3tema lateral \xE9 diferente da altura."
        ],
        cilindro: [
          "Desenrolando a superf\xEDcie",
          "Qual deve ser a largura do ret\xE2ngulo na planifica\xE7\xE3o do cilindro? Como ela se relaciona com o raio?",
          "Abra a planifica\xE7\xE3o e relacione a largura do ret\xE2ngulo \xE0 circunfer\xEAncia da base.",
          "A largura \xE9 2\u03C0r; a altura do ret\xE2ngulo \xE9 h. A \xE1rea lateral \xE9 2\u03C0rh, \xE0 qual somamos as \xE1reas dos dois discos."
        ],
        cone: [
          "Um cone, um cilindro e uma hip\xF3tese",
          "Um cone e um cilindro t\xEAm o mesmo raio e a mesma altura. Seus volumes s\xE3o iguais?",
          "Compare cone e cilindro com r = 3 e h = 4. Ative a geratriz e diferencie-a da altura.",
          "O cone tem um ter\xE7o do volume do cilindro correspondente. Sua planifica\xE7\xE3o \xE9 um setor circular de raio g mais o disco da base."
        ],
        esfera: [
          "A esfera pode virar um plano?",
          "O que acontece com a \xE1rea e o volume ao dobrar o raio? Por que n\xE3o h\xE1 planifica\xE7\xE3o exata da esfera?",
          "Compare r = 2 e r = 4. Discuta a diferen\xE7a entre uma esfera e uma superf\xEDcie cil\xEDndrica.",
          "Dobrar o raio quadruplica a \xE1rea e multiplica o volume por 8. A superf\xEDcie esf\xE9rica n\xE3o pode ser planificada sem deforma\xE7\xE3o."
        ]
      };
      if ((state.geometry.frustum || state.geometry.view === "section") && ["cone", "piramide"].includes(type))
        lessons[type] = [
          "Um tronco como diferen\xE7a de s\xF3lidos",
          "Se a medida da base menor for metade da maior, a parte retirada tem metade do volume do s\xF3lido original?",
          "Configure a base maior com medida 4, a menor com medida 2 e a altura do tronco igual a 6. Reconstrua no papel o v\xE9rtice retirado e identifique os s\xF3lidos semelhantes.",
          "A raz\xE3o entre comprimentos \xE9 1/2; entre \xE1reas, 1/4; entre volumes, 1/8. Neste exemplo, o s\xF3lido original tem altura 12 e a parte retirada, 6. O tronco conserva 7/8 do volume original. Sua altura n\xE3o \xE9 a altura do s\xF3lido original."
        ];
      const [title, question, experiment, answer] = lessons[type];
      return {
        ...base,
        title,
        question,
        steps: [
          "Antecipar: registre as hip\xF3teses da turma antes de alterar os controles.",
          experiment,
          "Explicar: confronte as hip\xF3teses com a visualiza\xE7\xE3o e com as f\xF3rmulas."
        ],
        answer
      };
    }
    if (current === "funcoes" && state.functions.mode !== "free" && state.functions.curves[state.functions.active].type !== "quadratica") {
      const type = state.functions.curves[state.functions.active].type, lessons = {
        afim: [
          "Inclina\xE7\xE3o e ponto de partida",
          "O que muda quando alteramos a? E quando mudamos apenas b?",
          "Compare y = 2x + 1, y = \u22122x + 1 e y = 2x + 3.",
          "O coeficiente a controla a inclina\xE7\xE3o e o sentido de crescimento. O coeficiente b \xE9 a ordenada na origem."
        ],
        exponencial: [
          "Crescer ou decrescer?",
          "O que acontece quando a base passa de 2 para 0,5? E se a base for 1?",
          "Mantenha a = 1 e c = 0. Compare b = 2, b = 0,5 e b = 1.",
          "Para a > 0, bases maiores que 1 produzem crescimento e bases entre 0 e 1 produzem decaimento. A base 1 produz uma constante."
        ],
        trigonometrica: [
          "O ritmo de uma onda",
          "Qual par\xE2metro muda a altura da onda? Qual muda o intervalo entre as repeti\xE7\xF5es?",
          "Compare b = 1 e b = 2; depois mantenha b = 1 e compare c = 1 e c = 2.",
          "Em a + b sen(cx + d), a amplitude \xE9 |b| e o per\xEDodo \xE9 2\u03C0/|c| para b e c n\xE3o nulos. A fase d desloca a onda horizontalmente em \u2212d/c. Na tangente, o per\xEDodo \xE9 \u03C0/|c|."
        ]
      };
      const [title, question, experiment, answer] = lessons[type] || [
        "Transforma\xE7\xF5es e dom\xEDnio",
        "Como a curva responde a cada coeficiente? Quais valores de x s\xE3o permitidos?",
        "Adicione uma segunda equa\xE7\xE3o e altere um coeficiente por vez.",
        "Compare o dom\xEDnio, a posi\xE7\xE3o da curva e seu comportamento. Registre as conclus\xF5es com a express\xE3o alg\xE9brica."
      ];
      return {
        ...plans.funcoes,
        title,
        question,
        steps: [
          "Antecipar: desenhe a transforma\xE7\xE3o esperada.",
          experiment,
          "Explicar: descreva o papel de cada par\xE2metro com palavras e express\xF5es."
        ],
        answer
      };
    }
    return plans[current];
  }
  function shell(title, subtitle, controls, content, subnav = "") {
    const plan = lessonPlan();
    return `<div class="lab"><div class="breadcrumb"><a href="#inicio">In\xEDcio</a><span>/</span><span>${title}</span></div><div class="lab-title"><div><h1>${title}</h1><p>${subtitle}</p></div><div class="lab-actions"><button id="reset">\u21BA Reiniciar</button><button id="share">\u2197 Compartilhar</button><button id="present">\u26F6 ${document.body.classList.contains("presenting") ? "Sair da apresenta\xE7\xE3o" : "Apresentar"}</button></div></div>${subnav}<div class="workspace ${controlsOpen ? "controls-open" : ""}"><button class="mobile-controls" id="toggle-controls" aria-expanded="${controlsOpen}" aria-controls="lab-controls">Ajustar explora\xE7\xE3o <span>${controlsOpen ? "\u2212" : "\uFF0B"}</span></button><aside id="lab-controls" class="controls" aria-label="Controles do laborat\xF3rio">${controls}</aside><section class="stage-column" aria-label="Visualiza\xE7\xE3o e resultados">${content}</section></div><section class="insight"><h2>\u2733 Para investigar<br>com a turma</h2><p>${plan.question}</p><button id="lesson">Roteiro de aula \u2197</button></section><section class="teacher-notes" id="lesson-notes" hidden><div class="eyebrow">${plan.time} \xB7 INVESTIGA\xC7\xC3O GUIADA</div><h3>${plan.title}</h3><ol>${plan.steps.map((s) => `<li>${s}</li>`).join("")}</ol><details><summary>Notas para o professor</summary><p>${plan.answer}</p></details><button id="print">Imprimir roteiro</button></section></div>`;
  }
  function common() {
    $("#toggle-controls").onclick = () => {
      const open = $(".workspace").classList.toggle("controls-open");
      controlsOpen = open;
      $("#toggle-controls").setAttribute("aria-expanded", open);
      $("#toggle-controls").innerHTML = "Ajustar explora\xE7\xE3o <span>" + (open ? "\u2212" : "\uFF0B") + "</span>";
    };
    $("#reset").onclick = () => {
      if (current === "geometria") state.geometry = defaultGeometry();
      if (current === "funcoes") state.functions = defaultFunctions();
      if (current === "estatistica")
        Object.assign(state.stats, {
          text: "4; 5; 5; 6; 7; 7; 8; 8; 9; 11",
          sample: false
        });
      if (current === "probabilidade") {
        Object.assign(state.prob, {
          mode: "moeda",
          event: 0,
          p: 0.5,
          counts: [0, 0],
          history: []
        });
        Object.assign(state.conditional, {
          a: 30,
          b: 20,
          c: 10,
          d: 40,
          reverse: false
        });
        Object.assign(state.binomial, { n: 5, p: 0.5, tab: "pascal", k: 2 });
      }
      render();
    };
    $("#present").onclick = () => {
      document.body.classList.toggle("presenting");
      $("#present").textContent = document.body.classList.contains("presenting") ? "\u26F6 Sair da apresenta\xE7\xE3o" : "\u26F6 Apresentar";
    };
    $("#share").onclick = share;
    $("#lesson").onclick = () => {
      let el = $("#lesson-notes");
      el.hidden = !el.hidden;
      $("#lesson").setAttribute("aria-expanded", !el.hidden);
      if (!el.hidden) el.scrollIntoView({ behavior: "smooth", block: "nearest" });
    };
    $("#print").onclick = () => window.print();
  }
  function geometry() {
    cleanupLab = mountGeometry({
      $,
      fmt,
      range,
      select,
      check,
      metric,
      shell,
      common,
      render,
      downloadSVG,
      toast,
      state
    });
  }
  function downloadSVG(id, name) {
    let original = $("#" + id), copy = original.cloneNode(true);
    copy.setAttribute("xmlns", "http://www.w3.org/2000/svg");
    copy.insertAdjacentHTML(
      "afterbegin",
      '<style>text{font-family:sans-serif;fill:#203831;font-size:12px}.plot-value{font-weight:600}</style><rect width="100%" height="100%" fill="#fcfdf9"/>'
    );
    const url = URL.createObjectURL(
      new Blob([new XMLSerializer().serializeToString(copy)], {
        type: "image/svg+xml"
      })
    ), a = document.createElement("a");
    a.href = url;
    a.download = name + ".svg";
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1e3);
    toast("Imagem SVG exportada.");
  }
  function functionsLab() {
    cleanupLab = mountFunctions({
      $,
      fmt,
      range,
      select,
      check,
      metric,
      shell,
      common,
      render,
      state,
      toast
    });
  }
  function statisticsLab() {
    const s = state.stats;
    $("#main").innerHTML = shell(
      "Estat\xEDstica",
      "Encontre hist\xF3rias nos dados. Investigue o que as medidas revelam.",
      `<div class="control-title">Seus dados <span>\u25A5</span></div><label class="field" for="data"><span>Valores do conjunto</span><textarea id="data" spellcheck="false">${esc3(s.text)}</textarea></label><p class="small">Separe com espa\xE7o ou ponto e v\xEDrgula. Use v\xEDrgula para decimais: 4; 5,5; 7. At\xE9 500 valores.</p><button id="apply-data" class="primary wide">Atualizar dados</button><p class="error" id="data-error" role="alert"></p><div class="control-section"><h2>Experimente</h2><div class="inline-actions"><button id="outlier">+ Valor extremo</button><button id="example">Outro conjunto</button></div>${select(
        "variance-type",
        "C\xE1lculo da dispers\xE3o",
        [
          ["population", "Popula\xE7\xE3o (divide por n)"],
          ["sample", "Amostra (divide por n \u2212 1)"]
        ],
        s.sample ? "sample" : "population"
      )}<p class="small">Use popula\xE7\xE3o para descrever todo o grupo observado; amostra para estimar a vari\xE2ncia de uma popula\xE7\xE3o maior.</p></div>`,
      `<div class="stage-top"><strong>Distribui\xE7\xE3o dos valores</strong><span class="pill" id="data-count"></span></div><div class="stage"><svg id="stats-plot" viewBox="0 0 800 420" role="img" aria-label="Gr\xE1fico de frequ\xEAncias dos valores"></svg><div class="stage-tools"><button id="stats-export" aria-label="Baixar gr\xE1fico de dados">\u2193</button></div></div><div class="legend"><span><i></i>Frequ\xEAncia absoluta</span><span><i class="violet"></i>M\xE9dia (linha tracejada)</span></div><div class="metrics" id="central"></div><div class="metrics" id="dispersion"></div><div class="table-wrap"><details><summary class="small">Ver tabela de frequ\xEAncias e dados ordenados</summary><div id="stats-table"></div></details></div>`
    );
    $("#apply-data").onclick = () => {
      try {
        parseData($("#data").value);
        s.text = $("#data").value;
        drawStats();
        $("#data-error").textContent = "";
      } catch (e) {
        $("#data-error").textContent = e.message;
      }
    };
    $("#variance-type").onchange = (e) => {
      s.sample = e.target.value === "sample";
      drawStats();
    };
    $("#outlier").onclick = () => {
      let data = parseData(s.text);
      if (data.length >= 500) {
        toast("O limite \xE9 500 valores.");
        return;
      }
      let max = Math.max(...data), min = Math.min(...data), v2 = Math.min(1e9, max + Math.max(1, max - min) * 5);
      data.push(v2);
      s.text = data.map((n) => String(n).replace(".", ",")).join("; ");
      $("#data").value = s.text;
      drawStats();
    };
    $("#example").onclick = () => {
      s.text = "2; 2; 4; 4; 6; 6; 8; 8; 10; 10";
      $("#data").value = s.text;
      drawStats();
    };
    $("#stats-export").onclick = () => downloadSVG("stats-plot", "estatistica");
    drawStats();
    common();
  }
  function drawStats() {
    let s = state.stats, values = parseData(s.text), m = statistics(values, s.sample);
    $("#data-count").textContent = m.n + " OBSERVA\xC7\xD5ES";
    $("#central").innerHTML = metric("M\xE9dia", fmt(m.mean), "Soma dos valores \xF7 n") + metric("Mediana", fmt(m.median), "Centro dos dados ordenados") + metric(
      "Moda",
      m.modes.length ? m.modes.slice(0, 5).map((x) => fmt(x)).join("; ") + (m.modes.length > 5 ? "\u2026" : "") : "Amodal",
      m.modes.length ? "Maior frequ\xEAncia" : "Nenhum valor se repete"
    );
    $("#dispersion").innerHTML = metric("Amplitude", fmt(m.range), "M\xE1ximo \u2212 m\xEDnimo") + metric(
      "Vari\xE2ncia " + (s.sample ? "amostral" : "populacional"),
      fmt(m.variance),
      m.variance === null ? "Necessita de n \u2265 2" : "Soma dos desvios\xB2 \xF7 " + (s.sample ? "(n \u2212 1)" : "n")
    ) + metric("Desvio padr\xE3o", fmt(m.std), "Raiz quadrada da vari\xE2ncia");
    let entries = [...m.frequencies].sort((a, b) => a[0] - b[0]), binned = entries.length > 25, bins;
    if (binned) {
      let count = 12, w = (m.max - m.min) / count;
      bins = Array.from({ length: count }, (_, i) => ({
        x: m.min + (i + 0.5) * w,
        n: 0,
        label: fmt(m.min + i * w) + " a " + fmt(m.min + (i + 1) * w)
      }));
      values.forEach(
        (v2) => bins[Math.min(count - 1, Math.floor((v2 - m.min) / w))].n++
      );
    } else bins = entries.map(([x, n]) => ({ x, n, label: fmt(x) }));
    let span = m.max - m.min || 2, lo = m.min - span * 0.1, hi = m.max + span * 0.1, X = (x) => 70 + (x - lo) / (hi - lo) * 660, peak = Math.max(...bins.map((b) => b.n)), V = (y) => 340 - y / peak * 265, width = binned ? 660 / bins.length * 0.8 : Math.min(
      45,
      ...bins.slice(1).map((b, i) => (X(b.x) - X(bins[i].x)) * 0.75)
    );
    let html = '<text x="70" y="27" class="plot-label">Frequ\xEAncia</text>';
    for (let i = 0; i <= 4; i++) {
      let n = peak * i / 4;
      html += `<path d="M70 ${V(n)}H740" stroke="#e0e6dc"/><text x="57" y="${V(n) + 4}" text-anchor="end" class="plot-label">${fmt(n, 1)}</text>`;
    }
    bins.forEach(
      (b, i) => html += `<rect x="${X(b.x) - width / 2}" y="${V(b.n)}" width="${width}" height="${340 - V(b.n)}" rx="4" fill="#94b57f"><title>${esc3(b.label)}: ${b.n}</title></rect><text x="${X(b.x)}" y="${V(b.n) - 9}" text-anchor="middle" class="plot-value">${b.n}</text>${bins.length <= 12 || i % 2 === 0 ? `<text x="${X(b.x)}" y="364" text-anchor="middle" class="plot-label">${fmt(b.x, 1)}</text>` : ""}`
    );
    html += `<path d="M${X(m.mean)} 45V341" stroke="#7557a4" stroke-width="2" stroke-dasharray="6 5"/><text x="${Math.max(90, Math.min(680, X(m.mean) + 8))}" y="48" fill="#7557a4" font-family="sans-serif" font-size="12">M\xE9dia ${fmt(m.mean)}</text><text x="400" y="400" text-anchor="middle" class="plot-label">${binned ? "Valores agrupados em 12 intervalos (r\xF3tulos nos centros)" : "Valor observado"}</text>`;
    $("#stats-plot").innerHTML = html;
    $("#stats-table").innerHTML = `<p class="small">${m.sorted.map((x) => fmt(x)).join(" \xB7 ")}</p><table class="data-table"><thead><tr><th>Valor</th><th>Frequ\xEAncia</th><th>Frequ\xEAncia relativa</th></tr></thead><tbody>${entries.map(([v2, n]) => `<tr><td>${fmt(v2)}</td><td>${n}</td><td>${pct(n / m.n)}</td></tr>`).join("")}</tbody></table>`;
  }
  function probabilityLab() {
    const tabs = [
      ["simulacao", "Experimentos"],
      ["condicional", "Probabilidade condicional"],
      ["binomio", "Bin\xF4mio de Newton"]
    ], s = state.prob, subnav = `<div class="subnav" aria-label="T\xF3picos de probabilidade">${tabs.map(([id, l]) => `<button data-prob="${id}" class="${s.tab === id ? "selected" : ""}" aria-pressed="${s.tab === id}">${l}</button>`).join("")}</div>`;
    if (s.tab === "simulacao") simulation(subnav);
    else if (s.tab === "condicional") conditionalLab(subnav);
    else binomialLab(subnav);
    document.querySelectorAll("[data-prob]").forEach(
      (b) => b.onclick = () => {
        s.tab = b.dataset.prob;
        render();
      }
    );
    common();
  }
  function simulation(subnav) {
    const s = state.prob, labels = s.mode === "moeda" ? ["Cara", "Coroa"] : s.mode === "dado" ? ["1", "2", "3", "4", "5", "6"] : Array.from({ length: 11 }, (_, i) => String(i + 2));
    $("#main").innerHTML = shell(
      "Probabilidade",
      "Experimente o acaso. Compare previs\xF5es e resultados.",
      `<div class="control-title">Seu experimento <span>\u2684</span></div>${select(
        "experiment",
        "O que vamos lan\xE7ar?",
        [
          ["moeda", "Uma moeda"],
          ["dado", "Um dado de 6 faces"],
          ["dois", "Dois dados \xB7 soma"]
        ],
        s.mode
      )}${select(
        "event",
        "Evento observado",
        labels.map((l, i) => [String(i), l]),
        String(s.event)
      )}${s.mode === "moeda" ? range("coin-p", "Probabilidade de cara", s.p, 0, 1, 0.05) : '<p class="small">Dados equilibrados e lan\xE7amentos independentes.</p>'}<div class="control-section"><h2>Simular lan\xE7amentos</h2><button id="roll-one" class="primary wide">Lan\xE7ar uma vez</button><div class="inline-actions"><button data-roll="10">+ 10</button><button data-roll="100">+ 100</button><button data-roll="1000">+ 1.000</button></div><button id="clear-rolls" class="quiet wide">Limpar resultados</button><p class="small">Os resultados s\xE3o aleat\xF3rios. Mudar o experimento ou a probabilidade inicia uma nova amostra.</p><div id="last-roll" class="small" role="status"></div></div>`,
      `<div class="stage-top"><strong>Frequ\xEAncia observada \xD7 probabilidade</strong><span class="pill">SIMULA\xC7\xC3O</span></div><div class="stage"><svg id="prob-plot" viewBox="0 0 800 380" role="img" aria-label="Compara\xE7\xE3o das frequ\xEAncias observadas e te\xF3ricas"></svg></div><div class="legend"><span><i></i>Frequ\xEAncia observada</span><span><i class="violet"></i>Probabilidade te\xF3rica (tra\xE7o)</span></div><div class="metrics" id="prob-metrics" aria-live="polite"></div><div class="table-wrap"><details><summary class="small">Contagens e frequ\xEAncias</summary><div id="prob-table"></div></details></div>`,
      subnav
    );
    $("#experiment").onchange = (e) => {
      s.mode = e.target.value;
      s.event = 0;
      s.counts = Array(s.mode === "moeda" ? 2 : s.mode === "dado" ? 6 : 11).fill(
        0
      );
      s.history = [];
      render();
    };
    $("#event").onchange = (e) => {
      s.event = +e.target.value;
      drawProbability();
    };
    if ($("#coin-p"))
      bindRange("coin-p", s, "p", () => {
        s.counts = [0, 0];
        s.history = [];
        drawProbability();
      });
    $("#roll-one").onclick = () => roll(1);
    document.querySelectorAll("[data-roll]").forEach((b) => b.onclick = () => roll(+b.dataset.roll));
    $("#clear-rolls").onclick = () => {
      s.counts.fill(0);
      s.history = [];
      drawProbability();
      $("#last-roll").textContent = "Amostra reiniciada.";
    };
    drawProbability();
  }
  function random() {
    const a = new Uint32Array(1);
    crypto.getRandomValues(a);
    return a[0] / 4294967296;
  }
  function roll(n) {
    const s = state.prob;
    let last;
    for (let i = 0; i < n; i++) {
      last = s.mode === "moeda" ? random() < s.p ? 0 : 1 : s.mode === "dado" ? Math.floor(random() * 6) : Math.floor(random() * 6) + Math.floor(random() * 6);
      s.counts[last]++;
    }
    drawProbability();
    $("#last-roll").textContent = `\xDAltimo resultado: ${s.mode === "moeda" ? last === 0 ? "cara" : "coroa" : s.mode === "dado" ? last + 1 : last + 2}.`;
  }
  function drawProbability() {
    const s = state.prob, total = s.counts.reduce((a, b) => a + b, 0), theory = s.mode === "moeda" ? [s.p, 1 - s.p] : s.mode === "dado" ? Array(6).fill(1 / 6) : Array.from({ length: 11 }, (_, i) => (6 - Math.abs(i - 5)) / 36), labels = s.mode === "moeda" ? ["Cara", "Coroa"] : s.mode === "dado" ? ["1", "2", "3", "4", "5", "6"] : Array.from({ length: 11 }, (_, i) => String(i + 2)), peak = Math.max(
      0.2,
      ...theory,
      ...s.counts.map((n) => total ? n / total : 0)
    ) * 1.2, Y = (v2) => 300 - v2 / peak * 240;
    let html = "";
    for (let i = 0; i <= 4; i++) {
      let v2 = peak * i / 4;
      html += `<path d="M70 ${Y(v2)}H740" stroke="#e0e6dc"/><text x="58" y="${Y(v2) + 4}" text-anchor="end" class="plot-label">${pct(v2)}</text>`;
    }
    const step = 650 / s.counts.length;
    labels.forEach((l, i) => {
      let x = 80 + step * (i + 0.5), width = Math.min(90, step * 0.6), v2 = total ? s.counts[i] / total : 0;
      html += `<rect x="${x - width / 2}" y="${Y(v2)}" width="${width}" height="${300 - Y(v2)}" fill="${i === s.event ? "#316449" : "#a8c299"}" rx="4"/><path d="M${x - width / 2 - 5} ${Y(theory[i])}h${width + 10}" stroke="#7557a4" stroke-width="3"/><text x="${x}" y="325" text-anchor="middle" class="plot-label">${l}</text>${total ? `<text x="${x}" y="${Y(v2) - 12}" text-anchor="middle" class="plot-value">${pct(v2)}</text>` : ""}`;
    });
    if (!total)
      html += '<text x="400" y="170" text-anchor="middle" class="plot-title">O que voc\xEA espera encontrar?</text><text x="400" y="195" text-anchor="middle" class="plot-label">Fa\xE7a o primeiro lan\xE7amento para come\xE7ar.</text>';
    $("#prob-plot").innerHTML = html;
    $("#prob-metrics").innerHTML = metric("Lan\xE7amentos", fmt(total, 0)) + metric(
      "Frequ\xEAncia de " + labels[s.event],
      total ? pct(s.counts[s.event] / total) : "\u2014",
      fmt(s.counts[s.event], 0) + " ocorr\xEAncias"
    ) + metric("Probabilidade te\xF3rica", pct(theory[s.event]), labels[s.event]);
    $("#prob-table").innerHTML = `<table class="data-table"><thead><tr><th>Resultado</th><th>Contagem</th><th>Observada</th><th>Te\xF3rica</th></tr></thead><tbody>${labels.map((l, i) => `<tr><td>${l}${i === s.event ? " \u2605" : ""}</td><td>${s.counts[i]}</td><td>${total ? pct(s.counts[i] / total) : "\u2014"}</td><td>${pct(theory[i])}</td></tr>`).join("")}</tbody></table><p class="small">Simula\xE7\xE3o pseudoaleat\xF3ria do navegador. Cada lan\xE7amento \xE9 independente.</p>`;
  }
  function conditionalLab(subnav) {
    const s = state.conditional;
    let field3 = (id, label) => `<label class="field" for="group-${id}"><span>${label}</span><input type="number" id="group-${id}" value="${s[id]}" min="0" max="1000" step="1"></label>`;
    $("#main").innerHTML = shell(
      "Probabilidade",
      "Quando sabemos algo, o espa\xE7o de possibilidades muda.",
      `<div class="control-title">Uma turma fict\xEDcia</div><p class="small"><strong>A:</strong> gosta de matem\xE1tica.<br><strong>B:</strong> participa do clube de ci\xEAncias.</p><div class="two-cols">${field3("a", "A e B")}${field3("b", "A e n\xE3o B")}${field3("c", "N\xE3o A e B")}${field3("d", "Nem A nem B")}</div><p class="error" id="conditional-error" role="alert"></p><div class="control-section">${select(
        "condition",
        "O que queremos saber?",
        [
          ["normal", "P(A | B)"],
          ["reverse", "P(B | A)"]
        ],
        s.reverse ? "reverse" : "normal"
      )}<p class="small" id="condition-explanation"></p></div>`,
      `<div class="stage-top"><strong>Diagrama de frequ\xEAncias</strong><span class="pill">CONDI\xC7\xC3O EM DESTAQUE</span></div><div class="stage"><svg id="conditional-plot" viewBox="0 0 800 400" role="img" aria-label="Diagrama das quatro regi\xF5es de eventos"></svg></div><div class="prob-result" id="conditional-result" aria-live="polite"></div><div class="metrics" id="conditional-metrics"></div><div class="table-wrap" id="conditional-table"></div>`,
      subnav
    );
    ["a", "b", "c", "d"].forEach(
      (k) => $("#group-" + k).oninput = (e) => {
        let v2 = +e.target.value;
        if (e.target.value === "" || !Number.isInteger(v2) || v2 < 0 || v2 > 1e3) {
          $("#conditional-error").textContent = "Use contagens inteiras entre 0 e 1.000.";
          return;
        }
        s[k] = v2;
        $("#conditional-error").textContent = "";
        drawConditional();
      }
    );
    $("#condition").onchange = (e) => {
      s.reverse = e.target.value === "reverse";
      drawConditional();
    };
    drawConditional();
    const insight = $(".insight p");
    insight.textContent = "P(A | B) \xE9 sempre igual a P(B | A)? Mude as contagens e explique por que o denominador faz diferen\xE7a.";
    $("#lesson-notes").innerHTML = `<h3>O denominador muda a pergunta</h3><ol><li>Compare P(A | B) e P(B | A) com as contagens iniciais.</li><li>Na primeira, o universo \xE9 o clube: 30 de 40. Na segunda, \xE9 o grupo que gosta de matem\xE1tica: 30 de 50.</li><li>Zere as duas contagens que comp\xF5em uma condi\xE7\xE3o. Discuta por que a probabilidade fica indefinida.</li></ol><details><summary>Notas para o professor</summary><p>Nos dados iniciais, P(A | B) = 75% e P(B | A) = 60%. Para independ\xEAncia, compare P(A \u2229 B) com P(A)P(B).</p></details><button id="print">Imprimir roteiro</button>`;
  }
  function drawConditional() {
    const s = state.conditional, m = conditional(s.a, s.b, s.c, s.d), den = s.a + (s.reverse ? s.b : s.c), value = s.reverse ? m.pbGivenA : m.paGivenB, formula = s.reverse ? "P(B | A)" : "P(A | B)";
    $("#condition-explanation").textContent = s.reverse ? "Entre quem gosta de matem\xE1tica, qual \xE9 a propor\xE7\xE3o que participa do clube?" : "Entre os participantes do clube, qual \xE9 a propor\xE7\xE3o que gosta de matem\xE1tica?";
    const cells = [
      ["A \u2229 B", s.a, true, 80, 60],
      ["A \u2229 n\xE3o B", s.b, s.reverse, 410, 60],
      ["N\xE3o A \u2229 B", s.c, !s.reverse, 80, 225],
      ["Nem A nem B", s.d, false, 410, 225]
    ];
    $("#conditional-plot").innerHTML = cells.map(
      ([l, v2, on, x, y], i) => `<rect x="${x}" y="${y}" width="308" height="132" rx="12" fill="${i === 0 ? "#316449" : on ? "#dce8ce" : "#eef0e9"}" stroke="${on ? "#688561" : "#e0e6dc"}" stroke-width="${on ? 2 : 1}"/><text x="${x + 22}" y="${y + 33}" fill="${i === 0 ? "#fff" : "#4e6654"}" font-size="13" font-family="sans-serif">${l}${on ? " \xB7 condi\xE7\xE3o" : ""}</text><text x="${x + 22}" y="${y + 91}" fill="${i === 0 ? "#fff" : "#4e6654"}" font-size="37" font-family="sans-serif">${v2}</text>`
    ).join("") + '<text x="400" y="389" text-anchor="middle" class="plot-label">Regi\xF5es esquem\xE1ticas: \xE1reas dos ret\xE2ngulos n\xE3o representam propor\xE7\xF5es.</text>';
    $("#conditional-result").innerHTML = `<span class="big">${pct(value)}</span><div><strong>${formula} = ${s.a} / ${den}</strong><p>${den ? "Ocorr\xEAncias na interse\xE7\xE3o \xF7 total da condi\xE7\xE3o." : "Condi\xE7\xE3o vazia: divis\xE3o por zero, probabilidade indefinida."}</p></div>`;
    $("#conditional-metrics").innerHTML = metric("Total da turma", m.total) + metric("P(A)", pct(m.pa)) + metric("P(B)", pct(m.pb));
    $("#conditional-table").innerHTML = `<table class="data-table"><caption>Contagens da turma fict\xEDcia</caption><thead><tr><th></th><th>B</th><th>N\xE3o B</th><th>Total</th></tr></thead><tbody><tr><th>A</th><td>${s.a}</td><td>${s.b}</td><td>${s.a + s.b}</td></tr><tr><th>N\xE3o A</th><td>${s.c}</td><td>${s.d}</td><td>${s.c + s.d}</td></tr><tr><th>Total</th><td>${s.a + s.c}</td><td>${s.b + s.d}</td><td>${m.total}</td></tr></tbody></table>`;
  }
  function binomialLab(subnav) {
    const s = state.binomial;
    $("#main").innerHTML = shell(
      "Probabilidade",
      "Encontre a conex\xE3o entre combina\xE7\xF5es, \xE1lgebra e acaso.",
      `<div class="control-title">Bin\xF4mio de Newton</div>${range("bin-n", "Expoente / ensaios (n)", s.n, 0, 10)}${select(
        "bin-view",
        "Representa\xE7\xE3o",
        [
          ["pascal", "Tri\xE2ngulo de Pascal"],
          ["distribution", "Distribui\xE7\xE3o binomial"]
        ],
        s.tab
      )}<div class="control-section">${range("bin-p", "Probabilidade de sucesso (p)", s.p, 0, 1, 0.05)}${range("bin-k", "Sucessos observados (k)", s.k, 0, s.n)}<p class="small">Na distribui\xE7\xE3o binomial, os n ensaios s\xE3o independentes e t\xEAm a mesma probabilidade p de sucesso.</p></div>`,
      `<div class="stage-top"><strong id="bin-title"></strong><span class="pill">PADR\xD5ES E COMBINA\xC7\xD5ES</span></div><div class="stage" id="bin-stage"></div><div class="expansion" id="expansion"></div><div class="metrics" id="bin-metrics"></div><div class="formula-panel"><span class="formula">P(X = k) = C(n,k) \xB7 p\u1D4F \xB7 (1 \u2212 p)\u207F\u207B\u1D4F</span><p>C(n,k) = n! / [k!(n \u2212 k)!]. Cada coeficiente conta as escolhas de k elementos entre n.</p></div>`,
      subnav
    );
    bindRange("bin-n", s, "n", () => {
      s.k = Math.min(s.k, s.n);
      $("#bin-k").max = s.n;
      $("#bin-k").value = s.k;
      $("#bin-k-out").textContent = s.k;
      drawBinomial();
    });
    bindRange("bin-p", s, "p", drawBinomial);
    bindRange("bin-k", s, "k", drawBinomial);
    $("#bin-view").onchange = (e) => {
      s.tab = e.target.value;
      drawBinomial();
    };
    drawBinomial();
    $(".insight p").textContent = "Por que os coeficientes de (a + b)\u207F s\xE3o os mesmos da linha n do tri\xE2ngulo de Pascal? O que muda na distribui\xE7\xE3o quando p deixa de ser 0,5?";
    $("#lesson-notes").innerHTML = `<h3>Da soma de vizinhos ao bin\xF4mio</h3><ol><li>Observe as linhas 0 a 5 de Pascal. Cada termo interno \xE9 a soma dos dois termos acima.</li><li>Compare a linha n com os coeficientes de (a + b)\u207F. Para n = 0, o resultado \xE9 1.</li><li>Abra a distribui\xE7\xE3o binomial. Explore p = 0,5, p = 0,2 e os extremos 0 e 1.</li></ol><details><summary>Notas para o professor</summary><p>C(n,k) conta as escolhas das posi\xE7\xF5es dos k fatores b. A soma da linha \xE9 2\u207F, pois basta substituir a = b = 1. A distribui\xE7\xE3o tem m\xE9dia np e vari\xE2ncia np(1 \u2212 p).</p></details><button id="print">Imprimir roteiro</button>`;
  }
  function drawBinomial() {
    const s = state.binomial, probs = binomial(s.n, s.p);
    $("#bin-title").textContent = s.tab === "pascal" ? "Tri\xE2ngulo de Pascal \xB7 linha " + s.n : "Distribui\xE7\xE3o binomial";
    if (s.tab === "pascal") {
      $("#bin-stage").innerHTML = `<div class="pascal" role="img" aria-label="Tri\xE2ngulo de Pascal, linha ${s.n}: ${Array.from({ length: s.n + 1 }, (_, k) => choose(s.n, k)).join(", ")}">${Array.from({ length: 11 }, (_, n) => `<div class="pascal-row ${n === s.n ? "current" : ""}"><span class="small" style="width:29px;padding-top:6px">${n}</span>${Array.from({ length: n + 1 }, (_2, k) => `<span class="pascal-cell" title="C(${n},${k}) = ${choose(n, k)}">${choose(n, k)}</span>`).join("")}</div>`).join("")}</div>`;
    } else {
      let max = Math.max(...probs), step = 650 / (s.n + 1);
      $("#bin-stage").innerHTML = `<svg viewBox="0 0 800 400" role="img" aria-label="Probabilidades para cada quantidade de sucessos"><path d="M65 330H745" stroke="#8b9b87"/>${probs.map((p, k) => {
        let x = 75 + (k + 0.5) * step, w = Math.min(step * 0.65, 120), h = p / max * 245;
        return `<rect x="${x - w / 2}" y="${330 - h}" width="${w}" height="${h}" rx="4" fill="${k === s.k ? "#316449" : "#b1c99c"}"/><text x="${x}" y="${320 - h}" text-anchor="middle" class="plot-value">${pct(p)}</text><text x="${x}" y="355" text-anchor="middle" class="plot-label">${k}</text>`;
      }).join(
        ""
      )}<text x="400" y="390" text-anchor="middle" class="plot-label">N\xFAmero de sucessos (k)</text></svg>`;
    }
    const sup = (n) => n === 1 ? "" : `<sup>${n}</sup>`, terms = Array.from({ length: s.n + 1 }, (_, k) => {
      let c = choose(s.n, k), term = (s.n - k ? "a" + sup(s.n - k) : "") + (k ? "b" + sup(k) : "");
      return (c === 1 && term ? "" : c) + term;
    });
    $("#expansion").innerHTML = `(a + b)<sup>${s.n}</sup> = ${terms.join(" + ")}`;
    $("#bin-metrics").innerHTML = metric(`Combina\xE7\xF5es C(${s.n},${s.k})`, choose(s.n, s.k)) + metric(`P(X = ${s.k})`, pct(probs[s.k])) + metric(
      "M\xE9dia \xB7 vari\xE2ncia",
      `${fmt(s.n * s.p)} \xB7 ${fmt(s.n * s.p * (1 - s.p))}`,
      "np \xB7 np(1 \u2212 p)"
    );
  }
  function showDialog(html) {
    $("#dialog-content").innerHTML = html;
    $("#dialog").showModal();
  }
  function guide() {
    showDialog(
      `<div class="eyebrow">PARA QUEM ENSINA</div><h2>Uma boa pergunta abre<br>muitas descobertas.</h2><p>Use os laborat\xF3rios como um espa\xE7o de investiga\xE7\xE3o: a turma formula hip\xF3teses, testa ideias e constr\xF3i explica\xE7\xF5es.</p>${[
        [
          "01",
          "Antes de mover, pergunte.",
          "Convide os alunos a prever o resultado. Registre hip\xF3teses no quadro, sem corrigi-las de imediato."
        ],
        [
          "02",
          "Mude uma coisa de cada vez.",
          "Altere um par\xE2metro, compare o que mudou e pe\xE7a que os grupos encontrem um padr\xE3o."
        ],
        [
          "03",
          "Pe\xE7a uma explica\xE7\xE3o.",
          "Conecte a visualiza\xE7\xE3o, os n\xFAmeros e a express\xE3o matem\xE1tica. Teste tamb\xE9m casos extremos."
        ]
      ].map(
        ([n, t, p]) => `<div class="guide-step"><b>${n}</b><div><strong>${t}</strong><p>${p}</p></div></div>`
      ).join(
        ""
      )}<p><strong>Na sala:</strong> use \u201CApresentar\u201D para ampliar a bancada, \u201CRoteiro de aula\u201D para orientar a investiga\xE7\xE3o e \u201CCompartilhar\u201D para abrir a mesma configura\xE7\xE3o em outro dispositivo. Os dados ficam nesta aba; baixar ou compartilhar \xE9 uma a\xE7\xE3o sua.</p><p><strong>Acessibilidade:</strong> controles por teclado, tabelas alternativas aos gr\xE1ficos e modo de impress\xE3o. Use as setas do teclado no s\xF3lido para girar.</p>`
    );
  }
  function share() {
    const payload = current === "geometria" ? state.geometry : current === "funcoes" ? state.functions : current === "estatistica" ? state.stats : {
      prob: { ...state.prob, counts: void 0, history: void 0 },
      conditional: state.conditional,
      binomial: state.binomial
    };
    const url = new URL(location.href);
    url.hash = current + "?s=" + encodeURIComponent(JSON.stringify(payload));
    navigator.clipboard?.writeText(url.href).then(() => toast("Link copiado com a configura\xE7\xE3o atual.")).catch(() => shareFallback(url.href));
    if (!navigator.clipboard) shareFallback(url.href);
  }
  function shareFallback(url) {
    showDialog(
      `<h2>Compartilhar explora\xE7\xE3o</h2><p>Copie o link abaixo. Ele abre os mesmos par\xE2metros; lan\xE7amentos simulados come\xE7am do zero.</p><label class="field"><span>Link da atividade</span><textarea readonly>${esc3(url)}</textarea></label>`
    );
  }
  function restore() {
    let raw = location.hash.slice(1), [route, query] = raw.split("?");
    current = topics.some((t) => t[0] === route) ? route : "inicio";
    if (!query) return;
    try {
      let data = JSON.parse(new URLSearchParams(query).get("s"));
      if (!data || typeof data !== "object") return;
      const apply = (dest, src) => {
        if (!src || typeof src !== "object") return;
        for (const k of Object.keys(dest)) {
          if (["counts", "history"].includes(k)) continue;
          if (typeof dest[k] === "number" && typeof src[k] === "number" && Number.isFinite(src[k]))
            dest[k] = src[k];
          if (typeof dest[k] === "boolean" && typeof src[k] === "boolean")
            dest[k] = src[k];
          if (typeof dest[k] === "string" && typeof src[k] === "string" && src[k].length < 12e3)
            dest[k] = src[k];
        }
      };
      if (current === "geometria") state.geometry = sanitizeGeometry(data);
      if (current === "funcoes") state.functions = sanitizeFunctions(data);
      if (current === "estatistica") {
        apply(state.stats, data);
        parseData(state.stats.text);
      }
      if (current === "probabilidade") {
        apply(state.prob, data.prob);
        apply(state.conditional, data.conditional);
        apply(state.binomial, data.binomial);
      }
    } catch {
      toast("N\xE3o foi poss\xEDvel restaurar a configura\xE7\xE3o do link.");
    }
    sanitize();
  }
  function sanitize() {
    const clamp = (o, k, min, max, integer = false) => {
      o[k] = Math.max(min, Math.min(max, o[k]));
      if (integer) o[k] = Math.round(o[k]);
    }, option = (o, k, list) => {
      if (!list.includes(o[k])) o[k] = list[0];
    };
    state.geometry = sanitizeGeometry(state.geometry);
    state.functions = sanitizeFunctions(state.functions);
    try {
      parseData(state.stats.text);
    } catch {
      state.stats.text = "4; 5; 5; 6; 7; 7; 8; 8; 9; 11";
    }
    let p = state.prob;
    option(p, "tab", ["simulacao", "condicional", "binomio"]);
    option(p, "mode", ["moeda", "dado", "dois"]);
    clamp(p, "p", 0, 1);
    const count = p.mode === "moeda" ? 2 : p.mode === "dado" ? 6 : 11;
    clamp(p, "event", 0, count - 1, true);
    if (p.counts.length !== count) p.counts = Array(count).fill(0);
    ["a", "b", "c", "d"].forEach(
      (k) => clamp(state.conditional, k, 0, 1e3, true)
    );
    let b = state.binomial;
    clamp(b, "n", 0, 10, true);
    clamp(b, "k", 0, b.n, true);
    clamp(b, "p", 0, 1);
    option(b, "tab", ["pascal", "distribution"]);
  }
  function refreshBranding() {
    const brand = $(".brand");
    brand.setAttribute("aria-label", "Explore a Matem\xE1tica, in\xEDcio");
    brand.lastElementChild.innerHTML = "explore a <strong>matem\xE1tica</strong>";
    $(".header nav").innerHTML = '<a href="#inicio">In\xEDcio</a><a href="#funcoes">Fun\xE7\xF5es</a><a href="#geometria">Geo. Espacial</a><a href="./vistas.html">Vistas Geográficas</a>';
  }
  function render() {
    refreshBranding();
    cleanupLab();
    cleanupLab = () => {
    };
    document.querySelectorAll(".header nav a").forEach((a) => {
      let active = a.hash === "#" + current;
      a.classList.toggle("active", active);
      active ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current");
    });
    document.title = (topics.find((t) => t[0] === current)?.[1] || "Experimente, observe, explique") + " \xB7 Explore a Matem\xE1tica";
    if (current === "inicio") {
      $("#main").innerHTML = home();
      $("#home-guide").onclick = guide;
      document.body.classList.remove("presenting");
    } else if (current === "geometria") geometry();
    else if (current === "funcoes") functionsLab();
    else if (current === "estatistica") statisticsLab();
    else probabilityLab();
  }
  if ($("#teacher-guide")) $("#teacher-guide").onclick = guide;
  $("#dialog .dialog-close").onclick = () => $("#dialog").close();
  $("#dialog").addEventListener("click", (e) => {
    if (e.target === $("#dialog")) {
      let r = $("#dialog").getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
        $("#dialog").close();
    }
  });
  if ($("#about")) $("#about").onclick = () => showDialog(
    `<p>Laborat\xF3rios para apoiar professores do Ensino Fundamental e M\xE9dio em aulas investigativas. As representa\xE7\xF5es s\xE3o modelos did\xE1ticos; combine a explora\xE7\xE3o digital com argumentos, registros e materiais concretos.</p><p>Sem cadastro, an\xFAncios ou coleta de dados. As fontes s\xE3o hospedadas junto com o site, sem requisi\xE7\xF5es a servi\xE7os de terceiros. Os experimentos e os c\xE1lculos acontecem no navegador.</p>`
  );
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && document.body.classList.contains("presenting")) {
      document.body.classList.remove("presenting");
      if ($("#present")) $("#present").textContent = "\u26F6 Apresentar";
    }
  });
  $(".skip").onclick = (e) => {
    e.preventDefault();
    $("#main").focus();
    $("#main").scrollIntoView();
  };
  window.addEventListener("hashchange", () => {
    controlsOpen = false;
    restore();
    render();
    window.scrollTo(0, 0);
    $("#main").focus({ preventScroll: true });
  });
  initContrast();
  initDesktopViewportTools();
  restore();
  render();
})();
