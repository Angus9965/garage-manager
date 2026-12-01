/* ============================================================
   Garage Manager — application (router, views, forms)
   ============================================================ */

(function () {
  "use strict";

  const { uid, emptyVehicle, load, save, demoData, CATEGORY_COLORS } = window.GarageStorage;
  const { barChart, donutChart } = window.GarageCharts;

  const CATEGORIES = [
    "Fuel",
    "Maintenance",
    "Modification",
    "Repair",
    "Insurance",
    "Registration",
    "Other",
  ];

  const app = document.getElementById("app");
  const modalRoot = document.getElementById("modal-root");
  const toastRoot = document.getElementById("toast-root");

  const state = {
    data: load(),
    query: "",
    filterMake: "all",
    sortBy: "name",
    profileTab: "maintenance",
  };

  /* ---------------- utils ---------------- */

  function persist() {
    return save(state.data);
  }

  function getVehicle(id) {
    return state.data.vehicles.find((v) => v.id === id) || null;
  }

  function esc(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function money(n) {
    const num = Number(n) || 0;
    return num.toLocaleString(undefined, { style: "currency", currency: "USD", maximumFractionDigits: 0 });
  }

  function money2(n) {
    const num = Number(n) || 0;
    return num.toLocaleString(undefined, { style: "currency", currency: "USD", minimumFractionDigits: 2 });
  }

  function num(n) {
    return (Number(n) || 0).toLocaleString();
  }

  function fmtDate(iso) {
    if (!iso) return "—";
    const d = new Date(iso + (iso.length === 10 ? "T12:00:00" : ""));
    if (isNaN(d.getTime())) return iso;
    return d.toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });
  }

  function todayISO() {
    return new Date().toISOString().slice(0, 10);
  }

  function vehicleSub(v) {
    return [v.make, v.model].filter(Boolean).join(" ") || "—";
  }

  function vehicleTotalSpent(v) {
    return v.expenses.reduce((s, e) => s + (Number(e.amount) || 0), 0);
  }

  function garageTotalSpent() {
    return state.data.vehicles.reduce((s, v) => s + vehicleTotalSpent(v), 0);
  }

  function lastEntryDate(v, list) {
    const dates = (v[list] || []).map((e) => e.date).filter(Boolean).sort();
    return dates.length ? fmtDate(dates[dates.length - 1]) : null;
  }

  const CAR_SILHOUETTE = `
    <svg class="silhouette" viewBox="0 0 240 110" fill="currentColor" aria-hidden="true">
      <path d="M28 78c-6-2-10-7-10-14 0-9 6-14 14-16l18-4 20-22c4-4 9-6 15-6h58c7 0 13 3 17 8l16 20 30 5c9 2 14 8 14 16 0 8-6 13-13 13h-6a19 19 0 0 1-37 0H92a19 19 0 0 1-37 0H28zm45-32 55 0-12-16h-30l-13 16zm65 0 24 0-11-14c-2-2-4-2-6-2h-7l-0 16zM73 92a12 12 0 1 0 0-24 12 12 0 0 0 0 24zm95 0a12 12 0 1 0 0-24 12 12 0 0 0 0 24z"/>
    </svg>`;

  const ICONS = {
    wrench: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14.7 6.3a4.5 4.5 0 0 0-6 6L3 18l3 3 5.7-5.7a4.5 4.5 0 0 0 6-6L14 13l-3-3 3.7-3.7z"/></svg>',
    bolt: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M13 2 4.5 13.5H11L10 22l8.5-11.5H13L13 2z"/></svg>',
    cash: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="2.6"/><path d="M5.5 9.5v.01M18.5 14.5v.01"/></svg>',
    pencil: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M17 3a2.8 2.8 0 0 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z"/></svg>',
    trash: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 6h18M8 6V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2m3 0v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6h14z"/></svg>',
    search: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>',
    back: '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 18l-6-6 6-6"/></svg>',
    car: '<svg viewBox="0 0 24 24" width="34" height="34" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 11l1.5-4.5A2 2 0 0 1 8.4 5h7.2a2 2 0 0 1 1.9 1.5L19 11"/><path d="M3 16v-3a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v3"/><circle cx="7.5" cy="16.5" r="1.6"/><circle cx="16.5" cy="16.5" r="1.6"/></svg>',
    check: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>',
    gauge: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M4 14a8 8 0 1 1 16 0"/><path d="M12 14 16 9"/><circle cx="12" cy="14" r="1.4" fill="currentColor"/></svg>',
  };

  /* ---------------- modal helpers ---------------- */

  function openModal(html, { small = false } = {}) {
    closeModal();
    const overlay = document.createElement("div");
    overlay.className = "modal-overlay";
    overlay.innerHTML = `<div class="modal ${small ? "modal-sm" : ""}" role="dialog" aria-modal="true">${html}</div>`;
    overlay.addEventListener("mousedown", (e) => {
      if (e.target === overlay) closeModal();
    });
    modalRoot.appendChild(overlay);
    const firstField = overlay.querySelector("input, select, textarea");
    if (firstField) firstField.focus();
    document.addEventListener("keydown", escListener);
    return overlay;
  }

  function escListener(e) {
    if (e.key === "Escape") closeModal();
  }

  function closeModal() {
    modalRoot.innerHTML = "";
    document.removeEventListener("keydown", escListener);
  }

  function confirmDialog({ title, message, confirmLabel = "Delete" }) {
    return new Promise((resolve) => {
      let settled = false;
      const settle = (value) => {
        if (!settled) {
          settled = true;
          resolve(value);
        }
      };
      const overlay = openModal(
        `
        <div class="modal-head"><h3 class="modal-title">${esc(title)}</h3></div>
        <div class="modal-body"><p class="confirm-text">${message}</p></div>
        <div class="modal-foot">
          <button class="btn btn-ghost" data-act="cancel" type="button">Cancel</button>
          <button class="btn btn-danger" data-act="confirm" type="button">${esc(confirmLabel)}</button>
        </div>`,
        { small: true }
      );
      const observer = new MutationObserver(() => {
        if (!modalRoot.contains(overlay)) {
          observer.disconnect();
          settle(false);
        }
      });
      observer.observe(modalRoot, { childList: true });
      overlay.querySelector('[data-act="cancel"]').addEventListener("click", () => {
        closeModal();
        settle(false);
      });
      overlay.querySelector('[data-act="confirm"]').addEventListener("click", () => {
        closeModal();
        settle(true);
      });
    });
  }

  function toast(message, kind = "success") {
    const node = document.createElement("div");
    node.className = `toast ${kind}`;
    node.innerHTML = `<span class="toast-dot">${ICONS[kind === "success" ? "check" : "cash"]}</span><span>${esc(message)}</span>`;
    toastRoot.appendChild(node);
    setTimeout(() => {
      node.classList.add("leaving");
      setTimeout(() => node.remove(), 300);
    }, 2600);
  }

  /* ---------------- image helpers ---------------- */

  function resizeImage(file, maxSize = 1000, quality = 0.82) {
    return new Promise((resolve, reject) => {
      if (!file.type.startsWith("image/")) {
        reject(new Error("Not an image file"));
        return;
      }
      const reader = new FileReader();
      reader.onerror = () => reject(new Error("Could not read file"));
      reader.onload = () => {
        const img = new Image();
        img.onerror = () => reject(new Error("Could not read image"));
        img.onload = () => {
          const scale = Math.min(1, maxSize / Math.max(img.width, img.height));
          const w = Math.round(img.width * scale);
          const h = Math.round(img.height * scale);
          const canvas = document.createElement("canvas");
          canvas.width = w;
          canvas.height = h;
          canvas.getContext("2d").drawImage(img, 0, 0, w, h);
          resolve(canvas.toDataURL("image/jpeg", quality));
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }

  /* ---------------- router ---------------- */

  function parseHash() {
    const hash = location.hash.replace(/^#\/?/, "");
    const parts = hash.split("/").filter(Boolean);
    if (parts[0] === "vehicle" && parts[1]) return { page: "vehicle", id: parts[1], tab: parts[2] || null };
    return { page: "dashboard" };
  }

  function navigate(hash) {
    location.hash = hash;
  }

  window.addEventListener("hashchange", () => {
    const route = parseHash();
    if (route.page === "vehicle" && route.tab) state.profileTab = route.tab;
    render();
  });

  /* ================================================================
     DASHBOARD
     ================================================================ */

  function visibleVehicles() {
    const q = state.query.trim().toLowerCase();
    let list = state.data.vehicles.slice();

    if (state.filterMake !== "all") {
      list = list.filter((v) => (v.make || "").toLowerCase() === state.filterMake.toLowerCase());
    }
    if (q) {
      list = list.filter((v) =>
        [v.name, v.make, v.model, String(v.year), v.notes]
          .join(" ")
          .toLowerCase()
          .includes(q)
      );
    }

    const sorters = {
      name: (a, b) => a.name.localeCompare(b.name),
      "year-desc": (a, b) => b.year - a.year,
      "year-asc": (a, b) => a.year - b.year,
      "mileage-desc": (a, b) => b.mileage - a.mileage,
      "spent-desc": (a, b) => vehicleTotalSpent(b) - vehicleTotalSpent(a),
      newest: (a, b) => new Date(b.createdAt) - new Date(a.createdAt),
    };
    list.sort(sorters[state.sortBy] || sorters.name);
    return list;
  }

  function monthlySpend(vehicles, months = 12) {
    const now = new Date();
    const buckets = [];
    const map = {};
    for (let i = months - 1; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
      const label = d.toLocaleDateString(undefined, { month: "short" });
      map[key] = { label, value: 0 };
      buckets.push(key);
    }
    vehicles.forEach((v) =>
      v.expenses.forEach((e) => {
        const key = (e.date || "").slice(0, 7);
        if (map[key]) map[key].value += Number(e.amount) || 0;
      })
    );
    return buckets.map((k) => ({ label: map[k].label, value: map[k].value }));
  }

  function categorySpend(vehicles) {
    const totals = {};
    vehicles.forEach((v) =>
      v.expenses.forEach((e) => {
        const cat = e.category || "Other";
        totals[cat] = (totals[cat] || 0) + (Number(e.amount) || 0);
      })
    );
    return Object.entries(totals)
      .map(([label, value]) => ({ label, value, color: CATEGORY_COLORS[label] || "#888" }))
      .sort((a, b) => b.value - a.value);
  }

  function renderDashboard() {
    const vehicles = visibleVehicles();
    const all = state.data.vehicles;
    const totalSpent = garageTotalSpent();
    const avgMileage = all.length
      ? Math.round(all.reduce((s, v) => s + v.mileage, 0) / all.length)
      : 0;
    const makes = [...new Set(all.map((v) => v.make).filter(Boolean))].sort((a, b) => a.localeCompare(b));

    const monthly = monthlySpend(all);
    const byCategory = categorySpend(all);
    const catTotal = byCategory.reduce((s, c) => s + c.value, 0);

    app.innerHTML = `
      <div class="page-head">
        <div>
          <h1 class="page-title">My Garage</h1>
          <p class="page-sub">${all.length ? `${all.length} vehicle${all.length > 1 ? "s" : ""} · ${money(totalSpent)} tracked in expenses` : "Keep every machine in peak condition."}</p>
        </div>
      </div>

      <div class="stats-grid">
        <div class="stat-card" style="--stat-color: #e10600;">
          <div class="stat-label">Vehicles</div>
          <div class="stat-value">${all.length}</div>
          <div class="stat-hint">${makes.length ? makes.length + " make" + (makes.length > 1 ? "s" : "") : "—"}</div>
        </div>
        <div class="stat-card" style="--stat-color: #2ecc8f;">
          <div class="stat-label">Total Expenses</div>
          <div class="stat-value">${money(totalSpent)}</div>
          <div class="stat-hint">Across all vehicles</div>
        </div>
        <div class="stat-card" style="--stat-color: #3f8cff;">
          <div class="stat-label">Avg Mileage</div>
          <div class="stat-value">${num(avgMileage)}</div>
          <div class="stat-hint">miles per vehicle</div>
        </div>
        <div class="stat-card" style="--stat-color: #ffb800;">
          <div class="stat-label">This Month</div>
          <div class="stat-value">${money(monthly.length ? monthly[monthly.length - 1].value : 0)}</div>
          <div class="stat-hint">Spent in ${new Date().toLocaleDateString(undefined, { month: "long" })}</div>
        </div>
      </div>

      ${all.length ? `
      <div class="charts-grid">
        <div class="panel">
          <h2 class="panel-title">Expenses — Last 12 Months</h2>
          <div id="chart-monthly"></div>
        </div>
        <div class="panel">
          <h2 class="panel-title">Spending by Category</h2>
          <div id="chart-categories"></div>
          <div class="legend">
            ${byCategory.slice(0, 7).map((c) => `
              <div class="legend-row">
                <span class="legend-swatch" style="background:${c.color}"></span>
                <span class="legend-name">${esc(c.label)}</span>
                <span class="legend-value">${money(c.value)}${catTotal ? ` · ${Math.round((c.value / catTotal) * 100)}%` : ""}</span>
              </div>`).join("")}
          </div>
        </div>
      </div>` : ""}

      <div class="toolbar">
        <div class="search-box">
          ${ICONS.search}
          <input type="search" id="search-input" placeholder="Search by name, make, model, year…" value="${esc(state.query)}" aria-label="Search vehicles" />
        </div>
        <select class="select" id="filter-make" aria-label="Filter by make">
          <option value="all">All makes</option>
          ${makes.map((m) => `<option value="${esc(m)}" ${state.filterMake === m ? "selected" : ""}>${esc(m)}</option>`).join("")}
        </select>
        <select class="select" id="sort-by" aria-label="Sort vehicles">
          <option value="name" ${state.sortBy === "name" ? "selected" : ""}>Sort: Name</option>
          <option value="newest" ${state.sortBy === "newest" ? "selected" : ""}>Sort: Recently added</option>
          <option value="year-desc" ${state.sortBy === "year-desc" ? "selected" : ""}>Sort: Newest year</option>
          <option value="year-asc" ${state.sortBy === "year-asc" ? "selected" : ""}>Sort: Oldest year</option>
          <option value="mileage-desc" ${state.sortBy === "mileage-desc" ? "selected" : ""}>Sort: Highest mileage</option>
          <option value="spent-desc" ${state.sortBy === "spent-desc" ? "selected" : ""}>Sort: Most spent</option>
        </select>
        <span class="result-count">${vehicles.length} of ${all.length} shown</span>
      </div>

      <div class="vehicle-grid" id="vehicle-grid">
        ${vehicles.length ? vehicles.map(vehicleCard).join("") : (all.length ? `
          <div class="empty-state">
            <div class="empty-icon">${ICONS.search}</div>
            <h3>No matches</h3>
            <p>No vehicles match your search or filter.</p>
            <div class="empty-actions"><button class="btn btn-ghost" id="clear-filters" type="button">Clear search &amp; filters</button></div>
          </div>` : `
          <div class="empty-state">
            <div class="empty-icon">${ICONS.car}</div>
            <h3>Your garage is empty</h3>
            <p>Add your first vehicle to start tracking maintenance, modifications and expenses.</p>
            <div class="empty-actions">
              <button class="btn btn-primary" id="empty-add" type="button">Add your first vehicle</button>
              <button class="btn btn-ghost" id="empty-demo" type="button">Load demo garage</button>
            </div>
          </div>`)}
      </div>
    `;

    if (all.length) {
      const monthlyHost = document.getElementById("chart-monthly");
      const monthlyChart = barChart(monthly);
      if (monthlyChart.childNodes.length) monthlyHost.appendChild(monthlyChart);
      else monthlyHost.innerHTML = '<div class="chart-empty">No expenses logged yet — add expenses on a vehicle page.</div>';

      const catHost = document.getElementById("chart-categories");
      const catChart = donutChart(byCategory);
      if (catChart.childNodes.length > 1) catHost.appendChild(catChart);
      else catHost.innerHTML = '<div class="chart-empty">No expense categories yet.</div>';
    }

    const searchInput = document.getElementById("search-input");
    searchInput.addEventListener("input", (e) => {
      state.query = e.target.value;
      refreshGrid();
    });

    document.getElementById("filter-make").addEventListener("change", (e) => {
      state.filterMake = e.target.value;
      render();
    });

    document.getElementById("sort-by").addEventListener("change", (e) => {
      state.sortBy = e.target.value;
      render();
    });

    const clearBtn = document.getElementById("clear-filters");
    if (clearBtn) {
      clearBtn.addEventListener("click", () => {
        state.query = "";
        state.filterMake = "all";
        render();
      });
    }

    const emptyAdd = document.getElementById("empty-add");
    if (emptyAdd) emptyAdd.addEventListener("click", () => openVehicleForm());

    const emptyDemo = document.getElementById("empty-demo");
    if (emptyDemo) {
      emptyDemo.addEventListener("click", () => {
        state.data = demoData();
        persist();
        render();
        toast("Demo garage loaded");
      });
    }

    bindCardActions();
  }

  function refreshGrid() {
    const vehicles = visibleVehicles();
    const grid = document.getElementById("vehicle-grid");
    if (!grid) return;
    grid.innerHTML = vehicles.length
      ? vehicles.map(vehicleCard).join("")
      : `<div class="empty-state"><h3>No matches</h3><p>No vehicles match your search or filter.</p></div>`;
    const count = document.querySelector(".result-count");
    if (count) count.textContent = `${vehicles.length} of ${state.data.vehicles.length} shown`;
    bindCardActions();
  }

  function vehicleCard(v) {
    const spent = vehicleTotalSpent(v);
    return `
      <article class="vehicle-card" data-id="${v.id}">
        <div class="card-media">
          ${v.image ? `<img src="${esc(v.image)}" alt="${esc(v.name)}" loading="lazy" />` : CAR_SILHOUETTE}
          <span class="card-badge">${esc(String(v.year))}</span>
          <div class="card-actions">
            <button class="btn btn-icon" data-action="edit" title="Edit vehicle" aria-label="Edit ${esc(v.name)}">${ICONS.pencil}</button>
            <button class="btn btn-icon" data-action="delete" title="Delete vehicle" aria-label="Delete ${esc(v.name)}">${ICONS.trash}</button>
          </div>
        </div>
        <a class="card-body" href="#/vehicle/${v.id}">
          <h3 class="card-title">${esc(v.name)}</h3>
          <p class="card-sub">${esc(vehicleSub(v))}</p>
          <div class="card-meta">
            <div><span>Mileage</span><b>${num(v.mileage)} mi</b></div>
            <div><span>Spent</span><b>${money(spent)}</b></div>
            <div><span>Log entries</span><b>${v.maintenance.length + v.modifications.length}</b></div>
          </div>
        </a>
      </article>`;
  }

  function bindCardActions() {
    document.querySelectorAll(".vehicle-card").forEach((card) => {
      const id = card.dataset.id;
      card.querySelector('[data-action="edit"]').addEventListener("click", (e) => {
        e.preventDefault();
        e.stopPropagation();
        openVehicleForm(getVehicle(id));
      });
      card.querySelector('[data-action="delete"]').addEventListener("click", async (e) => {
        e.preventDefault();
        e.stopPropagation();
        await deleteVehicle(id);
      });
    });
  }

  async function deleteVehicle(id) {
    const v = getVehicle(id);
    if (!v) return;
    const ok = await confirmDialog({
      title: "Delete vehicle",
      message: `Delete <b>${esc(v.name)}</b> along with its maintenance records, modifications and expenses? This cannot be undone.`,
    });
    if (!ok) return;
    state.data.vehicles = state.data.vehicles.filter((x) => x.id !== id);
    persist();
    render();
    toast(`"${v.name}" deleted`);
  }

  /* ================================================================
     VEHICLE PROFILE
     ================================================================ */

  function renderVehicle(id) {
    const v = getVehicle(id);
    if (!v) {
      app.innerHTML = `
        <a class="back-link" href="#/">${ICONS.back} Back to garage</a>
        <div class="empty-state">
          <h3>Vehicle not found</h3>
          <p>It may have been deleted.</p>
          <div class="empty-actions"><a class="btn btn-primary" href="#/">Back to garage</a></div>
        </div>`;
      return;
    }

    const tab = state.profileTab;
    const lastMaint = lastEntryDate(v, "maintenance");
    const lastMod = lastEntryDate(v, "modifications");
    const spent = vehicleTotalSpent(v);

    const tabBtn = (key, label, count) => `
      <button class="tab ${tab === key ? "active" : ""}" data-tab="${key}" type="button">
        ${label}<span class="tab-count">${count}</span>
      </button>`;

    app.innerHTML = `
      <a class="back-link" href="#/">${ICONS.back} Back to garage</a>

      <section class="profile-hero">
        <div class="profile-media">
          ${v.image ? `<img src="${esc(v.image)}" alt="${esc(v.name)}" />` : CAR_SILHOUETTE}
        </div>
        <div class="profile-info">
          <h1 class="profile-name">${esc(v.name)}</h1>
          <p class="profile-make">${esc(vehicleSub(v))}${v.year ? " · " + esc(String(v.year)) : ""}</p>
          <div class="spec-grid">
            <div class="spec"><span>Year</span><b>${esc(String(v.year))}</b></div>
            <div class="spec"><span>Mileage</span><b>${num(v.mileage)}</b></div>
            <div class="spec"><span>Total Spent</span><b>${money(spent)}</b></div>
            <div class="spec"><span>Last Service</span><b style="font-size:0.95rem">${lastMaint || "—"}</b></div>
          </div>
          ${v.notes ? `<p class="page-sub" style="margin-top:14px">${esc(v.notes)}</p>` : ""}
          <div class="profile-buttons">
            <button class="btn" id="profile-edit" type="button">${ICONS.pencil} Edit vehicle</button>
            <button class="btn btn-danger" id="profile-delete" type="button">${ICONS.trash} Delete</button>
          </div>
        </div>
      </section>

      <div class="tabs" role="tablist">
        ${tabBtn("maintenance", "Maintenance", v.maintenance.length)}
        ${tabBtn("modifications", "Modifications", v.modifications.length)}
        ${tabBtn("expenses", "Expenses", v.expenses.length)}
      </div>

      <div id="tab-content"></div>
    `;

    document.querySelectorAll(".tab").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.profileTab = btn.dataset.tab;
        navigate(`#/vehicle/${v.id}/${state.profileTab}`);
        renderVehicle(id);
      });
    });

    document.getElementById("profile-edit").addEventListener("click", () => openVehicleForm(v));
    document.getElementById("profile-delete").addEventListener("click", async () => {
      await deleteVehicle(v.id);
      if (getVehicle(v.id) === null) navigate("#/");
    });

    const host = document.getElementById("tab-content");
    if (tab === "maintenance") renderMaintenanceTab(host, v);
    else if (tab === "modifications") renderModificationsTab(host, v);
    else renderExpensesTab(host, v);
  }

  function renderMaintenanceTab(host, v) {
    const totalCost = v.maintenance.reduce((s, e) => s + (Number(e.cost) || 0), 0);
    host.innerHTML = `
      <div class="section-head">
        <h2>Maintenance Log</h2>
        <button class="btn btn-primary" id="add-entry" type="button">+ Add record</button>
      </div>
      ${v.maintenance.length ? `
      <div class="entry-summary-bar">
        <span class="big">${money(totalCost)}</span>
        <span>recorded maintenance cost on ${v.maintenance.length} service record${v.maintenance.length > 1 ? "s" : ""}</span>
      </div>
      <div class="entry-list">
        ${sortEntries(v.maintenance).map((e) => entryRow({
          icon: ICONS.wrench,
          iconClass: "",
          title: fmtDate(e.date),
          desc: e.description,
          tags: [
            Number(e.cost) > 0 ? `<span class="pill cost">${money2(e.cost)}</span>` : "",
            Number(e.odometer) > 0 ? `<span class="pill odo">${ICONS.gauge.replace('width="18" height="18"', 'width="11" height="11"')} ${num(e.odometer)} mi</span>` : "",
          ].join(""),
          id: e.id,
        })).join("")}
      </div>` : `
      <div class="empty-state">
        <div class="empty-icon">${ICONS.wrench}</div>
        <h3>No maintenance records yet</h3>
        <p>Log oil changes, brake jobs, services and repairs with dates and descriptions.</p>
        <div class="empty-actions"><button class="btn btn-primary" id="add-entry-empty" type="button">Add first record</button></div>
      </div>`}
    `;
    bindEntryActions(host, v.id, "maintenance");
  }

  function renderModificationsTab(host, v) {
    const totalCost = v.modifications.reduce((s, e) => s + (Number(e.cost) || 0), 0);
    host.innerHTML = `
      <div class="section-head">
        <h2>Modifications</h2>
        <button class="btn btn-primary" id="add-entry" type="button">+ Add modification</button>
      </div>
      ${v.modifications.length ? `
      <div class="entry-summary-bar">
        <span class="big">${money(totalCost)}</span>
        <span>invested in ${v.modifications.length} modification${v.modifications.length > 1 ? "s" : ""}</span>
      </div>
      <div class="entry-list">
        ${sortEntries(v.modifications).map((e) => entryRow({
          icon: ICONS.bolt,
          iconClass: "amber",
          title: fmtDate(e.date),
          desc: e.description,
          tags: [
            Number(e.cost) > 0 ? `<span class="pill cost">${money2(e.cost)}</span>` : "",
            Number(e.odometer) > 0 ? `<span class="pill odo">${ICONS.gauge.replace('width="18" height="18"', 'width="11" height="11"')} ${num(e.odometer)} mi</span>` : "",
          ].join(""),
          id: e.id,
        })).join("")}
      </div>` : `
      <div class="empty-state">
        <div class="empty-icon">${ICONS.bolt}</div>
        <h3>No modifications yet</h3>
        <p>Track every upgrade — performance parts, wheels, audio, wraps and more.</p>
        <div class="empty-actions"><button class="btn btn-primary" id="add-entry-empty" type="button">Add first modification</button></div>
      </div>`}
    `;
    bindEntryActions(host, v.id, "modifications");
  }

  function renderExpensesTab(host, v) {
    const total = vehicleTotalSpent(v);
    const byCategory = categorySpend([v]);
    const catTotal = byCategory.reduce((s, c) => s + c.value, 0);

    host.innerHTML = `
      <div class="section-head">
        <h2>Expenses</h2>
        <button class="btn btn-primary" id="add-entry" type="button">+ Add expense</button>
      </div>
      ${v.expenses.length ? `
      <div class="charts-grid" style="margin-bottom:20px">
        <div class="panel">
          <h2 class="panel-title">Monthly Spend — Last 12 Months</h2>
          <div id="chart-v-monthly"></div>
        </div>
        <div class="panel">
          <h2 class="panel-title">By Category</h2>
          <div id="chart-v-cat"></div>
          <div class="legend">
            ${byCategory.slice(0, 7).map((c) => `
              <div class="legend-row">
                <span class="legend-swatch" style="background:${c.color}"></span>
                <span class="legend-name">${esc(c.label)}</span>
                <span class="legend-value">${money(c.value)}${catTotal ? ` · ${Math.round((c.value / catTotal) * 100)}%` : ""}</span>
              </div>`).join("")}
          </div>
        </div>
      </div>
      <div class="entry-summary-bar">
        <span class="big">${money(total)}</span>
        <span>total tracked across ${v.expenses.length} expense${v.expenses.length > 1 ? "s" : ""}</span>
      </div>
      <div class="entry-list">
        ${sortEntries(v.expenses).map((e) => {
          const color = CATEGORY_COLORS[e.category] || "#888";
          return entryRow({
            icon: ICONS.cash,
            iconClass: "",
            iconStyle: `background:${color}22;color:${color}`,
            title: esc(e.description || e.category),
            desc: "",
            tags: [
              `<span class="pill cat" style="color:${color};border-color:${color}55;background:${color}14">${esc(e.category)}</span>`,
              `<span class="pill cost">${money2(e.amount)}</span>`,
            ].join(""),
            id: e.id,
            date: e.date,
          });
        }).join("")}
      </div>` : `
      <div class="empty-state">
        <div class="empty-icon">${ICONS.cash}</div>
        <h3>No expenses logged yet</h3>
        <p>Track fuel, maintenance, insurance and every other cost of ownership.</p>
        <div class="empty-actions"><button class="btn btn-primary" id="add-entry-empty" type="button">Add first expense</button></div>
      </div>`}
    `;

    if (v.expenses.length) {
      const monthlyHost = document.getElementById("chart-v-monthly");
      const monthlyChart = barChart(monthlySpend([v]));
      if (monthlyChart.childNodes.length) monthlyHost.appendChild(monthlyChart);
      else monthlyHost.innerHTML = '<div class="chart-empty">Nothing in the last 12 months.</div>';

      const catHost = document.getElementById("chart-v-cat");
      const catChart = donutChart(byCategory);
      if (catChart.childNodes.length > 1) catHost.appendChild(catChart);
      else catHost.innerHTML = '<div class="chart-empty">No categories yet.</div>';
    }

    bindEntryActions(host, v.id, "expenses");
  }

  function sortEntries(list) {
    return list.slice().sort((a, b) => String(b.date || "").localeCompare(String(a.date || "")));
  }

  function entryRow({ icon, iconClass, iconStyle, title, desc, tags, id, date }) {
    const datePill = date && title !== fmtDate(date) ? `<span class="pill">${fmtDate(date)}</span>` : "";
    return `
      <div class="entry-row" data-entry-id="${id}">
        <div class="entry-icon ${iconClass || ""}" ${iconStyle ? `style="${iconStyle}"` : ""}>${icon}</div>
        <div class="entry-main">
          <div class="entry-title">${title}</div>
          ${desc ? `<div class="entry-desc">${esc(desc)}</div>` : ""}
          ${datePill || tags ? `<div class="entry-tags">${datePill}${tags}</div>` : ""}
        </div>
        <div class="entry-actions">
          <button class="btn btn-icon" data-action="edit-entry" title="Edit" aria-label="Edit entry">${ICONS.pencil}</button>
          <button class="btn btn-icon" data-action="delete-entry" title="Delete" aria-label="Delete entry">${ICONS.trash}</button>
        </div>
      </div>`;
  }

  function bindEntryActions(host, vehicleId, kind) {
    const v = getVehicle(vehicleId);
    if (!v) return;

    const addBtn = host.querySelector("#add-entry");
    const addBtnEmpty = host.querySelector("#add-entry-empty");
    if (addBtn) addBtn.addEventListener("click", () => openEntryForm(v, kind));
    if (addBtnEmpty) addBtnEmpty.addEventListener("click", () => openEntryForm(v, kind));

    host.querySelectorAll(".entry-row").forEach((row) => {
      const entryId = row.dataset.entryId;
      row.querySelector('[data-action="edit-entry"]').addEventListener("click", () => {
        const entry = v[kind].find((x) => x.id === entryId);
        if (entry) openEntryForm(v, kind, entry);
      });
      row.querySelector('[data-action="delete-entry"]').addEventListener("click", async () => {
        const entry = v[kind].find((x) => x.id === entryId);
        if (!entry) return;
        const label = kind === "maintenance" ? "maintenance record" : kind === "modifications" ? "modification" : "expense";
        const name = entry.description || entry.category || fmtDate(entry.date);
        const ok = await confirmDialog({
          title: `Delete ${label}`,
          message: `Delete <b>${esc(name)}</b>?`,
        });
        if (!ok) return;
        v[kind] = v[kind].filter((x) => x.id !== entryId);
        persist();
        renderVehicle(vehicleId);
        toast("Entry deleted");
      });
    });
  }

  /* ================================================================
     FORMS
     ================================================================ */

  function openVehicleForm(vehicle) {
    const isEdit = Boolean(vehicle);
    const v = vehicle || emptyVehicle();

    const overlay = openModal(`
      <div class="modal-head">
        <h3 class="modal-title">${isEdit ? "Edit Vehicle" : "Add Vehicle"}</h3>
        <button class="btn btn-icon btn-ghost" data-close type="button" aria-label="Close">✕</button>
      </div>
      <form id="vehicle-form" novalidate>
        <div class="modal-body">
          <div class="form-grid">
            <div class="form-field full">
              <label for="vf-name">Name <span class="req">*</span></label>
              <input id="vf-name" name="name" type="text" placeholder='e.g. "Night Runner"' value="${esc(v.name)}" maxlength="60" required />
            </div>
            <div class="form-field">
              <label for="vf-make">Make <span class="req">*</span></label>
              <input id="vf-make" name="make" type="text" placeholder="Toyota" value="${esc(v.make)}" maxlength="40" required />
            </div>
            <div class="form-field">
              <label for="vf-model">Model <span class="req">*</span></label>
              <input id="vf-model" name="model" type="text" placeholder="Supra" value="${esc(v.model)}" maxlength="40" required />
            </div>
            <div class="form-field">
              <label for="vf-year">Year <span class="req">*</span></label>
              <input id="vf-year" name="year" type="number" min="1900" max="2100" value="${esc(v.year)}" required />
            </div>
            <div class="form-field">
              <label for="vf-mileage">Mileage (mi) <span class="req">*</span></label>
              <input id="vf-mileage" name="mileage" type="number" min="0" step="1" value="${esc(v.mileage)}" required />
            </div>
            <div class="form-field full">
              <label>Photo</label>
              <div class="image-picker">
                <div class="image-preview" id="vf-preview">
                  ${v.image ? `<img src="${esc(v.image)}" alt="Preview" />` : ICONS.car}
                </div>
                <div class="image-fields">
                  <input id="vf-image-url" type="url" placeholder="Paste image URL…" value="${esc(!v.image || v.image.startsWith("data:") ? "" : v.image)}" />
                  <button class="btn btn-ghost file-btn" type="button">Upload from device<input id="vf-image-file" type="file" accept="image/*" /></button>
                </div>
              </div>
            </div>
            <div class="form-field full">
              <label for="vf-notes">Notes</label>
              <textarea id="vf-notes" name="notes" placeholder="Engine, build plans, anything worth remembering…">${esc(v.notes)}</textarea>
            </div>
          </div>
          <p class="form-error" id="vf-error"></p>
        </div>
        <div class="modal-foot">
          <button class="btn btn-ghost" type="button" data-close>Cancel</button>
          <button class="btn btn-primary" type="submit">${isEdit ? "Save Changes" : "Add Vehicle"}</button>
        </div>
      </form>
    `);

    overlay.querySelectorAll("[data-close]").forEach((b) => b.addEventListener("click", closeModal));

    const preview = overlay.querySelector("#vf-preview");
    const urlInput = overlay.querySelector("#vf-image-url");
    const fileInput = overlay.querySelector("#vf-image-file");
    let imageData = v.image && v.image.startsWith("data:") ? v.image : "";

    urlInput.addEventListener("input", () => {
      imageData = "";
      preview.innerHTML = urlInput.value.trim() ? `<img src="${esc(urlInput.value.trim())}" alt="Preview" onerror="this.replaceWith(document.createTextNode('⚠'))" />` : ICONS.car;
    });

    fileInput.addEventListener("change", async () => {
      const file = fileInput.files && fileInput.files[0];
      if (!file) return;
      try {
        imageData = await resizeImage(file);
        urlInput.value = "";
        preview.innerHTML = `<img src="${imageData}" alt="Preview" />`;
      } catch (err) {
        overlay.querySelector("#vf-error").textContent = "Could not read that image file.";
      }
      fileInput.value = "";
    });

    overlay.querySelector("#vehicle-form").addEventListener("submit", (e) => {
      e.preventDefault();
      const f = e.target;
      const name = f.elements.name.value.trim();
      const make = f.elements.make.value.trim();
      const model = f.elements.model.value.trim();
      const year = parseInt(f.elements.year.value, 10);
      const mileage = parseInt(f.elements.mileage.value, 10);
      const errorEl = overlay.querySelector("#vf-error");

      const yearNow = new Date().getFullYear();
      if (!name) return showError(errorEl, "Name is required.");
      if (!make) return showError(errorEl, "Make is required.");
      if (!model) return showError(errorEl, "Model is required.");
      if (!year || year < 1900 || year > yearNow + 2) return showError(errorEl, `Year must be between 1900 and ${yearNow + 2}.`);
      if (isNaN(mileage) || mileage < 0) return showError(errorEl, "Mileage must be a positive number.");

      const image = imageData || urlInput.value.trim();

      if (isEdit) {
        Object.assign(vehicle, { name, make, model, year, mileage, image, notes: f.elements.notes.value.trim() });
        persist();
        closeModal();
        render();
        toast("Vehicle updated");
      } else {
        const nv = emptyVehicle();
        Object.assign(nv, { name, make, model, year, mileage, image, notes: f.elements.notes.value.trim() });
        state.data.vehicles.push(nv);
        persist();
        closeModal();
        navigate(`#/vehicle/${nv.id}`);
        render();
        toast(`"${name}" added to your garage`);
      }
    });
  }

  function showError(el, message) {
    el.textContent = message;
    return null;
  }

  const ENTRY_META = {
    maintenance: { title: "Maintenance Record", label: "Record", titleField: "Service performed" },
    modifications: { title: "Modification", label: "Modification", titleField: "What was done" },
    expenses: { title: "Expense", label: "Expense", titleField: "Description" },
  };

  function openEntryForm(vehicle, kind, entry) {
    const meta = ENTRY_META[kind];
    const isEdit = Boolean(entry);
    const e = entry || { id: uid(), date: todayISO(), description: "", cost: "", odometer: "", category: kind === "expenses" ? "Fuel" : undefined, amount: "" };

    const costField =
      kind === "expenses"
        ? `
        <div class="form-field">
          <label for="ef-amount">Amount ($) <span class="req">*</span></label>
          <input id="ef-amount" name="amount" type="number" min="0" step="0.01" value="${esc(e.amount)}" required />
        </div>`
        : `
        <div class="form-field">
          <label for="ef-cost">Cost ($)</label>
          <input id="ef-cost" name="cost" type="number" min="0" step="0.01" value="${esc(e.cost)}" />
        </div>`;

    const odometerField =
      kind === "expenses" ? "" : `
        <div class="form-field">
          <label for="ef-odo">Odometer (mi)</label>
          <input id="ef-odo" name="odometer" type="number" min="0" step="1" value="${esc(e.odometer)}" />
        </div>`;

    const categoryField =
      kind === "expenses"
        ? `
        <div class="form-field">
          <label for="ef-category">Category <span class="req">*</span></label>
          <select id="ef-category" name="category">
            ${CATEGORIES.map((c) => `<option value="${c}" ${e.category === c ? "selected" : ""}>${c}</option>`).join("")}
          </select>
        </div>`
        : "";

    const overlay = openModal(`
      <div class="modal-head">
        <h3 class="modal-title">${isEdit ? "Edit " : "Add "}${meta.title} — ${esc(vehicle.name)}</h3>
        <button class="btn btn-icon btn-ghost" data-close type="button" aria-label="Close">✕</button>
      </div>
      <form id="entry-form" novalidate>
        <div class="modal-body">
          <div class="form-grid">
            <div class="form-field">
              <label for="ef-date">Date <span class="req">*</span></label>
              <input id="ef-date" name="date" type="date" value="${esc(e.date)}" required />
            </div>
            ${categoryField}
            <div class="form-field full">
              <label for="ef-desc">${meta.titleField} <span class="req">*</span></label>
              <input id="ef-desc" name="description" type="text" maxlength="200"
                placeholder="${kind === "maintenance" ? "Oil change, brake pads…" : kind === "modifications" ? "Coilovers, turbo kit…" : "Fuel, insurance premium…"}"
                value="${esc(e.description)}" required />
            </div>
            ${costField}
            ${odometerField}
          </div>
          <p class="form-error" id="ef-error"></p>
        </div>
        <div class="modal-foot">
          <button class="btn btn-ghost" type="button" data-close>Cancel</button>
          <button class="btn btn-primary" type="submit">${isEdit ? "Save Changes" : "Add " + meta.label}</button>
        </div>
      </form>
    `);

    overlay.querySelectorAll("[data-close]").forEach((b) => b.addEventListener("click", closeModal));

    overlay.querySelector("#entry-form").addEventListener("submit", (ev) => {
      ev.preventDefault();
      const f = ev.target;
      const date = f.elements.date.value;
      const description = f.elements.description.value.trim();
      const errorEl = overlay.querySelector("#ef-error");

      if (!date) return showError(errorEl, "Date is required.");
      if (!description) return showError(errorEl, `${meta.titleField} is required.`);

      let record;
      if (kind === "expenses") {
        const amount = parseFloat(f.elements.amount.value);
        if (isNaN(amount) || amount < 0) return showError(errorEl, "Amount must be a positive number.");
        record = { id: e.id, date, description, category: f.elements.category.value, amount };
      } else {
        const cost = f.elements.cost.value === "" ? "" : parseFloat(f.elements.cost.value);
        const odometer = f.elements.odometer.value === "" ? "" : parseInt(f.elements.odometer.value, 10);
        if (isNaN(cost)) return showError(errorEl, "Cost must be a number.");
        if (isNaN(odometer)) return showError(errorEl, "Odometer must be a number.");
        record = { id: e.id, date, description, cost, odometer };
      }

      if (isEdit) {
        const idx = vehicle[kind].findIndex((x) => x.id === e.id);
        if (idx >= 0) vehicle[kind][idx] = record;
      } else {
        vehicle[kind].push(record);
      }

      if (kind !== "expenses" && Number(record.odometer) > Number(vehicle.mileage)) {
        vehicle.mileage = Number(record.odometer);
      }

      persist();
      closeModal();
      renderVehicle(vehicle.id);
      toast(isEdit ? "Entry updated" : `${meta.label} added`);
    });
  }

  /* ================================================================
     TOPBAR + BOOT
     ================================================================ */

  document.getElementById("topbar-add").addEventListener("click", () => openVehicleForm());

  function render() {
    const route = parseHash();
    if (route.page === "vehicle") renderVehicle(route.id);
    else renderDashboard();
  }

  render();
})();
