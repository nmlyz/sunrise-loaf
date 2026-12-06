// Automated playthrough: the whole puzzle chain, start to ending,
// plus the guard rails that keep wrong orders from soft-locking.

import test from "node:test";
import assert from "node:assert/strict";
import {
  createState, interact, chooseDialogue, combineItems,
  objectiveOf, hintOf, SCENES,
} from "../game/js/story.js";

function freshTalkedState() {
  const s = createState();
  interact(s, "talk", "bramble");
  chooseDialogue(s, "bramble", "loaf");
  return s;
}

test("starts with two inventory items and a dialogue line", () => {
  const s = createState();
  assert.deepEqual(s.inv, ["spoon", "cup"]);
  assert.ok(s.dialogue.text.length > 20);
  assert.equal(s.scene, "bakery");
});

test("every scene offers at least three hotspots", () => {
  for (const scene of Object.values(SCENES))
    assert.ok(scene.hotspots.length >= 3);
});

test("full walkthrough reaches the ending", () => {
  const s = freshTalkedState();
  chooseDialogue(s, "bramble", "matches");
  assert.ok(s.inv.includes("matches"));
  interact(s, "use", "counter");
  assert.ok(s.inv.includes("crumb"));
  interact(s, "use", "pantryDoor");
  assert.equal(s.scene, "pantry");
  interact(s, "take", "flourSack");
  interact(s, "use", "stool");
  interact(s, "take", "honeyShelf");
  assert.ok(s.inv.includes("honey"));
  interact(s, "talk", "mouse");
  chooseDialogue(s, "mouse", "mouseCrumb");
  assert.equal(s.flags.mouseFed, true);
  interact(s, "take", "saltCrock");
  interact(s, "use", "tenderDoor");
  assert.equal(s.scene, "tender");
  interact(s, "take", "coalPile");
  interact(s, "use", "tank", "cup");
  assert.ok(s.inv.includes("water"));
  interact(s, "use", "pantryDoor2");
  interact(s, "use", "bakeryDoor");
  interact(s, "use", "oven", "coal");
  interact(s, "use", "oven", "matches");
  assert.equal(s.flags.ovenLit, true);
  interact(s, "use", "oven", "water");
  assert.ok(s.inv.includes("warmWater"));
  interact(s, "use", "starter", "warmWater");
  interact(s, "use", "starter", "honey");
  assert.equal(s.flags.starterAwake, true);
  interact(s, "use", "bowl", "flour");
  interact(s, "use", "bowl", "salt");
  interact(s, "use", "starter");
  interact(s, "use", "bowl", "spoon");
  assert.ok(s.inv.includes("dough"));
  interact(s, "use", "oven", "dough");
  interact(s, "use", "oven");
  interact(s, "use", "oven");
  assert.ok(s.inv.includes("loaf"));
  interact(s, "use", "bramble", "loaf");
  assert.equal(s.ended, true);
});

test("honey cannot be reached without the stool", () => {
  const s = freshTalkedState();
  interact(s, "use", "pantryDoor");
  interact(s, "take", "honeyShelf");
  assert.ok(!s.inv.includes("honey"));
});

test("salt stays guarded until the mouse is fed", () => {
  const s = freshTalkedState();
  interact(s, "use", "pantryDoor");
  interact(s, "take", "saltCrock");
  assert.ok(!s.inv.includes("salt"));
});

test("matches do nothing before coal is laid", () => {
  const s = freshTalkedState();
  chooseDialogue(s, "bramble", "matches");
  interact(s, "use", "oven", "matches");
  assert.ok(!s.flags.ovenLit);
  assert.ok(s.inv.includes("matches"));
});

test("cold water does not wake the starter and is kept", () => {
  const s = freshTalkedState();
  interact(s, "use", "pantryDoor");
  interact(s, "use", "tenderDoor");
  interact(s, "use", "tank", "cup");
  interact(s, "use", "pantryDoor2");
  interact(s, "use", "bakeryDoor");
  interact(s, "use", "starter", "water");
  assert.ok(!s.flags.starterAwake);
  assert.ok(s.inv.includes("water"));
});

test("starter needs both warm water and honey, either order", () => {
  const s = freshTalkedState();
  s.flags.ovenLit = true;
  s.inv.push("warmWater", "honey");
  interact(s, "use", "starter", "honey");
  assert.ok(!s.flags.starterAwake);
  interact(s, "use", "starter", "warmWater");
  assert.equal(s.flags.starterAwake, true);
});

test("stirring early names the missing ingredients", () => {
  const s = freshTalkedState();
  interact(s, "use", "bowl", "spoon");
  assert.match(s.dialogue.text, /flour/);
  assert.ok(!s.inv.includes("dough"));
});

test("dough will not bake in a cold oven", () => {
  const s = freshTalkedState();
  s.inv.push("dough");
  interact(s, "use", "oven", "dough");
  assert.ok(s.inv.includes("dough"));
  assert.ok(!s.flags.doughInOven);
});

test("objective and hint always point somewhere useful", () => {
  const s = createState();
  for (let i = 0; i < 6; i++) {
    assert.ok(objectiveOf(s).length > 10);
    assert.ok(hintOf(s).length > 10);
    s.flags.metBramble = true;
    s.flags.coalInOven = true;
    s.flags.ovenLit = true;
    s.flags.starterAwake = true;
    s.flags.bowlFlour = s.flags.bowlSalt = s.flags.bowlStarter = true;
  }
  assert.equal(s.hintsUsed, 6);
});

test("combining unrelated items gives a bakerly refusal", () => {
  const s = createState();
  combineItems(s, "spoon", "cup");
  assert.match(s.dialogue.text, /bell/);
  combineItems(s, "spoon", "spoon");
  assert.ok(s.dialogue.text.length > 10);
});

test("journal records the recipe after talking", () => {
  const s = freshTalkedState();
  assert.ok(s.journal.some((line) => line.includes("Recipe")));
});
