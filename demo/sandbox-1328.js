/**
 * Imperium Fractum — Standalone 1328 Western Europe Mini-Sandbox (Open Browser Demo)
 *
 * Demonstrates the core non-mana causal design pillars in pure client-side JS:
 *  - Two historical taxes only: Direct Hearth Tax (fouage) & Indirect Customs/Excise (tonlieu)
 *  - One unified land + river + sea logistics & trade graph (real transit days, zero teleport)
 *  - Seasonal agricultural & campaign cycle (Spring -> Summer -> Autumn -> Winter)
 *  - Fog of War scouting toggle (structural peacetime traffic stays alive; distant enemy hosts hidden)
 *  - Living wall-clock ambient world (barges, Northern Cogs, Med Cochas, highway carriages)
 */

const SEASONS = [
  { name: "Spring", month: "April", harvestMult: 0.92, marchMult: 1.0, groundTint: "#74864a", fieldTint: "#8c9c4e" },
  { name: "Summer", month: "July", harvestMult: 1.05, marchMult: 0.92, groundTint: "#677c43", fieldTint: "#a2a952" },
  { name: "Autumn", month: "October", harvestMult: 1.24, marchMult: 1.04, groundTint: "#7b7a44", fieldTint: "#c8a349" },
  { name: "Winter", month: "January", harvestMult: 0.62, marchMult: 1.42, groundTint: "#7f8783", fieldTint: "#9fa7a3" },
];

const REALMS = {
  france: {
    id: "france",
    name: "Kingdom of France",
    short: "France",
    color: "#365f9e",
    badge: "#e5c158",
    treasury: 1450,
    hearthTax: 0.24,
    customsTax: 0.14,
  },
  england: {
    id: "england",
    name: "Kingdom of England",
    short: "England",
    color: "#a83838",
    badge: "#f1cf74",
    treasury: 1180,
    hearthTax: 0.22,
    customsTax: 0.16,
  },
  flanders: {
    id: "flanders",
    name: "County of Flanders",
    short: "Flanders",
    color: "#c29a3b",
    badge: "#181a1f",
    treasury: 980,
    hearthTax: 0.18,
    customsTax: 0.12,
  },
  venice: {
    id: "venice",
    name: "Republic of Venice",
    short: "Venice",
    color: "#9a3346",
    badge: "#f4cf6e",
    treasury: 1320,
    hearthTax: 0.16,
    customsTax: 0.15,
  },
};

// Normalized canvas coordinates (0..1 x 0..1) representing stylized 1328 Western Europe
const INITIAL_PROVINCES = [
  { id: "england", name: "London & Kent", x: 0.27, y: 0.21, owner: "england", hearths: 64000, tradeWeight: 1.15, fort: 2, loyalty: 78, port: "north", regime: "Pasture & Wool" },
  { id: "normandy", name: "Rouen & Normandy", x: 0.30, y: 0.39, owner: "france", hearths: 58000, tradeWeight: 1.05, fort: 2, loyalty: 74, port: "north", regime: "Bocage & Cider" },
  { id: "flanders", name: "Bruges & Ghent", x: 0.45, y: 0.26, owner: "flanders", hearths: 76000, tradeWeight: 1.55, fort: 3, loyalty: 71, port: "north", regime: "Cloth Burghs & Polders" },
  { id: "paris", name: "Paris (Île-de-France)", x: 0.41, y: 0.45, owner: "france", hearths: 98000, tradeWeight: 1.38, fort: 3, loyalty: 82, port: null, regime: "Open-Field Furlongs" },
  { id: "aquitaine", name: "Bordeaux & Aquitaine", x: 0.23, y: 0.69, owner: "england", hearths: 51000, tradeWeight: 1.12, fort: 2, loyalty: 68, port: "north", regime: "Claret Vineyards" },
  { id: "champagne", name: "Troyes & Champagne", x: 0.53, y: 0.47, owner: "france", hearths: 49000, tradeWeight: 1.24, fort: 2, loyalty: 76, port: null, regime: "Fair Towns & Grain" },
  { id: "burgundy", name: "Dijon & Burgundy", x: 0.55, y: 0.62, owner: "france", hearths: 54000, tradeWeight: 1.02, fort: 2, loyalty: 75, port: null, regime: "Vineyards & Timber" },
  { id: "rhineland", name: "Cologne & Mainz", x: 0.64, y: 0.32, owner: "flanders", hearths: 69000, tradeWeight: 1.34, fort: 3, loyalty: 77, port: null, regime: "Rhine Toll Castles" },
  { id: "lombardy", name: "Milan & Po Valley", x: 0.72, y: 0.69, owner: "venice", hearths: 81000, tradeWeight: 1.42, fort: 3, loyalty: 73, port: null, regime: "Irrigated Po Plains" },
  { id: "venice", name: "Venice & Lagoon", x: 0.85, y: 0.71, owner: "venice", hearths: 74000, tradeWeight: 1.65, fort: 3, loyalty: 84, port: "med", regime: "Adriatic Arsenal & Sea" },
];

