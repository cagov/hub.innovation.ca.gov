/**
 * Demographics chart: survey and discussion participant shares, plotted as
 * percentage points from the statewide target, one dimension at a time.
 *
 * Ported from engaged.ca.gov (src/js/ai-impact-report/demographics-chart.js),
 * where it appears on /ai-impact/report-details/. The data is a copy of that
 * site's /public/data/ai-report-demographics.json, bundled in rather than
 * fetched.
 *
 * Markup contract (see docs/pages/data/convening-california.md):
 *   [data-demographics-chart]          root; data-dimension picks the first view
 *   select[data-demographics-select]   options carry value = dimension id
 *   [data-demographics-svg]            container the SVG is drawn into
 *   [data-demographics-table]          container for the visually hidden data table
 *   [data-source-for="<id>"]           one per dimension; hidden unless selected
 * Optional data-* labels on the root override the English defaults below.
 */
import data from './demographics-chart-data.json';

const SVG_NS = 'http://www.w3.org/2000/svg';

const COLORS = {
  phase1: '#7ec3e8',
  phase2: '#e79450',
  axis: 'rgba(15, 21, 47, 0.85)',
  grid: 'rgba(15, 21, 47, 0.18)',
  text: '#0f152f',
  muted: 'rgba(15, 21, 47, 0.7)',
};

const W = 1040;
const H = 460;
// Bottom holds up to three lines of category label.
const PAD = { top: 36, right: 24, bottom: 80, left: 128 };

// Below this many CSS px the chart turns horizontal: one row per category,
// bars left (below target) and right (above) of a centre line, so labels
// keep their real size instead of scaling down with the drawing.
const NARROW_BELOW = 700;

function el(name, attrs, text) {
  const node = document.createElementNS(SVG_NS, name);
  for (const [k, v] of Object.entries(attrs || {})) node.setAttribute(k, String(v));
  if (text !== undefined) node.textContent = text;
  return node;
}

function fmtNum(v, digits) {
  return Number(v).toLocaleString('en-US', {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });
}

/** "+" above zero, a true minus sign below, nothing at zero. */
function signOf(v) {
  if (v > 0) return '+';
  if (v < 0) return '−';
  return '';
}

function fmtDiff(v) {
  return `${signOf(v)}${fmtNum(Math.abs(v), 1)}`;
}

/** Axis ticks: whole numbers unless the step is fractional (e.g. ±12.5). */
function fmtTick(v) {
  const a = Math.abs(v);
  return `${signOf(v)}${fmtNum(a, Number.isInteger(a) ? 0 : 1)}`;
}

/** Symmetric axis limit: a round number a little above the largest |value|. */
function axisMax(values) {
  const peak = Math.max(1, ...values.map(v => Math.abs(v)));
  let step = 10;
  if (peak <= 10) step = 4;
  else if (peak <= 20) step = 5;
  return Math.ceil((peak * 1.15) / step) * step;
}

/** Wrap into at most two lines that each fit maxWidth (measured with
 * `width`), splitting at the word boundary that leaves the two lines
 * closest in width. Falls back to greedy wrapping when even the best
 * two-line split is too wide. */
function balancedWrap(text, maxWidth, width) {
  if (width(text) <= maxWidth) return [text];
  const words = text.split(' ');
  let best = null;
  for (let k = 1; k < words.length; k += 1) {
    const a = words.slice(0, k).join(' ');
    const b = words.slice(k).join(' ');
    const wa = width(a);
    const wb = width(b);
    if (Math.max(wa, wb) <= maxWidth) {
      const diff = Math.abs(wa - wb);
      if (!best || diff < best.diff) best = { lines: [a, b], diff };
    }
  }
  if (best) return best.lines;
  const lines = [];
  let line = '';
  for (const word of words) {
    const next = line ? `${line} ${word}` : word;
    if (line && width(next) > maxWidth) {
      lines.push(line);
      line = word;
    } else line = next;
  }
  if (line) lines.push(line);
  return lines;
}

/** Text width in CSS px for a given font shorthand, via an offscreen canvas. */
let measureCtx;
function textWidth(text, font) {
  measureCtx = measureCtx || document.createElement('canvas').getContext('2d');
  if (!measureCtx) return text.length * 7;
  measureCtx.font = font;
  return measureCtx.measureText(text).width;
}

