export interface HeroTemplate {
  slug: string;
  name: string;
  archetype: string;
  melee: number;
  ranged: number;
  magic: number;
  armor: number;
  health: number;
  normal_attack: string;
  special_move: string;
  bonus_ability: string;
  skills: string[];
  inventory: string[];
  special_traits: string[];
  tags: string[];
  description: string;
}

export interface MonsterTemplate {
  slug: string;
  name: string;
  group: 'Ongedierte' | 'Piraten' | 'Skeletten';
  tier: 'Volgeling' | 'Normaal' | 'Sterk' | 'Baas';
  melee: number;
  ranged: number;
  magic: number;
  armor: number;
  health: number;
  normal_attack: string;
  special_move: string;
  bonus_ability: string;
  special_traits: string[];
  tags: string[];
  notes: string;
}

export interface AdventureTemplate {
  slug: string;
  title: string;
  difficulty: string;
  duration: string;
  encounters: number;
  featured_entities: string[];
  tags: string[];
  content: string;
}

export const HERO_TEMPLATES: HeroTemplate[] = [
  {
    slug: 'krijger-zwaard',
    name: 'Krijger (Zwaard & Schild)',
    archetype: 'Krijger',
    melee: 2,
    ranged: 0,
    magic: 0,
    armor: 2,
    health: 3,
    normal_attack: 'Snijdende Slag: Handwapen-aanval op een aangrenzend doel.',
    special_move: 'Wervelwind: Verdeel je dobbelstenen over meerdere aangrenzende doelen (minstens 1 d6 per doel).',
    bonus_ability: 'Samenwerking: +1 extra dobbelsteen als je een doel aanvalt dat al is aangevallen door een metgezel sinds je laatste beurt.',
    skills: ['Spoorzoeken'],
    inventory: ['Toverdrank', 'Toverdrank', 'Eten'],
    special_traits: [],
    tags: ['held', 'krijger', 'handwapen', 'officieel'],
    description: 'Dappere voorhoedevechter met zwaard en schild. Sterk in nauwe gangen en naast metgezellen.',
  },
  {
    slug: 'krijger-bijl',
    name: 'Krijger (Strijdbijl)',
    archetype: 'Krijger',
    melee: 2,
    ranged: 0,
    magic: 0,
    armor: 2,
    health: 3,
    normal_attack: 'Verpletterende Slag: Handwapen-aanval op een aangrenzend doel.',
    special_move: 'Wervelwind: Verdeel je dobbelstenen over meerdere aangrenzende doelen (minstens 1 d6 per doel).',
    bonus_ability: 'Samenwerking: +1 extra dobbelsteen als je een doel aanvalt dat al is aangevallen door een metgezel sinds je laatste beurt.',
    skills: ['Overtuigen'],
    inventory: ['Toverdrank', 'Toverdrank', 'Touw'],
    special_traits: [],
    tags: ['held', 'krijger', 'handwapen', 'officieel'],
    description: 'Stoere krijger met een grote strijdbijl die dapper opkomt voor de zwakkeren van Rivenshore.',
  },
  {
    slug: 'jager-boog',
    name: 'Jager (Boogschutter)',
    archetype: 'Jager',
    melee: 0,
    ranged: 2,
    magic: 0,
    armor: 1,
    health: 3,
    normal_attack: 'Pijl: Afstandsaanval op een doel tot 6 velden ver (−1 d6 tegen aangrenzende doelen).',
    special_move: 'Gespleten Pijl: Verdeel je dobbelstenen over meerdere doelen tot 6 velden ver (niet aangrenzend).',
    bonus_ability: 'Ontwijken: Als je schade oploopt door een aanval, mag je jezelf meteen 1 veld verplaatsen.',
    skills: ['Spoorzoeken'],
    inventory: ['Toverdrank', 'Toverdrank', 'Touw'],
    special_traits: [],
    tags: ['held', 'jager', 'afstand', 'officieel'],
    description: 'Scherpe bosloper en boogschutter die vijanden van afstand onder druk zet en moeiteloos sporen leest.',
  },
  {
    slug: 'jager-haarzweep',
    name: 'Jager (Haarzweep)',
    archetype: 'Jager',
    melee: 0,
    ranged: 2,
    magic: 0,
    armor: 1,
    health: 3,
    normal_attack: 'Haarzweep: Afstandsaanval op een doel tot 6 velden ver (−1 d6 tegen aangrenzende doelen).',
    special_move: 'Haar Lasso: Afstandsaanval (niet aangrenzend); bij treffer sleep je het doel naar een leeg veld dichterbij.',
    bonus_ability: 'Verstrikken: +1 extra verdedigings-dobbelsteen tegen handwapen-aanvallen.',
    skills: ['Kennis'],
    inventory: ['Toverdrank', 'Toverdrank', 'Goud'],
    special_traits: [],
    tags: ['held', 'jager', 'afstand', 'officieel'],
    description: 'Vindingrijke heldin met betoverd lang haar waarmee ze vijanden naar voren trekt of vangt.',
  },
  {
    slug: 'tovenaar-vuur',
    name: 'Tovenaar (Vuurmagie)',
    archetype: 'Tovenaar',
    melee: 0,
    ranged: 0,
    magic: 2,
    armor: 1,
    health: 3,
    normal_attack: 'Vuurbal: Magie-aanval op een doel tot 4 velden ver.',
    special_move: 'Steekvlam: Val alle aangrenzende doelen aan met 1 dobbelsteen elk — vriend én vijand!',
    bonus_ability: 'Extra Kracht: Rol +1 extra aanvalsdobbelsteen zodra je schade hebt opgelopen.',
    skills: ['Kennis'],
    inventory: ['Toverdrank', 'Toverdrank', 'Eten'],
    special_traits: [],
    tags: ['held', 'tovenaar', 'magie', 'vuur', 'officieel'],
    description: 'Vurige jonge spreukenwerper die alleen maar sterker wordt wanneer het gevecht spannend wordt.',
  },
  {
    slug: 'tovenaar-water',
    name: 'Tovenaar (Water & IJs)',
    archetype: 'Tovenaar',
    melee: 0,
    ranged: 0,
    magic: 2,
    armor: 1,
    health: 3,
    normal_attack: 'Waterzweep: Magie-aanval op een doel tot 4 velden ver.',
    special_move: 'Waterzweep Striem: Verdeel je dobbelstenen over meerdere doelen tot 4 velden ver.',
    bonus_ability: 'Vastgevroren: Rol je een 6 met je aanvalsdobbelsteen? Dan is het doel bevroren en kan het de volgende beurt niet bewegen.',
    skills: ['Kennis'],
    inventory: ['Toverdrank', 'Toverdrank', 'Goud'],
    special_traits: [],
    tags: ['held', 'tovenaar', 'magie', 'water', 'officieel'],
    description: 'Slimme watermagiër die vijanden kan bevriezen en de hele groep kan sturen.',
  },
  {
    slug: 'bruut',
    name: 'Bruut',
    archetype: 'Bruut',
    melee: 3,
    ranged: 0,
    magic: 0,
    armor: 1,
    health: 3,
    normal_attack: 'Hamerslag: Handwapen-aanval op een aangrenzend doel.',
    special_move: 'Stoot Aanval: Handwapen-aanval met −1 d6; bij treffer wordt het doel 4 velden teruggegooid!',
    bonus_ability: 'Vergelding: Doe 2 schade aan doelen die je raakt, mits zij jou raakten sinds je laatste beurt.',
    skills: ['Overtuigen'],
    inventory: ['Toverdrank', 'Toverdrank', 'Eten'],
    special_traits: [],
    tags: ['held', 'bruut', 'handwapen', 'officieel'],
    description: 'IJzersterke hamerzwaaier die het liefst monsters terug de grot in beukt.',
  },
  {
    slug: 'dief',
    name: 'Dief',
    archetype: 'Dief',
    melee: 0,
    ranged: 2,
    magic: 0,
    armor: 1,
    health: 3,
    normal_attack: 'Snelle Dolken: Afstandsaanval tot 6 velden ver (−1 d6 aangrenzend).',
    special_move: 'Stiekeme Aanval: +1 extra d6 op afstand als het doel sinds je laatste beurt is aangevallen door een metgezel.',
    bonus_ability: 'Lenig: Beweeg tot 5 velden per beurt en negeer obstakels, vijanden en bondgenoten.',
    skills: ['Sluipen'],
    inventory: ['Toverdrank', 'Toverdrank', 'Touw'],
    special_traits: [],
    tags: ['held', 'dief', 'afstand', 'sluipen', 'officieel'],
    description: 'Vliegensvlugge verkenner die geruisloos door obstakels glipt en vijanden verrast.',
  },
  {
    slug: 'genezer',
    name: 'Genezer',
    archetype: 'Genezer',
    melee: 0,
    ranged: 0,
    magic: 2,
    armor: 1,
    health: 3,
    normal_attack: 'Brandend Licht: Magie-aanval op een doel tot 4 velden ver.',
    special_move: 'Genezende Handen: Genees 1 schadepunt van jezelf of van een aangrenzende metgezel.',
    bonus_ability: 'Toverdrank Brouwer: Vul na elke ontmoeting één gebruikte toverdrank van jou of een metgezel aan.',
    skills: ['Kennis'],
    inventory: ['Toverdrank', 'Toverdrank', 'Kruiden'],
    special_traits: [],
    tags: ['held', 'genezer', 'magie', 'genezing', 'officieel'],
    description: 'Onmisbare steunpilaar die met stralend licht vecht en de groep weer oplapt na elke strijd.',
  },
  {
    slug: 'ridder',
    name: 'Ridder',
    archetype: 'Ridder',
    melee: 1,
    ranged: 0,
    magic: 0,
    armor: 3,
    health: 3,
    normal_attack: 'Afwerende Aanval: Handwapen-aanval op een aangrenzend doel.',
    special_move: 'Terugslag: Als een vijand je aanviel sinds je laatste aanval, val diezelfde vijand aan met +1 extra d6.',
    bonus_ability: 'Verdediger: Als een metgezel naast je wordt geraakt, mag je ervoor kiezen zelf de schade te incasseren.',
    skills: ['Overtuigen'],
    inventory: ['Toverdrank', 'Toverdrank', 'Goud'],
    special_traits: [],
    tags: ['held', 'ridder', 'handwapen', 'verdediging', 'officieel'],
    description: 'Onverzettelijke beschermer met een zwaar schild die altijd voor zijn vrienden inspringt.',
  },
];

