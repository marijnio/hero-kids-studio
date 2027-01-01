export type SkillPool = 'Kracht' | 'Behendigheid' | 'Intelligentie';

export interface OfficialSkill {
  name: string;
  pool: SkillPool;
  poolLabel: string;
  description: string;
}

export interface OfficialInventoryItem {
  name: string;
  description: string;
}

export interface OfficialTrait {
  name: string;
  description: string;
}

export interface DifficultyThreshold {
  label: string;
  target: number;
  hint: string;
}

export interface RuleBlock {
  heading: string;
  summary?: string;
  bullets: string[];
  callout?: string;
}

export interface RuleSection {
  id: 'basis' | 'gevecht' | 'gevorderd' | 'avontuur' | 'maken' | 'tips';
  title: string;
  subtitle: string;
  blocks: RuleBlock[];
}

export interface GlossaryEntry {
  term: string;
  definition: string;
}

export const OFFICIAL_SKILLS: OfficialSkill[] = [
  {
    name: 'Atletisch',
    pool: 'Kracht',
    poolLabel: 'Handwapen-poel',
    description: 'De held is sterk en kan obstakels beklimmen of zich erlangs forceren.',
  },
  {
    name: 'Acrobatisch',
    pool: 'Behendigheid',
    poolLabel: 'Afstands-poel',
    description: 'De held is behendig en kan obstakels lenig beklimmen of ontwijken.',
  },
  {
    name: 'Ambachtelijk',
    pool: 'Behendigheid',
    poolLabel: 'Afstands-poel',
    description: 'De held kan gereedschappen gebruiken om dingen te repareren of te maken.',
  },
  {
    name: 'Sluipen',
    pool: 'Behendigheid',
    poolLabel: 'Afstands-poel',
    description: 'De held kan zich vermommen en stilletjes rondsluipen.',
  },
  {
    name: 'Inzicht',
    pool: 'Intelligentie',
    poolLabel: 'Magie-poel',
    description: 'De held is afgestemd op andere wezens en snapt hun drijfveren en bedoeling.',
  },
  {
    name: 'Kennis',
    pool: 'Intelligentie',
    poolLabel: 'Magie-poel',
    description: 'De held is geschoold en weet veel van oude geschiedenis en overleveringen.',
  },
  {
    name: 'Monsters',
    pool: 'Intelligentie',
    poolLabel: 'Magie-poel',
    description: 'De held heeft monsters bestudeerd en kent hun sterkten en zwakten.',
  },
  {
    name: 'Oplettendheid',
    pool: 'Intelligentie',
    poolLabel: 'Magie-poel',
    description: 'De held kan goed observeren en heeft aandacht voor details in de omgeving.',
  },
  {
    name: 'Overtuigen',
    pool: 'Intelligentie',
    poolLabel: 'Magie-poel',
    description: 'De held kan goed spreken en daardoor vijandige karakters overreden.',
  },
  {
    name: 'Spoorzoeken',
    pool: 'Intelligentie',
    poolLabel: 'Magie-poel',
    description: 'De held kan het spoor van mensen, monsters en dieren volgen.',
  },
];

export const OFFICIAL_INVENTORY: OfficialInventoryItem[] = [
  {
    name: 'Toverdrank',
    description: 'Geeft alle levenskracht terug of helpt een bewusteloze held weer op de been (kost 1 actie).',
  },
  {
    name: 'Touw',
    description: 'Veelzijdig te gebruiken om kloven, muren of andere obstakels te overwinnen (+1 d6 bij relevante toets).',
  },
  {
    name: 'Eten',
    description: 'Hapjes zijn handig om hongerige monsters af te leiden of vrienden op te vrolijken.',
  },
  {
    name: 'Goud',
    description: 'Waardevolle spullen om gulzige personages of vijanden mee over te halen.',
  },
  {
    name: 'Kruiden',
    description: 'Speciale kruiden die onmisbaar zijn voor het brouwen van genezingsdranken.',
  },
];