/** Greedy wrap into as many lines as needed, each at most maxChars. */
function wrapWords(text, maxChars) {
  const lines = [];
  let line = '';
  for (const word of text.split(' ')) {
    if (line && `${line} ${word}`.length > maxChars) {
      lines.push(line);
      line = word;
    } else line = line ? `${line} ${word}` : word;
  }
  if (line) lines.push(line);
  return lines;
}

/**
 * Replaces the native <select> with a styled listbox: white field with a
 * chevron that flips when open, options in the markup's order with the
 * current one in bold. The <select> stays in the DOM, hidden, so the label
 * keeps working. Keyboard: arrows move, Home/End jump, Enter/Space choose,
 * Escape closes.
 */
function buildDropdown(select, onChange) {
  const wrap = select.parentElement;
  const label = document.querySelector(`label[for="${select.id}"]`);
  const options = [...select.options].map(o => ({ id: o.value, text: o.textContent.trim() }));
  let current = select.value;
  let open = false;

  const root = document.createElement('div');
  root.className = 'demo-dropdown';
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'demo-dropdown-button';
  button.id = `${select.id}-button`;
  button.setAttribute('aria-haspopup', 'listbox');
  button.setAttribute('aria-expanded', 'false');
  if (label) {
    label.id = label.id || `${select.id}-label`;
    button.setAttribute('aria-labelledby', `${label.id} ${button.id}`);
  }
  const text = document.createElement('span');
  text.className = 'demo-dropdown-text';
  const chevron = document.createElement('span');
  chevron.className = 'demo-dropdown-chevron';
  chevron.setAttribute('aria-hidden', 'true');
  button.append(text, chevron);

  const list = document.createElement('ul');
  list.className = 'demo-dropdown-list';
  list.id = `${select.id}-listbox`;
  list.setAttribute('role', 'listbox');
  list.tabIndex = -1;
  list.hidden = true;
  if (label) list.setAttribute('aria-labelledby', label.id);
  button.setAttribute('aria-controls', list.id);

  function sync() {
    const cur = options.find(o => o.id === current) || options[0];
    text.textContent = cur.text;
    for (const li of list.children) {
      const on = li.dataset.value === current;
      li.setAttribute('aria-selected', String(on));
      li.classList.toggle('is-selected', on);
    }
    list.setAttribute('aria-activedescendant', `${select.id}-option-${current}`);
  }
  function setOpen(next) {
    open = next;
    list.hidden = !open;
    button.setAttribute('aria-expanded', String(open));
    root.classList.toggle('is-open', open);
    if (open) list.focus();
  }
  function choose(id) {
    if (id !== current) {
      current = id;
      sync();
      onChange(id);
    }
    setOpen(false);
    button.focus();
  }
  function move(delta) {
    const i = options.findIndex(o => o.id === current);
    const j = Math.max(0, Math.min(options.length - 1, i + delta));
    current = options[j].id;
    sync();
    onChange(current);
  }

  for (const o of options) {
    const li = document.createElement('li');
    li.className = 'demo-dropdown-option';
    li.id = `${select.id}-option-${o.id}`;
    li.setAttribute('role', 'option');
    li.dataset.value = o.id;
    li.textContent = o.text;
    li.addEventListener('click', () => choose(o.id));
    list.appendChild(li);
  }

  root.append(button, list);
  select.hidden = true;
  wrap.appendChild(root);

  button.addEventListener('click', () => setOpen(!open));
  button.addEventListener('keydown', e => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      if (!open) setOpen(true);
      else move(e.key === 'ArrowDown' ? 1 : -1);
    }
  });
  list.addEventListener('keydown', e => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      move(1);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      move(-1);
    } else if (e.key === 'Home') {
      e.preventDefault();
      move(-options.length);
    } else if (e.key === 'End') {
      e.preventDefault();
      move(options.length);
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      choose(current);
    } else if (e.key === 'Escape' || e.key === 'Tab') {
      setOpen(false);
      if (e.key === 'Escape') button.focus();
    }
  });
  document.addEventListener('click', e => {
    if (open && !root.contains(e.target)) setOpen(false);
  });
  sync();
}

