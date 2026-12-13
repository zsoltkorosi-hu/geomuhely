import type { Measurement, Vec2 } from '../types/geometry'

export interface MissionCheckContext {
  points: Record<string, Vec2>
  extraValue: number
  measurements: Measurement[]
  currentStep: number
  maxStep: number
  hasMovedPoint: boolean
  hasMovedSlider: boolean
}

export interface LessonMission {
  id: string
  text: string
  check: (ctx: MissionCheckContext) => boolean
}

export interface PlayfulGuide {
  emoji: string
  hookTitle: string
  story: string
  missions: LessonMission[]
}

const mMove = (id: string, text: string): LessonMission => ({
  id,
  text,
  check: (ctx) => ctx.hasMovedPoint,
})

const mSlider = (id: string, text: string, pred?: (v: number) => boolean): LessonMission => ({
  id,
  text,
  check: (ctx) => (pred ? pred(ctx.extraValue) : ctx.hasMovedSlider),
})

const mStep = (id: string, text: string): LessonMission => ({
  id,
  text,
  check: (ctx) => ctx.currentStep === 0 || (ctx.hasMovedPoint && ctx.currentStep >= ctx.maxStep),
})

/**
 * Kid-friendly everyday real-world story hooks + live auto-verified canvas missions
 * for ALL 46 interactive lessons in GeoMűhely.
 */
