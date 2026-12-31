import fs from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { dump as yamlDump } from 'js-yaml';
import { CATEGORY_DIRS, getCampaignRoot, resolveCampaignPath } from './paths';

const seedPromises = new Map<string, Promise<void>>();

const SAMPLE_CONFIG = {
  campaign_title: 'The Whispering Fen Chronicles',
  art_style_prompt:
    'warm watercolor and ink storybook illustration, clean white background, whimsical fantasy, crisp delicate dark brown ink linework, soft emerald and golden-amber washes',
  active_heroes: ['leo-the-knight', 'mira-the-ember-mage'],
};

const SAMPLE_FILES: Array<{ relativePath: string; content: string }> = [
  {
    relativePath: 'rules/core-overview.md',
    content: `---
title: Hero Kids Core Rules Overview
category: core
tags:
  - rules
  - quick-reference
---

# Hero Kids Core Rules — Quick Reference

*Hero Kids* uses fast, kid-friendly **6-sided dice pools (d6)**. You never add the dice together — just compare each side's **single highest die**!

## Core Dice Rolls
- **Attack vs. Defense:** The attacker rolls their **Melee**, **Ranged**, or **Magic** dice pool. The defender rolls their **Armor** dice pool.
- **Highest Die Wins:** Compare the single highest die rolled by each side. **Ties go to the attacker!**
- **Damage:** Every normal hit deals **1 Health box** of damage (unless a special move or item says otherwise).
- **Special Checks:** Use the closest pool for skill checks (climbing = Melee, sneaking/spotting = Ranged, reading runes = Magic). Roll **1d6** if no pool applies, or **2d6** if a hero's trait helps.

## Health Boxes (Heroes & Monsters)
Heroes have **4 Health Boxes**:
1. **Uninjured** (full health)
2. **Bruised** (1 damage)
3. **Hurt** (2 damage)
4. **KO'd** (3rd hit knocks the hero out until healed!)

*Tip:* Print 3×3 cards from the Print Studio to get blank checkboxes right on each hero and monster card.

## On Your Turn
Each hero gets **1 Move** (up to 4 squares) and **1 Action**:
- **Attack** (Melee, Ranged, or Magic)
- **Use an Item** (like [[frost-boomerang]] or [[glowing-berry-potion]])
- **Special Move** (unique hero ability)
- **Help a Friend** (give an ally +1 bonus die on their next roll)
- **Heal** (drink a potion or spend a calm turn catching your breath)

> For table tweaks and custom rewards, always check [[house-rules]] before generating new monsters or treasure!
`,
  },
  {
    relativePath: 'rules/house-rules.md',
    content: `---
title: DM House Rules & Tweaks
category: house-rule
tags:
  - house-rule
  - homebrew
  - ai-context
---

# House Rules — The Whispering Fen Table

*These rules are automatically injected into the AI Writers' Room when generating new creatures, items, or encounters.*

## 1. Heroic Star Tokens (Kid Confidence Rule)
- Every player starts each session with **1 wooden Star Token**.
- Spending a Star Token lets a hero **re-roll all dice** on a failed roll OR add **+1 die** to a creative stunt (swinging on a vine, befriending a cranky goblin like [[snaggle-the-goblin]], etc.).
- Players earn a new Star Token whenever they show great teamwork or solve a puzzle without fighting.

## 2. Monster Balance Guidelines
- **Regular minions** (like [[moss-goblin-raider]]): **2 Health**, highest attack pool **2d6**, Armor **1d6**.
- **Mini-bosses / Guardians** (like [[swamp-golem]]): **4–5 Health**, highest attack pool **3d6**, Armor **2d6**, and **1 telegraphed special move** kids can dodge or outsmart!
- Every creature must have a **non-combat way to win** (riddle, snack, shiny trade, or calming melody) noted in its Markdown body.

## 3. Potion Brewing & Loot
- Defeated woodland monsters drop **1 quirky ingredient** (glowing moss, frog sparkle, warm ember pebble).
- Between sessions, [[elder-bramble]] can brew 2 ingredients into a **1–2 use potion** (like [[glowing-berry-potion]]).
- New magic items should have **simple, exciting effects** (1 sentence) and explicit **uses** (e.g., \`1 use\`, \`Once per encounter\`, or \`Always active\`).

## 4. Critical 6s Flourish
- If a hero rolls **two or more 6s** on an attack, they trigger a **Heroic Flourish**: either deal **+1 bonus damage** OR push the target 2 squares into a fun hazard (mud puddle, lily pond, pile of leaves).

## 5. Level-Up Bonus Dice
- After every **3 played sessions**, each hero chooses **+1 permanent bonus die** to add to Melee, Ranged, Magic, or Armor (maximum pool of **4d6**).
`,
  },
  {
    relativePath: 'sessions/01-the-goblin-bridge.md',
    content: `---
title: The Goblin Bridge
session_number: 1
date: '2026-12-15'
status: played
featured_entities:
  - leo-the-knight
  - mira-the-ember-mage
  - snaggle-the-goblin
  - moss-goblin-raider
  - frost-boomerang
tags:
  - bridge
  - goblins
  - starter
---

# Session 1 — The Goblin Bridge

## Summary of What Happened
[[leo-the-knight]] and [[mira-the-ember-mage]] set out from Willowbrook after [[elder-bramble]] noticed shiny lanterns vanishing from the road to the [[sunken-ruins]].

At the old arched stone bridge, two mischievous [[moss-goblin-raider|Moss Goblin Raiders]] demanded "three shiny rocks or one really good joke" as a toll! Mira launched a harmless spark puff that startled the scouts, and Leo held the bridge while trading a brass whistle to win over their packmaster, [[snaggle-the-goblin]].

## Key Discoveries
- **[[snaggle-the-goblin]]** turned out to be friendly and terrified of a "big mossy stomper" waking up near the lily pond.
- Behind the bridge arch, the heroes discovered a forgotten satchel containing the **[[frost-boomerang]]**.
- Snaggle drew a crooked chalk arrow pointing northeast toward the [[sunken-ruins]] and promised to share his button stash if the heroes calm the pond guardian.

## Open Plot Hooks
- Who woke the giant [[swamp-golem]] guarding the sunken altar?
- Snaggle heard a strange humming coming from the carved stone ruins at dusk.
`,
  },
  {
    relativePath: 'sessions/02-whispers-in-the-sunken-ruins.md',
    content: `---
title: Whispers in the Sunken Ruins
session_number: 2
date: '2026-12-30'
status: planned
featured_entities:
  - leo-the-knight
  - mira-the-ember-mage
  - elder-bramble
  - snaggle-the-goblin
  - swamp-golem
  - moss-goblin-raider
  - glowing-berry-potion
tags:
  - ruins
  - boss-fight
  - mystery
---

# Session 2 — Whispers in the Sunken Ruins

## Opening Read-Aloud
> *Morning mist curls around the mossy stones of the [[sunken-ruins]]. Across the lily-pad pond, something tall and stone-shouldered shifts with a gentle splash. Somewhere behind the crumbling archway, a tiny goblin waves a bright handkerchief for your attention.*

## Planned Encounters (Map: [[sunken-ruins]])
1. **Pin #1 — Stone Bridge Scouts:** Two [[moss-goblin-raider|Moss Goblin Raiders]] playing pebble-toss. They flee or help if offered berries or impressed with a joke.
2. **Pin #2 — Snaggle's Hidey-Hole:** [[snaggle-the-goblin]] peeks out from the ruined archway and gifts the heroes a fresh [[glowing-berry-potion]] brewed from [[elder-bramble]]'s recipe.
3. **Pin #3 — Lily Pond Awakening:** The [[swamp-golem]] rises when anyone splashes loudly or touches the carved altar before humming the river lullaby.
4. **Pin #4 — Altar Clue:** Beneath the glowing runes sits an etched stone plate showing the missing lantern core.

## Treasure & Rewards
- **[[glowing-berry-potion]]** (from Snaggle or brewed from pond moss)
- **Heroic Star Token** if the kids soothe the [[swamp-golem]] without reducing it to 0 Health!
- 1 drop of **Singing Dew** (can be brewed per [[house-rules]]).

## Notes for the DM
- Keep the tone playful and brave — let [[leo-the-knight]] block splashing mud waves while [[mira-the-ember-mage]] reads the glowing runes.
`,
  },
  {
    relativePath: 'entities/heroes/leo-the-knight.md',
    content: `---
name: Leo the Knight
type: hero
melee: 3
ranged: 0
magic: 0
armor: 2
health: 4
special_move: 'Shield Guard: Jump beside a friend and block the next attack with +1 Armor die.'
has_3d_mini: true
image: /api/assets/leo-the-knight.png
tags:
  - hero
  - knight
  - melee
  - starter
---

# Leo the Knight

A cheerful, determined young defender wearing a bright red cape and carrying a round wooden shield painted with a golden star.

## Personality & Roleplay Hooks
- Always steps in front of smaller creatures and lost travelers.
- Keeps three extra bandages and a peanut-butter biscuit in his belt pouch.
- **Best Friend:** [[mira-the-ember-mage]] — they never leave Willowbrook without checking their pack twice.

## Gear & Bonds
- Trained by [[elder-bramble]] in fair-play knighthood ("A shield is for protecting, not showing off!").
- Currently carrying a spare lucky button traded from [[snaggle-the-goblin]].
`,
  },
  {
    relativePath: 'entities/heroes/mira-the-ember-mage.md',
    content: `---
name: Mira the Ember Mage
type: hero
melee: 0
ranged: 1
magic: 3
armor: 1
health: 4
special_move: 'Acorn Spark: Toss a dancing ember burst up to 4 squares to light torches or dazzle foes (3d6 Magic).'
has_3d_mini: true
image: /api/assets/mira-the-ember-mage.png
tags:
  - hero
  - mage
  - magic
  - starter
---

# Mira the Ember Mage

A curious young spellcaster in a mossy pointed hat and cozy amber scarf whose oak staff holds a softly glowing ember acorn.

## Personality & Roleplay Hooks
- Loves sketching glowing runes, frogs, and funny goblin hats in her pocket notebook.
- Her scarf puffs warm cinnamon smoke whenever she rolls a 6!
- **Bond:** Teamed up with [[leo-the-knight]] to uncover the mystery of the [[sunken-ruins]].

## Spellbook Notes
- Can gently warm wet boots, illuminate dark ruins, or read ancient carved letters near the altar.
- Curious about testing the [[frost-boomerang]] alongside her acorn fire magic.
`,
  },
  {
    relativePath: 'entities/npcs/snaggle-the-goblin.md',
    content: `---
name: Snaggle the Goblin
type: npc
role: Quirky Collector & reluctant guide
attitude: Friendly (after trades)
has_3d_mini: false
image: /api/assets/snaggle-the-goblin.png
tags:
  - npc
  - goblin
  - merchant
  - fen
---

# Snaggle the Goblin

A tiny, earnest green goblin weighed down by an oversized patched backpack bursting with shiny buttons, bent spoons, brass keys, and soggy chalk maps.

## Voice & Mannerisms
- Speaks in brisk, enthusiastic bursts: *"Oooh, shiny! Fair trade, yes-yes?"*
- Counts treasure by tapping buttons against his tin mug.
- Secretly scared of big frogs and thunder.

## Roleplay Hooks
- Knows secret dry stepping-stones across the [[sunken-ruins]].
- Met the heroes during [[01-the-goblin-bridge]] and now tries to warn them about the grumpy [[swamp-golem]].
- Willing to trade a [[glowing-berry-potion]] for a cool pebble, a silly story, or a shiny brass button.
`,
  },
  {
    relativePath: 'entities/npcs/elder-bramble.md',
    content: `---
name: Elder Bramble
type: npc
role: Village Elder & Potion Brewer
attitude: Warm & Wise
has_3d_mini: false
image: /api/assets/elder-bramble.png
tags:
  - npc
  - willowbrook
  - mentor
  - alchemy
---

# Elder Bramble

The kindly elder of Willowbrook, draped in a mossy hooded shawl and carrying a brass lantern that never blows out in the wind.

## Voice & Mannerisms
- Chuckles softly and taps his gnarled walking stick when thinking.
- Gives kids warm spiced cider and simple riddles before every quest.

## Services & Story Hooks
- Brews monsters' quirky drops into useful potions per [[house-rules]] (like [[glowing-berry-potion]]).
- First sent [[leo-the-knight]] and [[mira-the-ember-mage]] to investigate the vanishing lanterns near [[01-the-goblin-bridge]].
- Knows the old lullaby that calms the [[swamp-golem]] — if the heroes ask nicely!
`,
  },
  {
    relativePath: 'entities/creatures/swamp-golem.md',
    content: `---
name: Swamp Golem
type: creature
melee: 3
ranged: 1
magic: 0
armor: 2
health: 5
special_move: 'Mud Splash Slam: Slams the pond, soaking everyone within 2 squares (knocked back 1 square on a hit).'
has_3d_mini: false
image: /api/assets/swamp-golem.png
tags:
  - monster
  - boss
  - fen
  - construct
---

# Swamp Golem

A towering, gentle-hearted giant built from stacked river stones, tangled roots, soft moss, and two blooming lily pads perched on its shoulders. Its glowing amber pebble eyes blink slowly like fireflies.

## Visual Description (For Art & Read-Aloud)
Tall mossy boulder creature with woven vine arms, miniature pink lily pad flowers growing on its shoulders, round friendly stone jaw, warm golden glowing pebble eyes, standing knee-deep in fen water.

## Combat Tactics
- Starts asleep beneath the lily-pad pond in the [[sunken-ruins]].
- Uses **Mud Splash Slam** when startled, telegraphing the move for one full turn (*"It raises both giant mossy hands high over its head!"*).
- Vulnerable to chilly effects like [[frost-boomerang]], which freezes its mud joints for 1 turn.

## Non-Combat Solution (House Rule!)
- The Swamp Golem isn't evil — it just has a **loud hiccup** and misses the old river song!
- Heroes can calm it down by humming [[elder-bramble]]'s lullaby, stacking fallen stones neatly back on its shoulder, or sharing a sweet berry.
`,
  },
  {
    relativePath: 'entities/creatures/moss-goblin-raider.md',
    content: `---
name: Moss Goblin Raider
type: creature
melee: 1
ranged: 2
magic: 0
armor: 1
health: 2
special_move: 'Pebble Trick-Shot: Ricochets a smooth stone off a shield to bounce behind cover (2d6 Ranged).'
has_3d_mini: false
image: /api/assets/moss-goblin-raider.png
tags:
  - monster
  - goblin
  - minion
  - fen
---

# Moss Goblin Raider

Quick, giggling forest goblins dressed in stitched oak-leaf hoods and mossy capes. They prefer pranks, pebble slingshots, and dramatic retreats over serious fights.

## Visual Description (For Art & Read-Aloud)
Mischievous small green goblin wearing an oversized leaf-patch hood, ragged moss cape, leather pouch full of round pebbles, holding a forked wooden slingshot with a cheeky grin.

## Tactics & Quirks
- Always hides behind bridge rails or fallen logs before slinging pebbles.
- Surrenders immediately if the heroes beat them with a clever joke, share snacks, or tell [[snaggle-the-goblin]] to call them off.
- Drops **1 shiny pebble or glowing moss clump** (useful for potion brewing under [[house-rules]]).
`,
  },
  {
    relativePath: 'entities/items/frost-boomerang.md',
    content: `---
name: Frost Boomerang
type: item
effect: 'Throw up to 4 squares (2d6 Ranged). Deals 1 damage and freezes a target’s feet in frost for 1 turn, then flies right back to your hand.'
uses: Once per encounter
image: /api/assets/frost-boomerang.png
tags:
  - treasure
  - ranged
  - frost
  - weapon
---

# Frost Boomerang

A smoothly carved pale ice-blue wooden boomerang wrapped with a warm brown leather grip and etched with swirling winter runes. Tiny sparkles of snow drift off its tip when swung.

## Where It Was Found
Discovered tucked behind the stone archway at the end of [[01-the-goblin-bridge]] (and marked on the [[sunken-ruins]] altar map!).

## Fun Tabletop Uses
- Freezes slippery stepping stones so heroes can cross the pond safely.
- Chills the muddy joints of the [[swamp-golem]], buying an extra turn to calm it down.
`,
  },
  {
    relativePath: 'entities/items/glowing-berry-potion.md',
    content: `---
name: Glowing Berry Potion
type: item
effect: 'Restore 2 Health boxes immediately and glow softly like a lantern for 10 minutes.'
uses: 1 use
image: /api/assets/glowing-berry-potion.png
tags:
  - potion
  - healing
  - brewed
  - treasure
---

# Glowing Berry Potion

A round corked glass bottle tied with twine and a tiny dried leaf charm. Inside swirls a fizzy emerald-and-amber elixir filled with floating glowing berries.

## Recipe Notes
Brewed by [[elder-bramble]] using 2 fen ingredients under our [[house-rules]] potion system. Tastes like warm apple cider and fizzy blueberries!
`,
  },
];

