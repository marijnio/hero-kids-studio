import type {
  CampaignConfig,
  WorldAccent,
  WorldKind,
  WorldTemplateId,
  WorldTemplateMeta,
} from './types';

export interface SeedFileEntry {
  relativePath: string;
  content: string;
}

export interface SeedMapEntry {
  slug: string;
  data: Record<string, unknown>;
}

export interface WorldTemplateDefinition {
  id: WorldTemplateId;
  label: string;
  shortDescription: string;
  defaultKind: WorldKind;
  defaultAccent: WorldAccent;
  defaultTitle: string;
  defaultDescription: string;
  config: Partial<CampaignConfig>;
  files: SeedFileEntry[];
  maps: SeedMapEntry[];
  /** Relative folder under public/seed-assets ('' = root public/seed-assets, null = none). */
  seedAssetsSubdir: string | null;
}

const DEFAULT_ART_STYLE =
  'warm watercolor and ink storybook illustration, clean white background, whimsical fantasy, crisp delicate dark brown ink linework, soft emerald and golden-amber washes';

const CORE_OVERVIEW_FILE: SeedFileEntry = {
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
};

const FLUISTERMOERAS_FILES: SeedFileEntry[] = [
  CORE_OVERVIEW_FILE,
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

const FLUISTERMOERAS_MAPS: SeedMapEntry[] = [
  {
    slug: 'sunken-ruins',
    data: {
      title: 'Verzonken Ruïnes van het Fluistermoeras',
      kind: 'overview',
      artMode: 'color',
      image: '/api/assets/sunken-ruins-map.png',
      pins: [
        {
          id: 'pin-bridge-scouts',
          number: 1,
          xPercent: 22,
          yPercent: 76,
          label: 'Oude Stenen Brug',
          notes:
            'Twee giechelende rovers met katapults. Snel om te kopen met een goede grap of hapjes.',
          linkedEntitySlug: 'moss-goblin-raider',
          linkedMapSlug: '',
          gridCell: '',
        },
        {
          id: 'pin-snaggle-arch',
          number: 2,
          xPercent: 74,
          yPercent: 52,
          label: 'Bemoste Boog-schuilplaats',
          notes:
            'Snaggle gluurt achter de gevallen pilaar en geeft een Gloeiende Bessendrank.',
          linkedEntitySlug: 'snaggle-the-goblin',
          linkedMapSlug: '',
          gridCell: '',
        },
        {
          id: 'pin-lily-pond',
          number: 3,
          xPercent: 48,
          yPercent: 52,
          label: 'Waterleliepoel',
          notes:
            'De Moerasgolem slaapt onder het wateroppervlak. Hard spetteren maakt hem wakker!',
          linkedEntitySlug: 'swamp-golem',
          linkedMapSlug: '',
          gridCell: '',
        },
        {
          id: 'pin-stone-altar',
          number: 4,
          xPercent: 60,
          yPercent: 25,
          label: 'Gekerfd Stenen Altaar',
          notes:
            'Runen van het oude rivierliedje plus een koud relikwie naast de voet.',
          linkedEntitySlug: 'frost-boomerang',
          linkedMapSlug: '',
          gridCell: '',
        },
      ],
    },
  },
];

const TUTORIAL_FILES: SeedFileEntry[] = [
  {
    relativePath: 'rules/studio-rondleiding.md',
    content: `---
title: Welkom in Hero Kids Studio — Snelstartgids
category: core
tags:
  - tutorial
  - snelstart
  - rondleiding
---

# Welkom in Hero Kids Studio!

Deze kant-en-klare tutorialwereld is gebaseerd op het officiële Nederlandse startersavontuur **[[02-kelder-vol-ratten|Kelder Vol Ratten]]**. Alles is al klaargezet met illustraties, plattegronden en gebalanceerde helden zodat je direct kunt spelen én ontdekken hoe de studio werkt.

## 5 dingen om nu te proberen
1. **Bekijk de 4 helden:** Open het tabblad **Helden** en bekijk [[bram-de-krijger]], [[fien-de-boogschutter]], [[noah-de-vuurtovenaar]] en [[lot-de-genezer]]. Alle vier zijn exact 4/4 gebalanceerd volgens de officiële 4-dobbelstenen-methode!
2. **Duik in de kaarten:** Open de overzichtskaart [[rivenshore-en-herberg]] en klik op een pin om door te zoomen naar de gevechtskaarten [[herbergkelder]] (kleur), [[geheimzinnige-grot]] (printvriendelijk zwart-wit!) en [[rattennest]].
3. **Lees het speelklare avontuur:** Open [[02-kelder-vol-ratten]] voor alle 5 ontmoetingen met voorleesteksten, bekwaamheidstoetsen en schaling voor 1–4 helden.
4. **Print alles voor de speltafel:** Ga naar de **Printstudio** voor 3×3 speelkaarten, vouwbare papieren miniaturen (kijk naar [[koning-rat]] en [[grote-rat]]!) en gevechtskaarten op ware schaal (2,5 × 2,5 cm per vak).
5. **Speel met Meerdere Werelden & Zandbak:** Klik linksboven op de **wereldkiezer** om naar de **Zandbak** te gaan (om vrijuit te testen) of maak een eigen campagne via **Werelden**.

> **Tip:** Wil je *Kelder Vol Ratten* zelf gaan aanpassen voor jouw groep? Klik op **Dupliceer als Eigen Campagne** op het Dashboard — dan blijft deze tutorialwereld schoon en kun je hem altijd opnieuw resetten!
`,
  },
  CORE_OVERVIEW_FILE,
  {
    relativePath: 'rules/house-rules.md',
    content: `---
title: Starter-Huisregels voor Jonge Helden
category: house-rule
tags:
  - huisregel
  - tutorial
  - ai-context
---

# Starter-Huisregels — Rivenshore

*Deze vriendelijke tafelregels worden automatisch meegegeven aan de AI Schrijfkamer bij het bedenken van nieuwe monsters, voorwerpen en avonturen.*

## 1. Heldenster-fiches
- Elke speler begint het avontuur met **1 Ster-fiche**.
- Besteed een fiche om **alle dobbelstenen opnieuw te gooien** óf **+1 extra d6** te verdienen met een slimme stunt (zoals ratten lokken met [[kaaslokker-van-maeve]]).

## 2. Rusten tussen kamers
- Na elke ontmoeting in [[02-kelder-vol-ratten]] mogen de helden kort **uitrusten**: ze herstellen **1 schadepunt** (KO → Gewond → Gekneusd → heel).

## 3. Creatieve oplossingen belonen
- Ook al is [[koning-rat]] een stoere baas, jonge helden mogen altijd slimme plannen bedenken (touw spannen met [[stevig-klimtouw]], kaas neerleggen, een enge illusie maken of de rattengaten dichtstoppen).
`,
  },
  // 4 officially 4/4-balanced heroes covering Melee, Ranged, Fire Magic, and Healing
  {
    relativePath: 'entities/heroes/bram-de-krijger.md',
    content: `---
name: Bram de Krijger
type: hero
melee: 2
ranged: 0
magic: 0
armor: 2
health: 3
normal_attack: 'Snijdende Slag: Handwapen-aanval op een aangrenzend doel.'
special_move: 'Wervelwind: Verdeel je dobbelstenen over meerdere aangrenzende doelen (minstens 1 d6 per doel).'
bonus_ability: 'Samenwerking: +1 extra dobbelsteen als je een doel aanvalt dat al is aangevallen door een metgezel sinds je laatste beurt.'
skills:
  - Spoorzoeken
inventory:
  - Toverdrank
  - Toverdrank
  - Eten
special_traits: []
has_3d_mini: true
image: /api/assets/bram-de-krijger.png
tags:
  - held
  - krijger
  - handwapen
  - tutorial
---

# Bram de Krijger

De dappere voorhoedevechter van Rivenshore! Met zijn ronde houten schild en korte oefenzwaard stapt Bram altijd als eerste de donkere [[herbergkelder]] in om zijn vrienden te beschermen.

## Dobbelsteen-opbouw (4/4)
- **Handwapen:** 2 d6 (2 pt)
- **Verdediging:** 2 d6 (2 pt)
- **Totaal:** 4 punten — *precies in balans!*

## Rollenspel-haakjes
- Heeft altijd zin in de familiediners bij [[maeve-herbergierster]] in *De Blok en Takel*.
- Wil dolgraag bewijzen dat hij klaar is om [[rogier-bediende]] te redden.
`,
  },
  {
    relativePath: 'entities/heroes/fien-de-boogschutter.md',
    content: `---
name: Fien de Boogschutter
type: hero
melee: 0
ranged: 2
magic: 0
armor: 1
health: 3
normal_attack: 'Pijl: Afstandsaanval op een doel tot 6 velden ver (−1 d6 tegen aangrenzende doelen).'
special_move: 'Gespleten Pijl: Verdeel je dobbelstenen over meerdere doelen tot 6 velden ver (niet aangrenzend).'
bonus_ability: 'Ontwijken: Als je schade oploopt door een aanval, mag je jezelf meteen 1 veld verplaatsen.'
skills:
  - Spoorzoeken
inventory:
  - Toverdrank
  - Toverdrank
  - Touw
special_traits: []
has_3d_mini: true
image: /api/assets/fien-de-boogschutter.png
tags:
  - held
  - jager
  - afstand
  - tutorial
---

# Fien de Boogschutter

Een oplettende bosloper met een groene mantel en een feilloos gevoel voor sporen. Fien ziet de kleinste pootafdrukken van een [[grote-rat]] in het stof!

## Dobbelsteen-opbouw (4/4)
- **Afstand:** 2 d6 (eerste steen kost 2 pt + tweede 1 pt = 3 pt)
- **Verdediging:** 1 d6 (1 pt)
- **Totaal:** 4 punten — *precies in balans!*

## Rollenspel-haakjes
- Neemt graag [[stevig-klimtouw]] mee voor de 3 meter hoge richel in de [[geheimzinnige-grot]].
- Blijft het liefst achter vaten staan en schiet vanuit dekking.
`,
  },
  {
    relativePath: 'entities/heroes/noah-de-vuurtovenaar.md',
    content: `---
name: Noah de Vuurtovenaar
type: hero
melee: 0
ranged: 0
magic: 2
armor: 1
health: 3
normal_attack: 'Vuurbal: Magie-aanval op een doel tot 4 velden ver.'
special_move: 'Steekvlam: Val alle aangrenzende doelen aan met 1 dobbelsteen elk — vriend én vijand!'
bonus_ability: 'Extra Kracht: Rol +1 extra aanvalsdobbelsteen zodra je schade hebt opgelopen.'
skills:
  - Kennis
inventory:
  - Toverdrank
  - Toverdrank
  - Eten
special_traits: []
has_3d_mini: false
image: /api/assets/noah-de-vuurtovenaar.png
tags:
  - held
  - tovenaar
  - magie
  - tutorial
---

# Noah de Vuurtovenaar

Een nieuwsgierige jonge magiër met een donkerblauwe puntmuts, warme barnsteensjaal en een staf waarvan de punt zacht knettert als een kampvuurtje.

## Dobbelsteen-opbouw (4/4)
- **Magie:** 2 d6 (eerste steen kost 2 pt + tweede 1 pt = 3 pt)
- **Verdediging:** 1 d6 (1 pt)
- **Totaal:** 4 punten — *precies in balans!*

## Studio-tip
Noah heeft \`has_3d_mini: false\` ingesteld — daarom verschijnt hij automatisch bij **Printstudio → Miniaturen** zodat je direct een papieren opvouwbare miniatuur kunt testen!
`,
  },
  {
    relativePath: 'entities/heroes/lot-de-genezer.md',
    content: `---
name: Lot de Genezer
type: hero
melee: 0
ranged: 0
magic: 2
armor: 1
health: 3
normal_attack: 'Brandend Licht: Magie-aanval op een doel tot 4 velden ver.'
special_move: 'Genezende Handen: Genees 1 schadepunt van jezelf of van een aangrenzende metgezel.'
bonus_ability: 'Toverdrank Brouwer: Vul na elke ontmoeting één gebruikte toverdrank van jou of een metgezel aan.'
skills:
  - Kennis
inventory:
  - Toverdrank
  - Toverdrank
  - Kruiden
special_traits: []
has_3d_mini: false
image: /api/assets/lot-de-genezer.png
tags:
  - held
  - genezer
  - magie
  - genezing
  - tutorial
---

# Lot de Genezer

De onmisbare steunpilaar van het team! Met haar lantaarnstaf verlicht Lot donkere tunnels in de [[geheimzinnige-grot]] en lapt ze gewonde vrienden zo weer op.

## Dobbelsteen-opbouw (4/4)
- **Magie:** 2 d6 (eerste steen kost 2 pt + tweede 1 pt = 3 pt)
- **Verdediging:** 1 d6 (1 pt)
- **Totaal:** 4 punten — *precies in balans!*

## Rollenspel-haakjes
- Vult na een gevecht meteen een lege [[herberg-toverdrank]] aan dankzij *Toverdrank Brouwer*.
- Zachtaardig en nieuwsgierig — vindt de gloeiende blauwe schimmels prachtig.
`,
  },
  // 3 NPCs
  {
    relativePath: 'entities/npcs/maeve-herbergierster.md',
    content: `---
name: Maeve (De Blok en Takel)
type: npc
role: Herbergierster & Moeder van Rogier
attitude: Bezorgd & Dankbaar
has_3d_mini: false
image: /api/assets/maeve-herbergierster.png
tags:
  - personage
  - rivenshore
  - herberg
  - tutorial
---

# Maeve (De Blok en Takel)

De hartelijke herbergierster van *De Blok en Takel* in [[rivenshore-en-herberg]]. Normaal lacht ze de hele avond door, maar vanavond stormt ze in paniek de eetkamer binnen!

## Avonturenhaak
> *"RATTEN! ENORME RATTEN! Ze hebben [[rogier-bediende|Rogier]] meegenomen naar hun hol onder de [[herbergkelder]]! Alsjeblieft… haal hem voor me terug!"*

## Hulp aan de helden
- Geeft de groep een [[herberg-toverdrank]] én haar beroemde [[kaaslokker-van-maeve]] mee voordat ze de trap afdalen.
- Belooft na afloop een hele week gratis ijs!
`,
  },
  {
    relativePath: 'entities/npcs/rogier-bediende.md',
    content: `---
name: Rogier Bediende
type: npc
role: Zoon van Maeve & Jonge Bediende
attitude: Bang maar Dapper
has_3d_mini: false
image: /api/assets/rogier-bediende.png
tags:
  - personage
  - rivenshore
  - redding
  - tutorial
---

# Rogier Bediende

De vrolijke zoon van [[maeve-herbergierster]] die normaal glazen en stoofpotjes rondbrengt in *De Blok en Takel*. Hij werd gegrepen door een [[grote-rat]] en wist zich gelukkig te verstoppen in een smal hol in het [[rattennest]]!

## Als de helden hem vinden
> *"Bedankt! Ik dacht dat ik er geweest was… Ik denk dat jullie zeker voor een hele week extra porties ijs hebben verdiend!"*

## Verhaal-aanwijzing
- Onderweg door de [[herbergkelder]] en [[geheimzinnige-grot]] horen helden hem roepen met een *Oplettendheid*-toets (drempel 4).
`,
  },
  {
    relativePath: 'entities/npcs/opa-jenkins.md',
    content: `---
name: Ouwe Opa Jenkins
type: npc
role: Verdwaalde Dorpeling & Verhalenverteller
attitude: Vrolijk & Verstrooid
has_3d_mini: false
image: /api/assets/opa-jenkins.png
tags:
  - personage
  - geheim
  - tutorial
---

# Ouwe Opa Jenkins

Een excentrieke, goedlachse oudere dorpeling met een enorme bril en een gelapte jas. Opa Jenkins is optioneel te ontdekken tijdens **Ontmoeting 4 (Een Tijdelijke Omweg!)** in [[02-kelder-vol-ratten]].

## Stem & Maniertjes
- *"Wel alle kikkers! Heb ik het avondeten al gemist? Deze blauwe paddenstoelen geven me zo'n gezellig leeslicht!"*
- Kent een geheim sluippad terug naar de herberg als de helden hem helpen.
- Bewaart misschien nog een extra [[herberg-toverdrank]] in zijn jaszak!
`,
  },
  // 3 Creatures (Minion / Strong Minion / Boss)
  {
    relativePath: 'entities/creatures/grote-rat.md',
    content: `---
name: Grote Rat
type: creature
melee: 1
ranged: 0
magic: 0
armor: 1
health: 1
normal_attack: 'Afgrijselijke Beet: Handwapen-aanval op een aangrenzend doel.'
special_move: 'Groepsaanval: Handwapen-aanval tegen een aangrenzend doel dat bezig is met +1 extra d6.'
bonus_ability: 'Lafaard: Als je bent aangevallen sinds je laatste beurt, mag je 2 extra velden bewegen.'
skills: []
inventory: []
special_traits: []
has_3d_mini: false
image: /api/assets/grote-rat.png
tags:
  - monster
  - ongedierte
  - rat
  - volgeling
  - officieel
  - tutorial
---

# Grote Rat

De bekende basisvijand uit **[[02-kelder-vol-ratten|Kelder Vol Ratten]]**! Individueel zwak (slechts 1 levenskracht-vak: \`[KO]\`), maar brutaal en lastig zodra ze in een grote groep aanvallen.

## Tactieken
- In de [[herbergkelder]] smullen ze eerst rustig van de voorraad totdat een held ze aanvalt.
- Schieten door kleine rattengaten in de [[geheimzinnige-grot]] en het [[rattennest]].

## Vreedzame Oplossing
- Strooi kruimels of gebruik [[kaaslokker-van-maeve]] om een paar ratten weg te lokken zonder te vechten!
`,
  },
  {
    relativePath: 'entities/creatures/verschrikkelijke-rat.md',
    content: `---
name: Verschrikkelijke Rat
type: creature
melee: 2
ranged: 0
magic: 0
armor: 1
health: 1
normal_attack: 'Afgrijselijke Beet: Handwapen-aanval op een aangrenzend doel.'
special_move: 'Groepsaanval: Handwapen-aanval tegen een aangrenzend doel dat bezig is met +1 extra d6.'
bonus_ability: 'Lafaard: Als je bent aangevallen sinds je laatste beurt, mag je 2 extra velden bewegen.'
skills: []
inventory: []
special_traits: []
has_3d_mini: false
image: /api/assets/verschrikkelijke-rat.png
tags:
  - monster
  - ongedierte
  - rat
  - officieel
  - tutorial
---

# Verschrikkelijke Rat

Een stekelige, brutale lijfwacht van [[koning-rat]] met extra scherpe tandjes en een ondeugende grijns. Ideaal om in te zetten als extra uitdaging voor ervaren spelers of grotere groepen (3–4 helden).

## Spelleider-tip
- Gebruik haar als versterking vanaf de hoge richel in [[geheimzinnige-grot]] of als trouwe wachter naast de troon in het [[rattennest]].
`,
  },
  {
    relativePath: 'entities/creatures/koning-rat.md',
    content: `---
name: Koning Rat
type: creature
melee: 2
ranged: 0
magic: 0
armor: 2
health: 3
normal_attack: 'Afgrijselijke Beet: Handwapen-aanval op een aangrenzend doel.'
special_move: 'Groepsaanval: Handwapen-aanval tegen een aangrenzend doel dat bezig is met +1 extra d6.'
bonus_ability: 'Lafaard: Als je bent aangevallen sinds je laatste beurt, mag je 2 extra velden bewegen.'
skills: []
inventory: []
special_traits: []
has_3d_mini: false
image: /api/assets/koning-rat.svg
tags:
  - monster
  - ongedierte
  - rat
  - baas
  - officieel
  - tutorial
---

# Koning Rat

De grote eindbaas van **[[02-kelder-vol-ratten|Kelder Vol Ratten]]**! Hij staat parmantig op zijn achterpoten met een scheve koperen kroon en een knoestige houten scepter.

## Uiterlijk (Voorlezen)
> *Plotseling deinzen de ratten terug. Van achter hun ruggen verschijnt een enorme rat. Hij draagt een ruwe kroon, wijst met een scepter naar jullie en hist gemeen!*

## Tactieken in het [[rattennest]]
- Gebruikt de lage stenen richels (kosten 1 extra bewegingspunt) om overzicht te houden.
- Vlucht graag via de rattengaten in de buitenmuren en duikt ergens anders weer op!
- Zodra Koning Rat KO is, vluchten de overige ratten en komt [[rogier-bediende]] veilig tevoorschijn.
`,
  },
  // 3 Items covering all 3 official item_kind values
  {
    relativePath: 'entities/items/herberg-toverdrank.md',
    content: `---
name: Herberg-Toverdrank
type: item
item_kind: voorwerp
effect: 'Drink tijdens je beurt (1 actie) om alle levenskracht te herstellen of een KO-held weer wakker te maken.'
uses: 1 gebruik
image: /api/assets/herberg-toverdrank.png
tags:
  - toverdrank
  - genezing
  - voorwerp
  - tutorial
---

# Herberg-Toverdrank

Een rond glazen flesje met kurk en een gloeiend robijn-smaragdgroen drankje. [[maeve-herbergierster]] geeft een flesje mee bij vertrek — en [[lot-de-genezer]] kan een leeg flesje na elke ontmoeting weer aanvullen!
`,
  },
  {
    relativePath: 'entities/items/stevig-klimtouw.md',
    content: `---
name: Stevig Klimtouw
type: item
item_kind: uitrusting
effect: 'Geeft +1 extra d6 bij bekwaamheidstoetsen om te klimmen, afdalen of de 3 meter hoge richel in de Geheimzinnige Grot te overwinnen.'
uses: Herbruikbaar
image: /api/assets/stevig-klimtouw.png
tags:
  - uitrusting
  - klimmen
  - tutorial
---

# Stevig Klimtouw

Een netjes opgerold gevlochten henneptouw met een kleine koperen werphaak. Onmisbaar om veilig door het gat in de vloer van de [[herbergkelder]] af te dalen en om de 3 meter hoge richel in de [[geheimzinnige-grot]] te beklimmen!
`,
  },
  {
    relativePath: 'entities/items/kaaslokker-van-maeve.md',
    content: `---
name: Kaaslokker van Maeve
type: item
item_kind: voordeel
effect: 'Gooi tot 4 velden ver: alle Grote Ratten binnen 2 velden stoppen 1 beurt met vechten om aan de kaas te knabbelen (+1 d6 op Overtuigen of Sluipen).'
uses: 1× per ontmoeting
image: /api/assets/kaaslokker-van-maeve.png
tags:
  - voordeel
  - slim
  - ratten
  - tutorial
---

# Kaaslokker van Maeve

Een geweldige punt overrijpe gatenkaas, stevig vastgebonden met een touwtje. Er stijgen vrolijke krulletjes geur vanaf — onweerstaanbaar voor elke [[grote-rat]]!
`,
  },
  // 3 Sessions
  {
    relativePath: 'sessions/01-avondeten-in-rivenshore.md',
    content: `---
title: Avondeten in Rivenshore
session_number: 1
date: '2026-12-20'
status: played
featured_entities:
  - bram-de-krijger
  - fien-de-boogschutter
  - noah-de-vuurtovenaar
  - lot-de-genezer
  - maeve-herbergierster
  - rogier-bediende
tags:
  - proloog
  - rivenshore
  - tutorial
---

# Sessie 1 — Avondeten in Rivenshore (Proloog)

*Voorbeeld van een al gespeelde sessie zodat je kunt zien hoe het logboek, de teruglinks en de statuslabels werken.*

## Wat er gebeurde
Na een lange dag trainen genoten [[bram-de-krijger]], [[fien-de-boogschutter]], [[noah-de-vuurtovenaar]] en [[lot-de-genezer]] van een warme maaltijd in herberg *De Blok en Takel* in [[rivenshore-en-herberg]].

Plotseling stormde [[maeve-herbergierster]] gillend de eetkamer binnen: enorme ratten hadden haar zoon [[rogier-bediende]] meegenomen door de [[herbergkelder]]!

## Voorbereiding voor het volgende spel
- Maeve stopte de helden nog snel een [[herberg-toverdrank]], [[stevig-klimtouw]] en haar geheime [[kaaslokker-van-maeve]] toe.
- De helden staan bovenaan de keldertrap, klaar voor [[02-kelder-vol-ratten]]!
`,
  },
  {
    relativePath: 'sessions/02-kelder-vol-ratten.md',
    content: `---
title: Kelder Vol Ratten
session_number: 2
date: '2027-01-01'
status: planned
featured_entities:
  - bram-de-krijger
  - fien-de-boogschutter
  - noah-de-vuurtovenaar
  - lot-de-genezer
  - maeve-herbergierster
  - rogier-bediende
  - opa-jenkins
  - grote-rat
  - verschrikkelijke-rat
  - koning-rat
  - stevig-klimtouw
  - kaaslokker-van-maeve
tags:
  - avontuur
  - rivenshore
  - ratten
  - starter
  - tutorial
---

# Kelder Vol Ratten

> **Moeilijkheidsgraad:** Makkelijk · **Duur:** 30–45 min · **Ontmoetingen:** 5 · **Locatie:** [[rivenshore-en-herberg]]

## Introductie (Voorlezen)
> *Na een dag hard trainen genieten jullie van de wekelijkse familiemaaltijd in herberg "De Blok en Takel". Plotseling stormt [[maeve-herbergierster]], de vrouw van de herbergier, vanuit de kelder binnen: "HELP, HELP! Ratten, RATTEN, ENORME RATTEN! Ze hebben [[rogier-bediende|Rogier]] meegenomen naar hun hol! Alsjeblieft… haal hem voor me terug!" Jullie ouders knikken trots: "Ik hoop dat jullie klaar zijn voor jullie eerste avontuur!"*

---

## Ontmoeting 1: Een Kelder Vol Ratten! (Kaart: [[herbergkelder]])
> *De traptreden leiden naar een schemerige ruimte. Jullie ruiken meteen de ranzige geur van ratten, gevolgd door het getrippel van ongewoon grote poten tussen de opgestapelde vaten en zakken graan.*

- **Bijzonderheden:** Twee stapels vaten blokkeren beweging en zichtlijn (afstand/magie). In de tweede kamer is een nauw pad.
- **Bekwaamheidstoetsen:**
  - *Intelligentie (Oplettendheid), drempel 4:* Hoor [[rogier-bediende|Rogier]] in de verte om hulp roepen.
  - *Intelligentie (Kennis), drempel 5:* Weet dat de kelder vaker ratten heeft, maar normaal niet zo groot!
- **Monsters ([[grote-rat]]):**
  - 1 held: 3 × Grote Rat · 2 helden: 4 × Grote Rat · 3 helden: 5 × Grote Rat · 4 helden: 6 × Grote Rat
- **Tactieken:** Eten eerst rustig door totdat ze aangevallen worden (of test [[kaaslokker-van-maeve]]!). Daarna vallen ze samen aan.
- **Uitkomst:** Onder kapotte houten vloerdelen in het zuidwesten gaapt een tunnel. Even **uitrusten** (1 schade herstellen) en afdalen (eventueel met [[stevig-klimtouw]]).

---

## Ontmoeting 2: Een Geheimzinnige Grot! (Kaart: [[geheimzinnige-grot]])
> *Grote schimmels op de muren geven een zacht blauw licht af, waardoor jullie in het oosten een nauwe tunnel en een hoge richel van 3 meter zien.*

- **Bekwaamheidstoets:** *Intelligentie (Spoorzoeken), drempel 4:* Volg de rattensporen richting het oosten.
- **Monsters:** **[[grote-rat]]** — 1 held: 2× · 2 helden: 3× · 3 helden: 4× · 4 helden: 5× *(optioneel 1 × [[verschrikkelijke-rat]] vanaf de richel voor extra spanning!)*.
- **Uitkomst:** Korte rustpauze. Laat de spelers verzinnen hoe ze de 3 meter hoge richel beklimmen (klimmen, piramide, [[stevig-klimtouw]], elkaar optillen) — **drempel 4**.

---

## Ontmoeting 3: Diepe Beslissingen! (Kaart: [[geheimzinnige-grot]])
> *Een grote ondergrondse kamer met uitgangen naar het noorden en zuiden, plus een klein rattengat in de noordmuur. Plots schiet er een rat naar buiten!*

- **Bekwaamheidstoets:** *Intelligentie (Spoorzoeken), drempel 4:* De sporen lopen naar het **noorden** (richting het [[rattennest]]).
- **Monsters ([[grote-rat]]):** 1 held: 2× · 2 helden: 3× · 3 helden: 4× · 4 helden: 6×.
- **Keuze:** Na een korte rustpauze kiezen de helden:
  - **Zuid** (zacht waterdruppelen) → *Ontmoeting 4: Een Tijdelijke Omweg!*
  - **Noord** (afschuwelijke rattenstank) → *Ontmoeting 5: Rattennest!*

---

## Ontmoeting 4: Een Tijdelijke Omweg! (Optioneel)
> *Het blauwe licht van schimmels weerkaatst in een heldere waterpoel vol schitteringen tussen stalagmieten.*

- **Ideeën voor de Spelleider:**
  - **[[opa-jenkins|Ouwe Opa Jenkins]]** zit hier al een tijdje verscholen met een goed verhaal!
  - Het magische water vult een lege [[herberg-toverdrank]] aan.
  - Er schittert een extra schat op de bodem van de poel (drempel 4/5/6).

---

## Ontmoeting 5: Rattennest! (Eindstrijd — Kaart: [[rattennest]])
> *De stank is bijna niet te harden. Op twee lage richels krioelen ratten heen en weer. Plotseling deinzen ze terug: een enorme rat met een ruwe kroon en scepter — [[koning-rat]] — wijst naar jullie en hist gemeen!*

- **Bijzonderheden:** Twee lage richels (kosten 1 extra bewegingspunt). De rattengaten in de buitenmuren zijn verbonden — ratten duiken erin en komen ergens anders weer uit (*Spoorzoeken, drempel 4* om dat door te hebben).
- **Monsters:** **1 × [[koning-rat]]** + **1 × [[grote-rat]] per held** (1 held = 1 rat, 2 helden = 2 ratten, 3 helden = 3 ratten, 4 helden = 4 ratten).
- **Uitkomst:** Uit een van de gaten horen jullie [[rogier-bediende|Rogier]] snikken. Hij is vies maar ongedeerd: *"Bedankt! Ik denk dat jullie zeker voor een hele week extra porties ijs hebben verdiend!"*
`,
  },
  {
    relativePath: 'sessions/03-vervolg-ideeen.md',
    content: `---
title: Vervolg-ideeën voor Rivenshore
session_number: 3
date: '2027-01-15'
status: planned
featured_entities:
  - bram-de-krijger
  - fien-de-boogschutter
  - noah-de-vuurtovenaar
  - lot-de-genezer
  - opa-jenkins
tags:
  - vervolg
  - brainstorm
  - tutorial
---

# Sessie 3 — Vervolg-ideeën voor Rivenshore

Klaar met **[[02-kelder-vol-ratten|Kelder Vol Ratten]]**? Gebruik dit document om te oefenen met de **AI Schrijfkamer** (rechtsboven in de editor) of de **Verslag-parser**!

## Officiële vervolgavonturen uit de PDF
- **Tombe van de Verloren Koning** *(Makkelijk)* — Spookachtige skeletten en puzzels buiten [[rivenshore-en-herberg]].
- **Brand in Rivenshore** *(Makkelijk)* — Een spannende reddingsmissie midden in het dorp!

## Eigen ideeën
- [[opa-jenkins]] herinnert zich een tweede gang achter de waterpoel…
`,
  },
];

const TUTORIAL_MAPS: SeedMapEntry[] = [
  {
    slug: 'rivenshore-en-herberg',
    data: {
      title: 'Rivenshore & Herberg De Blok en Takel',
      kind: 'overview',
      artMode: 'color',
      description:
        'Overzichtskaart van het gezellige rivierdorp Rivenshore met herberg De Blok en Takel en directe doorklik-pinnen naar alle 3 gevechtskaarten van Kelder Vol Ratten.',
      environment: '',
      parentMapSlug: '',
      image: '/api/assets/rivenshore-en-herberg.svg',
      grid: {
        enabled: false,
        columns: 10,
        rows: 7,
        cellSizeMm: 25,
        style: 'lines',
        color: '#1e242b',
        opacity: 0.35,
        showCoordinates: false,
        offsetXPercent: 0,
        offsetYPercent: 0,
        scalePercent: 100,
      },
      pins: [
        {
          id: 'pin-herberg',
          number: 1,
          xPercent: 48,
          yPercent: 54,
          label: 'De Blok en Takel (Kelder)',
          notes:
            'Start van het avontuur! Maeve vraagt de helden om Rogier te redden uit de herbergkelder.',
          linkedEntitySlug: 'maeve-herbergierster',
          linkedMapSlug: 'herbergkelder',
          gridCell: '',
        },
        {
          id: 'pin-grotten',
          number: 2,
          xPercent: 30,
          yPercent: 68,
          label: 'Geheimzinnige Grot (Z/W)',
          notes:
            'Printvriendelijke zwart-wit gevechtskaart met blauwe schimmels en een 3 meter hoge richel.',
          linkedEntitySlug: 'grote-rat',
          linkedMapSlug: 'geheimzinnige-grot',
          gridCell: '',
        },
        {
          id: 'pin-waterpoel',
          number: 3,
          xPercent: 66,
          yPercent: 34,
          label: 'Verborgen Waterpoel',
          notes:
            'Optionele zijruimte (Ontmoeting 4): misschien zit Opa Jenkins hier wel verstopt!',
          linkedEntitySlug: 'opa-jenkins',
          linkedMapSlug: '',
          gridCell: '',
        },
        {
          id: 'pin-rattennest',
          number: 4,
          xPercent: 22,
          yPercent: 30,
          label: 'Rattennest (Eindstrijd)',
          notes: 'Het hol van Koning Rat en de verstopplaats van Rogier!',
          linkedEntitySlug: 'koning-rat',
          linkedMapSlug: 'rattennest',
          gridCell: '',
        },
      ],
    },
  },
  {
    slug: 'herbergkelder',
    data: {
      title: 'Herbergkelder (Ontmoeting 1)',
      kind: 'battlemap',
      artMode: 'color',
      description:
        'Kleine houten herbergkelder met stenen trap linksboven, twee stapels wijnvaten en graanzakken als dekking, en een gat onder kapotte vloerdelen.',
      environment: 'tavern-cellar',
      parentMapSlug: 'rivenshore-en-herberg',
      image: '/api/assets/herbergkelder.svg',
      grid: {
        enabled: true,
        columns: 10,
        rows: 7,
        cellSizeMm: 25,
        style: 'lines',
        color: '#1e242b',
        opacity: 0.35,
        showCoordinates: true,
        offsetXPercent: 0,
        offsetYPercent: 0,
        scalePercent: 100,
      },
      pins: [
        {
          id: 'pin-trap',
          number: 1,
          xPercent: 15,
          yPercent: 21,
          label: 'Keldertrap (Start)',
          notes: 'De helden beginnen hier met hun wapens en zaklamp/lantaarn.',
          linkedEntitySlug: 'bram-de-krijger',
          linkedMapSlug: '',
          gridCell: 'B2',
        },
        {
          id: 'pin-vaten',
          number: 2,
          xPercent: 55,
          yPercent: 49,
          label: 'Grote Ratten bij de vaten',
          notes:
            '1 held: 3× · 2 helden: 4× · 3 helden: 5× · 4 helden: 6× Grote Rat.',
          linkedEntitySlug: 'grote-rat',
          linkedMapSlug: '',
          gridCell: 'F4',
        },
        {
          id: 'pin-vloergat',
          number: 3,
          xPercent: 15,
          yPercent: 79,
          label: 'Tunnel onder kapotte planken',
          notes:
            'Leidt omlaag naar Ontmoeting 2: Geheimzinnige Grot! Gebruik eventueel het Stevige Klimtouw.',
          linkedEntitySlug: 'stevig-klimtouw',
          linkedMapSlug: 'geheimzinnige-grot',
          gridCell: 'B6',
        },
      ],
    },
  },
  {
    slug: 'geheimzinnige-grot',
    data: {
      title: 'Geheimzinnige Grot (Ontmoeting 2 & 3 · Z/W)',
      kind: 'battlemap',
      artMode: 'bw',
      description:
        'Printvriendelijke zwart-wit lijnkunst grotkaart met smalle ingang, een 3 meter hoge richel in het oosten en splitsing naar noord (rattennest) en zuid (waterpoel).',
      environment: 'cave',
      parentMapSlug: 'rivenshore-en-herberg',
      image: '/api/assets/geheimzinnige-grot.png',
      grid: {
        enabled: true,
        columns: 10,
        rows: 7,
        cellSizeMm: 25,
        style: 'lines',
        color: '#1e242b',
        opacity: 0.55,
        showCoordinates: true,
        offsetXPercent: 0,
        offsetYPercent: 0,
        scalePercent: 100,
      },
      pins: [
        {
          id: 'pin-richel',
          number: 1,
          xPercent: 75,
          yPercent: 49,
          label: 'Hoge Richel (3 meter)',
          notes:
            'Bekwaamheidstoets drempel 4 (klimmen, piramide, touw of optillen). Ratten springen zonder straf omlaag!',
          linkedEntitySlug: 'verschrikkelijke-rat',
          linkedMapSlug: '',
          gridCell: 'H4',
        },
        {
          id: 'pin-noord',
          number: 2,
          xPercent: 45,
          yPercent: 14,
          label: 'Noordelijke gang (Stank!)',
          notes: 'Spoorzoeken (drempel 4): de rattensporen lopen direct naar het Rattennest.',
          linkedEntitySlug: 'koning-rat',
          linkedMapSlug: 'rattennest',
          gridCell: 'E1',
        },
        {
          id: 'pin-zuid',
          number: 3,
          xPercent: 45,
          yPercent: 86,
          label: 'Zuidelijke gang (Waterdruppels)',
          notes:
            'Optionele Ontmoeting 4: een heldere waterpoel met gloeiende schimmels en misschien Opa Jenkins.',
          linkedEntitySlug: 'opa-jenkins',
          linkedMapSlug: '',
          gridCell: 'E7',
        },
      ],
    },
  },
  {
    slug: 'rattennest',
    data: {
      title: 'Rattennest (Eindstrijd)',
      kind: 'battlemap',
      artMode: 'color',
      description:
        'Ondergrondse kamer met twee lage stenen richels, strobedden, kleine kratten, gloeiende blauwe schimmels en verbonden rattengaten in de buitenmuren.',
      environment: 'cave',
      parentMapSlug: 'rivenshore-en-herberg',
      image: '/api/assets/rattennest.png',
      grid: {
        enabled: true,
        columns: 10,
        rows: 8,
        cellSizeMm: 25,
        style: 'lines',
        color: '#1e242b',
        opacity: 0.35,
        showCoordinates: true,
        offsetXPercent: 0,
        offsetYPercent: 0,
        scalePercent: 100,
      },
      pins: [
        {
          id: 'pin-koning',
          number: 1,
          xPercent: 55,
          yPercent: 31,
          label: 'Troon van Koning Rat',
          notes: 'Eindstrijd: 1 × Koning Rat + 1 × Grote Rat per held!',
          linkedEntitySlug: 'koning-rat',
          linkedMapSlug: '',
          gridCell: 'F3',
        },
        {
          id: 'pin-rogier',
          number: 2,
          xPercent: 25,
          yPercent: 31,
          label: 'Verstopplek van Rogier',
          notes:
            'Zodra de ratten KO zijn horen de helden hier gesmoord snikken — Rogier is ongedeerd!',
          linkedEntitySlug: 'rogier-bediende',
          linkedMapSlug: '',
          gridCell: 'C3',
        },
      ],
    },
  },
];

const SANDBOX_FILES: SeedFileEntry[] = [
  CORE_OVERVIEW_FILE,
  {
    relativePath: 'rules/sandbox-gids.md',
    content: `---
title: Zandbak — Vrijuit Testen & Experimenteren
category: house-rule
tags:
  - zandbak
  - sandbox
  - testen
---

# Welkom in de Zandbak!

Gebruik deze aparte wereld om onbezorgd te experimenteren zonder je echte campagne aan te raken:

- Test nieuwe **monsters**, **helden** en **voorwerpen** met de officiële 4-dobbelstenen-calculator.
- Probeer **AI-prompts**, **tekenstijlen** en **gevechtskaarten met raster** uit op [[oefenarena]].
- Tevreden over een creatie? Klik op **Kopieer naar wereld** in de editor of het overzicht om hem rechtstreeks naar een echte campagne te kopiëren!
- Wil je opnieuw beginnen met een schone lei? Klik op **Reset Zandbak** op het Dashboard of via **Werelden**.
`,
  },
  {
    relativePath: 'entities/heroes/proef-held.md',
    content: `---
name: Proefheld Pip
type: hero
melee: 2
ranged: 0
magic: 0
armor: 2
health: 3
normal_attack: 'Oefenslag: Handwapen-aanval op een aangrenzend doel.'
special_move: 'Schildduw: Val aan met −1 d6 en duw het doel 1 veld achteruit.'
bonus_ability: 'Snel Leren: +1 extra d6 op je eerste aanval in de oefenarena.'
skills:
  - Oplettendheid
inventory:
  - Toverdrank
  - Toverdrank
special_traits: []
has_3d_mini: false
image: ''
tags:
  - held
  - zandbak
  - test
---

# Proefheld Pip

Een handige testhold om direct de **Printstudio**, de **AI Illustratiegenerator** of nieuwe ontmoetingen op [[oefenarena]] uit te proberen!
`,
  },
];

const SANDBOX_MAPS: SeedMapEntry[] = [
  {
    slug: 'oefenarena',
    data: {
      title: 'Oefenarena (8×6 Raster)',
      kind: 'battlemap',
      artMode: 'bw',
      description:
        'Open oefenveld met enkele kratten en houten trainingspoppen — ideaal om rasteruitlijning, AI-plattegronden en printen op ware schaal (2,5 cm) te testen.',
      environment: 'dungeon-room',
      parentMapSlug: '',
      image: '',
      grid: {
        enabled: true,
        columns: 8,
        rows: 6,
        cellSizeMm: 25,
        style: 'lines',
        color: '#1e242b',
        opacity: 0.45,
        showCoordinates: true,
        offsetXPercent: 0,
        offsetYPercent: 0,
        scalePercent: 100,
      },
      pins: [
        {
          id: 'pin-test-start',
          number: 1,
          xPercent: 19,
          yPercent: 50,
          label: 'Startplek Proefheld',
          notes: 'Sleep of upload een eigen kaartafbeelding en klik op Raster om af te stellen.',
          linkedEntitySlug: 'proef-held',
          linkedMapSlug: '',
          gridCell: 'B3',
        },
      ],
    },
  },
];

const BLANK_FILES: SeedFileEntry[] = [
  CORE_OVERVIEW_FILE,
  {
    relativePath: 'rules/house-rules.md',
    content: `---
title: Huisregels van deze Campagne
category: house-rule
tags:
  - huisregel
  - ai-context
---

# Huisregels

*Voeg hier je eigen tafelregels toe. De AI Schrijfkamer neemt deze automatisch mee bij het bedenken van nieuwe monsters, voorwerpen en sessies.*

## Tips
- Geef monsters bij voorkeur een niet-gewelddadige oplossing.
- Spreek af hoeveel Heldenster-fiches elke speler per sessie krijgt.
`,
  },
];

export const WORLD_TEMPLATES: Record<WorldTemplateId, WorldTemplateDefinition> = {
  'tutorial-kelder-vol-ratten': {
    id: 'tutorial-kelder-vol-ratten',
    label: 'Tutorial: Kelder Vol Ratten',
    shortDescription:
      'Compleet Nederlands startersavontuur met 4 helden, 3 rattenmonsters, 4 kaarten (kleur + Z/W), artwork en interactieve rondleiding.',
    defaultKind: 'tutorial',
    defaultAccent: 'emerald',
    defaultTitle: 'Kelder Vol Ratten (Tutorial)',
    defaultDescription:
      'Kant-en-klare tutorialwereld op basis van het officiële Nederlandse startersavontuur. Ideaal om Hero Kids Studio direct uit te proberen.',
    config: {
      campaign_title: 'Kelder Vol Ratten (Tutorial)',
      description:
        'Kant-en-klare tutorialwereld op basis van het officiële Nederlandse startersavontuur. Ideaal om Hero Kids Studio direct uit te proberen.',
      kind: 'tutorial',
      accent: 'emerald',
      seed_template: 'tutorial-kelder-vol-ratten',
      art_style_prompt: DEFAULT_ART_STYLE,
      active_heroes: [
        'bram-de-krijger',
        'fien-de-boogschutter',
        'noah-de-vuurtovenaar',
        'lot-de-genezer',
      ],
      tutorial_completed_steps: [],
    },
    files: TUTORIAL_FILES,
    maps: TUTORIAL_MAPS,
    seedAssetsSubdir: 'kelder-vol-ratten',
  },
  sandbox: {
    id: 'sandbox',
    label: 'Zandbak (Sandbox)',
    shortDescription:
      'Aparte oefenwereld om vrijuit monsters, AI-prompts, rasters en printlayouts te testen — en met één klik te resetten.',
    defaultKind: 'sandbox',
    defaultAccent: 'indigo',
    defaultTitle: 'Zandbak (Sandbox)',
    defaultDescription:
      'Vrijuit testen met homebrew-monsters, AI-illustraties, kaarten en printlayouts zonder je echte campagnes te veranderen.',
    config: {
      campaign_title: 'Zandbak (Sandbox)',
      description:
        'Vrijuit testen met homebrew-monsters, AI-illustraties, kaarten en printlayouts zonder je echte campagnes te veranderen.',
      kind: 'sandbox',
      accent: 'indigo',
      seed_template: 'sandbox',
      art_style_prompt: DEFAULT_ART_STYLE,
      active_heroes: ['proef-held'],
      tutorial_completed_steps: [],
    },
    files: SANDBOX_FILES,
    maps: SANDBOX_MAPS,
    seedAssetsSubdir: null,
  },
  fluistermoeras: {
    id: 'fluistermoeras',
    label: 'Voorbeeld: Fluistermoeras',
    shortDescription:
      'De sfeervolle voorbeeldkampagne met Leo de Ridder, Mira, Snaggle de Goblin en de Moerasgolem inclusief artwork.',
    defaultKind: 'campaign',
    defaultAccent: 'amber',
    defaultTitle: 'De Kronieken van het Fluistermoeras',
    defaultDescription:
      'Sfeervol voorbeeldavontuur rond Wilgenbeek, de Goblinbrug en de Verzonken Ruïnes.',
    config: {
      campaign_title: 'De Kronieken van het Fluistermoeras',
      description:
        'Sfeervol voorbeeldavontuur rond Wilgenbeek, de Goblinbrug en de Verzonken Ruïnes.',
      kind: 'campaign',
      accent: 'amber',
      seed_template: 'fluistermoeras',
      art_style_prompt: DEFAULT_ART_STYLE,
      active_heroes: ['leo-the-knight', 'mira-the-ember-mage'],
      tutorial_completed_steps: [],
    },
    files: FLUISTERMOERAS_FILES,
    maps: FLUISTERMOERAS_MAPS,
    seedAssetsSubdir: '',
  },
  blank: {
    id: 'blank',
    label: 'Lege Campagne',
    shortDescription:
      'Schone lei met alleen het basisregels-sneloverzicht en een leeg huisregels-sjabloon.',
    defaultKind: 'campaign',
    defaultAccent: 'amber',
    defaultTitle: 'Nieuwe Campagne',
    defaultDescription: 'Begin een gloednieuw Hero Kids avontuur vanaf nul.',
    config: {
      campaign_title: 'Nieuwe Campagne',
      description: '',
      kind: 'campaign',
      accent: 'amber',
      seed_template: '',
      art_style_prompt: DEFAULT_ART_STYLE,
      active_heroes: [],
      tutorial_completed_steps: [],
    },
    files: BLANK_FILES,
    maps: [],
    seedAssetsSubdir: null,
  },
};

export const WORLD_TEMPLATES_META: WorldTemplateMeta[] = [
  WORLD_TEMPLATES['blank'],
  WORLD_TEMPLATES['sandbox'],
  WORLD_TEMPLATES['tutorial-kelder-vol-ratten'],
  WORLD_TEMPLATES['fluistermoeras'],
].map((t) => ({
  id: t.id,
  label: t.label,
  shortDescription: t.shortDescription,
  defaultKind: t.defaultKind,
  defaultAccent: t.defaultAccent,
  defaultTitle: t.defaultTitle,
  defaultDescription: t.defaultDescription,
}));
