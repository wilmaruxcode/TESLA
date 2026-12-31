// Recursos pixel art originales de TESLA. Cada carácter de una rejilla es un píxel.
// Tonos: e energía, b eléctrico, g oro, w blanco, s acero, d sombra, k grafito.

const TONES = { e: "energy", b: "electric", g: "gold", w: "white", s: "steel", d: "shade", k: "ink" };

function pathsFromGrid(rows) {
  const paths = {};
  rows.forEach((row, y) => {
    let x = 0;
    while (x < row.length) {
      const tone = row[x];
      let end = x + 1;
      while (end < row.length && row[end] === tone) end += 1;
      if (TONES[tone]) {
        paths[tone] = `${paths[tone] ?? ""}M${x} ${y}h${end - x}v1h-${end - x}z`;
      }
      x = end;
    }
  });
  return Object.entries(paths)
    .map(([tone, d]) => `<path class="px-${TONES[tone]}" d="${d}"/>`)
    .join("");
}

function svg(name, width, height, body, extra = "") {
  return `<svg class="pixel-art pixel-art--${name}${extra ? ` ${extra}` : ""}" viewBox="0 0 ${width} ${height}" shape-rendering="crispEdges" aria-hidden="true" focusable="false">${body}</svg>`;
}

export const PIXEL_GLYPHS = {
  bolt: ["....eeee", "...ewwe.", "..ewwe..", ".ewweeee", ".eeeewwe", "....ewe.", "...ewe..", "..ee....", ".e......"],
  coil: ["..wwwww..", ".wsssssw.", "..sssss..", "...g.g...", "...ggg...", "...g.g...", "...ggg...", "..bbbbb..", ".eeeeeee."],
  atom: [".e.....e.", "e.e...e.e", ".e.e.e.e.", "..e.g.e..", "...ggg...", "..e.g.e..", ".e.e.e.e.", "e.e...e.e", ".e.....e."],
  wave: ["..ee.......", ".e..e......", ".e..e......", "e....e....e", "......e..e.", "......e..e.", ".......ee.."],
  circuit: ["ee.......", "ee.......", ".b.......", ".bbbbb.gg", ".....bbgg", "...b.....", "...b.....", "..ee.....", "..ee....."],
  gauge: ["..eeeee..", ".e.....b.", "e.....g.b", "e....g..b", "e...g...b", "e..www..b", "...www..."],
  core: ["..sssss..", ".s.....s.", "s..eee..s", "s.eewwe.s", "s.ewwwe.s", "s.eewwe.s", "s..eee..s", ".s.....s.", "..sssss.."],
  quote: ["..eee...eee", ".ee....ee..", "ee....ee...", "eeee..eeee.", "eeee..eeee.", "eeee..eeee.", ".ee....ee.."],
  flask: ["..sssss..", "...s.s...", "...s.s...", "..s...s..", "..s...s..", ".seeeees.", ".seweees.", "seeeebees", "sssssssss"],
};

export function pixelGlyph(name, extra = "") {
  const rows = PIXEL_GLYPHS[name];
  if (!rows) return "";
  return svg(name, rows[0].length, rows.length, pathsFromGrid(rows), extra);
}

function grid(width, height) {
  const cells = Array.from({ length: height }, () => Array(width).fill("."));
  const set = (x, y, tone) => {
    if (x >= 0 && y >= 0 && x < width && y < height) cells[y][x] = tone;
  };
  const rect = (x, y, w, h, tone) => {
    for (let j = y; j < y + h; j += 1) for (let i = x; i < x + w; i += 1) set(i, j, tone);
  };
  return { set, rect, paths: () => pathsFromGrid(cells.map((row) => row.join(""))) };
}

export function litSegments(percent, total) {
  if (!(percent > 0)) return 0;
  return Math.max(1, Math.min(total, Math.round((percent / 100) * total)));
}

