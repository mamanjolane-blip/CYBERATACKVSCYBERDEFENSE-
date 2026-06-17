// CYBERATTAQUE vs CYBERDÉFENSE — boucle de jeu MVP (solo local, IA passive en face)
const LEVELS = [1, 2, 3, 4, 5];
const SUCCESS_RATE = [0.6, 0.7, 0.8, 0.85, 0.9];

const EQUIP = {
  miner: { name: "Mineur Bitcoin", cost: [500, 5000, 20000, 45000, 80000], income: [15, 150, 600, 1300, 2500], heat: [1, 2, 4, 7, 10] },
  gpu: { name: "GPU Normal", cost: [300, 3000, 12000, 30000, 60000], boost: [0.2, 0.4, 0.6, 0.8, 1.0], heat: [1, 2, 4, 7, 10] },
  quantum: { name: "GPU Quantique", cost: [15000, 40000, 90000, 180000, 350000], compute: [1, 3, 7, 15, 30], heat: [2, 4, 8, 14, 20] },
  bot: { name: "Bot", cost: [200, 1500, 6000, 18000, 50000], heat: [0, 1, 2, 3, 4] },
};

const ENERGY = {
  solar: { name: "Panneaux Solaires", cost: 1500, income: 50 },
  wind: { name: "Éoliennes", cost: 6000, income: 200 },
  dam: { name: "Barrage", cost: 30000, income: 1000 },
  nuclear: { name: "Centrale Nucléaire", cost: 180000, income: 6000 },
};

const SCANNER_COST = 50000;
const RAIDS_TO_WIN = 3;

let S = {
  faction: null,
  baseType: null,
  money: 0,
  heat: 0,
  coolingCapacity: 0,
  units: [], // {type, level}
  energyBuildings: [],
  shopsSecured: 5,
  aiGauge: 0,
  detection: 0,
  scannerBought: false,
  raids: 0,
  gameOver: false,
};

function logMsg(msg) {
  const el = document.getElementById("log");
  if (!el) return;
  const line = document.createElement("div");
  line.textContent = msg;
  el.prepend(line);
  while (el.children.length > 40) el.removeChild(el.lastChild);
}

function chooseFaction(f) {
  S.faction = f;
  S.money = f === "attack" ? 2000 : 5000;
  document.getElementById("faction-select").classList.add("hidden");
  if (f === "attack") {
    document.getElementById("base-select").classList.remove("hidden");
  } else {
    document.getElementById("game").classList.remove("hidden");
    renderAll();
    startLoop();
  }
}

function chooseBase(type) {
  if (type === "bunker" && S.money < 10000) { logMsg("Pas assez d'argent pour le bunker ($10 000)."); return; }
  S.baseType = type;
  if (type === "bunker") S.money -= 10000;
  S.coolingCapacity = type === "sewers" ? 20 : 10;
  document.getElementById("base-select").classList.add("hidden");
  document.getElementById("game").classList.remove("hidden");
  logMsg(`Base choisie: ${type === "sewers" ? "Égouts" : "Bunker"}.`);
  renderAll();
  startLoop();
}

function buyUnit(type, level) {
  const def = EQUIP[type];
  const cost = def.cost[level - 1];
  if (S.money < cost) { logMsg(`Pas assez d'argent pour ${def.name} niv.${level} ($${cost}).`); return; }
  S.money -= cost;
  S.units.push({ type, level });
  logMsg(`Achat: ${def.name} niveau ${level} (-$${cost}).`);
  renderAll();
}

function buyEnergy(key) {
  const def = ENERGY[key];
  if (S.money < def.cost) { logMsg(`Pas assez d'argent pour ${def.name} ($${def.cost}).`); return; }
  S.money -= def.cost;
  S.energyBuildings.push(key);
  logMsg(`Construction: ${def.name} (-$${def.cost}).`);
  renderAll();
}

function secureShop() {
  const cost = 2000;
  if (S.money < cost) { logMsg("Pas assez d'argent pour sécuriser un commerce."); return; }
  S.money -= cost;
  S.shopsSecured++;
  logMsg(`Commerce sécurisé (+$10/min). Total: ${S.shopsSecured}.`);
  renderAll();
}

function buyScanner() {
  if (S.money < SCANNER_COST) { logMsg(`Scanner Thermique: $${SCANNER_COST} requis.`); return; }
  S.money -= SCANNER_COST;
  S.scannerBought = true;
  logMsg("Scanner Thermique débloqué.");
  renderAll();
}

