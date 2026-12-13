export interface GameStats {
  angleBest: number
  detectiveBest: number
  netBest: number
  gamesPlayed: number
}

export const EMPTY_GAME_STATS: GameStats = {
  angleBest: 0,
  detectiveBest: 0,
  netBest: 0,
  gamesPlayed: 0,
}

/** Deterministic scoring for the Angle Estimator mini-game (max 100 pts per round) */
export function scoreAngleGuess(targetDeg: number, guessDeg: number): {
  diff: number
  points: number
  verdict: string
  tier: 'perfect' | 'great' | 'good' | 'close' | 'try'
} {
  const diff = Math.abs(Math.round(targetDeg) - Math.round(guessDeg))
  if (diff <= 3) return { diff, points: 100, verdict: 'Telitalálat! Hajszálpontos szemed van!', tier: 'perfect' }
  if (diff <= 8) return { diff, points: 80, verdict: 'Nagyon pontos becslés!', tier: 'great' }
  if (diff <= 15) return { diff, points: 55, verdict: 'Szép találat, majdnem ott volt!', tier: 'good' }
  if (diff <= 25) return { diff, points: 30, verdict: 'Egész közel — próbáld finomítani!', tier: 'close' }
  return { diff, points: 10, verdict: 'Most messzebb volt, de legközelebb menni fog!', tier: 'try' }
}

export interface DetectiveRiddle {
  id: string
  clues: [string, string, string]
  options: [string, string, string, string]
  correctIndex: number
  explanation: string
  lessonId: string
}

