/* ============================================================
   Garage Manager — lightweight SVG charts (no dependencies)
   ============================================================ */

(function () {
  "use strict";

  const NS = "http://www.w3.org/2000/svg";
  const GRID = "#262c36";
  const TEXT_DIM = "#9aa4b2";
  const TEXT_FAINT = "#626d7c";
  const BAR = "#e10600";

  function el(name, attrs, children) {
    const node = document.createElementNS(NS, name);
    for (const key in attrs) node.setAttribute(key, attrs[key]);
    (children || []).forEach((c) => node.appendChild(c));
    return node;
  }

  function fmt(value) {
    return Number(value).toLocaleString(undefined, { maximumFractionDigits: 0 });
  }

  /**
   * Vertical bar chart.
   * @param {Array<{label:string, value:number}>} items
   */
  function barChart(items) {
    const width = 640;
    const height = 260;
    const pad = { top: 18, right: 12, bottom: 34, left: 48 };
    const innerW = width - pad.left - pad.right;
    const innerH = height - pad.top - pad.bottom;

    const svg = el("svg", {
      viewBox: `0 0 ${width} ${height}`,
      class: "chart-svg",
      role: "img",
      "aria-label": "Bar chart",
    });

    if (!items.length || items.every((i) => i.value <= 0)) {
      return svg;
    }

    const max = Math.max(...items.map((i) => i.value));
    const niceMax = niceCeil(max);
    const yCount = 4;

    for (let i = 0; i <= yCount; i++) {
      const yVal = (niceMax / yCount) * i;
      const y = pad.top + innerH - (innerH * i) / yCount;
      svg.appendChild(
        el("line", { x1: pad.left, y1: y, x2: width - pad.right, y2: y, stroke: GRID, "stroke-width": 1 })
      );
      const label = el("text", {
        x: pad.left - 8,
        y: y + 4,
        "text-anchor": "end",
        "font-size": 10,
        fill: TEXT_FAINT,
      });
      label.textContent = fmt(yVal);
      svg.appendChild(label);
    }

    const slot = innerW / items.length;
    const barW = Math.min(38, slot * 0.55);

    items.forEach((item, idx) => {
      const x = pad.left + slot * idx + (slot - barW) / 2;
      const h = niceMax === 0 ? 0 : (item.value / niceMax) * innerH;
      const y = pad.top + innerH - h;

      const group = el("g", {});
      if (item.value > 0) {
        const rect = el("rect", {
          x,
          y,
          width: barW,
          height: Math.max(h, 2),
          rx: 4,
          fill: BAR,
          opacity: 0.9,
        });
        const title = el("title", {});
        title.textContent = `${item.label}: ${fmt(item.value)}`;
        rect.appendChild(title);
        group.appendChild(rect);
      }
      const xLabel = el("text", {
        x: x + barW / 2,
        y: height - pad.bottom + 16,
        "text-anchor": "middle",
        "font-size": 10,
        fill: TEXT_DIM,
      });
      xLabel.textContent = item.label;
      group.appendChild(xLabel);
      svg.appendChild(group);
    });

    return svg;
  }

  /**
   * Donut chart with legend rendered by caller.
   * @param {Array<{label:string, value:number, color:string}>} items
   */
  function donutChart(items) {
    const size = 220;
    const cx = size / 2;
    const cy = size / 2;
    const r = 78;
    const stroke = 26;
    const circumference = 2 * Math.PI * r;

    const svg = el("svg", {
      viewBox: `0 0 ${size} ${size}`,
      class: "chart-svg donut",
      role: "img",
      "aria-label": "Donut chart",
      style: "max-width:220px;margin:0 auto;",
    });

    const total = items.reduce((sum, i) => sum + i.value, 0);
    svg.appendChild(
      el("circle", { cx, cy, r, fill: "none", stroke: "#1c2129", "stroke-width": stroke })
    );

    if (total <= 0) return svg;

    let offset = 0;
    items.forEach((item) => {
      if (item.value <= 0) return;
      const frac = item.value / total;
      const dash = frac * circumference;
      const circle = el("circle", {
        cx,
        cy,
        r,
        fill: "none",
        stroke: item.color,
        "stroke-width": stroke,
        "stroke-dasharray": `${dash} ${circumference - dash}`,
        "stroke-dashoffset": -offset,
        transform: `rotate(-90 ${cx} ${cy})`,
      });
      const title = el("title", {});
      title.textContent = `${item.label}: ${fmt(item.value)}`;
      circle.appendChild(title);
      svg.appendChild(circle);
      offset += dash;
    });

    const centerValue = el("text", {
      x: cx,
      y: cy - 2,
      "text-anchor": "middle",
      "font-size": 20,
      "font-weight": 700,
      fill: "#eef1f5",
      "font-family": "Chakra Petch, Inter, sans-serif",
    });
    centerValue.textContent = fmt(total);
    svg.appendChild(centerValue);

    const centerLabel = el("text", {
      x: cx,
      y: cy + 16,
      "text-anchor": "middle",
      "font-size": 9,
      fill: TEXT_FAINT,
      style: "text-transform:uppercase;letter-spacing:0.12em;",
    });
    centerLabel.textContent = "Total";
    svg.appendChild(centerLabel);

    return svg;
  }

  function niceCeil(value) {
    if (value <= 0) return 1;
    const mag = Math.pow(10, Math.floor(Math.log10(value)));
    const norm = value / mag;
    let nice;
    if (norm <= 1) nice = 1;
    else if (norm <= 2) nice = 2;
    else if (norm <= 2.5) nice = 2.5;
    else if (norm <= 5) nice = 5;
    else nice = 10;
    return nice * mag;
  }

  /**
   * Area/line chart with gradient fill.
   * @param {Array<{label:string, value:number}>} items
   */
  function areaChart(items) {
    const width = 640;
    const height = 260;
    const pad = { top: 20, right: 14, bottom: 34, left: 52 };
    const innerW = width - pad.left - pad.right;
    const innerH = height - pad.top - pad.bottom;

    const svg = el("svg", {
      viewBox: `0 0 ${width} ${height}`,
      class: "chart-svg",
      role: "img",
      "aria-label": "Area chart",
    });

    const max = Math.max(...items.map((i) => i.value), 0);
    const niceMax = niceCeil(max);
    const yCount = 4;

    const defs = el("defs", {});
    const grad = el("linearGradient", { id: "areaGrad", x1: 0, y1: 0, x2: 0, y2: 1 });
    grad.appendChild(el("stop", { offset: "0%", "stop-color": BAR, "stop-opacity": 0.45 }));
    grad.appendChild(el("stop", { offset: "100%", "stop-color": BAR, "stop-opacity": 0.02 }));
    defs.appendChild(grad);
    svg.appendChild(defs);

    for (let i = 0; i <= yCount; i++) {
      const yVal = (niceMax / yCount) * i;
      const y = pad.top + innerH - (innerH * i) / yCount;
      svg.appendChild(
        el("line", { x1: pad.left, y1: y, x2: width - pad.right, y2: y, stroke: GRID, "stroke-width": 1 })
      );
      const label = el("text", {
        x: pad.left - 8, y: y + 4, "text-anchor": "end", "font-size": 10, fill: TEXT_FAINT,
      });
      label.textContent = fmt(yVal);
      svg.appendChild(label);
    }

    const n = items.length;
    const xFor = (idx) => pad.left + (n === 1 ? innerW / 2 : (innerW * idx) / (n - 1));
    const yFor = (val) => pad.top + innerH - (niceMax === 0 ? 0 : (val / niceMax) * innerH);

    const linePts = items.map((it, idx) => `${xFor(idx)},${yFor(it.value)}`).join(" ");
    const areaPts = `${pad.left},${pad.top + innerH} ${linePts} ${pad.left + innerW},${pad.top + innerH}`;

    svg.appendChild(el("polygon", { points: areaPts, fill: "url(#areaGrad)" }));

    const labels = new Set();
    items.forEach((it, idx) => {
      const keep = n <= 8 || idx === 0 || idx === n - 1 || idx % Math.ceil(n / 8) === 0;
      if (keep) labels.add(idx);
    });
    items.forEach((it, idx) => {
      if (labels.has(idx)) {
        const xLabel = el("text", {
          x: xFor(idx), y: height - pad.bottom + 16, "text-anchor": "middle", "font-size": 10, fill: TEXT_DIM,
        });
        xLabel.textContent = it.label;
        svg.appendChild(xLabel);
      }
    });

    svg.appendChild(
      el("polyline", {
        points: linePts,
        fill: "none",
        stroke: BAR,
        "stroke-width": 2.5,
        "stroke-linejoin": "round",
        "stroke-linecap": "round",
      })
    );

    items.forEach((it, idx) => {
      if (it.value <= 0 && idx !== 0 && idx !== n - 1) return;
      const dot = el("circle", { cx: xFor(idx), cy: yFor(it.value), r: 3.5, fill: "#0b0d10", stroke: BAR, "stroke-width": 2 });
      const title = el("title", {});
      title.textContent = `${it.label}: ${fmt(it.value)}`;
      dot.appendChild(title);
      svg.appendChild(dot);
    });

    return svg;
  }

  window.GarageCharts = { barChart, donutChart, areaChart };
})();