export const OFFICIAL_SPECIAL_TRAITS: OfficialTrait[] = [
  {
    name: 'Nachtzicht',
    description: 'De held kan in het donker of bij weinig licht zien.',
  },
  {
    name: 'Vliegen',
    description: 'De held kan over obstakels en vijanden heen vliegen.',
  },
  {
    name: 'Bestijgen',
    description: 'De held kan een andere held dragen tijdens het verplaatsen (mits die dat wil!).',
  },
];

export const DIFFICULTY_THRESHOLDS: DifficultyThreshold[] = [
  { label: 'Makkelijk', target: 4, hint: 'Voor eenvoudige hindernissen of snelle aanwijzingen.' },
  { label: 'Normaal', target: 5, hint: 'Standaard uitdaging tijdens ontdekkingstochten.' },
  { label: 'Moeilijk', target: 6, hint: 'Heldhaftige stunts, geheimen of taaie sloten.' },
];

export const RULE_SECTIONS: RuleSection[] = [
  {
    id: 'basis',
    title: 'Basis & Dobbelstenen',
    subtitle: 'Zeskantige dobbelstenen (d6), de vier poelen en rollen om te raken.',
    blocks: [
      {
        heading: 'Rollen om te raken',
        summary: 'Je telt dobbelstenen nooit bij elkaar op — alleen de hoogste enkele steen telt!',
        bullets: [
          'De aanvaller rolt alle d6-dobbelstenen uit de gekozen aanvalspoel (Handwapen, Afstand of Magie).',
          'De verdediger rolt alle d6-dobbelstenen uit zijn Verdedigingspoel.',
          'Is de hoogste worp van de aanvaller gelijk aan of hoger dan die van de verdediger? Dan raakt de aanval! (Gelijkspel wint de aanvaller.)',
          'Een normale aanval deelt altijd 1 schadepunt uit.',
          'Je mag een aanvalstype alleen gebruiken als je minstens 1 dobbelsteen in die poel hebt.',
        ],
        callout: 'Voorbeeld: Aanvaller rolt [4, 2] en verdediger rolt [4] → hoogste is gelijk (4 vs 4), dus de aanval raakt!',
      },
      {
        heading: 'De 4 Karakteristiek-poelen & Bereik',
        bullets: [
          'Handwapen-poel (Kracht): raakt aangrenzende doelen (ook diagonaal). +1 d6 tegen een doel dat op de grond ligt.',
          'Afstands-poel (Behendigheid): raakt doelen tot 6 velden ver met vrije zichtlijn. −1 d6 tegen een aangrenzend doel.',
          'Magie-poel (Intelligentie): raakt doelen tot 4 velden ver met vrije zichtlijn.',
          'Verdedigingspoel: wordt gebruikt tegen elke binnenkomende aanval.',
        ],
      },
      {
        heading: 'Kaartopbouw van Helden & Monsters',
        bullets: [
          'Normale Aanval: standaard aanval met 1 schadepunt (sommige karakters hebben er meer).',
          'Speciale Actie: unieke krachtige aanval of handeling (zoals Wervelwind of Genezende Handen) in plaats van een normale aanval.',
          'Bonus Vermogen: passieve eigenschap die automatisch geldt onder specifieke omstandigheden (zoals Samenwerken, Ontwijken of Magie Weerstand).',
        ],
      },
    ],
  },
  {
    id: 'gevecht',
    title: 'Gevechten, Beurten & Levenskracht',
    subtitle: 'Initiatief, beurtvolgorde, verplaatsen, schadevakjes en genezing.',
    blocks: [
      {
        heading: 'Initiatief & Rondes',
        bullets: [
          'Zet de plattegrond en miniaturen klaar.',
          'Eén speler gooit 1d6 voor de helden; de Spelleider gooit 1d6 voor de monsters.',
          'De hoogste worp begint de ronde. Bij gelijkspel beginnen de helden!',
          'In elke ronde krijgt eerst de ene zijde (elk karakter één beurt) en daarna de andere zijde een beurt.',
        ],
      },
      {
        heading: 'Beurten, Acties & Verplaatsen',
        bullets: [
          'Per beurt mag je 1 Actie uitvoeren én tot 4 velden verplaatsen (ook diagonaal) — in willekeurige volgorde!',
          'Acties: Normale Aanval, Speciale Actie, Voorwerp gebruiken (bijv. Toverdrank), Bekwaamheidstoets, of nogmaals 4 velden rennen (8 velden totaal).',
          'Je mag door velden van metgezellen lopen, maar niet door vijanden en niet eindigen in een bezet veld.',
          'Obstakels kosten 1 extra bewegingsveld en geven dekking (+1 verdedigings-d6). Opstaan uit Gevallen kost 2 velden.',
          'Je mag niet diagonaal langs dichte muren of hoeken snijden.',
        ],
      },
      {
        heading: 'Levenskracht-vakken & Genezing',
        summary: 'Helden en monsters strepen schade van rechts naar links af richting KO.',
        bullets: [
          'Zwak monster: 1 vak → [KO]',
          'Normaal monster: 2 vakken → [KO] [Gewond]',
          'Held / Sterk monster: 3 vakken → [KO] [Gewond] [Gekneusd]',
          'Baas: 4+ vakken → [KO] [Gewond] [Gekneusd] [Geschaafd]',
          'KO / Bewusteloos: valt op de grond en kan geen acties meer doen tot genezing of winst van het gevecht.',
          'Toverdrank (1 actie): herstelt ALLE levenskracht van jezelf of een aangrenzende metgezel.',
          'Magische genezing: tijdens gevecht een Speciale Actie; buiten gevecht meestal volledig herstel.',
          'Uitrusten na een gevecht: herstelt 1 schadepunt (KO → Gewond, Gewond → Gekneusd, Gekneusd → helemaal heel).',
        ],
        callout: 'Leuke tip uit het handboek: leg snoepjes op de levenskracht-vakken! Als een held raakt, mag de speler een snoepje opeten.',
      },
    ],
  },
  {
    id: 'gevorderd',
    title: 'Gevorderde Gevechten',
    subtitle: 'Tactiek, samenwerking, toestanden, dekking en aanvallen splitsen.',
    blocks: [
      {
        heading: 'Samenwerken & Doelen die "Bezig" zijn',
        bullets: [
          'Een karakter is bezig als er een andere vijand naast staat of als het is aangevallen sinds de vorige beurt van de aanvaller.',
          'Veel Bonus Vermogens (zoals Samenwerken en Groepsaanval) geven +1 d6 tegen een bezig doel.',
          'Splitsen (bijv. Wervelwind): verdeel je aanvals-dobbelstenen over meerdere verschillende doelen (minstens 1 d6 per doel). Bonussen per bezig doel tellen per losse aanval!',
        ],
      },
      {
        heading: 'Gevallen, Liggen & Opstaan',
        bullets: [
          'Een gevallen karakter (op de grond) rolt alle eigen acties met −1 d6.',
          'Handwapen-aanvallen tegen een gevallen doel krijgen +1 d6.',
          'Op afstand of met magie krijgt het gevallen doel juist +1 d6 verdediging.',
          'Opstaan (als je niet KO bent) kost 2 bewegingsvelden.',
        ],
      },
      {
        heading: 'Zichtlijn, Dekking & Speciale Effecten',
        bullets: [
          'Afstands- en magie-aanvallen vereisen een vrije zichtlijn langs muren.',
          'Lage kratten, struiken of obstakels geven Dekking: +1 extra verdedigings-d6.',
          '"Daarbij"-effecten: treden altijd op, ook wanneer de aanval mist!',
          'Alternatieve effecten: ruilen schade in voor duwen, trekken of verplaatsen (rechte lijn, eindigt in leeg veld).',
          'Doorgaande toestanden: bijvoorbeeld Vastgevroren (op een 6 kan het doel volgende beurt niet bewegen) of een tijdelijke Muur van Steen.',
        ],
      },
    ],
  },
  {
    id: 'avontuur',
    title: 'Op Avontuur & Bekwaamheidstoetsen',
    subtitle: 'Verkennen, vaardigheden, bezittingen en drempelwaardes.',
    blocks: [
      {
        heading: 'Hoe werkt een Bekwaamheidstoets?',
        summary: 'Gebruik de 10 Vaardigheden en 5 Bezittingen buiten gevechten om de verbeelding te belonen!',
        bullets: [
          'Formule: 1 basis-dobbelsteen + relevante poel (Kracht = Handwapen, Behendigheid = Afstand, Intelligentie = Magie) + 1 extra d6 als een passende Vaardigheid of Bezitting helpt.',
          'Haalt de hoogste dobbelsteen de drempel (of hoger)? Dan slaagt de held!',
          'Moeilijkheidsgraden: Makkelijk = 4, Normaal = 5, Moeilijk = 6.',
          'Moedig creatieve alternatieven aan (touw, eten om een monster af te leiden, grapjes of samenwerken).',
        ],
      },
      {
        heading: 'Uitrusting, Voorwerpen & Voordelen',
        bullets: [
          'Uitrusting: wapens, bepantsering en magische spullen. Een held gebruikt 1 stuk tegelijk en wisselt alleen buiten gevecht.',
          'Voorwerpen: eenmalige (etens)waren of toverdranken. Gebruiken kost 1 actie en daarna verdwijnt het voorwerp.',
          'Voordelen: speciale gunsten die helden verdienen tijdens avonturen; mogen op elk moment worden ingezet — zelfs in de beurt van een vijand!',
        ],
      },
      {
        heading: 'De 7 Elementen van een Ontdekkingstocht',
        bullets: [
          'Keuzes: T-splitsingen, meerdere deuren of verschillende paden.',
          'Geheimen: een lichte bries in een doodlopende gang, een geheim vak, afwijkende steenkleur.',
          'Poorten: gesloten deuren, verborgen hendels of een personage dat informatie achterhoudt.',
          'Hindernissen: gebroken bruggen, kliffen, diepe gaten.',
          'Puzzels: vormen in houders, hendelcombinaties, gekleurde vloertegels.',
          'Gevaren: zichtbaar gevaar zoals een wiebelige brug of gifgas.',
          'Vallen: verborgen gevaar zoals valkuilen of pijlen uit een schatkist.',
        ],
      },
    ],
  },
  {
    id: 'maken',
    title: 'Helden Maken & Ontmoetingen',
    subtitle: 'De officiële 4-dobbelstenen-methode en standaard ontmoetingsopbouw.',
    blocks: [
      {
        heading: 'De 4-Dobbelstenen-Methode (Helden bouwen)',
        summary: 'Elke officiële Hero Kids-held is gebouwd met precies 4 punten.',
        bullets: [
          'Verdeel 4 punten over Handwapen, Afstand, Magie en Verdediging.',
          'Handwapen en Verdediging kosten 1 punt per dobbelsteen.',
          'Let op: de EERSTE dobbelsteen in Afstand of Magie kost 2 punten in plaats van 1! (Daarna kost elke extra steen 1 punt.)',
          'Helden starten met 3 Levenskracht-vakken (KO, Gewond, Gekneusd), 2 Toverdranken, 1 Normale Aanval, 1 Speciale Actie, 1 Bonus Vermogen, 1 Vaardigheid en 1 extra Bezitting.',
        ],
        callout: 'Voorbeeld Krijger: Handwapen 2 (2 pt) + Verdediging 2 (2 pt) = 4 pt. Voorbeeld Tovenaar: Magie 2 (2+1 = 3 pt) + Verdediging 1 (1 pt) = 4 pt.',
      },
      {
        heading: 'Opbouw van een Hero Kids-Ontmoeting',
        bullets: [
          'Introductie: kort voorleestekst-kader voor de spelers.',
          'Rollenspel: startgesprek of onderhandeling voordat er wordt gevochten.',
          'Plattegrond & Bijzonderheden: terrein, vaten, richels, obstakels (1 extra veld) of gaten.',
          'Bekwaamheidstoetsen: optionele aanwijzingen (Oplettendheid, Kennis, Spoorzoeken).',
          'Monsters & Schaling: schaal aantallen voor 1, 2, 3 of 4 helden.',
          'Tactieken & Uitkomst: gedrag van de vijanden + rustpauze of beloning na afloop.',
        ],
      },
    ],
  },
  {
    id: 'tips',
    title: 'Spelleider Hints & Tips',
    subtitle: 'Praktisch advies voor spelen met kinderen van 4 tot 10 jaar.',
    blocks: [
      {
        heading: 'Aan tafel met jonge helden',
        bullets: [
          'Houd sessies lekker kort (30 tot 60 minuten).',
          'Gebruik de gouden vraag: "Wat ga je doen?" — en geef 2–3 keuzes als een kind even stilvalt.',
          'Geef monsters en bazen gekke stemmen en laat ze bewegen over de kaart.',
          'Kies leeftijdspassende beschrijvingen: vijanden mogen ook halsoverkop wegrennen in plaats van verslagen te blijven liggen.',
          'Betrek kinderen bij het verzinnen van nieuwe helden, oplossingen en korte vervolgverhalen.',
          'Buig de regels gerust als ze het spelplezier in de weg staan!',
        ],
      },
    ],
  },
];