export const DETECTIVE_RIDDLES: DetectiveRiddle[] = [
  {
    id: 'riddle-rhombus',
    clues: [
      '4 egyenlő hosszúságú oldalam van.',
      'Az átlóim merőlegesek egymásra és felezik is egymást.',
      'A szögeim viszont NEM feltétlenül 90°-osak (kicsit olyan vagyok, mint egy eltolt négyzet!).',
    ],
    options: ['Téglalap', 'Rombusz', 'Trapéz', 'Ötszög'],
    correctIndex: 1,
    explanation: 'A rombusz minden oldala egyenlő és átlói merőlegesek (T = e·f / 2), de nem kell derékszögűnek lennie.',
    lessonId: 'rhombus-deltoid-area',
  },
  {
    id: 'riddle-trapezoid',
    clues: [
      'Négyszög vagyok, a belső szögeim összege 360°.',
      'Van egy pár párhuzamos oldalam (alap és fedőlap), a másik két oldalam a száraim.',
      'Ha a felemet 180°-kal elforgatod, paralelogrammát kapsz, és a területem (a + c) · m / 2!',
    ],
    options: ['Trapéz', 'Deltoid', 'Kör', 'Rombusz'],
    correctIndex: 0,
    explanation: 'A trapéznak legalább egy pár párhuzamos oldala van, területe pedig az alapok átlaga szorozva a magassággal.',
    lessonId: 'quadrilaterals-area',
  },
  {
    id: 'riddle-circle',
    clues: [
      'Nincsenek csúcsaim és nincsenek egyenes oldalaim.',
      'Minden pontom pontosan ugyanakkora r távolságra van a középpontomtól.',
      'A kerületem és az átmérőm aránya mindig a híres π ≈ 3,14159 szám!',
    ],
    options: ['Ellipszis', 'Szabályos hatszög', 'Kör', 'Parabola'],
    correctIndex: 2,
    explanation: 'A körvonal minden pontja r távolságra van az O középponttól, kerülete 2rπ, területe r²π.',
    lessonId: 'circle-area-pi',
  },
  {
    id: 'riddle-right-triangle',
    clues: [
      '3 oldalam van, és a belső szögeim összege 180°.',
      'Az egyik szögem pontosan 90°-os, a vele szemközti leghosszabb oldalam az átfogó.',
      'Rám találta ki Püthagorasz az a² + b² = c² tételt, és mindig beleférek egy Thalész-félkörbe!',
    ],
    options: ['Szabályos háromszög', 'Derékszögű háromszög', 'Tompaszögű háromszög', 'Deltoid'],
    correctIndex: 1,
    explanation: 'A derékszögű háromszögre teljesül a Püthagorasz-tétel és a Thalész-tétel is!',
    lessonId: 'pythagoras-visual',
  },
  {
    id: 'riddle-cube',
    clues: [
      '3D térbeli test vagyok: 8 csúcsom, 12 egyenlő élem és 6 lapom van.',
      'Teljesül rám Euler képlete: 8 − 12 + 6 = 2.',
      'Ha kiterítesz síkba, 6 egyforma négyzetet kapsz (összesen 11-féle hálóm létezik!).',
    ],
    options: ['Négyoldalú gúla', 'Henger', 'Kocka', 'Kúp'],
    correctIndex: 2,
    explanation: 'A kockát 6 egybevágó négyzetlap határolja (A = 6a², V = a³).',
    lessonId: 'cube-net-3d',
  },
  {
    id: 'riddle-deltoid',
    clues: [
      'Olyan vagyok, mint egy igazi papírsárkány az égen!',
      'Két-két szomszédos oldalam egyenlő hosszú, és az egyik átlóm a szimmetriatengelyem.',
      'Az átlóim merőlegesek egymásra, ezért a területem T = (e · f) / 2.',
    ],
    options: ['Paralelogramma', 'Deltoid', 'Téglalap', 'Trapéz'],
    correctIndex: 1,
    explanation: 'A deltoid (sárkánynégyszög) két pár szomszédos egyenlő oldalú, merőleges átlójú négyszög.',
    lessonId: 'rhombus-deltoid-area',
  },
  {
    id: 'riddle-cylinder',
    clues: [
      '3D forgástest vagyok — pont olyan, mint egy konzervdoboz vagy üdítősdoboz!',
      'Alul és felül egy-egy egybevágó körlap határol.',
      'Ha lehúzod a palástomat és kiteríted az asztalra, egy 2rπ × m téglalapot kapsz!',
    ],
    options: ['Kúp', 'Gömb', 'Henger', 'Téglatest'],
    correctIndex: 2,
    explanation: 'Az egyenes körhenger palástja nyúlás nélkül kiteríthető 2rπ × m téglalappá (A = 2rπ(r+m), V = r²πm).',
    lessonId: 'cylinder-cone-net-3d',
  },
  {
    id: 'riddle-pyramid',
    clues: [
      'Az ókori egyiptomiak hatalmas kőtömbökből építettek belőlem világhírű emlékművet!',
      'Az alaplapom egy négyzet, az oldallapjaim pedig 4 egyenlő szárú háromszög.',
      'Ha kiterítesz síkba, 4-ágú csillagot kapsz, a térfogatom pedig V = (a² · m) / 3!',
    ],
    options: ['Szabályos négyoldalú gúla', 'Téglatest', 'Kocka', 'Kúp'],
    correctIndex: 0,
    explanation: 'A szabályos négyoldalú gúla csillaghálója 1 négyzetből és 4 háromszögből áll, térfogata a hasáb egyharmada.',
    lessonId: 'pyramid-net-3d',
  },
  {
    id: 'riddle-hexagon',
    clues: [
      'A méhek belőlem építik a lépüket, mert hézagmentesen kitöltöm a síkot.',
      'Minden belső szögem 120°, és 6 egyenlő oldalú háromszögre bontható vagyok.',
      'Körzővel a legkönnyebb megszerkeszteni: a kör sugarát pontosan 6-szor kell felmérni!',
    ],
    options: ['Szabályos ötszög', 'Szabályos hatszög', 'Nyolcszög', 'Négyzet'],
    correctIndex: 1,
    explanation: 'A szabályos hatszög oldala pontosan egyenlő a köré írt kör sugarával (6 × 60° = 360°).',
    lessonId: 'regular-hexagon',
  },
  {
    id: 'riddle-square',
    clues: [
      'Egyszerre vagyok téglalap, rombusz, paralelogramma, trapéz ÉS deltoid is!',
      'Mind a 4 oldalam egyenlő és mind a 4 szögem derékszög (90°).',
      'Azonos kerületű téglalapok közül mindig nekem a legnagyobb a területem (T = a²)!',
    ],
    options: ['Rombusz', 'Téglalap', 'Négyzet', 'Paralelogramma'],
    correctIndex: 2,
    explanation: 'A négyzet a négyszögek „szuperhőse”: minden speciális négyszög tulajdonságát egyesíti!',
    lessonId: 'rectangle-square-area',
  },
]