const SAMPLE_MAP = {
  title: 'Sunken Ruins of the Whispering Fen',
  image: '/api/assets/sunken-ruins-map.png',
  pins: [
    {
      id: 'pin-bridge-scouts',
      number: 1,
      xPercent: 22,
      yPercent: 76,
      label: 'Old Stone Bridge',
      notes: 'Two cheeky scouts guard the crossing with slingshots. Easily bribed with jokes or snacks.',
      linkedEntitySlug: 'moss-goblin-raider',
    },
    {
      id: 'pin-snaggle-arch',
      number: 2,
      xPercent: 74,
      yPercent: 52,
      label: 'Mossy Archway Hideout',
      notes: 'Snaggle peeks out from behind the fallen pillar waving a lantern and offering a Berry Potion.',
      linkedEntitySlug: 'snaggle-the-goblin',
    },
    {
      id: 'pin-lily-pond',
      number: 3,
      xPercent: 48,
      yPercent: 52,
      label: 'Lily-Pad Pond',
      notes: 'The Swamp Golem sleeps beneath the surface here. Loud splashing wakes it immediately!',
      linkedEntitySlug: 'swamp-golem',
    },
    {
      id: 'pin-stone-altar',
      number: 4,
      xPercent: 60,
      yPercent: 25,
      label: 'Carved Stone Altar',
      notes: 'Ancient river lullaby runes etched into the dais. A chilly relic rests beside the base.',
      linkedEntitySlug: 'frost-boomerang',
    },
  ],
};

