# sunrise-loaf

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/nmlyz/sunrise-loaf/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/nmlyz/sunrise-loaf/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

The Sunrise Loaf is a complete point-and-click adventure aboard the Dawnline, a dawn train crossing a salt desert. As apprentice baker Pip, you light the iron oven with coal from the tender deck, wake the sleeping starter Mother Dough with warm water and honey, trade a toast crumb to the mouse who guards the salt, and bake the loaf before the passengers wake. Three hand-painted canvas scenes, dialogue choices with a conductor who remembers your progress, an inventory with item combinations, a verb bar (Look / Talk / Use / Take), hints, a journal, generated sound effects, keyboard play, and save/resume — all in static files with no network requests and no external assets.

## Run it

```sh
python3 -m http.server 8000 --directory game
# then open http://localhost:8000 in a desktop browser
```

Controls: click a brass-marked object, choose a verb, select an inventory item and click where it belongs. Keys `1`–`4` switch verbs, `←`/`→` walk, `Enter` uses the nearest object, `H` hint, `J` journal, `S` save, `M` sound.

## Layout

- `game/index.html` — page shell and panels
- `game/js/story.js` — story data and puzzle logic (pure state transitions)
- `game/js/scenes.js` — hand-painted canvas scenes and characters
- `game/js/audio.js` — generated WebAudio sound effects and train ambience
- `game/js/main.js` — input, walking, dialogue, inventory, save/resume
- `tests/walkthrough.test.mjs` — automated full playthrough (`node --test tests/walkthrough.test.mjs`)
- `main.ts` — copies `game/` and `screenshots/` to the output directory and writes `dossier.json`

---

<sub>Entered on [make.fun](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000) · The Sunrise Loaf — a point-and-click bakery adventure aboard the Dawnline.</sub>
