import type { Category, CurriculumInfo } from '../types/geometry'

export interface TopicGroup {
  id: string
  title: string
  accent: Category['accent']
}

export const TOPIC_GROUPS: TopicGroup[] = [
  { id: 'topic-intro', title: 'Bevezető — Geometriai alapfogalmak', accent: 'gold' },
  { id: 'topic-polygons', title: 'Síkidomok — Kerület, terület és sokszögek', accent: 'emerald' },
  { id: 'topic-solids-3d', title: 'Testek — Felszín, térfogat és 3D kiterítés', accent: 'rose' },
  { id: 'topic-basics', title: 'Alapszerkesztések és tükrözés', accent: 'emerald' },
  { id: 'topic-triangles', title: 'Háromszögek és tételeik', accent: 'blue' },
  { id: 'topic-circles', title: 'Körök és körgeometria', accent: 'violet' },
  { id: 'topic-golden', title: 'Aranymetszés és arányok', accent: 'gold' },
  { id: 'topic-similarity', title: 'Hasonlóság és arányosság', accent: 'gold' },
  { id: 'topic-trig', title: 'Trigonometria', accent: 'violet' },
  { id: 'topic-coord', title: 'Vektorok és koordinátageometria', accent: 'blue' },
]

export const LESSON_TOPIC_MAP: Record<string, string> = {
  'points-lines-segments': 'topic-intro',
  'parallel-perpendicular-lines': 'topic-intro',
  'angles-and-types': 'topic-intro',
  'plane-shapes-overview': 'topic-intro',

  'golden-inner': 'topic-golden',
  'golden-rectangle': 'topic-golden',
  'golden-pentagon': 'topic-golden',
  'golden-odom': 'topic-golden',

  'angle-pairs': 'topic-basics',
  'axial-reflection': 'topic-basics',
  'perpendicular-bisector': 'topic-basics',
  'angle-bisector': 'topic-basics',
  'regular-hexagon': 'topic-basics',

  'triangle-angle-sum': 'topic-triangles',
  'triangle-inequality': 'topic-triangles',
  'thales-theorem': 'topic-triangles',
  incircle: 'topic-triangles',
  'pythagoras-visual': 'topic-triangles',
  'altitude-leg-theorems': 'topic-triangles',
  'euler-line': 'topic-triangles',

  'rectangle-square-area': 'topic-polygons',
  'triangle-parallelogram-area': 'topic-polygons',
  'rhombus-deltoid-area': 'topic-polygons',
  'quadrilaterals-area': 'topic-polygons',
  'polygon-angles': 'topic-polygons',
  'cyclic-tangential-quads': 'topic-polygons',

  'circle-area-pi': 'topic-circles',
  'inscribed-angle': 'topic-circles',
  'circle-tangent': 'topic-circles',

  'cube-net-3d': 'topic-solids-3d',
  'cuboid-net-3d': 'topic-solids-3d',
  'cuboid-diagonal-3d': 'topic-solids-3d',
  'pyramid-net-3d': 'topic-solids-3d',
  'cylinder-cone-net-3d': 'topic-solids-3d',
  'solid-geometry-3d': 'topic-solids-3d',
  'conic-sections-3d': 'topic-solids-3d',

  homothety: 'topic-similarity',
  'parallel-intercepts': 'topic-similarity',

  'unit-circle-trig': 'topic-trig',
  'sine-rule': 'topic-trig',
  'cosine-rule': 'topic-trig',
  'trig-area-formula': 'topic-trig',

  'vectors-2d': 'topic-coord',
  'line-equation': 'topic-coord',
  'circle-equation': 'topic-coord',
  'conic-parabola': 'topic-coord',
}

export interface NatMappingEntry {
  categoryId: string
  order: number
  curriculum: CurriculumInfo
}

/**
 * Magyar Nemzeti Alaptanterv (NAT 2020) és Kerettanterv szerinti
 * teljes évfolyamonkénti és pedagógiai besorolás (5–12. évfolyam, 33 lecke).
 */