function initDemographicsChart(root) {
  const select = root.querySelector('select[data-demographics-select]');
  const svgHost = root.querySelector('[data-demographics-svg]');
  const tableHost = root.querySelector('[data-demographics-table]');
  const sources = [...root.querySelectorAll('[data-source-for]')];
  if (!select || !svgHost) return;

  const labels = {
    phase1: root.dataset.phase1Label || 'Survey',
    phase2: root.dataset.phase2Label || 'Discussions',
    onTarget: root.dataset.onTargetLabel || 'On target',
    axisAbove: root.dataset.axisAboveLabel || 'Percentage points above target',
    axisBelow: root.dataset.axisBelowLabel || 'Percentage points below target',
    tableCaption: root.dataset.tableCaption || 'Participants compared to target, by {dimension}',
    chartAria:
      root.dataset.chartAriaLabel ||
      '{dimension}: {phase1} and {phase2}, percentage points from target',
    barTitle:
      root.dataset.barTitle ||
      '{category}, {phase}: {value} points from target ({share}% vs {target}% target)',
    targetHeader: root.dataset.tableTargetHeader || 'Target %',
    pointsHeader: root.dataset.tablePointsHeader || '{phase} points from target',
  };
  const tpl = (template, vars) =>
    template.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? String(vars[k]) : m));
  const dimensionLabel = id => {
    const opt = [...select.options].find(o => o.value === id);
    return opt ? opt.textContent.trim() : id;
  };

  const byId = Object.fromEntries(data.dimensions.map(d => [d.id, d]));
  // One axis for every dimension the dropdown offers: switching dimensions
  // keeps the scale, so bar lengths compare across them.
  const sharedMax = axisMax(
    [...select.options]
      .map(o => byId[o.value])
      .filter(Boolean)
      .flatMap(d => d.categories.flatMap(c => [c.phase1Diff, c.phase2Diff])),
  );
  root.classList.add('js-enabled');

  const isNarrow = () => (svgHost.clientWidth || W) < NARROW_BELOW;
  let lastNarrow = null;
  let current = null;

  /** Phone layout: horizontal bars, real-size text, height grows with rows.
   * Category names sit in a column on the left, wrapped to a balanced two
   * lines where needed so the column stays narrow; the bars take the rest
   * of the width. */
  function drawSvgHorizontal(dim, id) {
    const cats = dim.categories;
    const values = cats.flatMap(c => [c.phase1Diff, c.phase2Diff]);
    const max = sharedMax;
    const width = Math.max(300, svgHost.clientWidth || 360);
    const { fontFamily } = getComputedStyle(svgHost);
    const font = 13;
    const lineH = 16;
    const pad = { top: 62, right: 8, bottom: 30, left: 0 };
    const barH = 12;
    const barGap = 3;
    const rowGap = 14;
    // Label column: as wide as the longest label needs once wrapped, up to
    // about a third of the width.
    const labelCap = Math.round(Math.min(150, Math.max(104, width * 0.36)));
    const labelInset = 4; // keep the longest line off the SVG's left edge
    const labelGap = 10;
    const labelFont = `600 ${font}px ${fontFamily}`;
    const measure = t => textWidth(t, labelFont);
    const rows = cats.map(c => balancedWrap(c.name, labelCap - labelInset, measure));
    const widest = Math.max(...rows.flatMap(lines => lines.map(ln => measure(ln))));
    const labelW = Math.min(labelCap, Math.ceil(widest) + labelInset);
    const barsH = barH * 2 + barGap;
    const rowHeights = rows.map(lines => Math.max(barsH, lines.length * lineH) + rowGap);
    // Reserve the widest value label on both sides of the plot so every
    // value sits outside its bar end.
    const valueFontM = 11;
    const valueFont = `700 ${valueFontM}px ${fontFamily}`;
    const valueReserve = Math.max(...values.map(v => textWidth(fmtDiff(v), valueFont))) + 6;
    const plotL = pad.left + labelW + labelGap + valueReserve;
    const plotW = width - plotL - pad.right - valueReserve;
    const zeroX = plotL + plotW / 2;
    const xFor = v => zeroX + (v / max) * (plotW / 2);

    // Axis captions: each may use half of the bar area. 12px when both fit
    // in two lines, else 10px; a third line pushes the plot down.
    const captionAreaL = plotL - valueReserve;
    const captionHalf = (width - pad.right - captionAreaL) / 2 - 2;
    const captionLines = (text, size) =>
      balancedWrap(text || '', captionHalf, t => textWidth(t, `700 ${size}px ${fontFamily}`));
    const captionDepth = size =>
      Math.max(
        captionLines(labels.axisBelow, size).length,
        captionLines(labels.axisAbove, size).length,
      );
    const captionFont = captionDepth(12) <= 2 ? 12 : 10;
    if (captionDepth(captionFont) > 2) pad.top += captionFont + 2;

    const height = pad.top + rowHeights.reduce((a, b) => a + b, 0) + pad.bottom;

    const svg = el('svg', {
      viewBox: `0 0 ${width} ${height}`,
      width,
      height,
      role: 'img',
      'aria-label': tpl(labels.chartAria, {
        dimension: dimensionLabel(id),
        phase1: labels.phase1,
        phase2: labels.phase2,
      }),
      class: 'demographics-svg demographics-svg-horizontal',
    });

    // Legend, centred over the bars.
    const legend = el('g', { transform: `translate(${zeroX - 84}, 12)` });
    legend.appendChild(el('rect', { x: 0, y: -8, width: 11, height: 11, rx: 2, fill: COLORS.phase1 }));
    legend.appendChild(el('text', { x: 16, y: 1, fill: COLORS.muted, 'font-size': 12 }, labels.phase1));
    legend.appendChild(el('rect', { x: 78, y: -8, width: 11, height: 11, rx: 2, fill: COLORS.phase2 }));
    legend.appendChild(el('text', { x: 94, y: 1, fill: COLORS.muted, 'font-size': 12 }, labels.phase2));
    svg.appendChild(legend);

    // Axis captions: below target at the left end of the bars, above at the right.
    const caption = (text, x, anchor) => {
      if (!text) return;
      const t = el('text', {
        x,
        y: 36,
        'text-anchor': anchor,
        fill: COLORS.text,
        'font-size': captionFont,
        'font-weight': 700,
      });
      captionLines(text, captionFont).forEach((ln, i) => {
        t.appendChild(el('tspan', { x, dy: i === 0 ? 0 : captionFont + 2 }, ln));
      });
      svg.appendChild(t);
    };
    caption(labels.axisBelow, captionAreaL, 'start');
    caption(labels.axisAbove, width - pad.right, 'end');

    // Gridlines and the zero line, with tick values along the bottom.
    for (const tv of [-max, -max / 2, 0, max / 2, max]) {
      const x = xFor(tv);
      svg.appendChild(
        el('line', {
          x1: x,
          x2: x,
          y1: pad.top - 4,
          y2: height - pad.bottom + 4,
          stroke: tv === 0 ? COLORS.axis : COLORS.grid,
          'stroke-width': tv === 0 ? 1.5 : 1,
          'stroke-dasharray': tv === 0 ? '' : '3 4',
        }),
      );
      // Only the ends and the zero are labelled; the half ticks keep their
      // gridline but their numbers would crowd "On target" on a phone.
      if (tv === 0 || Math.abs(tv) === max) {
        let anchor = 'middle';
        if (tv === -max) anchor = 'start';
        else if (tv === max) anchor = 'end';
        svg.appendChild(
          el(
            'text',
            {
              x,
              y: height - pad.bottom + 18,
              'text-anchor': anchor,
              fill: tv === 0 ? COLORS.text : COLORS.muted,
              'font-size': tv === 0 ? captionFont : 11,
              'font-weight': tv === 0 ? 700 : 400,
            },
            tv === 0 ? labels.onTarget : fmtTick(tv),
          ),
        );
      }
    }

    let rowTop = pad.top;
    cats.forEach((c, i) => {
      const lines = rows[i];
      const rowH = rowHeights[i] - rowGap;
      // Name in the left column, right-aligned against the bars and
      // vertically centred on the row.
      const textTop = rowTop + (rowH - lines.length * lineH) / 2;
      const text = el('text', {
        x: plotL - labelGap,
        y: textTop + font - 1,
        'text-anchor': 'end',
        fill: COLORS.text,
        'font-size': font,
        'font-weight': 600,
      });
      lines.forEach((ln, li) => {
        text.appendChild(el('tspan', { x: plotL - labelGap, dy: li === 0 ? 0 : lineH }, ln));
      });
      svg.appendChild(text);

      const barsTop = rowTop + (rowH - barsH) / 2;
      const series = [
        { key: 'phase1', v: c.phase1Diff, y: barsTop, color: COLORS.phase1, label: labels.phase1 },
        {
          key: 'phase2',
          v: c.phase2Diff,
          y: barsTop + barH + barGap,
          color: COLORS.phase2,
          label: labels.phase2,
        },
      ];
      for (const s of series) {
        const x0 = xFor(0);
        const x1 = xFor(s.v);
        const bar = el('rect', {
          x: Math.min(x0, x1),
          y: s.y,
          width: Math.max(1.5, Math.abs(x1 - x0)),
          height: barH,
          rx: 2,
          fill: s.color,
          class: `demographics-bar demographics-bar-${s.key}`,
        });
        bar.appendChild(
          el(
            'title',
            {},
            tpl(labels.barTitle, {
              category: c.name,
              phase: s.label,
              value: fmtDiff(s.v),
              share: fmtNum(c[s.key], 1),
              target: fmtNum(c.target, 1),
            }),
          ),
        );
        svg.appendChild(bar);
        // Value label just past the bar end.
        svg.appendChild(
          el(
            'text',
            {
              x: x1 + (s.v >= 0 ? 4 : -4),
              y: s.y + barH - 2,
              'text-anchor': s.v >= 0 ? 'start' : 'end',
              fill: COLORS.text,
              'font-size': valueFontM,
              'font-weight': 700,
            },
            fmtDiff(s.v),
          ),
        );
      }
      rowTop += rowHeights[i];
    });

    svgHost.replaceChildren(svg);
  }

  function drawSvg(dim, id) {
    const cats = dim.categories;
    const max = sharedMax;
    const plotW = W - PAD.left - PAD.right;
    const plotH = H - PAD.top - PAD.bottom;
    const zeroY = PAD.top + plotH / 2;
    const yFor = v => zeroY - (v / max) * (plotH / 2);
    const groupW = plotW / cats.length;
    // Wide enough that two value labels usually sit side by side.
    const barW = Math.min(34, groupW * 0.3);
    const gap = Math.min(6, barW * 0.25);
    const dense = cats.length > 10;
    const valueFont = dense ? 13 : 14;

    const svg = el('svg', {
      viewBox: `0 0 ${W} ${H}`,
      role: 'img',
      'aria-label': tpl(labels.chartAria, {
        dimension: dimensionLabel(id),
        phase1: labels.phase1,
        phase2: labels.phase2,
      }),
      class: 'demographics-svg',
    });

    // Gridlines and y labels at 0, ±half, ±max.
    for (const tv of [-max, -max / 2, 0, max / 2, max]) {
      const y = yFor(tv);
      svg.appendChild(
        el('line', {
          x1: PAD.left,
          x2: W - PAD.right,
          y1: y,
          y2: y,
          stroke: tv === 0 ? COLORS.axis : COLORS.grid,
          'stroke-width': tv === 0 ? 1.5 : 1,
          'stroke-dasharray': tv === 0 ? '' : '3 4',
        }),
      );
      svg.appendChild(
        el(
          'text',
          {
            x: PAD.left - 10,
            y: y + 4,
            'text-anchor': 'end',
            fill: tv === 0 ? COLORS.text : COLORS.muted,
            'font-size': 14,
            'font-weight': tv === 0 ? 700 : 400,
          },
          tv === 0 ? labels.onTarget : fmtTick(tv),
        ),
      );
    }

    // Axis titles beside the top and bottom ticks: what the numbers are.
    const axisTitle = (text, y) => {
      if (!text) return;
      const lines = wrapWords(text, 12); // "Percentage / points above / target"
      const x = PAD.left - 42;
      const t = el('text', {
        x,
        y: y - ((lines.length - 1) * 16) / 2 + 4,
        'text-anchor': 'end',
        fill: COLORS.text,
        'font-size': 14,
        'font-weight': 700,
      });
      lines.forEach((ln, i) => {
        t.appendChild(el('tspan', { x, dy: i === 0 ? 0 : 16 }, ln));
      });
      svg.appendChild(t);
    };
    axisTitle(labels.axisAbove, yFor(max));
    axisTitle(labels.axisBelow, yFor(-max));

    // Legend, centered above the plot.
    const legend = el('g', { transform: `translate(${W / 2 - 80}, ${PAD.top - 20})` });
    legend.appendChild(el('rect', { x: 0, y: -8, width: 12, height: 12, rx: 2, fill: COLORS.phase1 }));
    legend.appendChild(el('text', { x: 18, y: 2, fill: COLORS.muted, 'font-size': 14 }, labels.phase1));
    legend.appendChild(el('rect', { x: 90, y: -8, width: 12, height: 12, rx: 2, fill: COLORS.phase2 }));
    legend.appendChild(el('text', { x: 108, y: 2, fill: COLORS.muted, 'font-size': 14 }, labels.phase2));
    svg.appendChild(legend);

    cats.forEach((c, i) => {
      const cx = PAD.left + groupW * (i + 0.5);
      // Hover target for the whole column: a transparent strip the full plot
      // height, drawn first so the bars (and their tooltips) stay on top.
      svg.appendChild(
        el('rect', {
          x: PAD.left + groupW * i,
          y: PAD.top,
          width: groupW,
          height: plotH,
          fill: 'transparent',
          class: 'demographics-hit',
          'data-cat': i,
        }),
      );
      const series = [
        { key: 'phase1', v: c.phase1Diff, x: cx - gap / 2 - barW, color: COLORS.phase1, label: labels.phase1 },
        { key: 'phase2', v: c.phase2Diff, x: cx + gap / 2, color: COLORS.phase2, label: labels.phase2 },
      ];
      for (const s of series) {
        const y0 = yFor(0);
        const y1 = yFor(s.v);
        const bar = el('rect', {
          x: s.x,
          y: Math.min(y0, y1),
          width: barW,
          height: Math.max(1.5, Math.abs(y1 - y0)),
          rx: 2,
          fill: s.color,
          class: `demographics-bar demographics-bar-${s.key}`,
          'data-cat': i,
        });
        bar.appendChild(
          el(
            'title',
            {},
            tpl(labels.barTitle, {
              category: c.name,
              phase: s.label,
              value: fmtDiff(s.v),
              share: fmtNum(c[s.key], 1),
              target: fmtNum(c.target, 1),
            }),
          ),
        );
        svg.appendChild(bar);
      }

      // Value labels sit right at the bar ends. When two bars end at nearly
      // the same height on the same side and the pair is narrower than the
      // two labels, the labels slide apart horizontally.
      const labelYFor = v => (v >= 0 ? yFor(v) - 6 : yFor(v) + 14);
      const [a, b] = series;
      const ys = [labelYFor(a.v), labelYFor(b.v)];
      const xs = series.map(s => s.x + barW / 2);
      const labelWidth = v => fmtDiff(v).length * valueFont * 0.62;
      const needed = (labelWidth(a.v) + labelWidth(b.v)) / 2 + 4;
      const collide =
        a.v >= 0 === b.v >= 0 && Math.abs(ys[0] - ys[1]) < valueFont * 1.35 && gap + barW < needed;
      if (collide) {
        const shift = (needed - (gap + barW)) / 2;
        xs[0] -= shift;
        xs[1] += shift;
      }
      series.forEach((s, si) => {
        svg.appendChild(
          el(
            'text',
            {
              x: xs[si],
              y: ys[si],
              'text-anchor': 'middle',
              fill: COLORS.text,
              'font-size': valueFont,
              'font-weight': 700,
            },
            fmtDiff(s.v),
          ),
        );
      });

      // Category label under the group, wrapped to up to three lines. The
      // data's short form ("Info tech") keeps the row of labels compact.
      const wrapped = wrapWords(c.short || c.name, Math.max(10, Math.floor(groupW / 7.8)));
      const lines = wrapped.length <= 3 ? wrapped : [...wrapped.slice(0, 2), wrapped.slice(2).join(' ')];
      const text = el('text', {
        x: cx,
        y: H - PAD.bottom + 34,
        'text-anchor': 'middle',
        fill: COLORS.muted,
        'font-size': dense ? 12 : 14,
        class: 'demographics-cat-label',
        'data-cat': i,
      });
      lines.forEach((line, li) => {
        text.appendChild(el('tspan', { x: cx, dy: li === 0 ? 0 : 17 }, line));
      });
      svg.appendChild(text);
    });

    // Hover links a category's bars and its label: pointing at either bolds
    // the label, keeps its bars at full strength and dims the others.
    const linked = [...svg.querySelectorAll('[data-cat]')];
    const setHot = cat => {
      for (const node of linked) {
        const mine = cat !== null && node.dataset.cat === cat;
        node.classList.toggle('is-hot', mine);
        node.classList.toggle('is-dim', cat !== null && !mine);
      }
    };
    for (const node of linked) {
      node.addEventListener('pointerenter', () => setHot(node.dataset.cat));
      node.addEventListener('pointerleave', () => setHot(null));
    }

    svgHost.replaceChildren(svg);
  }

  function drawTable(dim, id) {
    if (!tableHost) return;
    // The wrapper is the visually hidden box: a <table> ignores width and
    // overflow, so hiding the table itself let it widen the page on phones.
    tableHost.classList.add('demographics-visually-hidden');
    const table = document.createElement('table');
    const caption = document.createElement('caption');
    caption.textContent = tpl(labels.tableCaption, { dimension: dimensionLabel(id) });
    table.appendChild(caption);
    const thead = document.createElement('thead');
    const hr = document.createElement('tr');
    for (const h of [
      dimensionLabel(id),
      labels.targetHeader,
      `${labels.phase1} %`,
      `${labels.phase2} %`,
      tpl(labels.pointsHeader, { phase: labels.phase1 }),
      tpl(labels.pointsHeader, { phase: labels.phase2 }),
    ]) {
      const th = document.createElement('th');
      th.scope = 'col';
      th.textContent = h;
      hr.appendChild(th);
    }
    thead.appendChild(hr);
    table.appendChild(thead);
    const tbody = document.createElement('tbody');
    for (const c of dim.categories) {
      const tr = document.createElement('tr');
      const th = document.createElement('th');
      th.scope = 'row';
      th.textContent = c.name;
      tr.appendChild(th);
      for (const v of [
        fmtNum(c.target, 1),
        fmtNum(c.phase1, 1),
        fmtNum(c.phase2, 1),
        fmtDiff(c.phase1Diff),
        fmtDiff(c.phase2Diff),
      ]) {
        const td = document.createElement('td');
        td.textContent = v;
        tr.appendChild(td);
      }
      tbody.appendChild(tr);
    }
    table.appendChild(tbody);
    tableHost.replaceChildren(table);
  }

  function render(id) {
    const dim = byId[id];
    if (!dim) return;
    current = id;
    lastNarrow = isNarrow();
    if (lastNarrow) drawSvgHorizontal(dim, id);
    else drawSvg(dim, id);
    drawTable(dim, id);
    for (const s of sources) s.hidden = s.dataset.sourceFor !== id;
    root.dataset.dimension = id;
    root.dataset.layout = lastNarrow ? 'horizontal' : 'vertical';
  }
  window.addEventListener('resize', () => {
    if (current && isNarrow() !== lastNarrow) render(current);
  });

  select.disabled = false;
  select.addEventListener('change', () => render(select.value));
  // Start from the markup's dimension, not the select's current value:
  // browsers restore a select's last choice on reload.
  const initial = root.dataset.dimension in byId ? root.dataset.dimension : data.dimensions[0].id;
  select.value = initial;
  render(initial);
  buildDropdown(select, id => {
    select.value = id;
    render(id);
  });
}

function initAll() {
  document.querySelectorAll('[data-demographics-chart]').forEach(initDemographicsChart);
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initAll);
} else {
  initAll();
}
