// The Sunrise Loaf — story data and puzzle logic.
// Pure state transitions live here so the whole game can be walked
// through in a test without a browser.

export const ITEMS = {
  spoon:    { name: "Wooden spoon",   blurb: "Worn smooth by a thousand mornings." },
  cup:      { name: "Tin cup",        blurb: "Empty, and ringing faintly with the rails." },
  crumb:    { name: "Toast crumb",    blurb: "A corner of yesterday's loaf. Still smells of honey." },
  matches:  { name: "Matches",        blurb: "Bramble's railway matches. Three left, all dry." },
  coal:     { name: "Coal lump",      blurb: "Black, glossy, and exactly oven-sized." },
  flour:    { name: "Sack of flour",  blurb: "Stone-milled wheat, pale as first light." },
  honey:    { name: "Honey jar",      blurb: "Amber honey from the hives at Brinewick." },
  salt:     { name: "Twist of salt",  blurb: "Sea salt folded into brown paper." },
  water:    { name: "Cup of water",   blurb: "Cold water from the tender tank." },
  warmWater:{ name: "Warm water",     blurb: "Bath-warm. Just right for waking a starter." },
  dough:    { name: "Sunrise dough",  blurb: "Soft, golden, and quietly rising." },
  loaf:     { name: "Sunrise loaf",   blurb: "Crackling crust, honeyed crumb. The train can wake now." },
};

export const SCENES = {
  bakery: {
    title: "Bakery Car — the Dawnline",
    hotspots: [
      { id: "bramble", name: "Conductor Bramble", x: 742, y: 196, w: 128, h: 252, walkX: 700 },
      { id: "oven",    name: "Iron oven",         x: 92,  y: 214, w: 196, h: 234, walkX: 318 },
      { id: "starter", name: "Mother Dough jar",  x: 356, y: 300, w: 104, h: 118, walkX: 420 },
      { id: "bowl",    name: "Mixing bowl",       x: 486, y: 322, w: 132, h: 96,  walkX: 540 },
      { id: "recipe",  name: "Recipe board",      x: 486, y: 128, w: 176, h: 128, walkX: 560 },
      { id: "counter", name: "Counter crumbs",    x: 330, y: 404, w: 120, h: 44,  walkX: 400 },
      { id: "pantryDoor", name: "Door to the pantry", x: 884, y: 150, w: 66, h: 298, walkX: 862 },
      { id: "window",  name: "Window — salt desert", x: 120, y: 74, w: 300, h: 118, walkX: 300 },
    ],
  },
  pantry: {
    title: "Pantry Car",
    hotspots: [
      { id: "honeyShelf", name: "Honey jar (high shelf)", x: 598, y: 108, w: 92, h: 104, walkX: 640 },
      { id: "flourSack",  name: "Flour sacks",            x: 118, y: 300, w: 176, h: 148, walkX: 320 },
      { id: "saltCrock",  name: "Salt crock",             x: 398, y: 316, w: 104, h: 102, walkX: 470 },
      { id: "mouse",      name: "Nib the mouse",          x: 416, y: 300, w: 104, h: 66,  walkX: 560 },
      { id: "stool",      name: "Step stool",             x: 700, y: 356, w: 108, h: 92,  walkX: 716 },
      { id: "jars",       name: "Preserve jars",          x: 120, y: 116, w: 300, h: 96,  walkX: 300 },
      { id: "bakeryDoor", name: "Door to the bakery",     x: 10,  y: 150, w: 66,  h: 298, walkX: 108 },
      { id: "tenderDoor", name: "Door to the tender deck", x: 884, y: 150, w: 66, h: 298, walkX: 862 },
    ],
  },
  tender: {
    title: "Tender Deck — open air",
    hotspots: [
      { id: "coalPile", name: "Coal pile",      x: 96,  y: 300, w: 240, h: 148, walkX: 380 },
      { id: "tank",     name: "Water tank tap", x: 560, y: 190, w: 170, h: 258, walkX: 540 },
      { id: "lamp",     name: "Signal lamp",    x: 796, y: 220, w: 84,  h: 180, walkX: 770 },
      { id: "desert",   name: "Salt desert",   x: 356, y: 296, w: 188, h: 92,  walkX: 480 },
      { id: "pantryDoor2", name: "Door to the pantry", x: 10, y: 150, w: 66, h: 298, walkX: 108 },
    ],
  },
};