// One unified logistics & trade graph: road, river, sea
const ROUTES = [
  { a: "england", b: "flanders", kind: "sea", days: 4, hull: "cog", curve: -0.05 },
  { a: "england", b: "normandy", kind: "sea", days: 3, hull: "cog", curve: -0.04 },
  { a: "england", b: "aquitaine", kind: "sea", days: 9, hull: "cog", curve: -0.14 },
  { a: "normandy", b: "flanders", kind: "sea", days: 5, hull: "cog", curve: -0.04 },
  { a: "normandy", b: "paris", kind: "river", days: 4, river: "Seine", curve: 0.035 },
  { a: "paris", b: "champagne", kind: "river", days: 4, river: "Seine", curve: -0.025 },
  { a: "paris", b: "flanders", kind: "road", days: 6, curve: -0.02 },
  { a: "paris", b: "aquitaine", kind: "road", days: 11, curve: 0.05 },
  { a: "paris", b: "burgundy", kind: "road", days: 7, curve: 0.03 },
  { a: "flanders", b: "rhineland", kind: "road", days: 6, curve: -0.03 },
  { a: "champagne", b: "rhineland", kind: "road", days: 6, curve: 0.02 },
  { a: "champagne", b: "burgundy", kind: "road", days: 5, curve: 0.02 },
  { a: "rhineland", b: "lombardy", kind: "road", days: 12, curve: 0.06 },
  { a: "burgundy", b: "lombardy", kind: "road", days: 9, curve: 0.04 },
  { a: "lombardy", b: "venice", kind: "river", days: 4, river: "Po", curve: 0.03 },
  { a: "venice", b: "aquitaine", kind: "sea", days: 16, hull: "cocha", curve: 0.24 },
];

function quadPoint(ax, ay, cx, cy, bx, by, t) {
  const mt = 1 - t;
  return {
    x: mt * mt * ax + 2 * mt * t * cx + t * t * bx,
    y: mt * mt * ay + 2 * mt * t * cy + t * t * by,
  };
}

function quadTangent(ax, ay, cx, cy, bx, by, t) {
  const dx = 2 * (1 - t) * (cx - ax) + 2 * t * (bx - cx);
  const dy = 2 * (1 - t) * (cy - ay) + 2 * t * (by - cy);
  return Math.atan2(dy, dx);
}

function routeControl(pa, pb, curve) {
  const mx = (pa.x + pb.x) * 0.5;
  const my = (pa.y + pb.y) * 0.5;
  const dx = pb.x - pa.x;
  const dy = pb.y - pa.y;
  return { x: mx - dy * curve * 2.2, y: my + dx * curve * 2.2 };
}