export const MONSTER_TEMPLATES: MonsterTemplate[] = [
  // Ongedierte
  {
    slug: 'grote-rat',
    name: 'Grote Rat',
    group: 'Ongedierte',
    tier: 'Volgeling',
    melee: 1,
    ranged: 0,
    magic: 0,
    armor: 1,
    health: 1,
    normal_attack: 'Afgrijselijke Beet: Handwapen-aanval op een aangrenzend doel.',
    special_move: 'Groepsaanval: Handwapen-aanval tegen een aangrenzend doel dat bezig is met +1 extra d6.',
    bonus_ability: 'Lafaard: Als je bent aangevallen sinds je laatste beurt, mag je 2 extra velden bewegen.',
    special_traits: [],
    tags: ['monster', 'ongedierte', 'rat', 'volgeling', 'officieel'],
    notes: 'Basisvijand uit Kelder Vol Ratten. Gevaarlijk in grote groepen dankzij Groepsaanval.',
  },
  {
    slug: 'verschrikkelijke-rat',
    name: 'Verschrikkelijke Rat',
    group: 'Ongedierte',
    tier: 'Volgeling',
    melee: 2,
    ranged: 0,
    magic: 0,
    armor: 1,
    health: 1,
    normal_attack: 'Afgrijselijke Beet: Handwapen-aanval op een aangrenzend doel.',
    special_move: 'Groepsaanval: Handwapen-aanval tegen een aangrenzend doel dat bezig is met +1 extra d6.',
    bonus_ability: 'Lafaard: Als je bent aangevallen sinds je laatste beurt, mag je 2 extra velden bewegen.',
    special_traits: [],
    tags: ['monster', 'ongedierte', 'rat', 'officieel'],
    notes: 'Stekels op de rug en extra scherpe tanden! Sterkere variant uit Kelder Vol Ratten.',
  },
  {
    slug: 'koning-rat',
    name: 'Koning Rat',
    group: 'Ongedierte',
    tier: 'Baas',
    melee: 2,
    ranged: 0,
    magic: 0,
    armor: 2,
    health: 3,
    normal_attack: 'Afgrijselijke Beet: Handwapen-aanval op een aangrenzend doel.',
    special_move: 'Groepsaanval: Handwapen-aanval tegen een aangrenzend doel dat bezig is met +1 extra d6.',
    bonus_ability: 'Lafaard: Als je bent aangevallen sinds je laatste beurt, mag je 2 extra velden bewegen.',
    special_traits: [],
    tags: ['monster', 'ongedierte', 'rat', 'baas', 'officieel'],
    notes: 'Eindbaas van Kelder Vol Ratten. Draagt een kromme kroon en scepter; springt handig door rattengaten.',
  },
  {
    slug: 'vleermuis',
    name: 'Vleermuis',
    group: 'Ongedierte',
    tier: 'Volgeling',
    melee: 1,
    ranged: 0,
    magic: 0,
    armor: 2,
    health: 1,
    normal_attack: 'Zwiepende Beet: Handwapen-aanval op een aangrenzend doel.',
    special_move: 'Bloedlust: Raakte je een aangrenzend doel tijdens je laatste beurt? Val het dan nu aan met +1 extra d6.',
    bonus_ability: 'Vliegen: Je kan over obstakels en vijanden heen vliegen.',
    special_traits: ['Vliegen'],
    tags: ['monster', 'ongedierte', 'vliegen', 'officieel'],
    notes: 'Fladdert snel boven obstakels en valt steeds opnieuw hetzelfde doel aan.',
  },
  {
    slug: 'grote-spin',
    name: 'Grote Spin',
    group: 'Ongedierte',
    tier: 'Normaal',
    melee: 1,
    ranged: 0,
    magic: 0,
    armor: 2,
    health: 2,
    normal_attack: 'Spinnenbeet: Handwapen-aanval op een aangrenzend doel.',
    special_move: 'Stekende Aanval: Handwapen-aanval met +1 extra d6; je Verdedigingspoel krijgt −1 d6 tot je volgende beurt.',
    bonus_ability: 'Klimmer: Als je naast een muur staat, kun je over vijanden en obstakels heen klimmen.',
    special_traits: [],
    tags: ['monster', 'ongedierte', 'spin', 'officieel'],
    notes: 'Sluwe muurklimmer die alles op een riskante steekaanval zet.',
  },
  {
    slug: 'spin-eierzak',
    name: 'Spin Eierzak',
    group: 'Ongedierte',
    tier: 'Volgeling',
    melee: 0,
    ranged: 0,
    magic: 0,
    armor: 1,
    health: 1,
    normal_attack: 'Geen aanval.',
    special_move: 'Uitkomen: Kan tijdens een ontmoeting door de Spelleider worden geopend voor een nieuwe Grote Spin.',
    bonus_ability: 'Kwetsbaar: Kan niet bewegen of aanvallen.',
    special_traits: [],
    tags: ['monster', 'ongedierte', 'spin', 'officieel'],
    notes: 'Spannend terreinelement bij spin-ontmoetingen — vernietigen voordat hij openbarst!',
  },
  {
    slug: 'sissende-slang',
    name: 'Sissende Slang',
    group: 'Ongedierte',
    tier: 'Volgeling',
    melee: 2,
    ranged: 0,
    magic: 0,
    armor: 1,
    health: 1,
    normal_attack: 'Giftandbeet: Handwapen-aanval op een aangrenzend doel.',
    special_move: 'Snauwende Slag: Aanval tot 2 velden ver met −1 d6.',
    bonus_ability: 'Giftig: Als je doel schade oploopt, kan het niet bewegen tijdens zijn volgende beurt.',
    special_traits: [],
    tags: ['monster', 'ongedierte', 'slang', 'gif', 'officieel'],
    notes: 'Snel en vervelend door het verlammingseffect op de beweging.',
  },
  {
    slug: 'grote-slang',
    name: 'Grote Slang',
    group: 'Ongedierte',
    tier: 'Normaal',
    melee: 2,
    ranged: 0,
    magic: 0,
    armor: 1,
    health: 2,
    normal_attack: 'Giftandbeet: Handwapen-aanval op een aangrenzend doel.',
    special_move: 'Uitstrekslag: Aanval tot 2 velden ver met −1 d6.',
    bonus_ability: 'Giftig: Als je doel schade oploopt, kan het niet bewegen tijdens zijn volgende beurt.',
    special_traits: [],
    tags: ['monster', 'ongedierte', 'slang', 'gif', 'officieel'],
    notes: 'Grotere, taaiere variant van de Sissende Slang.',
  },
  {
    slug: 'konings-cobra',
    name: 'Konings Cobra',
    group: 'Ongedierte',
    tier: 'Sterk',
    melee: 2,
    ranged: 0,
    magic: 0,
    armor: 2,
    health: 3,
    normal_attack: 'Giftandbeet: Handwapen-aanval op een aangrenzend doel.',
    special_move: 'Gif Spuug: Afstandsaanval tot 6 velden ver met 1 dobbelsteen minder dan je Handwapen-poel.',
    bonus_ability: 'Giftig: Als je doel schade oploopt, kan het niet bewegen tijdens zijn volgende beurt.',
    special_traits: [],
    tags: ['monster', 'ongedierte', 'slang', 'baas', 'gif', 'officieel'],
    notes: 'Gevaarlijke baas of sterke wachter met een verrassende afstandsaanval.',
  },
  {
    slug: 'grote-schorpioen',
    name: 'Grote Schorpioen',
    group: 'Ongedierte',
    tier: 'Sterk',
    melee: 3,
    ranged: 0,
    magic: 0,
    armor: 2,
    health: 3,
    normal_attack: 'Prikkende Steek: Handwapen-aanval op een aangrenzend doel.',
    special_move: 'Snip, Snip, Steek!: Verdeel je dobbelstenen over meerdere aangrenzende doelen.',
    bonus_ability: 'Giftig & Grijper: Beschadigde doelen kunnen volgende beurt niet bewegen. Je mag ze vasthouden (aanvallen tegen het doel +1 d6; andere doelen aanvallen = loslaten en −1 d6).',
    special_traits: [],
    tags: ['monster', 'ongedierte', 'baas', 'gif', 'officieel'],
    notes: 'Spannend eindbaas-monster dat de helden dwingt samen te werken.',
  },
  // Piraten
  {
    slug: 'piraat-ronselaar',
    name: 'Piraat Ronselaar',
    group: 'Piraten',
    tier: 'Normaal',
    melee: 1,
    ranged: 0,
    magic: 0,
    armor: 1,
    health: 2,
    normal_attack: 'Ploertenslag: Handwapen-aanval op een aangrenzend doel.',
    special_move: 'Verrassingsaanval: Als een aangrenzend doel nog niet heeft aangevallen, doe 1 extra schade bij treffer.',
    bonus_ability: 'Bebloed: Zodra je gewond raakt, krijgen aanvallen op jou +1 extra d6.',
    special_traits: [],
    tags: ['monster', 'piraat', 'officieel'],
    notes: 'Gemene scheepsmaat die gevaarlijk is in de eerste ronde.',
  },
  {
    slug: 'piraat-zwaardvechter',
    name: 'Piraat Zwaardvechter',
    group: 'Piraten',
    tier: 'Normaal',
    melee: 1,
    ranged: 0,
    magic: 0,
    armor: 1,
    health: 2,
    normal_attack: 'Kapmes Hak: Handwapen-aanval op een aangrenzend doel.',
    special_move: 'Pestkop Aanval: +1 extra d6 tegen een aangrenzend doel dat bezig is.',
    bonus_ability: 'Bebloed: Zodra je gewond raakt, krijgen aanvallen op jou +1 extra d6.',
    special_traits: [],
    tags: ['monster', 'piraat', 'officieel'],
    notes: 'Standaard piraat met krom zwaard en een voorliefde voor overmacht.',
  },
  {
    slug: 'piraat-boogschutter',
    name: 'Piraat Boogschutter',
    group: 'Piraten',
    tier: 'Normaal',
    melee: 0,
    ranged: 2,
    magic: 0,
    armor: 1,
    health: 2,
    normal_attack: 'Pijlschot: Afstandsaanval tot 6 velden ver (−1 d6 aangrenzend).',
    special_move: 'Afleidingsschot: Afstandsaanval met +1 extra d6 op een doel binnen 6 velden dat NIET bezig is.',
    bonus_ability: 'Verlegen: Als je bezig bent, rol je met −1 d6 (minimaal 1).',
    special_traits: [],
    tags: ['monster', 'piraat', 'afstand', 'officieel'],
    notes: 'Blijft achter kratten en deuren voor dekking.',
  },
  {
    slug: 'piraat-duellist',
    name: 'Piraat Duellist',
    group: 'Piraten',
    tier: 'Normaal',
    melee: 2,
    ranged: 0,
    magic: 0,
    armor: 2,
    health: 2,
    normal_attack: 'Duellisten Houw: Handwapen-aanval op een aangrenzend doel.',
    special_move: 'Schild Slag: Aanval met −1 d6; bij treffer wordt het doel 4 velden teruggeduwd.',
    bonus_ability: 'Bebloed: Zodra je gewond raakt, krijgen aanvallen op jou +1 extra d6.',
    special_traits: [],
    tags: ['monster', 'piraat', 'officieel'],
    notes: 'Sterke dekvechter die helden van richels of in plassen probeert te duwen.',
  },
  // Skeletten
  {
    slug: 'skelet-schuifelaar',
    name: 'Skelet Schuifelaar',
    group: 'Skeletten',
    tier: 'Volgeling',
    melee: 1,
    ranged: 0,
    magic: 0,
    armor: 1,
    health: 1,
    normal_attack: 'Wilde Slag: Handwapen-aanval op een aangrenzend doel.',
    special_move: 'Geen speciale actie.',
    bonus_ability: 'Sloom & Doorduwer: Je mag maar 2 velden bewegen. Als je KO raakt, mag je volgende beurt je schade wegstrepen en al je beweging gebruiken om op te staan.',
    special_traits: [],
    tags: ['monster', 'skelet', 'ondood', 'volgeling', 'officieel'],
    notes: 'Grappig en spookachtig: rammelt zichzelf gewoon weer in elkaar!',
  },
  {
    slug: 'skelet-zwaardvechter',
    name: 'Skelet Zwaardvechter',
    group: 'Skeletten',
    tier: 'Normaal',
    melee: 2,
    ranged: 0,
    magic: 0,
    armor: 1,
    health: 2,
    normal_attack: 'Snijdende Slag: Handwapen-aanval op een aangrenzend doel.',
    special_move: 'Pestkop Aanval: +1 extra d6 tegen een aangrenzend doel dat bezig is.',
    bonus_ability: 'Opgerakeld: Zodra je beschadigd bent, val je aan met −1 d6 (minimaal 1).',
    special_traits: [],
    tags: ['monster', 'skelet', 'ondood', 'officieel'],
    notes: 'Verliest botten zodra hij geraakt wordt en slaat daardoor iets minder hard.',
  },
  {
    slug: 'skelet-boogschutter',
    name: 'Skelet Boogschutter',
    group: 'Skeletten',
    tier: 'Normaal',
    melee: 0,
    ranged: 2,
    magic: 0,
    armor: 1,
    health: 2,
    normal_attack: 'Pijlschot: Afstandsaanval tot 6 velden ver (−1 d6 aangrenzend).',
    special_move: 'Afleidingsschot: Afstandsaanval met +1 extra d6 op een doel binnen 6 velden dat niet bezig is.',
    bonus_ability: 'Opgerakeld: Zodra je beschadigd bent, val je aan met −1 d6 (minimaal 1).',
    special_traits: [],
    tags: ['monster', 'skelet', 'ondood', 'afstand', 'officieel'],
    notes: 'Schiet vanaf oude muren of achter grafstenen.',
  },
  {
    slug: 'skelet-krijger',
    name: 'Skelet Krijger',
    group: 'Skeletten',
    tier: 'Baas',
    melee: 2,
    ranged: 0,
    magic: 0,
    armor: 2,
    health: 3,
    normal_attack: 'Snijdende Slag: Handwapen-aanval op een aangrenzend doel.',
    special_move: 'Pestkop Aanval: +1 extra d6 tegen een aangrenzend doel dat bezig is.',
    bonus_ability: 'Opgerakeld: Zodra je beschadigd bent, val je aan met −1 d6 (minimaal 1).',
    special_traits: [],
    tags: ['monster', 'skelet', 'ondood', 'baas', 'officieel'],
    notes: 'Gepantserde skeletwachter met schild en zwaard — ideaal als tombe-bewaker.',
  },
];

