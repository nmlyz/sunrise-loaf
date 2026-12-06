// The Sunrise Loaf — hand-painted canvas scenes.
// Every backdrop, character and prop is drawn with code; no images.

import { SCENES } from "./story.js";

export const VIEW_W = 960;
export const VIEW_H = 540;
const FLOOR_Y = 452;

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
function fill(ctx, color, x, y, w, h, r = 0) {
  ctx.fillStyle = color;
  if (r > 0) { rr(ctx, x, y, w, h, r); ctx.fill(); }
  else ctx.fillRect(x, y, w, h);
}
function circle(ctx, color, x, y, r) {
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
}
function ellipse(ctx, color, x, y, rx, ry) {
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); ctx.fill();
}
function line(ctx, color, width, x1, y1, x2, y2) {
  ctx.strokeStyle = color; ctx.lineWidth = width; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
}
function text(ctx, str, x, y, size, color, align = "center", weight = "700") {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px Georgia, 'Times New Roman', serif`;
  ctx.textAlign = align; ctx.textBaseline = "middle";
  ctx.fillText(str, x, y);
}
function vgrad(ctx, x, y, w, h, stops) {
  const g = ctx.createLinearGradient(x, y, x, y + h);
  for (const [at, color] of stops) g.addColorStop(at, color);
  ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
}

// Dawn sky with a low sun, used through windows and on the open deck.
function paintDawnSky(ctx, x, y, w, h, time, sunUp) {
  const g = ctx.createLinearGradient(x, y, x, y + h);
  g.addColorStop(0, "#2e3a67"); g.addColorStop(0.45, "#7a4a72");
  g.addColorStop(0.75, "#e2703a"); g.addColorStop(1, "#f7b733");
  ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
  const sunY = y + h * (sunUp ? 0.42 : 0.78);
  const sunX = x + w * 0.72;
  const glow = ctx.createRadialGradient(sunX, sunY, 4, sunX, sunY, w * 0.42);
  glow.addColorStop(0, "rgba(255,214,120,0.85)");
  glow.addColorStop(1, "rgba(255,160,60,0)");
  ctx.fillStyle = glow; ctx.fillRect(x, y, w, h);
  circle(ctx, "#ffd97a", sunX, sunY, Math.min(w, h) * 0.13);
  // distant mesas, drifting slowly past
  ctx.fillStyle = "rgba(84,44,74,0.75)";
  const off = (time * 6) % 260;
  for (let i = -1; i < 5; i++) {
    const mx = x + i * 260 - off;
    ctx.beginPath();
    ctx.moveTo(mx, y + h * 0.86); ctx.lineTo(mx + 40, y + h * 0.62);
    ctx.lineTo(mx + 150, y + h * 0.62); ctx.lineTo(mx + 190, y + h * 0.86);
    ctx.closePath(); ctx.fill();
  }
  // salt flats
  fill(ctx, "#e8c39a", x, y + h * 0.86, w, h * 0.14);
  ctx.fillStyle = "rgba(255,255,255,0.35)";
  const off2 = (time * 46) % 90;
  for (let i = -1; i < w / 90 + 1; i++)
    ctx.fillRect(x + i * 90 - off2, y + h * 0.92, 34, 3);
  // birds
  ctx.strokeStyle = "rgba(40,26,52,0.8)"; ctx.lineWidth = 2;
  for (let i = 0; i < 3; i++) {
    const bx = x + w * (0.18 + i * 0.14) + Math.sin(time * 0.7 + i) * 6;
    const by = y + h * (0.2 + i * 0.07) + Math.cos(time * 1.3 + i * 2) * 3;
    const flap = Math.sin(time * 6 + i * 2) * 4;
    ctx.beginPath();
    ctx.moveTo(bx - 9, by + flap); ctx.quadraticCurveTo(bx, by - 4, bx + 1, by);
    ctx.quadraticCurveTo(bx + 3, by - 4, bx + 11, by + flap);
    ctx.stroke();
  }
}

function paintWoodWall(ctx, base, dark) {
  vgrad(ctx, 0, 0, VIEW_W, FLOOR_Y, [[0, base], [1, dark]]);
  ctx.fillStyle = "rgba(0,0,0,0.16)";
  for (let x = 0; x < VIEW_W; x += 64) ctx.fillRect(x, 0, 3, FLOOR_Y);
  fill(ctx, "rgba(255,220,160,0.10)", 0, 0, VIEW_W, 26);
  // floorboards
  vgrad(ctx, 0, FLOOR_Y, VIEW_W, VIEW_H - FLOOR_Y, [[0, "#7a4a2b"], [1, "#4e2c17"]]);
  ctx.fillStyle = "rgba(0,0,0,0.25)";
  for (let x = -80; x < VIEW_W; x += 90) {
    ctx.beginPath();
    ctx.moveTo(x, VIEW_H); ctx.lineTo(x + 40, FLOOR_Y);
    ctx.lineTo(x + 44, FLOOR_Y); ctx.lineTo(x + 8, VIEW_H);
    ctx.fill();
  }
  fill(ctx, "#3a2110", 0, FLOOR_Y - 6, VIEW_W, 8);
}

function paintLamp(ctx, x, time, phase) {
  const sway = Math.sin(time * 1.6 + phase) * 7;
  line(ctx, "#2c1c10", 3, x, 0, x + sway, 52);
  const glow = ctx.createRadialGradient(x + sway, 72, 4, x + sway, 72, 120);
  glow.addColorStop(0, "rgba(255,196,92,0.5)");
  glow.addColorStop(1, "rgba(255,180,80,0)");
  ctx.fillStyle = glow; ctx.fillRect(x - 120, 0, 240, 200);
  ctx.fillStyle = "#8a5a24";
  ctx.beginPath();
  ctx.moveTo(x + sway - 26, 66); ctx.lineTo(x + sway + 26, 66);
  ctx.lineTo(x + sway + 14, 44); ctx.lineTo(x + sway - 14, 44);
  ctx.closePath(); ctx.fill();
  circle(ctx, "#ffd98a", x + sway, 74, 11);
  circle(ctx, "#fff3cf", x + sway, 72, 5);
}

function paintDoor(ctx, x, label, arrow) {
  fill(ctx, "#4a2c16", x - 6, 142, 78, 312, 6);
  fill(ctx, "#6d4423", x, 150, 66, 298, 4);
  fill(ctx, "#59371c", x + 9, 164, 48, 120, 4);
  fill(ctx, "#59371c", x + 9, 300, 48, 120, 4);
  // porthole window with dawn light
  circle(ctx, "#c9973f", x + 33, 216, 19);
  circle(ctx, "#f2a65a", x + 33, 216, 15);
  circle(ctx, "#ffd97a", x + 38, 222, 7);
  circle(ctx, "#d9a84e", x + (arrow === ">" ? 12 : 54), 306, 6);
  fill(ctx, "#f3e2bb", x - 4, 118, 74, 24, 4);
  text(ctx, label, x + 33, 131, 13, "#4a2c16");
}

function paintWindow(ctx, x, y, w, h, time, sunUp) {
  fill(ctx, "#3c2412", x - 8, y - 8, w + 16, h + 16, 10);
  ctx.save();
  rr(ctx, x, y, w, h, 6); ctx.clip();
  paintDawnSky(ctx, x, y, w, h, time, sunUp);
  ctx.restore();
  line(ctx, "#3c2412", 6, x + w / 2, y, x + w / 2, y + h);
  line(ctx, "#3c2412", 5, x, y + h / 2, x + w, y + h / 2);
  fill(ctx, "rgba(255,255,255,0.10)", x + 14, y + 8, 44, h - 16, 6);
}

// Pip, the apprentice baker. x is the centre, feet on FLOOR_Y.
function paintPip(ctx, x, time, walking, facing) {
  const bob = walking ? Math.abs(Math.sin(time * 11)) * 4 : Math.sin(time * 2.2) * 1.6;
  const base = FLOOR_Y - bob;
  ellipse(ctx, "rgba(0,0,0,0.3)", x, FLOOR_Y + 8, 34, 8);
  const legSwing = walking ? Math.sin(time * 11) * 13 : 0;
  // legs and shoes
  line(ctx, "#33415e", 11, x - 7, base - 52, x - 9 + legSwing, base - 4);
  line(ctx, "#33415e", 11, x + 8, base - 52, x + 10 - legSwing, base - 4);
  ellipse(ctx, "#5a3418", x - 8 + legSwing, base - 2, 11, 5);
  ellipse(ctx, "#5a3418", x + 12 - legSwing, base - 2, 11, 5);
  // apron dress
  ctx.fillStyle = "#b3402e";
  ctx.beginPath();
  ctx.moveTo(x - 24, base - 44); ctx.lineTo(x - 17, base - 118);
  ctx.lineTo(x + 17, base - 118); ctx.lineTo(x + 25, base - 44);
  ctx.closePath(); ctx.fill();
  fill(ctx, "#f6ead2", x - 15, base - 104, 31, 58, 5);
  fill(ctx, "#e2cfa6", x - 15, base - 62, 31, 6);
  line(ctx, "#f6ead2", 5, x - 15, base - 96, x + 16, base - 96);
  // arms
  const armSwing = walking ? Math.sin(time * 11) * 9 : Math.sin(time * 2.2) * 2;
  line(ctx, "#b3402e", 10, x - 16, base - 110, x - 27, base - 66 + armSwing);
  line(ctx, "#b3402e", 10, x + 16, base - 110, x + 28, base - 66 - armSwing);
  circle(ctx, "#f2c49b", x - 27, base - 62 + armSwing, 6);
  circle(ctx, "#f2c49b", x + 28, base - 62 - armSwing, 6);
  // head, hair, baker's cap
  circle(ctx, "#f2c49b", x, base - 140, 21);
  ctx.fillStyle = "#5a3418";
  ctx.beginPath(); ctx.arc(x, base - 146, 21, Math.PI * 0.95, Math.PI * 2.05); ctx.fill();
  circle(ctx, "#5a3418", x - 20, base - 128, 8);
  circle(ctx, "#5a3418", x + 20, base - 128, 8);
  fill(ctx, "#fdf6e3", x - 17, base - 176, 34, 17, 7);
  circle(ctx, "#fdf6e3", x - 11, base - 176, 11);
  circle(ctx, "#fdf6e3", x + 2, base - 182, 13);
  circle(ctx, "#fdf6e3", x + 13, base - 175, 10);
  const look = facing * 3;
  circle(ctx, "#2c1c10", x - 7 + look, base - 140, 2.6);
  circle(ctx, "#2c1c10", x + 7 + look, base - 140, 2.6);
  ctx.strokeStyle = "#a85b3a"; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.arc(x + look, base - 132, 6, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
  circle(ctx, "rgba(232,120,90,0.55)", x - 14, base - 131, 4.5);
  circle(ctx, "rgba(232,120,90,0.55)", x + 14, base - 131, 4.5);
}

// Conductor Bramble, a badger in a brass-buttoned uniform.
function paintBramble(ctx, x, time) {
  const base = FLOOR_Y + Math.sin(time * 1.8) * 1.2;
  ellipse(ctx, "rgba(0,0,0,0.3)", x, FLOOR_Y + 8, 40, 8);
  line(ctx, "#26304a", 13, x - 11, base - 54, x - 13, base - 4);
  line(ctx, "#26304a", 13, x + 12, base - 54, x + 14, base - 4);
  ellipse(ctx, "#1c1c22", x - 12, base - 2, 13, 5);
  ellipse(ctx, "#1c1c22", x + 16, base - 2, 13, 5);
  // round belly in uniform coat
  ellipse(ctx, "#2e4a6b", x, base - 96, 37, 52);
  ellipse(ctx, "#3d5f86", x, base - 104, 30, 42);
  for (let i = 0; i < 3; i++) circle(ctx, "#e3b34e", x, base - 128 + i * 24, 4);
  // arms, one holding a ticket punch
  line(ctx, "#2e4a6b", 12, x - 32, base - 122, x - 44, base - 76);
  line(ctx, "#2e4a6b", 12, x + 32, base - 122, x + 46, base - 84);
  circle(ctx, "#e8e2d4", x - 44, base - 72, 7);
  circle(ctx, "#e8e2d4", x + 47, base - 80, 7);
  fill(ctx, "#c0c6cc", x + 42, base - 94, 16, 8, 3);
  // head: grey with black badger stripes
  circle(ctx, "#cfd4d8", x, base - 176, 27);
  ellipse(ctx, "#f4f1e8", x, base - 164, 17, 13);
  ctx.fillStyle = "#23262b";
  ctx.beginPath();
  ctx.moveTo(x - 24, base - 196); ctx.lineTo(x - 8, base - 200);
  ctx.lineTo(x - 12, base - 162); ctx.lineTo(x - 24, base - 168);
  ctx.closePath(); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x + 24, base - 196); ctx.lineTo(x + 8, base - 200);
  ctx.lineTo(x + 12, base - 162); ctx.lineTo(x + 24, base - 168);
  ctx.closePath(); ctx.fill();
  circle(ctx, "#23262b", x - 25, base - 196, 8);
  circle(ctx, "#23262b", x + 25, base - 196, 8);
  circle(ctx, "#f4f1e8", x - 25, base - 196, 4);
  circle(ctx, "#f4f1e8", x + 25, base - 196, 4);
  circle(ctx, "#14161a", x - 13, base - 180, 3.4);
  circle(ctx, "#14161a", x + 13, base - 180, 3.4);
  ellipse(ctx, "#14161a", x, base - 166, 6, 4.5);
  ctx.strokeStyle = "#6b5a44"; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.arc(x, base - 158, 8, 0.2 * Math.PI, 0.8 * Math.PI); ctx.stroke();
  // conductor cap
  fill(ctx, "#22385a", x - 27, base - 216, 54, 16, 6);
  fill(ctx, "#16263f", x - 32, base - 202, 64, 7, 3);
  circle(ctx, "#e3b34e", x, base - 208, 5);
  // pocket watch chain
  ctx.strokeStyle = "#e3b34e"; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.arc(x + 6, base - 118, 22, 0.15 * Math.PI, 0.75 * Math.PI); ctx.stroke();
}

function paintOven(ctx, state, time) {
  const g = state.flags;
  ellipse(ctx, "rgba(0,0,0,0.3)", 190, FLOOR_Y + 8, 104, 10);
  fill(ctx, "#33373d", 92, 214, 196, 234, 14);
  fill(ctx, "#454b53", 92, 214, 196, 34, 14);
  fill(ctx, "#26292e", 104, 262, 172, 150, 10);
  // chimney pipe
  fill(ctx, "#3d434b", 238, 96, 34, 128, 6);
  fill(ctx, "#2c3036", 230, 88, 50, 16, 6);
  // firebox door with window
  fill(ctx, "#1d1f23", 126, 292, 128, 104, 12);
  const lit = g.ovenLit;
  const flick = lit ? 0.82 + Math.sin(time * 13) * 0.1 + Math.sin(time * 29) * 0.08 : 1;
  if (lit || g.coalInOven) {
    const fg = ctx.createRadialGradient(190, 356, 6, 190, 356, 78);
    fg.addColorStop(0, lit ? `rgba(255,196,80,${0.95 * flick})` : "rgba(90,70,60,0.9)");
    fg.addColorStop(0.6, lit ? `rgba(232,96,32,${0.85 * flick})` : "rgba(50,42,40,0.9)");
    fg.addColorStop(1, "rgba(30,20,18,0.95)");
    ctx.fillStyle = fg; rr(ctx, 138, 304, 104, 80, 10); ctx.fill();
    // coal lumps
    for (let i = 0; i < 6; i++)
      circle(ctx, lit ? "#3a1c10" : "#14161a", 156 + i * 15, 372 - (i % 2) * 7, 10);
    if (lit) {
      for (let i = 0; i < 5; i++) {
        const fx = 158 + i * 17, fh = 26 + Math.sin(time * 9 + i * 1.7) * 8;
        ctx.fillStyle = i % 2 ? "rgba(255,170,50,0.9)" : "rgba(255,220,120,0.95)";
        ctx.beginPath();
        ctx.moveTo(fx - 8, 374); ctx.quadraticCurveTo(fx, 374 - fh, fx + 8, 374);
        ctx.closePath(); ctx.fill();
      }
      // rising heat shimmer dots
      ctx.fillStyle = "rgba(255,210,140,0.5)";
      for (let i = 0; i < 4; i++) {
        const yy = 250 - ((time * 26 + i * 22) % 90);
        circle(ctx, "rgba(255,210,140,0.45)", 168 + i * 16 + Math.sin(time * 3 + i) * 4, yy, 3);
      }
    }
    if (g.doughInOven) {
      ellipse(ctx, "#e8b96a", 190, 362, 34, 17);
      ellipse(ctx, "#f6d38a", 190, 356, 28, 13);
    }
  } else {
    fill(ctx, "#14161a", 138, 304, 104, 80, 10);
    text(ctx, "COLD", 190, 344, 17, "#7d8894");
  }
  circle(ctx, "#c9973f", 266, 344, 7);
  // gauge and label
  circle(ctx, "#f3e2bb", 140, 232, 13);
  line(ctx, "#a33b2a", 3, 140, 232, 140 + (lit ? 8 : -8), 232 - (lit ? 7 : 3));
  fill(ctx, "#c9973f", 172, 222, 76, 20, 4);
  text(ctx, "OVEN", 210, 233, 13, "#3a2410");
  fill(ctx, "#26292e", 108, 424, 164, 24, 6);
}

function paintStarterJar(ctx, state, time) {
  const awake = state.flags.starterAwake;
  fill(ctx, "#6d4423", 330, 414, 452, 16, 4); // counter top
  fill(ctx, "#59371c", 342, 430, 428, 22);
  ellipse(ctx, "rgba(0,0,0,0.25)", 408, 420, 52, 7);
  // glass jar
  fill(ctx, "rgba(210,230,235,0.35)", 366, 312, 84, 104, 12);
  const level = awake ? 330 + Math.sin(time * 2.4) * 3 : 342;
  fill(ctx, awake ? "#f0d9a0" : "#d9c69a", 372, level, 72, 410 - level, 8);
  if (awake) {
    for (let i = 0; i < 9; i++) {
      const bx = 382 + (i * 37) % 56;
      const by = 404 - ((time * 14 + i * 17) % 52);
      circle(ctx, "rgba(255,250,230,0.85)", bx, by, 2.5 + (i % 3));
    }
  }
  ctx.strokeStyle = "rgba(240,250,252,0.8)"; ctx.lineWidth = 3;
  rr(ctx, 366, 312, 84, 104, 12); ctx.stroke();
  // cloth lid
  fill(ctx, "#b3402e", 360, 296, 96, 22, 8);
  fill(ctx, "#f6ead2", 360, 310, 96, 7);
  fill(ctx, "#f3e2bb", 376, 372, 64, 26, 3);
  text(ctx, "MOTHER", 408, 381, 11, "#6d4423");
  text(ctx, "DOUGH", 408, 392, 11, "#6d4423");
  if (!awake) {
    text(ctx, "z", 462, 300 + Math.sin(time * 2) * 3, 18, "#cfe0ea");
    text(ctx, "z", 478, 282 + Math.sin(time * 2 + 1) * 3, 24, "#cfe0ea");
  }
}

function paintBowl(ctx, state) {
  const g = state.flags;
  ellipse(ctx, "rgba(0,0,0,0.25)", 552, 420, 70, 8);
  ctx.fillStyle = "#7a8b99";
  ctx.beginPath();
  ctx.moveTo(486, 344); ctx.quadraticCurveTo(552, 442, 618, 344);
  ctx.closePath(); ctx.fill();
  ellipse(ctx, "#93a7b5", 552, 344, 66, 15);
  const inside = g.bowlFlour || g.bowlSalt || g.bowlStarter;
  if (inside && !g.doughMade) {
    ellipse(ctx, g.bowlStarter ? "#ecd3a0" : "#f7f1de", 552, 344, 56, 12);
    if (g.bowlFlour) ellipse(ctx, "#fffaf0", 530, 338, 26, 9);
    if (g.bowlSalt) ellipse(ctx, "#ffffff", 576, 340, 13, 5);
  }
  if (g.doughMade && !g.doughInOven && !g.baked)
    ellipse(ctx, "#f0d9a0", 552, 338, 44, 16);
  fill(ctx, "#f3e2bb", 512, 392, 80, 22, 3);
  text(ctx, "MIXING BOWL", 552, 404, 11, "#6d4423");
}

function paintRecipeBoard(ctx) {
  fill(ctx, "#4a2c16", 480, 122, 188, 140, 8);
  fill(ctx, "#f6ead2", 490, 132, 168, 120, 4);
  text(ctx, "SUNRISE LOAF", 574, 150, 17, "#8a3b26");
  line(ctx, "#c9a86a", 2, 516, 164, 632, 164);
  text(ctx, "flour  ·  salt  ·  starter AWAKE", 574, 182, 12.5, "#4a3421");
  text(ctx, "warm water + honey wakes her", 574, 204, 11.5, "#4a3421");
  text(ctx, "stir with the wooden spoon", 574, 226, 12.5, "#4a3421");
  text(ctx, "bake till the bell", 574, 248, 12.5, "#4a3421");
}

function paintBakery(ctx, state, time) {
  paintWoodWall(ctx, "#8a5a34", "#5f3a1e");
  // hanging sign
  fill(ctx, "#4a2c16", 452, 26, 220, 40, 8);
  text(ctx, "★ BAKERY CAR ★", 562, 47, 21, "#f3d9a0");
  paintWindow(ctx, 120, 74, 300, 118, time, state.ended);
  // shelves with jars and loaves right of window
  fill(ctx, "#4a2c16", 690, 96, 180, 10, 3);
  for (let i = 0; i < 4; i++) {
    fill(ctx, ["#c96f3b", "#a8b56b", "#b3402e", "#e3b34e"][i], 702 + i * 44, 62, 30, 34, 5);
    fill(ctx, "#6d4423", 706 + i * 44, 56, 22, 8, 3);
  }
  paintRecipeBoard(ctx);
  paintOven(ctx, state, time);
  paintStarterJar(ctx, state, time);
  paintBowl(ctx, state);
  // crumbs on counter
  if (!state.flags.tookCrumb) {
    ellipse(ctx, "#d9a45e", 356, 410, 13, 7);
    ellipse(ctx, "#c98f45", 378, 413, 9, 5);
  }
  // hanging utensils
  for (let i = 0; i < 3; i++) {
    const ux = 700 + i * 26;
    line(ctx, "#8a8f96", 4, ux, 150, ux, 186);
    ellipse(ctx, "#aab2ba", ux, 196, 9, 12);
  }
  paintDoor(ctx, 884, "PANTRY →", ">");
  paintLamp(ctx, 330, time, 0);
  paintLamp(ctx, 760, time, 2.1);
  paintBramble(ctx, 806, time);
  // rug
  ellipse(ctx, "rgba(146,52,42,0.75)", 520, 486, 250, 30);
  ellipse(ctx, "rgba(227,179,78,0.5)", 520, 486, 205, 22);
}

function paintJarRow(ctx, x, y, n, seed) {
  const cols = ["#c96f3b", "#a8b56b", "#b3402e", "#e3b34e", "#7a9bb5", "#c9859b"];
  for (let i = 0; i < n; i++) {
    const jx = x + i * 46, jh = 44 + ((i * 13 + seed) % 18);
    fill(ctx, cols[(i + seed) % cols.length], jx, y - jh, 34, jh, 6);
    fill(ctx, "rgba(255,255,255,0.28)", jx + 5, y - jh + 6, 8, jh - 14, 4);
    fill(ctx, "#6d4423", jx + 4, y - jh - 8, 26, 9, 3);
    fill(ctx, "#f3e2bb", jx + 6, y - jh + 16, 22, 14, 2);
  }
}

function paintMouse(ctx, state, time) {
  const fed = state.flags.mouseFed;
  const x = fed ? 640 : 462;
  const y = fed ? 448 : 358;
  const twitch = Math.sin(time * 7) * 1.5;
  ellipse(ctx, "rgba(0,0,0,0.25)", x, y + 4, 30, 6);
  // tail
  ctx.strokeStyle = "#c9859b"; ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(x - 24, y - 8);
  ctx.quadraticCurveTo(x - 52, y - 4 + twitch, x - 58, y - 26 + twitch);
  ctx.stroke();
  ellipse(ctx, "#9aa3ad", x, y - 18, 27, 19);
  circle(ctx, "#aab3bc", x + 24, y - 30, 15);
  circle(ctx, "#9aa3ad", x + 14, y - 44, 9);
  circle(ctx, "#e8b7c4", x + 14, y - 44, 5);
  circle(ctx, "#9aa3ad", x + 30, y - 45, 8);
  circle(ctx, "#e8b7c4", x + 30, y - 45, 4.5);
  circle(ctx, "#14161a", x + 30, y - 32, 3);
  circle(ctx, "#d96a86", x + 39, y - 26, 3.4);
  ctx.strokeStyle = "rgba(240,240,240,0.85)"; ctx.lineWidth = 1.6;
  for (let i = -1; i <= 1; i++) {
    ctx.beginPath(); ctx.moveTo(x + 36, y - 26 + i * 3);
    ctx.lineTo(x + 56, y - 28 + i * 6 + twitch); ctx.stroke();
  }
  // little scarf
  fill(ctx, "#b3402e", x + 10, y - 20, 22, 8, 4);
  if (fed) ellipse(ctx, "#d9a45e", x + 34, y - 6, 10, 6);
}

function paintPantry(ctx, state, time) {
  paintWoodWall(ctx, "#7c5230", "#52341b");
  fill(ctx, "#4a2c16", 402, 12, 220, 38, 8);
  text(ctx, "★ PANTRY ★", 512, 32, 21, "#f3d9a0");
  paintDoor(ctx, 10, "← BAKERY", "<");
  paintDoor(ctx, 884, "TENDER →", ">");
  // shelves
  fill(ctx, "#4a2c16", 104, 212, 340, 12, 3);
  paintJarRow(ctx, 118, 212, 7, 1);
  fill(ctx, "#4a2c16", 104, 300, 340, 12, 3);
  paintJarRow(ctx, 118, 300, 7, 3);
  // high shelf with honey
  fill(ctx, "#4a2c16", 560, 212, 300, 12, 3);
  paintJarRow(ctx, 700, 212, 3, 2);
  if (!state.inv.includes("honey") && !state.flags.honeyUsed) {
    const hx = 644, hy = 212;
    const glow = ctx.createRadialGradient(hx, hy - 40, 4, hx, hy - 40, 66);
    glow.addColorStop(0, "rgba(255,196,80,0.55)");
    glow.addColorStop(1, "rgba(255,180,60,0)");
    ctx.fillStyle = glow; ctx.fillRect(hx - 66, hy - 106, 132, 132);
    fill(ctx, "#e8a13a", hx - 24, hy - 66, 48, 66, 10);
    fill(ctx, "#f7c65c", hx - 24, hy - 66, 48, 16, 8);
    fill(ctx, "#6d4423", hx - 16, hy - 78, 32, 13, 4);
    fill(ctx, "#f3e2bb", hx - 17, hy - 44, 34, 22, 3);
    text(ctx, "HONEY", hx, hy - 33, 11, "#8a5a14");
    // dipper
    line(ctx, "#8a5a24", 5, hx + 18, hy - 84, hx + 34, hy - 52);
    circle(ctx, "#e8a13a", hx + 36, hy - 48, 8);
  }
  text(ctx, "top shelf — too high!", 644, 240, 13, "#e8d3ac");
  // flour sacks
  for (const [sx, sy, s] of [[150, 448, 1], [232, 448, 0.92], [192, 388, 0.8]]) {
    ctx.fillStyle = "#e6d7b8";
    ctx.beginPath();
    ctx.moveTo(sx - 42 * s, sy); ctx.quadraticCurveTo(sx - 48 * s, sy - 66 * s, sx - 20 * s, sy - 84 * s);
    ctx.lineTo(sx + 20 * s, sy - 84 * s);
    ctx.quadraticCurveTo(sx + 48 * s, sy - 66 * s, sx + 42 * s, sy);
    ctx.closePath(); ctx.fill();
    fill(ctx, "#c9b184", sx - 20 * s, sy - 92 * s, 40 * s, 12 * s, 4);
    text(ctx, "FLOUR", sx, sy - 38 * s, 15 * s, "#8a6a3a");
  }
  // salt crock
  ellipse(ctx, "rgba(0,0,0,0.25)", 450, 452, 56, 8);
  fill(ctx, "#7a9bb5", 404, 352, 92, 100, 12);
  fill(ctx, "#5f7f99", 404, 352, 92, 20, 10);
  ellipse(ctx, "#ffffff", 450, 356, 38, 10);
  fill(ctx, "#f3e2bb", 422, 392, 56, 26, 3);
  text(ctx, "SALT", 450, 406, 15, "#4a5a68");
  paintMouse(ctx, state, time);
  // step stool
  ellipse(ctx, "rgba(0,0,0,0.25)", 754, 452, 58, 8);
  fill(ctx, "#8a5a34", 700, 392, 108, 16, 4);
  fill(ctx, "#a06a3c", 716, 356, 76, 14, 4);
  line(ctx, "#6d4423", 9, 712, 408, 704, 448);
  line(ctx, "#6d4423", 9, 796, 408, 804, 448);
  line(ctx, "#6d4423", 8, 728, 370, 722, 392);
  line(ctx, "#6d4423", 8, 780, 370, 786, 392);
  text(ctx, "STEP STOOL", 754, 432, 12, "#e8d3ac");
  paintLamp(ctx, 480, time, 1.2);
  ellipse(ctx, "rgba(90,110,90,0.6)", 500, 488, 240, 28);
}

function paintTender(ctx, state, time) {
  paintDawnSky(ctx, 0, 0, VIEW_W, 400, time, state.ended);
  // cacti silhouettes
  ctx.fillStyle = "#3d5a44";
  for (const [cx, s] of [[420, 1], [150, 0.7], [880, 0.85]]) {
    fill(ctx, "#3d5a44", cx - 9 * s, 400 - 96 * s, 18 * s, 96 * s, 9 * s);
    fill(ctx, "#3d5a44", cx - 30 * s, 400 - 70 * s, 12 * s, 34 * s, 6 * s);
    fill(ctx, "#3d5a44", cx - 30 * s, 400 - 70 * s, 24 * s, 11 * s, 5 * s);
    fill(ctx, "#3d5a44", cx + 18 * s, 400 - 82 * s, 12 * s, 40 * s, 6 * s);
    fill(ctx, "#3d5a44", cx + 6 * s, 400 - 52 * s, 24 * s, 11 * s, 5 * s);
  }
  // deck
  vgrad(ctx, 0, 400, VIEW_W, VIEW_H - 400, [[0, "#5a4632"], [1, "#33261a"]]);
  ctx.fillStyle = "rgba(0,0,0,0.3)";
  for (let x = 0; x < VIEW_W; x += 76) ctx.fillRect(x, 400, 4, VIEW_H - 400);
  fill(ctx, "#241a10", 0, 396, VIEW_W, 8);
  // railing
  line(ctx, "#2c2c30", 6, 90, 330, 960, 330);
  line(ctx, "#2c2c30", 4, 90, 366, 960, 366);
  for (let x = 110; x < 960; x += 72) line(ctx, "#2c2c30", 5, x, 330, x, 400);
  paintDoor(ctx, 10, "← PANTRY", "<");
  // coal pile
  ellipse(ctx, "rgba(0,0,0,0.35)", 216, 452, 130, 12);
  ctx.fillStyle = "#1d1f24";
  ctx.beginPath();
  ctx.moveTo(96, 452); ctx.quadraticCurveTo(150, 330, 216, 322);
  ctx.quadraticCurveTo(290, 330, 336, 452); ctx.closePath(); ctx.fill();
  for (let i = 0; i < 26; i++) {
    const px = 120 + ((i * 61) % 200);
    const py = 440 - ((i * 37) % 96) - Math.abs(px - 216) * 0.18;
    circle(ctx, i % 3 ? "#2c3038" : "#454d59", px, py, 9 + (i % 4) * 2.4);
    circle(ctx, "rgba(200,220,255,0.35)", px - 3, py - 4, 2.6);
  }
  fill(ctx, "#f3e2bb", 168, 458, 96, 24, 4);
  text(ctx, "COAL", 216, 471, 15, "#3a2410");
  // shovel
  line(ctx, "#8a5a34", 7, 330, 448, 382, 356);
  ellipse(ctx, "#7d8894", 388, 348, 15, 20);
  // water tank
  ellipse(ctx, "rgba(0,0,0,0.35)", 645, 452, 96, 11);
  fill(ctx, "#4e6b7a", 560, 190, 170, 230, 18);
  fill(ctx, "#5f8296", 560, 190, 170, 44, 18);
  fill(ctx, "#3d5563", 560, 300, 170, 14);
  fill(ctx, "#3d5563", 560, 392, 170, 14);
  for (let i = 0; i < 8; i++) circle(ctx, "#2e424e", 578 + i * 20, 307, 3.4);
  fill(ctx, "#f3e2bb", 596, 240, 98, 34, 4);
  text(ctx, "WATER", 645, 258, 19, "#33505f");
  // brass tap with drip
  fill(ctx, "#c9973f", 628, 404, 34, 16, 5);
  fill(ctx, "#a87c2e", 652, 404, 12, 26, 4);
  circle(ctx, "#c9973f", 645, 396, 11);
  line(ctx, "#c9973f", 6, 632, 396, 658, 396);
  const drip = (time * 0.8) % 1;
  if (drip < 0.7) circle(ctx, "rgba(150,210,240,0.9)", 658, 434 + drip * 22, 3.4);
  ellipse(ctx, "rgba(120,190,230,0.4)", 658, 454, 20, 4);
  // signal lamp
  line(ctx, "#2c2c30", 9, 838, 448, 838, 300);
  fill(ctx, "#22252a", 806, 220, 64, 84, 10);
  const lampGlow = ctx.createRadialGradient(838, 248, 4, 838, 248, 74);
  lampGlow.addColorStop(0, "rgba(110,255,170,0.65)");
  lampGlow.addColorStop(1, "rgba(80,255,150,0)");
  ctx.fillStyle = lampGlow; ctx.fillRect(764, 174, 148, 148);
  circle(ctx, "#59e39a", 838, 248, 17);
  circle(ctx, "#d8ffe9", 832, 242, 6);
  circle(ctx, "#5a2e2e", 838, 286, 11);
  fill(ctx, "#f3e2bb", 796, 452, 84, 22, 4);
  text(ctx, "LINE CLEAR", 838, 464, 12, "#2e5a3a");
}

function paintEndingGlow(ctx, state, time) {
  if (!state.ended) return;
  const g = ctx.createRadialGradient(480, 210, 30, 480, 210, 620);
  g.addColorStop(0, "rgba(255,214,120,0.34)");
  g.addColorStop(1, "rgba(255,170,70,0)");
  ctx.fillStyle = g; ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  for (let i = 0; i < 22; i++) {
    const px = (i * 173 + time * 18) % VIEW_W;
    const py = 90 + ((i * 67) % 320) + Math.sin(time * 2 + i) * 7;
    circle(ctx, "rgba(255,226,150,0.75)", px, py, 2.6);
  }
}

function paintHotspotGlow(ctx, sceneId, hoverId, time) {
  if (!hoverId) return;
  const spot = SCENES[sceneId].hotspots.find((s) => s.id === hoverId);
  if (!spot) return;
  const pulse = 0.55 + Math.sin(time * 5) * 0.2;
  ctx.strokeStyle = `rgba(255,214,120,${pulse})`;
  ctx.lineWidth = 3.5;
  ctx.setLineDash([9, 6]);
  rr(ctx, spot.x - 4, spot.y - 4, spot.w + 8, spot.h + 8, 14);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = "rgba(255,214,120,0.10)";
  rr(ctx, spot.x - 4, spot.y - 4, spot.w + 8, spot.h + 8, 14);
  ctx.fill();
}

// Small brass rivets marking usable things, so hotspots read at a glance.
function paintHotspotMarkers(ctx, sceneId, time) {
  for (const spot of SCENES[sceneId].hotspots) {
    const mx = spot.x + spot.w / 2;
    const my = spot.y + 6 + Math.sin(time * 2.6 + spot.x) * 2;
    circle(ctx, "rgba(58,36,16,0.85)", mx, my, 7);
    circle(ctx, "#e3b34e", mx, my, 5.2);
    circle(ctx, "#fff0c0", mx - 1.6, my - 1.8, 1.8);
  }
}

export function paintScene(ctx, state, time, hoverId, pipX, walking, facing) {
  ctx.clearRect(0, 0, VIEW_W, VIEW_H);
  if (state.scene === "bakery") paintBakery(ctx, state, time);
  else if (state.scene === "pantry") paintPantry(ctx, state, time);
  else paintTender(ctx, state, time);
  paintEndingGlow(ctx, state, time);
  paintPip(ctx, pipX, time, walking, facing);
  paintHotspotMarkers(ctx, state.scene, time);
  paintHotspotGlow(ctx, state.scene, hoverId, time);
  // vignette
  const v = ctx.createRadialGradient(480, 270, 330, 480, 270, 720);
  v.addColorStop(0, "rgba(0,0,0,0)");
  v.addColorStop(1, "rgba(20,10,6,0.34)");
  ctx.fillStyle = v; ctx.fillRect(0, 0, VIEW_W, VIEW_H);
}
