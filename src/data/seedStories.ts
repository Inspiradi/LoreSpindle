import type { Story } from '../types/story';

export const SEED_STORIES: Story[] = [
  {
    id: 'story-cultivation-jade',
    title: 'Jade Meridian Chronicles',
    subtitle: 'A disgraced outer disciple reforges a fractured spirit root against an ancient sect conspiracy',
    styleId: 'cultivation',
    synopsis:
      'Born with a shattered Nine-Veins spirit root, Lin Chen survives on the fringes of the Azure Cloud Sect by cataloguing discarded formations. When the Sunken Jade Ruins reopen after three centuries, he discovers his broken meridians were not a defect—they are a seal left behind by the sect’s exiled founder.',
    writingStyleNotes:
      'Measured xianxia pacing with tactile sword-fight choreography. Keep realm gaps meaningful: a Golden Core elder should feel insurmountable to a Foundation cultivator unless terrain, formations, or hidden costs intervene.',
    currentChapter: 'Ch. 48',
    status: 'Drafting',
    arcs: ['Arc 1: Outer Sect Trials', 'Arc 2: Sunken Jade Ruins', 'Arc 3: Northern Sword Pavilion'],
    createdAt: '2026-10-12T09:00:00.000Z',
    updatedAt: '2026-11-24T18:30:00.000Z',
    characters: [
      {
        id: 'char-linchen',
        name: 'Lin Chen',
        alias: 'The Quiet Archivist',
        role: 'Protagonist',
        presentStatus: 'Meridians Injured',
        statusTone: 'caution',
        currentLocation: 'Third Tier · Sunken Jade Ruins',
        currentGoal: 'Stabilize his newly opened Fourth Vein before the Crimson Pavilion vanguard reaches the central stele.',
        statusUpdatedAt: 'Ch. 48',
        templateFields: {
          realm: 'Foundation Establishment · Peak',
          sect: 'Azure Cloud Sect (Outer Hall)',
          dao: 'Stillness Sword & Array Weaving',
          physique: 'Shattered Nine-Veins (4/9 Unsealed)',
          technique: 'Falling Lotus Counter-Step',
          artifact: 'Cracked Inkstone Seal',
        },
        customAttributes: [
          { id: 'attr-1', label: 'Mental Fortitude', value: 'Unshakeable (Resists Soul Pressure)' },
          { id: 'attr-2', label: 'Hidden Debt', value: 'Owes 3 Favors to Bai Xueying' },
        ],
        summary:
          'Patient, observant outer disciple who treats combat like reading a damaged array diagram—finding the hairline crack everyone else walks past.',
        appearance:
          'Lean build, slate-gray outer robes hemmed with faded cloud stitching, faint pale-jade hairline veins visible at his wrists whenever he channels Qi.',
        personality:
          'Guarded and dryly pragmatic. Slow to trust sect elders, fiercely loyal to the few who offered kindness when he had no cultivation value.',
        backstory:
          'Orphaned during the River Mist border skirmish at age nine. Taken into the Azure Cloud Sect solely because his dying father returned a lost jade tally to Elder Shen.',
        secrets:
          'His Cracked Inkstone Seal resonates with the sealed coffin beneath the First Peak—meaning Elder Shen hid his true lineage.',
        inventory: 'Cracked Inkstone Seal, 14 low-grade Spirit Stones, Bamboo Array Brush, Half-burned Founder’s Ledger.',
        notes: 'Must break into Golden Core during the climax of Arc 2, NOT earlier.',
      },
      {
        id: 'char-baixueying',
        name: 'Bai Xueying',
        alias: 'Frost-Edge Senior Sister',
        role: 'Deuteragonist',
        presentStatus: 'Active',
        statusTone: 'active',
        currentLocation: 'Outer Perimeter · Sunken Jade Ruins',
        currentGoal: 'Intercept the Crimson Pavilion scouts while concealing her own clan’s involvement in the ruin key.',
        statusUpdatedAt: 'Ch. 47',
        templateFields: {
          realm: 'Golden Core · Stage II',
          sect: 'Azure Cloud Sect (Inner Sword Peak)',
          dao: 'Winter Gale Sword Intent',
          physique: 'Clear Frost Spirit Root',
          technique: 'Nine-Petal Snowfall Slash',
          artifact: 'White Heron Spirit Sword',
        },
        customAttributes: [
          { id: 'attr-bx-1', label: 'Sword Intent Mastery', value: 'Second Threshold (Manifest Frost)' },
        ],
        summary:
          'Disciplined inner-sect sword prodigy balancing duty to her declining noble clan with growing suspicion toward the Grand Elders.',
        appearance:
          'Tall, silver-pinned dark hair, white silk riding coat with indigo cuffs, carries her sword wrapped in plain linen until drawn.',
        personality:
          'Formal on the surface, sharply perceptive underneath. Values competence and honesty over sect rank.',
        backstory:
          'Sent to Azure Cloud Sect as a political guarantee for the Bai Clan’s northern mines. Earned Inner Sword Peak rank purely through relentless training.',
        secrets:
          'She secretly possesses the twin half of the Jade Ruin Key and suspects her uncle sold the opening coordinates to Sovereign Mo.',
        inventory: 'White Heron Spirit Sword, Frost-Lotus Pill Vial (2 left), Bai Clan Jade Signet.',
        notes: 'Keep her rivalry-turned-trust with Lin Chen grounded in mutual competence.',
      },
      {
        id: 'char-eldershen',
        name: 'Elder Shen Wuji',
        alias: 'Keeper of the Ink Pavilion',
        role: 'Mentor',
        presentStatus: 'Secluded Cultivation',
        statusTone: 'neutral',
        currentLocation: 'Sealed Cave · Back Mountain',
        currentGoal: 'Suppress an old tribulation wound long enough to prevent the Sect Master from executing the Purge Decree.',
        statusUpdatedAt: 'Ch. 44',
        templateFields: {
          realm: 'Nascent Soul · Late (Wounded)',
          sect: 'Azure Cloud Sect (Archive Hall)',
          dao: 'Memory & Formation Calligraphy',
          physique: 'Mortal Ascendant',
          technique: 'Ten-Thousand Brush Binding Array',
          artifact: 'Iron Bamboo Staff',
        },
        customAttributes: [
          { id: 'attr-es-1', label: 'Remaining Lifespan', value: 'Est. 11 Years (Declining)' },
        ],
        summary:
          'Eccentric archive keeper who pretends to be a senile book-hoarder while quietly steering Lin Chen toward the founder’s buried truths.',
        appearance:
          'Ink-stained sleeves, unkempt white beard, wears wooden clogs even in winter snow.',
        personality:
          'Warmly ironic, speaks in book metaphors, ruthless only when sect politics threaten his students.',
        backstory:
          'Once the direct junior brother of the exiled Founder. Accepted demotion to Archive Keeper to protect the Founder’s remaining lineage.',
        secrets:
          'He personally fractured Lin Chen’s Nine-Veins when Lin Chen was ten so the Sect Master’s soul-mirror would overlook him.',
        inventory: 'Iron Bamboo Staff, Forbidden Archive Master Key.',
        notes: 'Do not reveal the intentional meridian sealing until Arc 3.',
      },
      {
        id: 'char-sovereignmo',
        name: 'Sovereign Mo Yan',
        alias: 'Crimson Furnace',
        role: 'Antagonist',
        presentStatus: 'Hunted by Sect',
        statusTone: 'critical',
        currentLocation: 'Descending into Sunken Jade Ruins',
        currentGoal: 'Claim the Founder’s Marrow Cauldron to force his way into the Soul Transformation realm.',
        statusUpdatedAt: 'Ch. 48',
        templateFields: {
          realm: 'Nascent Soul · Peak',
          sect: 'Crimson Pavilion (Breakaway)',
          dao: 'Cinder & Blood Alchemy',
          physique: 'Scorched Meridian Vessel',
          technique: 'Ash-Palm Annihilation',
          artifact: 'Seven-Bell Cinder Censer',
        },
        customAttributes: [
          { id: 'attr-mo-1', label: 'Threat Level', value: 'Sect-Ending if Unchecked' },
        ],
        summary:
          'Brilliant former alchemist who burned through his own lifespan experimenting with forbidden realm-bridging pills.',
        appearance:
          'Gaunt aristocratic frame, crimson-lacquered armor plates beneath charcoal robes, eyes faintly rimmed with soot-gold.',
        personality:
          'Polite, scholarly, utterly unsentimental. Views younger cultivators as unfinished ingredients.',
        backstory:
          'Expelled from the Pill Valley thirty years ago after sacrificing an entire valley’s spiritual ley-line to refine a single furnace.',
        secrets:
          'He is dying of meridian burnout within two years unless he steals the Founder’s Marrow Cauldron.',
        inventory: 'Seven-Bell Cinder Censer, 3 Blood-Talisman Escape Scrolls.',
        notes: 'Give him genuine philosophical disagreements with Elder Shen rather than pure cruelty.',
      },
    ],
    timeline: [
      {
        id: 'ev-jade-1',
        order: 1,
        arc: 'Arc 1: Outer Sect Trials',
        timeStamp: 'Ch. 01–04',
        title: 'The Shattered Tally & Archive Assignment',
        location: 'Azure Cloud Sect · Outer Gate',
        eventType: 'Backstory',
        summary:
          'Lin Chen fails the Inner Peak spirit root examination when his Nine-Veins read as fractured. Elder Shen intervenes and assigns him to sweep and catalog the third floor of the Ink Pavilion.',
        statusImpact: 'Lin Chen gains quiet access to forbidden formation drafts and meets Elder Shen.',
        characterIds: ['char-linchen', 'char-eldershen'],
        loreIds: ['lore-jade-1', 'lore-jade-2'],
      },
      {
        id: 'ev-jade-2',
        order: 2,
        arc: 'Arc 1: Outer Sect Trials',
        timeStamp: 'Ch. 15–19',
        title: 'Duel on the Rain-Slicked Crane Terrace',
        location: 'Crane Terrace · Inner Peak Border',
        eventType: 'Battle',
        summary:
          'Forced into a disciplinary spar against an inner-hall enforcer, Lin Chen wins by triggering a dormant rain-drainage array carved into the flagstones. Bai Xueying witnesses the match and recognizes the Founder’s brushwork.',
        statusImpact: 'Lin Chen breaks through to Foundation Establishment; Bai Xueying begins quietly investigating him.',
        characterIds: ['char-linchen', 'char-baixueying'],
        loreIds: ['lore-jade-2'],
      },
      {
        id: 'ev-jade-3',
        order: 3,
        arc: 'Arc 2: Sunken Jade Ruins',
        timeStamp: 'Ch. 32–36',
        title: 'Opening of the Mist-Locked Valley',
        location: 'Sunken Jade Ruins · Outer Gate',
        eventType: 'World Event',
        summary:
          'The 300-year spirit tide recedes three months ahead of schedule, tearing open the barrier around the Sunken Jade Ruins. Both Azure Cloud Sect and Crimson Pavilion dispatch expedition teams.',
        statusImpact: 'Elder Shen enters seclusion to mask Lin Chen’s aura; Bai Xueying leads the Azure Cloud vanguard.',
        characterIds: ['char-linchen', 'char-baixueying', 'char-eldershen', 'char-sovereignmo'],
        loreIds: ['lore-jade-3'],
      },
      {
        id: 'ev-jade-4',
        order: 4,
        arc: 'Arc 2: Sunken Jade Ruins',
        timeStamp: 'Ch. 45–48',
        title: 'Ambush at the Third-Tier Stele',
        location: 'Third Tier · Sunken Jade Ruins',
        eventType: 'Turning Point',
        summary:
          'Sovereign Mo springs a cinder formation inside the lantern corridor, separating Lin Chen from Bai Xueying. To survive the pressure wave, Lin Chen forcibly unseals his Fourth Spirit Vein, injuring his meridians but awakening the Cracked Inkstone Seal.',
        statusImpact: 'Lin Chen’s status shifts to Meridians Injured (4/9 Veins unsealed); Sovereign Mo descends toward the inner vault.',
        characterIds: ['char-linchen', 'char-baixueying', 'char-sovereignmo'],
        loreIds: ['lore-jade-1', 'lore-jade-3'],
      },
    ],
    relationships: [
      {
        id: 'rel-jade-1',
        sourceId: 'char-linchen',
        targetId: 'char-baixueying',
        type: 'Ally',
        directional: false,
        standing: 'Trusted',
        description:
          'Started as wary rivals after the Crane Terrace spar. Now rely on each other’s complementary skills—his arrays and her frost sword—to survive the ruins.',
        sinceChapter: 'Ch. 19',
      },
      {
        id: 'rel-jade-2',
        sourceId: 'char-eldershen',
        targetId: 'char-linchen',
        type: 'Master & Disciple',
        directional: true,
        standing: 'Hidden',
        description:
          'Publicly just an archive overseer and sweeper. Privately, Shen is protecting Lin Chen from the Sect Master while concealing that he sealed Lin Chen’s veins.',
        sinceChapter: 'Ch. 02',
      },
      {
        id: 'rel-jade-3',
        sourceId: 'char-sovereignmo',
        targetId: 'char-linchen',
        type: 'Nemesis',
        directional: false,
        standing: 'Hostile',
        description:
          'Mo recognizes the Founder’s array signature on Lin Chen’s Cracked Inkstone Seal and wants both the seal and Lin Chen’s refined spirit blood.',
        sinceChapter: 'Ch. 46',
      },
      {
        id: 'rel-jade-4',
        sourceId: 'char-eldershen',
        targetId: 'char-sovereignmo',
        type: 'Rival',
        directional: false,
        standing: 'Broken',
        description:
          'Former acquaintances during the Pill Valley accord thirty years ago; Shen helped ratify Mo’s expulsion.',
        sinceChapter: 'Backstory',
      },
    ],
    lore: [
      {
        id: 'lore-jade-1',
        category: 'Cultivation Realms',
        title: 'The Six Mortal-to-Immortal Realms',
        subtitle: 'Qi Condensation → Foundation → Golden Core → Nascent Soul → Soul Transformation → Tribulation',
        summary: 'Standard Qi progression hierarchy governing lifespan, spiritual sense range, and sect authority.',
        details:
          'Each realm spans Early, Mid, Late, and Peak stages. Crossing from Foundation Establishment into Golden Core requires condensing pure Dao intent; failure shatters the dantian permanently unless stabilized by an elder or rare lotus pill.',
        relatedCharacterIds: ['char-linchen', 'char-baixueying', 'char-eldershen'],
      },
      {
        id: 'lore-jade-2',
        category: 'Sects & Clans',
        title: 'Azure Cloud Sect',
        subtitle: 'Orthodox Northern Sword & Array Sect',
        summary: 'Five mountain peaks anchored around the Ink Pavilion, slowly fracturing under political succession disputes.',
        details:
          'Founded 900 years ago by Patriarch Lin Moyu. Modern elders prioritize prestige and spirit-mine quotas over the Founder’s original formation philosophy, leaving outer disciples expendable.',
        relatedCharacterIds: ['char-linchen', 'char-baixueying', 'char-eldershen'],
      },
      {
        id: 'lore-jade-3',
        category: 'Secret Realms & Locations',
        title: 'Sunken Jade Ruins',
        subtitle: 'Tri-Centennial Pocket Realm',
        summary: 'A submerged palace complex split into five descending tiers of gravity arrays and preserved alchemy vaults.',
        details:
          'Normally restricts entry to cultivators below Nascent Soul, but Sovereign Mo exploited a ley-line fracture to force his entry at heavy spiritual cost.',
        relatedCharacterIds: ['char-linchen', 'char-sovereignmo'],
      },
    ],
    quickNotes: [
      {
        id: 'qn-jade-1',
        text: 'Dialogue idea for Elder Shen: "A cracked inkstone still holds ink—it only refuses to spill for fools."',
        createdAt: '2026-11-23T14:20:00.000Z',
      },
      {
        id: 'qn-jade-2',
        text: 'Remember to mention the smell of wet pine resin whenever the Fourth Spirit Vein activates.',
        createdAt: '2026-11-24T09:10:00.000Z',
      },
    ],
    mysteries: [
      {
        id: 'mys-jade-1',
        title: 'Who Fractured Lin Chen’s Nine-Veins Spirit Root?',
        visibility: 'hidden',
        surfaceClue: 'Readers and Lin Chen believe he was born with a defective spirit root after the border skirmish.',
        hiddenTruth: 'Elder Shen intentionally sealed his nine veins at age ten so the Sect Master’s soul-mirror would not detect Lin Chen as the exiled Founder’s bloodline.',
        revealTarget: 'Arc 3 Climax (Ch. 82)',
        relatedCharacterIds: ['char-linchen', 'char-eldershen'],
      },
      {
        id: 'mys-jade-2',
        title: 'Who Leaked the Sunken Jade Ruins Coordinates to Sovereign Mo?',
        visibility: 'foreshadowed',
        surfaceClue: 'Bai Xueying notices Crimson Pavilion scouts already knew the exact safe lantern corridor.',
        hiddenTruth: 'Bai Xueying’s own uncle traded the coordinates to pay off the Bai Clan’s northern spirit-mine tribute debt.',
        revealTarget: 'End of Arc 2 (Ch. 56)',
        relatedCharacterIds: ['char-baixueying', 'char-sovereignmo'],
      },
      {
        id: 'mys-jade-3',
        title: 'Origin of the Cracked Inkstone Seal',
        visibility: 'revealed',
        surfaceClue: 'Initially appeared to be a worthless outer-hall heirloom left by Lin Chen’s father.',
        hiddenTruth: 'Revealed in Ch. 46 to be the Founder’s personal formation key capable of overriding Third-Tier gravity arrays.',
        revealTarget: 'Revealed in Ch. 46',
        relatedCharacterIds: ['char-linchen'],
      },
    ],
    plotLines: [
      {
        id: 'pl-jade-1',
        title: 'Unsealing All Nine Spirit Veins',
        status: 'open',
        priority: 'Main Plot',
        openedIn: 'Ch. 01',
        resolvedIn: '',
        setupDetails: 'Lin Chen has unsealed 4 of 9 veins so far; each vein unlocks deeper formation sense but risks alerting the Sect Master.',
        resolutionDetails: '',
        relatedCharacterIds: ['char-linchen', 'char-eldershen'],
      },
      {
        id: 'pl-jade-2',
        title: 'Escape the Sunken Jade Ruins Before Sovereign Mo Claims the Cauldron',
        status: 'open',
        priority: 'Main Plot',
        openedIn: 'Ch. 36',
        resolvedIn: '',
        setupDetails: 'Separated from Bai Xueying after the lantern corridor ambush while injured.',
        resolutionDetails: '',
        relatedCharacterIds: ['char-linchen', 'char-baixueying', 'char-sovereignmo'],
      },
      {
        id: 'pl-jade-3',
        title: 'Survive the Outer Sect Disciplinary Trial',
        status: 'solved',
        priority: 'Subplot',
        openedIn: 'Ch. 09',
        resolvedIn: 'Ch. 19',
        setupDetails: 'Inner hall enforcers attempted to expel Lin Chen from the Ink Pavilion.',
        resolutionDetails: 'Lin Chen won on Crane Terrace using the dormant drainage array, earning Bai Xueying’s respect and securing his archive post.',
        relatedCharacterIds: ['char-linchen', 'char-baixueying'],
      },
    ],
  },

  {
    id: 'story-system-zero',
    title: 'Protocol: Zero Floor',
    subtitle: 'A low-rank dungeon surveyor inherits an unpatched admin log inside a lethal 100-floor Spire',
    styleId: 'system_leveling',
    synopsis:
      'When the Spire materialized over Seoul and twelve other capitals, humanity survived by turning dungeon clearing into a ranked corporate ladder. Kang Jihun was an E-Rank cartographer mapping cleared hallways—until Floor 0 collapsed upward and granted him a broken System console that tracks monster cooldowns and hidden boss conditions.',
    writingStyleNotes:
      'Crisp tactical LitRPG prose. Keep stat numbers consistent across chapters and avoid inflated exponential scaling—smart skill synergy and cooldown management beat raw strength.',
    currentChapter: 'Floor 24 · Ch. 61',
    status: 'Drafting',
    arcs: ['Floor 01–10: Awakening', 'Floor 11–25: Red Gate Crisis'],
    createdAt: '2026-10-28T11:15:00.000Z',
    updatedAt: '2026-11-23T21:10:00.000Z',
    characters: [
      {
        id: 'char-jihun',
        name: 'Kang Jihun',
        alias: 'Zero-Index',
        role: 'Protagonist',
        presentStatus: 'Inside Dungeon Gate',
        statusTone: 'caution',
        currentLocation: 'Floor 24 · Basalt Clockwork Vault',
        currentGoal: 'Defuse the Red Gate lockdown before the 04:00:00 collapse timer wipes out the trapped Vanguard raid party.',
        statusUpdatedAt: 'Ch. 61',
        templateFields: {
          level: 'Lv. 64',
          rank: 'A-Rank (Unregistered Irregular)',
          classJob: 'Spire Architect-Tactician',
          guild: 'Independent (Contracted to Vanguard)',
          stats: 'STR 94 · AGI 156 · INT 218 · VIT 112 · PER 195',
          skills: 'System Audit [Ex], Blueprint Recall [A], Kinetic Tether [B], Cooldown Fracture [A]',
        },
        customAttributes: [
          { id: 'attr-jh-1', label: 'Unallocated Stat Points', value: '18 pts (Saving for Floor 25 Boss)' },
          { id: 'attr-jh-2', label: 'Mana Pool', value: '4,360 / 5,200 MP' },
        ],
        summary:
          'Methodical dungeon mapper who fights like a systems engineer—exploiting boss aggro tables, terrain choke points, and hidden skill delays.',
        appearance:
          'Dark utility jacket over lightweight mana-weave armor, slate fingerless gloves, faint cobalt reflection in his left iris when System Audit runs.',
        personality:
          'Calm under timers, allergic to guild publicity, fiercely protective of non-combat support hunters.',
        backstory:
          'Lost his younger brother’s medical sponsorship after an insurance guild falsified a Floor 06 collapse report. Entered the Spire to pay the debt and find the truth.',
        secrets:
          'His System Audit window can occasionally read messages left by the Spire’s original developer—and they warn that Floor 100 is not a victory prize.',
        inventory: 'Obsidian Grapple Anchor, 4 High-Purity Mana Ampoules, Cracked Floor-0 Keycard.',
        notes: 'Update his Level and Unallocated Stat Points after every raid chapter.',
      },
      {
        id: 'char-mira',
        name: 'Mira Vance',
        alias: 'Iron Bulwark',
        role: 'Deuteragonist',
        presentStatus: 'Active',
        statusTone: 'active',
        currentLocation: 'Floor 24 · Outer Staging Hall',
        currentGoal: 'Hold the northern corridor against the Sentinel Golems while Jihun disables the Red Gate core.',
        statusUpdatedAt: 'Ch. 61',
        templateFields: {
          level: 'Lv. 71',
          rank: 'S-Rank Vanguard',
          classJob: 'Aegis Breaker',
          guild: 'Vanguard Strike Division (Vice-Captain)',
          stats: 'STR 214 · AGI 132 · INT 88 · VIT 240 · PER 110',
          skills: 'Bastion Domain [S], Impact Redirect [A], Unyielding Vow [A]',
        },
        customAttributes: [
          { id: 'attr-mv-1', label: 'Armor Integrity', value: '74% (Right Pauldron Cracked)' },
        ],
        summary:
          'Frontline S-Rank tank who refuses to treat lower-rank porters as disposable casualties, making her unpopular with corporate guild directors.',
        appearance:
          'Short cropped charcoal hair, heavy matte-titanium kite shield slung across her back, burn scar along her left jaw.',
        personality:
          'Blunt, fiercely reliable, respects preparation over bravado.',
        backstory:
          'Rose from a C-Rank rescue diver to S-Rank after surviving the Busan Gate Break solo for eleven hours.',
        secrets:
          'Knows the Hunter Association board deliberately hid Jihun’s true rank reassessment to prevent a bidding war.',
        inventory: 'Aegis-09 Kite Shield, Flare Beacons, Guild Override Badge.',
        notes: 'Her defensive domain pairs directly with Jihun’s Cooldown Fracture.',
      },
      {
        id: 'char-directorhan',
        name: 'Director Han Seok',
        alias: 'The Broker',
        role: 'Antagonist',
        presentStatus: 'Active',
        statusTone: 'neutral',
        currentLocation: 'Spire Command Tower · Level 40',
        currentGoal: 'Monopolize Floor 25 boss crystals and silence any hunter who discovers the Floor 0 anomaly.',
        statusUpdatedAt: 'Ch. 58',
        templateFields: {
          level: 'Lv. 82',
          rank: 'S-Rank Executive',
          classJob: 'Sovereign Arbiter',
          guild: 'Helios Guild Consortium',
          stats: 'STR 160 · AGI 175 · INT 230 · VIT 150 · PER 205',
          skills: 'Contract Seal [S], Authority Suppression [S], Glass Lance [A]',
        },
        customAttributes: [
          { id: 'attr-dh-1', label: 'Public Approval', value: 'High (Media-Managed)' },
        ],
        summary:
          'Polished corporate hunter executive who views dungeon gates as privatized energy infrastructure rather than existential threats.',
        appearance:
          'Tailored charcoal three-piece suit woven with mana-resistant thread, silver watch displaying live gate mana spikes.',
        personality:
          'Soft-spoken, impeccably polite, treats human lives as line items on a quarterly forecast.',
        backstory:
          'One of the original First-Wave Awoken who drafted the Hunter Licensing Act.',
        secrets:
          'Personally authorized locking the Floor 06 exit three years ago to cover up an illegal mana-crystal siphon.',
        inventory: 'Gold-Tier Contract Ledger, Spatial Ring.',
        notes: 'Keep him legally untouchable during Arc 2 so Jihun has to outmaneuver him inside Spire rules.',
      },
    ],
    timeline: [
      {
        id: 'ev-sys-1',
        order: 1,
        arc: 'Floor 01–10: Awakening',
        timeStamp: 'Ch. 01–05',
        title: 'The Floor Zero Drift',
        location: 'Spire Sub-Basement · Floor 0',
        eventType: 'Revelation',
        summary:
          'During a routine mapping sweep on Floor 03, a spatial tear drops Kang Jihun into an undocumented sub-floor where he unlocks the broken System Audit skill.',
        statusImpact: 'Jihun evolves from E-Rank Surveyor (Lv. 11) to Irregular Tactician.',
        characterIds: ['char-jihun'],
        loreIds: ['lore-sys-1'],
      },
      {
        id: 'ev-sys-2',
        order: 2,
        arc: 'Floor 11–25: Red Gate Crisis',
        timeStamp: 'Ch. 38–42',
        title: 'First Joint Clear with Vanguard Division',
        location: 'Floor 18 · Mirror Cistern',
        eventType: 'Battle',
        summary:
          'Jihun predicts an unlisted phase-shift from the Mirror Hydra and saves Mira Vance’s rear guard from an ambush wipe.',
        statusImpact: 'Mira recruits Jihun on a direct private contract; Director Han flags Jihun’s dossier.',
        characterIds: ['char-jihun', 'char-mira', 'char-directorhan'],
        loreIds: ['lore-sys-2'],
      },
      {
        id: 'ev-sys-3',
        order: 3,
        arc: 'Floor 11–25: Red Gate Crisis',
        timeStamp: 'Ch. 59–61',
        title: 'Floor 24 Red Gate Lockdown',
        location: 'Floor 24 · Basalt Clockwork Vault',
        eventType: 'Turning Point',
        summary:
          'The portal seals behind the raid team as a tampered Beacon forces a Red Gate mutation. Jihun traces the tampering signature directly to Helios Consortium.',
        statusImpact: 'Jihun & Mira trapped inside Floor 24 with a 4-hour collapse countdown.',
        characterIds: ['char-jihun', 'char-mira', 'char-directorhan'],
        loreIds: ['lore-sys-1', 'lore-sys-2'],
      },
    ],
    relationships: [
      {
        id: 'rel-sys-1',
        sourceId: 'char-jihun',
        targetId: 'char-mira',
        type: 'Ally',
        directional: false,
        standing: 'Trusted',
        description: 'Tactical partnership forged on Floor 18. Mira trusts his calls unconditionally in combat.',
        sinceChapter: 'Ch. 41',
      },
      {
        id: 'rel-sys-2',
        sourceId: 'char-jihun',
        targetId: 'char-directorhan',
        type: 'Nemesis',
        directional: true,
        standing: 'Hidden',
        description: 'Jihun knows Helios caused the Floor 06 cover-up and the Floor 24 Red Gate sabotage; Han still underestimates Jihun as a mere irregular asset.',
        sinceChapter: 'Ch. 59',
      },
      {
        id: 'rel-sys-3',
        sourceId: 'char-mira',
        targetId: 'char-directorhan',
        type: 'Faction Tie',
        directional: false,
        standing: 'Complicated',
        description: 'Vanguard relies on Helios consortium funding, forcing Mira into tense boardroom standoffs with Han.',
        sinceChapter: 'Ch. 22',
      },
    ],
    lore: [
      {
        id: 'lore-sys-1',
        category: 'System Rules',
        title: 'System Audit & Hidden Cooldowns',
        subtitle: 'Non-Standard Diagnostic Skill',
        summary: 'Displays monster skill cooldowns, aggro thresholds, and environmental integrity percentages.',
        details:
          'Normal hunters only see Level, HP estimates, and Threat Rank. System Audit exposes the Spire’s underlying state machine, though overusing it causes severe sensory migraines.',
        relatedCharacterIds: ['char-jihun'],
      },
      {
        id: 'lore-sys-2',
        category: 'Dungeons & Floors',
        title: 'Red Gate Protocol',
        subtitle: 'Class-4 Containment Event',
        summary: 'Seals all exit portals until the floor boss is slain or the internal mana timer collapses.',
        details:
          'Occurs naturally in fewer than 0.4% of raids, but can be artificially triggered using illegal frequency beacons.',
        relatedCharacterIds: ['char-jihun', 'char-mira', 'char-directorhan'],
      },
    ],
    quickNotes: [
      {
        id: 'qn-sys-1',
        text: 'Skill combo idea: pair Kinetic Tether with Mira’s Impact Redirect to slingshot a boss into a mana pillar.',
        createdAt: '2026-11-23T19:00:00.000Z',
      },
    ],
    mysteries: [
      {
        id: 'mys-sys-1',
        title: 'What Actually Waits on Floor 100?',
        visibility: 'hidden',
        surfaceClue: 'Public Hunter lore promises a wish-granting relic for the first guild to clear Floor 100.',
        hiddenTruth: 'Developer logs inside System Audit hint that Floor 100 is a quarantine seal—clearing it opens the Spire from the other side.',
        revealTarget: 'Floor 50 Milestone',
        relatedCharacterIds: ['char-jihun'],
      },
    ],
    plotLines: [
      {
        id: 'pl-sys-1',
        title: 'Survive the Floor 24 Red Gate Countdown',
        status: 'open',
        priority: 'Main Plot',
        openedIn: 'Ch. 59',
        resolvedIn: '',
        setupDetails: 'Four hours left before the tampered beacon collapses the Basalt Vault.',
        resolutionDetails: '',
        relatedCharacterIds: ['char-jihun', 'char-mira'],
      },
      {
        id: 'pl-sys-2',
        title: 'Clear the Floor 18 Mirror Hydra Raid',
        status: 'solved',
        priority: 'Subplot',
        openedIn: 'Ch. 38',
        resolvedIn: 'Ch. 42',
        setupDetails: 'Vanguard Division walked into an undocumented phase-shift trap.',
        resolutionDetails: 'Jihun called out the cooldown window and earned Mira’s private contract.',
        relatedCharacterIds: ['char-jihun', 'char-mira'],
      },
    ],
  },

  {
    id: 'story-isekai-portal',
    title: 'Atlas of the Seventh Portal',
    subtitle: 'A museum conservator transported to a sky-bridged empire maps forgotten portals to find a way home',
    styleId: 'isekai',
    synopsis:
      'Ren Takahashi expected a quiet restoration job in Kyoto—not stepping through a misfiled stone arch into Vaelora, an empire held together by failing clockwork aqueducts and six royal summoning gates. Armed only with a non-combat Appraisal trait that reads the history of any object he touches, Ren becomes the reluctant cartographer of a brewing continental succession crisis.',
    writingStyleNotes:
      'Warm, wonder-filled adventure tone balanced by grounded logistics—food, maps, trade routes, and diplomacy matter as much as magic.',
    currentChapter: 'Vol. 2 · Ch. 19',
    status: 'Outlining',
    arcs: ['Arc 1: Arrival in Vaelora', 'Arc 2: The Clockwork Concord'],
    createdAt: '2026-11-05T14:20:00.000Z',
    updatedAt: '2026-11-22T16:40:00.000Z',
    characters: [
      {
        id: 'char-ren',
        name: 'Ren Takahashi',
        alias: 'The Restorer',
        role: 'Protagonist',
        presentStatus: 'Traveling',
        statusTone: 'active',
        currentLocation: 'Highbridge Caravan Road · East Valley',
        currentGoal: 'Locate the Fourth Survey Obelisk before the winter monsoon floods the lower pass.',
        statusUpdatedAt: 'Vol. 2 · Ch. 19',
        templateFields: {
          origin: 'Earth (Kyoto) · Transferred Human',
          blessing: 'Provenance Sight (Reads History & Flaws of Craft)',
          affinity: 'Non-Elemental · Runic Restoration',
          kingdom: 'Vaelora Frontier Cartography Party',
          guildRank: 'Silver-Compass Guild Archivist',
          companion: 'Solis (Brass-Feathered Automaton Owl)',
        },
        customAttributes: [
          { id: 'attr-ren-1', label: 'Languages Spoken', value: 'Japanese, High Vaeloran (Fluent)' },
        ],
        summary:
          'Thoughtful museum restorer who solves fantasy crises by repairing ancient infrastructure nobody remembers how to maintain.',
        appearance:
          'Canvas satchel stuffed with charcoal rubbings, brass spectacles, traveler’s wool cloak patched with Vaeloran guild thread.',
        personality:
          'Curious, empathetic, diplomatically stubborn when nobles want to demolish ancient sites.',
        backstory:
          'Worked ten years conserving Edo-period woodwork and bronze artifacts before triggering an dormant stone lintel in a private warehouse.',
        secrets:
          'His Provenance Sight revealed that Vaelora’s six portals aren’t summoning heroes—they’re pressure valves holding up the floating citadel.',
        inventory: 'Restorer’s Toolkit, Brass Compass, Illuminated Field Atlas, Solis’s Winding Key.',
        notes: 'Never give him overpowered offensive magic; keep his strength in craft, insight, and alliances.',
      },
      {
        id: 'char-aurelia',
        name: 'Princess Aurelia',
        alias: 'Lady of the Aqueducts',
        role: 'Deuteragonist',
        presentStatus: 'Under Cover',
        statusTone: 'caution',
        currentLocation: 'Highbridge Caravan Road · East Valley',
        currentGoal: 'Verify the failing portal foundations without alerting the Regent’s court spies.',
        statusUpdatedAt: 'Vol. 2 · Ch. 19',
        templateFields: {
          origin: 'Vaelora · Highborn Human',
          blessing: 'Starlight Resonance',
          affinity: 'Light & Wind Engineering',
          kingdom: 'House Solis (Disguised as Guild Scribe)',
          guildRank: 'Crown Heir (Incognito)',
          companion: 'None',
        },
        customAttributes: [
          { id: 'attr-au-1', label: 'Cover Identity', value: 'Lia Vance, Apprentice Surveyor' },
        ],
        summary:
          'Practical third princess who prefers hydraulic blueprints over royal banquets and fled the capital to investigate the sinking terraces.',
        appearance:
          'Braided auburn hair tucked under a leather surveyor’s cap, ink on her knuckles, concealed royal signet sewn inside her boot.',
        personality:
          'Quick-witted, decisive, occasionally forgets how ordinary commoners haggle at markets.',
        backstory:
          'Raised by the imperial engineers after her mother passed; bypassed in succession politics until the portals began failing.',
        secrets:
          'She personally forged Ren’s guild papers so the Crown Inquisition wouldn’t detain him as an unregistered Otherworlder.',
        inventory: 'Concealed Signet, Wind-Sail Cloak, Royal Cipher Book.',
        notes: 'Her disguise should be discovered by a frontier magistrate midway through Arc 2.',
      },
    ],
    timeline: [
      {
        id: 'ev-ise-1',
        order: 1,
        arc: 'Arc 1: Arrival in Vaelora',
        timeStamp: 'Vol. 1 · Ch. 01',
        title: 'Crossing the Weathered Arch',
        location: 'Cliffside Ruin · Border of Vaelora',
        eventType: 'Turning Point',
        summary:
          'Ren steps through the dormant stone portal and awakens Provenance Sight upon repairing a broken brass owl automaton left at the gate.',
        statusImpact: 'Ren arrives in Vaelora with Solis as his companion.',
        characterIds: ['char-ren'],
        loreIds: ['lore-ise-1'],
      },
      {
        id: 'ev-ise-2',
        order: 2,
        arc: 'Arc 2: The Clockwork Concord',
        timeStamp: 'Vol. 2 · Ch. 14',
        title: 'Discovery of the Sinking Aqueduct',
        location: 'Solis Citadel · Lower Cistern',
        eventType: 'Revelation',
        summary:
          'Ren and Aurelia uncover hairline fractures inside the Third Portal’s ballast ring, proving the floating city will lose altitude within two winters unless all seven arches are recalibrated.',
        statusImpact: 'Aurelia goes undercover with Ren to survey the frontier obelisks.',
        characterIds: ['char-ren', 'char-aurelia'],
        loreIds: ['lore-ise-1'],
      },
    ],
    relationships: [
      {
        id: 'rel-ise-1',
        sourceId: 'char-ren',
        targetId: 'char-aurelia',
        type: 'Ally',
        directional: false,
        standing: 'Trusted',
        description:
          'Equal partners in restoring Vaelora’s ancient infrastructure; Ren knows she is hiding noble rank but politely waits for her to tell him.',
        sinceChapter: 'Vol. 1 · Ch. 08',
      },
    ],
    lore: [
      {
        id: 'lore-ise-1',
        category: 'Myth & Summoning',
        title: 'The Seven Portal Anchors',
        subtitle: 'Ancient Atmospheric Stabilizers',
        summary: 'Seven stone arches ringing Vaelora’s highlands, long mistaken for mere heroic summoning shrines.',
        details:
          'Built by the First Clockwork Empire to harvest cross-planar wind currents that keep Solis Citadel aloft. The seventh arch vanished from imperial maps four centuries ago.',
        relatedCharacterIds: ['char-ren', 'char-aurelia'],
      },
    ],
  },

  {
    id: 'story-romance-wisteria',
    title: 'Letters Under the Wisteria Arch',
    subtitle: 'A botanical restorer and a guarded gallery heir trade unsigned notes inside a glasshouse slated for demolition',
    styleId: 'romance',
    synopsis:
      'Clara Moreau has six weeks to catalog the dying heirloom roses inside Saint-Clair Conservatory before its new owner, Julian Vance, signs the redevelopment deed. Neither realizes the sharp-tongued rival they clash with every afternoon is the same gentle stranger leaving anonymous margin notes inside the conservatory’s guestbook every dusk.',
    writingStyleNotes:
      'Lush sensory detail—rain on glass panes, ink smudges, unspoken glances. Keep the emotional slow burn taut until the conservatory lantern festival.',
    currentChapter: 'Ch. 16 · Rain in the Glasshouse',
    status: 'Drafting',
    arcs: ['Act 1: Meet-Cute & Friction', 'Act 2: Softening & Confession', 'Act 3: Rift & Grand Gesture'],
    createdAt: '2026-11-10T10:00:00.000Z',
    updatedAt: '2026-11-24T12:15:00.000Z',
    characters: [
      {
        id: 'char-clara',
        name: 'Clara Moreau',
        alias: 'Keeper of the North Wing',
        role: 'Protagonist',
        presentStatus: 'Sparks Flying',
        statusTone: 'active',
        currentLocation: 'Saint-Clair Conservatory · Rose Pavilion',
        currentGoal: 'Prove the conservatory’s rare hybrid blooms qualify for heritage protection before Friday’s council vote.',
        statusUpdatedAt: 'Ch. 16',
        templateFields: {
          trope: 'Sunshine Botanist · Enemies-to-Lovers',
          pairing: 'Julian Vance',
          wound: 'Never puts down roots after her family’s vineyard was sold',
          loveLanguage: 'Presses rare blooms into handwritten notes',
          chemistry: 'Mutual Denial · Unmistakable Tension',
          keepsake: 'Brass botanical locket & folded wisteria letter',
        },
        customAttributes: [
          { id: 'attr-cl-1', label: 'Does She Know He Is the Pen Pal?', value: 'No (Suspects after noticing his ink stain)' },
        ],
        summary:
          'Fiercely warm botanical archivist who hides quiet heartbreak behind quick wit and soil-stained cuffs.',
        appearance:
          'Wavy chestnut hair pinned loosely with a brass hairpin, linen apron over cream knit sweaters, faint scent of crushed cedar and rosewater.',
        personality:
          'Disarmingly candid, stubborn when defending forgotten beauty, secretly romantic.',
        backstory:
          'Spent five years traveling between European botanical gardens after losing her grandmother’s estate.',
        secrets:
          'She already turned down a permanent fellowship in Vienna because she cannot bear to leave Julian—even before admitting it to herself.',
        inventory: 'Leather Field Sketchbook, Fountain Pen (Burgundy Ink), Conservatory Master Key.',
        notes: 'Let her recognize his handwriting during the storm scene in Ch. 18.',
      },
      {
        id: 'char-julian',
        name: 'Julian Vance',
        alias: 'The Ice Architect',
        role: 'Deuteragonist',
        presentStatus: 'Conflicted / Torn',
        statusTone: 'caution',
        currentLocation: 'Vance Architectural Studio · Downtown',
        currentGoal: 'Delay his board’s demolition contract without exposing that he has secretly drafted a restoration blueprint for Clara.',
        statusUpdatedAt: 'Ch. 16',
        templateFields: {
          trope: 'Brooding Heir · Secretly Devoted',
          pairing: 'Clara Moreau',
          wound: 'Raised to measure worth in acquisitions rather than affection',
          loveLanguage: 'Quiet protection & remembering small details',
          chemistry: 'Already Fallen · Fighting Duty',
          keepsake: 'Pressed white rose tucked behind his watch dial',
        },
        customAttributes: [
          { id: 'attr-jv-1', label: 'Board Deadline', value: '9 Days Remaining' },
        ],
        summary:
          'Reserved architectural heir whose sharpest arguments with Clara disguise the only place he has ever felt understood.',
        appearance:
          'Tailored charcoal overcoat, silver-rimmed reading glasses only worn late at night, subtle ink smudge on his left ring finger.',
        personality:
          'Measured, dryly funny in writing, devastatingly attentive once his guard slips.',
        backstory:
          'Inherited his grandfather’s firm alongside an ultimatum to liquidate sentimental properties.',
        secrets:
          'He figured out Clara was his anonymous guestbook correspondent back in Chapter 10—and has been quietly stalling his own firm ever since.',
        inventory: 'Secret Restoration Blueprint Roll, Silver Fountain Pen, Two Tickets to the Lantern Gala.',
        notes: 'Keep his restraint aching and tender rather than cold.',
      },
    ],
    timeline: [
      {
        id: 'ev-rom-1',
        order: 1,
        arc: 'Act 1: Meet-Cute & Friction',
        timeStamp: 'Ch. 01–03',
        title: 'First Clash Beneath the Wisteria Arch',
        location: 'Saint-Clair Conservatory',
        eventType: 'Turning Point',
        summary:
          'Julian arrives with surveyors during a downpour; Clara locks the iron gate and refuses entry until he steps out of the rain without his blueprints.',
        statusImpact: 'Instant friction ignites; Clara leaves her first exasperated note in the glasshouse ledger that night.',
        characterIds: ['char-clara', 'char-julian'],
        loreIds: ['lore-rom-1'],
      },
      {
        id: 'ev-rom-2',
        order: 2,
        arc: 'Act 2: Softening & Confession',
        timeStamp: 'Ch. 16',
        title: 'Trapped Together During the Glasshouse Storm',
        location: 'Rose Pavilion · Lantern Alcove',
        eventType: 'Character Arc',
        summary:
          'A sudden autumn gale shatters a skylight pane; Julian shields Clara from the glass and lends her his wool coat while she spots the exact burgundy ink stain on his cuff.',
        statusImpact: 'Clara begins suspecting Julian is her anonymous guestbook writer.',
        characterIds: ['char-clara', 'char-julian'],
        loreIds: ['lore-rom-1'],
      },
    ],
    relationships: [
      {
        id: 'rel-rom-1',
        sourceId: 'char-clara',
        targetId: 'char-julian',
        type: 'Romantic',
        directional: false,
        standing: 'Complicated',
        description:
          'Public rivals fighting over the conservatory’s future, privately falling for each other through anonymous evening letters.',
        sinceChapter: 'Ch. 01',
      },
    ],
    lore: [
      {
        id: 'lore-rom-1',
        category: 'Letters & Keepsakes',
        title: 'The Conservatory Guestbook',
        subtitle: '1894 Leather-Bound Botanical Ledger',
        summary: 'Left beside the wisteria archway lantern where Clara and Julian unknowingly exchange candid midnight notes.',
        details:
          'Originally kept by the conservatory’s founders to record bloom cycles. Clara writes in the left margins after dusk; Julian answers in burgundy ink before dawn.',
        relatedCharacterIds: ['char-clara', 'char-julian'],
      },
    ],
    quickNotes: [
      {
        id: 'qn-rom-1',
        text: 'Scene beat: Julian accidentally quotes a line from her margin note aloud during a tense council hearing.',
        createdAt: '2026-11-24T11:30:00.000Z',
      },
    ],
    mysteries: [
      {
        id: 'mys-rom-1',
        title: 'Julian Already Knows Clara Is His Guestbook Correspondent',
        visibility: 'hidden',
        surfaceClue: 'Clara believes both of them are still completely anonymous in the conservatory guestbook.',
        hiddenTruth: 'Julian recognized her pressed rosemary bookmark in Chapter 10 and has been quietly buying time against his own board.',
        revealTarget: 'Ch. 19 · Lantern Festival',
        relatedCharacterIds: ['char-clara', 'char-julian'],
      },
    ],
    plotLines: [
      {
        id: 'pl-rom-1',
        title: 'Save Saint-Clair Conservatory Before Friday’s Vote',
        status: 'open',
        priority: 'Main Plot',
        openedIn: 'Ch. 02',
        resolvedIn: '',
        setupDetails: 'Clara needs heritage classification; Julian is secretly preparing an alternative restoration bid.',
        resolutionDetails: '',
        relatedCharacterIds: ['char-clara', 'char-julian'],
      },
    ],
  },

  {
    id: 'story-drama-velvet',
    title: 'The Velvet Ledger',
    subtitle: 'After a celebrated opera matriarch alters her will on opening night, three heirs wage a quiet war behind gilded curtains',
    styleId: 'drama',
    synopsis:
      'When Madame Celine Valmont collapses mid-aria at the Palais Garnier gala and leaves controlling shares of the Valmont Luxury House to an unnamed "keeper of the red folio," her polished dynasty fractures overnight. Behind champagne toasts and charity portraits, every heir is hiding a betrayal that could ruin the family name.',
    writingStyleNotes:
      'Razor-sharp dialogue filled with subtext. Every gala dinner or board meeting should shift who holds leverage by the final line.',
    currentChapter: 'Act II · Gala Night',
    status: 'Outlining',
    arcs: ['Act I: The Gilded Mask', 'Act II: Whispers at the Gala', 'Act III: The Reckoning'],
    createdAt: '2026-11-15T15:00:00.000Z',
    updatedAt: '2026-11-24T17:00:00.000Z',
    characters: [
      {
        id: 'char-vivienne',
        name: 'Vivienne Valmont',
        alias: 'The Velvet Strategist',
        role: 'Protagonist',
        presentStatus: 'Scheming Quietly',
        statusTone: 'active',
        currentLocation: 'Grand Opera Balcony · Box Four',
        currentGoal: 'Locate the missing Red Folio before her brother Henri forces an emergency buyout vote.',
        statusUpdatedAt: 'Act II',
        templateFields: {
          standing: 'Eldest Daughter · Creative Director',
          circle: 'House Valmont Dynasty',
          facade: 'Effortlessly poised patron of the arts',
          ambition: 'Save the atelier from being stripped and sold to a rival conglomerate',
          secret: 'Paid off a society columnist last winter to bury Henri’s gambling scandal',
          leverage: 'Will sacrifice her own reputation to shield her younger sister Camille',
        },
        customAttributes: [
          { id: 'attr-vv-1', label: 'Board Votes Secured', value: '3 of 7 (Needs 1 Swing Vote)' },
        ],
        summary:
          'Brilliant, razor-composed heiress who mastered society etiquette only to discover politeness is the sharpest weapon in the room.',
        appearance:
          'Emerald-black silk evening gown, grandmother’s pearl drop earrings, calm unreadable gaze.',
        personality:
          'Witty, fiercely protective, thrives under impossible social pressure.',
        backstory:
          'Built House Valmont’s modern couture line from scratch while her father took the press credit.',
        secrets:
          'Knows her mother’s collapse was triggered by an anonymous envelope slipped into the dressing room—and suspects Henri’s fiancée.',
        inventory: 'Ivory Opera Glasses, Concealed Dictaphone, Signed Proxy Letter.',
        notes: 'Give her an electrifying verbal duel with Henri in every act.',
      },
      {
        id: 'char-henri',
        name: 'Henri Valmont',
        alias: 'The Charming Shark',
        role: 'Antagonist',
        presentStatus: 'Scandal Brewing',
        statusTone: 'caution',
        currentLocation: 'Palais Courtyard · Private Reception',
        currentGoal: 'Secure the swing board seat before his offshore debt leaks to the press.',
        statusUpdatedAt: 'Act II',
        templateFields: {
          standing: 'Managing Heir · Finance Chair',
          circle: 'House Valmont Dynasty',
          facade: 'Magnetic, generous society golden boy',
          ambition: 'Liquidate the heritage atelier to cover his catastrophic private equity bet',
          secret: 'Already signed a secret pre-sale memo with rival house Moreau-Kerr',
          leverage: 'Desperate for his late mother’s validation—a blind spot Vivienne can exploit',
        },
        customAttributes: [
          { id: 'attr-hv-1', label: 'Press Risk', value: 'High (Columnist Digging)' },
        ],
        summary:
          'Dazzling younger brother who confuses charisma with leadership and gambles the family legacy to prove he belongs at the head of the table.',
        appearance:
          'Immaculate midnight tuxedo, antique gold cufflinks, smile that never quite reaches his eyes.',
        personality:
          'Affable, impulsive under scrutiny, dangerously proud.',
        backstory:
          'Always compared to Vivienne’s discipline; turned to risky outside financiers to manufacture a quick triumph.',
        secrets:
          'Does not realize Vivienne already holds the receipt from the columnist she silenced for him.',
        inventory: 'Encrypted Phone, Pre-Sale Term Sheet.',
        notes: 'Keep him human and sympathetic enough that his rivalry with Vivienne stings.',
      },
    ],
    timeline: [
      {
        id: 'ev-dra-1',
        order: 1,
        arc: 'Act I: The Gilded Mask',
        timeStamp: 'Act I · Scene 04',
        title: 'The Opening Night Will Amendment',
        location: 'Grand Opera House · Velvet Dressing Room',
        eventType: 'Revelation',
        summary:
          'Moments before the curtain rises, Madame Valmont hands a sealed wax letter to the family solicitor naming the Keeper of the Red Folio as sole chair.',
        statusImpact: 'Succession battle erupts; Vivienne and Henri enter silent war.',
        characterIds: ['char-vivienne', 'char-henri'],
        loreIds: ['lore-dra-1'],
      },
    ],
    relationships: [
      {
        id: 'rel-dra-1',
        sourceId: 'char-vivienne',
        targetId: 'char-henri',
        type: 'Family',
        directional: false,
        standing: 'Hostile',
        description:
          'Siblings locked in an elegant, ruthless chess match over House Valmont—still carrying genuine childhood affection buried under resentment.',
        sinceChapter: 'Act I',
      },
    ],
    lore: [
      {
        id: 'lore-dra-1',
        category: 'Inheritance & Leverage',
        title: 'The Red Folio',
        subtitle: 'Private Dynasty Ledger (1978–Present)',
        summary: 'Contains the true ownership deeds, silenced scandals, and original sketches of House Valmont.',
        details:
          'Whoever presents the Red Folio before the Autumn Shareholder Gala assumes tie-breaking voting control over the entire Valmont estate.',
        relatedCharacterIds: ['char-vivienne', 'char-henri'],
      },
    ],
  },
];