export const GLOSSARY_NL: GlossaryEntry[] = [
  { term: 'Aangrenzend', definition: 'Karakters staan naast elkaar als ze velden bezetten die elkaar raken op een hoek of rand.' },
  { term: 'Aanval', definition: 'Een actie die één van de drie aanvalskarakteristieken gebruikt om een doel te verwonden.' },
  { term: 'Actie', definition: 'Normale aanval, speciale actie, voorwerp gebruiken, vaardigheidstoets of extra verplaatsen.' },
  { term: 'Afstandsaanval', definition: 'Raakt doelen tot 6 velden ver (ook diagonaal) met zichtlijn. −1 dobbelsteen tegen aangrenzend doel.' },
  { term: 'Avontuur', definition: 'Een serie ontmoetingen die samen een doorlopend verhaal vormen.' },
  { term: 'Baas', definition: 'Een sterk monster met extra levenskracht (meestal 4 vakken: KO, Gewond, Gekneusd, Geschaafd).' },
  { term: 'Beurt', definition: 'De mogelijkheid om iets te doen tijdens een ronde (verplaatsen en een actie uitvoeren).' },
  { term: 'Bewusteloos (KO)', definition: 'Status als het laatste levenskracht-veld wordt afgestreept; het karakter valt en kan niet handelen tot genezing.' },
  { term: 'Bezig', definition: 'Een doel is bezig als het werd aangevallen sinds de vorige beurt of naast twee vijanden staat waarvan er nog één kan handelen.' },
  { term: 'Bezittingen', definition: 'Voorwerpen die extra mogelijkheden geven bij toetsen of in gevecht. Eén voorwerp per beurt gebruiken.' },
  { term: 'Bonus Vermogen', definition: 'Passieve eigenschap die de persoonlijkheid of training weerspiegelt en automatisch een voor- of nadeel geeft.' },
  { term: 'Dekking', definition: 'Obstakel tussen aanvaller en doel dat het zicht deels blokkeert (zoals een struik). Geeft +1 verdedigings-d6.' },
  { term: 'Dobbelsteen', definition: 'Hero Kids gebruikt zeskantige dobbelstenen (d6).' },
  { term: 'Doel(en)', definition: 'De karakters waarop een aanval of effect gericht wordt.' },
  { term: 'Duwen', definition: 'Beweegt een doel in een rechte lijn van degene af die de actie uitvoerde.' },
  { term: 'Extra Dobbelsteen', definition: 'Eén of meer extra d6-stenen toevoegen aan een poel.' },
  { term: 'Gekneusd', definition: 'Het eerste schadevak voor helden en sterke monsters (rechts van Gewond).' },
  { term: 'Genezen', definition: 'Schade deels of volledig herstellen via speciale acties, toverdranken of uitrusten.' },
  { term: 'Geschaafd', definition: 'Een extra (vierde) levenskracht-veld voor bazen.' },
  { term: 'Gevechts-ontmoeting', definition: 'Een tafereel of ontmoeting op een plattegrond waarin wordt gevochten.' },
  { term: 'Gevallen', definition: 'Ligt op de grond: eigen acties −1 d6, handwapen tegen +1 d6, op afstand verdediging +1 d6. Opstaan kost 2 velden.' },
  { term: 'Gewond', definition: 'Het levenskracht-veld direct vóór Bewusteloos / KO.' },
  { term: 'Handwapen-aanval', definition: 'Aanval tegen een aangrenzend doel (+1 d6 als het doel gevallen is).' },
  { term: 'Held', definition: 'Het karakter dat door een speler wordt bestuurd.' },
  { term: 'Heldenkaart', definition: 'Overzicht van de poelen, levenskracht, acties, bezittingen en vaardigheden van een held.' },
  { term: 'Initiatief', definition: '1d6 worp aan het begin van een gevecht om te bepalen welke zijde start (gelijk = helden).' },
  { term: 'Karakter', definition: 'Een held, monster of personage in het spel.' },
  { term: 'Karakteristieken', definition: 'De vier dobbelsteenpoelen: Handwapen, Afstand, Magie en Verdediging.' },
  { term: 'Leeg Veld', definition: 'Een veld op de plattegrond zonder obstakels of karakters.' },
  { term: 'Levenskracht', definition: 'Hoeveelheid schade die een karakter kan incasseren: KO, Gewond, Gekneusd en Geschaafd.' },
  { term: 'Magie-aanval', definition: 'Aanval tot 4 velden ver (ook diagonaal) met ononderbroken zichtlijn.' },
  { term: 'Metgezel', definition: 'Iemand die aan dezelfde zijde vecht als het karakter.' },
  { term: 'Minder dobbelstenen', definition: 'Dobbelstenen aftrekken van een poel (meestal tot een minimum van 1).' },
  { term: 'Miniaturen', definition: 'Geprinte en opvouwbare figuurtjes van helden en monsters voor op de plattegrond.' },
  { term: 'Mis', definition: 'Als de hoogste worp uit de aanvalspoel lager is dan de hoogste uit de verdedigingspoel.' },
  { term: 'Monster', definition: 'Tegenstander of slechterik aangestuurd door de Spelleider.' },
  { term: 'Neergeslagen', definition: 'Wanneer een aanval of effect een karakter de status Gevallen geeft.' },
  { term: 'Normale Aanval', definition: 'Standaard aanval die 1 schadepunt uitdeelt.' },
  { term: 'Obstakel', definition: 'Kost 1 extra bewegingsveld om te betreden en kan dekking bieden.' },
  { term: 'Ontmoeting', definition: 'Een scène met gevecht, ontdekking of rollenspel.' },
  { term: 'Opstaan', definition: 'Van Gevallen weer rechtop komen; kost 2 bewegingsvelden.' },
  { term: 'Personage', definition: 'Een karakter (NPC) dat door de Spelleider wordt gespeeld.' },
  { term: 'Plattegrond', definition: 'Speelveld met vakken van circa 2,5 × 2,5 cm voor gevechten en verkenning.' },
  { term: 'Poel', definition: 'Eén of meer dobbelstenen die samen als groep worden gegooid.' },
  { term: 'Raken', definition: 'De hoogste worp van de aanvaller is gelijk aan of hoger dan de hoogste verdedigingsworp.' },
  { term: 'Ronde', definition: 'Een volledige cyclus waarin elke held en elk monster één beurt krijgt.' },
  { term: 'Rusten', definition: 'Korte pauze na een gevecht: herstelt 1 schadepunt.' },
  { term: 'Schade', definition: 'Standaard 1 levenskracht-vak per treffer.' },
  { term: 'Speciale Actie', definition: 'Unieke aanval of handeling die in plaats van een normale aanval gebruikt wordt.' },
  { term: 'Speler(s)', definition: 'De kinderen die de helden besturen.' },
  { term: 'Spelleider (SL)', definition: 'Degene die het verhaal vertelt, de monsters speelt en de regels bewaakt.' },
  { term: 'Splitsen', definition: 'Aanvalsdobbelstenen verdelen over meerdere verschillende doelen (min. 1 d6 per doel).' },
  { term: 'Toverdrank', definition: 'Herstelt alle levenskracht of wekt een KO-held; kost 1 actie.' },
  { term: 'Trekken', definition: 'Beweegt een doel in een rechte lijn dichter naar de aanvaller toe.' },
  { term: 'Uitrusting', definition: 'Wapens, bepantsering of magische spullen (1 tegelijk gebruiken, buiten gevecht wisselen).' },
  { term: 'Vaardigheid', definition: 'Speciaal talent van een held dat +1 d6 geeft bij passende bekwaamheidstoetsen.' },
  { term: 'Veld', definition: 'Eén hokje op de plattegrond (ongeveer 2,5 cm).' },
  { term: 'Verplaatsen', definition: 'Tot 4 velden bewegen per beurt (ook diagonaal).' },
  { term: 'Vijand', definition: 'Iemand of iets dat tegen het karakter vecht.' },
  { term: 'Voordeel', definition: 'Speciale gunst die op elk moment gebruikt mag worden, zelfs in de beurt van een vijand.' },
  { term: 'Voorwerp', definition: 'Eenmalig bruikbaar ding (drankje, eten) dat 1 actie kost en daarna op is.' },
  { term: 'Volgeling', definition: 'Een zwak monster (1 levenskracht-vak) dat als hulpje van een baas dient.' },
  { term: 'Zichtlijn', definition: 'Ononderbroken lijn tussen aanvaller en doel (vereist voor afstand en magie).' },
];