export function createState() {
  return {
    scene: "bakery",
    flags: {},
    inv: ["spoon", "cup"],
    dialogue: {
      who: "Bramble",
      text: "No sunrise loaf, no sunrise, Pip. The passengers wake in twenty minutes — and Mother Dough is still asleep!",
    },
    choices: null,
    hintsUsed: 0,
    actions: 0,
    ended: false,
    journal: ["Bake the sunrise loaf before the passengers wake."],
  };
}

function say(state, who, text, sound = "talk") {
  state.dialogue = { who, text };
  return { sound };
}
function give(state, item) {
  if (!state.inv.includes(item)) state.inv.push(item);
}
function takeAway(state, item) {
  state.inv = state.inv.filter((i) => i !== item);
}
function note(state, line) {
  if (!state.journal.includes(line)) state.journal.push(line);
}
const has = (state, item) => state.inv.includes(item);
const f = (state, key) => Boolean(state.flags[key]);

export function objectiveOf(state) {
  const g = state.flags;
  if (state.ended) return "The Dawnline wakes to warm bread.";
  if (has(state, "loaf")) return "Give the sunrise loaf to Conductor Bramble.";
  if (g.doughInOven) return "The loaf is baking — wait for the bell.";
  if (has(state, "dough")) return "Put the dough into the hot oven.";
  if (g.bowlFlour && g.bowlSalt && g.bowlStarter) return "Stir the bowl with your spoon.";
  if (g.starterAwake) return "Add flour, salt and awakened starter to the mixing bowl.";
  if (g.ovenLit) return "Wake Mother Dough: warm water and a spoon of honey.";
  if (g.coalInOven) return "Light the coal with Bramble's matches.";
  if (g.metBramble) return "Fetch coal from the tender deck; ask Bramble about lighting the oven.";
  return "Talk to Conductor Bramble about the sunrise loaf.";
}

export function hintOf(state) {
  const g = state.flags;
  state.hintsUsed += 1;
  if (state.ended) return "The story is finished. Play again from the journal panel.";
  if (has(state, "loaf")) return "Use the loaf on Bramble, or simply talk to him while carrying it.";
  if (g.doughInOven) return "Give the oven a moment. Click it to peek.";
  if (has(state, "dough")) return "Select the dough, then click the lit oven.";
  if (g.bowlFlour && g.bowlSalt && g.bowlStarter) return "Select your wooden spoon and click the mixing bowl.";
  if (g.starterAwake) {
    const missing = [];
    if (!g.bowlFlour) missing.push("flour from the pantry sacks");
    if (!g.bowlSalt) missing.push("salt — Nib the mouse guards the crock, and he loves toast crumbs");
    if (!g.bowlStarter) missing.push("a scoop of Mother Dough (click her jar)");
    return "The bowl still needs: " + missing.join("; ") + ".";
  }
  if (g.ovenLit) {
    if (!has(state, "warmWater") && !has(state, "water"))
      return "Fill your tin cup at the tender-deck water tank, then warm it on the oven.";
    if (has(state, "water")) return "Use the cup of water on the lit oven to warm it.";
    if (!has(state, "honey"))
      return "Honey is on the pantry's high shelf — stand on the step stool first.";
    return "Use the warm water and the honey on Mother Dough's jar.";
  }
  if (g.coalInOven) return has(state, "matches")
    ? "Select the matches and click the oven."
    : "Ask Bramble how to light the oven; he keeps railway matches.";
  if (g.metBramble) return "Coal is piled on the tender deck, through the pantry. Take a lump and put it in the oven.";
  return "Click Conductor Bramble with the Talk verb and ask about the loaf.";
}