function launchRaid() {
  if (!S.scannerBought || S.detection < 100) { logMsg("Détection insuffisante pour lancer un raid."); return; }
  S.raids++;
  S.detection = 0;
  logMsg(`Raid réussi ! (${S.raids}/${RAIDS_TO_WIN})`);
  if (S.raids >= RAIDS_TO_WIN) endGame("defense");
  renderAll();
}

function tickAttack() {
  let totalHeat = 0, gpuBoost = 0, computeSum = 0, botLvl5 = 0;
  for (const u of S.units) {
    if (u.type === "gpu") gpuBoost += EQUIP.gpu.boost[u.level - 1];
    if (u.type === "bot" && u.level === 5) botLvl5++;
  }
  for (const u of S.units) {
    const def = EQUIP[u.type];
    totalHeat += def.heat[u.level - 1];
    const overheated = totalHeat > S.coolingCapacity;
    let failChance = 1 - SUCCESS_RATE[u.level - 1];
    if (S.baseType === "sewers") failChance += 0.15;
    if (overheated) failChance += 0.2;
    const failed = Math.random() < failChance;
    if (failed) {
      logMsg(`${def.name} niv.${u.level} a planté/surchauffé.`);
      continue;
    }
    if (u.type === "miner") S.money += def.income[u.level - 1] * (1 + gpuBoost);
    if (u.type === "quantum") computeSum += def.compute[u.level - 1];
  }
  S.heat = totalHeat;
  S.detection = Math.min(100, S.detection + Math.max(0, totalHeat - S.coolingCapacity) * 2);
  S.aiGauge = Math.min(100, S.aiGauge + computeSum * botLvl5 * 0.05);
  if (S.aiGauge >= 100) endGame("attack");
}

function tickDefense() {
  let income = S.shopsSecured * 10;
  for (const k of S.energyBuildings) income += ENERGY[k].income;
  S.money += income;
}

function tick() {
  if (S.gameOver) return;
  if (S.faction === "attack") tickAttack();
  else tickDefense();
  renderAll();
}

function startLoop() {
  setInterval(tick, 3000);
}

function endGame(winner) {
  S.gameOver = true;
  logMsg(winner === "attack" ? T("win_attack") : T("win_defense"));
  document.getElementById("gameover").textContent = winner === "attack" ? T("win_attack") : T("win_defense");
  document.getElementById("gameover").classList.remove("hidden");
}

function levelButtons(type) {
  return LEVELS.map((lvl) => `<button onclick="buyUnit('${type}',${lvl})">${T("level")}${lvl} $${EQUIP[type].cost[lvl - 1]} (${Math.round(SUCCESS_RATE[lvl - 1] * 100)}%)</button>`).join("");
}

function renderAll() {
  document.getElementById("money").textContent = `${T("money")}: $${Math.floor(S.money)}`;
  if (S.faction === "attack") {
    document.getElementById("attack-panel").classList.remove("hidden");
    document.getElementById("defense-panel").classList.add("hidden");
    document.getElementById("heat").textContent = `${T("heat")}: ${S.heat} / ${T("cooling")}: ${S.coolingCapacity}`;
    document.getElementById("ai-gauge").textContent = `${T("aiGauge")}: ${S.aiGauge.toFixed(1)}%`;
    document.getElementById("detection").textContent = `Détection Cyberdéfense: ${S.detection.toFixed(0)}%`;
    document.getElementById("units").innerHTML = S.units.map((u) => `${EQUIP[u.type].name} niv.${u.level}`).join(" | ");
    document.getElementById("market-attack").innerHTML = Object.keys(EQUIP).map((t) => `<div><b>${EQUIP[t].name}</b> ${levelButtons(t)}</div>`).join("");
  } else if (S.faction === "defense") {
    document.getElementById("defense-panel").classList.remove("hidden");
    document.getElementById("attack-panel").classList.add("hidden");
    document.getElementById("shops").textContent = `Commerces sécurisés: ${S.shopsSecured} (+$${S.shopsSecured * 10}/min)`;
    document.getElementById("energy-list").textContent = `Bâtiments énergie: ${S.energyBuildings.map((k) => ENERGY[k].name).join(", ") || "aucun"}`;
    document.getElementById("scanner-status").textContent = S.scannerBought ? "Scanner Thermique: actif" : "Scanner Thermique: non acheté";
    document.getElementById("raids").textContent = `Raids réussis: ${S.raids}/${RAIDS_TO_WIN}`;
  }
}
