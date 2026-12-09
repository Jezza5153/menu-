// Draws the menu pages from the menu data. Used by both the editor preview and the PDF page.
// Every position below (in pt) was measured from the original PDFs so the look stays the same.
(function () {
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const pos = (x, y, w, h) => `left:${x}pt;top:${y}pt;` + (w != null ? `width:${w}pt;` : '') + (h != null ? `height:${h}pt;` : '');
  const box = (x, y, w, h, cls, inner, style) => `<div class="abs ${cls || ''}" style="${pos(x, y, w, h)}${style || ''}">${inner || ''}</div>`;
  const t = (x, y, size, cls, text, o) => {
    o = o || {};
    return `<div class="t ${cls || ''}" ${o.p ? `data-p="${o.p}"` : ''} ${o.outline ? `data-t="${esc(text)}"` : ''} style="${pos(x, y)}font-size:${size}pt;${o.style || ''}">${o.html || esc(text)}</div>`;
  };
  // A "block" is everything that belongs to one box on the page: a heading with its list, or a note.
  // In the editor a block can be dragged to another spot; how far it was moved is kept in menu.layout.
  const shift = (m, id) => { const o = (m.layout || {})[id], x = o ? +o.x || 0 : 0, y = o ? +o.y || 0 : 0; return x || y ? ` data-moved="1" style="--bx:${x}pt;--by:${y}pt"` : ''; };
  const mover = (m) => (id, html) => `<div class="blk" data-blk="${id}"${shift(m, id)}>${html}</div>`;
  const colour = (c) => (/^#[0-9a-f]{3,8}$/i.test(c || '') ? c : '#888');

  function items(menu, id, sec, legend) {
    return sec.groups.map((g, gi) => {
      const rows = g.items.map((it, ii) => {
        if (it.hidden) return '';
        // the coloured dots (vegetarian, gluten-free, …) come from the legend, in the legend's order
        const dots = legend.filter((l) => (it.dots || []).includes(l.id)).map((l) => `<i class="dot" style="background:${colour(l.color)}"></i>`).join('');
        const tx = `<div class="nm">${esc(it.name)}${dots ? `<span class="dots">${dots}</span>` : ''}</div>` + (it.desc ? `<div class="ds">${esc(it.desc)}</div>` : '');
        return `<div class="it" data-p="${menu}.${id}.${gi}.${ii}"><div class="tx">${menu === 'drinks' ? `<div class="sq">${tx}</div>` : tx}</div><div class="pr">${esc(it.price)}</div></div>`;
      }).join('');
      if (menu === 'drinks') return `<div class="grp">${g.title ? `<div class="gt bern" data-p="${menu}.${id}.${gi}"><div class="sq">${esc(g.title)}</div></div>` : ''}${rows}</div>`;
      return rows;
    }).join('');
  }

  // one list block (a "card" with the burgundy background, or a plain column)
  function sec(menu, m, id, o) {
    const s = m.sections[id];
    const vars = `--pw:${o.pw}pt;` + (o.gap != null ? `--gap:${o.gap}pt;` : '') + (o.pt != null ? `--pt:${o.pt}pt;` : '') + (o.pl != null ? `--pl:${o.pl}pt;` : '') +
      (o.tr != null ? `--tr:${o.tr}pt;` : '') + (o.st != null ? `--st:${o.st}pt;` : '') + (o.sb != null ? `--sb:${o.sb}pt;` : '');
    return `<div class="sec ${o.cls || ''}" data-sec="${id}" ${o.rows ? `data-rows="${o.rows}" ` : ''}data-limit="${o.limit}" data-gap="${o.gap != null ? o.gap : (menu === 'drinks' ? 18 : 12)}" ` +
      `style="${pos(o.x, o.y, o.w)}min-height:${o.minH || 0}pt;${vars}">${o.before || ''}<div class="list">${items(menu, id, s, m.legend || [])}</div></div>`;
  }

  // ─────────────────────────── DINNER ───────────────────────────
  function dinerPages(m) {
    const T = m.texts, S = m.sections, M = 'diner', blk = mover(m);
    const frame = box(26, 26, 384, 560, 'frame');
    const label = (x, key, size, style) => t(x, 26, size || 10.9, 'bevan label', T[key], { p: `diner.texts.${key}`, style });
    const divider = (panel) => panel + frame + t(121, 253, 23.1, 'bevan', 'DE', { style: 'color:var(--wine)' }) +
      box(161, 253, 176, 64, 'wine') + t(169, 253, 23.1, 'bevan outline', 'TAFELAAR', { outline: 1 });

    // one line under the frame of every page with dishes, e.g. the allergy notice
    const anote = T.allergenNote && T.allergenNote.trim() ? `<div class="anote" data-p="diner.texts.allergenNote"><span class="bevan">${esc(T.allergenNote)}</span></div>` : '';
    // the legend box (page 3): one row per category; it grows upwards when categories are added
    const rows = (m.legend || []).filter((l) => l.label && l.label.trim());
    const legend = rows.length ? `<div class="legend" data-p="diner.legend" data-below="kazen" data-blk="legend"${shift(m, 'legend')}>` + rows.map((l) =>
      `<div class="row"><i class="dot" style="background:${colour(l.color)}"></i><div>${esc(l.label)}${l.note ? `<small>${esc(l.note)}</small>` : ''}</div></div>`).join('') + `</div>` : '';

    // Instagram: the logo and the name in a wine strip at the bottom of the "Wist je dat?" box. Nothing is shown when the name is empty.
    const igName = (T.instagram || '').trim();
    const insta = (x, y, w) => (igName ? `<div class="abs social" data-p="diner.texts.instagram" style="${pos(x, y, w)}">` +
      `<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5.2"/><circle cx="12" cy="12" r="4.3"/><circle class="pt" cx="17.3" cy="6.7" r="1.3"/></svg>` +
      `<b class="bevan">${esc(igName)}</b></div>` : '');

    const p1 = box(15, 17.25, 406.5, 578.25, '', `<img src="assets/diner-cover.png" style="width:100%;height:100%;display:block">`);

    const p2 = box(0, 0, 158, 612, 'panel') + frame + blk('label2', label(186, 'topLabel')) +
      blk('concept', t(124, 42, 23.1, 'bevan', 'HET', { style: 'color:var(--wine)' }) + box(185, 44, 135, 54, 'wine') + t(193, 44, 23.1, 'bevan outline', 'CONCEPT', { outline: 1 }) +
        box(58, 125, 320, 199, 'frame') +
        `<div class="para" data-p="diner.texts.concept" style="${pos(67, 152, 302.5)}">${esc(T.concept)}</div>`) +
      blk('arrangementen', box(89, 376, 234, 34, 'wine') + // the white line starts where the heading ends and runs to just past the box (it used to run through the word)
        t(96, 377, 18.6, 'bevan', S.arrangementen.title, { p: 'diner.arrangementen', style: 'color:#fff;width:253pt;display:flex;align-items:center', html: `${esc(S.arrangementen.title)}<i class="tail"></i>` }) +
        sec(M, m, 'arrangementen', { x: 89, y: 424, w: 256, pw: 46, minH: 152, pl: 7, gap: 20, cls: 'card', limit: 580 })) + anote;

    const p3 = box(0, 15, 437.1, 211, 'panel') + frame + blk('label3', label(203.4, 'dayLabel', 10.6, 'width:219pt;text-align:center')) +      // centred over CHARCUTERIE, clear of the Kazen box
      blk('kazen', box(26, 36, 154, 46, 'wine') + t(28, 36.5, 25.7, 'bevan', S.kazen.title, { p: 'diner.kazen', style: 'color:#fff' })) +
      blk('charcuterie', t(203, 37, 25, 'bevan', S.charcuterie.title, { p: 'diner.charcuterie', style: 'color:#110f0e' })) +
      blk('kazen', sec(M, m, 'kazen', { x: 26, y: 86, w: 189, pw: 35, minH: 280, gap: 21, cls: 'card', limit: 398, rows: 'kc' })) +
      blk('charcuterie', sec(M, m, 'charcuterie', { x: 215, y: 86, w: 191, pw: 34, pl: 5, tr: 7, gap: 21, limit: 398, rows: 'kc' })) +
      blk('borrel', sec(M, m, 'borrel', {
        x: 163, y: 404, w: 247, pw: 38, minH: 166, pt: 20, pl: 44, cls: 'card', limit: 580,
        before: `<div class="t bevan outline" data-p="diner.borrel" data-t="${esc(S.borrel.title)}" style="left:3pt;top:14pt;height:138pt;font-size:26.8pt;writing-mode:vertical-rl;transform:rotate(180deg);transform-origin:50% 50%;text-align:center;z-index:2">${esc(S.borrel.title)}</div>`
      })) +
      legend + anote;

    const p5 = box(279, 0, 158.1, 612, 'panel') + frame + blk('label5', label(178, 'topLabel')) +
      blk('koud', t(34, 29, 25.7, 'bevan', S.koud.title, { p: 'diner.koud', style: 'color:var(--wine)' })) +
      blk('warm', box(281, 34, 122, 38, 'wine') + t(304, 34, 20.5, 'bevan outline', S.warm.title, { p: 'diner.warm', outline: 1 })) +
      blk('koud', sec(M, m, 'koud', { x: 26, y: 75, w: 199, pw: 50, minH: 199, pt: 11, gap: 14, cls: 'card', limit: 300 })) +      // as wide as Klassiekers, so the two price columns are in one line
      blk('klassiekers', t(25.55, 307, 15.6, 'bevan', S.klassiekers.title, { p: 'diner.klassiekers', style: 'color:var(--wine)' }) +
        sec(M, m, 'klassiekers', { x: 26, y: 333, w: 199, pw: 50, minH: 240, cls: 'card', limit: 580 })) +
      blk('warm', sec(M, m, 'warm', { x: 228, y: 101, w: 181, pw: 36, pl: 0, gap: 28, cls: 'right', limit: 580 })) + anote;      // the prices end under the right edge of the WARM box

    const p7 = box(176, 0, 261.1, 612, 'panel') + frame + blk('label7', label(164, 'topLabel')) +
      blk('desserts', box(26, 69, 280, 40, 'wine') + t(29, 68, 28.2, 'bevan outline', S.desserts.title, { p: 'diner.desserts', outline: 1 }) +
        box(28, 112, 88, 2, '', '', 'background:#fff') +
        sec(M, m, 'desserts', { x: 26, y: 117, w: 221, pw: 52, minH: 242, cls: 'card', limit: 580 })) +
      blk('wist', box(248, 269, 162, 55, 'frame') + box(248, 323, 162, 226, 'frame') +      // its right line lies exactly on the frame line of the page
        `<div class="t bevan" data-p="diner.texts.wistTitle" style="${pos(248, 274, 162)}text-align:center;font-size:23.1pt;color:var(--wine);transform-origin:50% 0">${esc(T.wistTitle)}</div>` +
        `<div class="para" data-p="diner.texts.wist" style="${pos(256, 338, 146)}">${esc(T.wist)}</div>` +
        insta(248, 549, 162)) + anote;      // as wide as the box, standing on its bottom line

    return [
      { name: 'Cover', html: p1 },
      { name: 'Concept & arrangementen', html: p2 },
      { name: 'Kazen, charcuterie & borrel', html: p3 },
      { name: 'Divider', html: divider(box(0, 0, 302, 478, 'panel')) },
      { name: 'Koud, klassiekers & warm', html: p5 },
      { name: 'Divider', html: divider(box(0, 0, 437.1, 612, 'panel') + box(184, 152, 253, 460, '', '', 'background:var(--tan)')) },
      { name: 'Desserts', html: p7 },
      { name: 'Divider', html: divider(box(0, 0, 239, 612, 'panel')) }
    ];
  }

  // ─────────────────────────── DRINKS ───────────────────────────
  function drinksPages(m) {
    const T = m.texts, S = m.sections, M = 'drinks', blk = mover(m);
    const frame = box(18, 22, 560, 793, 'frame');
    const foot = `<div class="foot bern" data-p="drinks.texts.footer"><span class="fs">${esc(T.footer)}</span></div>`;
    // The glasses and the cup were cut out of the original together with a piece of the line or box they touch.
    // "clip" trims that piece off again, so it does not show as a thicker stretch next to the real line.
    const img = (src, x, y, w, h, clip) => `<img class="abs" draggable="false" src="assets/${src}" style="${pos(x, y, w, h)}object-fit:cover${clip ? `;clip-path:inset(${clip})` : ''}">`;
    const note = (key, x, y, w, h, style) => `<div class="note bern" data-p="drinks.texts.${key}" style="${pos(x, y, w)}min-height:${h}pt;${style}"><div class="sq">${esc(T[key])}</div></div>`;

    const p1 = frame + img('logo.png', 494.7, 31.5, 73.8, 57.7) + img('wineglass.png', 130, 204, 86, 93, '0 0 1pt 0') +
      t(91, 307, 61, 'bern', 'DE', { style: 'color:var(--wine);letter-spacing:2.2pt;--hx:.6' }) + box(164, 296, 343, 90, 'wine') +
      t(170, 307, 61, 'bern hollow', 'DRANKKAART', { style: '-webkit-text-stroke-width:1pt;letter-spacing:2.2pt;--hx:.6' }) +
      `<div class="blurb" data-p="drinks.texts.intro" style="${pos(70, 520, 455)}text-align:center;line-height:18.2pt;--sx:.867"><div class="sq">${esc(T.intro)}</div></div>` + foot;

    const p2 = box(343, 0, 253, 842, 'panel') + box(70, 568, 361, 274, 'panel') + frame +
      blk('koud', t(23, 30, 30, 'bern', S.koud.title, { p: 'drinks.koud', style: 'color:#040505;--hx:.588' })) +
      `<div class="rule" style="${pos(217, 39, 361)}"></div><div class="rule" style="${pos(217, 46, 361)}"></div>` +
      blk('koud', sec(M, m, 'koud', { x: 18, y: 71, w: 190, pw: 31, minH: 627, pl: 5, tr: 16, cls: 'card', limit: 775 })) +
      blk('warmHead', box(218, 96, 172, 64, '', '', 'background:var(--brown)') + img('coffeecup.png', 343, 36, 67, 61, '12.8pt 0 1pt 0') +
        t(251, 101, 48, 'bern', '', { html: '<span class="hollow">WARME</span> DRANKEN', style: 'color:var(--wine);--hx:.567' }) +
        `<div class="blurb bern" data-p="drinks.texts.warmBlurb" style="${pos(218, 167, 352)}"><div class="sq">${esc(T.warmBlurb)}</div></div>`) +
      blk('koffie', sec(M, m, 'koffie', { x: 217, y: 230, w: 161, pw: 31, minH: 388, st: -1, limit: 668 })) +
      blk('specialeKoffie', sec(M, m, 'specialeKoffie', { x: 395, y: 230, w: 171, pw: 35, minH: 388, st: -1, limit: 668 })) +
      blk('juiceNote', note('juiceNote', 252, 678, 154, 87, 'background:var(--brown);padding:4pt 4pt 4pt 5pt;')) +
      blk('syrupNote', note('syrupNote', 414, 678, 154, 87, 'background:var(--brown);padding:4pt 4pt 4pt 7pt;')) + foot;

    const p3 = box(179, 0, 417, 275, 'panel') + frame +
      blk('wijnLinks', sec(M, m, 'wijnLinks', { x: 28, y: 132, w: 280, pw: 35, minH: 620, st: 7, tr: 8, limit: 775 })) +
      blk('wijnRechts', sec(M, m, 'wijnRechts', { x: 328, y: 32, w: 251, pw: 39, minH: 294, st: -10, limit: 405 })) +
      blk('wijnHead', box(113, 93, 195, 48, 'wine') + img('wineglass2.png', 68, 14, 98, 80, '9.2pt 0 0 0') +
        t(113, 88.3, 48, 'bern', 'WIJNEN', { style: 'color:#fff;left:159pt;transform:scaleX(.901);transform-origin:0 0;--hx:.522' })) +
      blk('wineNote1', note('wineNote1', 312, 414, 259, 58, 'background:var(--wine);border-radius:24pt;padding:8pt 14pt;text-align:center;font-size:13.2pt;line-height:19pt;')) +
      blk('wineNote2', note('wineNote2', 312, 506, 259, 79, 'background:var(--wine);border-radius:24pt;padding:11pt 5pt 11pt 9pt;font-size:13.2pt;line-height:19pt;')) + foot;

    // pages 4 and 5 stood 2 pt further left in the original than the frame that all pages share here; they are set 2 pt to the right so their boxes end on the frame lines
    const p4 = blk('beerBlurb', box(18, 542, 314, 167, 'panel')) + frame +
      blk('bieren', t(20, 45, 48, 'bern', S.bieren.title, { p: 'drinks.bieren', style: 'color:#040505;--hx:.577' }) +
        sec(M, m, 'bieren', { x: 18, y: 96, w: 259, pw: 32, minH: 407, pl: 9, pt: 1, cls: 'card', limit: 535 })) +
      blk('beerBlurb', `<div class="blurb bern" data-p="drinks.texts.beerBlurb" style="${pos(25, 545, 297)}font-size:13.4pt;line-height:19.8pt"><div class="sq">${esc(T.beerBlurb)}</div></div>`) +
      blk('sterk', t(344, 87, 36, 'bern', S.sterk.title, { p: 'drinks.sterk', style: 'color:#040505;--hx:.577' }) +
        sec(M, m, 'sterk', { x: 344, y: 126, w: 234, pw: 31, minH: 584, pl: 11, pt: 4, cls: 'card', limit: 775 })) + foot;

    const p5 = box(211, 0, 385, 666, 'panel') + frame +
      blk('cocktailHead', box(18, 87, 323, 71, '', '', 'background:var(--dark)') + img('cocktailglass.png', 298, 30, 88, 58, '0 0 .7pt 0') +
        t(25, 98, 36.2, 'bern hollow', 'COCKTAILS&MOCKTAILS', { style: 'transform:scaleX(.973);transform-origin:0 0;--hx:.574' })) +
      blk('cocktails', sec(M, m, 'cocktails', { x: 23, y: 177, w: 271, pw: 40, st: 19, sb: -6, limit: 775 })) +
      blk('mocktails', sec(M, m, 'mocktails', { x: 310, y: 177, w: 268, pw: 40, st: 19, sb: -6, limit: 370 })) +
      blk('cocktailNote', note('cocktailNote', 331, 378, 203, 135, 'background:var(--dark);padding:4pt 6pt 6pt 7pt;font-size:13.8pt;line-height:20.1pt;')) + foot;

    return [
      { name: 'Cover', html: p1 },
      { name: 'Koude & warme dranken', html: p2 },
      { name: 'Wijnen', html: p3 },
      { name: 'Bieren & sterke dranken', html: p4 },
      { name: 'Cocktails & mocktails', html: p5 }
    ];
  }

  const MENUS = {
    diner: { label: 'Dinner menu', file: 'Diner menu', w: 437.04, h: 612, paper: 'A5', pages: dinerPages },
    drinks: { label: 'Drinks menu', file: 'Drankkaart', w: 595.28, h: 841.89, paper: 'A4', pages: drinksPages }
  };
  const PAPER = { A4: [210, 297], A5: [148, 210] };   // mm
  const MARGIN = 5;                                   // mm of white on every side

  // Put every page on a sheet of paper with an exact white margin on all four sides.
  // The design is scaled to the printable width; the height is then stretched the last
  // 1–3 % so top and bottom margins are exactly the same as the sides.
  function sheets(container, menuKey, paper) {
    const def = MENUS[menuKey], mm = 72 / 25.4, P = PAPER[paper] || PAPER[def.paper];
    const sx = (P[0] - 2 * MARGIN) * mm / def.w, sy = (P[1] - 2 * MARGIN) * mm / def.h;
    container.querySelectorAll('.page').forEach((page) => {
      const sheet = document.createElement('div'), hold = document.createElement('div');
      sheet.className = 'sheet';
      sheet.style.cssText = `width:${P[0]}mm;height:${P[1]}mm;`;
      hold.style.cssText = `position:absolute;left:${MARGIN}mm;top:${MARGIN}mm;width:${P[0] - 2 * MARGIN}mm;height:${P[1] - 2 * MARGIN}mm;overflow:hidden;`;
      page.parentNode.insertBefore(sheet, page);
      sheet.appendChild(hold); hold.appendChild(page);
      page.style.zoom = sx;
      page.style.transformOrigin = '0 0';
      const h = hold.getBoundingClientRect(), r = page.getBoundingClientRect();   // stretch the last bit so it fills the printable area exactly
      page.style.transform = r.width && r.height ? `scale(${h.width / r.width}, ${h.height / r.height})` : `scaleY(${sy / sx})`;
    });
    return { paper: P, sx, sy };
  }

  function render(menuKey, data, container, opts) {
    const def = MENUS[menuKey];
    const pages = def.pages(data[menuKey]);
    container.innerHTML = pages.map((p, i) =>
      `<div class="page ${menuKey} ${opts && opts.editing ? 'editing' : ''}" data-page="${i + 1}" data-name="${esc(p.name)}">${p.html}</div>`).join('');
    return pages;
  }

  // If a list has grown past the space it has, tighten its spacing step by step.
  // Whatever still doesn't fit is reported so the editor can warn about it.
  // Where every block sits on its page, in pt: the box around everything that belongs to it.
  function blockRects(page, menuKey) {
    const W = MENUS[menuKey].w, H = MENUS[menuKey].h, pr = page.getBoundingClientRect(), out = {};
    if (!pr.width || !pr.height) return out;
    page.querySelectorAll('[data-blk]').forEach((b) => {
      (b.classList.contains('blk') ? [...b.children] : [b]).forEach((el) => {
        const r = el.getBoundingClientRect(); if (!r.width || !r.height) return;
        const q = { l: (r.left - pr.left) / pr.width * W, r: (r.right - pr.left) / pr.width * W, t: (r.top - pr.top) / pr.height * H, b: (r.bottom - pr.top) / pr.height * H };
        const o = out[b.dataset.blk];
        out[b.dataset.blk] = o ? { l: Math.min(o.l, q.l), r: Math.max(o.r, q.r), t: Math.min(o.t, q.t), b: Math.max(o.b, q.b) } : q;
      });
    });
    return out;
  }
  const PAGE_LIMIT = { diner: 580, drinks: 775 };   // lowest point a list may reach on the page

  function fit(container, menuKey) {
    const H = MENUS[menuKey].h, W = MENUS[menuKey].w, problems = [];
    container.querySelectorAll('.page').forEach((page) => {
      const pr = page.getBoundingClientRect();
      if (!pr.height) return;
      const bottom = (el) => ((el.getBoundingClientRect().bottom - pr.top) / pr.height) * H;
      page.classList.remove('too-full');
      // Untouched page: every list has the room it had in the original design.
      // Page where boxes were moved: a list may grow down to the next box under it, or to the bottom of the frame.
      const moved = !!page.querySelector('[data-moved]'), rects = moved ? blockRects(page, menuKey) : null;
      const room = (s) => {
        const r = s.getBoundingClientRect(), l = (r.left - pr.left) / pr.width * W, rt = (r.right - pr.left) / pr.width * W, t = (r.top - pr.top) / pr.height * H;
        const own = s.closest('[data-blk]'), id = own && own.dataset.blk;
        let lim = PAGE_LIMIT[menuKey], by = '';
        for (const k in rects) { const b = rects[k]; if (k !== id && b.l < rt - 1 && b.r > l + 1 && b.t > t + 20 && b.t - 4 < lim) { lim = b.t - 4; by = k; } }
        return { lim, by };      // by = the box that is in the way, if it is not the bottom of the page
      };
      // Lists that stand side by side (Kazen | Charcuterie) keep their rows level: dish 1 next to dish 1, dish 2 next to dish 2, …
      const level = {};
      page.querySelectorAll('.sec[data-rows]').forEach((s) => (level[s.dataset.rows] = level[s.dataset.rows] || []).push(s));
      const sides = Object.values(level).filter((g) => g.length > 1);
      sides.forEach((g) => {
        const rows = g.map((s) => [...s.querySelectorAll('.it')]);
        rows.forEach((r) => r.forEach((it) => it.style.removeProperty('min-height')));
        const high = [];
        for (let i = 0; rows.filter((r) => r[i]).length > 1; i++) high.push(Math.max(...rows.map((r) => (r[i] ? r[i].getBoundingClientRect().height / pr.height * H : 0))));
        high.forEach((h, i) => rows.forEach((r) => r[i] && (r[i].style.minHeight = h.toFixed(2) + 'pt')));
      });
      page.querySelectorAll('.sec[data-limit]').forEach((s) => {
        const rm = moved ? room(s) : { lim: +s.dataset.limit, by: '' };
        const minGap = menuKey === 'drinks' ? 5 : 4;
        const squeeze = (limit) => {       // tighten the spacing until the list fits above "limit"; false if it cannot
          let gap = +s.dataset.gap, lh = 19.2;
          s.style.setProperty('--gap', gap + 'pt'); s.style.removeProperty('--lh');
          while (bottom(s) > limit && gap > minGap) { gap -= 1; s.style.setProperty('--gap', gap + 'pt'); }
          if (menuKey === 'drinks') while (bottom(s) > limit && lh > 16) { lh -= 0.4; s.style.setProperty('--lh', lh + 'pt'); }
          return bottom(s) <= limit + 0.5;
        };
        let ok = squeeze(rm.lim);
        if (!ok && rm.by) squeeze(PAGE_LIMIT[menuKey]);   // another box lies over the list: squashing the list would not help, so leave it as it was
        if (!ok) { page.classList.add('too-full'); const own = s.closest('[data-blk]'); problems.push({ page: +page.dataset.page, sec: s.dataset.sec, into: rm.by, low: !!(own && own.dataset.moved) && !rm.by }); }
      });
      // … and the same spacing, also when one of them had to be tightened
      sides.forEach((g) => { const gap = Math.min(...g.map((s) => parseFloat(s.style.getPropertyValue('--gap')))); if (gap >= 0) g.forEach((s) => s.style.setProperty('--gap', gap + 'pt')); });
      // the legend box grows upwards: it must stay clear of the list above it
      page.querySelectorAll('.legend[data-below]').forEach((lg) => {
        const above = page.querySelector(`.sec[data-sec="${lg.dataset.below}"]`);
        const top = ((lg.getBoundingClientRect().top - pr.top) / pr.height) * H;
        let floor = above ? bottom(above) + 3 : 0, by = '';
        if (moved && rects.legend) {      // moved page: the nearest box above it, whichever that is now
          const me = rects.legend; floor = 26;
          for (const k in rects) { const b = rects[k]; if (k !== 'legend' && b.l < me.r - 1 && b.r > me.l + 1 && b.b < me.b - 20 && b.b + 3 > floor) { floor = b.b + 3; by = k; } }
        }
        if (top < floor) { page.classList.add('too-full'); problems.push({ page: +page.dataset.page, sec: 'legend', kind: 'legend', into: by }); }
      });
      // the "Wist je dat?" text must stay clear of the Instagram name at the bottom of its box
      page.querySelectorAll('.social').forEach((n) => {
        const tx = page.querySelector('[data-p="diner.texts.wist"]'), top = ((n.getBoundingClientRect().top - pr.top) / pr.height) * H;
        if (tx && bottom(tx) > top - 3) problems.push({ page: +page.dataset.page, sec: 'texts.wist', kind: 'text' });
      });
      // a price that is wider than its column (12,50 where there was room for 8,75) is narrowed until it stays inside
      const air = pr.width / W * 0.75;
      page.querySelectorAll('.it .pr').forEach((p) => {
        p.style.transform = ''; p.style.transformOrigin = '';
        if (!p.textContent.trim()) return;
        const rg = document.createRange(); rg.selectNodeContents(p);
        const c = p.getBoundingClientRect(), k = rg.getBoundingClientRect();
        if (!c.width || !k.width) return;
        const right = getComputedStyle(p).textAlign === 'right';
        const room = right ? k.right - c.left - air : c.width - 2 * air;
        if (k.width <= room + 0.05) return;
        // squeeze it around the point that leaves it where it belongs: in the middle of the column, or (right-aligned prices) ending where it ended
        const s = Math.max(0.6, room / k.width), left = right ? k.right - k.width * s : c.left + (c.width - k.width * s) / 2, x0 = (left - k.left * s) / (1 - s);
        p.style.transformOrigin = ((x0 - c.left) / c.width * 100).toFixed(2) + '% 50%';
        p.style.transform = `scaleX(${s.toFixed(4)})`;
      });
      // the line under the frame has room for two lines of text
      page.querySelectorAll('.anote > span').forEach((n) => {
        if ((n.getBoundingClientRect().height / pr.height) * H > 22.5 && !problems.some((p) => p.kind === 'text')) problems.push({ page: +page.dataset.page, sec: 'texts.allergenNote', kind: 'text' });
      });
    });
    return problems;
  }

  window.MenuRender = { MENUS, PAPER, MARGIN, render, fit, sheets, blockRects, esc };
})();
