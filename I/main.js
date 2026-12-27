/* =========================================================
   致 17 号 · 1.22 生日贺卡
   手绘 SVG · 轻飘花瓣 · Web Audio 音乐盒
   ========================================================= */

(() => {
  'use strict';

  const svgNS = 'http://www.w3.org/2000/svg';
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const $ = (sel, root = document) => root.querySelector(sel);

  /* ---------- 小工具 ---------- */

  function mulberry32(seed) {
    let a = seed >>> 0;
    return function () {
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function svgEl(tag, attrs = {}) {
    const el = document.createElementNS(svgNS, tag);
    for (const key in attrs) {
      if (attrs[key] === undefined || attrs[key] === null) continue;
      el.setAttribute(key, attrs[key]);
    }
    return el;
  }

  function cubicPoint(p0, p1, p2, p3, t) {
    const mt = 1 - t;
    const x = mt * mt * mt * p0.x + 3 * mt * mt * t * p1.x + 3 * mt * t * t * p2.x + t * t * t * p3.x;
    const y = mt * mt * mt * p0.y + 3 * mt * mt * t * p1.y + 3 * mt * t * t * p2.y + t * t * t * p3.y;
    const dx = 3 * mt * mt * (p1.x - p0.x) + 6 * mt * t * (p2.x - p1.x) + 3 * t * t * (p3.x - p2.x);
    const dy = 3 * mt * mt * (p1.y - p0.y) + 6 * mt * t * (p2.y - p1.y) + 3 * t * t * (p3.y - p2.y);
    return { x, y, ang: (Math.atan2(dy, dx) * 180) / Math.PI };
  }

  /* ---------- 花朵配色与笔触 ---------- */

  const INK = '#5b463c';

  const PALETTES = [
    { base: '#f6cfd8', deep: '#edaabb', edge: '#c97b90' }, // 浅粉
    { base: '#f0b6c3', deep: '#dd8ea2', edge: '#b96780' }, // 豆沙粉
    { base: '#d9cdeb', deep: '#c0abdb', edge: '#9a80bd' }, // 雾紫
    { base: '#fcf4e6', deep: '#f4dfc9', edge: '#d0a98d' }, // 奶油白
    { base: '#f9d9c8', deep: '#f0bea6', edge: '#cf9173' }, // 蜜桃
  ];

  const LEAF_FILLS = ['#a9b9a1', '#9cb095', '#b4c2aa'];

  const PETAL_PATHS = [
    'M 0 -1 C -11 -6 -19 -17 -15 -27 C -12 -35 -5 -36 0 -32 C 5 -37 13 -34 15 -26 C 18 -16 10 -6 0 -1 Z',
    'M 0 -1 C -12 -6 -19 -20 -12 -31 C -6 -40 6 -40 12 -31 C 19 -20 12 -6 0 -1 Z',
    'M 0 -1 C -10 -7 -18 -19 -13 -30 C -8 -41 3 -40 10 -33 C 18 -23 11 -7 0 -1 Z',
    'M 0 -1 C -13 -5 -17 -22 -9 -32 C -2 -41 8 -38 12 -29 C 16 -18 11 -6 0 -1 Z',
  ];

  /* ---------- 单朵洋桔梗 ---------- */

  function buildBloom(parent, pal, type, rng) {
    const add = (tag, attrs) => {
      const el = svgEl(tag, attrs);
      parent.appendChild(el);
      return el;
    };

    if (type === 'full') {
      // 外圈花瓣（略带波浪边）
      for (let i = 0; i < 5; i++) {
        const ang = i * 72 + (rng() - 0.5) * 8;
        const sc = 0.94 + rng() * 0.1;
        const dy = 3 + rng() * 2;
        const t = `rotate(${ang.toFixed(1)}) scale(${sc.toFixed(3)}) translate(0 ${dy.toFixed(1)})`;
        add('path', {
          d: PETAL_PATHS[i % 2 === 0 ? 0 : 1],
          transform: t,
          fill: pal.base,
          'fill-opacity': 0.96,
          stroke: INK,
          'stroke-opacity': 0.36,
          'stroke-width': 1.15,
          'stroke-linejoin': 'round',
        });
        add('path', {
          d: 'M 0 -10 C 1.5 -17 2 -23 1 -29',
          transform: t,
          fill: 'none',
          stroke: pal.edge,
          'stroke-width': 1,
          'stroke-opacity': 0.46,
          'stroke-linecap': 'round',
        });
        add('path', {
          d: 'M -6 -9 C -8 -17 -7 -24 -4 -30',
          transform: t,
          fill: 'none',
          stroke: pal.edge,
          'stroke-width': 0.8,
          'stroke-opacity': 0.24,
          'stroke-linecap': 'round',
        });
      }
      // 中圈花瓣
      for (let i = 0; i < 5; i++) {
        const ang = i * 72 + 36 + (rng() - 0.5) * 10;
        const sc = 0.68 + rng() * 0.1;
        add('path', {
          d: PETAL_PATHS[(i + 1) % 2 === 0 ? 0 : 2],
          transform: `rotate(${ang.toFixed(1)}) scale(${sc.toFixed(3)})`,
          fill: pal.deep,
          'fill-opacity': 0.93,
          stroke: INK,
          'stroke-opacity': 0.3,
          'stroke-width': 1.05,
          'stroke-linejoin': 'round',
        });
      }
      // 内圈花瓣
      for (let i = 0; i < 4; i++) {
        const ang = i * 90 + 18 + (rng() - 0.5) * 12;
        const sc = 0.42 + rng() * 0.08;
        add('path', {
          d: PETAL_PATHS[2 + (i % 2)],
          transform: `rotate(${ang.toFixed(1)}) scale(${sc.toFixed(3)})`,
          fill: pal.deep,
          'fill-opacity': 0.96,
          stroke: INK,
          'stroke-opacity': 0.26,
          'stroke-width': 1,
          'stroke-linejoin': 'round',
        });
      }
      // 花心（小小花蕊）
      add('circle', { cx: 0, cy: -1, r: 5.2, fill: pal.deep, stroke: INK, 'stroke-opacity': 0.3, 'stroke-width': 1 });
      add('circle', { cx: 0, cy: -1, r: 2.7, fill: '#f4ddb0', stroke: INK, 'stroke-opacity': 0.28, 'stroke-width': 0.8 });
      for (let i = 0; i < 4; i++) {
        const a = rng() * Math.PI * 2;
        const rr = 1.2 + rng() * 2.6;
        add('circle', {
          cx: (Math.cos(a) * rr).toFixed(2),
          cy: (-1 + Math.sin(a) * rr * 0.8).toFixed(2),
          r: (0.7 + rng() * 0.25).toFixed(2),
          fill: '#c99a58',
          opacity: 0.85,
        });
      }
      return;
    }

    if (type === 'half') {
      // 半开：三片外瓣 + 两片内瓣
      const outer = [
        { a: -48, s: 0.76, v: 0 },
        { a: 0, s: 0.82, v: 2 },
        { a: 48, s: 0.76, v: 1 },
      ];
      outer.forEach((o) => {
        add('path', {
          d: PETAL_PATHS[o.v],
          transform: `rotate(${(o.a + (rng() - 0.5) * 7).toFixed(1)}) scale(${o.s.toFixed(2)}) translate(0 4)`,
          fill: pal.base,
          'fill-opacity': 0.96,
          stroke: INK,
          'stroke-opacity': 0.36,
          'stroke-width': 1.12,
          'stroke-linejoin': 'round',
        });
        add('path', {
          d: 'M 0 -10 C 1.5 -17 2 -23 1 -29',
          transform: `rotate(${o.a.toFixed(1)}) scale(${o.s.toFixed(2)}) translate(0 4)`,
          fill: 'none',
          stroke: pal.edge,
          'stroke-width': 0.95,
          'stroke-opacity': 0.42,
          'stroke-linecap': 'round',
        });
      });
      add('path', {
        d: PETAL_PATHS[1],
        transform: `rotate(${(-16 + (rng() - 0.5) * 8).toFixed(1)}) scale(0.54) translate(0 6)`,
        fill: pal.deep,
        'fill-opacity': 0.92,
        stroke: INK,
        'stroke-opacity': 0.3,
        'stroke-width': 1.02,
        'stroke-linejoin': 'round',
      });
      add('path', {
        d: PETAL_PATHS[0],
        transform: `rotate(${(18 + (rng() - 0.5) * 8).toFixed(1)}) scale(0.5) translate(0 6)`,
        fill: pal.deep,
        'fill-opacity': 0.88,
        stroke: INK,
        'stroke-opacity': 0.28,
        'stroke-width': 1,
        'stroke-linejoin': 'round',
      });
      // 花萼
      add('path', {
        d: 'M -5 8 C -11 14 -12 20 -9 23 M 5 8 C 11 14 12 20 9 23',
        fill: 'none',
        stroke: '#8fa184',
        'stroke-width': 1.9,
        'stroke-linecap': 'round',
      });
      return;
    }

    // 花苞
    add('path', {
      d: 'M 0 -30 C -11 -24 -15 -8 -8 8 C -4 15 4 15 8 8 C 15 -8 11 -24 0 -30 Z',
      fill: pal.base,
      stroke: INK,
      'stroke-opacity': 0.4,
      'stroke-width': 1.15,
      'stroke-linejoin': 'round',
    });
    add('path', {
      d: 'M -8 -12 C -3 -18 4 -18 9 -10 M 3 -26 C 8 -16 8 -1 3 8',
      fill: 'none',
      stroke: pal.edge,
      'stroke-opacity': 0.58,
      'stroke-width': 1.1,
      'stroke-linecap': 'round',
    });
    add('path', {
      d: 'M -2 8 C -9 15 -10 23 -7 27 M 2 8 C 8 15 10 22 8 26 M 0 10 L 0 25',
      fill: 'none',
      stroke: '#8fa184',
      'stroke-width': 1.9,
      'stroke-linecap': 'round',
    });
  }

  function createFlower(f, rng, delay) {
    const pal = PALETTES[f.c % PALETTES.length];
    const scale = f.r / 36;
    const outer = svgEl('g', {
      class: 'flower',
      transform: `translate(${f.x} ${f.y}) rotate(${f.rot || 0}) scale(${scale.toFixed(3)})`,
    });
    const bloom = svgEl('g', { class: 'bloom', style: `--d:${delay.toFixed(2)}s` });
    const sway = svgEl('g', {
      class: 'sway',
      style: `animation-delay:-${(rng() * 8).toFixed(2)}s;animation-duration:${(6.8 + rng() * 3).toFixed(2)}s`,
    });
    buildBloom(sway, pal, f.type, rng);
    bloom.appendChild(sway);
    outer.appendChild(bloom);
    return outer;
  }

  function addLeaf(parent, x, y, angle, scale, color, rng) {
    const g = svgEl('g', {
      transform: `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${angle.toFixed(1)}) scale(${scale.toFixed(2)})`,
    });
    const len = 0.86 + rng() * 0.2;
    g.appendChild(svgEl('path', {
      d: `M 0 0 C ${(8 * len).toFixed(1)} -7 ${(22 * len).toFixed(1)} -8 ${(34 * len).toFixed(1)} -1 C ${(24 * len).toFixed(1)} 6 ${(10 * len).toFixed(1)} 7 0 0 Z`,
      fill: color,
      'fill-opacity': 0.95,
      stroke: '#6f8468',
      'stroke-width': 0.9,
      'stroke-opacity': 0.55,
      'stroke-linejoin': 'round',
    }));
    g.appendChild(svgEl('path', {
      d: `M 3 0 C 12 -1 22 -1 ${(31 * len).toFixed(1)} 0`,
      fill: 'none',
      stroke: '#6f8468',
      'stroke-width': 0.8,
      'stroke-opacity': 0.45,
      'stroke-linecap': 'round',
    }));
    parent.appendChild(g);
  }

  /* ---------- 17 朵洋桔梗花束 ---------- */

  const BOUQUET = [
    // 后排
    { x: 106, y: 150, r: 23, type: 'full', c: 2, rot: -12 },
    { x: 144, y: 116, r: 25, type: 'full', c: 0, rot: -5 },
    { x: 186, y: 98, r: 26, type: 'full', c: 3, rot: 2 },
    { x: 228, y: 116, r: 25, type: 'half', c: 1, rot: 8 },
    { x: 266, y: 148, r: 23, type: 'full', c: 4, rot: 14 },
    // 中排
    { x: 78, y: 198, r: 24, type: 'full', c: 4, rot: -16 },
    { x: 118, y: 178, r: 27, type: 'full', c: 1, rot: -7 },
    { x: 160, y: 158, r: 28, type: 'full', c: 2, rot: -2 },
    { x: 204, y: 154, r: 28, type: 'full', c: 0, rot: 4 },
    { x: 246, y: 176, r: 27, type: 'full', c: 3, rot: 9 },
    { x: 284, y: 204, r: 24, type: 'half', c: 2, rot: 15 },
    // 前排
    { x: 104, y: 244, r: 23, type: 'half', c: 0, rot: -12 },
    { x: 146, y: 228, r: 26, type: 'full', c: 3, rot: -5 },
    { x: 188, y: 212, r: 29, type: 'full', c: 4, rot: 0 },
    { x: 230, y: 230, r: 26, type: 'full', c: 1, rot: 6 },
    { x: 266, y: 250, r: 23, type: 'bud', c: 2, rot: 10 },
    { x: 174, y: 272, r: 23, type: 'half', c: 1, rot: 3 },
  ];

  function buildWrapper() {
    const g = svgEl('g', { class: 'wrapper' });

    // 包装纸
    g.appendChild(svgEl('path', {
      d: 'M 80 295 C 90 340 122 400 162 448 C 172 457 188 456 198 446 C 233 404 265 348 283 286 C 253 300 228 314 206 326 C 196 338 186 350 176 362 C 162 342 138 320 112 308 C 100 302 90 297 80 295 Z',
      fill: '#f3e5d6',
      stroke: INK,
      'stroke-width': 1.8,
      'stroke-opacity': 0.6,
      'stroke-linejoin': 'round',
    }));

    // 纸的折痕与内层
    g.appendChild(svgEl('path', {
      d: 'M 206 326 C 196 338 186 350 176 362 C 162 342 138 320 112 308 C 136 322 158 342 174 368 C 186 354 198 340 210 330 Z',
      fill: '#e9d6c3',
      opacity: 0.75,
    }));
    g.appendChild(svgEl('path', {
      d: 'M 176 362 C 172 390 172 420 178 446',
      fill: 'none',
      stroke: INK,
      'stroke-width': 1.2,
      'stroke-opacity': 0.2,
      'stroke-linecap': 'round',
    }));
    g.appendChild(svgEl('path', {
      d: 'M 110 318 C 128 344 142 374 150 410',
      fill: 'none',
      stroke: INK,
      'stroke-width': 1.1,
      'stroke-opacity': 0.14,
      'stroke-linecap': 'round',
    }));
    g.appendChild(svgEl('path', {
      d: 'M 252 308 C 238 338 228 370 222 408',
      fill: 'none',
      stroke: INK,
      'stroke-width': 1.1,
      'stroke-opacity': 0.14,
      'stroke-linecap': 'round',
    }));

    // 丝带
    g.appendChild(svgEl('path', {
      d: 'M 105 374 C 140 384 216 384 252 370 L 256 392 C 218 406 140 406 102 394 Z',
      fill: '#dc97a7',
      stroke: INK,
      'stroke-width': 1.4,
      'stroke-opacity': 0.52,
      'stroke-linejoin': 'round',
    }));
    g.appendChild(svgEl('path', {
      d: 'M 108 381 C 144 391 214 391 250 378',
      fill: 'none',
      stroke: '#f6d7de',
      'stroke-width': 1.2,
      'stroke-opacity': 0.55,
      'stroke-linecap': 'round',
    }));

    // 蝴蝶结
    g.appendChild(svgEl('path', {
      d: 'M 173 394 C 160 412 150 430 146 446 C 157 442 169 428 177 400 Z',
      fill: '#d58e9f',
      stroke: INK,
      'stroke-width': 1.3,
      'stroke-opacity': 0.46,
      'stroke-linejoin': 'round',
    }));
    g.appendChild(svgEl('path', {
      d: 'M 183 394 C 198 414 208 432 214 445 C 202 442 190 428 181 400 Z',
      fill: '#d58e9f',
      stroke: INK,
      'stroke-width': 1.3,
      'stroke-opacity': 0.46,
      'stroke-linejoin': 'round',
    }));
    g.appendChild(svgEl('path', {
      d: 'M 177 388 C 152 366 126 364 126 383 C 126 400 154 400 177 388 Z',
      fill: '#e3a5b4',
      stroke: INK,
      'stroke-width': 1.5,
      'stroke-opacity': 0.52,
      'stroke-linejoin': 'round',
    }));
    g.appendChild(svgEl('path', {
      d: 'M 177 388 C 202 364 232 362 234 381 C 236 399 205 400 177 388 Z',
      fill: '#e3a5b4',
      stroke: INK,
      'stroke-width': 1.5,
      'stroke-opacity': 0.52,
      'stroke-linejoin': 'round',
    }));
    g.appendChild(svgEl('path', {
      d: 'M 170 386 C 154 377 142 375 136 381 M 185 386 C 201 375 215 374 223 380',
      fill: 'none',
      stroke: INK,
      'stroke-width': 1.1,
      'stroke-opacity': 0.28,
      'stroke-linecap': 'round',
    }));
    g.appendChild(svgEl('ellipse', {
      cx: 178,
      cy: 389,
      rx: 8,
      ry: 7.5,
      fill: '#c67e92',
      stroke: INK,
      'stroke-width': 1.4,
      'stroke-opacity': 0.52,
    }));

    // 小吊牌 17
    g.appendChild(svgEl('path', {
      d: 'M 185 394 C 199 403 214 408 226 411',
      fill: 'none',
      stroke: INK,
      'stroke-width': 1.1,
      'stroke-opacity': 0.5,
      'stroke-linecap': 'round',
    }));
    const tag = svgEl('g', { transform: 'rotate(14 232 420)' });
    tag.appendChild(svgEl('rect', {
      x: 209,
      y: 398,
      width: 46,
      height: 50,
      rx: 5.5,
      fill: '#fff8ec',
      stroke: INK,
      'stroke-width': 1.3,
      'stroke-opacity': 0.55,
    }));
    tag.appendChild(svgEl('circle', { cx: 232, cy: 407, r: 2.6, fill: '#f3e5d6', stroke: INK, 'stroke-width': 1, 'stroke-opacity': 0.55 }));
    const tagText = svgEl('text', { x: 232, y: 436, 'text-anchor': 'middle', class: 'tag-num' });
    tagText.textContent = '17';
    tag.appendChild(tagText);
    tag.appendChild(svgEl('path', {
      d: 'M 222 442 Q 232 445 242 441',
      fill: 'none',
      stroke: '#c98399',
      'stroke-width': 1.2,
      'stroke-opacity': 0.65,
      'stroke-linecap': 'round',
    }));
    g.appendChild(tag);

    return g;
  }

  function buildBouquet(svg) {
    if (!svg) return;
    svg.textContent = '';
    const rng = mulberry32(170122);

    // 地面阴影
    svg.appendChild(svgEl('ellipse', { cx: 182, cy: 456, rx: 88, ry: 8, fill: '#7a5746', opacity: 0.1 }));

    const stemsLayer = svgEl('g', { class: 'stems' });
    svg.appendChild(stemsLayer);

    const flowerLayer = svgEl('g', { class: 'flowers' });

    BOUQUET.forEach((f, i) => {
      const gx = 160 + i * 2 + (rng() - 0.5) * 3;
      const gy = 374 + rng() * 10;
      const by = f.y + f.r * (f.type === 'bud' ? 0.62 : 0.52);
      const bx = f.x + (rng() - 0.5) * 5;
      const p0 = { x: gx, y: gy };
      const p1 = { x: gx + (bx - gx) * 0.28 + (rng() - 0.5) * 12, y: gy - (gy - by) * 0.36 };
      const p2 = { x: bx - (bx - gx) * 0.22 + (rng() - 0.5) * 12, y: by + (gy - by) * 0.26 };
      const p3 = { x: bx, y: by };

      stemsLayer.appendChild(svgEl('path', {
        d: `M ${gx.toFixed(1)} ${gy.toFixed(1)} C ${p1.x.toFixed(1)} ${p1.y.toFixed(1)} ${p2.x.toFixed(1)} ${p2.y.toFixed(1)} ${p3.x.toFixed(1)} ${p3.y.toFixed(1)}`,
        fill: 'none',
        stroke: rng() > 0.5 ? '#8ea284' : '#97aa8e',
        'stroke-width': (2 + rng() * 0.6).toFixed(2),
        'stroke-linecap': 'round',
        'stroke-opacity': 0.92,
      }));

      // 叶片
      const leafCount = 1 + (rng() > 0.3 ? 1 : 0);
      for (let j = 0; j < leafCount; j++) {
        const t = Math.min(0.78, 0.24 + j * 0.27 + rng() * 0.08);
        const pt = cubicPoint(p0, p1, p2, p3, t);
        const side = j % 2 === 0 ? -1 : 1;
        const angle = pt.ang + side * (46 + rng() * 14);
        addLeaf(
          stemsLayer,
          pt.x,
          pt.y,
          angle,
          0.5 + rng() * 0.26,
          LEAF_FILLS[Math.floor(rng() * LEAF_FILLS.length)],
          rng
        );
      }

      flowerLayer.appendChild(createFlower(f, rng, 0.5 + i * 0.075));
    });

    svg.appendChild(buildWrapper());
    svg.appendChild(flowerLayer);
  }

  /* ---------- 首屏小花枝 ---------- */

  function buildSprig(svg) {
    if (!svg) return;
    svg.textContent = '';
    const rng = mulberry32(117);
    const stems = svgEl('g', {});

    const defs = [
      { x: 43, y: 54, r: 18, type: 'full', c: 0, rot: -14, bx: 62, by: 116 },
      { x: 72, y: 34, r: 20, type: 'full', c: 1, rot: 3, bx: 70, by: 118 },
      { x: 102, y: 56, r: 18, type: 'half', c: 2, rot: 13, bx: 79, by: 116 },
    ];

    defs.forEach((f, i) => {
      const p0 = { x: f.bx, y: f.by };
      const p3 = { x: f.x + (rng() - 0.5) * 3, y: f.y + f.r * 0.54 };
      const p1 = { x: p0.x + (p3.x - p0.x) * 0.3, y: p0.y - (p0.y - p3.y) * 0.45 };
      const p2 = { x: p3.x - (p3.x - p0.x) * 0.25, y: p3.y + (p0.y - p3.y) * 0.3 };

      stems.appendChild(svgEl('path', {
        d: `M ${p0.x} ${p0.y} C ${p1.x.toFixed(1)} ${p1.y.toFixed(1)} ${p2.x.toFixed(1)} ${p2.y.toFixed(1)} ${p3.x.toFixed(1)} ${p3.y.toFixed(1)}`,
        fill: 'none',
        stroke: '#8ea284',
        'stroke-width': 2,
        'stroke-linecap': 'round',
        'stroke-opacity': 0.9,
      }));

      const pt = cubicPoint(p0, p1, p2, p3, 0.42 + i * 0.06);
      const side = i === 0 ? -1 : 1;
      addLeaf(stems, pt.x, pt.y, pt.ang + side * 44, 0.45, LEAF_FILLS[i % LEAF_FILLS.length], rng);

      stems.appendChild(createFlower(f, rng, 0));
    });

    svg.appendChild(stems);

    // 小丝带
    const rib = svgEl('g', {});
    rib.appendChild(svgEl('path', {
      d: 'M 57 111 C 65 116 75 116 84 110 L 85 116 C 76 122 64 122 55 117 Z',
      fill: '#dc97a7',
      stroke: INK,
      'stroke-opacity': 0.35,
      'stroke-width': 1,
    }));
    rib.appendChild(svgEl('path', {
      d: 'M 70 120 C 62 126 56 128 50 127 C 55 122 61 119 69 117 Z',
      fill: '#e5a8b7',
      stroke: INK,
      'stroke-opacity': 0.3,
      'stroke-width': 0.9,
    }));
    rib.appendChild(svgEl('path', {
      d: 'M 72 120 C 79 126 86 128 94 126 C 88 121 81 118 73 117 Z',
      fill: '#e5a8b7',
      stroke: INK,
      'stroke-opacity': 0.3,
      'stroke-width': 0.9,
    }));
    rib.appendChild(svgEl('circle', {
      cx: 71,
      cy: 119,
      r: 3.2,
      fill: '#c97f93',
      stroke: INK,
      'stroke-opacity': 0.35,
      'stroke-width': 1,
    }));
    svg.appendChild(rib);
  }

  /* ---------- 轻飘花瓣 ---------- */

  const PETAL_COLORS = ['#f3c1cc', '#e9a7b6', '#d8c8e8', '#f8e6d6', '#f6cfc0'];
  const PETAL_SHAPES = [
    'M20 45 C 8 38 2 24 8 12 C 12 4 20 1 25 7 C 34 15 36 31 26 40 C 24 42 22 44 20 45 Z',
    'M20 44 C 9 36 5 22 11 11 C 16 3 26 3 30 11 C 36 22 31 37 20 44 Z',
  ];

  function petalSvgString(color, shapeIndex) {
    return `<svg viewBox="0 0 40 48" aria-hidden="true">` +
      `<path d="${PETAL_SHAPES[shapeIndex % PETAL_SHAPES.length]}" fill="${color}" stroke="#9a6d78" stroke-opacity=".26" stroke-width="1.2" stroke-linejoin="round"/>` +
      `<path d="M20 41 C 16 31 15 20 19 10" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="1.2" stroke-linecap="round"/>` +
      `</svg>`;
  }

  function initPetals() {
    const wrap = $('#petals');
    if (!wrap) return;
    const rand = mulberry32(220117);
    const count = 9;
    let html = '';
    for (let i = 0; i < count; i++) {
      const size = 11 + rand() * 10;
      const x = 4 + (i / count) * 90 + (rand() - 0.5) * 6;
      const drift = (rand() - 0.35) * 16;
      const dur = 24 + rand() * 16;
      const delay = -((i / count) * dur + rand() * 8);
      const sway = 10 + rand() * 20;
      const r1 = (rand() - 0.5) * 70;
      const r2 = r1 + (rand() > 0.5 ? 1 : -1) * (40 + rand() * 80);
      const color = PETAL_COLORS[Math.floor(rand() * PETAL_COLORS.length)];
      const o = 0.3 + rand() * 0.34;
      const far = i % 4 === 1 ? ' petal--far' : '';
      html += `<span class="petal${far}" style="` +
        `--x:${x.toFixed(2)}vw;` +
        `--size:${size.toFixed(1)}px;` +
        `--drift:${drift.toFixed(1)}vw;` +
        `--dur:${dur.toFixed(1)}s;` +
        `--delay:${delay.toFixed(1)}s;` +
        `--sway:${sway.toFixed(1)}px;` +
        `--r1:${r1.toFixed(0)}deg;` +
        `--r2:${r2.toFixed(0)}deg;` +
        `--o:${o.toFixed(2)};` +
        `--swaydur:${(4 + rand() * 4).toFixed(1)}s;` +
        `--swaydelay:-${(rand() * 4).toFixed(1)}s` +
        `">${petalSvgString(color, i)}</span>`;
    }
    wrap.innerHTML = html;
  }

  let lastBurst = 0;

  function burstPetals(originX, originY) {
    if (reduceMotion) return;
    const now = performance.now();
    if (now - lastBurst < 600) return;
    lastBurst = now;
    const rand = Math.random;

    for (let i = 0; i < 7; i++) {
      const el = document.createElement('span');
      el.className = 'burst-petal';
      const size = 11 + rand() * 8;
      el.style.left = `${originX - size / 2}px`;
      el.style.top = `${originY - size / 2}px`;
      el.style.width = `${size}px`;
      el.style.height = `${size * 1.2}px`;
      el.innerHTML = petalSvgString(PETAL_COLORS[Math.floor(rand() * PETAL_COLORS.length)], i);
      document.body.appendChild(el);

      const angle = ((-150 + rand() * 120) * Math.PI) / 180;
      const dist = 70 + rand() * 110;
      const dx = Math.cos(angle) * dist + (rand() - 0.5) * 40;
      const dy = Math.sin(angle) * dist + 30 + rand() * 50;
      const rot = (rand() - 0.5) * 260;
      const dur = 1500 + rand() * 900;

      const anim = el.animate(
        [
          { transform: 'translate3d(0,0,0) rotate(0deg) scale(.72)', opacity: 0 },
          { opacity: 0.9, offset: 0.16 },
          { transform: `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0) rotate(${rot.toFixed(0)}deg) scale(1)`, opacity: 0 },
        ],
        { duration: dur, easing: 'cubic-bezier(.16,.7,.32,1)', fill: 'forwards' }
      );
      anim.onfinish = () => el.remove();
      window.setTimeout(() => el.remove(), dur + 400);
    }
  }

  /* ---------- 音乐盒（Web Audio 合成，无需音频文件） ---------- */

  class MusicBox {
    constructor() {
      this.ctx = null;
      this.master = null;
      this.bus = null;
      this.timer = null;
      this.playing = false;
      this.wanted = false;
      this.bar = 0;
      this.nextBarTime = 0;
      this.bpm = 72;
      this.beat = 60 / this.bpm;
      this.beatsPerBar = 3;

      // F 大调，3/4 拍，温柔的音乐盒
      this.chords = [
        { pad: [53, 57, 60, 64], arp: [53, 60, 65, 69] },     // Fmaj7
        { pad: [52, 55, 60, 64], arp: [52, 55, 60, 67] },     // C/E
        { pad: [50, 57, 60, 65], arp: [50, 57, 62, 65] },     // Dm7
        { pad: [46, 53, 58, 62, 65], arp: [46, 53, 58, 62] }, // Bbadd9
        { pad: [53, 57, 60, 64], arp: [53, 60, 65, 69] },     // Fmaj7
        { pad: [52, 55, 60, 64], arp: [52, 55, 60, 67] },     // C/E
        { pad: [46, 53, 58, 62, 65], arp: [46, 53, 58, 65] }, // Bbadd9
        { pad: [48, 55, 60, 64], arp: [48, 55, 60, 64] },     // C
      ];

      this.melody = [
        [[0, 77, 1.4], [1.5, 81, 0.5], [2, 84, 1]],
        [[0, 79, 1.4], [1.5, 76, 0.5], [2, 79, 1]],
        [[0, 81, 1.4], [1.5, 77, 0.5], [2, 74, 1]],
        [[0, 77, 1], [1, 82, 1], [2, 81, 1]],
        [[0, 84, 1.4], [1.5, 81, 0.5], [2, 77, 1]],
        [[0, 79, 1], [1, 84, 1], [2, 79, 1]],
        [[0, 86, 1.4], [1.5, 84, 0.5], [2, 82, 1]],
        [[0, 81, 1], [1, 79, 1], [2, 76, 1]],
      ];
    }

    ensure() {
      if (this.ctx) return true;
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      try {
        const ctx = new AC();
        const master = ctx.createGain();
        master.gain.value = 0.0001;

        const lowpass = ctx.createBiquadFilter();
        lowpass.type = 'lowpass';
        lowpass.frequency.value = 3600;
        lowpass.Q.value = 0.4;

        const delay = ctx.createDelay(1.5);
        delay.delayTime.value = 0.44;
        const feedback = ctx.createGain();
        feedback.gain.value = 0.24;
        const wet = ctx.createGain();
        wet.gain.value = 0.2;

        lowpass.connect(master);
        lowpass.connect(delay);
        delay.connect(wet);
        wet.connect(master);
        delay.connect(feedback);
        feedback.connect(delay);
        master.connect(ctx.destination);

        this.ctx = ctx;
        this.master = master;
        this.bus = lowpass;
        return true;
      } catch (e) {
        return false;
      }
    }

    freq(m) {
      return 440 * Math.pow(2, (m - 69) / 12);
    }

    tone(midi, t, dur, vol, opts = {}) {
      const ctx = this.ctx;
      if (!ctx) return;
      const f = this.freq(midi);
      const attack = opts.attack ?? 0.012;
      const release = opts.release ?? Math.max(1.1, dur * 1.7);

      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(Math.max(0.0002, vol), t + attack);
      g.gain.exponentialRampToValueAtTime(0.0001, t + release);

      const o1 = ctx.createOscillator();
      o1.type = opts.type || 'sine';
      o1.frequency.setValueAtTime(f, t);
      o1.connect(g);

      let o2 = null;
      if (opts.shine) {
        o2 = ctx.createOscillator();
        o2.type = 'triangle';
        o2.frequency.setValueAtTime(f * 2.003, t);
        const g2 = ctx.createGain();
        g2.gain.setValueAtTime(opts.shine, t);
        g2.gain.exponentialRampToValueAtTime(0.0001, t + release);
        o2.connect(g2);
        g2.connect(g);
        o2.start(t);
        o2.stop(t + release + 0.06);
      }

      g.connect(this.bus);
      o1.start(t);
      o1.stop(t + release + 0.06);
    }

    bell(midi, t, durBeats, vol = 0.11) {
      this.tone(midi, t, durBeats * this.beat, vol, {
        attack: 0.01,
        release: Math.max(1.4, durBeats * this.beat * 1.9),
        type: 'sine',
        shine: 0.14,
      });
    }

    padChord(notes, t, dur) {
      notes.forEach((m, i) => {
        this.tone(m, t, dur, 0.026, { attack: 1.1, release: dur * 1.15, type: 'sine' });
        if (i === 0) {
          this.tone(m - 12, t, dur, 0.018, { attack: 1.0, release: dur * 1.15, type: 'triangle' });
        }
      });
    }

    pluck(midi, t, vol = 0.036) {
      this.tone(midi, t, 0.5, vol, { attack: 0.02, release: 1.2, type: 'triangle', shine: 0.05 });
    }

    playBar(i, t0) {
      const chord = this.chords[i];
      const barLen = this.beat * this.beatsPerBar;
      this.padChord(chord.pad, t0, barLen);
      chord.arp.forEach((m, k) => {
        this.pluck(m + 12, t0 + k * this.beat * 0.75, k === 0 ? 0.04 : 0.028);
      });
      this.melody[i].forEach(([beat, midi, dur]) => {
        this.bell(midi, t0 + beat * this.beat, dur, 0.11);
      });
    }

    schedule() {
      if (!this.playing || !this.ctx) return;
      if (this.ctx.state !== 'running') return;
      const now = this.ctx.currentTime;
      if (this.nextBarTime < now - 1) this.nextBarTime = now + 0.08;
      while (this.nextBarTime < now + 0.5) {
        this.playBar(this.bar, this.nextBarTime);
        this.nextBarTime += this.beat * this.beatsPerBar;
        this.bar = (this.bar + 1) % this.melody.length;
      }
    }

    async start() {
      if (!this.ensure()) return false;
      const ctx = this.ctx;
      try {
        await ctx.resume();
      } catch (e) {
        /* ignore */
      }
      this.playing = true;
      this.wanted = true;
      const now = ctx.currentTime;
      this.master.gain.cancelScheduledValues(now);
      this.master.gain.setValueAtTime(Math.max(0.0001, this.master.gain.value), now);
      this.master.gain.linearRampToValueAtTime(0.62, now + 1.2);
      this.bar = 0;
      this.nextBarTime = now + 0.12;
      window.clearInterval(this.timer);
      this.timer = window.setInterval(() => this.schedule(), 130);
      this.schedule();
      return true;
    }

    async stop() {
      this.playing = false;
      this.wanted = false;
      window.clearInterval(this.timer);
      this.timer = null;
      if (this.ctx) {
        try {
          const now = this.ctx.currentTime;
          this.master.gain.cancelScheduledValues(now);
          this.master.gain.setValueAtTime(Math.max(0.0001, this.master.gain.value), now);
          this.master.gain.linearRampToValueAtTime(0.0001, now + 0.25);
          await this.ctx.suspend();
        } catch (e) {
          /* ignore */
        }
      }
    }

    async pause() {
      this.playing = false;
      window.clearInterval(this.timer);
      this.timer = null;
      if (this.ctx) {
        try {
          await this.ctx.suspend();
        } catch (e) {
          /* ignore */
        }
      }
    }

    async resume() {
      if (!this.wanted || !this.ctx) return;
      try {
        await this.ctx.resume();
      } catch (e) {
        /* ignore */
      }
      this.playing = true;
      this.bar = 0;
      this.nextBarTime = this.ctx.currentTime + 0.1;
      window.clearInterval(this.timer);
      this.timer = window.setInterval(() => this.schedule(), 130);
      this.schedule();
    }

    chime() {
      if (!this.ctx || !this.playing || this.ctx.state !== 'running') return;
      const t = this.ctx.currentTime + 0.02;
      [84, 88, 91].forEach((m, i) => this.bell(m, t + i * 0.09, 0.7, 0.085));
    }
  }

  /* ---------- 交互 ---------- */

  const gate = $('#gate');
  const openBtn = $('#openBtn');
  const musicBtn = $('#musicBtn');
  const bouquetBtn = $('#bouquetBtn');
  const kittySec = $('#kittySec');
  const kittyBtn = $('#kittyBtn');
  const kittyVideo = $('#kittyVideo');
  const music = new MusicBox();
  let opened = false;
  let musicOn = false;

  function updateMusicUI() {
    if (!musicBtn) return;
    musicBtn.setAttribute('aria-pressed', String(musicOn));
    musicBtn.setAttribute('aria-label', musicOn ? '关闭音乐' : '开启音乐');
  }

  async function turnMusic(on) {
    if (on) {
      musicOn = await music.start();
    } else {
      await music.stop();
      musicOn = false;
    }
    updateMusicUI();
  }

  function openCard() {
    if (opened) return;
    opened = true;
    gate.classList.add('is-opening');
    turnMusic(true);

    window.setTimeout(() => {
      gate.classList.add('is-leaving');
      document.body.classList.add('is-open');
      gate.setAttribute('aria-hidden', 'true');
      window.setTimeout(() => {
        gate.hidden = true;
      }, 950);
    }, 460);
  }

  if (openBtn) {
    openBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      openCard();
    });
  }
  if (gate) {
    gate.addEventListener('click', openCard);
  }

  if (musicBtn) {
    musicBtn.addEventListener('click', () => {
      turnMusic(!musicOn);
    });
  }

  if (bouquetBtn) {
    bouquetBtn.addEventListener('click', () => {
      bouquetBtn.classList.remove('boop');
      void bouquetBtn.offsetWidth;
      bouquetBtn.classList.add('boop');
      window.setTimeout(() => bouquetBtn.classList.remove('boop'), 900);

      const rect = bouquetBtn.getBoundingClientRect();
      burstPetals(rect.left + rect.width * 0.5, rect.top + rect.height * 0.42);
      music.chime();
    });
  }

  /* ---------- 小猫送花视频 ---------- */

  function initKitty() {
    if (!kittySec || !kittyBtn || !kittyVideo) return;

    // 始终静音，把声音留给八音盒
    kittyVideo.muted = true;
    kittyVideo.defaultMuted = true;
    let started = false;

    const markNeedsPlay = () => kittyBtn.classList.add('needs-play');
    const clearState = () => kittyBtn.classList.remove('needs-play', 'is-ended');

    const playFromStart = async () => {
      clearState();
      try {
        kittyVideo.currentTime = 0;
      } catch (e) {
        /* ignore */
      }
      try {
        await kittyVideo.play();
      } catch (e) {
        markNeedsPlay();
      }
    };

    kittyVideo.addEventListener('playing', clearState);
    kittyVideo.addEventListener('ended', () => {
      kittyBtn.classList.remove('needs-play');
      kittyBtn.classList.add('is-ended');
    });
    kittyBtn.addEventListener('click', playFromStart);

    if (reduceMotion || !('IntersectionObserver' in window)) {
      markNeedsPlay();
      return;
    }

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            if (!started) {
              started = true;
              playFromStart();
            } else if (
              kittyVideo.paused &&
              !kittyVideo.ended &&
              !kittyBtn.classList.contains('needs-play')
            ) {
              kittyVideo.play().catch(markNeedsPlay);
            }
          } else if (!kittyVideo.paused && !kittyVideo.ended) {
            kittyVideo.pause();
          }
        });
      },
      { threshold: 0.55 }
    );
    io.observe(kittySec);
  }

  // 页面不可见时暂停音乐与视频
  document.addEventListener('visibilitychange', () => {
    if (!opened) return;
    if (document.hidden) {
      if (musicOn) music.pause();
      if (kittyVideo && !kittyVideo.paused && !kittyVideo.ended) {
        kittyVideo.dataset.pausedByTab = '1';
        kittyVideo.pause();
      }
      return;
    }

    if (musicOn) music.resume();
    if (
      kittyVideo &&
      kittyVideo.dataset.pausedByTab === '1' &&
      !kittyVideo.ended &&
      kittyBtn &&
      !kittyBtn.classList.contains('needs-play')
    ) {
      delete kittyVideo.dataset.pausedByTab;
      const rect = kittySec.getBoundingClientRect();
      if (rect.top < window.innerHeight && rect.bottom > 0) {
        kittyVideo.play().catch(() => kittyBtn.classList.add('needs-play'));
      }
    }
  });

  /* ---------- 滚动显现 ---------- */

  function setupObservers() {
    const targets = [...document.querySelectorAll('.reveal'), $('#bouquetSec'), $('#kittySec')].filter(Boolean);
    if (!('IntersectionObserver' in window)) {
      targets.forEach((el) => el.classList.add('in'));
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('in');
          io.unobserve(entry.target);
        });
      },
      { threshold: 0.18, rootMargin: '0px 0px -8% 0px' }
    );
    targets.forEach((el) => io.observe(el));
  }

  /* ---------- 启动 ---------- */

  if ('scrollRestoration' in history) {
    history.scrollRestoration = 'manual';
  }
  window.scrollTo(0, 0);

  initPetals();
  buildSprig($('#sprigSvg'));
  buildBouquet($('#bouquetSvg'));
  updateMusicUI();
  initKitty();
  setupObservers();
})();
