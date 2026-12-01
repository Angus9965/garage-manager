/* ============================================================
   Garage Manager — storage layer (localStorage)
   ============================================================ */

(function () {
  "use strict";

  const STORAGE_KEY = "garage-manager:data:v1";

  const CATEGORY_COLORS = {
    Fuel: "#3f8cff",
    Maintenance: "#e10600",
    Modification: "#9d6bff",
    Repair: "#ffb800",
    Insurance: "#21c7c7",
    Registration: "#2ecc8f",
    Other: "#ff5c8a",
  };

  function uid() {
    if (window.crypto && typeof window.crypto.randomUUID === "function") {
      return window.crypto.randomUUID();
    }
    return "id-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 10);
  }

  function emptyVehicle() {
    return {
      id: uid(),
      name: "",
      make: "",
      model: "",
      year: new Date().getFullYear(),
      mileage: 0,
      image: "",
      notes: "",
      createdAt: new Date().toISOString(),
      maintenance: [],
      modifications: [],
      expenses: [],
      reminders: [],
    };
  }

  function normalizeVehicle(raw) {
    const v = Object.assign(emptyVehicle(), raw);
    v.id = raw.id || uid();
    v.name = String(raw.name || "Unnamed vehicle");
    v.make = String(raw.make || "");
    v.model = String(raw.model || "");
    v.year = Number(raw.year) || new Date().getFullYear();
    v.mileage = Number(raw.mileage) || 0;
    v.image = String(raw.image || "");
    v.notes = String(raw.notes || "");
    v.maintenance = Array.isArray(raw.maintenance) ? raw.maintenance : [];
    v.modifications = Array.isArray(raw.modifications) ? raw.modifications : [];
    v.expenses = Array.isArray(raw.expenses) ? raw.expenses : [];
    v.reminders = Array.isArray(raw.reminders) ? raw.reminders : [];
    return v;
  }

  function load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return { vehicles: [] };
      const parsed = JSON.parse(raw);
      const vehicles = Array.isArray(parsed.vehicles) ? parsed.vehicles.map(normalizeVehicle) : [];
      return { vehicles };
    } catch (err) {
      console.error("Garage Manager: failed to load data", err);
      return { vehicles: [] };
    }
  }

  function save(data) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
      return true;
    } catch (err) {
      console.error("Garage Manager: failed to save data", err);
      if (typeof window.GarageUI !== "undefined" && window.GarageUI.toast) {
        window.GarageUI.toast(
          "Could not save: storage is full. Try using smaller images.",
          "error"
        );
      }
      return false;
    }
  }

  function demoData() {
    const now = new Date();
    const monthsAgo = (n) => {
      const d = new Date(now.getFullYear(), now.getMonth() - n, Math.min(14, 28));
      return d.toISOString().slice(0, 10);
    };
    const daysAgo = (n) => {
      const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - n);
      return d.toISOString().slice(0, 10);
    };

    const v1 = emptyVehicle();
    Object.assign(v1, {
      name: "Night Runner",
      make: "Toyota",
      model: "Supra MK4",
      year: 1997,
      mileage: 128400,
      notes: "2JZ-GTE, single turbo build. Weekend car.",
    });
    v1.maintenance = [
      { id: uid(), date: monthsAgo(5), description: "Oil and filter change, full synthetic 10W-40", cost: 85, odometer: 126900 },
      { id: uid(), date: monthsAgo(3), description: "Brake pads and rotors all around", cost: 640, odometer: 127600 },
      { id: uid(), date: monthsAgo(1), description: "Coolant flush and radiator hose replacement", cost: 180, odometer: 128200 },
    ];
    v1.modifications = [
      { id: uid(), date: monthsAgo(6), description: "Single turbo kit, 600whp tune", cost: 8500, odometer: 126200 },
      { id: uid(), date: monthsAgo(2), description: "Coilover suspension, lowered 30mm", cost: 1450, odometer: 127900 },
      { id: uid(), date: monthsAgo(1), description: "Recaro bucket seats with harnesses", cost: 2300, odometer: 128300 },
    ];
    v1.expenses = [
      { id: uid(), date: monthsAgo(5), category: "Maintenance", description: "Oil and filter change", amount: 85 },
      { id: uid(), date: monthsAgo(3), category: "Maintenance", description: "Brakes all around", amount: 640 },
      { id: uid(), date: monthsAgo(6), category: "Modification", description: "Turbo kit + tune", amount: 8500 },
      { id: uid(), date: monthsAgo(4), category: "Fuel", description: "Monthly fuel", amount: 320 },
      { id: uid(), date: monthsAgo(3), category: "Fuel", description: "Monthly fuel", amount: 295 },
      { id: uid(), date: monthsAgo(2), category: "Modification", description: "Coilovers", amount: 1450 },
      { id: uid(), date: monthsAgo(2), category: "Insurance", description: "Agreed value policy", amount: 780 },
      { id: uid(), date: monthsAgo(1), category: "Modification", description: "Seats and harnesses", amount: 2300 },
      { id: uid(), date: monthsAgo(1), category: "Maintenance", description: "Coolant system refresh", amount: 180 },
      { id: uid(), date: monthsAgo(1), category: "Fuel", description: "Monthly fuel", amount: 310 },
    ];
    v1.reminders = [
      { id: uid(), name: "Oil & filter change", intervalMonths: 6, intervalMiles: 3000, lastDate: daysAgo(175), lastOdometer: 126900, notes: "Full synthetic 10W-40" },
      { id: uid(), name: "Coolant flush", intervalMonths: 24, intervalMiles: 30000, lastDate: daysAgo(350), lastOdometer: 116000, notes: "" },
      { id: uid(), name: "Timing belt inspection", intervalMonths: 0, intervalMiles: 60000, lastDate: "", lastOdometer: "", notes: "Check for wear at next service" },
    ];

    const v2 = emptyVehicle();
    Object.assign(v2, {
      name: "Daily Commuter",
      make: "Honda",
      model: "Civic",
      year: 2019,
      mileage: 74300,
      notes: "Reliable daily driver, all service at dealer.",
    });
    v2.maintenance = [
      { id: uid(), date: monthsAgo(4), description: "Scheduled 70k service, spark plugs", cost: 420, odometer: 70400 },
      { id: uid(), date: monthsAgo(2), description: "Tire rotation and alignment", cost: 130, odometer: 72800 },
    ];
    v2.modifications = [
      { id: uid(), date: monthsAgo(7), description: "All-weather floor mats and trunk tray", cost: 140, odometer: 66200 },
    ];
    v2.expenses = [
      { id: uid(), date: monthsAgo(4), category: "Maintenance", description: "70k service", amount: 420 },
      { id: uid(), date: monthsAgo(5), category: "Fuel", description: "Monthly fuel", amount: 165 },
      { id: uid(), date: monthsAgo(4), category: "Fuel", description: "Monthly fuel", amount: 170 },
      { id: uid(), date: monthsAgo(3), category: "Fuel", description: "Monthly fuel", amount: 158 },
      { id: uid(), date: monthsAgo(3), category: "Insurance", description: "6-month premium", amount: 640 },
      { id: uid(), date: monthsAgo(2), category: "Fuel", description: "Monthly fuel", amount: 162 },
      { id: uid(), date: monthsAgo(2), category: "Maintenance", description: "Rotation + alignment", amount: 130 },
      { id: uid(), date: monthsAgo(1), category: "Registration", description: "Annual registration", amount: 210 },
      { id: uid(), date: monthsAgo(1), category: "Fuel", description: "Monthly fuel", amount: 160 },
    ];
    v2.reminders = [
      { id: uid(), name: "Tire rotation", intervalMonths: 6, intervalMiles: 7500, lastDate: monthsAgo(8), lastOdometer: 68000, notes: "" },
      { id: uid(), name: "Oil change", intervalMonths: 12, intervalMiles: 10000, lastDate: monthsAgo(4), lastOdometer: 70400, notes: "Dealer service" },
      { id: uid(), name: "Registration renewal", intervalMonths: 12, intervalMiles: 0, lastDate: daysAgo(340), lastOdometer: "", notes: "" },
    ];

    const v3 = emptyVehicle();
    Object.assign(v3, {
      name: "Project Trailblazer",
      make: "Jeep",
      model: "Wrangler Rubicon",
      year: 2021,
      mileage: 41200,
      notes: "Built for overlanding. Next up: rock sliders.",
    });
    v3.maintenance = [
      { id: uid(), date: monthsAgo(2), description: "Differential fluid change, front and rear", cost: 260, odometer: 39800 },
      { id: uid(), date: monthsAgo(1), description: "New brake pads, rear axle", cost: 310, odometer: 40600 },
    ];
    v3.modifications = [
      { id: uid(), date: monthsAgo(5), description: "2.5in lift kit with adjustable control arms", cost: 1900, odometer: 38400 },
      { id: uid(), date: monthsAgo(3), description: "35in all-terrain tires + beadlock wheels", cost: 3200, odometer: 39500 },
      { id: uid(), date: monthsAgo(1), description: "Winch and skid plate package", cost: 1600, odometer: 40800 },
    ];
    v3.expenses = [
      { id: uid(), date: monthsAgo(5), category: "Modification", description: "Lift kit", amount: 1900 },
      { id: uid(), date: monthsAgo(4), category: "Fuel", description: "Monthly fuel", amount: 280 },
      { id: uid(), date: monthsAgo(3), category: "Modification", description: "Tires and wheels", amount: 3200 },
      { id: uid(), date: monthsAgo(3), category: "Insurance", description: "Off-road coverage", amount: 540 },
      { id: uid(), date: monthsAgo(2), category: "Maintenance", description: "Diff fluid change", amount: 260 },
      { id: uid(), date: monthsAgo(2), category: "Fuel", description: "Monthly fuel", amount: 270 },
      { id: uid(), date: monthsAgo(1), category: "Maintenance", description: "Rear brake pads", amount: 310 },
      { id: uid(), date: monthsAgo(1), category: "Modification", description: "Winch + skids", amount: 1600 },
      { id: uid(), date: monthsAgo(1), category: "Fuel", description: "Monthly fuel", amount: 265 },
    ];
    v3.reminders = [
      { id: uid(), name: "Oil change", intervalMonths: 6, intervalMiles: 5000, lastDate: monthsAgo(1), lastOdometer: 40600, notes: "" },
      { id: uid(), name: "Brake fluid bleed", intervalMonths: 24, intervalMiles: 30000, lastDate: "", lastOdometer: "", notes: "Off-road use: shorten interval" },
    ];

    return { vehicles: [v1, v2, v3] };
  }

  window.GarageStorage = {
    STORAGE_KEY,
    CATEGORY_COLORS,
    uid,
    emptyVehicle,
    load,
    save,
    demoData,
  };
})();