export const ADVENTURE_TEMPLATES: AdventureTemplate[] = [
  {
    slug: 'kelder-vol-ratten',
    title: 'Kelder Vol Ratten',
    difficulty: 'Makkelijk',
    duration: '30–45 minuten',
    encounters: 5,
    featured_entities: ['grote-rat', 'koning-rat'],
    tags: ['avontuur', 'rivenshore', 'ratten', 'starter', 'officieel'],
    content: `# Kelder Vol Ratten

> **Moeilijkheidsgraad:** Makkelijk · **Duur:** 30–45 min · **Ontmoetingen:** 5 · **Locatie:** Rivenshore, herberg *De Blok en Takel*

## Introductie (Voorlezen)
> *Na een dag hard trainen genieten jullie van de wekelijkse familiemaaltijd in herberg "De Blok en Takel". Plotseling stormt Maeve, de vrouw van de herbergier, vanuit de kelder binnen: "RATTEN! ENORME RATTEN! Ze hebben Rogier meegenomen naar hun hol! Alsjeblieft… haal hem voor me terug!" Jullie ouders knikken trots: "Ik hoop dat jullie klaar zijn voor jullie eerste avontuur!"*

---

## Ontmoeting 1: Een Kelder Vol Ratten!
> *De traptreden leiden naar een schemerige ruimte. Jullie ruiken meteen de ranzige geur van ratten, gevolgd door het getrippel van ongewoon grote poten tussen de opgestapelde vaten en zakken graan.*

- **Bijzonderheden:** Twee stapels vaten blokkeren beweging en zichtlijn. In de tweede kamer is een nauw pad.
- **Bekwaamheidstoetsen:**
  - *Intelligentie (Oplettendheid), drempel 4:* Hoor Rogier in de verte om hulp roepen.
  - *Intelligentie (Kennis), drempel 5:* Weet dat de kelder vaker ratten heeft, maar normaal niet zo groot!
- **Monsters ([[grote-rat]]):**
  - 1 held: 3 × Grote Rat · 2 helden: 4 × Grote Rat · 3 helden: 5 × Grote Rat · 4 helden: 6 × Grote Rat
- **Tactieken:** Eten eerst rustig verder totdat ze aangevallen worden; daarna vallen ze samen aan.
- **Uitkomst:** Onder gebroken vloerdelen in het zuidwesten gaapt een tunnel. De helden mogen even **uitrusten** (1 schade herstellen) voordat ze afdalen (optioneel met een touw).

---

## Ontmoeting 2: Een Geheimzinnige Grot!
> *Grote schimmels op de muren geven een zacht blauw licht af, waardoor jullie in het oosten een nauwe tunnel en een hoge richel van 3 meter zien.*

- **Bekwaamheidstoets:** *Intelligentie (Spoorzoeken), drempel 4:* Volg de rattensporen richting het oosten.
- **Monsters ([[grote-rat]]):** 1 held: 2× · 2 helden: 3× · 3 helden: 4× · 4 helden: 5× (+ extra vanaf de richel indien nodig).
- **Uitkomst:** Korte rustpauze. Laat de spelers bedenken hoe ze de 3 meter hoge richel beklimmen (klimmen, piramide, touw, elkaar optillen) — **drempel 4**.

---

## Ontmoeting 3: Diepe Beslissingen!
> *Een grote ondergrondse kamer met uitgangen naar het noorden en zuiden, plus een klein rattengat in de noordmuur. Plots schiet er een rat naar buiten!*

- **Bekwaamheidstoets:** *Intelligentie (Spoorzoeken), drempel 4:* De sporen lopen naar het **noorden** (richting het rattennest).
- **Monsters ([[grote-rat]]):** 1 held: 2× · 2 helden: 3× · 3 helden: 4× · 4 helden: 6×.
- **Keuze:** Na een korte rustpauze kiezen de helden:
  - **Zuid** (zacht waterdruppelen) → *Ontmoeting 4: Een Tijdelijke Omweg!*
  - **Noord** (afschuwelijke rattenstank) → *Ontmoeting 5: Rattennest!*

---

## Ontmoeting 4: Een Tijdelijke Omweg! (Optioneel)
> *Het blauwe licht van schimmels weerkaatst in een heldere waterpoel vol schitteringen tussen stalagmieten.*

- **Ideeën voor de Spelleider:**
  - Er schittert een toverdrank of schat op de bodem van de poel (drempel 4/5/6).
  - Het water vult lege toverdranken aan!
  - Opa Jenkins zit hier verstopt — of een geheim watermonster schuilt onder het oppervlak.

---

## Ontmoeting 5: Rattennest! (Eindstrijd)
> *De stank is bijna niet te harden. Op twee lage richels krioelen ratten heen en weer. Plotseling deinzen ze terug: een enorme rat met een ruwe kroon en scepter — [[koning-rat]] — wijst naar jullie en hist gemeen!*

- **Bijzonderheden:** Twee lage richels (kosten 1 extra veld). Rattengaten in de muren zijn verbonden — ratten mogen erin duiken en uit een ander gat verschijnen (*Spoorzoeken, drempel 4* om dat te ontdekken).
- **Monsters:** **1 × [[koning-rat]]** + **1 × [[grote-rat]] per held** (1 held = 1 rat, 2 helden = 2 ratten, 3 helden = 3 ratten, 4 helden = 4 ratten).
- **Uitkomst:** Uit een van de gaten horen jullie Rogier snikken. Hij is vies maar ongedeerd: *"Bedankt! Ik denk dat jullie zeker voor een hele week extra porties ijs hebben verdiend!"*
`,
  },
];
