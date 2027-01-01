import fs from 'node:fs/promises';
import { existsSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { dump as yamlDump } from 'js-yaml';
import { CATEGORY_DIRS, getCampaignRoot, resolveCampaignPath } from './paths';

const IGNORED_ENTRIES = new Set([
  '@eaDir',
  '.DS_Store',
  'Thumbs.db',
  '.gitkeep',
  '#recycle',
  'desktop.ini',
]);

function isCampaignInitialized(root: string): boolean {
  if (!existsSync(root)) {
    return false;
  }
  if (existsSync(path.join(root, 'config.yaml'))) {
    return true;
  }
  try {
    const entries = readdirSync(root);
    return entries.some((name) => !IGNORED_ENTRIES.has(name));
  } catch {
    return true;
  }
}

const seedPromises = new Map<string, Promise<void>>();

const SAMPLE_CONFIG = {
  campaign_title: 'De Kronieken van het Fluistermoeras',
  art_style_prompt:
    'warm watercolor and ink storybook illustration, clean white background, whimsical fantasy, crisp delicate dark brown ink linework, soft emerald and golden-amber washes',
  active_heroes: ['leo-the-knight', 'mira-the-ember-mage'],
};

const SAMPLE_FILES: Array<{ relativePath: string; content: string }> = [
  {
    relativePath: 'rules/core-overview.md',
    content: `---
title: Hero Kids Basisregels — Sneloverzicht
category: core
tags:
  - regels
  - naslagwerk
---

# Hero Kids Basisregels — Sneloverzicht

*Hero Kids* gebruikt snelle, kindvriendelijke **zeskantige dobbelstenen (d6)**. Je telt de dobbelstenen **nooit** bij elkaar op — alleen de **hoogste enkele steen** telt!

## De 4 Poelen & Bereik
- **Handwapen (Kracht):** aangrenzende doelen (+1 d6 tegen een gevallen doel).
- **Afstand (Behendigheid):** doelen tot **6 velden** ver met vrije zichtlijn (−1 d6 aangrenzend).
- **Magie (Intelligentie):** doelen tot **4 velden** ver met vrije zichtlijn.
- **Verdediging:** verdedigen tegen elke binnenkomende aanval.
- **Gelijkspel wint de aanvaller!** Elke normale treffer doet **1 schade**.

## Levenskracht-vakken (rechts → links afstrepen)
- **Zwak monster (volgeling):** \`[KO]\` (1 vak)
- **Normaal monster:** \`[KO] [Gewond]\` (2 vakken)
- **Held / Sterk monster:** \`[KO] [Gewond] [Gekneusd]\` (3 vakken)
- **Baas:** \`[KO] [Gewond] [Gekneusd] [Geschaafd]\` (4 vakken)

## Bekwaamheidstoetsen
Rol **1 basis-d6 + relevante poel + 1 extra d6** (als een *Vaardigheid* of *Bezitting* helpt):
- **Makkelijk:** 4 · **Normaal:** 5 · **Moeilijk:** 6

## Genezing
- **Toverdrank (1 actie):** herstelt **alle** levenskracht (of wekt een KO-held).
- **Uitrusten na een gevecht:** verwijdert **1 schade** (KO → Gewond → Gekneusd → heel).

> Bekijk ook het tabblad **Spelregels** in de studio voor de volledige Woordenlijst, alle 10 Vaardigheden en de interactieve Bekwaamheidstoets-calculator! En check [[house-rules]] voor onze eigen tafelregels.
`,
  },
  {
    relativePath: 'rules/house-rules.md',
    content: `---
title: Huisregels van onze Speltafel
category: house-rule
tags:
  - huisregel
  - homebrew
  - ai-context
---

# Huisregels — Fluistermoeras Speltafel

*Deze huisregels worden automatisch meegegeven aan de AI Schrijfkamer bij het bedenken van nieuwe monsters, voorwerpen en ontmoetingen.*

## 1. Heldenster-fiches (Zelfvertrouwen-regel)
- Elke speler begint elke sessie met **1 houten Ster-fiche**.
- Een Ster uitgeven betekent: **alle dobbelstenen opnieuw gooien** bij een misser ÓF **+1 extra d6** bij een creatieve stunt (zoals vriendschap sluiten met [[snaggle-the-goblin]]).
- Spelers verdienen een nieuw fiche door goed samen te werken of een puzzel geweldloos op te lossen.

## 2. Monsterbalans & Niet-Gewelddadige Oplossing
- Volg de officiële schaling: volgeling 1 vak (\`KO\`), normaal monster 2 vakken, sterk monster 3 vakken, baas 4 vakken.
- Elk monster krijgt bij voorkeur een **niet-gewelddadige uitweg** (raadsel, hapje, ruilhandel of slaapliedje) in de beschrijving.

## 3. Toverdranken Brouwen
- Verslagen monsters laten **1 grappig ingrediënt** achter (gloeiend mos, kikkervonk, warme eikel).
- Tussen sessies brouwt [[elder-bramble]] van 2 ingrediënten een vers voorwerp (zoals [[glowing-berry-potion]]).

## 4. Dubbele 6-en Feestje
- Rolt een held **twee of meer 6-en** op een aanval? Dan krijgt die een **Heldenzwaai**: +1 bonus-schade ÓF duw het doel 2 velden weg in een modderplas of bladerhoop!
`,
  },
  {
    relativePath: 'sessions/01-the-goblin-bridge.md',
    content: `---
title: De Goblinbrug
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
  - brug
  - goblins
  - starter
---

# Sessie 1 — De Goblinbrug

## Wat er gebeurde
[[leo-the-knight]] en [[mira-the-ember-mage]] trokken eropuit vanuit Wilgenbeek nadat [[elder-bramble]] merkte dat er lantaarns verdwenen op het pad naar de [[sunken-ruins]].

Bij de oude stenen boogbrug eisten twee ondeugende [[moss-goblin-raider|Mosgoblin Rovers]] *"drie glimmende steentjes of één hele goede grap"* als tol! Mira liet een onschuldige vonkenpluim ontploffen waardoor de verkenners schrokken, en Leo ruilde een koperen fluitje om hun leider [[snaggle-the-goblin]] voor zich te winnen.

## Belangrijke Ontdekkingen
- **[[snaggle-the-goblin]]** bleek vriendelijk en doodsbenauwd voor een "grote bemoste stamper" bij de waterleliepoel.
- Achter de brugboog vonden de helden een vergeten tas met de **[[frost-boomerang]]**.
- Snaggle tekende een scheve krijtpijl richting de [[sunken-ruins]].

## Open Verhaallijnen
- Wie heeft de grote [[swamp-golem]] bij het altaar wakker gemaakt?
- Snaggle hoorde een vreemd gezoem uit de oude ruïnes bij schemering.
`,
  },
  {
    relativePath: 'sessions/02-whispers-in-the-sunken-ruins.md',
    content: `---
title: Gefluister in de Verzonken Ruïnes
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
  - ruines
  - eindbaas
  - mysterie
---

# Sessie 2 — Gefluister in de Verzonken Ruïnes

## Introductie (Voorlezen)
> *Ochtendmist krult rond de bemoste stenen van de [[sunken-ruins]]. Aan de overkant van de waterleliepoel beweegt iets groots met een zachte plons. Achter de vervallen boog zwaait een kleine goblin met een lantaarn.*

## Bijzonderheden (Plattegrond: [[sunken-ruins]])
- **Pin #1 — Stenen Brug:** Twee [[moss-goblin-raider|Mosgoblin Rovers]] spelen kiezel-gooien. Met *Overtuigen* of eten zijn ze meteen vriendjes.
- **Pin #2 — Snaggles Schuilplaats:** [[snaggle-the-goblin]] geeft de helden een [[glowing-berry-potion]] van [[elder-bramble]].
- **Pin #3 — Waterleliepoel:** De [[swamp-golem]] wordt wakker als iemand hard spettert of het altaar aanraakt zonder het rivierliedje te neuriën.
- **Pin #4 — Stenen Altaar:** Onder de oplichtende runen ligt een aanwijzing over de vermiste lantaarnkern.

## Bekwaamheidstoetsen
- *Intelligentie (Oplettendheid), drempel 4:* Hoor de diepe hik van de [[swamp-golem]] onder het water.
- *Intelligentie (Kennis), drempel 5:* Ontcijfer de runen van het rivierliedje bij het altaar.

## Monsters & Schaling
- **1 held:** 1 × [[moss-goblin-raider]], 1 × [[swamp-golem]]
- **2 helden:** 2 × [[moss-goblin-raider]], 1 × [[swamp-golem]]
- **3–4 helden:** 3 × [[moss-goblin-raider]], 1 × [[swamp-golem]]

## Tactieken & Uitkomst
- De helden verdienen een extra **Heldenster** als ze de [[swamp-golem]] kalmeren zonder hem KO te slaan!
- Daarna mogen ze **uitrusten** (1 schade herstellen) en een druppel *Zingende Dauw* meenemen voor [[house-rules|drankjes brouwen]].
`,
  },
  {
    relativePath: 'entities/heroes/leo-the-knight.md',
    content: `---
name: Leo de Ridder
type: hero
melee: 2
ranged: 0
magic: 0
armor: 2
health: 3
normal_attack: 'Snijdende Slag: Handwapen-aanval op een aangrenzend doel.'
special_move: 'Wervelwind: Verdeel je dobbelstenen over meerdere aangrenzende doelen (min. 1 d6 per doel).'
bonus_ability: 'Samenwerking: +1 extra d6 als je een doel aanvalt dat al is aangevallen door een metgezel sinds je laatste beurt.'
skills:
  - Overtuigen
inventory:
  - Toverdrank
  - Toverdrank
  - Eten
special_traits: []
has_3d_mini: true
image: /api/assets/leo-the-knight.png
tags:
  - held
  - ridder
  - handwapen
  - starter
---

# Leo de Ridder

Een vrolijke, vastberaden jonge beschermer in een rode cape met een rond houten schild waarop een gouden ster geschilderd is.

## Persoonlijkheid & Rollenspel-haakjes
- Stapt altijd tussen gevaar en kleinere wezens of verdwaalde reizigers.
- Bewaart drie pleisters en een pindakaaskoekje in zijn gordeltas.
- **Beste vriendin:** [[mira-the-ember-mage]] — ze checken altijd twee keer hun rugzak voor vertrek.

## Banden
- Opgeleid door [[elder-bramble]] (*"Een schild is om te beschermen, niet om mee op te scheppen!"*).
- Draagt een geluksknoopje dat hij ruilde met [[snaggle-the-goblin]].
`,
  },
  {
    relativePath: 'entities/heroes/mira-the-ember-mage.md',
    content: `---
name: Mira de Vonkentovenaar
type: hero
melee: 0
ranged: 0
magic: 2
armor: 1
health: 3
normal_attack: 'Vonkenbal: Magie-aanval op een doel tot 4 velden ver.'
special_move: 'Eikelvonk: Val alle aangrenzende doelen aan met 1 dobbelsteen elk — vriend én vijand!'
bonus_ability: 'Extra Kracht: Rol +1 extra aanvalsdobbelsteen zodra je schade hebt opgelopen.'
skills:
  - Kennis
inventory:
  - Toverdrank
  - Toverdrank
  - Kruiden
special_traits: []
has_3d_mini: true
image: /api/assets/mira-the-ember-mage.png
tags:
  - held
  - tovenaar
  - magie
  - starter
---

# Mira de Vonkentovenaar

Een nieuwsgierige jonge tovenares met een mosgroene puntmuts, warme barnsteensjaal en een eikenhouten staf met een zacht gloeiende eikel.

## Persoonlijkheid & Rollenspel-haakjes
- Tekent graag gloeiende runen, kikkers en gekke goblinhoeden in haar zakboekje.
- Haar sjaal puft warme kaneelrook uit zodra ze een 6 rolt!
- **Teamgenoot:** Trekt er samen met [[leo-the-knight]] op uit naar de [[sunken-ruins]].

## Spreukenboek
- Kan natte laarzen drogen, donkere ruïnes verlichten en oude stenen letters lezen.
- Nieuwsgierig om de [[frost-boomerang]] te combineren met haar vuurvonken!
`,
  },
  {
    relativePath: 'entities/npcs/snaggle-the-goblin.md',
    content: `---
name: Snaggle de Goblin
type: npc
role: Eigenwijze Verzamelaar & Gids
attitude: Vriendelijk (na ruilhandel)
has_3d_mini: false
image: /api/assets/snaggle-the-goblin.png
tags:
  - personage
  - goblin
  - koopman
---

# Snaggle de Goblin

Een piepkleine, enthousiaste groene goblin met een veel te grote rugzak vol glimmende knopen, kromme lepels, koperen sleutels en verregende krijtkaartjes.

## Stem & Maniertjes
- Praat in snelle, vrolijke stootjes: *"Oooh, glimmend! Eerlijke ruil, ja-ja?"*
- Telt zijn schatten door knopen tegen zijn tinnen mok te tikken.
- Stiekem bang voor hele grote kikkers en onweer.

## Rollenspel-haakjes
- Kent droge stapstenen dwars door de [[sunken-ruins]].
- Ontmoette de helden tijdens [[01-the-goblin-bridge]] en wil graag een [[glowing-berry-potion]] ruilen tegen een mooi steentje of goed verhaal.
`,
  },
  {
    relativePath: 'entities/npcs/elder-bramble.md',
    content: `---
name: Oudste Braam
type: npc
role: Dorpsoudste & Drankjesbrouwer
attitude: Warm & Wijs
has_3d_mini: false
image: /api/assets/elder-bramble.png
tags:
  - personage
  - mentor
  - alchemie
---

# Oudste Braam

De vriendelijke dorpsoudste van Wilgenbeek met een bemoste sjaal en een koperen lantaarn die zelfs in de storm niet uitwaait.

## Stem & Maniertjes
- Grinnikt zachtjes en tikt met zijn knoestige wandelstok wanneer hij nadenkt.
- Schenkt warme appelcider en verzint simpele raadsels voor elk vertrek.

## Diensten & Verhaalhaakjes
- Brouwt vreemde monster-ingrediënten om tot toverdranken volgens [[house-rules]] (zoals [[glowing-berry-potion]]).
- Kent het oude rivierliedje waarmee je de [[swamp-golem]] gerust kunt stellen.
`,
  },
  {
    relativePath: 'entities/creatures/swamp-golem.md',
    content: `---
name: Moerasgolem
type: creature
melee: 3
ranged: 1
magic: 0
armor: 2
health: 4
normal_attack: 'Modderklap: Handwapen-aanval op een aangrenzend doel.'
special_move: 'Moddergolf: Slaat op het water — iedereen binnen 2 velden wordt 1 veld weggeduwd bij een treffer.'
bonus_ability: 'Zwaar Steen: Magie en afstand tegen jou doen pas schade als de aanvaller minstens een 4 rolt, maar je kan niet harder dan 3 velden lopen.'
skills: []
inventory: []
special_traits: []
has_3d_mini: false
image: /api/assets/swamp-golem.png
tags:
  - monster
  - baas
  - moeras
---

# Moerasgolem

Een torenhoge maar goedhartige reus van rivierkeien, verweven wortels, zacht mos en twee bloeiende waterlelies op zijn schouders.

## Uiterlijk (Voorlezen / Art)
Grote ronde stenen kaak, gevlochten takkenarmen, zachtgroen mos, bloeiende roze waterlelies en warm gloeiende barnstenen oogjes.

## Tactieken
- Slaapt onder de waterleliepoel in de [[sunken-ruins]].
- Telegrafeert zijn **Moddergolf** één beurt van tevoren (*"Hij heft beide reuzenhanden hoog boven zijn hoofd!"*).
- De [[frost-boomerang]] bevriest tijdelijk zijn moddergewrichten.

## Niet-Gewelddadige Oplossing (Huisregel!)
- De Moerasgolem is niet kwaadaardig — hij heeft gewoon de **hik** en mist het oude rivierliedje!
- Zing [[elder-bramble]]'s slaapliedje, leg zijn gevallen stenen terug of geef hem een zoet besje.
`,
  },
  {
    relativePath: 'entities/creatures/moss-goblin-raider.md',
    content: `---
name: Mosgoblin Rover
type: creature
melee: 1
ranged: 2
magic: 0
armor: 1
health: 2
normal_attack: 'Kiezelslingers: Afstandsaanval tot 6 velden ver (−1 d6 aangrenzend).'
special_move: 'Trucschot: Stuitert een kiezel langs een schild om dekking te negeren.'
bonus_ability: 'Sluipkampioen: Krijgt +1 d6 verdediging wanneer hij achter struiken of stenen staat.'
skills:
  - Sluipen
inventory: []
special_traits: []
has_3d_mini: false
image: /api/assets/moss-goblin-raider.png
tags:
  - monster
  - goblin
  - moeras
---

# Mosgoblin Rover

Vlugge, giechelende bosgoblins met een muts van gestikte eikenbladeren en een houten katapult vol gladde steentjes.

## Tactieken & Eigenaardigheden
- Verstoppen zich altijd achter brugleuningen of boomstammen.
- Geven zich meteen over voor een sterke grap, lekker eten of op bevel van [[snaggle-the-goblin]].
- Laten **1 glimmend steentje of gloeiend mosje** achter (handig volgens [[house-rules]]).
`,
  },
  {
    relativePath: 'entities/items/frost-boomerang.md',
    content: `---
name: Vorstboemerang
type: item
item_kind: uitrusting
effect: 'Gooi tot 4 velden ver (2 d6 Afstand). Doet 1 schade, bevriest de voeten van het doel 1 beurt en vliegt terug in je hand.'
uses: 1× per ontmoeting
image: /api/assets/frost-boomerang.png
tags:
  - schat
  - afstand
  - ijs
---

# Vorstboemerang

Een lichtblauw houten boemerangetje met leren handvat en fijne ijsrunen. Bij elke worp dwarrelen er kleine sneeuwvonkjes af.

## Vindplaats
Gevonden achter de brugboog in [[01-the-goblin-bridge]] en aangeduid op de plattegrond van [[sunken-ruins]].

## Slim Gebruik
- Bevriest wiebelige stapstenen zodat de helden veilig oversteken.
- Remt de modderige gewrichten van de [[swamp-golem]] even af.
`,
  },
  {
    relativePath: 'entities/items/glowing-berry-potion.md',
    content: `---
name: Gloeiende Bessendrank
type: item
item_kind: voorwerp
effect: 'Herstelt direct alle levenskracht (of wekt een KO-held) en geeft 10 minuten zacht lantaarnlicht.'
uses: 1 gebruik
image: /api/assets/glowing-berry-potion.png
tags:
  - toverdrank
  - genezing
  - schat
---

# Gloeiende Bessendrank

Een rond glazen flesje met kurk, touwtje en een gedroogd blad. Binnenin bruist een smaragdgroene en barnsteenkleurige bessenelixer.

## Recept
Gebrouwen door [[elder-bramble]] volgens onze [[house-rules]]. Smaakt naar warme appelcider en bruisende bosbessen!
`,
  },
];

const SAMPLE_MAP = {
  title: 'Verzonken Ruïnes van het Fluistermoeras',
  image: '/api/assets/sunken-ruins-map.png',
  pins: [
    {
      id: 'pin-bridge-scouts',
      number: 1,
      xPercent: 22,
      yPercent: 76,
      label: 'Oude Stenen Brug',
      notes: 'Twee giechelende rovers met katapults. Snel om te kopen met een goede grap of hapjes.',
      linkedEntitySlug: 'moss-goblin-raider',
    },
    {
      id: 'pin-snaggle-arch',
      number: 2,
      xPercent: 74,
      yPercent: 52,
      label: 'Bemoste Boog-schuilplaats',
      notes: 'Snaggle gluurt achter de gevallen pilaar en geeft een Gloeiende Bessendrank.',
      linkedEntitySlug: 'snaggle-the-goblin',
    },
    {
      id: 'pin-lily-pond',
      number: 3,
      xPercent: 48,
      yPercent: 52,
      label: 'Waterleliepoel',
      notes: 'De Moerasgolem slaapt onder het wateroppervlak. Hard spetteren maakt hem wakker!',
      linkedEntitySlug: 'swamp-golem',
    },
    {
      id: 'pin-stone-altar',
      number: 4,
      xPercent: 60,
      yPercent: 25,
      label: 'Gekerfd Stenen Altaar',
      notes: 'Runen van het oude rivierliedje plus een koud relikwie naast de voet.',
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
  if (isCampaignInitialized(root)) {
    return;
  }

  await fs.mkdir(root, { recursive: true });
  for (const relDir of Object.values(CATEGORY_DIRS)) {
    await fs.mkdir(resolveCampaignPath(relDir), { recursive: true });
  }

  const configPath = resolveCampaignPath('config.yaml');
  await fs.writeFile(configPath, yamlDump(SAMPLE_CONFIG, { lineWidth: 100 }), 'utf-8');

  for (const file of SAMPLE_FILES) {
    const target = resolveCampaignPath(file.relativePath);
    await fs.mkdir(path.dirname(target), { recursive: true });
    await fs.writeFile(target, file.content, 'utf-8');
  }

  const mapPath = resolveCampaignPath('maps', 'sunken-ruins.yaml');
  await fs.writeFile(mapPath, yamlDump(SAMPLE_MAP, { lineWidth: 100 }), 'utf-8');

  await copySeedAssets(resolveCampaignPath(CATEGORY_DIRS.assets));
}

export async function ensureCampaignSeeded(): Promise<void> {
  const root = getCampaignRoot();
  if (isCampaignInitialized(root)) {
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