// Anillo octogonal segmentado: cada segmento representa una fracción del avance.
export function pixelRing(percent, segments = 24) {
  const size = 64;
  const c = size / 2;
  const lit = litSegments(percent, segments);
  const buckets = Array.from({ length: segments }, () => grid(size, size));
  const frame = grid(size, size);

  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      const dx = x + 0.5 - c;
      const dy = y + 0.5 - c;
      const ax = Math.abs(dx);
      const ay = Math.abs(dy);
      const oct = Math.max(ax, ay, (ax + ay) * 0.72);
      if (oct >= 30.5 && oct < 31.5) frame.set(x, y, "d");
      if (oct >= 22 && oct < 23) frame.set(x, y, "d");
      if (oct >= 24.5 && oct < 29) {
        const angle = (Math.atan2(dx, -dy) + Math.PI * 2) % (Math.PI * 2);
        const pos = (angle / (Math.PI * 2)) * segments;
        const index = Math.min(segments - 1, Math.floor(pos));
        if (pos - index < 0.72) {
          const tone = index >= lit ? "d" : index === lit - 1 ? "g" : oct < 26 ? "b" : "e";
          buckets[index].set(x, y, tone);
        }
      }
    }
  }

  [[31, 0], [31, 62], [0, 31], [62, 31]].forEach(([x, y]) => frame.rect(x, y, 2, 2, "s"));

  const body = buckets
    .map((bucket, index) =>
      index < lit ? `<g class="px-seg" style="--i:${index}">${bucket.paths()}</g>` : bucket.paths(),
    )
    .join("");
  return svg("ring", size, size, frame.paths() + body);
}

function lineCells(points) {
  const cells = [];
  for (let i = 0; i < points.length - 1; i += 1) {
    const [x, y] = points[i];
    const [tx, ty] = points[i + 1];
    const steps = Math.max(Math.abs(tx - x), Math.abs(ty - y), 1);
    for (let s = 0; s <= steps; s += 1) {
      cells.push([Math.round(x + ((tx - x) * s) / steps), Math.round(y + ((ty - y) * s) / steps)]);
    }
  }
  return cells;
}

let coilCache = "";

