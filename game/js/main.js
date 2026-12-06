// The Sunrise Loaf — browser glue: input, walking, panels, save/resume.

import {
  ITEMS, SCENES, createState, interact, combineItems,
  chooseDialogue, objectiveOf, hintOf,
} from "./story.js";
import { paintScene, VIEW_W, VIEW_H } from "./scenes.js";
import { playSound, setMuted, isMuted } from "./audio.js";

const SAVE_KEY = "sunrise-loaf-save-v1";
const canvas = document.getElementById("scene");
const ctx = canvas.getContext("2d");
const els = {
  sceneTitle: document.getElementById("scene-title"),
  objective: document.getElementById("objective"),
  hoverLabel: document.getElementById("hover-label"),
  portrait: document.getElementById("portrait"),
  who: document.getElementById("dialogue-who"),
  text: document.getElementById("dialogue-text"),
  choices: document.getElementById("choices"),
  inventory: document.getElementById("inventory"),
  actionLine: document.getElementById("action-line"),
  ending: document.getElementById("ending"),
  endingText: document.getElementById("ending-text"),
  endingStats: document.getElementById("ending-stats"),
  journal: document.getElementById("journal-panel"),
  journalList: document.getElementById("journal-list"),
  sound: document.getElementById("btn-sound"),
};

let state = createState();
let verb = "use";
let selectedItem = null;
let hoverId = null;
let pipX = 652;
let pipTargetX = null;
let pendingAction = null;
let facing = 1;
let startedAt = Date.now();
let endingShown = false;

const PORTRAITS = {
  Bramble: ["B", "#2e4a6b"],
  Pip: ["P", "#b3402e"],
  Nib: ["N", "#7a8b99"],
};

// Small hand-drawn SVG icons for the inventory strip.
const ICONS = {
  spoon: '<ellipse cx="24" cy="11" rx="7" ry="9" fill="#c9973f"/><rect x="22" y="18" width="4.5" height="20" rx="2" fill="#8a5a24"/>',
  cup: '<path d="M10 12h24l-3 24H13z" fill="#aab2ba"/><path d="M34 17c7 0 7 10 0 10" fill="none" stroke="#7d8894" stroke-width="3.5"/><ellipse cx="22" cy="12" rx="12" ry="3.4" fill="#d7dde2"/>',
  crumb: '<path d="M8 28c0-10 8-17 16-17s15 7 15 15c0 6-4 9-9 9H15c-4 0-7-3-7-7z" fill="#d9a45e"/><circle cx="19" cy="22" r="2.4" fill="#b57f38"/><circle cx="28" cy="26" r="2" fill="#b57f38"/>',
  matches: '<rect x="8" y="14" width="30" height="20" rx="3" fill="#b3402e"/><rect x="8" y="22" width="30" height="5" fill="#f3e2bb"/><line x1="16" y1="14" x2="13" y2="4" stroke="#e8c98a" stroke-width="3.4"/><circle cx="13" cy="4" r="3.4" fill="#e2703a"/><line x1="27" y1="14" x2="26" y2="4" stroke="#e8c98a" stroke-width="3.4"/><circle cx="26" cy="4" r="3.4" fill="#e2703a"/>',
  coal: '<path d="M10 34l5-16 12-8 11 9 2 15z" fill="#22252a"/><path d="M17 20l9-6 5 8-8 5z" fill="#454d59"/><circle cx="24" cy="17" r="2" fill="#cfe0ea"/>',
  flour: '<path d="M13 38c-3-12 0-24 6-28h10c6 4 9 16 6 28z" fill="#e6d7b8"/><rect x="18" y="6" width="12" height="6" rx="2" fill="#c9b184"/><text x="24" y="29" font-size="8.5" text-anchor="middle" fill="#8a6a3a" font-weight="bold">FLOUR</text>',
  honey: '<rect x="13" y="13" width="22" height="26" rx="5" fill="#e8a13a"/><rect x="13" y="13" width="22" height="8" rx="4" fill="#f7c65c"/><rect x="17" y="6" width="14" height="8" rx="2.5" fill="#6d4423"/><rect x="17" y="25" width="14" height="9" rx="2" fill="#f3e2bb"/>',
  salt: '<path d="M14 38l4-24h12l4 24z" fill="#e8dcc0"/><path d="M18 14l6-7 6 7z" fill="#c9b184"/><circle cx="24" cy="27" r="5" fill="#ffffff"/>',
  water: '<path d="M10 12h24l-3 24H13z" fill="#aab2ba"/><path d="M12 17h20l-1.4 14H14z" fill="#7ab5d9"/><path d="M34 17c7 0 7 10 0 10" fill="none" stroke="#7d8894" stroke-width="3.5"/>',
  warmWater: '<path d="M10 16h24l-3 22H13z" fill="#aab2ba"/><path d="M12 21h20l-1.4 12H14z" fill="#e8a13a"/><path d="M18 12c-2-3 2-4 0-8M27 12c-2-3 2-4 0-8" fill="none" stroke="#f3e2bb" stroke-width="2.6" stroke-linecap="round"/>',
  dough: '<ellipse cx="24" cy="28" rx="16" ry="11" fill="#f0d9a0"/><ellipse cx="24" cy="23" rx="12" ry="7" fill="#f7e7bd"/><circle cx="18" cy="24" r="2" fill="#e2c98e"/><circle cx="29" cy="27" r="1.8" fill="#e2c98e"/>',
  loaf: '<path d="M7 32c0-11 8-19 17-19s17 8 17 19c0 4-3 6-7 6H14c-4 0-7-2-7-6z" fill="#c97e35"/><path d="M15 20c3 3 6 3 9 0M24 17c3 3 6 3 9 0" fill="none" stroke="#f0c078" stroke-width="3" stroke-linecap="round"/>',
};