// Dialogue trees. Each choice: label + handler name resolved in chooseDialogue.
export function talkChoices(state, npc) {
  const g = state.flags;
  if (npc === "bramble") {
    const list = [{ id: "loaf", label: "What does the sunrise loaf need?" }];
    if (!has(state, "matches") && !g.ovenLit)
      list.push({ id: "matches", label: "How do I light the oven?" });
    if (g.ovenLit && !g.starterAwake)
      list.push({ id: "starter", label: "Mother Dough won't wake up." });
    if (g.starterAwake && !has(state, "loaf") && !state.ended)
      list.push({ id: "progress", label: "She's awake! Smell that?" });
    list.push({ id: "train", label: "Where is the Dawnline headed?" });
    list.push({ id: "bye", label: "Back to work, then." });
    return list;
  }
  if (npc === "mouse") {
    const list = [{ id: "mouseSalt", label: "May I have some salt, Nib?" }];
    if (has(state, "crumb")) list.push({ id: "mouseCrumb", label: "Trade you a toast crumb for the salt?" });
    list.push({ id: "mouseBye", label: "Mind the sacks, Nib." });
    return list;
  }
  return [];
}

export function chooseDialogue(state, npc, choiceId) {
  const g = state.flags;
  state.choices = null;
  if (npc === "bramble") {
    if (choiceId === "loaf") {
      g.metBramble = true;
      note(state, "Recipe: flour + salt + awakened starter. Oven hot first.");
      note(state, "Mother Dough wakes with warm water and honey.");
      return say(state, "Bramble",
        "Flour, salt, and Mother Dough wide awake — in a hot oven. The oven's cold, the coal's on the tender deck, and she only wakes for warm water with honey. In that order, Pip.");
    }
    if (choiceId === "matches") {
      give(state, "matches");
      note(state, "Bramble lent his railway matches.");
      return say(state, "Bramble",
        "Coal first, then a match — here, take mine. Three left. The Dawnline does not stop for a second box.", "pickup");
    }
    if (choiceId === "starter")
      return say(state, "Bramble",
        "Warm water, not hot, and honey stirred in. Cold water puts her straight back to sleep — I learned that in '09.");
    if (choiceId === "progress")
      return say(state, "Bramble",
        "Bubbling like a kettle! Flour, salt, stir, bake. The passengers are stirring, Pip — nearly there.");
    if (choiceId === "train")
      return say(state, "Bramble",
        "Brinewick by full light, if the loaf is ready. A train that serves no sunrise bread arrives as just… a train.");
    return say(state, "Pip", "Right. Coal, fire, warm water, honey. I can do this.");
  }
  if (npc === "mouse") {
    if (choiceId === "mouseSalt" && !g.mouseFed)
      return say(state, "Nib", "My crock. My salt. Unless… you smell of toast, baker. Trade?");
    if (choiceId === "mouseSalt")
      return say(state, "Nib", "Salt's yours, friend. Best crumb since the equinox run.");
    if (choiceId === "mouseCrumb") return feedMouse(state);
    return say(state, "Nib", "Squeak. (He salutes with a whisker.)");
  }
  return say(state, "Pip", "…");
}

function feedMouse(state) {
  takeAway(state, "crumb");
  state.flags.mouseFed = true;
  note(state, "Nib traded the salt crock for a toast crumb.");
  return say(state, "Nib",
    "Honey toast! Oh, take the salt, take it all — tell Mother Dough Nib sends his regards.", "success");
}

// Combining two carried items.
export function combineItems(state, a, b) {
  const pair = [a, b].sort().join("+");
  state.actions += 1;
  if (pair === "honey+spoon")
    return say(state, "Pip", "A spoonful of honey, ready. It belongs in Mother Dough's jar, though.");
  if (pair === "cup+spoon")
    return say(state, "Pip", "Clink. The cup rings like a tiny station bell.");
  if (pair === "dough+spoon")
    return say(state, "Pip", "No more stirring — she needs the oven now.");
  return say(state, "Pip", "Those two don't belong together. The recipe board would know.");
}