// Bobina de resonancia original sobre una base de armadura.
export function pixelCoil() {
  if (coilCache) return coilCache;
  const W = 96;
  const H = 72;
  const g = grid(W, H);
  const cx = 48;

  for (let x = 4; x < W; x += 8) for (let y = 4; y < 60; y += 8) g.set(x, y, "d");
  for (let x = 6; x < W - 6; x += 1) g.set(x, 67, "d");
  for (let x = 6; x < W - 6; x += 6) g.rect(x, 68, 1, x % 12 === 0 ? 3 : 2, "d");

  [-1, 1].forEach((side) => {
    const X = (o) => (side < 0 ? cx - 1 - o : cx + o);
    for (let o = 18; o < 34; o += 1) g.set(X(o), 60, "b");
    for (let o = 0; o < 5; o += 1) g.set(X(34 + o), 60 - o, "b");
    for (let o = 39; o < 42; o += 1) g.set(X(o), 56, "b");
    g.rect(side < 0 ? X(44) : X(42), 55, 3, 3, "e");
    for (let o = 20; o < 28; o += 1) g.set(X(o), 64, "d");
    g.rect(side < 0 ? X(29) : X(28), 63, 2, 2, "g");
  });

  g.rect(cx - 20, 62, 40, 4, "d");
  g.rect(cx - 20, 62, 40, 1, "s");
  g.rect(cx - 16, 58, 32, 4, "k");
  g.rect(cx - 16, 58, 32, 1, "s");
  g.rect(cx - 16, 59, 3, 3, "d");
  g.rect(cx + 13, 59, 3, 3, "d");
  for (let i = -10; i <= 8; i += 4) g.rect(cx + i, 60, 2, 1, "e");
  g.rect(cx - 11, 54, 22, 4, "d");
  g.rect(cx - 11, 54, 22, 1, "w");
  g.rect(cx - 11, 55, 22, 1, "s");

  for (let y = 48; y < 54; y += 2) {
    g.rect(cx - 9, y, 18, 1, "g");
    g.rect(cx - 9, y + 1, 18, 1, "k");
  }

  g.rect(cx - 5, 22, 10, 26, "k");
  for (let y = 23; y < 48; y += 2) {
    g.rect(cx - 5, y, 10, 1, "b");
    g.rect(cx - 3, y, 3, 1, "e");
    g.set(cx - 2, y, "w");
  }

  [8, 11, 13, 14, 15, 15, 15, 15, 14, 13, 11, 8].forEach((half, i) => {
    const y = 10 + i;
    const tone = y < 13 ? "w" : y < 16 ? "s" : y < 19 ? "d" : "k";
    g.rect(cx - half, y, half * 2, 1, tone);
  });
  g.rect(cx - 12, 13, 8, 1, "w");
  g.rect(cx - 15, 16, 30, 1, "b");
  g.rect(cx - 6, 16, 12, 1, "e");
  g.rect(cx - 1, 6, 2, 4, "s");
  g.rect(cx - 2, 4, 4, 2, "g");

  const arcs = [
    [[32, 15], [26, 12], [23, 17], [17, 13], [13, 19], [7, 17]],
    [[23, 17], [21, 23], [16, 26]],
    [[63, 15], [69, 18], [72, 12], [78, 16], [82, 10], [89, 12]],
    [[78, 16], [81, 22], [87, 25]],
    [[36, 11], [31, 6], [26, 7], [22, 3]],
    [[60, 20], [65, 26], [63, 31], [69, 36]],
  ]
    .map((points, index) => {
      const a = grid(W, H);
      const cells = lineCells(points);
      cells.forEach(([x, y]) => a.set(x, y + 1, "b"));
      cells.forEach(([x, y], i) => a.set(x, y, i % 5 === 0 ? "w" : "e"));
      return `<g class="px-arc" style="--i:${index}">${a.paths()}</g>`;
    })
    .join("");

  const sparks = [[12, 8], [20, 32], [28, 40], [70, 5], [88, 34], [76, 42], [10, 44], [58, 40]]
    .map(
      ([x, y], index) =>
        `<rect class="px-particle px-${index % 3 === 0 ? "gold" : "energy"}" style="--i:${index}" x="${x}" y="${y}" width="1" height="1"/>`,
    )
    .join("");

  coilCache = svg("coil-diagram", W, H, g.paths() + arcs + sparks);
  return coilCache;
}

export function pixelTrace() {
  const g = grid(120, 10);
  g.rect(0, 4, 2, 2, "e");
  g.rect(2, 5, 40, 1, "b");
  for (let i = 0; i < 3; i += 1) g.set(42 + i, 4 - i, "b");
  g.rect(45, 2, 30, 1, "b");
  g.rect(75, 1, 3, 3, "e");
  g.rect(20, 8, 50, 1, "d");
  for (let i = 0; i < 3; i += 1) g.set(70 + i, 7 - i, "d");
  g.rect(73, 5, 30, 1, "d");
  g.rect(103, 4, 3, 3, "g");
  for (let x = 84; x < 100; x += 4) g.rect(x, 1, 2, 2, "d");
  return svg("trace", 120, 10, g.paths());
}

export function pixelSegments(filled, total = 10, extra = "") {
  const cells = Array.from({ length: total }, (_, index) => {
    const on = index < filled;
    const peak = on && index === filled - 1;
    return `<span class="pixel-energy__cell${on ? " is-on" : ""}${peak ? " is-peak" : ""}" style="--i:${index}"></span>`;
  }).join("");
  return `<span class="pixel-energy${extra ? ` ${extra}` : ""}" style="--cells:${total}" aria-hidden="true">${cells}</span>`;
}