function itemIcon(item) {
  return `<svg viewBox="0 0 48 48" aria-hidden="true">${ICONS[item] || ""}</svg>`;
}

function renderPanels() {
  els.sceneTitle.textContent = SCENES[state.scene].title;
  els.objective.textContent = objectiveOf(state);
  const [letter, color] = PORTRAITS[state.dialogue.who] || ["?", "#6d4423"];
  els.portrait.textContent = letter;
  els.portrait.style.background = color;
  els.who.textContent = state.dialogue.who;
  els.text.textContent = state.dialogue.text;
  els.choices.innerHTML = "";
  if (state.choices) {
    for (const choice of state.choices.list) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.textContent = choice.label;
      btn.addEventListener("click", () => {
        const result = chooseDialogue(state, state.choices.npc, choice.id);
        afterAction(result);
      });
      els.choices.appendChild(btn);
    }
  }
  els.inventory.innerHTML = "";
  for (const item of state.inv) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "inv-item" + (item === selectedItem ? " selected" : "");
    btn.title = `${ITEMS[item].name} — ${ITEMS[item].blurb}`;
    btn.innerHTML = `${itemIcon(item)}<span>${ITEMS[item].name}</span>`;
    btn.addEventListener("click", () => onInventoryClick(item));
    els.inventory.appendChild(btn);
  }
  if (state.inv.length === 0) {
    els.inventory.innerHTML = '<p style="color:#e8d3ac;font-style:italic;margin:8px 0">Empty pockets.</p>';
  }
  updateActionLine();
  if (state.ended && !endingShown) showEnding();
}

function updateActionLine(hoverName = null) {
  const verbWord = { look: "Look at", talk: "Talk to", use: "Use", take: "Take" }[verb];
  if (selectedItem && hoverName)
    els.actionLine.textContent = `Use ${ITEMS[selectedItem].name} on ${hoverName}`;
  else if (selectedItem)
    els.actionLine.textContent = `${ITEMS[selectedItem].name} selected — click a target, or another item to combine`;
  else if (hoverName)
    els.actionLine.textContent = `${verbWord} ${hoverName}`;
  else
    els.actionLine.textContent = verbWord;
}

function afterAction(result) {
  if (result && result.sound) playSound(result.sound);
  selectedItem = null;
  renderPanels();
}

function onInventoryClick(item) {
  playSound("click");
  if (selectedItem && selectedItem !== item) {
    const result = combineItems(state, selectedItem, item);
    afterAction(result);
    return;
  }
  selectedItem = selectedItem === item ? null : item;
  if (selectedItem) {
    state.dialogue = { who: "Pip", text: `${ITEMS[item].name}. ${ITEMS[item].blurb}` };
  }
  renderPanels();
}

function hotspotAt(x, y) {
  const spots = SCENES[state.scene].hotspots;
  for (let i = spots.length - 1; i >= 0; i--) {
    const s = spots[i];
    if (x >= s.x && x <= s.x + s.w && y >= s.y && y <= s.y + s.h) return s;
  }
  return null;
}

function canvasPoint(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) * (VIEW_W / rect.width),
    y: (event.clientY - rect.top) * (VIEW_H / rect.height),
    px: event.clientX - rect.left,
    py: event.clientY - rect.top,
  };
}