export function initSandbox1328() {
  const canvas = document.getElementById("sandboxCanvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const realmSelect = document.getElementById("sandboxRealm");
  const hearthSlider = document.getElementById("hearthTaxSlider");
  const customsSlider = document.getElementById("customsTaxSlider");
  const hearthOut = document.getElementById("hearthTaxOut");
  const customsOut = document.getElementById("customsTaxOut");
  const fogBtn = document.getElementById("fogToggleBtn");
  const pauseBtn = document.getElementById("pauseToggleBtn");
  const stepBtn = document.getElementById("stepSeasonBtn");
  const raiseBtn = document.getElementById("raiseHostBtn");
  const resetBtn = document.getElementById("resetSandboxBtn");

  const hudDate = document.getElementById("hudDate");
  const hudTreasury = document.getElementById("hudTreasury");
  const hudMode = document.getElementById("hudClockState");
  const ledgerHearth = document.getElementById("ledgerHearth");
  const ledgerCustoms = document.getElementById("ledgerCustoms");
  const ledgerUpkeep = document.getElementById("ledgerUpkeep");
  const ledgerLoyalty = document.getElementById("ledgerLoyalty");
  const provTitle = document.getElementById("provTitle");
  const provDetails = document.getElementById("provDetails");
  const chronicleList = document.getElementById("chronicleLog");

  const state = {
    year: 1328,
    seasonIdx: 0,
    playerRealm: "france",
    fogEnabled: true,
    paused: true,
    selectedProv: "paris",
    selectedArmyId: "fr_royal",
    realms: {},
    provinces: [],
    armies: [],
    ambient: [],
    log: [],
    wallTime: 0,
    simTickAcc: 0,
  };

  function pushLog(msg) {
    state.log.unshift(`[${SEASONS[state.seasonIdx].month} ${state.year}] ${msg}`);
    if (state.log.length > 10) state.log.pop();
    renderLog();
  }

  function renderLog() {
    if (!chronicleList) return;
    chronicleList.replaceChildren();
    for (const line of state.log) {
      const li = document.createElement("li");
      li.textContent = line;
      chronicleList.appendChild(li);
    }
  }

  function buildAmbientAgents() {
    const items = [];
    ROUTES.forEach((route, rIdx) => {
      const count = route.kind === "sea" ? 3 : 2;
      for (let i = 0; i < count; i++) {
        items.push({
          routeIdx: rIdx,
          kind: route.kind,
          hull: route.hull || route.kind,
          phase: (i / count + rIdx * 0.17) % 1,
          dir: i % 2 === 0 ? 1 : -1,
          speed: route.kind === "sea" ? 0.042 : route.kind === "river" ? 0.056 : 0.068,
        });
      }
    });
    return items;
  }

  function resetState(keepRealm = false) {
    const prevRealm = keepRealm ? state.playerRealm : "france";
    state.year = 1328;
    state.seasonIdx = 0;
    state.simTickAcc = 0;
    state.playerRealm = prevRealm;
    state.realms = JSON.parse(JSON.stringify(REALMS));
    state.provinces = INITIAL_PROVINCES.map((p) => ({ ...p }));
    state.armies = [
      { id: "fr_royal", owner: "france", name: "Royal Oriflamme Host", prov: "paris", men: 1800, supply: 100, dest: null, progress: 0, daysTotal: 0 },
      { id: "en_exped", owner: "england", name: "Kentish Expedition", prov: "england", men: 1450, supply: 100, dest: null, progress: 0, daysTotal: 0 },
      { id: "fl_militia", owner: "flanders", name: "Flemish Guild Levy", prov: "flanders", men: 1200, supply: 100, dest: null, progress: 0, daysTotal: 0 },
      { id: "vn_condotta", owner: "venice", name: "Terraferma Condotta", prov: "venice", men: 1300, supply: 100, dest: null, progress: 0, daysTotal: 0 },
    ];
    const startProv = state.provinces.find((p) => p.owner === prevRealm) || state.provinces[0];
    state.selectedProv = startProv.id;
    const myArmy = state.armies.find((a) => a.owner === prevRealm);
    state.selectedArmyId = myArmy ? myArmy.id : null;
    state.ambient = buildAmbientAgents();
    state.log = [];
    pushLog(`Court of ${state.realms[prevRealm].name} opens. Calendar paused — ambient trade continues flowing.`);
    syncSliders();
    updateUI();
  }

  function getProvince(id) {
    return state.provinces.find((p) => p.id === id);
  }

  function getRouteBetween(a, b) {
    return ROUTES.find((r) => (r.a === a && r.b === b) || (r.a === b && r.b === a));
  }

  function getSightedSet() {
    if (!state.fogEnabled) {
      return new Set(state.provinces.map((p) => p.id));
    }
    const owned = new Set(state.provinces.filter((p) => p.owner === state.playerRealm).map((p) => p.id));
    for (const army of state.armies) {
      if (army.owner === state.playerRealm) owned.add(army.prov);
    }
    const sighted = new Set(owned);
    for (const r of ROUTES) {
      if (owned.has(r.a)) sighted.add(r.b);
      if (owned.has(r.b)) sighted.add(r.a);
    }
    return sighted;
  }

  function computeEconomics(realmId) {
    const realm = state.realms[realmId];
    const season = SEASONS[state.seasonIdx];
    const owned = state.provinces.filter((p) => p.owner === realmId);

    // Direct Hearth Tax: scales with hearths, loyalty compliance & season
    let hearthIncome = 0;
    let avgLoyalty = 0;
    for (const p of owned) {
      const compliance = Math.max(0.35, Math.min(1.05, p.loyalty / 85));
      hearthIncome += (p.hearths / 1000) * realm.hearthTax * 13.5 * compliance * season.harvestMult;
      avgLoyalty += p.loyalty;
    }
    avgLoyalty = owned.length ? avgLoyalty / owned.length : 0;

    // Indirect Customs / Excise: flows along active connected trade corridors, dampened by high customs rate (Laffer friction)
    const ownedIds = new Set(owned.map((p) => p.id));
    let customsIncome = 0;
    for (const r of ROUTES) {
      if (!ownedIds.has(r.a) && !ownedIds.has(r.b)) continue;
      const pa = getProvince(r.a);
      const pb = getProvince(r.b);
      const baseVolume = (pa.tradeWeight + pb.tradeWeight) * (r.kind === "sea" ? 420 : r.kind === "river" ? 340 : 250);
      const lafferDamp = Math.max(0.25, 1 - realm.customsTax * 1.45);
      const share = ownedIds.has(r.a) && ownedIds.has(r.b) ? 1.0 : 0.55;
      customsIncome += baseVolume * lafferDamp * realm.customsTax * share * (0.85 + 0.15 * season.harvestMult);
    }

    // Feudal host upkeep (wages + baggage supply draw)
    const hosts = state.armies.filter((a) => a.owner === realmId);
    let upkeep = 0;
    for (const a of hosts) {
      const marchExtra = a.dest ? 1.35 : 1.0;
      upkeep += (a.men / 100) * 14.5 * marchExtra;
    }

    return {
      hearthIncome: Math.round(hearthIncome),
      customsIncome: Math.round(customsIncome),
      upkeep: Math.round(upkeep),
      net: Math.round(hearthIncome + customsIncome - upkeep),
      avgLoyalty: Math.round(avgLoyalty),
    };
  }

  // One displayed season is seven simulated days, so a 4-day march finishes inside
  // the season and an 11-day march is still travelling when the season turns.
  const DAYS_PER_SEASON = 7;
  const SEASON_SECONDS = 4.2;

  function arriveArmy(a) {
    const arrivedProv = getProvince(a.dest);
    a.prov = a.dest;
    a.dest = null;
    a.progress = 0;
    a.daysTotal = 0;
    a.daysTravelled = 0;
    if (a.owner === state.playerRealm && arrivedProv) {
      pushLog(`${a.name} (${a.men} men) arrived in ${arrivedProv.name} via supply corridor.`);
    }
  }

  // Playback moves armies through the season, but arrivals are settled only when
  // the season changes, after fiscal accounts are computed. Manual stepping does
  // the same. Every march therefore consumes exactly DAYS_PER_SEASON days per season.
  function moveArmy(a, days) {
    const total = Math.max(1, a.daysTotal || 1);
    a.daysTravelled = (a.daysTravelled || 0) + days;
    a.progress = Math.min(1, a.daysTravelled / total);
  }

  function animateMarches(days) {
    for (const a of state.armies) {
      if (!a.dest) continue;
      const elapsed = a.seasonDays || 0;
      const next = Math.min(DAYS_PER_SEASON, elapsed + days);
      a.seasonDays = next;
      moveArmy(a, next - elapsed);
    }
  }

  function settleMarches() {
    for (const a of state.armies) {
      if (!a.dest) continue;
      const total = Math.max(1, a.daysTotal || 1);
      const remaining = Math.max(0, DAYS_PER_SEASON - (a.seasonDays || 0));
      a.seasonDays = 0;
      moveArmy(a, remaining);
      if (a.daysTravelled + 1e-9 >= total) arriveArmy(a);
    }
  }

  function advanceSeason() {
    state.seasonIdx = (state.seasonIdx + 1) % SEASONS.length;
    // Winter is January, the first month of the next calendar year.
    if (SEASONS[state.seasonIdx].month === "January") state.year += 1;
    const season = SEASONS[state.seasonIdx];

    // Snapshot the player's books before loyalty drift or march arrival can change them.
    const playerBefore = state.realms[state.playerRealm].treasury;
    const playerEcon = computeEconomics(state.playerRealm);

    // Update each realm treasury & province loyalty causally
    for (const rId of Object.keys(state.realms)) {
      const r = state.realms[rId];
      const econ = rId === state.playerRealm ? playerEcon : computeEconomics(rId);
      r.treasury = Math.max(-500, r.treasury + econ.net);
      for (const p of state.provinces) {
        if (p.owner !== rId) continue;
        const taxStrain = (r.hearthTax - 0.22) * 26 + (r.customsTax - 0.18) * 14;
        const drift = -taxStrain + (season.harvestMult > 1 ? 1.4 : -0.6);
        p.loyalty = Math.max(20, Math.min(98, p.loyalty + drift));
      }
    }

    // Finish only the part of this season that playback has not already advanced.
    settleMarches();
    state.simTickAcc = 0;

    const playerAfter = state.realms[state.playerRealm].treasury;
    const applied = playerAfter - playerBefore;
    pushLog(`${season.name} fiscal turn: +${playerEcon.hearthIncome} lt hearth, +${playerEcon.customsIncome} lt customs, -${playerEcon.upkeep} lt upkeep (treasury ${applied >= 0 ? "+" : ""}${applied} lt).`);
    updateUI();
  }

  function syncSliders() {
    const r = state.realms[state.playerRealm];
    if (hearthSlider) hearthSlider.value = String(Math.round(r.hearthTax * 100));
    if (customsSlider) customsSlider.value = String(Math.round(r.customsTax * 100));
    if (hearthOut) hearthOut.textContent = `${Math.round(r.hearthTax * 100)}%`;
    if (customsOut) customsOut.textContent = `${Math.round(r.customsTax * 100)}%`;
    if (realmSelect) realmSelect.value = state.playerRealm;
  }

  function updateUI() {
    const r = state.realms[state.playerRealm];
    const econ = computeEconomics(state.playerRealm);
    const season = SEASONS[state.seasonIdx];
    const sighted = getSightedSet();

    if (hudDate) hudDate.innerHTML = `<strong>${season.month} ${state.year}</strong> · ${season.name}`;
    if (hudTreasury) hudTreasury.innerHTML = `Treasury <strong>${r.treasury.toLocaleString()} lt</strong> (${econ.net >= 0 ? "+" : ""}${econ.net}/qtr)`;
    if (hudMode) hudMode.innerHTML = state.paused ? "<strong>PAUSED</strong> (ambient live)" : "<strong>RUNNING</strong>";

    if (ledgerHearth) ledgerHearth.textContent = `+${econ.hearthIncome} lt`;
    if (ledgerCustoms) ledgerCustoms.textContent = `+${econ.customsIncome} lt`;
    if (ledgerUpkeep) ledgerUpkeep.textContent = `-${econ.upkeep} lt`;
    if (ledgerLoyalty) ledgerLoyalty.textContent = `${econ.avgLoyalty}%`;

    const sel = getProvince(state.selectedProv);
    if (sel && provTitle && provDetails) {
      const isSeen = sighted.has(sel.id);
      const ownerName = state.realms[sel.owner]?.name || sel.owner;
      const localArmies = state.armies.filter((a) => a.prov === sel.id);
      const hostText = !isSeen
        ? "Unknown (under Fog of War)"
        : localArmies.length
          ? localArmies.map((a) => `${a.name} (${a.men.toLocaleString()} men)`).join(" · ")
          : "No field host present";
      provTitle.textContent = `${sel.name} — ${ownerName}`;
      provDetails.innerHTML = `
        <div><strong>Agrarian Regime:</strong> ${sel.regime}</div>
        <div><strong>Hearths:</strong> ${sel.hearths.toLocaleString()} · <strong>Fort:</strong> Tier ${sel.fort} · <strong>Loyalty:</strong> ${isSeen ? Math.round(sel.loyalty) + "%" : "Fogged (last-known)"}</div>
        <div><strong>Garrison / Field Host:</strong> ${hostText}</div>
        <div style="margin-top:0.35rem;color:var(--gold-bright);">Tip: Click an adjacent connected province to march your selected host along real road/river/sea edges.</div>
      `;
    }

    if (fogBtn) {
      fogBtn.setAttribute("aria-pressed", String(state.fogEnabled));
      fogBtn.textContent = state.fogEnabled ? "Fog of War: ON" : "Fog of War: OFF";
    }
    if (pauseBtn) {
      pauseBtn.setAttribute("aria-pressed", String(!state.paused));
      pauseBtn.textContent = state.paused ? "Play Sim" : "Pause Sim";
    }
  }

  // Click province to inspect or march selected player army along adjacent edge
  canvas.addEventListener("click", (evt) => {
    const rect = canvas.getBoundingClientRect();
    const nx = (evt.clientX - rect.left) / rect.width;
    const ny = (evt.clientY - rect.top) / rect.height;

    let hit = null;
    let bestD = 0.065;
    for (const p of state.provinces) {
      const d = Math.hypot(p.x - nx, p.y - ny);
      if (d < bestD) {
        bestD = d;
        hit = p;
      }
    }
    if (!hit) return;

    const myArmy = state.armies.find((a) => a.id === state.selectedArmyId && a.owner === state.playerRealm);
    if (myArmy && hit.id !== myArmy.prov) {
      const edge = getRouteBetween(myArmy.prov, hit.id);
      if (edge) {
        const season = SEASONS[state.seasonIdx];
        const days = Math.max(2, Math.round(edge.days * season.marchMult));
        myArmy.dest = hit.id;
        myArmy.progress = 0;
        myArmy.daysTotal = days;
        myArmy.daysTravelled = 0;
        myArmy.seasonDays = 0;
        pushLog(`Ordered ${myArmy.name} -> ${hit.name} via ${edge.kind} (${days} march days in ${season.name}).`);
      }
    }

    state.selectedProv = hit.id;
    updateUI();
  });

  realmSelect?.addEventListener("change", () => {
    state.playerRealm = realmSelect.value;
    resetState(true);
  });

  hearthSlider?.addEventListener("input", () => {
    const v = Number(hearthSlider.value) / 100;
    state.realms[state.playerRealm].hearthTax = v;
    if (hearthOut) hearthOut.textContent = `${hearthSlider.value}%`;
    updateUI();
  });

  customsSlider?.addEventListener("input", () => {
    const v = Number(customsSlider.value) / 100;
    state.realms[state.playerRealm].customsTax = v;
    if (customsOut) customsOut.textContent = `${customsSlider.value}%`;
    updateUI();
  });

  fogBtn?.addEventListener("click", () => {
    state.fogEnabled = !state.fogEnabled;
    pushLog(state.fogEnabled ? "Fog of War enabled: distant enemy armies concealed; structural trade keeps Europe alive." : "Fog of War lifted: full continental sight.");
    updateUI();
  });

  pauseBtn?.addEventListener("click", () => {
    state.paused = !state.paused;
    updateUI();
  });

  stepBtn?.addEventListener("click", () => {
    advanceSeason();
  });

  raiseBtn?.addEventListener("click", () => {
    const r = state.realms[state.playerRealm];
    const myArmy = state.armies.find((a) => a.owner === state.playerRealm);
    if (!myArmy) return;
    if (r.treasury < 180) {
      pushLog("Treasury too low (need 180 lt) to muster additional men-at-arms.");
      return;
    }
    r.treasury -= 180;
    myArmy.men += 350;
    pushLog(`Mustered +350 feudal retainers into ${myArmy.name} (-180 lt).`);
    updateUI();
  });

  resetBtn?.addEventListener("click", () => resetState(true));

  // Stylized landmass polygons (Europe + Britain) in normalized 0..1 space
  const LAND_CONTINENT = [
    [0.08, 0.96], [0.11, 0.62], [0.21, 0.56], [0.18, 0.44], [0.28, 0.34],
    [0.39, 0.28], [0.47, 0.16], [0.62, 0.12], [0.96, 0.10], [0.98, 0.88],
    [0.86, 0.85], [0.80, 0.72], [0.71, 0.76], [0.63, 0.84], [0.45, 0.86],
    [0.24, 0.92],
  ];
  const LAND_BRITAIN = [
    [0.14, 0.28], [0.17, 0.14], [0.29, 0.08], [0.35, 0.18], [0.32, 0.28], [0.21, 0.30],
  ];

  function drawPoly(pts, W, H) {
    ctx.beginPath();
    pts.forEach(([px, py], idx) => {
      if (idx === 0) ctx.moveTo(px * W, py * H);
      else ctx.lineTo(px * W, py * H);
    });
    ctx.closePath();
  }

  let lastTs = performance.now();
  function frame(now) {
    const dt = Math.min(0.05, (now - lastTs) / 1000);
    lastTs = now;
    // Ambient life ALWAYS runs smoothly on calm wall clock even when paused!
    state.wallTime += dt;

    if (!state.paused) {
      const previous = state.simTickAcc;
      state.simTickAcc = Math.min(SEASON_SECONDS, previous + dt);
      if (state.simTickAcc + 1e-9 >= SEASON_SECONDS) {
        advanceSeason();
      } else {
        animateMarches((state.simTickAcc - previous) * (DAYS_PER_SEASON / SEASON_SECONDS));
      }
    }

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const cw = Math.max(320, Math.floor(canvas.clientWidth * dpr));
    const ch = Math.max(200, Math.floor(canvas.clientHeight * dpr));
    if (canvas.width !== cw || canvas.height !== ch) {
      canvas.width = cw;
      canvas.height = ch;
    }

    const W = canvas.width;
    const H = canvas.height;
    const season = SEASONS[state.seasonIdx];
    const sighted = getSightedSet();

    // 1. Sea background + subtle rhumb lines
    const seaGrad = ctx.createLinearGradient(0, 0, W, H);
    seaGrad.addColorStop(0, "#24435c");
    seaGrad.addColorStop(0.55, "#1b364d");
    seaGrad.addColorStop(1, "#142a3d");
    ctx.fillStyle = seaGrad;
    ctx.fillRect(0, 0, W, H);

    ctx.strokeStyle = "rgba(240, 207, 133, 0.08)";
    ctx.lineWidth = 1;
    const compassX = W * 0.14;
    const compassY = H * 0.48;
    for (let i = 0; i < 16; i++) {
      const ang = (i / 16) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(compassX, compassY);
      ctx.lineTo(compassX + Math.cos(ang) * W, compassY + Math.sin(ang) * W);
      ctx.stroke();
    }

    // 2. Painterly parchment land relief
    ctx.save();
    for (const poly of [LAND_CONTINENT, LAND_BRITAIN]) {
      drawPoly(poly, W, H);
      ctx.fillStyle = season.groundTint;
      ctx.fill();
      ctx.lineWidth = Math.max(2, W * 0.004);
      ctx.strokeStyle = "rgba(218, 224, 196, 0.35)";
      ctx.stroke();
    }

    // Cultivated strip-furlong patches around provinces
    for (const p of state.provinces) {
      const px = p.x * W;
      const py = p.y * H;
      const r = W * 0.055;
      const rad = ctx.createRadialGradient(px, py, r * 0.12, px, py, r);
      rad.addColorStop(0, season.fieldTint + "88");
      rad.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = rad;
      ctx.beginPath();
      ctx.arc(px, py, r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // 3. Unified Logistics Graph (Sea lanes, Navigable Rivers, Highways)
    for (const r of ROUTES) {
      const pa = getProvince(r.a);
      const pb = getProvince(r.b);
      const ctrl = routeControl(pa, pb, r.curve);
      ctx.beginPath();
      ctx.moveTo(pa.x * W, pa.y * H);
      ctx.quadraticCurveTo(ctrl.x * W, ctrl.y * H, pb.x * W, pb.y * H);
      if (r.kind === "river") {
        ctx.strokeStyle = "#6bb5d8";
        ctx.lineWidth = Math.max(2.6, W * 0.0042);
        ctx.setLineDash([]);
      } else if (r.kind === "sea") {
        ctx.strokeStyle = "rgba(242, 207, 126, 0.24)";
        ctx.lineWidth = 1.4;
        ctx.setLineDash([5, 6]);
      } else {
        ctx.strokeStyle = "rgba(56, 42, 24, 0.52)";
        ctx.lineWidth = Math.max(1.6, W * 0.0022);
        ctx.setLineDash([]);
      }
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // 4. Living Ambient Vehicles (Always smooth on wall-clock: Cogs, Cochas, Barges, Carriages!)
    for (const ag of state.ambient) {
      const route = ROUTES[ag.routeIdx];
      const pa = getProvince(route.a);
      const pb = getProvince(route.b);
      const ctrl = routeControl(pa, pb, route.curve);
      const rawT = (ag.phase + state.wallTime * ag.speed) % 1;
      const t = ag.dir > 0 ? rawT : 1 - rawT;
      const pt = quadPoint(pa.x, pa.y, ctrl.x, ctrl.y, pb.x, pb.y, t);
      let ang = quadTangent(pa.x, pa.y, ctrl.x, ctrl.y, pb.x, pb.y, t);
      if (ag.dir < 0) ang += Math.PI;

      const x = pt.x * W;
      const y = pt.y * H;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(ang);

      if (route.kind === "sea") {
        // Trailing pale sea-foam V-wake
        ctx.strokeStyle = "rgba(232, 244, 248, 0.35)";
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(-4, 0);
        ctx.lineTo(-14, -4.5);
        ctx.moveTo(-4, 0);
        ctx.lineTo(-14, 4.5);
        ctx.stroke();

        // Hull + Square Cog Sail or Red-striped Lateen Cocha Sail
        ctx.fillStyle = route.hull === "cocha" ? "#8b5231" : "#624328";
        ctx.fillRect(-5, -2.5, 10, 5);
        ctx.fillStyle = route.hull === "cocha" ? "#f4e6d2" : "#ece2c8";
        ctx.beginPath();
        if (route.hull === "cocha") {
          ctx.moveTo(-2, -6);
          ctx.lineTo(5, 0);
          ctx.lineTo(-2, 6);
        } else {
          ctx.rect(-1.5, -5.5, 3.6, 11);
        }
        ctx.closePath();
        ctx.fill();
        if (route.hull === "cocha") {
          ctx.strokeStyle = "#b54242";
          ctx.lineWidth = 1;
          ctx.stroke();
        }
      } else if (route.kind === "river") {
        // River Barge
        ctx.fillStyle = "#533b24";
        ctx.fillRect(-5, -2.2, 10, 4.4);
        ctx.fillStyle = "#d9c9a3";
        ctx.fillRect(-2.5, -1.5, 4.5, 3);
      } else {
        // Covered linen-tilt Merchant Carriage + draft horse
        ctx.fillStyle = "#4d3520";
        ctx.fillRect(2.5, -1.2, 3.5, 2.4);
        ctx.fillStyle = "#eee5cf";
        ctx.fillRect(-4, -2.2, 6, 4.4);
      }
      ctx.restore();
    }

    // 5. Provinces (3-layer town discs, fog veil, selection gilt ring, labels)
    for (const p of state.provinces) {
      const px = p.x * W;
      const py = p.y * H;
      const isSeen = sighted.has(p.id);
      const isSelected = p.id === state.selectedProv;
      const realmCol = state.realms[p.owner]?.color || "#777";

      if (isSelected) {
        ctx.beginPath();
        ctx.arc(px, py, 19, 0, Math.PI * 2);
        ctx.strokeStyle = "#f2cf7e";
        ctx.lineWidth = 2.4;
        ctx.stroke();
      }

      // Walled town ring + realm enamel center
      ctx.beginPath();
      ctx.arc(px, py, 9 + p.fort * 1.4, 0, Math.PI * 2);
      ctx.fillStyle = isSeen ? "rgba(220, 208, 184, 0.92)" : "rgba(128, 126, 118, 0.72)";
      ctx.fill();
      ctx.lineWidth = 1.6;
      ctx.strokeStyle = "#2d261c";
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(px, py, 5.5, 0, Math.PI * 2);
      ctx.fillStyle = realmCol;
      ctx.fill();

      // Fog veil badge for unseen provinces
      if (!isSeen) {
        ctx.beginPath();
        ctx.arc(px, py, 24, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(18, 22, 28, 0.28)";
        ctx.fill();
      }

      // Crisp cartographic label
      ctx.font = `600 ${Math.max(10, Math.round(W * 0.013))}px Cinzel, Georgia, serif`;
      ctx.textAlign = "center";
      ctx.fillStyle = "rgba(10, 12, 16, 0.85)";
      ctx.fillText(p.name, px + 1, py + 25);
      ctx.fillStyle = isSelected ? "#f6dc96" : "#f0e8d6";
      ctx.fillText(p.name, px, py + 24);
    }

    // 6. Field Armies (respecting Fog of War!)
    for (const a of state.armies) {
      const origin = getProvince(a.prov);
      if (!origin) continue;
      if (a.owner !== state.playerRealm && !sighted.has(a.prov)) continue;

      let ax = origin.x * W + 16;
      let ay = origin.y * H - 12;

      if (a.dest) {
        const dest = getProvince(a.dest);
        const edge = getRouteBetween(a.prov, a.dest);
        if (dest && edge) {
          const ctrl = routeControl(origin, dest, edge.curve);
          // Draw order chevron arrow
          ctx.beginPath();
          ctx.moveTo(origin.x * W, origin.y * H);
          ctx.quadraticCurveTo(ctrl.x * W, ctrl.y * H, dest.x * W, dest.y * H);
          ctx.strokeStyle = "#f2cf7e";
          ctx.lineWidth = 2.6;
          ctx.stroke();

          const pt = quadPoint(origin.x, origin.y, ctrl.x, ctrl.y, dest.x, dest.y, a.progress);
          ax = pt.x * W;
          ay = pt.y * H;
        }
      }

      // Gentle paused living idle flutter
      const flutter = Math.sin(state.wallTime * 4.2 + ax * 0.05) * 1.4;
      const rCol = state.realms[a.owner]?.color || "#888";
      ctx.fillStyle = rCol;
      ctx.strokeStyle = "#f2cf7e";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.roundRect(ax - 15, ay - 10 + flutter * 0.4, 30, 17, 4);
      ctx.fill();
      ctx.stroke();

      ctx.font = `700 ${Math.max(9, Math.round(W * 0.011))}px "JetBrains Mono", monospace`;
      ctx.textAlign = "center";
      ctx.fillStyle = "#fff8e8";
      ctx.fillText((a.men / 1000).toFixed(1) + "k", ax, ay + 2 + flutter * 0.4);
    }

    requestAnimationFrame(frame);
  }

  resetState(false);
  requestAnimationFrame(frame);
}