export const NAT_CURRICULUM_MAP: Record<string, NatMappingEntry> = {
  // ===== BEVEZETŐ ALAPFOGALMAK (4–5. ÉVFOLYAM — 4 lecke) =====
  'points-lines-segments': {
    categoryId: 'grade-intro',
    order: 0.1,
    curriculum: {
      stage: 'altalanos',
      gradeLabel: '4–5. évfolyam',
      examTag: 'Bevezető alap',
      natFocus:
        'A geometria legelső építőkövei: a pont, a véges hosszúságú szakasz, az egy irányban végtelen félegyenes, a két irányban végtelen egyenes és az illeszkedés (P ∈ e) biztos megkülönböztetése.',
    },
  },
  'parallel-perpendicular-lines': {
    categoryId: 'grade-intro',
    order: 0.2,
    curriculum: {
      stage: 'altalanos',
      gradeLabel: '4–5. évfolyam',
      examTag: 'Bevezető alap',
      natFocus:
        'Két síkbeli egyenes 4 kölcsönös helyzete (metsző, merőleges ⊥, párhuzamos ∥, egybeeső) a közös pontok száma és a 90°-os derékszög alapján.',
      prerequisiteIds: ['points-lines-segments'],
    },
  },
  'angles-and-types': {
    categoryId: 'grade-intro',
    order: 0.3,
    curriculum: {
      stage: 'altalanos',
      gradeLabel: '4–5. évfolyam',
      examTag: 'Bevezető alap',
      natFocus:
        'Mind a 7 szögfajta (null-, hegyes-, derék-, tompa-, egyenes-, homorú-, teljesszög) és a fokmérés (0°–360°) megértése — beleértve, hogy a szög nagysága független a szárak hosszától.',
      prerequisiteIds: ['points-lines-segments'],
    },
  },
  'plane-shapes-overview': {
    categoryId: 'grade-intro',
    order: 0.4,
    curriculum: {
      stage: 'altalanos',
      gradeLabel: '4–5. évfolyam',
      examTag: 'Bevezető alap',
      natFocus:
        'Áttekintés a síkidomok világáról: háromszögek, speciális négyszögek (négyzet, téglalap, rombusz, paralelogramma, trapéz), a konvex és konkáv sokszögek különbsége, valamint a kör részei.',
      prerequisiteIds: ['parallel-perpendicular-lines', 'angles-and-types'],
    },
  },

  // ===== 5–6. ÉVFOLYAM (9 lecke) =====
  'angle-pairs': {
    categoryId: 'grade-5-6',
    order: 1,
    curriculum: {
      stage: 'altalanos',
      gradeLabel: '5–6. évfolyam',
      examTag: 'Alapozás',
      natFocus:
        '5–6. osztályban a szögmérés után megismerik a csúcsszögeket, mellékszögeket, majd a párhuzamos egyenesek egyállású és váltószögeit — ezekre épül szinte minden későbbi szögszámítás.',
      prerequisiteIds: ['angles-and-types', 'parallel-perpendicular-lines'],
    },
  },
  'triangle-angle-sum': {
    categoryId: 'grade-5-6',
    order: 2,
    curriculum: {
      stage: 'altalanos',
      gradeLabel: '5–6. évfolyam',
      examTag: 'Alapozás',
      natFocus:
        'Papírháromszög sarkainak összerakásával és szögméréssel fedezik fel a 180°-os szögösszeget, majd párhuzamos egyenes váltószögeivel indokolják.',
      prerequisiteIds: ['angle-pairs'],
    },
  },
  'axial-reflection': {
    categoryId: 'grade-5-6',
    order: 3,
    curriculum: {
      stage: 'altalanos',
      gradeLabel: '6. évfolyam',
      examTag: 'Alapozás',
      natFocus:
        '6. osztályban a szimmetria és a tengelyes tükrözés alapozza meg az egybevágósági transzformációkat és az alapszerkesztések megértését.',
    },
  },
  'perpendicular-bisector': {
    categoryId: 'grade-5-6',
    order: 4,
    curriculum: {
      stage: 'altalanos',
      gradeLabel: '6. évfolyam',
      examTag: 'Alapozás',
      natFocus:
        'A tengelyes tükrözéshez kapcsolódva tanulják meg az első pontos körző-vonalzó alapszerkesztést, amely minden későbbi szerkesztés építőköve.',
      prerequisiteIds: ['axial-reflection'],
    },
  },
  'angle-bisector': {
    categoryId: 'grade-5-6',
    order: 5,
    curriculum: {
      stage: 'altalanos',
      gradeLabel: '6. évfolyam',
      examTag: 'Alapozás',
      natFocus:
        'A szögfelező szerkesztése a szimmetriatengely fogalmát mélyíti el 6. osztályban, és előkészíti a háromszög beírt körének szerkesztését.',
      prerequisiteIds: ['perpendicular-bisector'],
    },
  },
  'regular-hexagon': {
    categoryId: 'grade-5-6',
    order: 6,
    curriculum: {
      stage: 'altalanos',
      gradeLabel: '6. évfolyam',
      examTag: 'Alapozás',
      natFocus:
        'A kör és szabályos sokszögek témakörében 6. osztályban körzővel szerkesztik meg a szabályos hatszöget és háromszöget (6 × 60° = 360°).',
    },
  },
  'cube-net-3d': {
    categoryId: 'grade-5-6',
    order: 6.4,
    curriculum: {
      stage: 'altalanos',
      gradeLabel: '5–6. évfolyam',
      examTag: 'Alapozás',
      natFocus:
        '5–6. osztályban a kocka testhálójának kihajtásával értik meg a felszín (A = 6a²) és térfogat (V = a³) fogalmát, valamint a csúcs–él–lap kapcsolatot.',
    },
  },
  'rectangle-square-area': {
    categoryId: 'grade-5-6',
    order: 2.5,
    curriculum: {
      stage: 'altalanos',
      gradeLabel: '5–6. évfolyam',
      examTag: 'Alapozás',
      natFocus:
        '5. osztályban egységnégyzet-rács lefedésével vezetik le a téglalap és négyzet kerület- és területképletét — erre épül később minden síkidom területmérése.',
    },
  },
  'cuboid-net-3d': {
    categoryId: 'grade-5-6',
    order: 6.7,
    curriculum: {
      stage: 'altalanos',
      gradeLabel: '5–6. évfolyam',
      examTag: 'Alapozás',
      natFocus:
        '5–6. osztályban a téglatest kiteríthető testhálóján a 3 szemközti lappár segítségével vezetik le a felszínt (A = 2(ab+ac+bc)) és az egységkocka-rétegekből a térfogatot (V = abc).',
      prerequisiteIds: ['rectangle-square-area', 'cube-net-3d'],
    },
  },

  // ===== 7. ÉVFOLYAM (8 lecke) =====
  'triangle-parallelogram-area': {
    categoryId: 'grade-7',
    order: 8.3,
    curriculum: {
      stage: 'altalanos',
      gradeLabel: '6–7. évfolyam',
      examTag: 'Felvételi',
      natFocus:
        '6–7. osztályban átdarabolással vezetik vissza a paralelogramma (T = a · m) és a háromszög (T = a·m / 2) területét a téglalap területére.',
      prerequisiteIds: ['rectangle-square-area'],
    },
  },
  'rhombus-deltoid-area': {
    categoryId: 'grade-7',
    order: 8.7,
    curriculum: {
      stage: 'altalanos',
      gradeLabel: '7. évfolyam',
      examTag: 'Felvételi',
      natFocus:
        '7. osztályban a merőleges átlójú négyszögek (rombusz, deltoid) területét az e × f befoglaló téglalap felezésével igazolják (T = e·f / 2).',
      prerequisiteIds: ['rectangle-square-area', 'triangle-parallelogram-area'],
    },
  },
  'triangle-inequality': {
    categoryId: 'grade-7',
    order: 7,
    curriculum: {
      stage: 'altalanos',
      gradeLabel: '7. évfolyam',
      examTag: 'Alapozás',
      natFocus:
        '7. osztályban a háromszögek szerkesztésének (O–O–O) feltételeként ismerik meg a háromszög-egyenlőtlenséget két kör metszéspontján keresztül.',
    },
  },
  'polygon-angles': {
    categoryId: 'grade-7',
    order: 8,
    curriculum: {
      stage: 'altalanos',
      gradeLabel: '7. évfolyam',
      examTag: 'Felvételi',
      natFocus:
        '7. osztályban a háromszögektől általánosítanak konvex sokszögekre: háromszögeléssel vezetik le a belső szögek (n − 2) · 180° összegét és az átlók számát.',
      prerequisiteIds: ['triangle-angle-sum'],
    },
  },
  'quadrilaterals-area': {
    categoryId: 'grade-7',
    order: 9,
    curriculum: {
      stage: 'altalanos',
      gradeLabel: '7. évfolyam',
      examTag: 'Felvételi',
      natFocus:
        'A speciális négyszögek (paralelogramma, rombusz, trapéz, deltoid) területképleteit 7. osztályban téglalappá való vizuális átdarabolással vezetik le.',
    },
  },
  'thales-theorem': {
    categoryId: 'grade-7',
    order: 10,
    curriculum: {
      stage: 'altalanos',
      gradeLabel: '7. évfolyam',
      examTag: 'Felvételi',
      natFocus:
        '7. osztályban az egyenlő szárú háromszögek tulajdonságai és a háromszög szögösszege alapján bizonyítják az egyik legelső klasszikus tételt.',
      prerequisiteIds: ['triangle-angle-sum'],
    },
  },
  incircle: {
    categoryId: 'grade-7',
    order: 11,
    curriculum: {
      stage: 'altalanos',
      gradeLabel: '7. évfolyam',
      examTag: 'Felvételi',
      natFocus:
        'A háromszög nevezetes vonalai között szerkesztik meg a belső szögfelezők metszéspontját (beírt kör), majd összekapcsolják a T = r · s területképlettel.',
      prerequisiteIds: ['angle-bisector'],
    },
  },
  'circle-tangent': {
    categoryId: 'grade-7',
    order: 12,
    curriculum: {
      stage: 'altalanos',
      gradeLabel: '7–8. évfolyam',
      examTag: 'Felvételi',
      natFocus:
        'A Thalész-tétel legfontosabb szerkesztési alkalmazása: külső pontból két pontos érintőt szerkesztenek a körhöz az OP fölé rajzolt Thalész-körrel.',
      prerequisiteIds: ['perpendicular-bisector', 'thales-theorem'],
    },
  },

  // ===== 8. ÉVFOLYAM (5 lecke) =====
  'pythagoras-visual': {
    categoryId: 'grade-8',
    order: 13,
    curriculum: {
      stage: 'altalanos',
      gradeLabel: '8. évfolyam',
      examTag: 'Felvételi',
      natFocus:
        'A 8. osztályos geometria központi tétele: területi átdarabolással és négyzetgyökvonással együtt tanulják, kulcstéma a felvételin és érettségin is.',
      prerequisiteIds: ['triangle-angle-sum'],
    },
  },
  'circle-area-pi': {
    categoryId: 'grade-8',
    order: 14,
    curriculum: {
      stage: 'altalanos',
      gradeLabel: '8. évfolyam',
      examTag: 'Felvételi',
      natFocus:
        '8. osztályban méréssel fedezik fel a π állandót, majd körcikkek összefésülésével teszik szemléletessé a K = 2rπ és T = r²π képleteket.',
    },
  },
  homothety: {
    categoryId: 'grade-8',
    order: 15,
    curriculum: {
      stage: 'altalanos',
      gradeLabel: '8. évfolyam',
      examTag: 'Felvételi',
      natFocus:
        '8. osztályban a nagyítás-kicsinyítés (hasonlóság) kapcsán ismerik meg, hogy a hosszak |λ|-szorosára, míg a területek λ²-szeresére változnak.',
    },
  },
  'parallel-intercepts': {
    categoryId: 'grade-8',
    order: 16,
    curriculum: {
      stage: 'altalanos',
      gradeLabel: '8–9. évfolyam',
      examTag: 'Felvételi',
      natFocus:
        '8. osztály végén a hasonlóság kapcsán ismerkednek meg vele, 9. osztályban pedig deduktív bizonyítással és szakasz n egyenlő részre osztásával mélyítik el.',
      prerequisiteIds: ['homothety'],
    },
  },
  'solid-geometry-3d': {
    categoryId: 'grade-8',
    order: 17,
    curriculum: {
      stage: 'altalanos',
      gradeLabel: '8–11. évfolyam',
      examTag: 'Középszintű érettségi',
      natFocus:
        '8. osztályban alapozzák meg a henger, kúp és gömb felszín- és térfogatszámítását, majd 11. osztályban Cavalieri elvével és Arkhimédész 1 : 2 : 3 arányával teljesítik ki.',
      prerequisiteIds: ['circle-area-pi', 'pythagoras-visual'],
    },
  },
  'cuboid-diagonal-3d': {
    categoryId: 'grade-8',
    order: 17.3,
    curriculum: {
      stage: 'altalanos',
      gradeLabel: '8–11. évfolyam',
      examTag: 'Középszintű érettségi',
      natFocus:
        '8. osztályban a Püthagorasz-tétel térbeli alkalmazásaként számítják ki a téglatest lap- és testátlóját, 10–11. osztályban pedig a hajlásszögét is trigonometriával.',
      prerequisiteIds: ['pythagoras-visual', 'cuboid-net-3d'],
    },
  },
  'pyramid-net-3d': {
    categoryId: 'grade-8',
    order: 17.6,
    curriculum: {
      stage: 'altalanos',
      gradeLabel: '8–11. évfolyam',
      examTag: 'Középszintű érettségi',
      natFocus:
        '8. osztályban és középiskolában a szabályos négyoldalú gúla csillaghálóján keresztül számítják a palástot (Püthagorasz-tétellel az oldallap-magasságot) és a térfogatot (V = a²m / 3).',
      prerequisiteIds: ['pythagoras-visual', 'triangle-parallelogram-area'],
    },
  },
  'cylinder-cone-net-3d': {
    categoryId: 'grade-8',
    order: 17.8,
    curriculum: {
      stage: 'altalanos',
      gradeLabel: '8–11. évfolyam',
      examTag: 'Középszintű érettségi',
      natFocus:
        '8. osztályban a hengerpalást síkba gördítésével értik meg a 2rπ × m téglalapot, a teljes felszínt (A = 2rπ(r+m)) és a térfogatot (V = r²πm).',
      prerequisiteIds: ['circle-area-pi', 'rectangle-square-area'],
    },
  },

  // ===== 9–10. ÉVFOLYAM (9 lecke) =====
  'altitude-leg-theorems': {
    categoryId: 'grade-9-10',
    order: 18,
    curriculum: {
      stage: 'kozepiskola',
      gradeLabel: '9. évfolyam',
      examTag: 'Középszintű érettségi',
      natFocus:
        '9. osztályban a háromszögek hasonlóságának közvetlen alkalmazásaként bizonyítják Euklidész magasság- és befogótételét (a mértani közép szerkesztését is).',
      prerequisiteIds: ['thales-theorem', 'pythagoras-visual'],
    },
  },
  'inscribed-angle': {
    categoryId: 'grade-9-10',
    order: 19,
    curriculum: {
      stage: 'kozepiskola',
      gradeLabel: '9–10. évfolyam',
      examTag: 'Középszintű érettségi',
      natFocus:
        'Középiskolában a Thalész-tétel általánosításaként tanulják: a kerületi és középponti szögek tétele alapozza meg a látószögkörívet és a szinusztételt.',
      prerequisiteIds: ['thales-theorem'],
    },
  },
  'cyclic-tangential-quads': {
    categoryId: 'grade-9-10',
    order: 20,
    curriculum: {
      stage: 'kozepiskola',
      gradeLabel: '9–10. évfolyam',
      examTag: 'Középszintű érettségi',
      natFocus:
        'A kerületi szögek tételének azonnali következménye: mikor írható kör egy négyszög köré (α + γ = 180°), illetve bele (a + c = b + d).',
      prerequisiteIds: ['inscribed-angle'],
    },
  },
  'euler-line': {
    categoryId: 'grade-9-10',
    order: 21,
    curriculum: {
      stage: 'kozepiskola',
      gradeLabel: '9–10. évfolyam',
      examTag: 'Emelt érettségi',
      natFocus:
        'A háromszög nevezetes pontjait (S, O, M) összefoglaló középiskolai tétel: a középpontos hasonlóság (λ = −1/2) segítségével bizonyítják az O–S–M egyenességet.',
      prerequisiteIds: ['perpendicular-bisector', 'homothety'],
    },
  },
  'vectors-2d': {
    categoryId: 'grade-9-10',
    order: 22,
    curriculum: {
      stage: 'kozepiskola',
      gradeLabel: '9–11. évfolyam',
      examTag: 'Középszintű érettségi',
      natFocus:
        '9. osztályban a vektorok geometriai összeadásával kezdik, majd 10–11. osztályban a koordinátás skaláris szorzattal (a · b = 0) alapozzák meg az egyenes egyenletét.',
      prerequisiteIds: ['pythagoras-visual'],
    },
  },
  'golden-inner': {
    categoryId: 'grade-9-10',
    order: 23,
    curriculum: {
      stage: 'kozepiskola',
      gradeLabel: '9–10. évfolyam',
      examTag: 'Középszintű érettségi',
      natFocus:
        'A hasonlóság, a Püthagorasz-tétel és a másodfokú egyenlet közös találkozási pontja 9–10. osztályban — az egyik legkedveltebb komplex szerkesztési feladat.',
      prerequisiteIds: ['perpendicular-bisector', 'pythagoras-visual'],
    },
  },
  'golden-rectangle': {
    categoryId: 'grade-9-10',
    order: 24,
    curriculum: {
      stage: 'kozepiskola',
      gradeLabel: '9–10. évfolyam',
      examTag: 'Középszintű érettségi',
      natFocus:
        'Önhasonló alakzatok és geometriai sorozatok látványos előkészítése: a négyzetből nyert aranytéglalap és a bele írt logaritmikus arany spirál.',
      prerequisiteIds: ['golden-inner'],
    },
  },
  'golden-pentagon': {
    categoryId: 'grade-9-10',
    order: 25,
    curriculum: {
      stage: 'kozepiskola',
      gradeLabel: '10. évfolyam',
      examTag: 'Emelt érettségi',
      natFocus:
        'A hasonlósági aránypárok és a másodfokú egyenlet elegáns alkalmazása a szabályos ötszögben (36°–72°–72° aranyháromszög).',
      prerequisiteIds: ['golden-inner', 'polygon-angles'],
    },
  },
  'golden-odom': {
    categoryId: 'grade-9-10',
    order: 26,
    curriculum: {
      stage: 'kozepiskola',
      gradeLabel: '10. évfolyam',
      examTag: 'Emelt érettségi',
      natFocus:
        'A kör két metsző húrjának tétele (húrtétel) egyik legszebb alkalmazása emelt szintű szakkörökön és versenyfelkészítésen.',
      prerequisiteIds: ['inscribed-angle', 'golden-inner'],
    },
  },

  // ===== 10–11. ÉVFOLYAM (4 lecke) =====
  'unit-circle-trig': {
    categoryId: 'grade-10-11',
    order: 27,
    curriculum: {
      stage: 'kozepiskola',
      gradeLabel: '10. évfolyam',
      examTag: 'Középszintű érettségi',
      natFocus:
        '10. osztályban a derékszögű háromszögek hegyesszög-függvényeit az egységkör segítségével terjesztik ki minden 0° és 360° közötti forgásszögre.',
      prerequisiteIds: ['pythagoras-visual'],
    },
  },
  'sine-rule': {
    categoryId: 'grade-10-11',
    order: 28,
    curriculum: {
      stage: 'kozepiskola',
      gradeLabel: '10–11. évfolyam',
      examTag: 'Középszintű érettségi',
      natFocus:
        '10–11. osztályban a kerületi szögek és Thalész tétele segítségével bizonyítják a szinusztételt általános háromszögekre.',
      prerequisiteIds: ['unit-circle-trig', 'inscribed-angle'],
    },
  },
  'cosine-rule': {
    categoryId: 'grade-10-11',
    order: 29,
    curriculum: {
      stage: 'kozepiskola',
      gradeLabel: '10–11. évfolyam',
      examTag: 'Középszintű érettségi',
      natFocus:
        'A Püthagorasz-tétel általánosítása tetszőleges háromszögekre: 10–11. osztálytól az érettségi egyik leggyakrabban használt tétele.',
      prerequisiteIds: ['pythagoras-visual', 'unit-circle-trig'],
    },
  },
  'trig-area-formula': {
    categoryId: 'grade-10-11',
    order: 30,
    curriculum: {
      stage: 'kozepiskola',
      gradeLabel: '10–11. évfolyam',
      examTag: 'Középszintű érettségi',
      natFocus:
        'A háromszögek és négyszögek területének leggyorsabb érettségi képlete két oldal és a közbezárt szög ismeretében.',
      prerequisiteIds: ['unit-circle-trig'],
    },
  },

  // ===== 11–12. ÉVFOLYAM (3 lecke) =====
  'line-equation': {
    categoryId: 'grade-11-12',
    order: 31,
    curriculum: {
      stage: 'kozepiskola',
      gradeLabel: '11. évfolyam',
      examTag: 'Középszintű érettségi',
      natFocus:
        '11. osztályban a skaláris szorzatból vezetik le az egyenes normálvektoros egyenletét (Ax + By = C) és összekapcsolják az y = mx + b alakkal.',
      prerequisiteIds: ['vectors-2d'],
    },
  },
  'circle-equation': {
    categoryId: 'grade-11-12',
    order: 32,
    curriculum: {
      stage: 'kozepiskola',
      gradeLabel: '11–12. évfolyam',
      examTag: 'Középszintű érettségi',
      natFocus:
        'A Püthagorasz-tételből vezetik le a kör (x − u)² + (y − v)² = r² egyenletét — szinte minden matematika érettségin szerepel.',
      prerequisiteIds: ['pythagoras-visual', 'line-equation'],
    },
  },
  'conic-parabola': {
    categoryId: 'grade-11-12',
    order: 33,
    curriculum: {
      stage: 'kozepiskola',
      gradeLabel: '11–12. évfolyam',
      examTag: 'Emelt érettségi',
      natFocus:
        '11–12. osztályban a kúpszeletek témakörében mértani helyként (fókuszpont és vezéregyenes) vezetik le a parabola egyenletét.',
      prerequisiteIds: ['circle-equation'],
    },
  },
  'conic-sections-3d': {
    categoryId: 'grade-11-12',
    order: 34,
    curriculum: {
      stage: 'kozepiskola',
      gradeLabel: '11–12. évfolyam',
      examTag: 'Emelt érettségi',
      natFocus:
        'A 3D kettős kúp síkmetszetei egységes képbe foglalják a középiskolai másodrendű görbéket: kör, ellipszis, parabola és hiperbola.',
      prerequisiteIds: ['circle-equation', 'conic-parabola'],
    },
  },
}