export type NetDiagramKind = 'cube' | 'cuboid' | 'pyramid' | 'cylinder' | 'tri-prism' | 'tetrahedron'

export interface NetChallenge {
  id: string
  netKind: NetDiagramKind
  prompt: string
  options: [string, string, string, string]
  correctIndex: number
  explanation: string
  lessonId: string
}

export const NET_CHALLENGES: NetChallenge[] = [
  {
    id: 'net-cube',
    netKind: 'cube',
    prompt: 'Melyik 3D test áll össze ebből a 6 egyforma négyzetből álló kereszt-testhálóból?',
    options: ['Téglatest', 'Kocka', 'Négyoldalú gúla', 'Henger'],
    correctIndex: 1,
    explanation: 'A 6 egybevágó négyzetlap pontosan egy kockává záródik (A = 6a²).',
    lessonId: 'cube-net-3d',
  },
  {
    id: 'net-pyramid',
    netKind: 'pyramid',
    prompt: '1 négyzet középen és 4 egyenlő szárú háromszög csillag alakban — mi hajtható ki belőle?',
    options: ['Szabályos négyoldalú gúla', 'Kocka', 'Kúp', 'Háromoldalú hasáb'],
    correctIndex: 0,
    explanation: 'A 4 háromszög oldallap felhajtva egyetlen S csúcsban találkozik — ez a szabályos négyoldalú gúla!',
    lessonId: 'pyramid-net-3d',
  },
  {
    id: 'net-cylinder',
    netKind: 'cylinder',
    prompt: 'Egy hosszú téglalap (2rπ × m), alatta és fölötte egy-egy körlap — melyik test testhálója ez?',
    options: ['Gömb', 'Kúp', 'Egyenes körhenger', 'Téglatest'],
    correctIndex: 2,
    explanation: 'A hengerpalást síkba gördítve téglalap lesz, a két végén pedig az alap- és fedőkör!',
    lessonId: 'cylinder-cone-net-3d',
  },
  {
    id: 'net-cuboid',
    netKind: 'cuboid',
    prompt: '6 téglalap, amelyek 3 különböző színű, egybevágó párt alkotnak — melyik test lesz belőle?',
    options: ['Kocka', 'Téglatest', 'Gúla', 'Henger'],
    correctIndex: 1,
    explanation: 'A 3 pár szemközti téglalapból (ab, ac, bc) téglatest záródik össze (A = 2(ab+ac+bc)).',
    lessonId: 'cuboid-net-3d',
  },
  {
    id: 'net-tri-prism',
    netKind: 'tri-prism',
    prompt: '3 téglalap egymás mellett és 2 háromszög alaplap — melyik 3D test kiterítése ez?',
    options: ['Négyoldalú gúla', 'Háromoldalú hasáb (prizma)', 'Tetraéder', 'Kúp'],
    correctIndex: 1,
    explanation: 'Két párhuzamos háromszög alaplap + 3 téglalap oldallap = egyenes háromoldalú hasáb (mint a Toblerone doboz!).',
    lessonId: 'solid-geometry-3d',
  },
  {
    id: 'net-tetrahedron',
    netKind: 'tetrahedron',
    prompt: '4 darab egybevágó szabályos háromszög — milyen különleges test záródik össze belőle?',
    options: ['Kocka', 'Szabályos tetraéder (háromoldalú gúla)', 'Henger', 'Négyoldalú gúla'],
    correctIndex: 1,
    explanation: 'A 4 szabályos háromszög alkotja a legegyszerűbb szabályos testet, a szabályos tetraédert!',
    lessonId: 'pyramid-net-3d',
  },
]