canvas.addEventListener("pointermove", (event) => {
  const p = canvasPoint(event);
  const spot = hotspotAt(p.x, p.y);
  hoverId = spot ? spot.id : null;
  if (spot) {
    els.hoverLabel.hidden = false;
    els.hoverLabel.textContent = spot.name;
    els.hoverLabel.style.left = `${p.px}px`;
    els.hoverLabel.style.top = `${p.py}px`;
    canvas.style.cursor = "pointer";
    updateActionLine(spot.name);
  } else {
    els.hoverLabel.hidden = true;
    updateActionLine();
  }
});
canvas.addEventListener("pointerleave", () => {
  hoverId = null;
  els.hoverLabel.hidden = true;
  updateActionLine();
});

canvas.addEventListener("click", (event) => {
  const p = canvasPoint(event);
  const spot = hotspotAt(p.x, p.y);
  if (!spot) {
    // Clicking open floor walks Pip there.
    pipTargetX = Math.max(90, Math.min(880, p.x));
    pendingAction = null;
    facing = pipTargetX >= pipX ? 1 : -1;
    return;
  }
  const item = selectedItem;
  const run = () => afterAction(interact(state, verb, spot.id, item));
  if (Math.abs(spot.walkX - pipX) > 26) {
    pipTargetX = spot.walkX;
    facing = pipTargetX >= pipX ? 1 : -1;
    pendingAction = run;
  } else {
    run();
  }
});

function setVerb(next) {
  verb = next;
  document.querySelectorAll("#verbs button").forEach((btn) =>
    btn.classList.toggle("active", btn.dataset.verb === verb));
  updateActionLine();
}
document.querySelectorAll("#verbs button").forEach((btn) =>
  btn.addEventListener("click", () => { playSound("click"); setVerb(btn.dataset.verb); }));

function showHint() {
  state.dialogue = { who: "Pip", text: hintOf(state) };
  playSound("talk");
  renderPanels();
}
function toggleJournal(force) {
  const show = force !== undefined ? force : els.journal.hidden;
  els.journal.hidden = !show;
  if (show) {
    els.journalList.innerHTML = state.journal.map((line) => `<li>${line}</li>`).join("");
  }
}
function saveGame() {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify({ state, pipX, startedAt }));
    state.dialogue = { who: "Pip", text: "Saved. The Dawnline will remember where I left off." };
  } catch {
    state.dialogue = { who: "Pip", text: "This browser would not keep a save. The story continues anyway." };
  }
  playSound("success");
  renderPanels();
}
function resumeGame() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) {
      state.dialogue = { who: "Pip", text: "No saved game yet — press Save (S) first." };
    } else {
      const saved = JSON.parse(raw);
      state = saved.state;
      pipX = saved.pipX || 652;
      startedAt = saved.startedAt || Date.now();
      endingShown = state.ended;
      els.ending.hidden = true;
      state.dialogue = { who: "Pip", text: "Back aboard the Dawnline, right where I left off." };
    }
  } catch {
    state.dialogue = { who: "Pip", text: "That save would not open. Starting fresh is still possible." };
  }
  toggleJournal(false);
  renderPanels();
}
function restartGame() {
  state = createState();
  selectedItem = null;
  pipX = 652;
  pipTargetX = null;
  pendingAction = null;
  startedAt = Date.now();
  endingShown = false;
  els.ending.hidden = true;
  toggleJournal(false);
  renderPanels();
}
function showEnding() {
  endingShown = true;
  const minutes = Math.max(1, Math.round((Date.now() - startedAt) / 60000));
  els.endingText.textContent =
    "The loaf is sliced as the sun clears the salt flats. Passengers wake to honey and warm crust, Bramble punches the first ticket of the day, and the Dawnline rolls into Brinewick as a proper train.";
  els.endingStats.textContent =
    `Finished in about ${minutes} minute${minutes === 1 ? "" : "s"} · ${state.actions} actions · ${state.hintsUsed} hint${state.hintsUsed === 1 ? "" : "s"} used`;
  els.ending.hidden = false;
}

document.getElementById("btn-hint").addEventListener("click", showHint);
document.getElementById("btn-journal").addEventListener("click", () => toggleJournal());
document.getElementById("btn-save").addEventListener("click", saveGame);
document.getElementById("btn-close-journal").addEventListener("click", () => toggleJournal(false));
document.getElementById("btn-resume").addEventListener("click", resumeGame);
document.getElementById("btn-restart").addEventListener("click", restartGame);
document.getElementById("btn-again").addEventListener("click", restartGame);
els.sound.addEventListener("click", () => {
  setMuted(!isMuted());
  els.sound.innerHTML = isMuted() ? "Sound off <kbd>M</kbd>" : "Sound on <kbd>M</kbd>";
  els.sound.setAttribute("aria-pressed", String(isMuted()));
  if (!isMuted()) playSound("click");
});

