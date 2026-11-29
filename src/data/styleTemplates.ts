import type {
  BuiltInGenreStyleId,
  GenreStyleId,
  StyleTemplate,
  StyleTilePalette,
} from '../types/story';

export const STYLE_TEMPLATES: Record<BuiltInGenreStyleId, StyleTemplate> = {
  cultivation: {
    id: 'cultivation',
    name: 'Cultivation & Xianxia',
    shortName: 'Cultivation',
    tagline: 'Realms, sects, Dao paths, and heavenly tribulations',
    description:
      'Built for eastern fantasy and progression epics. Track cultivation realms, spirit roots, sect hierarchy, signature arts, and long-arc ascension milestones.',
    coverImage: '/src/assets/images/style_cultivation_1795608354132.jpg',
    imageClassName: 'object-cover object-center',
    palette: {
      swatchHex: '#0F766E',
      darkSwatchHex: '#2DD4BF',
      softBgClass: 'bg-teal-50/70 dark:bg-teal-950/35',
      borderClass: 'border-teal-200/80 dark:border-teal-800/60',
      accentTextClass: 'text-teal-800 dark:text-teal-300',
      buttonBgClass: 'bg-teal-800 hover:bg-teal-900 dark:bg-teal-600 dark:hover:bg-teal-500 text-white',
      ringClass: 'focus-visible:ring-teal-600 dark:focus-visible:ring-teal-400',
    },
    terminology: {
      powerLabel: 'Cultivation Realm',
      factionLabel: 'Sect / Clan',
      arcLabel: 'Volume / Arc',
      chapterPlaceholder: 'Ch. 48',
      loreCategories: ['Cultivation Realms', 'Sects & Clans', 'Secret Realms & Locations', 'Techniques & Treasures', 'Heavenly Laws'],
    },
    defaultFields: [
      { key: 'realm', label: 'Cultivation Realm', placeholder: 'e.g. Golden Core · Stage III' },
      { key: 'sect', label: 'Sect / Clan', placeholder: 'e.g. Azure Cloud Sect' },
      { key: 'dao', label: 'Dao / Elemental Path', placeholder: 'e.g. Sword Intent & Frost Qi' },
      { key: 'physique', label: 'Spirit Root / Physique', placeholder: 'e.g. Shattered Nine-Veins' },
      { key: 'technique', label: 'Signature Technique', placeholder: 'e.g. Falling Lotus Sword Art' },
      { key: 'artifact', label: 'Bonded Artifact', placeholder: 'e.g. Pale Jade Spirit Blade' },
    ],
    suggestedStatuses: [
      { label: 'Active', tone: 'active' },
      { label: 'Secluded Cultivation', tone: 'neutral' },
      { label: 'Meridians Injured', tone: 'caution' },
      { label: 'Qi Deviation Risk', tone: 'critical' },
      { label: 'Hunted by Sect', tone: 'critical' },
      { label: 'Ascended', tone: 'active' },
      { label: 'Fallen', tone: 'neutral' },
    ],
    starterArcs: ['Arc 1: Mortal Foundation', 'Arc 2: Outer Sect Trials', 'Arc 3: Secret Realm Expedition'],
  },

  system_leveling: {
    id: 'system_leveling',
    name: 'System Leveling & LitRPG',
    shortName: 'System Leveling',
    tagline: 'Levels, classes, stat blocks, dungeons, and rank climbing',
    description:
      'Designed for tower climbers, hunter guilds, and system-guided progression. Keep character levels, classes, core attributes, active skills, and floor clears tightly synchronized.',
    coverImage: '/src/assets/images/style_system_leveling_1795608354171.jpg',
    imageClassName: 'object-cover object-center',
    palette: {
      swatchHex: '#1D4ED8',
      darkSwatchHex: '#60A5FA',
      softBgClass: 'bg-blue-50/70 dark:bg-blue-950/35',
      borderClass: 'border-blue-200/80 dark:border-blue-800/60',
      accentTextClass: 'text-blue-800 dark:text-blue-300',
      buttonBgClass: 'bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500 text-white',
      ringClass: 'focus-visible:ring-blue-600 dark:focus-visible:ring-blue-400',
    },
    terminology: {
      powerLabel: 'Level & Rank',
      factionLabel: 'Guild / Association',
      arcLabel: 'Floor / Raid Arc',
      chapterPlaceholder: 'Floor 24 · Ch. 61',
      loreCategories: ['System Rules', 'Classes & Titles', 'Dungeons & Floors', 'Guilds & Associations', 'Items & Relics'],
    },
    defaultFields: [
      { key: 'level', label: 'Current Level', placeholder: 'e.g. Lv. 64', isNumeric: true },
      { key: 'rank', label: 'Hunter / Tier Rank', placeholder: 'e.g. S-Rank (Irregular)' },
      { key: 'classJob', label: 'Class / Job', placeholder: 'e.g. Abyssal Tactician' },
      { key: 'guild', label: 'Guild / Affiliation', placeholder: 'e.g. Vanguard Strike Division' },
      { key: 'stats', label: 'Core Stat Spread', placeholder: 'e.g. STR 142 · AGI 188 · INT 210 · VIT 130', isNumeric: true, fullWidth: true },
      { key: 'skills', label: 'Key Skills & Passives', placeholder: 'e.g. Phantom Step [Ex], Mana Overclock [A]', fullWidth: true },
    ],
    suggestedStatuses: [
      { label: 'Active', tone: 'active' },
      { label: 'Inside Dungeon Gate', tone: 'caution' },
      { label: 'Cooldown / Recovering', tone: 'caution' },
      { label: 'System Penalty Active', tone: 'critical' },
      { label: 'Awakening Evolution', tone: 'active' },
      { label: 'Missing in Raid', tone: 'critical' },
      { label: 'Deceased', tone: 'neutral' },
    ],
    starterArcs: ['Floor 01–10: Awakening', 'Floor 11–25: Guild Friction', 'Floor 26+: Red Gate Crisis'],
  },

  isekai: {
    id: 'isekai',
    name: 'Isekai & Portal Fantasy',
    shortName: 'Isekai',
    tagline: 'Otherworld arrivals, unique traits, kingdoms, and party bonds',
    description:
      'Crafted for reincarnated heroes, summoned travelers, and slow-burn worldbuilders. Track origin worlds, unique blessings, mana affinities, party members, and shifting kingdom politics.',
    coverImage: '/src/assets/images/style_isekai_1795608356989.jpg',
    imageClassName: 'object-cover object-center',
    palette: {
      swatchHex: '#B45309',
      darkSwatchHex: '#FBBF24',
      softBgClass: 'bg-amber-50/75 dark:bg-amber-950/35',
      borderClass: 'border-amber-200/80 dark:border-amber-800/60',
      accentTextClass: 'text-amber-900 dark:text-amber-300',
      buttonBgClass: 'bg-amber-700 hover:bg-amber-800 dark:bg-amber-600 dark:hover:bg-amber-500 text-white',
      ringClass: 'focus-visible:ring-amber-600 dark:focus-visible:ring-amber-400',
    },
    terminology: {
      powerLabel: 'Unique Trait / Blessing',
      factionLabel: 'Kingdom / Party',
      arcLabel: 'Journey Arc',
      chapterPlaceholder: 'Vol. 2 · Ch. 19',
      loreCategories: ['Magic & Blessings', 'Kingdoms & Races', 'Regions & Portals', 'Guilds & Economy', 'Myth & Summoning'],
    },
    defaultFields: [
      { key: 'origin', label: 'Origin World / Race', placeholder: 'e.g. Earth (Tokyo) · Reincarnated Human' },
      { key: 'blessing', label: 'Unique Trait / Cheat', placeholder: 'e.g. Archivist Appraisal & Spatial Vault' },
      { key: 'affinity', label: 'Magic Affinity', placeholder: 'e.g. Wind, Runecraft, Non-Elemental' },
      { key: 'kingdom', label: 'Kingdom / Party', placeholder: 'e.g. Vaelora Frontier Party' },
      { key: 'guildRank', label: 'Adventurer / Noble Rank', placeholder: 'e.g. Gold-Plate Guild Cartographer' },
      { key: 'companion', label: 'Familiar / Companion', placeholder: 'e.g. Solis (Clockwork Owl)' },
    ],
    suggestedStatuses: [
      { label: 'Traveling', tone: 'active' },
      { label: 'In Royal Capital', tone: 'active' },
      { label: 'Under Cover', tone: 'caution' },
      { label: 'Mana Exhausted', tone: 'caution' },
      { label: 'Exiled / Wanted', tone: 'critical' },
      { label: 'Returned Home', tone: 'neutral' },
      { label: 'Lost Between Worlds', tone: 'critical' },
    ],
    starterArcs: ['Arc 1: First Arrival', 'Arc 2: Frontier Guild', 'Arc 3: Capital Intrigue'],
  },

  romance: {
    id: 'romance',
    name: 'Romance & Slow Burn',
    shortName: 'Romance',
    tagline: 'Yearning, emotional tension, secret letters, and unforgettable chemistry',
    description:
      'Crafted for slow-burn love stories, historical courtships, and contemporary romance. Track emotional walls, love languages, keepsakes, romantic milestones, and shifting heartstrings.',
    coverImage: '/src/assets/images/style_romance_1795610561802.jpg',
    imageClassName: 'object-cover object-center',
    palette: {
      swatchHex: '#DB2777',
      darkSwatchHex: '#F472B6',
      softBgClass: 'bg-pink-50/75 dark:bg-pink-950/35',
      borderClass: 'border-pink-200/80 dark:border-pink-800/60',
      accentTextClass: 'text-pink-800 dark:text-pink-300',
      buttonBgClass: 'bg-pink-700 hover:bg-pink-800 dark:bg-pink-600 dark:hover:bg-pink-500 text-white',
      ringClass: 'focus-visible:ring-pink-600 dark:focus-visible:ring-pink-400',
    },
    terminology: {
      powerLabel: 'Trope & Heartbeat',
      factionLabel: 'Social Circle / Family',
      arcLabel: 'Season / Arc',
      chapterPlaceholder: 'Ch. 16 · First Waltz',
      loreCategories: ['Romantic Tropes & Dynamics', 'Iconic Settings', 'Letters & Keepsakes', 'Social Circles & Rivals', 'Emotional Turning Points'],
    },
    defaultFields: [
      { key: 'trope', label: 'Archetype / Trope', placeholder: 'e.g. Grumpy Florist · Forced Proximity' },
      { key: 'pairing', label: 'Primary Pairing / Interest', placeholder: 'e.g. Julian Vance (Rival Architect)' },
      { key: 'wound', label: 'Emotional Guard / Wound', placeholder: 'e.g. Afraid of being left behind again' },
      { key: 'loveLanguage', label: 'Love Language / Tell', placeholder: 'e.g. Acts of service, remembers tea orders' },
      { key: 'chemistry', label: 'Chemistry / Tension Stage', placeholder: 'e.g. Mutual Denial · Softening' },
      { key: 'keepsake', label: 'Signature Keepsake', placeholder: 'e.g. Pressed wisteria letter from Paris' },
    ],
    suggestedStatuses: [
      { label: 'Slow Burn · Guarded', tone: 'neutral' },
      { label: 'Sparks Flying', tone: 'active' },
      { label: 'Conflicted / Torn', tone: 'caution' },
      { label: 'Misunderstanding', tone: 'caution' },
      { label: 'Heartbroken', tone: 'critical' },
      { label: 'Together · In Love', tone: 'active' },
      { label: 'Long-Distance', tone: 'neutral' },
    ],
    starterArcs: ['Act 1: Meet-Cute & Friction', 'Act 2: Softening & Confession', 'Act 3: Rift & Grand Gesture'],
  },

  drama: {
    id: 'drama',
    name: 'High Drama & Intrigue',
    shortName: 'Drama',
    tagline: 'Dynastic secrets, society scandals, fierce ambition, and velvet betrayals',
    description:
      'Tailored for high-stakes family sagas, palace intrigue, and prestige ensemble dramas. Map public facades against private ambitions, whispered scandals, loyalties, and power plays.',
    coverImage: '/src/assets/images/style_drama_1795610563381.jpg',
    imageClassName: 'object-cover object-center',
    palette: {
      swatchHex: '#7E22CE',
      darkSwatchHex: '#C084FC',
      softBgClass: 'bg-purple-50/75 dark:bg-purple-950/35',
      borderClass: 'border-purple-200/80 dark:border-purple-800/60',
      accentTextClass: 'text-purple-900 dark:text-purple-300',
      buttonBgClass: 'bg-purple-800 hover:bg-purple-900 dark:bg-purple-600 dark:hover:bg-purple-500 text-white',
      ringClass: 'focus-visible:ring-purple-600 dark:focus-visible:ring-purple-400',
    },
    terminology: {
      powerLabel: 'Standing & Facade',
      factionLabel: 'Dynasty / Circle',
      arcLabel: 'Act / Season',
      chapterPlaceholder: 'Act II · Gala Night',
      loreCategories: ['Dynasties & Estates', 'Scandals & Rumors', 'Grand Venues & Galas', 'Inheritance & Leverage', 'Unspoken Society Rules'],
    },
    defaultFields: [
      { key: 'standing', label: 'Social Standing / Role', placeholder: 'e.g. Heiress Apparent · Opera Patron' },
      { key: 'circle', label: 'Dynasty / Circle', placeholder: 'e.g. House Valmont Board' },
      { key: 'facade', label: 'Public Facade', placeholder: 'e.g. Poised philanthropist & dutiful daughter' },
      { key: 'ambition', label: 'Private Ambition', placeholder: 'e.g. Seize voting control before the Gala' },
      { key: 'secret', label: 'Explosive Secret', placeholder: 'e.g. Forged the codicil to the estate will' },
      { key: 'leverage', label: 'Weakness / Vulnerability', placeholder: 'e.g. Protects her younger brother at any cost' },
    ],
    suggestedStatuses: [
      { label: 'In High Favor', tone: 'active' },
      { label: 'Scheming Quietly', tone: 'active' },
      { label: 'Under Scrutiny', tone: 'caution' },
      { label: 'Scandal Brewing', tone: 'caution' },
      { label: 'Betrayed / Cornered', tone: 'critical' },
      { label: 'Estranged', tone: 'neutral' },
      { label: 'Vindicated', tone: 'active' },
    ],
    starterArcs: ['Act I: The Gilded Mask', 'Act II: Whispers at the Gala', 'Act III: The Reckoning'],
  },

  dark_fantasy: {
    id: 'dark_fantasy',
    name: 'Dark Fantasy & Grimdark',
    shortName: 'Dark Fantasy',
    tagline: 'Broken oaths, cursed relics, moral attrition, and warring houses',
    description:
      'Tailored for gritty low-magic tragedies and gothic chronicles. Monitor allegiances, curses, physical or psychological burdens, oaths, and fragile political alliances.',
    coverImage: '/src/assets/images/style_dark_fantasy_1795608357252.jpg',
    imageClassName: 'object-cover object-center scale-[1.22]',
    palette: {
      swatchHex: '#9F1239',
      darkSwatchHex: '#FB7185',
      softBgClass: 'bg-rose-50/70 dark:bg-rose-950/35',
      borderClass: 'border-rose-200/80 dark:border-rose-900/60',
      accentTextClass: 'text-rose-900 dark:text-rose-300',
      buttonBgClass: 'bg-rose-800 hover:bg-rose-900 dark:bg-rose-600 dark:hover:bg-rose-500 text-white',
      ringClass: 'focus-visible:ring-rose-600 dark:focus-visible:ring-rose-400',
    },
    terminology: {
      powerLabel: 'Archetype & Burden',
      factionLabel: 'House / Order',
      arcLabel: 'Chronicle Act',
      chapterPlaceholder: 'Act II · Ch. 14',
      loreCategories: ['Curses & Blood Magic', 'Noble Houses & Orders', 'Ruined Realms', 'Relics & Oaths', 'Forbidden History'],
    },
    defaultFields: [
      { key: 'archetype', label: 'Archetype / Vocation', placeholder: 'e.g. Disgraced Inquisitor' },
      { key: 'allegiance', label: 'House / Order', placeholder: 'e.g. Order of the Ash Bell' },
      { key: 'burden', label: 'Curse / Burden', placeholder: 'e.g. Hollow Brand (drains memory)' },
      { key: 'oath', label: 'Sworn Oath / Vow', placeholder: 'e.g. Never draw steel before dusk' },
      { key: 'relic', label: 'Weapon / Relic', placeholder: 'e.g. Iron Censer of Saint Vael' },
      { key: 'threat', label: 'Bounty / Standing', placeholder: 'e.g. Marked Heretic in 3 Provinces' },
    ],
    suggestedStatuses: [
      { label: 'Alive · Intact', tone: 'active' },
      { label: 'Wounded', tone: 'caution' },
      { label: 'Afflicted / Cursed', tone: 'caution' },
      { label: 'Imprisoned', tone: 'critical' },
      { label: 'Presumed Dead', tone: 'neutral' },
      { label: 'Deceased', tone: 'neutral' },
    ],
    starterArcs: ['Act I: The Ashen Winter', 'Act II: Siege of Blackbridge', 'Act III: Reckoning'],
  },

  scifi_opera: {
    id: 'scifi_opera',
    name: 'Sci-Fi & Space Opera',
    shortName: 'Sci-Fi Opera',
    tagline: 'Star fleets, neural augments, orbital habitats, and faction treaties',
    description:
      'Engineered for interstellar sagas and cyberpunk ensembles. Coordinate species or augmentations, vessel assignments, security clearances, and multi-system chronologies.',
    coverImage: '/src/assets/images/style_scifi_opera_1795608358028.jpg',
    imageClassName: 'object-cover object-center scale-[1.95]',
    palette: {
      swatchHex: '#0E7490',
      darkSwatchHex: '#22D3EE',
      softBgClass: 'bg-cyan-50/70 dark:bg-cyan-950/35',
      borderClass: 'border-cyan-200/80 dark:border-cyan-800/60',
      accentTextClass: 'text-cyan-900 dark:text-cyan-300',
      buttonBgClass: 'bg-cyan-800 hover:bg-cyan-900 dark:bg-cyan-600 dark:hover:bg-cyan-500 text-white',
      ringClass: 'focus-visible:ring-cyan-600 dark:focus-visible:ring-cyan-400',
    },
    terminology: {
      powerLabel: 'Role & Augments',
      factionLabel: 'Fleet / Directorate',
      arcLabel: 'Cycle / Arc',
      chapterPlaceholder: 'Cycle 2194 · Log 12',
      loreCategories: ['Technology & Augments', 'Factions & Fleets', 'Planets & Stations', 'Vessels & AI', 'Treaties & Conflicts'],
    },
    defaultFields: [
      { key: 'species', label: 'Species / Augment', placeholder: 'e.g. Baseline Human · Cortex Link v4' },
      { key: 'faction', label: 'Fleet / Directorate', placeholder: 'e.g. Helios Orbital Authority' },
      { key: 'clearance', label: 'Rank / Clearance', placeholder: 'e.g. Lieutenant Commander · Tier 4' },
      { key: 'vessel', label: 'Assigned Vessel / Station', placeholder: 'e.g. Frigate Icarus-7' },
      { key: 'homeworld', label: 'Homeworld / Habitat', placeholder: 'e.g. Ring Colony Ceres-IV' },
      { key: 'loadout', label: 'Specialist Loadout', placeholder: 'e.g. Zero-G Recon Rig, Signal Jammer' },
    ],
    suggestedStatuses: [
      { label: 'On Duty', tone: 'active' },
      { label: 'In Transit / Cryo', tone: 'neutral' },
      { label: 'Comms Blackout', tone: 'caution' },
      { label: 'Rogue / AWOL', tone: 'critical' },
      { label: 'Critical Trauma', tone: 'critical' },
      { label: 'KIA', tone: 'neutral' },
    ],
    starterArcs: ['Cycle 1: Border Anomaly', 'Cycle 2: Orbital Mutiny', 'Cycle 3: Deep Void'],
  },

  urban_thriller: {
    id: 'urban_thriller',
    name: 'Urban Mystery & Thriller',
    shortName: 'Urban Thriller',
    tagline: 'Double lives, hidden leverage, investigations, and tight clocks',
    description:
      'Structured for modern espionage, detective noir, and psychological thrillers. Map covers, secret leverage, alibis, clues across exact timestamps, and shifting trust networks.',
    coverImage: '/src/assets/images/style_urban_thriller_1795608359100.jpg',
    imageClassName: 'object-cover object-center',
    palette: {
      swatchHex: '#4338CA',
      darkSwatchHex: '#818CF8',
      softBgClass: 'bg-indigo-50/70 dark:bg-indigo-950/35',
      borderClass: 'border-indigo-200/80 dark:border-indigo-800/60',
      accentTextClass: 'text-indigo-900 dark:text-indigo-300',
      buttonBgClass: 'bg-indigo-700 hover:bg-indigo-800 dark:bg-indigo-600 dark:hover:bg-indigo-500 text-white',
      ringClass: 'focus-visible:ring-indigo-600 dark:focus-visible:ring-indigo-400',
    },
    terminology: {
      powerLabel: 'Occupation & Cover',
      factionLabel: 'Organization',
      arcLabel: 'Case / Act',
      chapterPlaceholder: 'Day 03 · 22:15',
      loreCategories: ['Evidence & Leads', 'Organizations & Syndicates', 'Key Locations', 'Motives & Secrets', 'Case Timeline Rules'],
    },
    defaultFields: [
      { key: 'occupation', label: 'Occupation / Cover', placeholder: 'e.g. Forensic Auditor' },
      { key: 'organization', label: 'Organization / Agency', placeholder: 'e.g. Metro Financial Crimes Unit' },
      { key: 'motivation', label: 'Primary Motive', placeholder: 'e.g. Uncover sister’s disappearance' },
      { key: 'leverage', label: 'Leverage / Vulnerability', placeholder: 'e.g. Holds encrypted ledger key' },
      { key: 'alibi', label: 'Known Alibi / Trail', placeholder: 'e.g. Harbor CCTV 21:40' },
      { key: 'assets', label: 'Key Contacts / Assets', placeholder: 'e.g. Dockside informant, burner phone' },
    ],
    suggestedStatuses: [
      { label: 'At Large · Active', tone: 'active' },
      { label: 'Under Surveillance', tone: 'caution' },
      { label: 'In Protective Custody', tone: 'neutral' },
      { label: 'Compromised', tone: 'critical' },
      { label: 'Missing', tone: 'critical' },
      { label: 'Deceased', tone: 'neutral' },
    ],
    starterArcs: ['Part 1: The Vanishing', 'Part 2: Follow the Ledger', 'Part 3: Midnight Extraction'],
  },
};