export interface ExplorerBadge {
  id: string
  emoji: string
  title: string
  description: string
  check: (input: {
    completedLessons: string[]
    completedMissions: string[]
    gameStats: GameStats
  }) => boolean
}

export const EXPLORER_BADGES: ExplorerBadge[] = [
  {
    id: 'badge-intro',
    emoji: '🧭',
    title: 'Alapok Felfedezője',
    description: 'Teljesíts 2 Bevezető leckét vagy 3 bevezető küldetést!',
    check: ({ completedLessons, completedMissions }) => {
      const introIds = ['points-lines-segments', 'parallel-perpendicular-lines', 'angles-and-types', 'plane-shapes-overview']
      const lCount = introIds.filter((id) => completedLessons.includes(id)).length
      const mCount = completedMissions.filter((k) => introIds.some((id) => k.startsWith(`${id}:`))).length
      return lCount >= 2 || mCount >= 3
    },
  },
  {
    id: 'badge-angle',
    emoji: '📐',
    title: 'Szögvadász',
    description: 'Érj el legalább 350 pontot a Szög-saccolóban (vagy teljesítsd a Szögek leckét)!',
    check: ({ completedLessons, gameStats }) =>
      gameStats.angleBest >= 350 || completedLessons.includes('angles-and-types'),
  },
  {
    id: 'badge-area',
    emoji: '🟩',
    title: 'Területmester',
    description: 'Teljesíts 3 síkidom-terület küldetést vagy 2 síkidom leckét!',
    check: ({ completedLessons, completedMissions }) => {
      const areaIds = ['rectangle-square-area', 'triangle-parallelogram-area', 'rhombus-deltoid-area', 'quadrilaterals-area', 'circle-area-pi']
      const lCount = areaIds.filter((id) => completedLessons.includes(id)).length
      const mCount = completedMissions.filter((k) => areaIds.some((id) => k.startsWith(`${id}:`))).length
      return lCount >= 2 || mCount >= 3
    },
  },
  {
    id: 'badge-3d',
    emoji: '🧊',
    title: '3D Építész',
    description: 'Teljesíts 3 db 3D küldetést vagy 400+ pontot a Testháló-kitalálóban!',
    check: ({ completedMissions, gameStats }) => {
      const ids3d = ['cube-net-3d', 'cuboid-net-3d', 'cuboid-diagonal-3d', 'pyramid-net-3d', 'cylinder-cone-net-3d', 'conic-sections-3d']
      const mCount = completedMissions.filter((k) => ids3d.some((id) => k.startsWith(`${id}:`))).length
      return mCount >= 3 || gameStats.netBest >= 400
    },
  },
  {
    id: 'badge-golden',
    emoji: '✨',
    title: 'Aranymetsző',
    description: 'Teljesíts 2 aranymetszés küldetést vagy 1 aranymetszés leckét!',
    check: ({ completedLessons, completedMissions }) => {
      const gIds = ['golden-inner', 'golden-rectangle', 'golden-pentagon', 'golden-odom']
      const lCount = gIds.filter((id) => completedLessons.includes(id)).length
      const mCount = completedMissions.filter((k) => gIds.some((id) => k.startsWith(`${id}:`))).length
      return lCount >= 1 || mCount >= 2
    },
  },
  {
    id: 'badge-champion',
    emoji: '🏆',
    title: 'Geometria Bajnok',
    description: 'Gyűjts össze legalább 10 teljesített küldetést, 10 leckét vagy 3 lejátszott játékot!',
    check: ({ completedLessons, completedMissions, gameStats }) =>
      completedLessons.length >= 10 || completedMissions.length >= 10 || gameStats.gamesPlayed >= 3,
  },
]

export function computeEarnedBadgeIds(input: {
  completedLessons: string[]
  completedMissions: string[]
  gameStats: GameStats
}): string[] {
  return EXPLORER_BADGES.filter((b) => b.check(input)).map((b) => b.id)
}