export const LESSON_PLAYFUL_GUIDES: Record<string, PlayfulGuide> = {
  // ===== BEVEZETŐ ALAPFOGALMAK (4) =====
  'points-lines-segments': {
    emoji: '🔦',
    hookTitle: 'Lézerpointer, gitárhúr és végtelen vonatsín',
    story:
      'A feszített gitárhúr két rögzített végpontja közötti rész egy **szakasz**. Egy lézerpointer fénye egyetlen pontból indul és egy irányba végtelenül halad (**félegyenes**), míg a képzeletbeli végtelen egyenes vonatsínnek egyik végén sincs határa (**egyenes**)!',
    missions: [
      {
        id: 'pls-on-line',
        text: 'Húzd a piros P pontot pontosan az egyenesre, míg zöldre nem vált (P ∈ e)!',
        check: (ctx) => ctx.measurements[2]?.value.includes('P ∈ e') ?? false,
      },
      {
        id: 'pls-ray',
        text: 'Váltsd át a csúszkával a nézetet a „2. Csak félegyenes” módra!',
        check: (ctx) => ctx.extraValue === 2,
      },
    ],
  },
  'parallel-perpendicular-lines': {
    emoji: '🛤️',
    hookTitle: 'Vasúti sínek és útkereszteződés',
    story:
      'A vasúti sínpár két szála soha nem találkozik, mert mindenhol egyforma távolságra vannak — ezek a **párhuzamos** egyenesek ($e \\parallel f$). Egy szabályos négyes útkereszteződés viszont pontosan $90^\\circ$-ban metszi egymást — ezek a **merőleges** egyenesek ($e \\perp f$)!',
    missions: [
      {
        id: 'ppl-perp',
        text: 'Forgasd el a C pontot úgy, hogy a két egyenes merőleges (e ⊥ f) legyen!',
        check: (ctx) => ctx.measurements[0]?.value.includes('Merőleges') ?? false,
      },
      {
        id: 'ppl-par',
        text: 'Állítsd vízszintesbe a C pontot és told el a csúszkával, hogy párhuzamos (e ∥ f) legyen!',
        check: (ctx) => ctx.measurements[0]?.value.includes('Párhuzamos') ?? false,
      },
    ],
  },
  'angles-and-types': {
    emoji: '🍕',
    hookTitle: 'Pizzaszelet, nyitott laptop és 360°-os deszkás trükk',
    story:
      'Egy hegyes pizzaszelet csúcsa **hegyesszög**, a szoba sarka **derékszög** ($90^\\circ$), a hátradöntött laptop kijelzője **tompaszög**, egy gördeszkás teljes pörgése pedig a $360^\\circ$-os **teljesszög**! És vajon nagyobb lesz-e a szög, ha hosszabb a szára?',
    missions: [
      {
        id: 'ang-90',
        text: 'Állíts be a csúszkával pontosan egy derékszöget (90°)!',
        check: (ctx) => ctx.extraValue === 90,
      },
      {
        id: 'ang-reflex',
        text: 'Forgasd 180° fölé, hogy homorúszöget (pl. 210°–300°) láss!',
        check: (ctx) => ctx.extraValue > 180 && ctx.extraValue < 360,
      },
      mMove('ang-arm', 'Húzd balra-jobbra az R pontot — nézd meg, hogy a szög értéke változatlan marad!'),
    ],
  },
  'plane-shapes-overview': {
    emoji: '🪁',
    hookTitle: 'Közlekedési táblák, sárkányrepülő és kerékpárkerék',
    story:
      'Az elsőbbségadás tábla **háromszög**, a füzeted **téglalap**, a papírsárkány **deltoid**, a biciklikerék pedig **kör**! Ha egy sokszögnek befelé horpad a sarka (mint egy csillagnak), akkor **konkáv (homorú)** alakzatot kapsz.',
    missions: [
      {
        id: 'shapes-concave',
        text: 'Az 5. nézetben húzd lefelé a P csúcsot, hogy a sokszög KONKÁV (homorú) legyen!',
        check: (ctx) => ctx.extraValue === 5 && (ctx.measurements[0]?.value.includes('Konkáv') ?? false),
      },
      {
        id: 'shapes-circle',
        text: 'Válts át a csúszkával a 6. nézetre (Kör), és fedezd fel a sugarat és az átmérőt!',
        check: (ctx) => ctx.extraValue === 6,
      },
    ],
  },

  // ===== 5–6. ÉVFOLYAM (9) =====
  'angle-pairs': {
    emoji: '✂️',
    hookTitle: 'Kinyitott olló és cikkcakkos létra',
    story:
      'Amikor kinyitsz egy ollót, a két penge és a fogantyúk szemközti nyílása **mindig pontosan egyforma** — ezek a **csúcsszögek**! Két párhuzamos zebra-csíkon átlósan átsétálva pedig a **váltó- és egyállású szögek** segítenek.',
    missions: [
      mMove('ap-move', 'Húzd el a mozgatható pontot, és figyeld, hogy a csúcsszögek mindig egyenlők maradnak!'),
      mStep('ap-step', 'Léptess vissza az 1. lépésre a lejátszóval, majd haladj végig az összes szögpáron!'),
    ],
  },
  'triangle-angle-sum': {
    emoji: '📐',
    hookTitle: 'Tépd le egy papírháromszög 3 sarkát!',
    story:
      'Ha kivágsz papírból bármilyen furcsa háromszöget, letéped a 3 csücskét és egymás mellé teszed őket, **mindig tökéletes egyenes vonalat ($180^\\circ$)** adnak ki! Itt a párhuzamos egyenes pontosan ezt a varázslatot mutatja meg élőben.',
    missions: [
      mMove('tas-move', 'Húzd át a háromszöget nagyon hegyessé vagy tompává — az összeg marad 180°!'),
      mStep('tas-step', 'Nézd meg a lépés-lejátszóval, hogyan ugranak fel a váltószögek a felső egyenesre!'),
    ],
  },
  'rectangle-square-area': {
    emoji: '🏡',
    hookTitle: 'Hány méter kerítés, és hány fűtégla kell a kertbe?',
    story:
      'Képzeld el, hogy kutyafuttatót építesz! A **kerület ($K$)** megmondja, hány méter **kerítést** kell venned körbe, a **terület ($T$)** pedig azt, hány $1\\times 1$-es **gyeptégla** (egységnégyzet) fedi le a belsejét!',
    missions: [
      {
        id: 'rect-square',
        text: 'Húzd a C csúcsot úgy, hogy a téglalap pontosan Négyzet (a = b) legyen!',
        check: (ctx) => ctx.measurements[0]?.value.includes('Négyzet') ?? false,
      },
      {
        id: 'rect-fill',
        text: 'Húzd le majd vissza a feltöltés csúszkát, és nézd meg a sorba rendezett egységnégyzeteket!',
        check: (ctx) => ctx.hasMovedSlider,
      },
    ],
  },
  'axial-reflection': {
    emoji: '🦋',
    hookTitle: 'Pillangószárny és víztükör a tavon',
    story:
      'A pillangó két szárnya, a tó vízében tükröződő hegycsúcs és a saját arcod a tükörben mind **tengelyes szimmetriát** mutat! Minden pont pontosan olyan messze van a tükörtől a túloldalon is.',
    missions: [
      mMove('ax-move', 'Mozgasd az eredeti háromszög egy csúcsát — figyeld, hogyan követi azonnal a tükörképe!'),
      mStep('ax-step', 'Ellenőrizd a lépésekkel, hogy a összekötő szakaszok merőlegesek a tükörtengelyre!'),
    ],
  },
  'perpendicular-bisector': {
    emoji: '⚽',
    hookTitle: 'Hol álljon a kút két falu között igazságosan?',
    story:
      'Két barátod az $A$ és $B$ házban lakik, és olyan helyen akartok találkozni, ahová **mindkettőjüknek pontosan ugyanannyit kell gyalogolnia**! Minden ilyen igazságos találkozópont a **szakaszfelező merőlegesen** sorakozik.',
    missions: [
      mMove('pb-move', 'Mozgasd az A vagy B pontot — nézd meg, hogyan marad végig 90°-os és felező az egyenes!'),
      mStep('pb-step', 'Játszd le az 1. lépéstől a két körzőíves szerkesztést!'),
    ],
  },
  'angle-bisector': {
    emoji: '🍕',
    hookTitle: 'Egy pizzaszelet igazságos elfelezése körzővel',
    story:
      'Ha egy szög alakú tortaszeletet vagy focipálya-sarkot két teljesen egyforma szögű részre akarsz osztani szögmérő nélkül, a **szögfelező** minden pontja pontosan ugyanakkora távolságra van a két szélétől!',
    missions: [
      mMove('ab-move', 'Nyisd szét vagy csukd össze a szöget — a két fél mindig pontosan egyforma marad!'),
      mStep('ab-step', 'Kövesd végig a körzőíves szerkesztés lépéseit!'),
    ],
  },
  'regular-hexagon': {
    emoji: '🐝',
    hookTitle: 'Miért hatszög alakú a méhek lépe?',
    story:
      'A méhek zseniális mérnökök: a **szabályos hatszög** hézagmentesen kitölti a teret, miközben a legkevesebb viasz kell hozzá! A legjobb benne, hogy körzővel gyerekjáték: a kör sugarát pontosan 6-szor tudod felmérni a körvonalra!',
    missions: [
      mMove('hex-move', 'Növeld vagy kicsinyítsd a kör sugarát — mindig pontosan 6 egyenlő oldal fér rá!'),
      mStep('hex-step', 'Nézd végig lépésről lépésre, hogyan záródik be a 6 × 60°-os kör!'),
    ],
  },
  'cube-net-3d': {
    emoji: '🎲',
    hookTitle: 'Kocka alakú díszdoboz széthajtogatása',
    story:
      'Ha egy dobókockát vagy kocka alakú ajándékdobozt szétvágsz az élei mentén és kilapítasz az asztalra, **6 egyforma négyzetet** kapsz! Ebből azonnal érthető, miért pontosan $6a^2$ a felszíne.',
    missions: [
      mSlider('cube-flat', 'Terítsd ki teljesen (100%) a kockát síkbeli kereszt-testhálóvá!', (v) => v === 100),
      mSlider('cube-closed', 'Most csukd össze teljesen (0%) zárt 3D kockává, és forgasd körbe!', (v) => v === 0),
    ],
  },
  'cuboid-net-3d': {
    emoji: '📦',
    hookTitle: 'Müzlis doboz és csomagolópapír',
    story:
      'Mennyi csomagolópapír kell egy cipősdoboz becsomagolásához? Ha kihajtod a dobozt, rögtön látszik a **3 azonos színű téglalap-pár** (alul-felül, elöl-hátul, bal-jobb) — pontosan ez az $A = 2(ab+ac+bc)$ képlet!',
    missions: [
      mSlider('cub-flat', 'Hajtsd ki 100%-ra a téglatestet, és kattints a „Felül” gombra a 3 lappárhoz!', (v) => v === 100),
      mSlider('cub-closed', 'Csukd be 0%-ra zárt 3D dobozzá!', (v) => v === 0),
    ],
  },

  // ===== 7. ÉVFOLYAM (8) =====
  'triangle-inequality': {
    emoji: '🥢',
    hookTitle: 'Mikor ér össze két hurkapálca egy háromszöghöz?',
    story:
      'Próbálj 3 pálcából háromszöget kirakni: ha van egy 10 cm-es pálcád, de a másik kettő csak 3 cm és 4 cm, **egyszerűen nem érnek össze** ($3 + 4 < 10$)! Pont ezt mutatja a két kör metszéspontja.',
    missions: [
      mMove('ti-move', 'Húzd a pontokat addig, amíg a két kör találkozik vagy elválik egymástól!'),
      mStep('ti-step', 'Ellenőrizd az a + b > c feltételt az élő mérési sávon!'),
    ],
  },
  'polygon-angles': {
    emoji: '🕸️',
    hookTitle: 'Hány pókháló-szál (átló) húzható egy sokszögbe?',
    story:
      'Egy négyzetnek még csak 2 átlója van, egy ötszögnek 5 (ez adja a csillagot!), de egy tízszögben már 35 átló hálózza be a belsejét! A trükk: bármely sokszög felvágható háromszögekre!',
    missions: [
      mSlider('poly-8', 'Állítsd a csúszkával legalább nyolcszögre (n ≥ 8), és nézd meg az átlóhálót!', (v) => v >= 8),
      mSlider('poly-3', 'Vidd vissza háromszögre (n = 3) — hány átlója van?', (v) => v === 3),
    ],
  },
  'triangle-parallelogram-area': {
    emoji: '✂️',
    hookTitle: 'Vágd le a csücskét, és csúsztasd a másik oldalra!',
    story:
      'Miért nem kell új képletet magolni a paralelogrammához? Mert ha levágod a bal oldali kilógó háromszögét és átcsúsztatod jobbra, **egy sima téglalapot kapsz** ($a \\cdot m$)! A háromszög pedig pontosan ennek a **fele**!',
    missions: [
      mSlider('tp-morph', 'Csúsztasd az átdarabolás csúszkát 100%-ra, hogy pontos téglalappá álljon össze!', (v) => v === 100),
      mMove('tp-move', 'Mozgasd a D csúcsot vízszintesen — figyeld, hogy az m magasság és a terület marad!'),
    ],
  },
  'rhombus-deltoid-area': {
    emoji: '🪁',
    hookTitle: 'Papírsárkány keresztlécei és a téglalap fele',
    story:
      'Egy igazi papírsárkányt (deltoid) két egymásra merőleges fapálca ($e$ és $f$) feszít ki! Ha a sárkányt egy pont akkora téglalap alakú papírból vágod ki, a lehulló 4 sarokdarab együtt pont akkora, mint maga a sárkány — ezért $T = \\frac{e\\cdot f}{2}$!',
    missions: [
      {
        id: 'rd-rhombus',
        text: 'Húzd a B csúcsot pontosan középre, míg zöld „Rombusz (a = b)” feliratot nem kapsz!',
        check: (ctx) => ctx.measurements[0]?.value.includes('Rombusz') ?? false,
      },
      mSlider('rd-fold', 'Próbáld végig a 4 arany sarokháromszög kihajtását 0% és 100% között!'),
    ],
  },
  'quadrilaterals-area': {
    emoji: '🌉',
    hookTitle: 'Hídpillér és tetőcserép: a trapéz 180°-os trükkje',
    story:
      'A tető oldala, a virágcserép profilja vagy egy hídpillér gyakran **trapéz** alakú! Ha fejjel lefelé melléteszel még egy ugyanakkora trapézt (vagy megforgatod a felét $180^\\circ$-kal), rögtön ismerős paralelogrammát kapsz!',
    missions: [
      mSlider('quad-morph', 'Húzd végig az átdarabolás csúszkát 100%-ra!'),
      mMove('quad-move', 'Állítsd át a trapéz felső alapját a piros pont húzásával!'),
    ],
  },
  'thales-theorem': {
    emoji: '⚽',
    hookTitle: 'Focikapu és az ácsok 90°-os derékszög-trükkje',
    story:
      'Az ókori görög Thalész rájött: ha egy kör átmérője a focikapu két kapufája, akkor a félkörív **bármely pontjáról** pontosan $90^\\circ$-os szögben látod a kaput! Asztalosok ma is ezzel ellenőrzik a derékszöget.',
    missions: [
      mMove('th-move', 'Húzd végig a C pontot a félköríven — a csúcsszög végig 90,0° marad!'),
      mStep('th-step', 'Nézd meg a lépés-lejátszóval, hogyan bontja két egyenlő szárú háromszögre a sugár!'),
    ],
  },
  incircle: {
    emoji: '⛲',
    hookTitle: 'Hová építsünk szökőkutat egy háromszögletű parkba?',
    story:
      'Egy három utca által határolt háromszög alakú parkba szeretnénk a **lehető legnagyobb kör alakú szökőkutat** megépíteni úgy, hogy mindhárom járdát éppen érintse! Középpontját a 3 szögfelező adja meg.',
    missions: [
      mMove('inc-move', 'Alakítsd át a háromszöget — a beírt kör mindig tökéletesen érinti mind a 3 oldalt!'),
      mStep('inc-step', 'Ellenőrizd az élő sávon a T = r · s egyezést!'),
    ],
  },
  'circle-tangent': {
    emoji: '🎡',
    hookTitle: 'Parittyakő és biciklikerék-sár: merre repül el?',
    story:
      'Amikor egy körben pörgő parittyából elengeded a követ, vagy a vizes biciklikerékről leválik egy vízcsepp, pontosan az **érintő** irányába repül el — mindig $90^\\circ$-ban merőlegesen a sugárra!',
    missions: [
      mMove('ct-move', 'Húzd közelebb és távolabb a külső P pontot — figyeld a két egyenlő érintőszakaszt!'),
      mStep('ct-step', 'Nézd meg a lépéseknél, hogyan segít a Thalész-kör megtalálni a két érintési pontot!'),
    ],
  },

  // ===== 8. ÉVFOLYAM (8) =====
  'pythagoras-visual': {
    emoji: '📺',
    hookTitle: 'Hány colos a TV, és milyen hosszú a létra?',
    story:
      'A tévék és telefonok képernyőméretét (pl. 55 col) az átlójuk adja meg — ezt pontosan **Püthagorasz tétele** számolja ki a szélességből és magasságból! Nézd meg a csúszkával, hogyan ömlik bele a két kis négyzet a nagyba!',
    missions: [
      mSlider('pyth-morph', 'Csúsztasd az átdarabolás csúszkát 100%-ra, hogy a² és b² kitöltse c²-et!', (v) => v >= 95),
      mMove('pyth-move', 'Mozgasd a háromszög csúcsát — a² + b² minden állásban pontosan egyenlő c²-tel!'),
    ],
  },
  'circle-area-pi': {
    emoji: '🍕',
    hookTitle: 'Két 24 cm-es kis pizza vagy egy 32 cm-es nagy pizza?',
    story:
      'Sokan azt hiszik, két kis pizza több, de a **32 cm-es nagy pizza majdnem akkora**, mert a kör területe a sugár **négyzetével** nő ($r^2\\pi$)! Ha sok vékony pizzaszeletet egymásba fésülsz, majdnem téglalapot kapsz!',
    missions: [
      mSlider('pi-slices', 'Növeld a pizzaszeletek számát legalább 16-ra, hogy téglalappá simuljon!', (v) => v >= 16),
      mMove('pi-rad', 'Húzd a sugárpontot — figyeld, hogy a K / d arány mindig π ≈ 3,14 marad!'),
    ],
  },
  homothety: {
    emoji: '🔍',
    hookTitle: 'Fénymásoló és térkép: miért négyszereződik a terület?',
    story:
      'Ha egy képet a fénymásolón **kétszeresére** nagyítasz ($\\lambda = 2$), az oldalai kétszer olyan hosszúak lesznek, de **4-szer annyi festék** kell hozzá ($\\lambda^2 = 4$)! Ugyanez igaz a 2x-es pizzára és a makettekre is.',
    missions: [
      mSlider('hom-scale', 'Állítsd a nagyítási arányt csúszkával 2-szeresre vagy negatívra (fejjel lefelé)!'),
      mMove('hom-move', 'Mozgasd az O hasonlósági középpontot vagy a háromszög csúcsát!'),
    ],
  },
  'parallel-intercepts': {
    emoji: '📏',
    hookTitle: 'Hogyan vágj fel egy deszkát pontosan 5 egyenlő részre mérés nélkül?',
    story:
      'Képzeld el, hogy nincs vonalzón cm-beosztásod, mégis pontosan 5 vagy 7 egyforma részre kell osztanod egy szalagot! A **párhuzamos szelők tétele** egy segéd-félegyenessel hajszálpontosan megoldja!',
    missions: [
      mSlider('pi-parts', 'Állítsd át a csúszkával, hány egyenlő részre ossza a szakaszt!'),
      mMove('pi-move', 'Húzd el a végpontot, és figyeld, hogy az osztópontok aránya pontosan megmarad!'),
    ],
  },
  'solid-geometry-3d': {
    emoji: '🍦',
    hookTitle: 'Fagyitölcsér, gombóc és pohár: Arkhimédész 1 : 2 : 3 csodája',
    story:
      'Arkhimédész erre a felfedezésére volt a legbüszkébb — még a sírkövére is ezt vésette! Egy azonos sugarú és magasságú **fagyitölcsér (kúp)** + **gömb** együtt pontosan megtölt egy **henger alakú poharat** ($1 + 2 = 3$)!',
    missions: [
      mSlider('sg-slider', 'Állítsd át a csúszkával a sugarat, és ellenőrizd az 1 : 2 : 3 térfogatarányt!'),
      mStep('sg-step', 'Haladj végig mind a 3 lépésen a kúp–gömb–henger összehasonlításához!'),
    ],
  },
  'cuboid-diagonal-3d': {
    emoji: '🧳',
    hookTitle: 'Befér-e a hosszú esernyő vagy horgászbot a bőröndbe?',
    story:
      'Ha egy hosszú esernyőt akarsz betenni egy téglatest alakú bőröndbe, **átlósan, a sarkától az ellentétes felső sarokig** fér el a leghosszabb! Ez a **testátló ($D$)**, amit két Püthagorasz-tétellel számolunk ki.',
    missions: [
      mSlider('cd-height', 'Állítsd a téglatest magasságát a csúszkával legalább 5 cm-re!', (v) => v >= 5),
      mStep('cd-step', 'Forgasd el a 3D téglatestet, és nézd meg mind a 3 lépést!'),
    ],
  },
  'pyramid-net-3d': {
    emoji: '🏜️',
    hookTitle: 'Egyiptomi piramis mint 4-ágú papírcsillag',
    story:
      'Ha egy egyiptomi piramis (négyoldalú gúla) 4 háromszög oldalát lehajtod a homokba, gyönyörű **4-ágú csillag-testhálót** kapsz! Belül pedig ott rejtőzik egy 3–4–5-ös Püthagorasz-háromszög.',
    missions: [
      mSlider('pyr-flat', 'Nyisd szét 100%-ra a gúlát 4-ágú csillaghálóvá!', (v) => v === 100),
      mSlider('pyr-closed', 'Zárd be 0%-ra piramissá, és figyeld a belső 3–4–5 háromszöget!', (v) => v === 0),
    ],
  },
  'cylinder-cone-net-3d': {
    emoji: '🥫',
    hookTitle: 'Húzd le a konzervdoboz címkéjét!',
    story:
      'Ha óvatosan lehúzod egy üdítős vagy konzervdoboz papírcímkéjét és kiteríted az asztalra, meglepő módon egy **sima téglalapot** kapsz ($2r\\pi \\times m$)! Nézd meg élőben, ahogy a henger palástja nyúlás nélkül kigördül!',
    missions: [
      mSlider('cyl-flat', 'Gördítsd ki 100%-ra a hengerpalástot, hogy lásd a 2rπ × m téglalapot és a 2 kört!', (v) => v === 100),
      mSlider('cyl-closed', 'Tekerj vissza 0%-ra, hogy újra zárt 3D hengert kapj!', (v) => v === 0),
    ],
  },

  // ===== 9–10. ÉVFOLYAM (9) =====
  'altitude-leg-theorems': {
    emoji: '⛺',
    hookTitle: 'Sátorrúd magassága és a mértani közép',
    story:
      'Ha egy félkör alakú alagútban vagy sátorban az egyik oldaltól $p$, a másiktól $q$ méterre állítasz fel egy függőleges tartórudat, annak magassága pontosan $m = \\sqrt{p\\cdot q}$! Így szerkesztettek az ókori görögök négyzetgyököt körzővel!',
    missions: [
      mMove('alt-move', 'Húzd el a C csúcsot a Thalész-félkörön, és ellenőrizd: m² mindig egyenlő p · q-val!'),
      mStep('alt-step', 'Nézd meg a lépéseknél a befogótételt is (a² = c·q, b² = c·p)!'),
    ],
  },
  'inscribed-angle': {
    emoji: '🏟️',
    hookTitle: 'Focipálya lelátója és a látószög',
    story:
      'Egy kör alakú stadion lelátójának **bármely székéből** (a körív ugyanazon oldalán) pontosan ugyanolyan szögben látod a kaput — és ez a kerületi szög mindig pontosan **fele** a pálya közepéről mért középponti szögnek!',
    missions: [
      mMove('ia-move', 'Sétálj végig a C ponttal a köríven — a kerületi szög értéke végig mozdulatlan marad!'),
      mStep('ia-step', 'Hasonlítsd össze a β = 2α arányt különböző ívméreteknél!'),
    ],
  },
  'cyclic-tangential-quads': {
    emoji: '💍',
    hookTitle: 'Melyik négyszög fér bele pontosan egy gyűrűbe?',
    story:
      'Minden háromszög köré rajzolható kör, de négyszögből csak a kiválasztottak köré! A titkos belépőjegy a **húrnégyszögek** klubjába: a szemközti szögei összege pontosan $180^\\circ$!',
    missions: [
      mMove('cyc-move', 'Húzd a körön lévő csúcsokat — α + γ mindig 180,0° marad!'),
      mStep('cyc-step', 'Ellenőrizd a másik két szemközti szög összegét is (β + δ = 180°)!'),
    ],
  },
  'euler-line': {
    emoji: '⚖️',
    hookTitle: 'A háromszög egyensúlypontja és a 3 pont csodája',
    story:
      'Ha kivágsz egy kartonháromszöget és egy ceruza hegyén egyensúlyozod, az a **súlypont ($S$)**! Leonhard Euler felfedezte, hogy ez a pont a körülírt kör középpontjával ($O$) és a magasságponttal ($M$) **mindig egyetlen egyenesre esik**!',
    missions: [
      mMove('eul-move', 'Torzítsd el a háromszöget — az O, S és M pontok akkor sem lépnek le az arany egyenesről!'),
      mStep('eul-step', 'Ellenőrizd az SM / SO = 2,00 arányt!'),
    ],
  },
  'vectors-2d': {
    emoji: '⛵',
    hookTitle: 'Csónak a folyón: sodrás + evezés = vektorösszeadás',
    story:
      'Ha merőlegesen evezel át egy folyón, a víz sodrása oldalra visz — a valódi utadat a két **vektor összege** adja meg! Ha pedig a két vektor skaláris szorzata $0$, akkor pontosan merőlegesek egymásra.',
    missions: [
      mMove('vec-move', 'Húzd el a vektorok nyílhegyét, és próbálj pontosan 90°-os (a · b = 0) állást találni!'),
      mStep('vec-step', 'Nézd végig a paralelogramma-szabály és a skaláris szorzat lépéseit!'),
    ],
  },
  'golden-inner': {
    emoji: '🐚',
    hookTitle: 'A természet kedvenc aránya: φ ≈ 1,618',
    story:
      'Napraforgó magjai, görög templomok, festmények és a bankkártyád aránya mind az **aranymetszéshez** közelít! Egyetlen derékszögű háromszöggel és két körívvel máris meg tudod szerkeszteni.',
    missions: [
      mMove('gi-move', 'Húzd el az A vagy B végpontot — az AP / PB arány mindig 1,6180 marad!'),
      mStep('gi-step', 'Játszd le elölről a klasszikus körző-vonalzó szerkesztést!'),
    ],
  },
  'golden-rectangle': {
    emoji: '🌀',
    hookTitle: 'Csigaház és galaxisok arany spirálja',
    story:
      'Ha egy aranytéglalapból levágsz egy négyzetet, a maradék megint tökéletes aranytéglalap — a végtelenségig! Ha negyedkörökkel kötöd össze a sarkokat, megszületik a csigaházakból ismert **arany spirál**.',
    missions: [
      mSlider('gr-spiral', 'Növeld a csúszkával a spirál íveinek számát legalább 6-ra!', (v) => v >= 6),
      mMove('gr-move', 'Méretezd át a kiinduló négyzetet a piros ponttal!'),
    ],
  },
  'golden-pentagon': {
    emoji: '⭐',
    hookTitle: 'A csillag (pentagramma) titkos száma',
    story:
      'A szabályos ötszög belsejébe rajzolt ötágú csillag a püthagoreusok titkos jelképe volt — mert benne **minden egyes átló és oldal aránya pontosan az aranymetszés ($\\varphi$)**!',
    missions: [
      mMove('gp-move', 'Forgasd vagy nagyítsd a szabályos ötszöget — az átló/oldal arány mindig 1,618!'),
      mStep('gp-step', 'Nézd meg a lépéseknél a 36°–72°–72° aranyháromszögeket!'),
    ],
  },
  'golden-odom': {
    emoji: '🔺',
    hookTitle: 'Egy művész 1983-as meglepetés-felfedezése!',
    story:
      'George Odom szobrász egy szuper egyszerű trükköt talált: rajzolj egy szabályos háromszöget körbe, kösd össze két oldalának felezőpontját a kör széléig — és máris megkaptad az aranymetszést!',
    missions: [
      mMove('go-move', 'Forgasd vagy nagyítsd a kört — a külső és belső szakasz aránya mindig φ!'),
      mStep('go-step', 'Nézd végig a 3 egyszerű lépést!'),
    ],
  },

  // ===== 10–11. ÉVFOLYAM (4) =====
  'unit-circle-trig': {
    emoji: '🎡',
    hookTitle: 'Óriáskerék magassága: ez a szinusz!',
    story:
      'Ülj fel egy $1$ egység sugarú óriáskerékre! Ahogy forogsz körbe $0^\\circ$-tól $360^\\circ$-ig, a **függőleges magasságod pontosan $\\sin\\alpha$**, a vízszintes helyzeted pedig **$\\cos\\alpha$**!',
    missions: [
      mMove('uc-move', 'Forgasd körbe a P pontot az óriáskeréken a bal oldali (negatív cos α) oldalra!'),
      mStep('uc-step', 'Ellenőrizd, hogy sin²α + cos²α minden szögben pontosan 1,00!'),
    ],
  },
  'sine-rule': {
    emoji: '🛰️',
    hookTitle: 'Hogyan mérik meg egy elérhetetlen hegycsúcs távolságát?',
    story:
      'Ha a folyó egyik partjáról két pontból megméred egy távoli torony irányát (szögeit), a **szinusztétel** átkelés nélkül kiszámolja a pontos távolságot — sőt még a körülírt kör $2R$ átmérőjét is megadja!',
    missions: [
      mMove('sr-move', 'Húzd át a háromszög csúcsait — az a / sin α hányados végig megegyezik 2R-rel!'),
      mStep('sr-step', 'Nézd meg a lépéseknél a Thalész-háromszöges bizonyítást!'),
    ],
  },
  'cosine-rule': {
    emoji: '🧭',
    hookTitle: 'Túrázás iránytűvel: Püthagorasz felturbózva!',
    story:
      'Mész 4 km-t keletre, majd elfordulsz $60^\\circ$-kal és mész még 5 km-t — milyen messze vagy a kiindulóponttól? Mivel nem $90^\\circ$-ban fordultál, Püthagorasz helyett a **koszinusztétel** adja a pontos választ!',
    missions: [
      mMove('cr-move', 'Húzd a csúcsot úgy, hogy a szög 90° közelébe kerüljön — nézd meg, hogyan tűnik el a −2ab·cos γ tag!'),
      mStep('cr-step', 'Próbálj hegyes- és tompaszögű háromszöget is!'),
    ],
  },
  'trig-area-formula': {
    emoji: '⛳',
    hookTitle: 'Háromszög alakú telek területe magasságmérés nélkül',
    story:
      'Ha csak egy háromszög alakú kert két kerítésének hosszát ($a, b$) és a köztük lévő sarkot ($\\gamma$) tudod megmérni, a $T = \\frac{1}{2}ab\\sin\\gamma$ képlet azonnal megmondja a területét — és $90^\\circ$-nál a legnagyobb!',
    missions: [
      mMove('ta-move', 'Húzd a pontot, és figyeld, mikor lesz maximális a háromszög területe (γ = 90°)!'),
      mStep('ta-step', 'Nézd meg a magasság (m = b · sin γ) levezetését a lépéseknél!'),
    ],
  },

  // ===== 11–12. ÉVFOLYAM (4) =====
  'line-equation': {
    emoji: '📈',
    hookTitle: 'Hegymenet meredeksége és GPS útvonal',
    story:
      'Egy hegyi bicikliút meredeksége pontosan az egyenes $m$ **iránytangense** (hány métert emelkedsz 1 méter előrehaladás alatt), az $y$-tengelymetszet ($b$) pedig a rajtmagasságod!',
    missions: [
      mMove('le-move', 'Húzd át az egyenest emelkedőből (m > 0) lejtősbe (m < 0)!'),
      mStep('le-step', 'Figyeld, hogyan frissül egyszerre a meredekséges és a normálvektoros egyenlet!'),
    ],
  },
  'circle-equation': {
    emoji: '📡',
    hookTitle: 'Wi-Fi router hatótávolsága a térképen',
    story:
      'Ha egy Wi-Fi router vagy adótorony a $(u; v)$ koordinátán áll és $r$ méter a hatósugara, akkor pontosan a $(x - u)^2 + (y - v)^2 = r^2$ egyenlet rajzolja ki a lefedettségi kör szélét!',
    missions: [
      mMove('ce-move', 'Mozgasd el a kör középpontját vagy sugarát — figyeld, hogyan változnak az előjelek az egyenletben!'),
      mStep('ce-step', 'Nézd meg, hogyan jelenik meg a Püthagorasz-háromszög a kör bármely pontjához!'),
    ],
  },
  'conic-parabola': {
    emoji: '📡',
    hookTitle: 'Parabolaantenna és autó fényszórója',
    story:
      'Miért fókuszál minden parabolaantenna a közepén lévő vevőfejre ($F$)? Mert a parabola minden pontja **egyenlő távolságra van** a fókusztól ($F$) és a vezéregyenestől ($d$), így a párhuzamos sugarak mind egyetlen pontba verődnek vissza!',
    missions: [
      mMove('par-move', 'Húzd a parabola P pontját — a PF és PD távolságok végig pontosan egyenlők maradnak!'),
      mStep('par-step', 'Ellenőrizd a fókuszpont és vezéregyenes kapcsolatát a lépéseknél!'),
    ],
  },
  'conic-sections-3d': {
    emoji: '🔦',
    hookTitle: 'Zseblámpa fénykúpja a falon: 4 híres görbe egyetlen kúpból!',
    story:
      'Világíts egy zseblámpával a falra! Szemből **kört**, megdöntve **ellipszist**, még jobban megdöntve **parabolát**, a fal mellett elhúzva pedig **hiperbolát** látsz! Itt 3D-ben magad döntögetheted a metszősíkot.',
    missions: [
      {
        id: 'cs-circle',
        text: 'Állítsd a metszősík dőlésszögét 0°-ra, hogy tökéletes Kört kapj!',
        check: (ctx) => ctx.measurements[0]?.value === 'Kör',
      },
      {
        id: 'cs-hyperbola',
        text: 'Döntsd 60° fölé, hogy kétágú Hiperbola jelenjen meg mindkét kúpon!',
        check: (ctx) => ctx.measurements[0]?.value === 'Hiperbola',
      },
    ],
  },
}