export const STYLE_TEMPLATE_LIST: StyleTemplate[] = Object.values(STYLE_TEMPLATES);

export interface CustomPalettePreset {
  id: string;
  label: string;
  palette: StyleTilePalette;
}

export const CUSTOM_PALETTE_PRESETS: CustomPalettePreset[] = [
  {
    id: 'emerald',
    label: 'Jade Emerald',
    palette: {
      swatchHex: '#047857',
      darkSwatchHex: '#34D399',
      softBgClass: 'bg-emerald-50/75 dark:bg-emerald-950/35',
      borderClass: 'border-emerald-200/80 dark:border-emerald-800/60',
      accentTextClass: 'text-emerald-800 dark:text-emerald-300',
      buttonBgClass: 'bg-emerald-700 hover:bg-emerald-800 dark:bg-emerald-600 dark:hover:bg-emerald-500 text-white',
      ringClass: 'focus-visible:ring-emerald-600 dark:focus-visible:ring-emerald-400',
    },
  },
  {
    id: 'violet',
    label: 'Arcane Violet',
    palette: {
      swatchHex: '#6D28D9',
      darkSwatchHex: '#A78BFA',
      softBgClass: 'bg-violet-50/75 dark:bg-violet-950/35',
      borderClass: 'border-violet-200/80 dark:border-violet-800/60',
      accentTextClass: 'text-violet-800 dark:text-violet-300',
      buttonBgClass: 'bg-violet-700 hover:bg-violet-800 dark:bg-violet-600 dark:hover:bg-violet-500 text-white',
      ringClass: 'focus-visible:ring-violet-600 dark:focus-visible:ring-violet-400',
    },
  },
  {
    id: 'rose',
    label: 'Crimson Rose',
    palette: {
      swatchHex: '#BE123C',
      darkSwatchHex: '#FB7185',
      softBgClass: 'bg-rose-50/75 dark:bg-rose-950/35',
      borderClass: 'border-rose-200/80 dark:border-rose-800/60',
      accentTextClass: 'text-rose-800 dark:text-rose-300',
      buttonBgClass: 'bg-rose-700 hover:bg-rose-800 dark:bg-rose-600 dark:hover:bg-rose-500 text-white',
      ringClass: 'focus-visible:ring-rose-600 dark:focus-visible:ring-rose-400',
    },
  },
  {
    id: 'amber',
    label: 'Gilded Amber',
    palette: {
      swatchHex: '#B45309',
      darkSwatchHex: '#FBBF24',
      softBgClass: 'bg-amber-50/75 dark:bg-amber-950/35',
      borderClass: 'border-amber-200/80 dark:border-amber-800/60',
      accentTextClass: 'text-amber-900 dark:text-amber-300',
      buttonBgClass: 'bg-amber-700 hover:bg-amber-800 dark:bg-amber-600 dark:hover:bg-amber-500 text-white',
      ringClass: 'focus-visible:ring-amber-600 dark:focus-visible:ring-amber-400',
    },
  },
  {
    id: 'sky',
    label: 'Celestial Sky',
    palette: {
      swatchHex: '#0369A1',
      darkSwatchHex: '#38BDF8',
      softBgClass: 'bg-sky-50/75 dark:bg-sky-950/35',
      borderClass: 'border-sky-200/80 dark:border-sky-800/60',
      accentTextClass: 'text-sky-800 dark:text-sky-300',
      buttonBgClass: 'bg-sky-700 hover:bg-sky-800 dark:bg-sky-600 dark:hover:bg-sky-500 text-white',
      ringClass: 'focus-visible:ring-sky-600 dark:focus-visible:ring-sky-400',
    },
  },
  {
    id: 'fuchsia',
    label: 'Velvet Orchid',
    palette: {
      swatchHex: '#A21CAF',
      darkSwatchHex: '#E879F9',
      softBgClass: 'bg-fuchsia-50/75 dark:bg-fuchsia-950/35',
      borderClass: 'border-fuchsia-200/80 dark:border-fuchsia-800/60',
      accentTextClass: 'text-fuchsia-800 dark:text-fuchsia-300',
      buttonBgClass: 'bg-fuchsia-700 hover:bg-fuchsia-800 dark:bg-fuchsia-600 dark:hover:bg-fuchsia-500 text-white',
      ringClass: 'focus-visible:ring-fuchsia-600 dark:focus-visible:ring-fuchsia-400',
    },
  },
  {
    id: 'slate',
    label: 'Obsidian Slate',
    palette: {
      swatchHex: '#334155',
      darkSwatchHex: '#94A3B8',
      softBgClass: 'bg-slate-100/80 dark:bg-slate-900/50',
      borderClass: 'border-slate-300/80 dark:border-slate-700/70',
      accentTextClass: 'text-slate-800 dark:text-slate-200',
      buttonBgClass: 'bg-slate-800 hover:bg-slate-900 dark:bg-slate-600 dark:hover:bg-slate-500 text-white',
      ringClass: 'focus-visible:ring-slate-600 dark:focus-visible:ring-slate-400',
    },
  },
];

