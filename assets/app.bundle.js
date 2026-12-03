(() => {
  // assets/view-tools.js
  var expandIcon = `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 4H4v5m11-5h5v5M4 15v5h5m11-5v5h-5"/></svg>`;
  var collapseIcon = `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9h5V4m11 5h-5V4M4 15h5v5m11-5h-5v5"/></svg>`;
  var expandButton = () => `<button id="expand-stage" title="Expandir visualiza\xE7\xE3o" aria-label="Expandir visualiza\xE7\xE3o" aria-pressed="false">${expandIcon}</button>`;
  function bindExpandedView(target, button2) {
    let active = false, previous = null;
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
      if (!active) return;
      if (e.key === "Escape") {
        e.preventDefault();
        e.stopImmediatePropagation();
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
      if (active) close();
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
  async function downloadSolidPNG(svg, filename) {
    const copy = svg.cloneNode(true);
    copy.setAttribute("xmlns", "http://www.w3.org/2000/svg");
    copy.setAttribute("width", "2400");
    copy.setAttribute("height", "1500");
    const url = URL.createObjectURL(
      new Blob([new XMLSerializer().serializeToString(copy)], {
        type: "image/svg+xml;charset=utf-8"
      })
    );
    try {
      const img = new Image();
      await new Promise((resolve, reject) => {
        img.onload = resolve;
        img.onerror = () => reject(Error("N\xE3o foi poss\xEDvel exportar a figura."));
        img.src = url;
      });
      const canvas = document.createElement("canvas");
      canvas.width = 2400;
      canvas.height = 1500;
      const ctx = canvas.getContext("2d");
      ctx.drawImage(img, 0, 0);
      const blob = await new Promise(
        (resolve) => canvas.toBlob(resolve, "image/png")
      );
      if (!blob) throw Error("N\xE3o foi poss\xEDvel gerar o PNG.");
      const out = URL.createObjectURL(blob), link = document.createElement("a");
      link.href = out;
      link.download = filename + ".png";
      link.click();
      setTimeout(() => URL.revokeObjectURL(out), 1e4);
    } finally {
      URL.revokeObjectURL(url);
    }
  }

  // assets/math.js
  var choose = (n2, k) => {
    if (k < 0 || k > n2) return 0;
    let r = 1;
    for (let i = 1; i <= Math.min(k, n2 - k); i++) r = r * (n2 - i + 1) / i;
    return Math.round(r);
  };
  var binomial = (n2, p) => Array.from(
    { length: n2 + 1 },
    (_, k) => choose(n2, k) * p ** k * (1 - p) ** (n2 - k)
  );
  function statistics(values, sample = false) {
    if (!values.length || values.some((x) => !Number.isFinite(x)))
      throw Error("Informe ao menos um n\xFAmero finito.");
    const sorted = [...values].sort((a, b) => a - b), n2 = values.length, mean = values.reduce((a, b) => a + b, 0) / n2, median = n2 % 2 ? sorted[(n2 - 1) / 2] : (sorted[n2 / 2 - 1] + sorted[n2 / 2]) / 2;
    const frequencies = /* @__PURE__ */ new Map();
    values.forEach((v2) => frequencies.set(v2, (frequencies.get(v2) || 0) + 1));
    const max = Math.max(...frequencies.values());
    const variance = sample && n2 < 2 ? null : values.reduce((s, x) => s + (x - mean) ** 2, 0) / (sample ? n2 - 1 : n2);
    return {
      n: n2,
      mean,
      median,
      modes: max === 1 ? [] : [...frequencies].filter(([, v2]) => v2 === max).map(([k]) => k).sort((a, b) => a - b),
      variance,
      std: variance === null ? null : Math.sqrt(variance),
      range: sorted[n2 - 1] - sorted[0],
      min: sorted[0],
      max: sorted[n2 - 1],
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
    let area, volume, formulaA, formulaV, vertices = null, edges = null, faces = null, g = null;
    if (type === "cubo") {
      area = 6 * a * a;
      volume = a ** 3;
      formulaA = "6a\xB2";
      formulaV = "a\xB3";
      vertices = 8;
      edges = 12;
      faces = 6;
    }
    if (type === "prisma") {
      area = 2 * (a * b + a * h + b * h);
      volume = a * b * h;
      formulaA = "2(ab + ah + bh)";
      formulaV = "abh";
      vertices = 8;
      edges = 12;
      faces = 6;
    }
    if (type === "piramide") {
      g = Math.hypot(h, a / 2);
      area = a * a + 2 * a * g;
      volume = a * a * h / 3;
      formulaA = "a\xB2 + 2a\u2113";
      formulaV = "a\xB2h / 3";
      vertices = 5;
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
    return { area, volume, formulaA, formulaV, vertices, edges, faces, g };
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
    const vertices = [], faces = [], N = 64;
    if (type === "esfera") {
      const rows = 24;
      for (let j = 0; j <= rows; j++)
        for (let i = 0; i < N; i++) {
          const t = Math.PI * j / rows, p = 2 * Math.PI * i / N;
          vertices.push([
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
      return { vertices, faces, poly: false };
    }
    for (let i = 0; i < N; i++)
      vertices.push([
        a * Math.cos(2 * Math.PI * i / N),
        -h / 2,
        a * Math.sin(2 * Math.PI * i / N)
      ]);
    faces.push(Array.from({ length: N }, (_, i) => N - 1 - i));
    if (type === "cone") {
      vertices.push([0, h / 2, 0]);
      for (let i = 0; i < N; i++) faces.push([i, (i + 1) % N, N]);
    } else {
      for (let i = 0; i < N; i++)
        vertices.push([
          a * Math.cos(2 * Math.PI * i / N),
          h / 2,
          a * Math.sin(2 * Math.PI * i / N)
        ]);
      faces.push(Array.from({ length: N }, (_, i) => N + i));
      for (let i = 0; i < N; i++)
        faces.push([i, (i + 1) % N, N + (i + 1) % N, N + i]);
    }
    return { vertices, faces, poly: false };
  }

  // assets/geometry-model.js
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
  var mix = (a, b, t) => a.map((v2, i) => v2 + (b[i] - v2) * t);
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
  function cameraAngles(s) {
    let { rx, ry } = s;
    if (s.view === "net" && s.camera === "perspective") {
      const t = s.opening / 100;
      rx = rx * (1 - t) + Math.PI / 2 * t;
      ry *= 1 - t;
    }
    return { rx, ry };
  }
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
      let p = bend(-Math.PI * r + 2 * Math.PI * r * i / N), n2 = bend(-Math.PI * r + 2 * Math.PI * r * (i + 1) / N);
      result.push(
        face(
          [
            [p[0], 0, p[1]],
            [n2[0], 0, n2[1]],
            [n2[0], h, n2[1]],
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
    let g = Math.hypot(r, h), alpha = Math.asin(r / g), beta = alpha + (Math.PI / 2 - alpha) * t, phi = 2 * Math.PI * Math.sin(alpha) / Math.sin(beta), base = (i) => [
      g * Math.sin(beta) * Math.sin(-phi / 2 + phi * i / N),
      0,
      g * Math.sin(beta) * Math.cos(-phi / 2 + phi * i / N)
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
  var revolvePoint = ([x, y], phi, axis = "y") => axis === "y" ? [x * Math.cos(phi), y, x * Math.sin(phi)] : [y, x * Math.cos(phi), x * Math.sin(phi)];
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
    const lower = ring(a, -h / 2), upper = ring(b, h / 2), n2 = lower.length;
    return [
      face(lower, 0),
      face(upper, 1),
      ...lower.map(
        (p, i) => face([p, lower[(i + 1) % n2], upper[(i + 1) % n2], upper[i]], i + 2, {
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
    const g = Math.hypot(h, a - b), L = g * a / (a - b), l = g * b / (a - b), alpha = Math.asin((a - b) / g), beta = alpha + (Math.PI / 2 - alpha) * t, phi = 2 * Math.PI * Math.sin(alpha) / Math.sin(beta);
    const point = (v2, i) => [
      v2 * Math.sin(beta) * Math.sin(-phi / 2 + phi * i / N),
      (L - v2) * Math.cos(beta),
      v2 * Math.sin(beta) * Math.cos(-phi / 2 + phi * i / N)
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
  function netMeasurements(s, faces, fmt2) {
    const result = [], line = (p, q, label, dx = 10, dy = -12) => result.push({
      kind: "line",
      p,
      q,
      label,
      color: "#203831",
      dash: false,
      dx,
      dy
    });
    const midpoint = (p, q) => mix(p, q, 0.5), center2 = (f) => f.points.reduce(
      (sum2, p) => add(sum2, scale(p, 1 / f.points.length)),
      [0, 0, 0]
    );
    const curved = ["cone", "cilindro"].includes(s.type), truncated = isFrustum(s);
    if (!curved) {
      const base = faces[0].points;
      line(base[0], base[1], `a = ${fmt2(s.a)}`, 0, 22);
      if (s.type === "prisma") line(base[1], base[2], `b = ${fmt2(s.b)}`, 14, 0);
      const side = faces[1].points;
      if (s.type === "piramide") {
        const top = truncated ? midpoint(side[2], side[3]) : side[2];
        line(
          midpoint(side[0], side[1]),
          top,
          `\u2113 = ${fmt2(Math.hypot(s.h, (s.a - (truncated ? s.top : 0)) / 2))}`,
          12,
          0
        );
        if (truncated) line(side[2], side[3], `b = ${fmt2(s.top)}`, 0, -14);
      } else
        line(
          side[1],
          side[2],
          `${s.type === "cubo" ? "a" : "h"} = ${fmt2(s.type === "cubo" ? s.a : s.h)}`,
          14,
          0
        );
    } else {
      const panels = faces.filter((f) => f.smooth), disks = faces.filter((f) => !f.smooth), first = panels[0].points;
      if (s.type === "cone" && !truncated) {
        const mid = panels[Math.floor(panels.length / 2)].points;
        line(mid[0], mid[1], `g = ${fmt2(Math.hypot(s.a, s.h))}`, 14, 0);
      } else
        line(
          first[0],
          first[3],
          `${s.type === "cilindro" ? "h" : "g"} = ${fmt2(s.type === "cilindro" ? s.h : Math.hypot(s.a - s.top, s.h))}`,
          0,
          -14
        );
      for (let i = 0; i < disks.length; i++) {
        const d = disks[i], r = truncated && i === 1 ? s.top : s.a;
        line(
          center2(d),
          d.points[Math.floor(d.points.length / 4)],
          `${truncated ? i === 0 ? "R" : "r" : "r"} = ${fmt2(r)}`,
          0,
          -12
        );
      }
      const points = panels.map(
        (f) => f.points[s.type === "cone" && !truncated ? 1 : 0]
      );
      points.push(panels.at(-1).points[s.type === "cone" && !truncated ? 2 : 1]);
      result.push({
        kind: "pathmeasure",
        points,
        label: `${truncated ? "2\u03C0R" : "2\u03C0r"} = ${fmt2(2 * s.a)}\u03C0`,
        color: "#203831",
        dx: 0,
        dy: 24
      });
    }
    return result;
  }

  // assets/function-math.js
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
  var num = (n2) => Number(n2.toFixed(4)).toLocaleString("pt-BR", {
    maximumFractionDigits: 4,
    useGrouping: false
  });
  function familyMathML(c) {
    const v2 = (s) => `<mi>${s}</mi>`, op2 = (s) => `<mo>${s}</mo>`;
    const x = v2("x"), a = v2("a"), b = v2("b"), cc = v2("c"), d = v2("d"), plus = op2("+");
    const body = {
      afim: a + x + plus + b,
      quadratica: a + `<msup>${x}<mn>2</mn></msup>` + plus + b + x + plus + cc,
      exponencial: a + op2("\xB7") + `<msup>${b}${x}</msup>` + plus + cc,
      logistica: `<mfrac>${a}<mrow><mn>1</mn>${plus}<msup><mi mathvariant="normal">e</mi><mrow>${op2("\u2212")}${b}${op2("(")}${x}${op2("\u2212")}${cc}${op2(")")}</mrow></msup></mrow></mfrac>${plus}${d}`,
      logaritmica: a + op2("\xB7") + `<msub><mi mathvariant="normal">log</mi>${b}</msub>` + op2("(") + x + op2("\u2212") + cc + op2(")") + plus + d,
      modular: a + op2("|") + x + op2("\u2212") + b + op2("|") + plus + cc,
      trigonometrica: a + plus + b + op2("\xB7") + `<mi mathvariant="normal">${c.trig === "cos" ? "cos" : c.trig === "tan" ? "tan" : "sen"}</mi>` + op2("(") + cc + x + plus + d + op2(")")
    }[c.type];
    return `<math xmlns="http://www.w3.org/1998/Math/MathML" display="inline"><mrow>${body}</mrow></math>`;
  }
  function trigSummaryMathML(c) {
    const esc3 = (s) => String(s).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
    const numerator = c.trig === "tan" ? `<mi mathvariant="normal">\u03C0</mi>` : `<mrow><mn>2</mn><mi mathvariant="normal">\u03C0</mi></mrow>`, T = period(c);
    const body = T ? `<mspace width=".35em"/><mo>\xB7</mo><mspace width=".35em"/><mi mathvariant="normal">T</mi><mo>=</mo><mfrac>${numerator}<mrow><mo>|</mo><mi mathvariant="normal">c</mi><mo>|</mo></mrow></mfrac><mo>=</mo><mfrac>${numerator}<mrow><mo>|</mo><mn>${num(c.c)}</mn><mo>|</mo></mrow></mfrac><mo>\u2248</mo><mn>${num(T)}</mn><mspace width=".3em"/><mtext>rad</mtext>` : "<mtext> \xB7 Sem per\xEDodo fundamental positivo</mtext>";
    return `<math xmlns="http://www.w3.org/1998/Math/MathML" display="inline"><mstyle mathvariant="normal"><mtext>f(x) = ${esc3(familyFormula(c))}</mtext>${body}${c.trig !== "tan" ? `<mtext> \xB7 Amplitude = |b| = ${num(Math.abs(c.b))}</mtext>` : ""}</mstyle></math>`;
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
    const sum2 = (terms) => {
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
        return sum2([
          [c.a, "x"],
          [c.b, ""]
        ]);
      case "quadratica":
        return sum2([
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
        return sum2([
          [c.a, "|x" + shift(-c.b) + "|"],
          [c.c, ""]
        ]);
      case "trigonometrica":
        return sum2([
          [c.a, ""],
          [
            c.b,
            trig + "(" + sum2([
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
        let sign = p < 0 ? "\u2212" : "", n2 = Math.abs(p);
        return sign + (n2 === 1 ? "" : n2) + "\u03C0" + (q === 1 ? "" : "/" + q);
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
      const sub4 = text.slice(pos);
      let m;
      if (m = sub4.match(/^(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?/)) {
        tokens.push({ type: "num", v: Number(m[0]) });
        pos += m[0].length;
      } else if (m = sub4.match(/^[a-z]+/)) {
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
        let op2 = peek(), power = { "+": 10, "-": 10, "*": 20, "/": 20, "^": 30 }[op2];
        if (power === void 0 || power < min) break;
        take();
        node = { op: op2, a: node, b: expr(op2 === "^" ? power : power + 1) };
      }
      depth--;
      return node;
    }
    const ast = expr();
    if (i !== expanded.length)
      throw Error("H\xE1 um par\xEAntese ou operador fora de posi\xE7\xE3o.");
    function run(n2, x) {
      switch (n2.op) {
        case "num":
          return n2.v;
        case "parameter":
          return Number(parameters[n2.v]);
        case "x":
          return x;
        case "pi":
          return Math.PI;
        case "e":
          return Math.E;
        case "neg":
          return -run(n2.a, x);
        case "pos":
          return run(n2.a, x);
        case "call":
          return funcs[n2.fn](run(n2.a, x));
        case "+":
          return run(n2.a, x) + run(n2.b, x);
        case "-":
          return run(n2.a, x) - run(n2.b, x);
        case "*":
          return run(n2.a, x) * run(n2.b, x);
        case "/": {
          let b = run(n2.b, x);
          return b === 0 ? NaN : run(n2.a, x) / b;
        }
        case "^":
          return run(n2.a, x) ** run(n2.b, x);
      }
    }
    return (x) => {
      const y = run(ast, x);
      return Number.isFinite(y) ? y : NaN;
    };
  }
  function finiteInput(text) {
    if (/x/i.test(String(text).replace(/exp/gi, "")))
      throw Error("Informe um valor num\xE9rico, sem a vari\xE1vel x.");
    const n2 = compileExpression(String(text))(0);
    if (!Number.isFinite(n2))
      throw Error("Informe um n\xFAmero finito, como 2,5 ou pi/2.");
    return n2;
  }
  function sanitizeFunctions(raw) {
    let out = defaultFunctions();
    if (!raw || typeof raw !== "object") return out;
    const finite = (n2, f2, min, max) => typeof n2 === "number" && Number.isFinite(n2) ? Math.max(min, Math.min(max, n2)) : f2;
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
          const n2 = finiteInput(rawStep);
          out.free[k] = n2 > 0 ? rawStep : "";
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

  // assets/geometry-appearance.js
  var SOLID_PALETTES = { didactic: "Bases e faces", green: "Verde", blue: "Azul", amber: "\xC2mbar", purple: "Violeta", teal: "Turquesa", custom: "Personalizada" };
  var colors = { green: "#70a58a", blue: "#619bc6", amber: "#e3a24a", purple: "#a68ac7", teal: "#54a8a1" };
  var lateral = ["#619bc6", "#e3a24a", "#a68ac7", "#54a8a1", "#b0bd6f", "#c78264"];
  function appearance(raw = {}) {
    return { palette: Object.hasOwn(SOLID_PALETTES, raw.palette) ? raw.palette : "didactic", color: typeof raw.solidColor === "string" && /^#[0-9a-f]{6}$/i.test(raw.solidColor) ? raw.solidColor : "#70a58a", transparency: Number.isFinite(raw.transparency) ? Math.max(0, Math.min(85, raw.transparency)) : 0, edges: raw.outlineEdges !== false };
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
      let n2 = [0, 0, 0];
      for (let i = 1; i < f.points.length - 1 && Math.hypot(...n2) < 1e-9; i++) n2 = cross2(sub(f.points[i], f.points[0]), sub(f.points[i + 1], f.points[0]));
      const len = Math.hypot(...n2);
      if (len < 1e-9) continue;
      n2 = n2.map((x) => x / len);
      for (let i = 0; i < f.points.length; i++) {
        const p = f.points[i], q = f.points[(i + 1) % f.points.length];
        if (Math.hypot(...sub(p, q)) < 1e-7) continue;
        const key = [p, q].map((p2) => p2.map((x) => x.toFixed(6)).join(",")).sort().join("|");
        if (!edges.has(key)) edges.set(key, { p, q, normals: [] });
        edges.get(key).normals.push(n2);
      }
    }
    return [...edges.values()].filter((e) => e.normals.length === 1 || e.normals.some((n2) => Math.abs(dot(n2, e.normals[0])) < Math.cos(0.25))).map(({ p, q }) => [p, q]);
  }

  // assets/geometry-workbench-model.js
  var sub2 = (a, b) => a.map((x, i) => x - b[i]);
  var dot2 = (a, b) => a.reduce((n2, x, i) => n2 + x * b[i], 0);
  var unit = (v2) => scale(v2, 1 / (norm(v2) || 1));
  var SHAPES = { cubo: "Cubo", prisma: "Prisma retangular", regularPrism: "Prisma regular", piramide: "Pir\xE2mide quadrangular", regularPyramid: "Pir\xE2mide regular", cilindro: "Cilindro", cone: "Cone", esfera: "Esfera" };
  var isPyramid = (s) => ["piramide", "regularPyramid", "cone"].includes(s.shape);
  var isRound = (s) => ["cilindro", "cone", "esfera"].includes(s.shape);
  var height = (s) => s.shape === "cubo" ? s.a : s.shape === "esfera" ? 2 * s.a : s.h;
  var defaults = () => ({ mode: "explore", tool: "pair", lockProportions: false, netOpening: 100, palette: "didactic", solidColor: "#70a58a", transparency: 0, outlineEdges: true, shape: "cubo", a: 4, b: 3, h: 6, n: 5, frustum: false, top: 2, rx: 0.38, ry: 0.56, zoom: 1, face: "", highlight: "all", k: 2, tilt: 0, azimuth: 0, offset: 0, second: "cilindro", secondA: 4, secondH: 6, secondB: 3, link: "baseHeight", nested: "sphereCube", nestedRatio: 0.7, cavalieri: "shear", level: 0.5, shear: 2, showLabels: false, showMeasures: false, hiddenEdges: true, fill: true, lineWidth: 1.5, widthCm: 15, heightCm: 10, exact: true, hideAnswers: false, measureA: true, measureH: true, measureB: true, labels: {}, points: [], segments: [], planes: [], angles: [], selected: [], construction: "segment", vertexIndex: 0, segmentIndex: 0, sceneTitle: "Hip\xF3tese", scenePhase: "Hip\xF3tese" });
  var number = (v2, d, lo, hi) => Number.isFinite(v2) ? Math.min(hi, Math.max(lo, v2)) : d;
  var choice = (v2, list, d) => list.includes(v2) ? v2 : d;
  var short = (v2, d = "") => typeof v2 === "string" ? v2.slice(0, 80) : d;
  function sanitizeStudio(raw = {}) {
    const d = defaults(), s = { ...d };
    for (const k of Object.keys(d)) if (typeof d[k] === "boolean" && typeof raw[k] === "boolean") s[k] = raw[k];
    for (const [k, lo, hi] of [["netOpening", 0, 100], ["a", 0.5, 20], ["h", 0.5, 20], ["b", 0.5, 20], ["top", 0.1, 20], ["n", 3, 6], ["rx", -Math.PI, Math.PI], ["ry", -100, 100], ["zoom", 0.4, 2.5], ["k", 0.25, 3], ["tilt", -90, 90], ["azimuth", -180, 180], ["offset", -1, 1], ["secondA", 0.5, 20], ["secondH", 0.5, 20], ["secondB", 0.5, 20], ["nestedRatio", 0.1, 0.95], ["level", 0, 1], ["shear", -8, 8], ["lineWidth", 0.5, 5], ["widthCm", 3, 30], ["heightCm", 3, 25], ["vertexIndex", 0, 100], ["segmentIndex", 0, 40]]) s[k] = number(raw[k], d[k], lo, hi);
    s.n = Math.round(s.n);
    s.top = Math.min(s.a, s.top);
    s.shape = choice(raw.shape, Object.keys(SHAPES), "cubo");
    s.second = choice(raw.second, Object.keys(SHAPES), "cilindro");
    s.mode = choice(raw.mode, ["explore", "build", "figure"], "explore");
    s.tool = choice(raw.tool, ["pair", "compare", "decompose", "slice", "scale", "nested", "cavalieri", "legacy"], "pair");
    s.highlight = choice(raw.highlight, ["all", "base", "lateral", "volume"], "all");
    s.link = choice(raw.link, ["none", "height", "radius", "base", "baseHeight", "volume"], "baseHeight");
    s.nested = choice(raw.nested, ["sphereCube", "cylinderSphere", "coneCylinder"], "sphereCube");
    s.cavalieri = choice(raw.cavalieri, ["shear", "cone"], "shear");
    s.construction = choice(raw.construction, ["segment", "plane", "angle"], "segment");
    s.sceneTitle = short(raw.sceneTitle, "Hip\xF3tese");
    s.scenePhase = choice(raw.scenePhase, ["Hip\xF3tese", "Experimento", "Conclus\xE3o"], "Hip\xF3tese");
    s.face = short(raw.face);
    const validPoint = (p) => Array.isArray(p) && p.length === 3 && p.every((x) => Number.isFinite(x) && Math.abs(x) <= 100);
    s.points = Array.isArray(raw.points) ? raw.points.slice(0, 24).filter((p) => p && validPoint(p.p)).map((p) => ({ p: p.p, name: short(p.name, "P") })) : [];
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
    const style = appearance(raw);
    s.palette = style.palette;
    s.solidColor = style.color;
    s.transparency = style.transparency;
    s.outlineEdges = style.edges;
    return s;
  }
  function regularBase(a, n2, y = 0) {
    const radius = a / (2 * Math.sin(Math.PI / n2));
    return Array.from({ length: n2 }, (_, i) => [radius * Math.cos(2 * Math.PI * i / n2 - Math.PI / 2 - Math.PI / n2), y, radius * Math.sin(2 * Math.PI * i / n2 - Math.PI / 2 - Math.PI / n2)]);
  }
  var face2 = (points, id, group = "lateral", smooth = false) => ({ points, id, group, smooth });
  function model(s, net = false, opening = 100) {
    const t = Math.max(0, Math.min(100, opening)) / 100;
    const H = height(s), tr = s.frustum && isPyramid(s), regular = s.shape.startsWith("regular");
    let faces = [];
    if (regular) {
      const n2 = s.n, base = regularBase(s.a, n2, net ? 0 : -H / 2), pyramid = s.shape === "regularPyramid", upper = regularBase(pyramid ? tr ? s.top : 0 : s.a, n2, net ? H : H / 2);
      faces = [face2(base, "base0", "base")];
      if (!net) {
        if (!pyramid || tr) faces.push(face2(upper, "base1", "base"));
        for (let i = 0; i < n2; i++) faces.push(face2(pyramid && !tr ? [base[i], base[(i + 1) % n2], [0, H / 2, 0]] : [base[i], base[(i + 1) % n2], upper[(i + 1) % n2], upper[i]], "side" + i));
      } else {
        const ap = s.a / (2 * Math.tan(Math.PI / n2)), delta = pyramid ? ap * (1 - (tr ? s.top / s.a : 0)) : 0;
        const angle = (pyramid ? Math.PI - Math.atan2(H, delta) : Math.PI / 2) * t;
        const distance = H * Math.sin(angle) - delta * Math.cos(angle), y = H * Math.cos(angle) + delta * Math.sin(angle);
        for (let i = 0; i < n2; i++) {
          const p = base[i], q = base[(i + 1) % n2], mid = scale(add(p, q), 0.5), out = unit(mid), dir = unit(sub2(q, p));
          const at = (u) => add(add(mid, scale(out, distance)), [dir[0] * u, y, dir[2] * u]);
          faces.push(face2(pyramid && !tr ? [p, q, at(0)] : [p, q, at((pyramid ? s.top : s.a) / 2), at(-(pyramid ? s.top : s.a) / 2)], "side" + i));
          if (i === 0 && (!pyramid || tr)) {
            const top = regularBase(pyramid ? s.top : s.a, n2, H), topMid = scale(add(top[0], top[1]), 0.5), capAngle = Math.PI * t;
            const points = top.map((v2) => {
              const rel = sub2(v2, topMid), u = dot2(rel, dir), w = dot2(rel, out);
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
      const fs = solidScene({ ...s, type: s.shape, view: net ? "net" : "solid", opening: t * 100, part: "whole" }).faces;
      let baseIndex = 0;
      faces = fs.map((f) => {
        const flat = f.points.every((p) => Math.abs(p[1] - f.points[0][1]) < 1e-7);
        const base = net ? !f.smooth : s.shape !== "esfera" && flat;
        return face2(f.points, base ? "base" + baseIndex++ : "lateral", base ? "base" : "lateral", f.smooth);
      });
    }
    const vertices = [], lookup = /* @__PURE__ */ new Map(), edges = /* @__PURE__ */ new Map();
    const index = (p) => {
      const k = p.map((x) => x.toFixed(7)).join(",");
      if (!lookup.has(k)) {
        lookup.set(k, vertices.length);
        vertices.push(p);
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
    return { faces, vertices, edges: [...edges.values()] };
  }
  function measures(s) {
    const H = height(s), tr = s.frustum && isPyramid(s), pyramid = isPyramid(s), regular = s.shape.startsWith("regular"), round = isRound(s);
    const n2 = regular ? s.n : 4, apothem = regular ? s.a / (2 * Math.tan(Math.PI / n2)) : s.a / 2;
    const base = s.shape === "esfera" ? 0 : round ? Math.PI * s.a * s.a : s.shape === "prisma" ? s.a * s.b : regular ? n2 * s.a * apothem / 2 : s.a * s.a;
    const perimeter = round ? 2 * Math.PI * s.a : s.shape === "prisma" ? 2 * (s.a + s.b) : n2 * s.a;
    const topBase = tr ? base * (s.top / s.a) ** 2 : pyramid ? 0 : base;
    const g = pyramid ? Math.hypot(H, (round ? s.a : apothem) * (1 - (tr ? s.top / s.a : 0))) : H;
    const lateral2 = s.shape === "esfera" ? 4 * Math.PI * s.a * s.a : pyramid ? perimeter * (1 + (tr ? s.top / s.a : 0)) * g / 2 : perimeter * H;
    const volume = s.shape === "esfera" ? 4 * Math.PI * s.a ** 3 / 3 : pyramid ? H * (base + topBase + Math.sqrt(base * topBase)) / 3 : base * H;
    return { base, topBase, perimeter, apothem, g, lateral: lateral2, area: base + topBase + lateral2, volume, height: H };
  }
  function comparison(s) {
    const t = { ...s, shape: s.second, a: s.secondA, b: s.secondB, h: s.secondH, frustum: false, points: [], segments: [], planes: [], angles: [], labels: {} }, m = measures(s);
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
  function planeNormal(tilt, azimuth) {
    const t = tilt * Math.PI / 180, a = azimuth * Math.PI / 180;
    return [Math.sin(t) * Math.cos(a), Math.cos(t), Math.sin(t) * Math.sin(a)];
  }
  function planeBasis(n2) {
    const u = unit(cross(n2, Math.abs(n2[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0]));
    return [u, unit(cross(n2, u))];
  }
  function planeThrough(points) {
    const n2 = cross(sub2(points[1], points[0]), sub2(points[2], points[0]));
    if (norm(n2) < 1e-8) throw Error("Escolha tr\xEAs pontos n\xE3o alinhados para definir um plano.");
    const normal = unit(n2);
    return { normal, d: dot2(normal, points[0]) };
  }
  function section(faces, normal, d) {
    const found = [], push = (p) => {
      if (!found.some((q) => norm(sub2(p, q)) < 1e-6)) found.push(p);
    };
    for (const f of faces) for (let i = 0; i < f.points.length; i++) {
      const p = f.points[i], q = f.points[(i + 1) % f.points.length], a = dot2(normal, p) - d, b = dot2(normal, q) - d;
      if (Math.abs(a) < 1e-7) push(p);
      if (a * b < 0) push(add(p, scale(sub2(q, p), a / (a - b))));
    }
    if (found.length < 3) return { points: found, area: 0, sides: [], flat: [] };
    const c = scale(found.reduce((v3, p) => add(v3, p), [0, 0, 0]), 1 / found.length), [u, v2] = planeBasis(normal);
    found.sort((a, b) => Math.atan2(dot2(sub2(a, c), v2), dot2(sub2(a, c), u)) - Math.atan2(dot2(sub2(b, c), v2), dot2(sub2(b, c), u)));
    let points = found.filter((p, i) => norm(cross(sub2(p, found[(i + found.length - 1) % found.length]), sub2(found[(i + 1) % found.length], p))) > 1e-7);
    if (points.length < 3) points = found;
    return { points, area: area3D(points), sides: points.map((p, i) => norm(sub2(points[(i + 1) % points.length], p))), flat: points.map((p) => [dot2(sub2(p, c), u), dot2(sub2(p, c), v2)]) };
  }
  function mobileSection(s) {
    const faces = model(s).faces, normal = planeNormal(s.tilt, s.azimuth), extent = Math.max(...faces.flatMap((f) => f.points.map((p) => Math.abs(dot2(normal, p))))), d = s.offset * extent;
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
      let n2 = Math.round(square), k = 1;
      for (let i = Math.floor(Math.sqrt(n2)); i >= 2; i--) if (n2 % (i * i) === 0) {
        k = i;
        n2 /= i * i;
        break;
      }
      return n2 === 1 ? String(k) : `${k === 1 ? "" : k}\u221A${n2}`;
    }
    for (let d = 1; d <= 100; d++) if (Math.abs(square * d - Math.round(square * d)) < 1e-8) return `\u221A(${Math.round(square * d)}${d === 1 ? "" : "/" + d})`;
    return "\u2248 " + new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 3 }).format(x);
  }
  function formatMeasure(value, s, pi2 = false) {
    return s.exact ? pi2 ? `${exactNumber(value / Math.PI)}\u03C0` : radical(value) : new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 3 }).format(value);
  }
  function constructionPoints(s) {
    const m = model(s);
    const vertices = isRound(s) ? s.shape === "esfera" ? [[0, 0, 0], [s.a, 0, 0], [0, s.a, 0]] : [[0, -s.h / 2, 0], [s.a, -s.h / 2, 0], [0, s.h / 2, 0], ...s.shape === "cilindro" ? [[s.a, s.h / 2, 0]] : []] : m.vertices;
    return [...vertices, ...s.points.map((p) => p.p)];
  }
  function angleAt(a, b, c) {
    const u = sub2(a, b), v2 = sub2(c, b);
    if (norm(u) * norm(v2) < 1e-9) throw Error("O \xE2ngulo precisa de tr\xEAs pontos distintos.");
    return Math.acos(Math.max(-1, Math.min(1, dot2(u, v2) / (norm(u) * norm(v2))))) * 180 / Math.PI;
  }
  function relation(a, b, c, d) {
    const u = sub2(b, a), v2 = sub2(d, c), size = norm(u) * norm(v2);
    if (size < 1e-9) return "";
    if (norm(cross(u, v2)) / size < 1e-7) return "\u2225";
    if (Math.abs(dot2(u, v2)) / size < 1e-7 && Math.abs(dot2(sub2(c, a), cross(u, v2))) < 1e-7) return "\u22A5";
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

  // assets/geometry-ar-model.js
  var AR_UNIT_METERS = 0.05;
  function arSolid(geometry2) {
    const studio = geometry2.studio;
    const style = appearance(studio || geometry2);
    if (studio && studio.tool !== "legacy") {
      let s2 = sanitizeStudio(studio);
      if (s2.tool === "cavalieri") s2 = { ...s2, shape: s2.cavalieri === "cone" ? "cilindro" : "prisma", frustum: false };
      if (s2.tool === "nested") {
        const R = s2.a;
        const inner = s2.nested === "sphereCube" ? { shape: "esfera", a: R } : s2.nested === "coneCylinder" ? { shape: "cone" } : { shape: "cilindro", a: R * Math.sqrt(1 - s2.nestedRatio ** 2), h: 2 * R * s2.nestedRatio };
        s2 = { ...s2, ...inner, frustum: false };
        const name = s2.nested === "sphereCube" ? "Esfera inscrita no cubo" : s2.nested === "coneCylinder" ? "Cone inscrito no cilindro" : "Cilindro inscrito na esfera";
        return { faces: model(s2).faces, name, appearance: style, roundSphere: s2.shape === "esfera" };
      }
      return { appearance: style, roundSphere: s2.shape === "esfera", faces: model(s2).faces, name: (s2.frustum && ["cone", "piramide", "regularPyramid"].includes(s2.shape) ? "Tronco de " : "") + SHAPES[s2.shape] };
    }
    const s = sanitizeGeometry(geometry2);
    s.view = "solid";
    return { appearance: style, roundSphere: s.type === "esfera" && s.part === "whole", faces: solidScene(s).faces.map((f) => ({ ...f, group: f.points.every((p) => Math.abs(p[1] - f.points[0][1]) < 1e-7) ? "base" : "lateral" })), name: (s.frustum ? "Tronco de " : "") + SOLID_NAMES[s.type] };
  }
  var sub3 = (a, b) => a.map((x, i) => x - b[i]);
  var cross3 = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  var dot3 = (a, b) => a.reduce((v2, x, i) => v2 + x * b[i], 0);
  var center = (points) => points.reduce((a, p) => a.map((v2, i) => v2 + p[i] / points.length), [0, 0, 0]);
  var colors2 = [[0.33, 0.58, 0.43, 1], [0.35, 0.54, 0.68, 1], [0.63, 0.46, 0.28, 1], [0.55, 0.43, 0.68, 1], [0.3, 0.57, 0.54, 1], [0.62, 0.65, 0.35, 1]];
  function solidGLB({ faces, name, appearance: style, roundSphere = false }) {
    const all = faces.flatMap((f) => f.points);
    if (!all.length || all.some((p) => p.length !== 3 || p.some((v2) => !Number.isFinite(v2)))) throw Error("O s\xF3lido n\xE3o tem uma geometria v\xE1lida para AR.");
    const c = center(all), floor = Math.min(...all.map((p) => p[1])), positions = [], normals = [], vertexColors = [], ranges = [];
    const min = [Infinity, Infinity, Infinity], max = [-Infinity, -Infinity, -Infinity];
    faces.forEach((f, fi) => {
      const faceCenter = center(f.points), color = f.group === "base" ? colors2[0] : colors2[(fi + 1) % colors2.length], start = positions.length / 3;
      for (let i = 1; i < f.points.length - 1; i++) {
        let tri = [f.points[0], f.points[i], f.points[i + 1]], n2 = cross3(sub3(tri[1], tri[0]), sub3(tri[2], tri[0]));
        let length = Math.hypot(...n2);
        if (length < 1e-10) continue;
        if (dot3(n2, sub3(faceCenter, c)) < 0) {
          tri = [tri[0], tri[2], tri[1]];
          n2 = n2.map((v2) => -v2);
        }
        n2 = n2.map((v2) => v2 / length);
        for (const p of tri) {
          const q = [(p[0] - c[0]) * AR_UNIT_METERS, (p[1] - floor) * AR_UNIT_METERS, (p[2] - c[2]) * AR_UNIT_METERS];
          positions.push(...q);
          normals.push(...n2);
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
        ranges.push({ start, count: positions.length / 3 - start, color: style ? faceColor(f, fi, style) : null, min: lo, max: hi });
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
        if (!materialMap.has(r.color)) {
          const rgb = [1, 3, 5].map((i) => linear(parseInt(r.color.slice(i, i + 2), 16) / 255));
          materialMap.set(r.color, json.materials.length);
          json.materials.push({ name: r.color, doubleSided: true, alphaMode: style.transparency > 0 ? "BLEND" : "OPAQUE", pbrMetallicRoughness: { baseColorFactor: [...rgb, 1 - style.transparency / 100], metallicFactor: 0, roughnessFactor: 0.8 } });
        }
        const a = json.accessors.length;
        json.accessors.push({ bufferView: 0, byteOffset: r.start * 12, componentType: 5126, count: r.count, type: "VEC3", min: r.min, max: r.max }, { bufferView: 1, byteOffset: r.start * 12, componentType: 5126, count: r.count, type: "VEC3" });
        json.meshes[0].primitives.push({ attributes: { POSITION: a, NORMAL: a + 1 }, material: materialMap.get(r.color), mode: 4 });
      }
      if (style.edges) {
        let edges = featureEdges(faces);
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
        const ep = [], en = [], extent = Math.max(...max.map((v2, i) => v2 - min[i])), radius = extent * 45e-4 / AR_UNIT_METERS;
        const unit2 = (v2) => {
          const n2 = Math.hypot(...v2) || 1;
          return v2.map((x) => x / n2);
        };
        const convert = (p) => [(p[0] - c[0]) * AR_UNIT_METERS, (p[1] - floor) * AR_UNIT_METERS, (p[2] - c[2]) * AR_UNIT_METERS];
        for (const [p, q] of edges) {
          const axis = unit2(sub3(q, p)), u = unit2(cross3(axis, Math.abs(axis[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0])), v2 = cross3(axis, u);
          const radial = (i) => u.map((x, k) => x * Math.cos(i * Math.PI / 4) + v2[k] * Math.sin(i * Math.PI / 4));
          for (let i = 0; i < 8; i++) {
            const n2 = radial(i), m = radial(i + 1), at2 = (p2, n3) => p2.map((x, k) => x + radius * n3[k]);
            for (const [pt, nor] of [[at2(p, n2), n2], [at2(q, n2), n2], [at2(q, m), m], [at2(p, n2), n2], [at2(q, m), m], [at2(p, m), m]]) {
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

  // assets/geometry-ar.js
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
      controls.innerHTML = `<label>Cores<select class="ar-palette">${Object.entries(SOLID_PALETTES).map(([v2, label]) => `<option value="${v2}" ${style.palette === v2 ? "selected" : ""}>${label}</option>`).join("")}</select></label><label class="ar-custom" ${style.palette === "custom" ? "" : "hidden"}>Cor personalizada<input type="color" class="ar-color" value="${style.color}"></label><label class="ar-transparency-field">Transpar\xEAncia <output>${style.transparency}%</output><input type="range" class="ar-transparency" min="0" max="85" step="5" value="${style.transparency}"></label><label class="ar-edges-field"><input type="checkbox" class="ar-edges" ${style.edges ? "checked" : ""}> Arestas e contornos</label>`;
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
        controls.querySelector(".ar-edges").onchange = (e) => {
          style.edges = e.target.checked;
          apply();
        };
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

  // assets/geometry-workbench-render.js
  var esc = (v2) => String(v2 ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  function faceName(f) {
    return f.group === "base" ? f.id === "base0" ? "Base inferior" : "Base superior" : f.id === "lateral" ? "Superf\xEDcie lateral" : "Lateral " + String.fromCharCode(65 + (Number(f.id.replace("side", "")) || 0));
  }
  function pointName(s, i) {
    return s.labels[i]?.name || s.points[i - constructionPoints({ ...s, points: [] }).length]?.name || String.fromCharCode(65 + i % 26) + (i >= 26 ? Math.floor(i / 26) : "");
  }
  function project(s, points, flat = false, span = 0, origin = false) {
    const rx = flat ? Math.PI / 2 : s.rx, ry = flat ? 0 : s.ry;
    const rotate = ([x, y, z]) => {
      const u = x * Math.cos(ry) + z * Math.sin(ry), v2 = -x * Math.sin(ry) + z * Math.cos(ry);
      return [u, y * Math.cos(rx) - v2 * Math.sin(rx), y * Math.sin(rx) + v2 * Math.cos(rx)];
    };
    const p = points.map(rotate), min = [0, 1].map((i) => Math.min(...p.map((v2) => v2[i]))), max = [0, 1].map((i) => Math.max(...p.map((v2) => v2[i]))), cx = origin ? 0 : (min[0] + max[0]) / 2, cy = origin ? 0 : (min[1] + max[1]) / 2;
    const factor = Math.min(440 / Math.max(span, max[0] - min[0], 1), 300 / Math.max(span, max[1] - min[1], 1)) * s.zoom;
    const at = (p2) => {
      const v2 = rotate(p2);
      return [300 + (v2[0] - cx) * factor, 195 - (v2[1] - cy) * factor];
    };
    return { rotate, at, factor, points: (ps) => ps.map(at).map((p2) => p2.map((x) => x.toFixed(3)).join(",")).join(" ") };
  }
  function renderSolid(s, opts = {}) {
    const net = !!opts.net, m = opts.model || model(s, net, opts.opening ?? 100), cp = constructionPoints(s), all = m.faces.flatMap((f) => f.points).concat(!net ? cp : []);
    if (!all.length) return '<text x="300" y="180" text-anchor="middle" fill="currentColor">Sem planifica\xE7\xE3o exata</text>';
    const t = net ? (opts.opening ?? 100) / 100 : 0, netCamera = net ? { ...s, rx: s.rx * (1 - t) + Math.PI / 2 * t, ry: s.ry * (1 - t) } : s;
    const pr = project(netCamera, all, false, opts.span || 0, opts.origin), { at, points, rotate } = pr, ink = s.mode === "figure" ? "#17211c" : "#244e42", lineWidth = s.lineWidth;
    const center2 = scale(all.reduce((a, p) => add(a, p), [0, 0, 0]), 1 / all.length);
    const faceData = m.faces.map((f, i) => {
      const c = scale(f.points.reduce((a, p) => add(a, p), [0, 0, 0]), 1 / f.points.length);
      let n2 = [0, 0, 0];
      for (let j = 1; j < f.points.length - 1 && norm(n2) < 1e-8; j++) n2 = cross(sub2(f.points[j], f.points[0]), sub2(f.points[j + 1], f.points[0]));
      if (dot2(n2, sub2(c, center2)) < 0) n2 = scale(n2, -1);
      return { ...f, i, z: rotate(c)[2], front: net || rotate(n2)[2] >= -1e-8 };
    });
    const style = appearance(s);
    const active = (f) => s.face ? f.id === s.face : s.highlight === "all" || s.highlight === "volume" || f.group === s.highlight;
    let html = '<defs><marker id="segment-arrow" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M 0 0 L 10 5 L 0 10" fill="none" stroke="#365c96" stroke-width="1.5"/></marker></defs>';
    for (const f of [...faceData].sort((a, b) => a.z - b.z)) {
      const selected = s.face === f.id, color = selected ? "#e8a33c" : faceColor(f, f.i, style);
      html += `<polygon data-face="${esc(f.id)}" points="${points(f.points)}" fill="${s.fill || net ? color : "transparent"}" fill-opacity="${(active(f) ? opts.ghost ? 0.2 : 0.88 : 0.16) * (1 - style.transparency / 100)}" stroke="${net ? ink : "none"}" stroke-width="${net ? lineWidth : 0.35}" class="solid-face"><title>${esc(faceName(f))}</title></polygon>`;
    }
    if (!net && style.edges) {
      for (const e of m.edges) {
        const adjacent = faceData.filter((f) => f.indices?.includes(e.a) && f.indices?.includes(e.b));
        const visible = adjacent.some((f) => f.front), smooth = adjacent.length && adjacent.every((f) => f.smooth), silhouette = adjacent.some((f) => f.front) && adjacent.some((f) => !f.front);
        if (smooth && !silhouette) continue;
        if (!visible && !s.hiddenEdges) continue;
        const p = at(m.vertices[e.a]), q = at(m.vertices[e.b]);
        html += `<path d="M${p}L${q}" fill="none" stroke="${ink}" stroke-width="${lineWidth}" ${visible ? "" : 'stroke-dasharray="5 5" opacity=".65"'}/>`;
      }
    }
    const text = (p, label, color = ink, dx = 0, dy = 0, extra = "") => {
      const [x, y] = at(p);
      return `<text x="${x + dx}" y="${y + dy}" fill="${color}" font-family="Arial,sans-serif" font-size="17" text-anchor="middle" paint-order="stroke" stroke="#fff" stroke-width="3" stroke-linejoin="round" ${extra}>${esc(label)}</text>`;
    };
    const segment = (p, q, label = "", color = "#365c96", dash = false, dx = 0, dy = -12, ends = "none") => {
      const a = at(p), b = at(q);
      let out = `<path d="M${a}L${b}" fill="none" stroke="${color}" stroke-width="${lineWidth}" ${dash ? 'stroke-dasharray="6 4"' : ""} ${ends === "arrow" ? 'marker-start="url(#segment-arrow)" marker-end="url(#segment-arrow)"' : ""}/>`;
      for (const v2 of [a, b]) if (ends === "dot") out += `<circle cx="${v2[0]}" cy="${v2[1]}" r="3" fill="${color}"/>`;
      else if (ends === "tick") {
        const angle = Math.atan2(b[1] - a[1], b[0] - a[0]);
        out += `<path d="M${v2[0] - 4 * Math.sin(angle)},${v2[1] + 4 * Math.cos(angle)}L${v2[0] + 4 * Math.sin(angle)},${v2[1] - 4 * Math.cos(angle)}" stroke="${color}"/>`;
      }
      if (label) out += text(scale(add(p, q), 0.5), label, color, dx, dy);
      return out;
    };
    if (opts.dimensionOnly) {
      const H = height(s), a = s.a, key = opts.dimensionOnly, curved = isRound(s), base = s.shape.startsWith("regular") ? regularBase(a, s.n, -H / 2) : null;
      let p, q, name;
      if (key === "h") {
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
      return `<g class="dimension-highlight" pointer-events="none">${segment(p, q, name + (s.hideAnswers ? "" : " = " + new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 6 }).format(s[key])), "#b76330", false, 0, -16, "dot")}</g>`;
    }
    if (opts.section) {
      const sec = opts.section, [u, v2] = planeBasis(sec.normal), c = scale(sec.normal, sec.d), extent = sec.extent || Math.max(s.a, height(s)) * 0.7;
      const corners = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([x, y]) => add(c, add(scale(u, x * extent), scale(v2, y * extent))));
      html += `<polygon points="${points(corners)}" fill="#d39226" fill-opacity=".12" stroke="#a56c13" stroke-dasharray="5 4"/>`;
      if (sec.points.length >= 3) html += `<polygon points="${points(sec.points)}" fill="#e8a33c" fill-opacity=".65" stroke="#8e5713" stroke-width="2.5"/>`;
    }
    if (!net) {
      if (s.showMeasures) {
        const H = height(s), a = s.a, curved = isRound(s), regular = s.shape.startsWith("regular"), base = regular ? regularBase(a, s.n, -H / 2) : null;
        if (s.measureA) {
          const p = curved ? [0, s.shape === "esfera" ? 0 : -H / 2, 0] : regular ? base[0] : [-a / 2, -H / 2, (s.shape === "prisma" ? s.b : a) / 2], q = curved ? [a, s.shape === "esfera" ? 0 : -H / 2, 0] : regular ? base[1] : [a / 2, -H / 2, (s.shape === "prisma" ? s.b : a) / 2];
          html += segment(p, q, `${curved ? "r" : "a"}${s.hideAnswers ? "" : " = " + formatMeasure(a, s)}`, "#754813", false, 0, 24, "tick");
        }
        if (s.measureH && !["cubo", "esfera"].includes(s.shape)) html += segment([0, -H / 2, 0], [0, H / 2, 0], `h${s.hideAnswers ? "" : " = " + formatMeasure(H, s)}`, "#65428d", true, -24, 0, "tick");
        if (s.measureB && s.shape === "prisma") html += segment([a / 2, -H / 2, -s.b / 2], [a / 2, -H / 2, s.b / 2], `b${s.hideAnswers ? "" : " = " + formatMeasure(s.b, s)}`, "#365c96", false, 20, 12, "tick");
        if (regular) {
          const mid = scale(add(base[0], base[1]), 0.5);
          html += segment([0, -H / 2, 0], mid, `ap${s.hideAnswers ? "" : " = " + formatMeasure(norm(sub2(mid, [0, -H / 2, 0])), s)}`, "#754813", true, 0, -12);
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
        const label = seg.name + (s.hideAnswers ? "" : " = " + (seg.value || formatMeasure(norm(sub2(p, q)), s)));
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
        const r = Math.min(norm(sub2(a, b)), norm(sub2(c, b))) * 0.18, u = scale(unit(sub2(a, b)), r), v2 = scale(unit(sub2(c, b)), r);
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
      if (s.showLabels || s.mode === "build") cp.forEach((p, i) => {
        const [x, y] = at(p), label = s.labels[i] || {};
        html += `<circle data-point="${i}" cx="${x}" cy="${y}" r="${s.mode === "build" ? 7 : 3}" fill="${s.selected.includes(i) ? "#e8a33c" : ink}" stroke="white" stroke-width="1.2"/>`;
        html += text(p, pointName(s, i), ink, label.dx ?? 10, label.dy ?? -12, `data-label="${i}" style="cursor:move"`);
      });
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

  // assets/plot-utils.js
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
    const out = new Uint8Array(parts.reduce((n2, b) => n2 + b.length, 0));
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
      x: ps.reduce((n2, p) => n2 + p.x, 0) / ps.length,
      y: ps.reduce((n2, p) => n2 + p.y, 0) / ps.length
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

  // assets/geometry-workbench.js
  var TOOLS = { pair: "S\xF3lido e planifica\xE7\xE3o", compare: "Comparar s\xF3lidos", decompose: "\xC1rea e volume", slice: "Plano m\xF3vel e se\xE7\xE3o", scale: "Semelhan\xE7a e escala", nested: "Inscritos e circunscritos", cavalieri: "Princ\xEDpio de Cavalieri", legacy: "Rota\xE7\xE3o, revolu\xE7\xE3o e abertura" };
  var MODES = { explore: "Explorar", build: "Construir", figure: "Preparar figura" };
  var download = (content, name, type) => {
    const url = URL.createObjectURL(new Blob([content], { type })), a = document.createElement("a");
    a.href = url;
    a.download = name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1e4);
  };
  var field = (id, label, value, type = "text", attrs = "") => `<label class="studio-field" for="${id}">${label}<input id="${id}" type="${type}" value="${esc(value)}" ${attrs}></label>`;
  var button = (id, label, extra = "") => `<button id="${id}" ${extra}>${label}</button>`;
  function modeNav(mode) {
    return `<div class="studio-modes" role="group" aria-label="Tarefa de geometria">${Object.entries(MODES).map(([id, name]) => `<button data-mode="${id}" aria-pressed="${mode === id}">${name}</button>`).join("")}</div>`;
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
    state2.geometry.type = s.shape === "regularPrism" ? "prisma" : s.shape === "regularPyramid" ? "piramide" : s.shape;
    if ((s.shape === "esfera" || s.second === "esfera") && ["base", "baseHeight"].includes(s.link)) s.link = "volume";
    let activeDimension = "", layout = "equal";
    let scenes = getScenes(), sceneCursor = -1;
    const sel = (id, label, opts, value) => select2(id, label, Object.entries(opts).map(([k, v2]) => [esc(k), esc(v2)]), String(value));
    const opt = (id, key, options) => sel(id, options.label, options.items, s[key]);
    const nestedTool = s.mode === "explore" && s.tool === "nested";
    const cp = constructionPoints(s), names2 = Object.fromEntries(cp.map((p, i) => [i, pointName(s, i)]));
    let controls = `<div class="control-title">${MODES[s.mode]}</div>${s.mode === "explore" ? sel("studio-tool", "Experi\xEAncia", TOOLS, s.tool) : '<p class="small">Use pontos e segmentos para preparar a explica\xE7\xE3o.</p>'}${nestedTool ? "" : sel("studio-shape", "S\xF3lido", SHAPES, s.shape)}`;
    controls += `<div class="control-section dimension-controls"><h2>Dimens\xF5es</h2>${range2("studio-a", nestedTool ? "Raio de refer\xEAncia (R)" : isRound(s) ? "Raio (r)" : s.shape === "cubo" ? "Aresta (a)" : "Lado da base (a)", s.a, 0.5, 20, 0.1)}${(nestedTool ? s.nested === "coneCylinder" : !["cubo", "esfera"].includes(s.shape)) ? range2("studio-h", "Altura (h)", s.h, 0.5, 20, 0.1) : ""}${!nestedTool && s.shape === "prisma" ? range2("studio-b", "Largura (b)", s.b, 0.5, 20, 0.1) : ""}${!nestedTool && s.shape.startsWith("regular") ? sel("studio-n", "Base regular", { 3: "Triangular", 4: "Quadrada", 5: "Pentagonal", 6: "Hexagonal" }, s.n) : ""}${!nestedTool && isPyramid(s) ? check2("studio-frustum", "Estudar tronco", s.frustum) : ""}${!nestedTool && s.frustum && isPyramid(s) ? range2("studio-top", s.shape === "cone" ? "Raio menor (r)" : "Lado menor (b)", s.top, 0.1, s.a, 0.1) : ""}</div>`;
    if (!nestedTool) controls += check2("studio-lockProportions", "Manter propor\xE7\xF5es", s.lockProportions);
    if (s.mode === "explore") {
      if (s.tool === "pair" && s.shape !== "esfera") controls += `<div class="control-section opening-controls"><h2>Planifica\xE7\xE3o</h2>${range2("studio-netOpening", "Abertura", s.netOpening, 0, 100, 1, "%")}<div class="range-ends"><span>Fechado</span><span>Aberto</span></div></div>`;
      if (s.tool === "decompose") controls += sel("studio-highlight", "Destacar regi\xE3o", { all: "S\xF3lido completo", base: "Bases", lateral: "Superf\xEDcie lateral", volume: "Volume" }, s.highlight);
      if (s.tool === "compare") controls += `<div class="control-section"><h2>Segundo s\xF3lido</h2>${sel("studio-second", "Comparar com", SHAPES, s.second)}${sel("studio-link", "Manter iguais", { ...s.shape === "esfera" || s.second === "esfera" ? {} : { baseHeight: "\xC1rea da base e altura", base: "\xC1rea da base" }, height: "Altura", radius: "Raio / lado da base", volume: "Volume", none: "Ajustar livremente" }, s.link)}${range2("studio-secondA", "Raio / lado inicial", s.secondA, 0.5, 20, 0.1)}${range2("studio-secondH", "Altura inicial", s.secondH, 0.5, 20, 0.1)}${s.second === "prisma" ? range2("studio-secondB", "Largura inicial", s.secondB, 0.5, 20, 0.1) : ""}<p class="small">O v\xEDnculo recalcula as dimens\xF5es do segundo s\xF3lido. As duas figuras usam a mesma escala.</p></div>`;
      if (s.tool === "slice") controls += `<div class="control-section"><h2>Posi\xE7\xE3o do plano</h2>${range2("studio-tilt", "Inclina\xE7\xE3o", s.tilt, -90, 90, 1, "\xB0")}${range2("studio-azimuth", "Dire\xE7\xE3o", s.azimuth, -180, 180, 1, "\xB0")}${range2("studio-offset", "Deslocamento relativo", s.offset, -1, 1, 0.01)}<p class="small">0 atravessa o centro; \u22121 e 1 s\xE3o planos de apoio. A se\xE7\xE3o aparece isolada ao lado.</p></div>`;
      if (s.tool === "scale") controls += `<div class="control-section"><h2>Fator de semelhan\xE7a</h2>${range2("studio-k", "Fator k", s.k, 0.25, 3, 0.05)}<p class="small">Todos os comprimentos, inclusive as bases de um tronco, s\xE3o multiplicados por k.</p></div>`;
      if (s.tool === "nested") controls += `<div class="control-section"><h2>Rela\xE7\xE3o entre s\xF3lidos</h2>${sel("studio-nested", "Constru\xE7\xE3o", { sphereCube: "Esfera inscrita no cubo", cylinderSphere: "Cilindro inscrito na esfera", coneCylinder: "Cone inscrito no cilindro" }, s.nested)}${s.nested === "cylinderSphere" ? range2("studio-nestedRatio", "Meia altura / raio da esfera", s.nestedRatio, 0.1, 0.95, 0.01) : ""}<p class="small">O raio de refer\xEAncia \xE9 R = ${fmt2(s.a)}. Os elementos auxiliares relacionam as dimens\xF5es.</p></div>`;
      if (s.tool === "cavalieri") controls += `<div class="control-section"><h2>Se\xE7\xF5es correspondentes</h2>${sel("studio-cavalieri", "Experimento", { shear: "Prisma reto e prisma obl\xEDquo", cone: "Cilindro e cone: \xE1reas diferentes" }, s.cavalieri)}${range2("studio-level", "Altura relativa do corte", s.level, 0, 1, 0.01)}${s.cavalieri === "shear" ? range2("studio-shear", "Deslocamento do topo", s.shear, -8, 8, 0.1) : ""}</div>`;
    }
    if (s.mode === "build") controls += `<div class="control-section"><h2>Construir com pontos</h2>${sel("studio-construction", "Ferramenta", { segment: "Segmento \xB7 dois pontos", plane: "Plano \xB7 tr\xEAs pontos", angle: "\xC2ngulo \xB7 tr\xEAs pontos" }, s.construction)}<p class="small" id="selection-hint">Selecione os pontos na figura ou pelos campos. No \xE2ngulo, o segundo ponto \xE9 o v\xE9rtice.</p>${sel("point-a", "Primeiro ponto", names2, 0)}${sel("point-b", "Segundo ponto", names2, 1)}${sel("point-c", "Terceiro ponto", names2, 2)}${button("create-construction", "Criar constru\xE7\xE3o", 'class="wide-button"')}${button("clear-selection", "Limpar sele\xE7\xE3o", 'class="wide-button"')}<details><summary>Ponto por coordenadas</summary><div class="coordinate-fields">${field("point-x", "x", 0, "number", 'min="-100" max="100" step=".1"')}${field("point-y", "y", 0, "number", 'min="-100" max="100" step=".1"')}${field("point-z", "z", 0, "number", 'min="-100" max="100" step=".1"')}</div>${field("point-name", "Nome do ponto", "P")}${button("add-point", "Adicionar ponto")}</details></div>`;
    if (s.mode !== "explore") {
      const index = Math.min(Math.floor(s.vertexIndex), cp.length - 1), label = s.labels[index] || {};
      controls += `<details open class="control-section"><summary>V\xE9rtices e r\xF3tulos</summary>${sel("label-point", "Ponto", names2, index)}${field("label-name", "Nome", label.name || pointName(s, index), "text", 'maxlength="30"')}${range2("label-dx", "Posi\xE7\xE3o horizontal", label.dx ?? 10, -180, 180, 1)}${range2("label-dy", "Posi\xE7\xE3o vertical", label.dy ?? -12, -180, 180, 1)}<p class="small">Voc\xEA tamb\xE9m pode arrastar o texto na figura.</p></details>`;
      if (s.segments.length) {
        const i = Math.min(Math.floor(s.segmentIndex), s.segments.length - 1), seg = s.segments[i];
        controls += `<details open class="control-section"><summary>Segmentos e medidas</summary>${sel("segment-select", "Segmento", Object.fromEntries(s.segments.map((x, j) => [j, x.name])), i)}${sel("segment-start", "Extremidade inicial", names2, seg.ids[0])}${sel("segment-end", "Extremidade final", names2, seg.ids[1])}${field("segment-name", "Identifica\xE7\xE3o", seg.name, "text", 'maxlength="30"')}${field("segment-value", "Medida personalizada (vazio = c\xE1lculo)", seg.value, "text", 'placeholder="Ex.: 4\u221A2" maxlength="40"')}${sel("segment-ends", "Marca nas extremidades", { dot: "Pontos", arrow: "Setas", tick: "Tra\xE7os", none: "Sem marca" }, seg.ends)}${range2("segment-dx", "Posi\xE7\xE3o horizontal do r\xF3tulo", seg.dx, -180, 180, 1)}${range2("segment-dy", "Posi\xE7\xE3o vertical do r\xF3tulo", seg.dy, -180, 180, 1)}${button("remove-segment", "Remover segmento")}</details>`;
      }
      if (s.planes.length || s.angles.length) controls += `<details class="control-section"><summary>Planos e \xE2ngulos (${s.planes.length + s.angles.length})</summary>${s.planes.map((p, i) => `<p>Plano ${p.ids.map((j) => esc(pointName(s, j))).join("")}: <button data-remove-plane="${i}">Remover</button></p>`).join("")}${s.angles.map((p, i) => `<p>\xC2ngulo ${p.ids.map((j) => esc(pointName(s, j))).join("")}: <button data-remove-angle="${i}">Remover</button></p>`).join("")}</details>`;
    }
    controls += `<details class="control-section solid-style"><summary>Cor e transpar\xEAncia <small id="style-summary"></small></summary>${sel("studio-palette", "Cores do s\xF3lido", SOLID_PALETTES, s.palette)}${s.palette === "custom" ? field("studio-solidColor", "Cor personalizada", s.solidColor, "color") : ""}${range2("studio-transparency", "Transpar\xEAncia", s.transparency, 0, 85, 5, "%")}${check2("studio-outlineEdges", "Destacar arestas e contornos", s.outlineEdges)}</details>`;
    controls += `<details class="control-section" ${s.mode === "figure" ? "open" : ""}><summary>Apar\xEAncia e medidas</summary>${check2("studio-showLabels", "Nomear pontos", s.showLabels)}${check2("studio-showMeasures", "Mostrar medidas principais", s.showMeasures)}${check2("studio-exact", "Manter \u03C0 e radicais", s.exact)}${check2("studio-hideAnswers", "Ocultar valores; manter letras", s.hideAnswers)}${check2("studio-fill", "Preencher faces", s.fill)}${check2("studio-hiddenEdges", "Arestas ocultas tracejadas", s.hiddenEdges)}${range2("studio-lineWidth", "Espessura do tra\xE7o", s.lineWidth, 0.5, 5, 0.25)}<details><summary>Escolher medidas vis\xEDveis</summary>${check2("studio-measureA", "Aresta / raio / lado", s.measureA)}${check2("studio-measureH", "Altura", s.measureH)}${check2("studio-measureB", "Largura", s.measureB)}</details></details>`;
    if (s.mode === "figure") controls += `<div class="control-section"><h2>Exportar figura</h2><div class="coordinate-fields">${field("figure-width", "Largura (cm)", s.widthCm, "number", 'min="3" max="30" step=".1"')}${field("figure-height", "Altura (cm)", s.heightCm, "number", 'min="3" max="25" step=".1"')}</div><p class="small">PNG transparente a 300 dpi. A propor\xE7\xE3o da figura \xE9 preservada.</p>${button("export-png", "Baixar PNG", 'class="primary wide-button"')}${button("export-svg", "Baixar SVG vetorial", 'class="wide-button"')}</div>`;
    const svg = (id, label) => `<svg id="${id}" viewBox="0 0 600 400" role="img" aria-label="${label}" tabindex="0"></svg>`;
    const content = `<div class="stage-top"><strong id="studio-title"></strong>${button("restore-view", "Restaurar visualiza\xE7\xE3o")}</div><div class="viewport-controls"><div role="group" aria-label="Vistas r\xE1pidas"><button data-camera="front">Frente</button><button data-camera="top">Topo</button><button data-camera="perspective" aria-pressed="true">Perspectiva</button></div><label id="panel-layout-label">Pain\xE9is<select id="panel-layout"><option value="equal">Equilibrados</option><option value="solid">Priorizar s\xF3lido</option><option value="secondary">Priorizar representa\xE7\xE3o</option><option value="onlySolid">S\xF3 s\xF3lido</option><option value="onlySecondary">S\xF3 representa\xE7\xE3o</option></select></label></div><details class="fullscreen-controls"><summary>Ajustar s\xF3lido</summary><div id="fullscreen-control-content"></div></details><div class="studio-canvases" id="studio-canvases"><figure><figcaption id="caption-a"></figcaption>${svg("studio-solid", "S\xF3lido interativo: arraste para girar; setas giram a c\xE2mera")}</figure><figure id="second-figure"><figcaption id="caption-b"></figcaption>${svg("studio-secondary", "Representa\xE7\xE3o correspondente")}</figure></div><div class="studio-toolbar"><span id="studio-hint">Arraste para girar \xB7 Selecione uma face para relacion\xE1-la</span><div>${button("studio-zoom-out", "\u2212", 'aria-label="Diminuir figura"')}${button("studio-zoom-in", "+", 'aria-label="Ampliar figura"')}${expandButton()}</div></div><div id="face-picker" class="face-picker" aria-label="Selecionar face"></div><div id="studio-results" class="studio-results" aria-live="polite"></div><div id="studio-explanation" class="studio-explanation"></div><details class="lesson-sequence" ${Number.isInteger(state2.geometry.studioSceneIndex) ? "open" : ""}><summary>Cenas e sequ\xEAncia de aula <span id="scene-count"></span></summary><div class="scene-tools">${field("scene-title", "T\xEDtulo da cena", s.sceneTitle, "text", 'maxlength="80"')}${sel("scene-phase", "Etapa", { Hip\u00F3tese: "Hip\xF3tese", Experimento: "Experimento", Conclus\u00E3o: "Conclus\xE3o" }, s.scenePhase)}${button("save-scene", "Guardar cena")}</div><ol id="scene-list" class="scene-list"></ol><div class="inline-actions">${button("scene-prev", "Cena anterior")}${button("scene-next", "Pr\xF3xima cena")}${button("export-scenes", "Salvar aula em arquivo")}${button("import-scenes", "Abrir arquivo de aula")}<input hidden id="scene-file" type="file" accept="application/json,.json"></div><p class="small" id="scene-status">As cenas ficam neste navegador. Salve o arquivo para transportar a aula.</p></details>`;
    $2("#main").innerHTML = shell2("Geometria espacial", "Relacione representa\xE7\xF5es, construa argumentos e prepare suas figuras.", controls, content, modeNav(s.mode));
    $2(".workspace").classList.add("geometry-workbench");
    $2("#lab-controls").classList.add("extended-controls");
    const on = (id, event, fn) => {
      const el = $2("#" + id);
      if (el) el.addEventListener(event, fn);
    };
    on("studio-solidColor", "input", (e) => {
      s.solidColor = e.target.value;
      draw();
    });
    const remount = () => {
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
    document.querySelectorAll("[data-mode]").forEach((el) => el.onclick = () => {
      s.mode = el.dataset.mode;
      if (s.mode === "figure") {
        s.fill = false;
        s.showLabels = true;
      }
      s.selected = [];
      remount();
    });
    for (const key of ["tool", "shape", "n", "frustum", "second", "link", "nested", "cavalieri", "construction", "highlight", "palette"]) on("studio-" + key, key === "frustum" ? "change" : "change", (e) => {
      s[key] = key === "frustum" ? e.target.checked : key === "n" ? +e.target.value : e.target.value;
      if (["shape", "n", "frustum"].includes(key)) {
        resetConstruction();
        state2.geometry.type = s.shape === "regularPrism" ? "prisma" : s.shape === "regularPyramid" ? "piramide" : s.shape;
      }
      if (key === "tool" && s.tool === "legacy") {
        state2.geometry.type = ["regularPrism", "regularPyramid"].includes(s.shape) ? s.shape === "regularPrism" ? "prisma" : "piramide" : s.shape;
        Object.assign(state2.geometry, { a: s.a, b: s.b, h: s.h, top: s.top, frustum: s.frustum });
      }
      if (s.shape === "esfera" && s.link === "baseHeight") s.link = "volume";
      remount();
    });
    const dimensionKeys = ["a", "h", "b", "top"];
    const syncDimensions = () => {
      for (const key of dimensionKeys) {
        const el = $2("#studio-" + key), num2 = $2("#studio-" + key + "-number");
        if (el) {
          el.value = s[key];
          $2("#studio-" + key + "-out").textContent = fmt2(s[key]);
        }
        if (num2) num2.value = String(s[key]).replace(".", ",");
      }
      const top = $2("#studio-top");
      if (top) top.max = s.a;
    };
    function setDimension(key, value) {
      const el = $2("#studio-" + key), lo = +el.min, hi = key === "top" ? s.a : +el.max;
      if (!Number.isFinite(value) || value < lo || value > hi) {
        toast2(`Use um valor entre ${fmt2(lo)} e ${fmt2(hi)}.`);
        syncDimensions();
        return;
      }
      let factor = value / s[key];
      const keys = s.lockProportions ? dimensionKeys.filter((k) => $2("#studio-" + k)) : [key];
      if (s.lockProportions) {
        const low = Math.max(...keys.map((k) => +$2("#studio-" + k).min / s[k])), high = Math.min(...keys.map((k) => (k === "top" ? 20 : +$2("#studio-" + k).max) / s[k]));
        factor = Math.max(low, Math.min(high, factor));
        for (const k of keys) s[k] = +(s[k] * factor).toFixed(6);
      } else s[key] = value;
      s.top = Math.min(s.top, s.a);
      syncDimensions();
      draw();
    }
    for (const key of dimensionKeys) {
      const el = $2("#studio-" + key);
      if (!el) continue;
      const label = el.closest("label"), text = label.querySelector("span").childNodes[0].textContent;
      label.classList.add("dimension-field");
      label.dataset.dimension = key;
      label.querySelector("output").hidden = true;
      label.querySelector("span").insertAdjacentHTML("beforeend", `<input id="studio-${key}-number" class="dimension-number" type="text" inputmode="decimal" aria-label="${esc(text)}: valor" value="${fmt2(s[key])}">`);
      const num2 = $2("#studio-" + key + "-number");
      const commit = () => {
        const raw = num2.value.trim().replace(",", ".");
        setDimension(key, raw === "" ? NaN : Number(raw));
      };
      num2.addEventListener("change", commit);
      num2.addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
          e.preventDefault();
          commit();
        }
        if (["ArrowUp", "ArrowDown"].includes(e.key)) {
          e.preventDefault();
          setDimension(key, Math.max(+el.min, Math.min(+el.max, s[key] + (e.key === "ArrowUp" ? 1 : -1) * +el.step)));
        }
      });
      label.addEventListener("focusin", () => {
        activeDimension = key;
        draw();
      });
      label.addEventListener("focusout", (e) => {
        if (!label.contains(e.relatedTarget)) {
          activeDimension = "";
          draw();
        }
      });
      label.addEventListener("pointerenter", () => {
        activeDimension = key;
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
    on("studio-lockProportions", "change", (e) => s.lockProportions = e.target.checked);
    for (const key of ["transparency", "netOpening", "secondA", "secondH", "secondB", "tilt", "azimuth", "offset", "k", "nestedRatio", "level", "shear", "lineWidth"]) on("studio-" + key, "input", (e) => {
      s[key] = +e.target.value;
      $2("#studio-" + key + "-out").textContent = fmt2(s[key]) + (key === "tilt" || key === "azimuth" ? "\xB0" : ["netOpening", "transparency"].includes(key) ? "%" : "");
      draw();
    });
    document.querySelectorAll("[data-camera]").forEach((el) => el.onclick = () => {
      const [rx, ry] = el.dataset.camera === "front" ? [0, 0] : el.dataset.camera === "top" ? [Math.PI / 2, 0] : [0.38, 0.56];
      Object.assign(s, { rx, ry });
      draw();
    });
    on("panel-layout", "change", (e) => {
      layout = e.target.value;
      draw();
    });
    for (const key of ["outlineEdges", "showLabels", "showMeasures", "exact", "hideAnswers", "fill", "hiddenEdges", "measureA", "measureH", "measureB"]) on("studio-" + key, "change", (e) => {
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
    on("restore-view", "click", () => {
      Object.assign(s, { rx: 0.38, ry: 0.56, zoom: 1 });
      draw();
    });
    for (const [id, d] of [["studio-zoom-out", -0.15], ["studio-zoom-in", 0.15]]) on(id, "click", () => {
      s.zoom = Math.min(2.5, Math.max(0.4, s.zoom + d));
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
        if (s.construction === "segment" && norm(sub2(ps[0], ps[1])) < 1e-7) throw Error("Os pontos escolhidos ocupam a mesma posi\xE7\xE3o.");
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
      s.points.push({ p, name: $2("#point-name").value.slice(0, 30) || "P" });
      remount();
    });
    const cleanups = [];
    for (const id of ["studio-solid", "studio-secondary"]) {
      const svg2 = $2("#" + id);
      let drag = null;
      svg2.onpointerdown = (e) => {
        const target = e.target.closest("[data-label]");
        drag = { x: e.clientX, y: e.clientY, startX: e.clientX, startY: e.clientY, label: target ? +target.dataset.label : null, moved: false };
        svg2.setPointerCapture(e.pointerId);
      };
      svg2.onpointermove = (e) => {
        var _a, _b;
        if (!drag) return;
        const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
        drag.moved || (drag.moved = Math.hypot(e.clientX - drag.startX, e.clientY - drag.startY) > 4);
        if (drag.label !== null) {
          const l = (_a = s.labels)[_b = drag.label] || (_a[_b] = { name: pointName(s, drag.label), dx: 10, dy: -12 }), factor = 600 / svg2.getBoundingClientRect().width;
          l.dx = Math.max(-180, Math.min(180, l.dx + dx * factor));
          l.dy = Math.max(-180, Math.min(180, l.dy + dy * factor));
        } else if (!(id === "studio-secondary" && s.tool === "pair")) {
          s.ry += dx * 9e-3;
          s.rx = Math.max(-Math.PI, Math.min(Math.PI, s.rx + dy * 9e-3));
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
        if (p && s.mode === "build") {
          const i = +p.dataset.point;
          s.selected = s.selected.includes(i) ? s.selected.filter((x) => x !== i) : [...s.selected, i];
          const n2 = s.construction === "segment" ? 2 : 3;
          if (s.selected.length === n2) create(s.selected);
          else draw();
        } else if (f && s.mode === "explore" && s.tool === "pair") {
          s.face = s.face === f.dataset.face ? "" : f.dataset.face;
          draw();
        }
      };
      svg2.onpointercancel = svg2.onlostpointercapture = () => drag = null;
      svg2.onkeydown = (e) => {
        if (!["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.key)) return;
        e.preventDefault();
        s.rx += e.key === "ArrowUp" ? -0.12 : e.key === "ArrowDown" ? 0.12 : 0;
        s.ry += e.key === "ArrowLeft" ? -0.12 : e.key === "ArrowRight" ? 0.12 : 0;
        draw();
      };
      const wheel = (e) => {
        e.preventDefault();
        s.zoom = Math.min(2.5, Math.max(0.4, s.zoom * Math.exp(-Math.max(-300, Math.min(300, e.deltaY)) * 2e-3)));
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
    const removeExpanded = bindExpandedView($2(".stage-column"), $2("#expand-stage"));
    const fullTarget = $2(".stage-column"), fullContainer = $2("#fullscreen-control-content");
    const portable = [...document.querySelectorAll(".dimension-controls,.opening-controls,.solid-style")];
    const lock = $2("#studio-lockProportions")?.closest("label");
    if (lock) portable.splice(1, 0, lock);
    const homes = portable.map((el) => {
      const marker = document.createComment("control-home");
      el.before(marker);
      return marker;
    });
    const observer = new MutationObserver(() => {
      const full = fullTarget.classList.contains("expanded-visual");
      portable.forEach((el, i) => full ? fullContainer.append(el) : homes[i].after(el));
    });
    observer.observe(fullTarget, { attributes: true, attributeFilter: ["class"] });
    cleanups.push(() => observer.disconnect());
    function draw() {
      const m = measures(s), round = isRound(s), tool = s.mode === "explore" ? s.tool : "single";
      let title = SHAPES[s.shape], captionB = "", second = "", first = "", explanation = "", results = "";
      const value = (x, pi2 = false) => s.hideAnswers ? "\u2014" : formatMeasure(x, s, pi2);
      const row2 = (label, val) => `<div><span>${label}</span><strong>${esc(s.hideAnswers ? "\u2014" : val)}</strong></div>`;
      const spanFor = (a, b) => Math.max(...[a, b].flatMap((x) => model(x).vertices.map((p) => 2 * norm(p))));
      let captionA = SHAPES[s.shape];
      if (tool === "pair") {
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
        results = row2("\xC1rea da se\xE7\xE3o", s.hideAnswers ? "\u2014" : fmt2(sec.area, 3) + " u.a.") + row2("Per\xEDmetro", s.hideAnswers ? "\u2014" : fmt2(sec.sides.reduce((a, b) => a + b, 0), 3) + " u.c.");
        explanation = `<p>${isRound(s) ? "Nas superf\xEDcies curvas, a se\xE7\xE3o e suas medidas s\xE3o aproxima\xE7\xF5es da malha." : "O pol\xEDgono \xE9 calculado pela interse\xE7\xE3o do plano com as arestas; os comprimentos est\xE3o indicados na se\xE7\xE3o."} Incline o plano e observe quando muda o n\xFAmero de lados.</p>`;
      } else if (tool === "compare" || tool === "scale") {
        const t = tool === "scale" ? { ...s, a: s.a * s.k, b: s.b * s.k, h: s.h * s.k, top: s.top * s.k, points: s.points.map((p) => ({ ...p, p: scale(p.p, s.k) })) } : comparison(s), n2 = measures(t), span = spanFor(s, t);
        first = renderSolid(s, { span });
        second = renderSolid(t, { span });
        captionB = tool === "scale" ? `C\xF3pia \xB7 k = ${fmt2(s.k)}` : SHAPES[t.shape];
        results = tool === "scale" ? row2("Comprimentos \xB7 k", fmt2(s.k)) + row2("\xC1reas \xB7 k\xB2", fmt2(s.k ** 2)) + row2("Volumes \xB7 k\xB3", fmt2(s.k ** 3)) : row2("Volume A", metricText(s, "volume") + " u.v.") + row2("Volume B", metricText(t, "volume") + " u.v.") + row2("Raz\xE3o V\u1D66 / V\u2090", s.hideAnswers ? "\u2014" : fmt2(n2.volume / m.volume, 3));
        explanation = tool === "scale" ? `<p>V\u2090 = ${esc(metricText(s, "volume"))} e V\u1D66 = ${esc(metricText(t, "volume"))} u.v. Dobrar todos os comprimentos multiplica a \xE1rea por 4 e o volume por 8.</p>` : `<p>A: base ${esc(metricText(s, "base"))} u.a.; altura ${fmt2(m.height)}. B: base ${esc(value(n2.base, isRound(t)))} u.a.; altura ${fmt2(n2.height)}; raio/lado ${fmt2(t.a)}${t.shape === "prisma" ? "; largura " + fmt2(t.b) : ""}. ${s.link === "baseHeight" ? "Quando base e altura coincidem, o cone ou a pir\xE2mide t\xEAm \u2153 do volume do cilindro ou prisma correspondente." : ""}${t.shape !== s.second ? " O cubo foi convertido em prisma retangular para satisfazer os dois v\xEDnculos." : ""}${t.shape === "esfera" && ["base", "baseHeight"].includes(s.link) ? " A esfera n\xE3o tem base; esse v\xEDnculo n\xE3o se aplica." : ""}</p>`;
      } else if (tool === "nested") {
        let outer, inner, relationText;
        const r = s.a;
        if (s.nested === "sphereCube") {
          outer = { ...s, shape: "cubo", a: 2 * r };
          inner = { ...s, shape: "esfera", a: r };
          relationText = "Aresta do cubo = 2r. A esfera toca o centro de cada uma das seis faces.";
        } else if (s.nested === "coneCylinder") {
          outer = { ...s, shape: "cilindro" };
          inner = { ...s, shape: "cone", frustum: false };
          relationText = "Mesmos raio e altura: Vcone = Vcilindro / 3. A geratriz satisfaz g\xB2 = r\xB2 + h\xB2.";
        } else {
          const half = r * s.nestedRatio;
          outer = { ...s, shape: "esfera" };
          inner = { ...s, shape: "cilindro", a: Math.sqrt(r * r - half * half), h: 2 * half };
          relationText = `r\xB2cilindro + (h/2)\xB2 = R\xB2esfera. Raio do cilindro = ${fmt2(inner.a, 3)}; altura = ${fmt2(inner.h, 3)}.`;
        }
        inner = { ...inner, frustum: false, points: [], segments: [], planes: [], angles: [] };
        outer = { ...outer, frustum: false };
        if (s.nested === "cylinderSphere") {
          const count = constructionPoints(inner).length;
          inner.points = [{ p: [0, 0, 0], name: "O" }, { p: [0, inner.h / 2, 0], name: "M" }, { p: [inner.a, inner.h / 2, 0], name: "P" }];
          inner.segments = [{ ids: [count, count + 1], name: "h/2", dx: -36, dy: -6, ends: "none" }, { ids: [count + 1, count + 2], name: "r", dx: 8, dy: -16, ends: "none" }, { ids: [count, count + 2], name: "R", dx: 36, dy: 12, ends: "none" }];
          inner.angles = [{ ids: [count, count + 1, count + 2], name: "", dx: 0, dy: 20 }];
        }
        if (s.nested === "coneCylinder") inner.segments = [{ ids: [1, 2], name: "g", dx: 20, dy: -10, ends: "none" }];
        const scaleSpan = spanFor(outer, inner);
        first = renderSolid({ ...outer, fill: false, showMeasures: s.nested !== "cylinderSphere", showLabels: false, points: [], segments: [], planes: [], angles: [] }, { span: scaleSpan, origin: true }) + renderSolid({ ...inner, fill: true, showMeasures: s.nested !== "cylinderSphere", showLabels: false, hideAnswers: s.nested === "cylinderSphere" || s.hideAnswers }, { span: scaleSpan, origin: true, ghost: true });
        captionA = SHAPES[inner.shape] + " em " + SHAPES[outer.shape].toLowerCase();
        results = row2("Volume interno", value(measures(inner).volume, true) + " u.v.") + row2("Volume externo", value(measures(outer).volume, isRound(outer)) + " u.v.");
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
        results = row2("\xC1rea da se\xE7\xE3o A", value(base, s.cavalieri === "cone") + " u.a.") + row2("\xC1rea da se\xE7\xE3o B", value(other, s.cavalieri === "cone") + " u.a.") + row2("Altura comum", fmt2(H) + " u.c.");
        explanation = s.cavalieri === "shear" ? `<p>Em toda altura t \u2208 [0, h], A\u2081(t) = A\u2082(t) = ab. As bases est\xE3o entre os mesmos planos paralelos; portanto, pelo princ\xEDpio de Cavalieri, V\u2081 = V\u2082 = ${esc(value(base * H))} u.v. A igualdade vale para todas as alturas, al\xE9m do corte exibido.</p>` : "<p>Acilindro(t) = \u03C0r\xB2 e Acone(t) = \u03C0r\xB2(1 \u2212 t/h)\xB2. As \xE1reas coincidem apenas na base. Assim, a hip\xF3tese de Cavalieri para volumes iguais n\xE3o \xE9 satisfeita; Vcone = Vcilindro / 3.</p>";
      } else first = renderSolid(s);
      if (tool === "decompose") {
        explanation = `<div class="formula-parts" role="group" aria-label="Destacar parcelas da f\xF3rmula"><button data-highlight="base" aria-pressed="${s.highlight === "base"}">A\u1D66${m.topBase ? " + A\u1D66 menor" : ""} = ${esc(metricText(s, "base") + (m.topBase ? " + " + metricText(s, "topBase") : ""))}</button><span>+</span><button data-highlight="lateral" aria-pressed="${s.highlight === "lateral"}">A\u2097 = ${esc(metricText(s, "lateral"))}</button><span>= A\u209C</span><button data-highlight="volume" aria-pressed="${s.highlight === "volume"}">Volume</button></div><p>${s.shape === "esfera" ? "Esfera: A = 4\u03C0r\xB2; V = 4\u03C0r\xB3/3. A esfera n\xE3o tem bases." : isPyramid(s) ? s.frustum ? "Tronco: V = h(A\u1D66 + \u221A(A\u1D66A\u1D66 menor) + A\u1D66 menor)/3. A\u2097 = (P + Pmenor)g/2." : "Cone e pir\xE2mide: V = A\u1D66h/3. A\u2097 = Pg/2; g \xE9 a geratriz ou o ap\xF3tema lateral." : "Prisma e cilindro: V = A\u1D66h. A\u2097 = Ph; P \xE9 o per\xEDmetro da base."}</p>`;
      }
      if (!results) results = row2("\xC1rea total", metricText(s, "area") + " u.a.") + row2("Volume", metricText(s, "volume") + " u.v.") + (s.shape.startsWith("regular") ? row2("Ap\xF3tema da base", metricText(s, "apothem") + " u.c.") : "");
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
        $2("#selection-hint").textContent = s.selected.length ? "Selecionados: " + s.selected.map((i) => pointName(s, i)).join(", ") : "Selecione os pontos na figura ou pelos campos. No \xE2ngulo, o segundo ponto \xE9 o v\xE9rtice.";
      }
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
      $2("#studio-solid").insertAdjacentHTML("beforeend", activeDimension ? renderSolid(s.tool === "nested" && s.mode === "explore" ? { ...s, shape: s.nested === "coneCylinder" ? "cilindro" : "esfera" } : s.tool === "cavalieri" && s.mode === "explore" ? { ...s, shape: s.cavalieri === "cone" ? "cilindro" : "prisma" } : s, { dimensionOnly: activeDimension }) : "");
      $2("#style-summary").textContent = `${SOLID_PALETTES[s.palette]} \xB7 ${fmt2(s.transparency)}% transparente`;
      const canvases = $2("#studio-canvases");
      canvases.dataset.layout = second ? layout : "equal";
      $2("#panel-layout-label").hidden = !second;
      document.querySelectorAll("[data-camera]").forEach((el) => {
        const camera = el.dataset.camera;
        el.setAttribute("aria-pressed", String(camera === "front" ? s.rx === 0 && s.ry === 0 : camera === "top" ? s.rx === Math.PI / 2 && s.ry === 0 : s.rx === 0.38 && s.ry === 0.56));
      });
      $2("#studio-hint").textContent = s.mode === "build" ? "Selecione os pontos \xB7 Arraste o fundo para girar" : s.mode === "figure" ? "Arraste os r\xF3tulos para ajustar \xB7 Setas giram a figura" : "Arraste para girar \xB7 Role para ampliar";
      const fs = tool === "pair" ? model(s).faces : [], unique = [...new Map(fs.map((f) => [f.id, f])).values()];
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
    return () => {
      cleanups.forEach((fn) => fn());
      removeExpanded();
    };
  }
  function mountClassicScenes(ctx) {
    const { $: $2, state: state2, render: render2, toast: toast2 } = ctx;
    let scenes = getScenes();
    $2(".stage-column").insertAdjacentHTML("beforeend", `<details class="lesson-sequence" open><summary>Cenas e sequ\xEAncia de aula</summary><div class="scene-tools">${field("classic-scene-title", "T\xEDtulo da cena", "Experimento")}${button("classic-save", "Guardar esta cena")}</div><ol id="classic-scenes" class="scene-list"></ol><div class="inline-actions">${button("classic-export", "Salvar aula em arquivo")}${button("classic-import", "Abrir arquivo de aula")}<input hidden type="file" id="classic-file" accept=".json,application/json"></div><p class="small" id="classic-scene-status">Guarde a abertura, a revolu\xE7\xE3o ou o corte junto das outras cenas da aula.</p></details>`);
    const save = () => {
      try {
        localStorage.setItem("explore-geometry-scenes", JSON.stringify({ format: "explore-geometria", version: 1, scenes }));
      } catch {
        $2("#classic-scene-status").textContent = "O navegador n\xE3o permitiu salvar. Exporte a sequ\xEAncia em arquivo.";
      }
      list();
    };
    function list() {
      $2("#classic-scenes").innerHTML = scenes.map((c, i) => `<li><button data-classic-load="${i}"><span>${esc(c.phase)}</span>${esc(c.title)}</button></li>`).join("");
      $2("#classic-export").disabled = !scenes.length;
      document.querySelectorAll("[data-classic-load]").forEach((el) => el.onclick = () => {
        const i = +el.dataset.classicLoad, next = sanitizeStudio(scenes[i].state);
        if (next.tool === "legacy" && next.legacy) Object.assign(state2.geometry, next.legacy);
        state2.geometry.studio = next;
        state2.geometry.studioSceneIndex = i;
        render2();
      });
    }
    $2("#classic-save").onclick = () => {
      const title = $2("#classic-scene-title").value.trim();
      if (!title) {
        toast2("D\xEA um t\xEDtulo \xE0 cena.");
        return;
      }
      if (scenes.length >= 40) {
        toast2("Limite de 40 cenas. Remova uma cena no modo Explorar.");
        return;
      }
      const { studio, studioSceneIndex, ...legacy } = state2.geometry;
      scenes.push({ title: title.slice(0, 80), phase: "Experimento", state: sanitizeStudio({ ...studio, tool: "legacy", legacy }) });
      save();
      toast2("Cena guardada com os movimentos atuais.");
    };
    $2("#classic-export").onclick = () => download(JSON.stringify({ format: "explore-geometria", version: 1, scenes }, null, 2), "aula-geometria.json", "application/json");
    $2("#classic-import").onclick = () => $2("#classic-file").click();
    $2("#classic-file").onchange = async (e) => {
      try {
        const file = e.target.files[0];
        if (!file) return;
        if (file.size > 2e6) throw Error("O arquivo excede 2 MB.");
        const next = readLesson(JSON.parse(await file.text()));
        if (next.length + scenes.length > 40) throw Error("A sequ\xEAncia ultrapassa 40 cenas.");
        scenes.push(...next);
        save();
        toast2("Cenas acrescentadas \xE0 sequ\xEAncia.");
      } catch (error) {
        toast2(error instanceof SyntaxError ? "Arquivo JSON inv\xE1lido." : error.message);
      } finally {
        e.target.value = "";
      }
    };
    list();
  }

  // assets/solid-formulas.js
  var v = (x) => `<mi>${x}</mi>`;
  var n = (x) => `<mn>${x}</mn>`;
  var op = (x) => `<mo>${x}</mo>`;
  var row = (x) => `<mrow>${x}</mrow>`;
  var pow = (x, p) => `<msup>${v(x)}${n(p)}</msup>`;
  var frac = (a, b) => `<mfrac>${row(a)}${row(b)}</mfrac>`;
  var bracket = (x) => op("(") + x + op(")");
  var sq = (x) => pow(x, 2);
  var cube = (x) => pow(x, 3);
  var pi = v("\u03C0");
  var sum = (...xs) => xs.join(op("+"));
  function geometryFormula(s) {
    let A, V, label = v("A");
    const a = v("a"), b = v("b"), h = v("h"), r = v("r"), g = v("g");
    switch (s.type) {
      case "cubo":
        A = n(6) + sq("a");
        V = cube("a");
        break;
      case "prisma":
        A = n(2) + bracket(sum(a + b, a + h, b + h));
        V = a + b + h;
        break;
      case "piramide":
        A = sum(sq("a"), n(2) + a + v("\u2113"));
        V = frac(sq("a") + h, n(3));
        break;
      case "cilindro":
        A = n(2) + pi + r + bracket(sum(r, h));
        V = pi + sq("r") + h;
        break;
      case "cone":
        A = pi + r + bracket(sum(r, g));
        V = frac(pi + sq("r") + h, n(3));
        break;
      default:
        A = n(4) + pi + sq("r");
        V = frac(n(4) + pi + cube("r"), n(3));
    }
    if (isFrustum(s)) {
      if (s.type === "cone") {
        A = pi + bracket(sum(sq("R"), sq("r"))) + op("+") + pi + bracket(sum(v("R"), r)) + g;
        V = frac(pi + h, n(3)) + bracket(sum(sq("R"), v("R") + r, sq("r")));
      } else {
        A = sum(sq("a"), sq("b"), n(2) + bracket(sum(a, b)) + v("\u2113"));
        V = frac(h, n(3)) + bracket(sum(sq("a"), a + b, sq("b")));
      }
    }
    if (s.type === "esfera" && s.view !== "revolution") {
      if (s.part === "cap") {
        label = `<msub>${v("A")}<mtext>calota</mtext></msub>`;
        A = n(2) + pi + r + h;
        V = pi + sq("h") + bracket(r + op("\u2212") + frac(h, n(3)));
      } else if (s.part === "wedge") {
        label = `<msub>${v("A")}<mtext>curva</mtext></msub>`;
        const f = frac(v("\u03B8"), n(360) + op("\xB0"));
        A = f + op("\xB7") + A;
        V = f + op("\xB7") + V;
      }
    }
    const math = (content) => `<math xmlns="http://www.w3.org/1998/Math/MathML" display="block">${row(content)}</math>`;
    return `<div class="solid-math">${math(label + op("=") + A)}${math(v("V") + op("=") + V)}</div><p>u.a.: unidades de \xE1rea \xB7 u.v.: unidades de volume.</p>`;
  }

  // assets/geometry-lab.js
  function mountGeometry(ctx) {
    if (ctx.state.geometry.studio?.tool !== "legacy") {
      const cleanup2 = mountWorkbench(ctx), removeAR2 = bindGeometryAR(ctx);
      return () => {
        removeAR2();
        cleanup2();
      };
    }
    const cleanup = mountLegacyGeometry(ctx);
    const nav = document.createElement("div");
    nav.innerHTML = modeNav("explore");
    document.querySelector(".workspace").before(nav);
    nav.querySelectorAll("[data-mode]").forEach((el) => el.onclick = () => {
      const s = ctx.state.geometry;
      s.studio = { ...s.studio, mode: el.dataset.mode, tool: "pair", shape: s.type, a: s.a, b: s.b, h: s.h, top: s.top, frustum: s.frustum };
      ctx.render();
    });
    mountClassicScenes(ctx);
    const removeAR = bindGeometryAR(ctx);
    return () => {
      removeAR();
      cleanup();
    };
  }
  function mountLegacyGeometry(ctx) {
    const {
      $: $2,
      fmt: fmt2,
      range: range2,
      select: select2,
      check: check2,
      metric: metric2,
      shell: shell2,
      common: common2,
      render: render2,
      toast: toast2,
      state: state2
    } = ctx, s = state2.geometry, curved = ["cilindro", "cone", "esfera"].includes(s.type), normal = s.view === "solid", truncated = isFrustum(s);
    let controls = `<div class="control-title">Seu s\xF3lido <span>\u25C7</span></div>${select2("shape", "Escolha o s\xF3lido", Object.entries(SOLID_NAMES), s.type)}${["cone", "piramide"].includes(s.type) ? select2(
      "solid-part",
      "Objeto de estudo",
      [
        ["whole", "S\xF3lido completo"],
        ["frustum", "Tronco"]
      ],
      truncated ? "frustum" : "whole"
    ) : ""}${select2("camera-view", "Vista do s\xF3lido", [...Object.entries(CAMERA_VIEWS).map(([key, v2]) => [key, v2.label]), ["custom", "Rota\xE7\xE3o livre"]], s.camera)}<div class="control-section"><h2>Dimens\xF5es \xB7 unidades de comprimento</h2>${range2("dim-a", curved ? truncated ? "Raio da base maior (R)" : "Raio (r)" : s.type === "cubo" ? "Aresta (a)" : "Lado da base (a)", s.a, 0.5, 20, 0.1)}${!["cubo", "esfera"].includes(s.type) ? range2("dim-h", "Altura (h)", s.h, truncated ? 0.01 : 0.5, 20, truncated ? 0.01 : 0.1) : ""}${truncated ? range2("dim-top", s.type === "cone" ? "Raio da base menor (r)" : "Lado da base menor (b)", s.top, 0.01, s.a, 0.01) : ""}${s.type === "prisma" ? range2("dim-b", "Largura da base (b)", s.b, 0.5, 20, 0.1) : ""}</div><div class="control-section"><h2>Explore a estrutura</h2><div class="segmented">${[["solid", "S\xF3lido 3D"], ["net", "Planifica\xE7\xE3o"], ["exploded", "Vista explodida"], ...["cone", "piramide"].includes(s.type) ? [["section", "Corte paralelo"]] : [], ...curved ? [["revolution", "Revolu\xE7\xE3o"]] : []].map(([v2, l]) => `<button data-view="${v2}" aria-pressed="${s.view === v2}" ${s.type === "esfera" && ["net", "exploded"].includes(v2) ? 'disabled title="A esfera n\xE3o tem planifica\xE7\xE3o plana exata"' : ""} class="${s.view === v2 ? "selected" : ""}">${l}</button>`).join("")}</div>${s.view === "net" ? `<div class="dynamic-control">${range2("opening", "Abertura da planifica\xE7\xE3o", s.opening, 0, 100, 1, "%")}<div class="range-ends"><span>Fechado</span><span>Aberto</span></div><p class="small">Arraste o controle para abrir e fechar o s\xF3lido. As dimens\xF5es das faces s\xE3o preservadas.</p></div>` : ""}${s.type === "esfera" ? '<p class="small">A esfera n\xE3o admite planifica\xE7\xE3o exata sem deforma\xE7\xE3o.</p>' : ""}</div>`;
    if (s.view === "section")
      controls += `<div class="control-section"><h2>Corte paralelo \xE0 base</h2>${range2("cut-level", "Altura do corte (% da altura original)", s.cut, 5, 95, 1, "%")}${range2("cut-gap", "Afastar parte retirada", s.separation, 0, 100, 1, "%")}${select2(
        "section-camera",
        "Observar o corte",
        [
          ["perspective", "Perspectiva 3D"],
          ["front", "Vista frontal"]
        ],
        s.camera === "front" ? "front" : "perspective"
      )}<div class="inline-actions"><button id="animate-cut" aria-pressed="false">Animar corte</button><button id="join-cut">Reunir partes</button></div><button id="study-frustum" class="wide-button">Estudar este tronco</button><p class="small">A altura \xE9 medida a partir da base. O plano permanece paralelo \xE0 base; a parte retirada conserva a forma e o tamanho.</p></div>`;
    if (s.view === "revolution")
      controls += `<div class="control-section"><h2>Gerar por revolu\xE7\xE3o</h2>${select2(
        "rotation-axis",
        "Eixo de rota\xE7\xE3o",
        [
          ["y", "Eixo y"],
          ["x", "Eixo x"]
        ],
        s.axis
      )}${range2("sweep", "\xC2ngulo de rota\xE7\xE3o", s.revolution, 0, 360, 1, "\xB0")}<div class="inline-actions"><button id="sweep-zero">Figura plana</button><button id="sweep-full">Volta completa</button></div><p class="small">${s.type === "cilindro" ? "Um ret\xE2ngulo gira em torno de um de seus lados." : s.type === "cone" ? truncated ? "Um trap\xE9zio ret\xE2ngulo gira em torno do lado perpendicular \xE0s bases." : "Um tri\xE2ngulo ret\xE2ngulo gira em torno de um de seus catetos." : "Um semic\xEDrculo gira em torno de seu di\xE2metro."} A figura geradora aparece em laranja.</p></div>`;
    if (s.type === "esfera" && normal)
      controls += `<div class="control-section"><h2>Partes da esfera</h2>${select2(
        "sphere-part",
        "Objeto de estudo",
        [
          ["whole", "Esfera completa"],
          ["cap", "Calota esf\xE9rica"],
          ["wedge", "Cunha esf\xE9rica"]
        ],
        s.part
      )}${s.part === "cap" ? range2("cap-height", "Altura da calota (h)", s.capHeight, 0.05, 2 * s.a, 0.05) : s.part === "wedge" ? range2("wedge-angle", "\xC2ngulo da cunha (\u03B8)", s.wedge, 1, 360, 1, "\xB0") : ""}</div>`;
    controls += `<div class="control-section"><h2>Elementos vis\xEDveis</h2>${check2("faces", curved ? "Destacar superf\xEDcies" : "Destacar faces", s.faces)}${!curved ? check2("edges", "Arestas", s.edges) + check2("vertices", "V\xE9rtices", s.vertices) : ""}${normal || ["net", "section"].includes(s.view) ? check2("measure", "Medidas", s.measure) : ""}${normal && ["cone", "cilindro", "piramide"].includes(s.type) ? check2("guide", s.type === "piramide" ? "Ap\xF3tema lateral (\u2113)" : "Geratriz (g)", s.guide) : ""}</div>`;
    if (s.type === "piramide" && normal)
      controls += `<div class="control-section"><h2>Constru\xE7\xF5es auxiliares</h2>${check2("diagonal", "Diagonal da base", s.diagonal)}${!truncated ? check2("triangleApothem", "Tri\xE2ngulo do ap\xF3tema lateral", s.triangleApothem) : ""}${!truncated ? check2("triangleEdge", "Tri\xE2ngulo da aresta lateral", s.triangleEdge) : ""}${!truncated ? '<p class="small">Os dois tri\xE2ngulos t\xEAm \xE2ngulo reto no centro da base.</p>' : '<p class="small">As bases s\xE3o quadrados paralelos e semelhantes.</p>'}</div>`;
    $2("#main").innerHTML = shell2(
      "Geometria espacial",
      "Abra, construa e investigue os s\xF3lidos em movimento.",
      controls,
      `<div class="stage-top"><strong id="solid-name"></strong><span class="pill">${s.view === "net" ? "PLANIFICA\xC7\xC3O DIN\xC2MICA" : s.view === "revolution" ? "S\xD3LIDO DE REVOLU\xC7\xC3O" : "LABORAT\xD3RIO INTERATIVO"}</span></div><div class="stage geometry-stage"><span class="view-label" id="view-label"></span><svg id="solid" viewBox="0 0 800 500" role="img" aria-label="S\xF3lido geom\xE9trico" tabindex="0"></svg><span class="stage-note">Arraste para girar \xB7 Role para dar zoom</span><div class="stage-tools"><button id="zoom-out" aria-label="Diminuir s\xF3lido">\u2212</button><button id="camera-reset" aria-label="Restaurar c\xE2mera">\u21BA</button><button id="zoom-in" aria-label="Ampliar s\xF3lido">+</button>${expandButton()}<button id="export" aria-label="Baixar figura PNG" title="Baixar PNG">\u2193</button></div></div><div class="metrics" id="solid-metrics"></div><div class="formula-panel" id="solid-formulas"></div>`
    );
    $2("#lab-controls").classList.add("extended-controls");
    const bind = (id, key, suffix = "", after) => {
      const el2 = $2("#" + id);
      if (!el2) return;
      el2.oninput = (e) => {
        s[key] = +e.target.value;
        $2("#" + id + "-out").textContent = fmt2(s[key]) + suffix;
        if (after) after();
        draw();
      };
    };
    $2("#camera-view").onchange = (e) => {
      const view = e.target.value;
      if (view === "custom") Object.assign(s, cameraAngles(s));
      else
        Object.assign(s, {
          rx: CAMERA_VIEWS[view].rx,
          ry: CAMERA_VIEWS[view].ry
        });
      s.camera = view;
      draw();
    };
    function freeCamera() {
      if (s.camera === "custom") return;
      Object.assign(s, cameraAngles(s));
      s.camera = "custom";
      $2("#camera-view").value = "custom";
    }
    $2("#shape").onchange = (e) => {
      s.type = e.target.value;
      s.view = "solid";
      s.opening = 0;
      s.capHeight = Math.min(s.capHeight, 2 * s.a);
      render2();
    };
    if ($2("#solid-part"))
      $2("#solid-part").onchange = (e) => {
        s.frustum = e.target.value === "frustum";
        if (s.view === "section") s.view = "solid";
        s.top = Math.min(s.top, s.a);
        render2();
      };
    bind("dim-top", "top");
    bind("dim-a", "a", "", () => {
      s.capHeight = Math.min(s.capHeight, 2 * s.a);
      s.top = Math.min(s.top, s.a);
      if ($2("#dim-top")) {
        $2("#dim-top").max = s.a;
        $2("#dim-top").value = s.top;
        $2("#dim-top-out").textContent = fmt2(s.top);
      }
      if ($2("#cap-height")) {
        $2("#cap-height").max = 2 * s.a;
        $2("#cap-height").value = s.capHeight;
        $2("#cap-height-out").textContent = fmt2(s.capHeight);
      }
    });
    bind("cut-level", "cut", "%");
    bind("cut-gap", "separation", "%", () => stopCut());
    bind("dim-h", "h");
    bind("dim-b", "b");
    bind("opening", "opening", "%");
    bind("sweep", "revolution", "\xB0");
    bind("cap-height", "capHeight");
    bind("wedge-angle", "wedge", "\xB0");
    for (const k of [
      "faces",
      "edges",
      "vertices",
      "measure",
      "guide",
      "diagonal",
      "triangleApothem",
      "triangleEdge"
    ])
      if ($2("#" + k))
        $2("#" + k).onchange = (e) => {
          s[k] = e.target.checked;
          draw();
        };
    document.querySelectorAll("[data-view]").forEach(
      (el2) => el2.onclick = () => {
        s.view = el2.dataset.view;
        if (s.view === "section") {
          s.frustum = false;
          s.separation = 0;
        }
        render2();
      }
    );
    if ($2("#sphere-part"))
      $2("#sphere-part").onchange = (e) => {
        s.part = e.target.value;
        render2();
      };
    if ($2("#rotation-axis"))
      $2("#rotation-axis").onchange = (e) => {
        s.axis = e.target.value;
        draw();
      };
    for (const [id, v2] of [
      ["sweep-zero", 0],
      ["sweep-full", 360]
    ])
      if ($2("#" + id))
        $2("#" + id).onclick = () => {
          s.revolution = v2;
          $2("#sweep").value = v2;
          $2("#sweep-out").textContent = v2 + "\xB0";
          draw();
        };
    $2("#zoom-out").onclick = () => {
      s.zoom = Math.max(0.4, s.zoom - 0.15);
      draw();
    };
    $2("#zoom-in").onclick = () => {
      s.zoom = Math.min(2, s.zoom + 0.15);
      draw();
    };
    $2("#camera-reset").onclick = () => {
      s.camera = "perspective";
      $2("#camera-view").value = "perspective";
      s.rx = 0.38;
      s.ry = 0.56;
      s.zoom = 1;
      draw();
    };
    $2("#export").onclick = async () => {
      try {
        await downloadSolidPNG($2("#solid"), "geometria-" + s.type);
        toast2("PNG exportado com fundo transparente.");
      } catch (error) {
        toast2(error.message);
      }
    };
    const removeExpanded = bindExpandedView(
      $2(".stage-column"),
      $2("#expand-stage")
    );
    let cutRaf = 0, cutTime = 0, cutStart = 0;
    function stopCut() {
      cancelAnimationFrame(cutRaf);
      cutRaf = 0;
      if ($2("#animate-cut")) {
        $2("#animate-cut").textContent = "Animar corte";
        $2("#animate-cut").setAttribute("aria-pressed", "false");
      }
    }
    const updateCut = () => {
      $2("#cut-gap").value = s.separation;
      $2("#cut-gap-out").textContent = fmt2(s.separation) + "%";
      draw();
    };
    const frameCut = (time) => {
      if (!cutTime) cutTime = time;
      const t = Math.min(1, (time - cutTime) / 3e3);
      s.separation = cutStart + (100 - cutStart) * (t * t * (3 - 2 * t));
      updateCut();
      if (t < 1) cutRaf = requestAnimationFrame(frameCut);
      else stopCut();
    };
    if ($2("#animate-cut")) {
      $2("#animate-cut").onclick = () => {
        if (cutRaf) {
          stopCut();
          return;
        }
        if (s.separation >= 99) s.separation = 0;
        cutStart = s.separation;
        cutTime = 0;
        $2("#animate-cut").textContent = "Pausar corte";
        $2("#animate-cut").setAttribute("aria-pressed", "true");
        cutRaf = requestAnimationFrame(frameCut);
      };
      $2("#join-cut").onclick = () => {
        stopCut();
        s.separation = 0;
        updateCut();
      };
      $2("#study-frustum").onclick = () => {
        const m = sectionMetrics(s);
        s.top = m.top;
        s.h = m.height;
        s.frustum = true;
        s.view = "solid";
        render2();
      };
      $2("#section-camera").onchange = (e) => {
        s.camera = e.target.value;
        Object.assign(s, CAMERA_VIEWS[s.camera]);
        $2("#camera-view").value = s.camera;
        draw();
      };
    }
    const visibilityCut = () => {
      if (document.hidden) stopCut();
    };
    document.addEventListener("visibilitychange", visibilityCut);
    const el = $2("#solid");
    const wheelZoom = (e) => {
      e.preventDefault();
      const delta = e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? 400 : 1);
      s.zoom = Math.max(
        0.4,
        Math.min(
          2,
          s.zoom * Math.exp(Math.max(-0.5, Math.min(0.5, -delta * 2e-3)))
        )
      );
      draw();
    };
    el.addEventListener("wheel", wheelZoom, { passive: false });
    let pointer = null;
    el.onpointerdown = (e) => {
      pointer = [e.clientX, e.clientY];
      el.setPointerCapture(e.pointerId);
    };
    el.onpointermove = (e) => {
      if (!pointer) return;
      freeCamera();
      s.ry += (e.clientX - pointer[0]) * 9e-3;
      s.rx = Math.max(
        -Math.PI,
        Math.min(Math.PI, s.rx + (e.clientY - pointer[1]) * 9e-3)
      );
      pointer = [e.clientX, e.clientY];
      draw();
    };
    el.onpointerup = el.onpointercancel = () => pointer = null;
    el.onkeydown = (e) => {
      if (!["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.key))
        return;
      e.preventDefault();
      freeCamera();
      s.rx += e.key === "ArrowUp" ? -0.12 : e.key === "ArrowDown" ? 0.12 : 0;
      s.ry += e.key === "ArrowLeft" ? -0.12 : e.key === "ArrowRight" ? 0.12 : 0;
      draw();
    };
    function draw() {
      const cut = s.view === "section" ? sectionMetrics(s) : null;
      const m = cut ? cut.trunk : truncated ? frustumMetrics(s.type, s.a, s.top, s.h) : solidMetrics(s.type, s.a, s.h, s.b), cap = capMetrics(s.a, s.capHeight), wedge = wedgeMetrics(s.a, s.wedge);
      $2("#solid-name").textContent = (truncated ? "Tronco de " + SOLID_NAMES[s.type].toLowerCase() : SOLID_NAMES[s.type]) + (s.type === "esfera" && normal && s.part !== "whole" ? " \xB7 " + (s.part === "cap" ? "calota" : "cunha") : "");
      $2("#view-label").textContent = s.view === "net" ? `Abertura ${fmt2(s.opening, 0)}% \xB7 faces em escala` : s.view === "revolution" ? `Rota\xE7\xE3o de ${fmt2(s.revolution, 0)}\xB0 em torno do eixo ${s.axis}` : s.view === "exploded" ? "Partes afastadas para observa\xE7\xE3o" : "Proje\xE7\xE3o ortogr\xE1fica";
      const viewName = CAMERA_VIEWS[s.camera]?.label || "Rota\xE7\xE3o livre";
      $2("#view-label").textContent = viewName + " \xB7 " + $2("#view-label").textContent;
      let detail = geometryFormula(cut ? { ...s, frustum: true } : s);
      if (cut) {
        $2("#solid-metrics").innerHTML = metric2("Volume original", fmt2(cut.original.volume) + " u.v.") + metric2("Volume do tronco", fmt2(cut.trunk.volume) + " u.v.") + metric2("Volume retirado", fmt2(cut.removed.volume) + " u.v.");
        detail += `<p>Altura do tronco: ${fmt2(cut.height)}. ${s.type === "cone" ? "Raio" : "Lado"} da base menor: ${fmt2(cut.top)}. Volume original = volume do tronco + volume retirado. As f\xF3rmulas acima descrevem o tronco.</p>`;
        $2("#view-label").textContent = viewName + " \xB7 Corte a " + fmt2(s.cut) + "% da altura original";
      } else if (s.view === "revolution") {
        $2("#solid-metrics").innerHTML = metric2("\xC1rea do s\xF3lido completo", fmt2(m.area) + " u.a.") + metric2(
          "Volume varrido",
          fmt2(m.volume * s.revolution / 360) + " u.v."
        ) + metric2("Fra\xE7\xE3o da volta", fmt2(s.revolution / 360 * 100) + "%");
        detail += `<p>Ao completar 360\xB0, V = ${fmt2(m.volume)} u.v. O controle mostra a regi\xE3o varrida pela figura geradora.</p>`;
      } else if (s.type === "esfera" && s.part === "cap") {
        $2("#solid-metrics").innerHTML = metric2(
          "\xC1rea da calota",
          fmt2(cap.curved) + " u.a.",
          "Superf\xEDcie curva: 2\u03C0rh"
        ) + metric2(
          "Volume do segmento",
          fmt2(cap.volume) + " u.v.",
          "\u03C0h\xB2(r \u2212 h/3)"
        ) + metric2("\xC1rea da base circular", fmt2(cap.base) + " u.a.", "\u03C0(2rh \u2212 h\xB2)");
        detail += `<p>Altura h = ${fmt2(s.capHeight)}; raio da base \u03C1 = \u221A(2rh \u2212 h\xB2) = ${fmt2(cap.baseRadius)}. \xC1rea total do segmento fechado: ${fmt2(cap.total)} u.a. A calota \xE9 a superf\xEDcie curva; o volume corresponde ao segmento esf\xE9rico.</p>`;
      } else if (s.type === "esfera" && s.part === "wedge") {
        $2("#solid-metrics").innerHTML = metric2("\xC1rea curva do fuso", fmt2(wedge.curved) + " u.a.") + metric2("Volume da cunha", fmt2(wedge.volume) + " u.v.") + metric2(
          "\xC1rea total da cunha",
          fmt2(wedge.total) + " u.a.",
          "Inclui os cortes planos"
        );
        detail += `<p>Para 0\xB0 &lt; \u03B8 &lt; 360\xB0, os dois semic\xEDrculos dos cortes somam \u03C0r\xB2. Em 360\xB0, n\xE3o h\xE1 cortes.</p>`;
      } else {
        $2("#solid-metrics").innerHTML = metric2("\xC1rea total", fmt2(m.area) + " u.a.") + metric2("Volume", fmt2(m.volume) + " u.v.") + metric2(
          m.vertices !== null ? "V\xE9rtices \xB7 arestas \xB7 faces" : "Superf\xEDcies",
          m.vertices !== null ? `${m.vertices} \xB7 ${m.edges} \xB7 ${m.faces}` : s.type === "esfera" ? "1 curva" : s.type === "cone" && !truncated ? "1 plana + 1 curva" : "2 planas + 1 curva"
        );
        if (m.g)
          detail += `<p>${s.type === "piramide" ? "Ap\xF3tema lateral \u2113" : "Geratriz g"} = ${fmt2(m.g)}. ${truncated ? s.type === "cone" ? "g\xB2 = h\xB2 + (R \u2212 r)\xB2." : "\u2113\xB2 = h\xB2 + ((a \u2212 b)/2)\xB2." : s.type === "cone" ? "g\xB2 = r\xB2 + h\xB2." : s.type === "piramide" ? "\u2113\xB2 = h\xB2 + (a/2)\xB2." : ""}</p>`;
      }
      if (s.type === "piramide" && normal) {
        if (s.diagonal)
          detail += `<p><strong>Diagonal:</strong> d = a\u221A2 = ${fmt2(s.a)}\u221A2.</p>`;
        if (!truncated && s.triangleApothem)
          detail += `<p class="blue-note"><strong>Tri\xE2ngulo do ap\xF3tema:</strong> \u2113\xB2 = h\xB2 + (a/2)\xB2 = ${fmt2(s.h * s.h)} + ${fmt2((s.a / 2) ** 2)}; \u2113 = ${fmt2(Math.hypot(s.h, s.a / 2))}.</p>`;
        if (!truncated && s.triangleEdge)
          detail += `<p class="purple-note"><strong>Tri\xE2ngulo da aresta:</strong> e\xB2 = h\xB2 + (d/2)\xB2 = ${fmt2(s.h * s.h)} + ${fmt2(s.a * s.a / 2)}; e = ${fmt2(Math.hypot(s.h, s.a / Math.SQRT2))}.</p>`;
      }
      $2("#solid-formulas").innerHTML = detail;
      $2("#solid").setAttribute(
        "aria-label",
        `${$2("#solid-name").textContent}. ${$2("#solid-metrics").textContent}. ${$2("#view-label").textContent}.`
      );
      renderScene(s, $2("#solid"), fmt2);
    }
    draw();
    common2();
    return () => {
      el.removeEventListener("wheel", wheelZoom);
      stopCut();
      removeExpanded();
      document.removeEventListener("visibilitychange", visibilityCut);
    };
  }
  function renderScene(s, svg, fmt2) {
    const style = appearance(s.studio || {});
    let { faces, poly } = solidScene(s), { rx, ry } = cameraAngles(s), frame = faces.flatMap((f) => f.points), annotations = [];
    const curved = ["cilindro", "cone", "esfera"].includes(s.type), H = s.type === "cubo" ? s.a : s.h, truncated = isFrustum(s);
    if (s.view === "net") {
      let open = solidScene({ ...s, opening: 100 }).faces;
      frame = frame.concat(open.flatMap((f) => f.points));
    }
    const line = (p, q, label, color = "#8a4b24", dash = false, dx = 10, dy = -10) => annotations.push({ kind: "line", p, q, label, color, dash, dx, dy });
    const tri = (points, color) => annotations.push({ kind: "triangle", points, color });
    if (s.view === "net" && s.measure)
      annotations.push(...netMeasurements(s, faces, fmt2));
    if (s.view === "section") {
      const cut = sectionMetrics(s), y = -s.h / 2 + cut.height, w = s.a * (s.type === "cone" ? 1.2 : 0.7);
      annotations.push({
        kind: "triangle",
        points: [
          [-w, y, -w],
          [w, y, -w],
          [w, y, w],
          [-w, y, w]
        ],
        color: "#a55c18"
      });
      frame.push([-w, -s.h / 2, -w], [w, s.h / 2 + (s.a + s.h) * 0.25, w]);
      if (s.measure) {
        line(
          [0, -s.h / 2, 0],
          [0, y, 0],
          `h = ${fmt2(cut.height)}`,
          "#7452a1",
          true,
          -55,
          0
        );
        line(
          [0, y, 0],
          [cut.top / (s.type === "cone" ? 1 : 2), y, 0],
          `${s.type === "cone" ? "r" : "b/2"} = ${fmt2(cut.top / (s.type === "cone" ? 1 : 2))}`,
          "#285d85"
        );
      }
    }
    if (s.view === "revolution") {
      const profile = revolutionProfile(s.type, s.a, s.h, truncated ? s.top : 0), points = profile.map(
        (p) => revolvePoint(p, s.revolution * Math.PI / 180, s.axis)
      );
      annotations.push({ kind: "profile", points, color: "#c27719" });
      frame = frame.concat(
        points,
        profile.map((p) => revolvePoint(p, Math.PI / 2, s.axis)),
        profile.map((p) => revolvePoint(p, Math.PI, s.axis))
      );
      const len = s.type === "esfera" ? s.a * 1.35 : s.h / 2 + 1.5;
      line(
        s.axis === "y" ? [0, -len, 0] : [-len, 0, 0],
        s.axis === "y" ? [0, len, 0] : [len, 0, 0],
        "eixo " + s.axis,
        "#725282",
        true
      );
    }
    if (s.view === "solid" && s.measure) {
      if (truncated) {
        if (s.type === "cone")
          line(
            [0, s.h / 2, 0],
            [s.top, s.h / 2, 0],
            `r = ${fmt2(s.top)}`,
            "#285d85"
          );
        else
          line(
            [-s.top / 2, s.h / 2, s.top / 2],
            [s.top / 2, s.h / 2, s.top / 2],
            `b = ${fmt2(s.top)}`,
            "#285d85"
          );
      }
      if (!curved) {
        let y = -H / 2, z = (s.type === "prisma" ? s.b : s.a) / 2;
        line(
          [-s.a / 2, y, z],
          [s.a / 2, y, z],
          `a = ${fmt2(s.a)}`,
          "#8a4b24",
          false,
          10,
          s.type === "piramide" ? 38 : -10
        );
        if (s.type === "prisma")
          line(
            [s.a / 2, y, -s.b / 2],
            [s.a / 2, y, s.b / 2],
            `b = ${fmt2(s.b)}`,
            "#285d85"
          );
        if (s.type !== "cubo" && !(s.type === "piramide" && !truncated && (s.triangleApothem || s.triangleEdge)))
          line([0, -H / 2, 0], [0, H / 2, 0], `h = ${fmt2(H)}`, "#7452a1", true);
      } else if (s.type === "esfera") {
        line([0, 0, 0], [s.a, 0, 0], `r = ${fmt2(s.a)}`);
        if (s.part === "cap")
          line(
            [0, s.a - s.capHeight, 0],
            [0, s.a, 0],
            `h = ${fmt2(s.capHeight)}`,
            "#7452a1",
            true
          );
      } else {
        line(
          [0, -s.h / 2, 0],
          [s.a, -s.h / 2, 0],
          `${truncated ? "R" : "r"} = ${fmt2(s.a)}`
        );
        line(
          [0, -s.h / 2, 0],
          [0, s.h / 2, 0],
          `h = ${fmt2(s.h)}`,
          "#7452a1",
          true
        );
      }
    }
    if (s.view === "solid" && s.guide && !(s.type === "piramide" && !truncated && s.triangleApothem) && ["piramide", "cone", "cilindro"].includes(s.type)) {
      const p = s.type === "piramide" ? [0, -s.h / 2, s.a / 2] : [s.a, -s.h / 2, 0], q = s.type === "cilindro" ? [s.a, s.h / 2, 0] : truncated ? s.type === "cone" ? [s.top, s.h / 2, 0] : [0, s.h / 2, s.top / 2] : [0, s.h / 2, 0];
      line(
        p,
        q,
        `${s.type === "piramide" ? "\u2113" : "g"} = ${fmt2(s.type === "cilindro" ? s.h : Math.hypot(s.h, s.type === "piramide" ? (s.a - (truncated ? s.top : 0)) / 2 : s.a - (truncated ? s.top : 0)))}`
      );
    }
    if (s.type === "piramide" && s.view === "solid") {
      const O = [0, -s.h / 2, 0], S = [0, s.h / 2, 0], M = [0, -s.h / 2, s.a / 2], C = [s.a / 2, -s.h / 2, s.a / 2];
      if (s.diagonal)
        line(
          [-s.a / 2, -s.h / 2, -s.a / 2],
          C,
          `d = ${fmt2(s.a)}\u221A2`,
          "#a0593a",
          true,
          -110,
          10
        );
      for (const [enabled, P, color, label] of [
        [s.triangleApothem, M, "#246d9c", "\u2113"],
        [s.triangleEdge, C, "#8551a4", "e"]
      ])
        if (enabled && !truncated) {
          tri([O, P, S], color);
          if (label === "\u2113" || !s.triangleApothem)
            line(O, S, `h = ${fmt2(s.h)}`, color, false, -53, -10);
          line(
            O,
            P,
            (label === "\u2113" ? "a/2" : "d/2") + " = " + fmt2(norm(add(P, scale(O, -1)))),
            color,
            false,
            label === "\u2113" ? -63 : 25,
            label === "\u2113" ? 24 : 8
          );
          line(
            P,
            S,
            `${label} = ${fmt2(norm(add(P, scale(S, -1))))}`,
            color,
            false,
            label === "\u2113" ? -80 : 25,
            -10
          );
          let eps = Math.min(s.a, s.h) * 0.12, dir = scale(add(P, scale(O, -1)), eps / norm(add(P, scale(O, -1))));
          annotations.push({
            kind: "right",
            points: [
              add(O, [0, eps, 0]),
              add(add(O, dir), [0, eps, 0]),
              add(O, dir)
            ],
            color
          });
        }
    }
    frame = frame.concat(annotations.flatMap((a) => a.points || [a.p, a.q]));
    if (!frame.length)
      frame = [
        [0, 0, 0],
        [1, 1, 1]
      ];
    const rotation = ([x, y, z]) => {
      let u = x * Math.cos(ry) + z * Math.sin(ry), v2 = -x * Math.sin(ry) + z * Math.cos(ry);
      return [
        u,
        y * Math.cos(rx) - v2 * Math.sin(rx),
        y * Math.sin(rx) + v2 * Math.cos(rx)
      ];
    };
    let bounds = frame.map(rotation), mins = [0, 1].map((k) => Math.min(...bounds.map((p) => p[k]))), maxs = [0, 1].map((k) => Math.max(...bounds.map((p) => p[k]))), cx = (mins[0] + maxs[0]) / 2, cy = (mins[1] + maxs[1]) / 2, factor = Math.min(
      49,
      620 / Math.max(1, maxs[0] - mins[0]),
      340 / Math.max(1, maxs[1] - mins[1])
    ) * s.zoom, proj = (p) => {
      let [x, y] = rotation(p);
      return [400 + (x - cx) * factor, 240 - (y - cy) * factor];
    }, pts = (points) => points.map(proj).map((p) => p.map((v2) => v2.toFixed(2)).join(",")).join(" ");
    let ordered = faces.map((f, faceIndex) => ({
      ...f,
      faceIndex,
      z: f.points.reduce(
        (sum2, p) => sum2 + rotation(p)[2] / f.points.length,
        0
      )
    })).sort((a, b) => a.z - b.z), html = "";
    for (const f of ordered) {
      const shade = Math.max(48, Math.min(82, 68 + f.z * 2));
      const isBase = f.points.every((p) => Math.abs(p[1] - f.points[0][1]) < 1e-7);
      const fill = f.cutSurface ? "#f0c681" : f.removed ? "#8aa784" : faceColor({ group: isBase ? "base" : "lateral", id: "side" + f.faceIndex, smooth: f.smooth }, f.faceIndex, style);
      const stroke = f.cutSurface ? "#8a4b24" : f.removed ? f.smooth ? fill : "#54704e" : poly && s.edges ? "#385431" : f.smooth ? fill : "none";
      html += `<polygon points="${pts(f.points)}" fill="${fill}" fill-opacity="${1 - style.transparency / 100}" stroke="${style.edges ? stroke : "none"}" stroke-width="${f.smooth ? 0.45 : 1.4}" stroke-linejoin="round"/>`;
      if (poly && s.vertices)
        for (const p of f.points) {
          const [x, y] = proj(p);
          html += `<circle cx="${x}" cy="${y}" r="4" fill="#7557a4" stroke="white"/>`;
        }
    }
    for (const a of annotations) {
      if (["triangle", "profile"].includes(a.kind))
        html += `<polygon points="${pts(a.points)}" fill="${a.color}" fill-opacity="${a.kind === "profile" ? 0.35 : 0.22}" stroke="${a.color}" stroke-width="2.3"/>`;
      else if (a.kind === "right")
        html += `<polyline points="${pts(a.points)}" fill="none" stroke="${a.color}" stroke-width="2"/>`;
      else if (a.kind === "pathmeasure") {
        const [x, y] = proj(a.points[Math.floor(a.points.length / 2)]);
        html += `<polyline points="${pts(a.points)}" fill="none" stroke="${a.color}" stroke-width="2"/><text x="${x + a.dx}" y="${y + a.dy}" text-anchor="middle" font-family="sans-serif" font-size="17" fill="${a.color}" stroke="#fff" stroke-width="4" paint-order="stroke">${a.label}</text>`;
      } else {
        const [x, y] = proj(a.p), [u, v2] = proj(a.q);
        if (Math.hypot(u - x, v2 - y) < 3) continue;
        html += `<path d="M${x} ${y}L${u} ${v2}" fill="none" stroke="${a.color}" stroke-width="2.2" ${a.dash ? 'stroke-dasharray="6 5"' : ""}/><text x="${(x + u) / 2 + a.dx}" y="${(y + v2) / 2 + a.dy}" font-family="sans-serif" font-size="17" fill="${a.color}" stroke="#fcfdf9" stroke-width="4" paint-order="stroke">${a.label}</text>`;
      }
    }
    svg.innerHTML = html;
  }

  // assets/graph-analysis.js
  function findIntersections(curves, view) {
    const points = [], n2 = 600, span = view.xmax - view.xmin;
    const tolerance = Math.max(1e-10, (view.ymax - view.ymin) * 1e-9);
    for (let a = 0; a < curves.length; a++)
      for (let b = a + 1; b < curves.length; b++) {
        const f = curves[a].fn, g = curves[b].fn;
        if (!f || !g) continue;
        const diff = (x) => f(x) - g(x);
        const samples = Array.from({ length: n2 + 1 }, (_, i) => ({
          x: view.xmin + span * i / n2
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
        for (let i = 0; i < n2; i++) {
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
        for (let i = 0; i <= n2; i++) {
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
    const result = [], n2 = 600, dx = (view.xmax - view.xmin) / n2;
    for (const c of curves) {
      const values = Array.from(
        { length: n2 + 1 },
        (_, i) => c.fn(view.xmin + i * dx)
      );
      for (let i = 1; i < n2; i++) {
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

  // assets/plot.js
  var xml = (s) => String(s).replace(
    /[&<>"']/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]
  );
  var decimal = (n2, d = 3) => Number.isFinite(n2) ? Number(n2.toFixed(d)).toLocaleString("pt-BR", {
    maximumFractionDigits: d,
    useGrouping: false
  }) : "indefinido";
  function niceStep(span, space) {
    const raw = span / space, p = 10 ** Math.floor(Math.log10(raw));
    return [1, 2, 2.5, 5, 10].map((x) => x * p).find((x) => x >= raw) || 10 * p;
  }
  function axisNumber(n2, o = {}) {
    return o.professional ? Number(n2.toFixed(4)).toLocaleString("pt-BR", {
      maximumFractionDigits: 4,
      useGrouping: true
    }).replaceAll(".", " ") : decimal(n2, 4);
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
      const eps = span * 1e-8, lo = cuts[k] + (k ? eps : 0), hi = cuts[k + 1] - (k < cuts.length - 2 ? eps : 0), n2 = Math.max(4, Math.ceil(450 * (hi - lo) / span));
      let p = { x: lo, y: fn(lo) };
      for (let i = 1; i <= n2; i++) {
        let x = lo + (hi - lo) * i / n2, q = { x, y: fn(x) };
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
      const special = visiblePoints.filter((p) => p.project || Math.abs(p[axis === "x" ? "y" : "x"]) < 1e-9).map((p) => p[axis]);
      const all = (o.tickMode === "points" ? [] : values).map((v2) => ({
        v: v2,
        special: false
      }));
      for (const v2 of special) {
        const same = all.find((p) => Math.abs(p.v - v2) < step * 1e-7);
        if (same) same.special = true;
        else all.push({ v: v2, special: true });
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
        const text = o.radians ? piLabel(t.v) : axisNumber(t.v, o), frac2 = o.radians && text.includes("/"), width = (frac2 ? text.split("/")[0].length : text.length) * font * 0.58 + 8;
        labelHoles.push(
          `<rect x="${u - width / 2}" y="${xAxis + 5}" width="${width}" height="${frac2 ? font * 2.1 + 6 : font + 8}" fill="#000"/>`
        );
        html += o.radians ? radianTick(u, xAxis + 8, t.v, font) : `<text x="${u}" y="${xAxis + font + 8}" text-anchor="middle">${xml(text)}</text>`;
      }
    }
    for (const t of yt) {
      const v2 = Y(t.v);
      html += `<path d="M${yAxis - 3} ${v2}h6" stroke="${ink}" stroke-width=".9"/>`;
      const crowded = !t.special && yt.some((p) => p.special && Math.abs(Y(p.v) - v2) < font * 1.4);
      if (Math.abs(t.v) > ystep * 1e-7 && !crowded && (t.special || Math.abs(Math.round(t.v / ystep)) % ySkip === 0)) {
        const text = axisNumber(t.v, o), width = text.length * font * 0.58 + 6;
        labelHoles.push(
          `<rect x="${yAxis - 13 - width}" y="${v2 - font * 0.7}" width="${width + 6}" height="${font + 5}" fill="#000"/>`
        );
        html += `<text x="${yAxis - 10}" y="${v2 + font * 0.32}" text-anchor="end">${xml(text)}</text>`;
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
    for (const c of o.curves)
      if (c.fn)
        html += `<path d="${curvePath(c.fn, o, c.breaks || [])}" fill="none" stroke="${c.color}" stroke-width="${o.professional ? c.strokeWidth || 1.3333 : 1.8}" stroke-linejoin="round" stroke-linecap="round"><title>${xml(c.label)}</title></path>`;
    html += "</g>";
    const occupied = [];
    for (const p of visiblePoints) {
      const x = X(p.x), y = Y(p.y), label = p.label || `(${o.radians ? piLabel(p.x) : decimal(p.x)}; ${decimal(p.y)})`;
      if (p.project && Math.abs(p.x) > 1e-9 && Math.abs(p.y) > 1e-9)
        html += `<path class="point-projection" d="M${yAxis} ${y}H${x}V${xAxis}" fill="none" stroke="${ink}" stroke-dasharray="4 3" stroke-width=".9"/>`;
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
      `<mask id="label-mask" maskUnits="userSpaceOnUse" x="0" y="0" width="${w}" height="${h}"><rect width="${w}" height="${h}" fill="#fff"/>${labelHoles.join("")}</mask>`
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

  // assets/functions-lab.js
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
    s.active = 0;
    const c = s.curves[0], f = s.free, rows = free ? f.equations : s.comparisons, windowState = free ? f : s, pinned = free ? f.points : s.points || (s.points = []);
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
      )}</div><div class="plot-zoom">${expandButton()}<button id="graph-minus" aria-label="Reduzir zoom do gr\xE1fico">\u2212</button><button id="graph-reset" aria-label="Restaurar janela do gr\xE1fico">\u21BA</button><button id="graph-plus" aria-label="Ampliar zoom do gr\xE1fico">+</button></div><div id="color-palette" class="plot-palette" hidden role="group" aria-label="Escolha uma cor">${PALETTE.map(([color, label]) => `<button data-palette-color="${color}" style="--swatch:${color}" aria-label="${label}" title="${label}"><i></i></button>`).join("")}<button id="close-palette" aria-label="Fechar cores">\xD7</button></div></div>
 <div class="graph-summary" id="graph-summary"></div><div class="stage graph-stage ${free ? "exam-stage" : ""}"><svg id="function-graph" role="img" tabindex="0" aria-label="Gr\xE1fico de fun\xE7\xF5es"></svg><span class="graph-gesture">Arraste para mover \xB7 Role ou fa\xE7a pin\xE7a para dar zoom \xB7 \xCDm\xE3 nas interse\xE7\xF5es</span></div><div class="export-toolbar"><button id="export-svg">\u2193 SVG vetorial</button><button id="export-png">\u2193 PNG</button></div>`,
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
      )}${check2("show-origin", "Mostrar zero na origem", f.showOrigin)}${check2("axes-bold", "Nomes dos eixos em negrito", f.axesBold)}${check2("radians", "Eixo x em radianos", f.radians)}${check2("grid", "Mostrar malha", f.grid)}<p class="small">Fonte: Calibri, quando instalada; alternativa sem serifa nos demais dispositivos. Nomes dos eixos sem it\xE1lico.</p></details>${specialControls()}<details class="control-section" id="points-panel"><summary>Inserir coordenadas</summary><div class="field-grid">${field2("point-x", "Coordenada x", "0")}${field2("point-y", "Coordenada y", "0")}</div>${field2("point-label", "Nome do ponto (opcional)", "", 'maxlength="24"')}${check2("point-project", "Proje\xE7\xF5es nos eixos", true)}<button id="add-point" class="wide-button" ${f.points.length >= 12 ? "disabled" : ""}>\uFF0B Inserir ponto</button><p class="small error" id="point-error" role="status"></p><div id="point-list">${pointList()}</div></details><details class="control-section" open><summary>Tamanho da figura \xB7 cm</summary><div class="field-grid">${numeric("width-cm", "Largura (cm)", f.widthCm, 'min="6" max="30"')}${numeric("height-cm", "Altura (cm)", f.heightCm, 'min="4" max="25"')}</div><button id="apply-size" class="wide-button">Aplicar tamanho</button><p class="small error" id="size-error" role="status"></p><p class="small">Fundo transparente \xB7 SVG em tamanho f\xEDsico \xB7 PNG a 300 dpi.</p></details>`;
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
          const isPoint = target.startsWith("point-");
          const obj = isPoint ? pinned[Number(target.slice(6))] : windowState;
          const prefix = isPoint ? "label" : target + "label";
          if (!obj) return;
          for (const [suffix, delta] of [
            ["Dx", dir === "left" ? -4 : dir === "right" ? 4 : 0],
            ["Dy", dir === "up" ? -4 : dir === "down" ? 4 : 0]
          ])
            obj[prefix + suffix] = dir === "reset" ? 0 : Math.max(
              -200,
              Math.min(200, (obj[prefix + suffix] || 0) + delta)
            );
          draw();
        }
      );
    }
    function refreshPoints() {
      $2("#point-list").innerHTML = pointList();
      bindPositions();
      if ($2("#add-point")) $2("#add-point").disabled = pinned.length >= 12;
      document.querySelectorAll("[data-remove-point]").forEach(
        (el) => el.onclick = () => {
          pinned.splice(+el.dataset.removePoint, 1);
          refreshPoints();
          draw();
        }
      );
    }
    function pointList() {
      return pinned.map(
        (p, i) => `<div class="point-row"><span>${xml(p.label || "P" + (i + 1))}: (${decimal(p.x)}; ${decimal(p.y)})</span><button data-remove-point="${i}" aria-label="Remover ponto ${i + 1}">\xD7</button></div>${positionButtons("point-" + i, "texto de " + (p.label || "P" + (i + 1)))}`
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
    rows.forEach((q, i) => {
      $2("#expression-" + i).oninput = (e) => {
        q.expression = e.target.value;
        draw();
      };
      $2("#expression-" + i).onkeydown = (e) => {
        if (e.key !== "Enter") return;
        e.preventDefault();
        q.expression = e.target.value;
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
              const n2 = finiteInput(value);
              if (n2 <= 0) throw Error("O passo deve ser positivo.");
              if ((f[k + "max"] - f[k + "min"]) / n2 > 200)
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
      $2("#add-point").onclick = () => {
        try {
          if (f.points.length >= 12) return;
          f.points.push({
            x: finiteInput($2("#point-x").value),
            y: finiteInput($2("#point-y").value),
            label: $2("#point-label").value,
            project: $2("#point-project").checked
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
        $2("#value-" + k).oninput = (e) => {
          const v2 = e.target.valueAsNumber;
          if (Number.isFinite(v2) && Math.abs(v2) <= 1e3) {
            stop(k);
            update(v2, false);
            e.target.setCustomValidity("");
          } else e.target.setCustomValidity("Use um valor entre \u22121.000 e 1.000.");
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
      removeExpanded();
      document.removeEventListener("visibilitychange", visibility);
    };
  }

  // assets/app.js
  var $ = (s) => document.querySelector(s);
  var fmt = (n2, d = 2) => n2 === null || !Number.isFinite(n2) ? "\u2014" : n2.toLocaleString("pt-BR", { maximumFractionDigits: d });
  var pct = (n2) => n2 === null ? "indefinida" : fmt(n2 * 100, 1) + "%";
  var esc2 = (s) => String(s).replace(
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
    ],
    [
      "estatistica",
      "Estat\xEDstica",
      "Transforme dados em perguntas e compare suas medidas.",
      ["Tend\xEAncia central", "Dispers\xE3o"]
    ],
    [
      "probabilidade",
      "Probabilidade",
      "Experimente o acaso e investigue os padr\xF5es que aparecem.",
      ["Condicional", "Bin\xF4mio de Newton"]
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
    return `<div class="home"><section class="hero"><div class="hero-copy"><div class="eyebrow"><span class="dot"></span> UM LABORAT\xD3RIO PARA A SALA DE AULA</div><h1>A matem\xE1tica faz<br>mais sentido quando<br><em>voc\xEA explora.</em></h1><p>Transforme conceitos em descobertas. Um espa\xE7o para professores e alunos experimentarem, juntos.</p><a class="cta" href="#geometria">Come\xE7ar a explorar <span>\u2197</span></a></div><div class="hero-art"><svg viewBox="0 0 480 380" aria-hidden="true"><defs><pattern id="gridhero" width="28" height="28" patternUnits="userSpaceOnUse"><path d="M28 0H0V28" fill="none" stroke="#91b79b" stroke-opacity=".13"/></pattern></defs><circle cx="250" cy="190" r="145" fill="none" stroke="#83ab8e" stroke-opacity=".25" stroke-dasharray="3 7"/><path d="M84 280H405M140 330V46" stroke="#81a58c" stroke-opacity=".6"/><path d="M82 111Q218 444 390 76" stroke="#c4d79a" stroke-width="2.5" fill="none"/><g transform="translate(140 58) scale(1.25)"><path d="m90 15 65 37v76l-65 38-65-38V52Z" fill="#d3e9ad" fill-opacity=".8" stroke="#dbefbd"/><path d="m25 52 65 39 65-39M90 91v75" fill="none" stroke="#f3f7df" stroke-width="1.3"/><path d="M90 15V91m-65 37 65-37 65 37" fill="none" stroke="#194c40" stroke-dasharray="4 5"/><path d="m25 52 65 39v75l-65-38Z" fill="#80a77f" fill-opacity=".7"/></g><circle cx="264" cy="275" r="5" fill="#e4f3bc"/><text x="327" y="315" font-family="Georgia" font-style="italic" font-size="25" fill="#b5cda6">f(x)</text><text x="85" y="91" font-family="Georgia" font-size="26" fill="#d5e7bf" transform="rotate(-12 85 91)">\u2211</text><g transform="translate(350 42) rotate(12)"><rect width="52" height="52" rx="11" fill="#f3f4dd"/><g fill="#194c40"><circle cx="15" cy="15" r="3"/><circle cx="37" cy="15" r="3"/><circle cx="26" cy="26" r="3"/><circle cx="15" cy="37" r="3"/><circle cx="37" cy="37" r="3"/></g></g><text x="76" y="335" fill="#bfd4b8" font-size="11" font-family="monospace">OBSERVAR \u2192 CONJECTURAR \u2192 DESCOBRIR</text></svg></div></section><div class="intro-row"><span><b>\u2733</b> Feito para ensinar e aprender</span><span><b>\u2194</b> Interativo, do conceito \xE0 descoberta</span><span><b>\u2713</b> Livre para explorar. Sem cadastro.</span></div><section aria-labelledby="areas-title"><div class="section-title"><div><h2 id="areas-title">Por onde vamos come\xE7ar?</h2><p>Escolha uma \xE1rea. Deixe a curiosidade conduzir.</p></div><span>04 \xE1reas de explora\xE7\xE3o</span></div><div class="cards">${topics.map(([id, title, desc, tags], i) => `<a class="topic-card" href="#${id}"><div class="card-art"><span class="card-number">0${i + 1} /</span>${svgArt(id)}</div><div class="card-body"><h3>${title}</h3><p>${desc}</p><div class="tags">${tags.map((t) => `<span class="tag">${t}</span>`).join("")}</div><span class="card-link">Abrir laborat\xF3rio <span>\u2197</span></span></div></a>`).join("")}</div></section><section class="teacher-strip"><span class="spark">\u2733</span><div><h3>Menos respostas prontas. Mais boas perguntas.</h3><p>Cada laborat\xF3rio traz uma proposta de investiga\xE7\xE3o para levar \xE0 sua aula.</p></div><button id="home-guide">Conhe\xE7a o guia do professor \u2197</button></section></div>`;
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
      `<div class="control-title">Seus dados <span>\u25A5</span></div><label class="field" for="data"><span>Valores do conjunto</span><textarea id="data" spellcheck="false">${esc2(s.text)}</textarea></label><p class="small">Separe com espa\xE7o ou ponto e v\xEDrgula. Use v\xEDrgula para decimais: 4; 5,5; 7. At\xE9 500 valores.</p><button id="apply-data" class="primary wide">Atualizar dados</button><p class="error" id="data-error" role="alert"></p><div class="control-section"><h2>Experimente</h2><div class="inline-actions"><button id="outlier">+ Valor extremo</button><button id="example">Outro conjunto</button></div>${select(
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
      s.text = data.map((n2) => String(n2).replace(".", ",")).join("; ");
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
    } else bins = entries.map(([x, n2]) => ({ x, n: n2, label: fmt(x) }));
    let span = m.max - m.min || 2, lo = m.min - span * 0.1, hi = m.max + span * 0.1, X = (x) => 70 + (x - lo) / (hi - lo) * 660, peak = Math.max(...bins.map((b) => b.n)), V = (y) => 340 - y / peak * 265, width = binned ? 660 / bins.length * 0.8 : Math.min(
      45,
      ...bins.slice(1).map((b, i) => (X(b.x) - X(bins[i].x)) * 0.75)
    );
    let html = '<text x="70" y="27" class="plot-label">Frequ\xEAncia</text>';
    for (let i = 0; i <= 4; i++) {
      let n2 = peak * i / 4;
      html += `<path d="M70 ${V(n2)}H740" stroke="#e0e6dc"/><text x="57" y="${V(n2) + 4}" text-anchor="end" class="plot-label">${fmt(n2, 1)}</text>`;
    }
    bins.forEach(
      (b, i) => html += `<rect x="${X(b.x) - width / 2}" y="${V(b.n)}" width="${width}" height="${340 - V(b.n)}" rx="4" fill="#94b57f"><title>${esc2(b.label)}: ${b.n}</title></rect><text x="${X(b.x)}" y="${V(b.n) - 9}" text-anchor="middle" class="plot-value">${b.n}</text>${bins.length <= 12 || i % 2 === 0 ? `<text x="${X(b.x)}" y="364" text-anchor="middle" class="plot-label">${fmt(b.x, 1)}</text>` : ""}`
    );
    html += `<path d="M${X(m.mean)} 45V341" stroke="#7557a4" stroke-width="2" stroke-dasharray="6 5"/><text x="${Math.max(90, Math.min(680, X(m.mean) + 8))}" y="48" fill="#7557a4" font-family="sans-serif" font-size="12">M\xE9dia ${fmt(m.mean)}</text><text x="400" y="400" text-anchor="middle" class="plot-label">${binned ? "Valores agrupados em 12 intervalos (r\xF3tulos nos centros)" : "Valor observado"}</text>`;
    $("#stats-plot").innerHTML = html;
    $("#stats-table").innerHTML = `<p class="small">${m.sorted.map((x) => fmt(x)).join(" \xB7 ")}</p><table class="data-table"><thead><tr><th>Valor</th><th>Frequ\xEAncia</th><th>Frequ\xEAncia relativa</th></tr></thead><tbody>${entries.map(([v2, n2]) => `<tr><td>${fmt(v2)}</td><td>${n2}</td><td>${pct(n2 / m.n)}</td></tr>`).join("")}</tbody></table>`;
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
  function roll(n2) {
    const s = state.prob;
    let last;
    for (let i = 0; i < n2; i++) {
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
      ...s.counts.map((n2) => total ? n2 / total : 0)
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
      $("#bin-stage").innerHTML = `<div class="pascal" role="img" aria-label="Tri\xE2ngulo de Pascal, linha ${s.n}: ${Array.from({ length: s.n + 1 }, (_, k) => choose(s.n, k)).join(", ")}">${Array.from({ length: 11 }, (_, n2) => `<div class="pascal-row ${n2 === s.n ? "current" : ""}"><span class="small" style="width:29px;padding-top:6px">${n2}</span>${Array.from({ length: n2 + 1 }, (_2, k) => `<span class="pascal-cell" title="C(${n2},${k}) = ${choose(n2, k)}">${choose(n2, k)}</span>`).join("")}</div>`).join("")}</div>`;
    } else {
      let max = Math.max(...probs), step = 650 / (s.n + 1);
      $("#bin-stage").innerHTML = `<svg viewBox="0 0 800 400" role="img" aria-label="Probabilidades para cada quantidade de sucessos"><path d="M65 330H745" stroke="#8b9b87"/>${probs.map((p, k) => {
        let x = 75 + (k + 0.5) * step, w = Math.min(step * 0.65, 120), h = p / max * 245;
        return `<rect x="${x - w / 2}" y="${330 - h}" width="${w}" height="${h}" rx="4" fill="${k === s.k ? "#316449" : "#b1c99c"}"/><text x="${x}" y="${320 - h}" text-anchor="middle" class="plot-value">${pct(p)}</text><text x="${x}" y="355" text-anchor="middle" class="plot-label">${k}</text>`;
      }).join(
        ""
      )}<text x="400" y="390" text-anchor="middle" class="plot-label">N\xFAmero de sucessos (k)</text></svg>`;
    }
    const sup = (n2) => n2 === 1 ? "" : `<sup>${n2}</sup>`, terms = Array.from({ length: s.n + 1 }, (_, k) => {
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
        ([n2, t, p]) => `<div class="guide-step"><b>${n2}</b><div><strong>${t}</strong><p>${p}</p></div></div>`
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
      `<h2>Compartilhar explora\xE7\xE3o</h2><p>Copie o link abaixo. Ele abre os mesmos par\xE2metros; lan\xE7amentos simulados come\xE7am do zero.</p><label class="field"><span>Link da atividade</span><textarea readonly>${esc2(url)}</textarea></label>`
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
    brand.lastElementChild.innerHTML = "explore a<br><strong>matem\xE1tica</strong>";
    $(".header nav").innerHTML = '<a href="#inicio">In\xEDcio</a><a href="#funcoes">Fun\xE7\xF5es</a><a href="#geometria">Geometria</a><a href="#estatistica">Estat\xEDstica</a><a href="#probabilidade">Probabilidade</a>';
    $(".footer-brand").innerHTML = "explore a matem\xE1tica <span>\u2733</span>";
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
  $("#about").onclick = () => showDialog(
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
  restore();
  render();
})();