/**
 * Exacte kans (%) om met `diceCount` d6-dobbelstenen ten minste 1 keer
 * `threshold` of hoger te gooien.
 */
export function calculateTestSuccessProbability(diceCount: number, threshold: number): number {
  const n = Math.max(0, Math.floor(diceCount));
  const t = Math.min(6, Math.max(1, Math.floor(threshold)));
  if (n === 0) return 0;
  if (t === 1) return 100;
  const failSingle = (t - 1) / 6;
  const success = (1 - Math.pow(failSingle, n)) * 100;
  return Math.round(success * 10) / 10;
}

/**
 * Compacte Nederlandse Hero Kids kernregels die altijd naar de AI worden meegestuurd.
 */
export const HERO_KIDS_CORE_RULES_PROMPT = `# Officiële Hero Kids Kernregels (Nederlands)
- Gebruik altijd d6-dobbelsteenpoelen; alleen de HOOGSTE enkele dobbelsteen telt (gelijkspel = aanvaller wint).
- Poelen: Handwapen (Kracht, aangrenzend), Afstand (Behendigheid, tot 6 velden, -1 d6 aangrenzend), Magie (Intelligentie, tot 4 velden), Verdediging.
- Levenskracht-vakken (rechts → links): Zwak monster 1 (KO), Normaal monster 2 (KO, Gewond), Held / Sterk monster 3 (KO, Gewond, Gekneusd), Baas 4 (KO, Gewond, Gekneusd, Geschaafd).
- Elke held/monster heeft: Normale Aanval (1 schade), Speciale Actie, en Bonus Vermogen (passief).
- Helden maken = 4-dobbelstenen-methode: 4 punten verdelen, maar de 1e dobbelsteen in Afstand of Magie kost 2 punten.
- Bekwaamheidstoetsen: 1 basis-d6 + poel + 1 extra d6 (vaardigheid of bezitting) vs drempel Makkelijk (4), Normaal (5), Moeilijk (6).
- Officiële 10 Vaardigheden: Atletisch (Kracht), Acrobatisch/Ambachtelijk/Sluipen (Behendigheid), Inzicht/Kennis/Monsters/Oplettendheid/Overtuigen/Spoorzoeken (Intelligentie).
- Officiële 5 Bezittingen: Toverdrank, Touw, Eten, Goud, Kruiden.
- Voorwerptypes: uitrusting (vast gedragen, 1 tegelijk), voorwerp (eenmalig gebruik, kost 1 actie), voordeel (altijd inzetbaar, zelfs in beurt vijand).`;