const CUSTOM_STYLES_KEY = 'storyloom_custom_styles_v1';

let customTemplatesCache: StyleTemplate[] = [];

export function loadCustomStyleTemplates(): StyleTemplate[] {
  try {
    const raw = localStorage.getItem(CUSTOM_STYLES_KEY);
    if (!raw) {
      customTemplatesCache = [];
      return [];
    }
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      customTemplatesCache = parsed.filter(
        (t) => t && typeof t === 'object' && typeof t.id === 'string' && typeof t.name === 'string'
      );
      return customTemplatesCache;
    }
  } catch {
    // ignore storage errors
  }
  customTemplatesCache = [];
  return [];
}

export function saveCustomStyleTemplates(templates: StyleTemplate[]): void {
  customTemplatesCache = templates;
  try {
    localStorage.setItem(CUSTOM_STYLES_KEY, JSON.stringify(templates));
  } catch {
    // ignore quota errors
  }
}

// Initialize cache immediately on module load
if (typeof window !== 'undefined') {
  loadCustomStyleTemplates();
}

export function getAllStyleTemplates(customTemplates?: StyleTemplate[]): StyleTemplate[] {
  const list = customTemplates ?? customTemplatesCache;
  return [...STYLE_TEMPLATE_LIST, ...list];
}

export function getStyleTemplate(
  styleId: GenreStyleId,
  customTemplates?: StyleTemplate[]
): StyleTemplate {
  if (styleId in STYLE_TEMPLATES) {
    return STYLE_TEMPLATES[styleId as BuiltInGenreStyleId];
  }
  const list = customTemplates ?? customTemplatesCache;
  const customMatch = list.find((t) => t.id === styleId);
  if (customMatch) return customMatch;
  return STYLE_TEMPLATES.cultivation;
}