async function copySeedAssets(targetAssetsDir: string): Promise<void> {
  const sourceDir = path.resolve(process.cwd(), 'public', 'seed-assets');
  if (!existsSync(sourceDir)) {
    return;
  }
  const entries = await fs.readdir(sourceDir, { withFileTypes: true });
  for (const entry of entries) {
    if (!entry.isFile()) continue;
    const src = path.join(sourceDir, entry.name);
    const dest = path.join(targetAssetsDir, entry.name);
    if (!existsSync(dest)) {
      await fs.copyFile(src, dest);
    }
  }
}

async function runSeed(): Promise<void> {
  const root = getCampaignRoot();
  if (existsSync(root)) {
    return;
  }

  // Create full directory hierarchy
  await fs.mkdir(root, { recursive: true });
  for (const relDir of Object.values(CATEGORY_DIRS)) {
    await fs.mkdir(resolveCampaignPath(relDir), { recursive: true });
  }

  // Write config.yaml
  const configPath = resolveCampaignPath('config.yaml');
  await fs.writeFile(configPath, yamlDump(SAMPLE_CONFIG, { lineWidth: 100 }), 'utf-8');

  // Write sample markdown files
  for (const file of SAMPLE_FILES) {
    const target = resolveCampaignPath(file.relativePath);
    await fs.mkdir(path.dirname(target), { recursive: true });
    await fs.writeFile(target, file.content, 'utf-8');
  }

  // Write sample map YAML
  const mapPath = resolveCampaignPath('maps', 'sunken-ruins.yaml');
  await fs.writeFile(mapPath, yamlDump(SAMPLE_MAP, { lineWidth: 100 }), 'utf-8');

  // Copy cohesive starter illustrations into ./campaign/assets/
  await copySeedAssets(resolveCampaignPath(CATEGORY_DIRS.assets));
}

export async function ensureCampaignSeeded(): Promise<void> {
  const root = getCampaignRoot();
  if (existsSync(root)) {
    return;
  }
  let promise = seedPromises.get(root);
  if (!promise) {
    promise = runSeed().finally(() => {
      seedPromises.delete(root);
    });
    seedPromises.set(root, promise);
  }
  await promise;
}