// The heart of the game: verb + hotspot (+ optional selected item).
export function interact(state, verb, hotspotId, item = null) {
  const g = state.flags;
  state.actions += 1;
  state.choices = null;

  // Using a carried item on a hotspot.
  if (item) return useItemOn(state, item, hotspotId);

  switch (hotspotId) {
    case "bramble": {
      if (has(state, "loaf")) return finishGame(state);
      if (verb === "look")
        return say(state, "Pip", g.ovenLit
          ? "Bramble keeps glancing at the oven, hopeful as a kettle."
          : "Conductor Bramble: badger, brass buttons, and a timetable where his heart should be.");
      state.choices = { npc: "bramble", list: talkChoices(state, "bramble") };
      return say(state, "Bramble", g.metBramble
        ? "Well, Pip? The sun is not waiting for either of us."
        : "Ah, Pip. You're awake. Now wake the bread.");
    }
    case "mouse": {
      if (verb === "look")
        return say(state, "Pip", g.mouseFed
          ? "Nib, content, polishing his whiskers with both paws."
          : "Nib the pantry mouse, sitting on the salt crock like a tiny king.");
      state.choices = { npc: "mouse", list: talkChoices(state, "mouse") };
      return say(state, "Nib", g.mouseFed ? "Friend baker! More toast in the world?" : "Halt! Who goes there, smelling of toast?");
    }
    case "oven": {
      if (g.doughInOven) {
        g.bakePeeks = (g.bakePeeks || 0) + 1;
        if (g.bakePeeks >= 2 && !has(state, "loaf")) {
          g.doughInOven = false; g.baked = true; give(state, "loaf");
          note(state, "The sunrise loaf is baked.");
          return say(state, "Pip", "The bell! Golden, crackling, smelling of honey and morning. Out you come.", "bell");
        }
        return say(state, "Pip", "Through the little window: the dough is swelling and turning gold. A moment more…", "oven");
      }
      if (verb === "look")
        return say(state, "Pip", g.ovenLit
          ? "The oven roars softly, bricks glowing. Ready for dough."
          : g.coalInOven
            ? "Coal is laid and waiting for a match."
            : "The iron oven is stone cold. It needs coal from the tender deck.");
      if (verb === "take") return say(state, "Pip", "It's bolted to the floor, and heavier than the locomotive's opinions.");
      return say(state, "Pip", g.ovenLit ? "Hot! Careful, Pip." : "Cold iron. Coal first, then a match.");
    }
    case "starter": {
      if (verb === "look")
        return say(state, "Pip", g.starterAwake
          ? "Mother Dough bubbles and sighs, doubling with every rock of the train."
          : "Mother Dough, our starter since before I was born, asleep under her cloth. Warm water and honey wake her.");
      if (g.starterAwake && !g.bowlStarter) {
        g.bowlStarter = true;
        note(state, "A scoop of Mother Dough went into the bowl.");
        return say(state, "Pip", "One bubbling scoop into the mixing bowl. Thank you, Mother.", "success");
      }
      if (g.bowlStarter) return say(state, "Pip", "She's given enough. Let her rest and rise.");
      return say(state, "Pip", "She's asleep. Warm water and honey, Bramble said — in that order.");
    }
    case "bowl": {
      const inside = [g.bowlFlour && "flour", g.bowlSalt && "salt", g.bowlStarter && "starter"]
        .filter(Boolean).join(", ");
      if (verb === "look")
        return say(state, "Pip", inside ? `In the bowl: ${inside}.` : "The big mixing bowl, empty and expectant.");
      return say(state, "Pip", inside
        ? "It wants stirring with the wooden spoon once everything is in."
        : "Flour, salt and awakened starter go in here.");
    }
    case "recipe":
      note(state, "Recipe board: flour, salt, starter; bake till the bell.");
      return say(state, "Pip",
        "“Sunrise Loaf — flour, a twist of salt, Mother Dough awake. Stir with the wooden spoon. Bake till the bell.” Someone underlined 'awake' three times.");
    case "counter": {
      if (!g.tookCrumb && verb !== "look") {
        g.tookCrumb = true; give(state, "crumb");
        return say(state, "Pip", "A toast crumb from yesterday's loaf. Waste not.", "pickup");
      }
      return say(state, "Pip", "Crumbs and a dusting of flour. Yesterday's loaf was a good one.");
    }
    case "window":
      return say(state, "Pip",
        "The salt desert slides past, pink at the edges. Somewhere out there, the sun is tying its boots.");
    case "pantryDoor": state.scene = "pantry"; return say(state, "Pip", "Into the pantry. It smells of preserves and mouse.", "door");
    case "bakeryDoor": state.scene = "bakery"; return say(state, "Pip", "Back to the bakery car.", "door");
    case "tenderDoor": state.scene = "tender"; return say(state, "Pip", "Out onto the tender deck. Dawn wind, coal dust, sky.", "door");
    case "pantryDoor2": state.scene = "pantry"; return say(state, "Pip", "Back into the pantry.", "door");
    case "flourSack": {
      if (verb === "look") return say(state, "Pip", "Sacks of stone-milled flour, stencilled BRINEWICK MILL.");
      if (!has(state, "flour") && !g.bowlFlour) {
        give(state, "flour");
        return say(state, "Pip", "One small sack of flour, light as a held breath.", "pickup");
      }
      return say(state, "Pip", "One sack is plenty for a single loaf.");
    }
    case "honeyShelf": {
      if (has(state, "honey") || g.honeyUsed)
        return say(state, "Pip", "The shelf keeps its other jars. One honey is enough.");
      if (verb === "look")
        return say(state, "Pip", "A honey jar on the top shelf, glowing amber. Too high to reach from the floor.");
      if (!g.stoodOnStool)
        return say(state, "Pip", "Too high! I need the step stool — click it to climb up first.");
      give(state, "honey"); g.stoodOnStool = false;
      return say(state, "Pip", "Got it — Brinewick honey, still warm from yesterday's sun.", "pickup");
    }
    case "stool": {
      g.stoodOnStool = true;
      return say(state, "Pip", "Up on the stool. Now the top shelf is within reach — take the honey jar.", "step");
    }
    case "saltCrock": {
      if (verb === "look")
        return say(state, "Pip", g.mouseFed
          ? "The salt crock, unguarded at last."
          : "A crock of sea salt, with a mouse sitting on the lid like a tiny king.");
      if (!g.mouseFed)
        return say(state, "Nib", "Mine! Unless the baker brought toast…");
      if (!has(state, "salt") && !g.bowlSalt) {
        give(state, "salt");
        return say(state, "Pip", "A twist of sea salt, folded in brown paper.", "pickup");
      }
      return say(state, "Pip", "Enough salt. A loaf, not the sea.");
    }
    case "jars":
      return say(state, "Pip",
        "Pickled plums, cloudberry jam, and one jar labelled only 'DO NOT SHAKE — B.' Bramble's, presumably.");
    case "coalPile": {
      if (verb === "look") return say(state, "Pip", "A mountain of glossy coal, rattling with the rails.");
      if (!has(state, "coal") && !g.coalInOven) {
        give(state, "coal");
        return say(state, "Pip", "One perfect lump of coal. My apron will never forgive me.", "pickup");
      }
      return say(state, "Pip", "One lump heats the oven. More would smoke out the passengers.");
    }
    case "tank": {
      if (verb === "look")
        return say(state, "Pip", "The tender's water tank, with a brass tap. Cold, clean water.");
      return say(state, "Pip", "Select the tin cup, then click the tap to fill it.");
    }
    case "lamp":
      return say(state, "Pip",
        "The signal lamp burns green: line clear to Brinewick. All that stands between us and breakfast is bread.");
    case "desert":
      return say(state, "Pip",
        "Salt flats to the horizon, a cactus saluting as we pass. The sky is deciding between rose and gold.");
    default:
      return say(state, "Pip", "Nothing to do there.");
  }
}