const keysDown = new Set();
window.addEventListener("keydown", (event) => {
  const key = event.key.toLowerCase();
  if (key === "1") setVerb("look");
  else if (key === "2") setVerb("talk");
  else if (key === "3") setVerb("use");
  else if (key === "4") setVerb("take");
  else if (key === "h") showHint();
  else if (key === "j") toggleJournal();
  else if (key === "s") saveGame();
  else if (key === "m") els.sound.click();
  else if (key === "escape") { toggleJournal(false); selectedItem = null; renderPanels(); }
  else if (key === "enter") {
    const spots = SCENES[state.scene].hotspots;
    const nearest = spots.reduce((best, s) =>
      Math.abs(s.walkX - pipX) < Math.abs(best.walkX - pipX) ? s : best, spots[0]);
    afterAction(interact(state, verb, nearest.id, selectedItem));
  } else if (key === "arrowleft" || key === "arrowright") {
    keysDown.add(key);
    event.preventDefault();
  }
});
window.addEventListener("keyup", (event) => keysDown.delete(event.key.toLowerCase()));

// Deterministic starting points for screenshots: each is a state a
// player reaches by playing, set up through the same puzzle logic.
function applyShotPreset(name) {
  const step = (v, id, item = null) => interact(state, v, id, item);
  if (name === "cover") {
    hoverId = "oven";
    return;
  }
  if (name === "pantry") {
    step("talk", "bramble");
    chooseDialogue(state, "bramble", "loaf");
    step("use", "counter");
    step("use", "pantryDoor");
    step("talk", "mouse");
    pipX = 640;
    hoverId = "mouse";
    return;
  }
  if (name === "tender") {
    step("talk", "bramble");
    chooseDialogue(state, "bramble", "loaf");
    chooseDialogue(state, "bramble", "matches");
    step("use", "pantryDoor");
    step("use", "tenderDoor");
    step("take", "coalPile");
    state.dialogue = { who: "Pip", text: "One perfect lump of coal, and the whole salt desert turning gold. Back to the oven." };
    pipX = 452;
    hoverId = "tank";
    return;
  }
  if (name === "ending") {
    step("talk", "bramble"); chooseDialogue(state, "bramble", "loaf");
    chooseDialogue(state, "bramble", "matches");
    step("use", "counter");
    step("use", "pantryDoor");
    step("take", "flourSack");
    step("use", "stool"); step("take", "honeyShelf");
    step("talk", "mouse"); chooseDialogue(state, "mouse", "mouseCrumb");
    step("take", "saltCrock");
    step("use", "tenderDoor");
    step("take", "coalPile");
    step("use", "tank", "cup");
    step("use", "pantryDoor2");
    step("use", "bakeryDoor");
    step("use", "oven", "coal");
    step("use", "oven", "matches");
    step("use", "oven", "water");
    step("use", "starter", "warmWater");
    step("use", "starter", "honey");
    step("use", "bowl", "flour");
    step("use", "bowl", "salt");
    step("use", "starter");
    step("use", "bowl", "spoon");
    step("use", "oven", "dough");
    step("use", "oven"); step("use", "oven");
    step("use", "bramble", "loaf");
    pipX = 640;
    facing = 1;
  }
}

const params = new URLSearchParams(location.search);
const shot = params.get("shot");
if (shot) applyShotPreset(shot);

let lastTime = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;
  let walking = false;
  if (keysDown.has("arrowleft")) { pipX -= 260 * dt; facing = -1; walking = true; pipTargetX = null; }
  if (keysDown.has("arrowright")) { pipX += 260 * dt; facing = 1; walking = true; pipTargetX = null; }
  if (pipTargetX !== null) {
    const dx = pipTargetX - pipX;
    if (Math.abs(dx) < 5) {
      pipX = pipTargetX;
      pipTargetX = null;
      if (pendingAction) { const run = pendingAction; pendingAction = null; run(); }
    } else {
      pipX += Math.sign(dx) * Math.min(Math.abs(dx), 330 * dt);
      walking = true;
    }
  }
  pipX = Math.max(70, Math.min(890, pipX));
  paintScene(ctx, state, now / 1000, hoverId, pipX, walking, facing);
  requestAnimationFrame(frame);
}

renderPanels();
requestAnimationFrame(frame);