function useItemOn(state, item, hotspotId) {
  const g = state.flags;
  const name = ITEMS[item] ? ITEMS[item].name : item;

  if (item === "coal" && hotspotId === "oven") {
    takeAway(state, "coal"); g.coalInOven = true;
    note(state, "Coal is laid in the oven.");
    return say(state, "Pip", "Coal laid in the firebox. Now a match, if Bramble trusts me with one.", "success");
  }
  if (item === "matches" && hotspotId === "oven") {
    if (!g.coalInOven) return say(state, "Pip", "A match in an empty oven is just a tiny, sad sunrise. Coal first.");
    if (g.ovenLit) return say(state, "Pip", "Already roaring. Save the matches.");
    g.ovenLit = true;
    note(state, "The oven is lit.");
    return say(state, "Pip", "Whoomph. The coal catches, the bricks begin to glow, and the whole car smells of warm iron.", "fire");
  }
  if (item === "cup" && hotspotId === "tank") {
    takeAway(state, "cup"); give(state, "water");
    return say(state, "Pip", "The cup fills, cold and clear, splashing with the rhythm of the rails.", "water");
  }
  if (item === "water" && hotspotId === "oven") {
    if (!g.ovenLit) return say(state, "Pip", "On a cold oven? It would stay cold, and Mother Dough would stay asleep.");
    takeAway(state, "water"); give(state, "warmWater");
    note(state, "Warm water, ready for Mother Dough.");
    return say(state, "Pip", "Bath-warm, just as Bramble said. Not hot — warm.", "success");
  }
  if ((item === "warmWater" || item === "honey") && hotspotId === "starter") {
    if (item === "warmWater") { takeAway(state, "warmWater"); g.starterWater = true; }
    if (item === "honey") { takeAway(state, "honey"); g.starterHoney = true; g.honeyUsed = true; }
    if (g.starterWater && g.starterHoney) {
      g.starterAwake = true;
      note(state, "Mother Dough is awake and bubbling.");
      return say(state, "Pip",
        "Bubbles! She sighs, stretches, and doubles before my eyes. Good morning, Mother Dough.", "success");
    }
    return say(state, "Pip", item === "warmWater"
      ? "She stirs… she needs honey too, a spoonful of sweetness."
      : "Honey in. Now warm water to wake her properly.");
  }
  if (item === "water" && hotspotId === "starter")
    return say(state, "Pip", "Cold water would send her back to sleep. Warm it on the lit oven first.");
  if (item === "flour" && hotspotId === "bowl") {
    takeAway(state, "flour"); g.bowlFlour = true;
    return say(state, "Pip", "Flour in, a small white mountain.", "success");
  }
  if (item === "salt" && hotspotId === "bowl") {
    takeAway(state, "salt"); g.bowlSalt = true;
    return say(state, "Pip", "A twist of sea salt over the flour.", "success");
  }
  if (item === "spoon" && hotspotId === "bowl") {
    if (g.bowlFlour && g.bowlSalt && g.bowlStarter) {
      give(state, "dough"); g.doughMade = true;
      note(state, "Dough stirred and rising.");
      return say(state, "Pip",
        "Stir, fold, stir — the dough comes together soft and golden, sighing with bubbles.", "success");
    }
    const missing = [!g.bowlFlour && "flour", !g.bowlSalt && "salt", !g.bowlStarter && "awakened starter"]
      .filter(Boolean).join(", ");
    return say(state, "Pip", `Not yet — the bowl still needs ${missing}.`);
  }
  if (item === "dough" && hotspotId === "oven") {
    if (!g.ovenLit) return say(state, "Pip", "Into a cold oven? She'd just sit there, dreaming. Light it first.");
    takeAway(state, "dough"); g.doughInOven = true; g.bakePeeks = 0;
    note(state, "The dough is in the oven. Wait for the bell.");
    return say(state, "Pip", "In she goes. Now we wait for the bell — click the oven to peek.", "oven");
  }
  if (item === "loaf" && hotspotId === "bramble") return finishGame(state);
  if (item === "crumb" && hotspotId === "mouse") return feedMouse(state);
  if (item === "crumb" && hotspotId === "bramble")
    return say(state, "Bramble", "A crumb? Pip, I run a railway, not a dovecote.");
  if (item === "spoon" && hotspotId === "starter")
    return say(state, "Pip", g.starterAwake ? "Gently does it — scoop her into the bowl by clicking the jar." : "Poking a sleeping starter helps no one.");
  return say(state, "Pip", `Using the ${name.toLowerCase()} there won't help. Think like a baker, Pip.`);
}

function finishGame(state) {
  takeAway(state, "loaf");
  state.ended = true;
  note(state, "Delivered: one sunrise loaf, on time.");
  return say(state, "Bramble",
    "Warm bread, on time, as the sun comes up. Pip — the Dawnline arrives as a proper train today. Breakfast is served!", "bell");
}
