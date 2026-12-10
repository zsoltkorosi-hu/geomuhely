export type GlossaryCategoryId =
  | 'alapfogalmak'
  | 'szogek'
  | 'sikidomok'
  | 'haromszogek'
  | 'korok'
  | 'aranyok'
  | 'trigonometria'
  | 'koordinata'
  | 'testek3d'

export interface GlossaryCategoryMeta {
  id: GlossaryCategoryId
  label: string
  accent: 'gold' | 'blue' | 'emerald' | 'violet' | 'rose'
}

export const GLOSSARY_CATEGORIES: GlossaryCategoryMeta[] = [
  { id: 'alapfogalmak', label: 'Alapfogalmak', accent: 'gold' },
  { id: 'szogek', label: 'Szögek', accent: 'violet' },
  { id: 'sikidomok', label: 'Síkidomok (K, T)', accent: 'emerald' },
  { id: 'haromszogek', label: 'Háromszögek', accent: 'blue' },
  { id: 'korok', label: 'Körök', accent: 'violet' },
  { id: 'aranyok', label: 'Hasonlóság & Aranymetszés', accent: 'gold' },
  { id: 'trigonometria', label: 'Trigonometria', accent: 'rose' },
  { id: 'koordinata', label: 'Vektorok & Koordináta', accent: 'blue' },
  { id: 'testek3d', label: 'Testek & 3D', accent: 'rose' },
]

export interface GlossaryEntry {
  id: string
  term: string
  category: GlossaryCategoryId
  symbol?: string
  definition: string
  formula?: string
  /** Real lesson IDs in `LESSONS` that visually demonstrate this term or theorem */
  lessonIds: string[]
}

export const GLOSSARY_ENTRIES: GlossaryEntry[] = [
  // ===== 1. ALAPFOGALMAK =====
  {
    id: 'pont',
    term: 'Pont',
    category: 'alapfogalmak',
    symbol: 'A, B, P',
    definition:
      'A geometria legalapvetőbb, kiterjedés nélküli építőköve; csak helyzete van a síkban vagy a térben. Nagy nyomtatott betűkkel jelöljük.',
    lessonIds: ['points-lines-segments'],
  },
  {
    id: 'egyenes',
    term: 'Egyenes',
    category: 'alapfogalmak',
    symbol: 'e, f, AB',
    definition:
      'Mindkét irányban végtelen, egyenes vonal, amelynek **nincs végpontja**. Bármely két különböző pont pontosan egy egyenest határoz meg.',
    lessonIds: ['points-lines-segments', 'parallel-perpendicular-lines', 'line-equation'],
  },
  {
    id: 'felegyenes',
    term: 'Félegyenes',
    category: 'alapfogalmak',
    symbol: '[AB',
    definition:
      'Egy egyenesnek egy adott kezdőponttól ($A$) csak az **egyik irányba** végtelenül továbbhaladó része. Pontosan $1$ végpontja (kezdőpontja) van.',
    lessonIds: ['points-lines-segments', 'angles-and-types'],
  },
  {
    id: 'szakasz',
    term: 'Szakasz',
    category: 'alapfogalmak',
    symbol: 'AB, |AB|',
    definition:
      'Egy egyenes két pontja ($A$ és $B$) közé eső véges része. Pontosan **$2$ végpontja** és mérhető hossza ($|AB|$) van; két pont között a legrövidebb út.',
    lessonIds: ['points-lines-segments', 'perpendicular-bisector'],
  },
  {
    id: 'illeszkedes',
    term: 'Illeszkedés',
    category: 'alapfogalmak',
    symbol: 'P ∈ e',
    definition:
      'Ha egy $P$ pont rajta fekszik az $e$ egyenesen (vagyis távolsága az egyenestől $0$), akkor azt mondjuk, hogy $P$ illeszkedik $e$-re ($P \\in e$); ellenkező esetben $P \\notin e$.',
    formula: 'P \\in e \\iff d(P, e) = 0',
    lessonIds: ['points-lines-segments', 'line-equation'],
  },
  {
    id: 'parhuzamos-egyenesek',
    term: 'Párhuzamos egyenesek',
    category: 'alapfogalmak',
    symbol: 'e ∥ f',
    definition:
      'Egy síkban fekvő két különböző egyenes, amelyeknek **nincs közös pontjuk** ($e \\cap f = \\emptyset$), és távolságuk mindenütt állandó.',
    formula: 'e \\parallel f \\implies e \\cap f = \\emptyset',
    lessonIds: ['parallel-perpendicular-lines', 'angle-pairs', 'parallel-intercepts'],
  },
  {
    id: 'meroleges-egyenesek',
    term: 'Merőleges egyenesek',
    category: 'alapfogalmak',
    symbol: 'e ⊥ f',
    definition:
      'Két metsző egyenes, amelyek a metszéspontjuknál pontosan **$90^\\circ$-os derékszöget** zárnak be egymással.',
    formula: 'e \\perp f \\iff \\alpha = 90^\\circ',
    lessonIds: ['parallel-perpendicular-lines', 'perpendicular-bisector', 'vectors-2d'],
  },
  {
    id: 'tengelyes-tukrozes',
    term: 'Tengelyes tükrözés',
    category: 'alapfogalmak',
    symbol: 'P → P′',
    definition:
      'Egybevágósági (távolság- és szögtartó) transzformáció: egy $P$ pont $t$ tengelyre vonatkozó $P\'$ tükörképe úgy adódik, hogy $t$ merőlegesen felezi a $PP\'$ szakaszt.',
    lessonIds: ['axial-reflection', 'perpendicular-bisector'],
  },
  {
    id: 'szakaszfelezo-meroleges',
    term: 'Szakaszfelező merőleges',
    category: 'alapfogalmak',
    symbol: 'f ⊥ AB',
    definition:
      'Az $AB$ szakasz felezőpontján áthaladó, a szakaszra merőleges egyenes. Minden pontja **egyenlő távolságra** van $A$-tól és $B$-től ($|PA| = |PB|$).',
    formula: 'P \\in f \\iff |PA| = |PB|',
    lessonIds: ['perpendicular-bisector', 'euler-line'],
  },

  // ===== 2. SZÖGEK =====
  {
    id: 'szog-es-fajtai',
    term: 'Szög és fajtái (0°–360°)',
    category: 'szogek',
    symbol: '∠AOB = α',
    definition:
      'Egy közös $O$ csúcsból induló két félegyenes által közrezárt síkrész. Fajtái: **nullszög** ($0^\\circ$), **hegyesszög** ($0^\\circ\\text{–}90^\\circ$), **derékszög** ($90^\\circ$), **tompaszög** ($90^\\circ\\text{–}180^\\circ$), **egyenesszög** ($180^\\circ$), **homorúszög** ($180^\\circ\\text{–}360^\\circ$) és **teljesszög** ($360^\\circ$).',
    lessonIds: ['angles-and-types'],
  },
  {
    id: 'derekszog',
    term: 'Derékszög',
    category: 'szogek',
    symbol: '90°',
    definition:
      'A teljesszög negyedrésze, pontosan **$90^\\circ$**-os szög. Merőleges egyenesek zárják be, és egy kis sarokjellel (benne ponttal) jelöljük.',
    lessonIds: ['angles-and-types', 'parallel-perpendicular-lines', 'thales-theorem'],
  },
  {
    id: 'csucsszog-mellekszog',
    term: 'Csúcsszögek és mellékszögek',
    category: 'szogek',
    symbol: 'α + β = 180°',
    definition:
      'Két metsző egyenes szemközti szögei a **csúcsszögek** (mindig egyenlők: $\\alpha = \\gamma$); a szomszédos szögek a **mellékszögek** (összegük mindig $180^\\circ$).',
    formula: '\\alpha = \\gamma, \\qquad \\alpha + \\beta = 180^\\circ',
    lessonIds: ['angle-pairs'],
  },
  {
    id: 'valtoszog-egyallasu',
    term: 'Váltószögek és egyállású szögek',
    category: 'szogek',
    symbol: 'e ∥ f',
    definition:
      'Ha két párhuzamos egyenest egy harmadik (szelő) egyenes metsz, akkor az **egyállású szögek** és a **váltószögek** páronként egyenlők.',
    lessonIds: ['angle-pairs', 'triangle-angle-sum'],
  },
  {
    id: 'szogfelezo',
    term: 'Szögfelező',
    category: 'szogek',
    symbol: 'α/2',
    definition:
      'A szög csúcsából induló félegyenes, amely két egyenlő részre osztja a szöget. Minden pontja **egyenlő távolságra** van a szög két szárától.',
    lessonIds: ['angle-bisector', 'incircle'],
  },

  // ===== 3. SÍKIDOMOK (K, T) =====
  {
    id: 'sikidom-konvex-konkav',
    term: 'Konvex és konkáv (homorú) sokszög',
    category: 'sikidomok',
    symbol: '< 180° / > 180°',
    definition:
      'A **konvex** sokszög minden belső szöge kisebb $180^\\circ$-nál (minden átlója belül fut). A **konkáv** sokszögnek van $180^\\circ$-nál nagyobb, befelé ugró szöge és külső átlója.',
    lessonIds: ['plane-shapes-overview', 'polygon-angles'],
  },
  {
    id: 'kerulet-terulet',
    term: 'Kerület (K) és Terület (T)',
    category: 'sikidomok',
    symbol: 'K, T',
    definition:
      'A **kerület ($K$)** a síkidom határvonalának teljes hossza (hosszúságegység: cm, m). A **terület ($T$)** megmutatja, hány $1\\times 1$-es egységnégyzet fedi le a síkidomot (területegység: $\\text{cm}^2, \\text{m}^2$).',
    lessonIds: ['rectangle-square-area', 'triangle-parallelogram-area', 'circle-area-pi'],
  },
  {
    id: 'teglalap-negyzet',
    term: 'Téglalap és négyzet',
    category: 'sikidomok',
    symbol: 'T = a · b',
    definition:
      'A **téglalap** olyan négyszög, amelynek minden szöge derékszög ($90^\\circ$). A **négyzet** speciális téglalap, amelynek mind a $4$ oldala is egyenlő ($a = b$).',
    formula: 'K = 2(a+b), \\quad T = a\\cdot b \\qquad (\\text{négyzet: } K = 4a,\\; T = a^2)',
    lessonIds: ['rectangle-square-area', 'plane-shapes-overview'],
  },
  {
    id: 'paralelogramma',
    term: 'Paralelogramma',
    category: 'sikidomok',
    symbol: 'T = a · m',
    definition:
      'Olyan négyszög, amelynek **két-két szemközti oldala párhuzamos** (és egyenlő hosszú), átlói felezik egymást. Területe átdarabolással $a \\cdot m_a$.',
    formula: 'K = 2(a + b), \\qquad T = a \\cdot m_a',
    lessonIds: ['triangle-parallelogram-area', 'plane-shapes-overview'],
  },
  {
    id: 'rombusz-deltoid',
    term: 'Rombusz és deltoid',
    category: 'sikidomok',
    symbol: 'T = (e · f)/2',
    definition:
      'A **deltoid** szimmetrikus négyszög két-két egyenlő szomszédos oldallal; a **rombusz** minden oldala egyenlő ($a = b$). Mindkettő átlói **merőlegesek** ($e \\perp f$), így területük $\\frac{e \\cdot f}{2}$.',
    formula: 'T = \\frac{e \\cdot f}{2}, \\qquad K_{\\text{deltoid}} = 2(a+b), \\quad K_{\\text{rombusz}} = 4a',
    lessonIds: ['rhombus-deltoid-area', 'plane-shapes-overview'],
  },
  {
    id: 'trapez',
    term: 'Trapéz',
    category: 'sikidomok',
    symbol: 'a ∥ c',
    definition:
      'Olyan négyszög, amelynek van legalább egy pár **párhuzamos oldala** (alapok: $a$ és $c$). Területe a középvonal és a magasság szorzata.',
    formula: 'T = \\frac{a + c}{2} \\cdot m',
    lessonIds: ['quadrilaterals-area', 'plane-shapes-overview'],
  },
  {
    id: 'sokszogek-szogosszege',
    term: 'Sokszög belső szögei és átlói',
    category: 'sikidomok',
    symbol: '(n−2)·180°',
    definition:
      'Egy $n$-oldalú konvex sokszög $(n - 2)$ háromszögre bontható, így belső szögeinek összege $(n - 2) \\cdot 180^\\circ$, összes átlójának száma pedig $\\frac{n(n-3)}{2}$.',
    formula: 'S_n = (n - 2) \\cdot 180^\\circ, \\qquad d_n = \\frac{n(n - 3)}{2}',
    lessonIds: ['polygon-angles', 'regular-hexagon'],
  },

  // ===== 4. HÁROMSZÖGEK =====
  {
    id: 'haromszog-szogosszege',
    term: 'Háromszög belső szögeinek összege',
    category: 'haromszogek',
    symbol: 'α+β+γ = 180°',
    definition:
      'Minden euklideszi háromszög három belső szögének összege pontosan **$180^\\circ$** (egyenesszög), egy külső szög pedig a két nem mellette fekvő belső szög összegével egyenlő.',
    formula: '\\alpha + \\beta + \\gamma = 180^\\circ',
    lessonIds: ['triangle-angle-sum', 'plane-shapes-overview'],
  },
  {
    id: 'haromszog-egyenlotlenseg',
    term: 'Háromszög-egyenlőtlenség',
    category: 'haromszogek',
    symbol: 'a + b > c',
    definition:
      'Három szakaszból pontosan akkor szerkeszthető háromszög, ha **bármely két oldal összege szigorúan nagyobb** a harmadik oldalnál.',
    formula: 'a + b > c, \\qquad a + c > b, \\qquad b + c > a',
    lessonIds: ['triangle-inequality'],
  },
  {
    id: 'haromszog-terulete',
    term: 'Háromszög területe',
    category: 'haromszogek',
    symbol: 'T = (a·m)/2',
    definition:
      'Mivel minden háromszög egy paralelogramma fele, területe az alap és a hozzá tartozó magasság szorzatának fele (vagy trigonometrikusan $\\frac{1}{2}ab\\sin\\gamma$, illetve $r \\cdot s$).',
    formula: 'T = \\frac{a \\cdot m_a}{2} = \\frac{1}{2}ab\\sin\\gamma = r \\cdot s',
    lessonIds: ['triangle-parallelogram-area', 'trig-area-formula', 'incircle'],
  },
  {
    id: 'thalesz-tetel',
    term: 'Thalész-tétel',
    category: 'haromszogek',
    symbol: '∠ACB = 90°',
    definition:
      'Ha egy kör $AB$ átmérőjének két végpontját összekötjük a körvonal bármely (tőlük különböző) $C$ pontjával, akkor az $ABC$ háromszög **$C$-nél mindig derékszögű**.',
    formula: 'C \\in k(AB) \\implies \\angle ACB = 90^\\circ',
    lessonIds: ['thales-theorem', 'circle-tangent'],
  },
  {
    id: 'puthagorasz-tetel',
    term: 'Püthagorasz-tétel',
    category: 'haromszogek',
    symbol: 'a² + b² = c²',
    definition:
      'Bármely derékszögű háromszögben a két befogó ($a, b$) négyzetének összege egyenlő az átfogó ($c$) négyzetével.',
    formula: 'a^2 + b^2 = c^2',
    lessonIds: ['pythagoras-visual', 'cuboid-diagonal-3d', 'altitude-leg-theorems'],
  },
  {
    id: 'magassag-befogotetel',
    term: 'Magasságtétel és befogótétel',
    category: 'haromszogek',
    symbol: 'm² = p · q',
    definition:
      'Derékszögű háromszögben az átfogóhoz tartozó magasság ($m$) a két átfogó-szelet ($p, q$) mértani közepe; egy befogó pedig az átfogó és a hozzá tartozó szelet mértani közepe.',
    formula: 'm^2 = p \\cdot q, \\qquad a^2 = c \\cdot q, \\qquad b^2 = c \\cdot p',
    lessonIds: ['altitude-leg-theorems'],
  },
  {
    id: 'beirt-kor',
    term: 'Háromszög beírt köre',
    category: 'haromszogek',
    symbol: 'T = r · s',
    definition:
      'A háromszög mindhárom oldalát belülről érintő kör. Középpontja ($I$) a három belső **szögfelező** metszéspontja, sugara $r = T / s$ (ahol $s$ a félkerület).',
    formula: 'T = r \\cdot s, \\qquad s = \\frac{a + b + c}{2}',
    lessonIds: ['incircle', 'angle-bisector'],
  },
  {
    id: 'euler-egyenes',
    term: 'Nevezetes pontok (S, O, M) és Euler-egyenes',
    category: 'haromszogek',
    symbol: 'SM = 2 · SO',
    definition:
      'Minden háromszögben a körülírt kör középpontja ($O$), a súlypont ($S$) és a magasságpont ($M$) egyetlen egyenesre (az **Euler-egyenesre**) esik, és $S$ harmadolja az $OM$ szakaszt.',
    formula: '|SM| = 2 \\cdot |SO|',
    lessonIds: ['euler-line'],
  },

  // ===== 5. KÖRÖK =====
  {
    id: 'kor-pi',
    term: 'Kör, sugár, átmérő és Pi (π)',
    category: 'korok',
    symbol: 'π ≈ 3,14159',
    definition:
      'A körvonal az $O$ középponttól $r$ (sugár) távolságra lévő pontok halmaza ($d = 2r$). Minden kör kerületének és átmérőjének aránya a $\\pi$ állandó.',
    formula: 'K = 2r\\pi = d\\pi, \\qquad T = r^2\\pi',
    lessonIds: ['circle-area-pi', 'plane-shapes-overview'],
  },
  {
    id: 'kor-erinto',
    term: 'Kör érintője',
    category: 'korok',
    symbol: 'e ⊥ r',
    definition:
      'Olyan egyenes, amelynek a körrel pontosan **$1$ közös pontja** (érintési pont) van. Az érintő az érintési pontba húzott sugárra mindig merőleges.',
    lessonIds: ['circle-tangent', 'thales-theorem'],
  },
  {
    id: 'keruleti-kozepponti-szog',
    term: 'Kerületi és középponti szög tétele',
    category: 'korok',
    symbol: 'β = 2α',
    definition:
      'Egy körben az ugyanazon körívhez tartozó **középponti szög** ($\\beta$) mindig pontosan **kétszerese** a **kerületi szögnek** ($\\alpha$).',
    formula: '\\beta = 2\\alpha',
    lessonIds: ['inscribed-angle', 'sine-rule'],
  },
  {
    id: 'hurnegyszog',
    term: 'Húrnégyszög és érintőnégyszög',
    category: 'korok',
    symbol: 'α + γ = 180°',
    definition:
      'A **húrnégyszög** köré kör írható (szemközti szögei kiegészítik egymást: $\\alpha + \\gamma = 180^\\circ$). Az **érintőnégyszögbe** kör írható (szemközti oldalainak összege egyenlő: $a + c = b + d$).',
    formula: '\\alpha + \\gamma = 180^\\circ \\; (\\text{húr}), \\qquad a + c = b + d \\; (\\text{érintő})',
    lessonIds: ['cyclic-tangential-quads'],
  },

  // ===== 6. HASONLÓSÁG ÉS ARANYMETSZÉS =====
  {
    id: 'kozeppontos-hasonlosag',
    term: 'Középpontos hasonlóság',
    category: 'aranyok',
    symbol: 'λ, λ²',
    definition:
      'Egy $O$ középpontból $\\lambda$ arányban végzett nagyítás vagy kicsinyítés: a szögek változatlanok, a hosszak $|\\lambda|$-szorosára, míg a **területek $\\lambda^2$-szeresére** változnak!',
    formula: 'a\' = |\\lambda| \\cdot a, \\qquad T\' = \\lambda^2 \\cdot T',
    lessonIds: ['homothety'],
  },
  {
    id: 'parhuzamos-szelok',
    term: 'Párhuzamos szelők tétele',
    category: 'aranyok',
    symbol: 'a₁ / a₂ = b₁ / b₂',
    definition:
      'Ha egy szög szárait párhuzamos egyenesekkel metsszük el, akkor az egyik száron keletkező szakaszok aránya egyenlő a másik száron keletkező megfelelő szakaszok arányával.',
    lessonIds: ['parallel-intercepts'],
  },
  {
    id: 'aranymetszes',
    term: 'Aranymetszés (φ)',
    category: 'aranyok',
    symbol: 'φ ≈ 1,618',
    definition:
      'Egy szakasz olyan felosztása $a$ (hosszabb) és $b$ (rövidebb) részre, ahol a teljes szakasz úgy aránylik a hosszabbhoz, mint a hosszabb a rövidebbhez.',
    formula: '\\frac{a + b}{a} = \\frac{a}{b} = \\varphi = \\frac{1 + \\sqrt{5}}{2} \\approx 1{,}6180',
    lessonIds: ['golden-inner', 'golden-rectangle', 'golden-pentagon', 'golden-odom'],
  },

  // ===== 7. TRIGONOMETRIA =====
  {
    id: 'egysegkor-szogfuggvenyek',
    term: 'Egységkör és szögfüggvények (sin, cos, tan)',
    category: 'trigonometria',
    symbol: 'sin²α + cos²α = 1',
    definition:
      'Az origó középpontú, $r = 1$ sugarú körön az $\\alpha$ forgásszöghöz tartozó $P$ pont koordinátái $(\\cos\\alpha,\\; \\sin\\alpha)$, meredeksége pedig $\\tan\\alpha = \\frac{\\sin\\alpha}{\\cos\\alpha}$.',
    formula: 'P(\\cos\\alpha,\\; \\sin\\alpha), \\qquad \\sin^2\\alpha + \\cos^2\\alpha = 1',
    lessonIds: ['unit-circle-trig'],
  },
  {
    id: 'szinusztetel',
    term: 'Szinusztétel',
    category: 'trigonometria',
    symbol: 'a / sin α = 2R',
    definition:
      'Bármely háromszögben egy oldal és a vele szemközti szög szinuszának hányadosa állandó, és megegyezik a köré írt kör átmérőjével ($2R$).',
    formula: '\\frac{a}{\\sin\\alpha} = \\frac{b}{\\sin\\beta} = \\frac{c}{\\sin\\gamma} = 2R',
    lessonIds: ['sine-rule'],
  },
  {
    id: 'koszinusztetel',
    term: 'Koszinusztétel',
    category: 'trigonometria',
    symbol: 'c² = a²+b²−2ab cos γ',
    definition:
      'A Püthagorasz-tétel általánosítása tetszőleges háromszögekre: két oldal és a közbezárt szög alapján adja meg a harmadik oldalt ($\\gamma = 90^\\circ$ esetén $\\cos 90^\\circ = 0$).',
    formula: 'c^2 = a^2 + b^2 - 2ab\\cos\\gamma',
    lessonIds: ['cosine-rule'],
  },

  // ===== 8. VEKTOROK & KOORDINÁTA =====
  {
    id: 'vektor-skalaris',
    term: 'Vektor és skaláris szorzat',
    category: 'koordinata',
    symbol: 'a · b = 0 ⇔ a ⊥ b',
    definition:
      'A **vektor** irányított szakasz (hossza és iránya van). Két vektor skaláris szorzata $\\vec{a}\\cdot\\vec{b} = a_x b_x + a_y b_y = |\\vec{a}||\\vec{b}|\\cos\\varphi$; pontosan akkor $0$, ha merőlegesek.',
    formula: '\\vec{a}\\cdot\\vec{b} = a_x b_x + a_y b_y = 0 \\iff \\vec{a} \\perp \\vec{b}',
    lessonIds: ['vectors-2d'],
  },
  {
    id: 'egyenes-egyenlete',
    term: 'Egyenes egyenlete',
    category: 'koordinata',
    symbol: 'y = mx + b',
    definition:
      'A koordinátasíkon egy egyenes megadható normálvektoros ($Ax + By = C$) vagy iránytangenses / meredekséges ($y = mx + b$) egyenlettel.',
    formula: 'A(x - x_0) + B(y - y_0) = 0, \\qquad y = mx + b',
    lessonIds: ['line-equation'],
  },
  {
    id: 'kor-egyenlete',
    term: 'Kör egyenlete',
    category: 'koordinata',
    symbol: '(x−u)²+(y−v)² = r²',
    definition:
      'A $K(u; v)$ középpontú, $r$ sugarú kör összes $(x; y)$ pontjának egyenlete a Püthagorasz-tétel koordinátás alakja.',
    formula: '(x - u)^2 + (y - v)^2 = r^2',
    lessonIds: ['circle-equation'],
  },
  {
    id: 'parabola-kupszeletek',
    term: 'Parabola és kúpszeletek',
    category: 'koordinata',
    symbol: 'PF = PD',
    definition:
      'A **parabola** azon pontok halmaza, amelyek az $F$ fókusztól és a $d$ vezéregyenestől egyenlő távolságra vannak. Térben egy kettős kúp síkmetszetei adják a **kört, ellipszist, parabolát és hiperbolát**.',
    lessonIds: ['conic-parabola', 'conic-sections-3d'],
  },

  // ===== 9. TESTEK & 3D =====
  {
    id: 'felszin-terfogat-testhalo',
    term: 'Felszín (A), Térfogat (V) és Testháló',
    category: 'testek3d',
    symbol: 'A, V',
    definition:
      'A **felszín ($A$)** a testet határoló összes lap területének összege (a síkba kiterített **testháló** területe!). A **térfogat ($V$)** a test által elfoglalt tér nagysága ($\\text{cm}^3, \\text{m}^3$).',
    lessonIds: ['cube-net-3d', 'cuboid-net-3d', 'pyramid-net-3d', 'cylinder-cone-net-3d'],
  },
  {
    id: 'kocka-euler-polieder',
    term: 'Kocka és Euler-féle poliédertétel',
    category: 'testek3d',
    symbol: 'c − é + l = 2',
    definition:
      'A kockát $6$ egybevágó négyzetlap határolja ($A = 6a^2$, $V = a^3$). Minden konvex poliéderre igaz az Euler-tétel: a csúcsok ($c$), élek ($\\text{é}$) és lapok ($l$) számára $c - \\text{é} + l = 2$.',
    formula: 'A = 6a^2, \\qquad V = a^3, \\qquad c - \\text{é} + l = 8 - 12 + 6 = 2',
    lessonIds: ['cube-net-3d'],
  },
  {
    id: 'teglatest-testatlo',
    term: 'Téglatest és testátló (D)',
    category: 'testek3d',
    symbol: 'D = √(a²+b²+c²)',
    definition:
      'Hat téglalaplap (3 szemközti pár) által határolt test. Testátlója a két szemközti csúcsot összekötő belső szakasz, amely kétszeres Püthagorasz-tétellel adódik.',
    formula: 'A = 2(ab + ac + bc), \\quad V = abc, \\quad D = \\sqrt{a^2 + b^2 + c^2}',
    lessonIds: ['cuboid-net-3d', 'cuboid-diagonal-3d'],
  },
  {
    id: 'gula',
    term: 'Szabályos négyoldalú gúla',
    category: 'testek3d',
    symbol: 'V = a²m / 3',
    definition:
      'Négyzet alaplapból és $4$ egybevágó egyenlő szárú háromszög oldallapból álló poliéder (kiterítve 4-ágú csillagháló). Oldallap-magassága $m_o = \\sqrt{(a/2)^2 + m^2}$.',
    formula: 'A = a^2 + 2am_o, \\qquad V = \\frac{T_a \\cdot m}{3} = \\frac{a^2 m}{3}',
    lessonIds: ['pyramid-net-3d'],
  },
  {
    id: 'henger-kup-gomb',
    term: 'Henger, kúp, gömb és Arkhimédész-tétel',
    category: 'testek3d',
    symbol: '1 : 2 : 3',
    definition:
      'A henger palástja kiterítve $2r\\pi \\times m$ téglalap ($A = 2r\\pi(r+m)$, $V = r^2\\pi m$). Azonos $r$ sugarú és $2r$ magasságú **kúp, gömb és henger** térfogatának aránya pontosan **$1 : 2 : 3$**!',
    formula: 'V_{\\text{kúp}} : V_{\\text{gömb}} : V_{\\text{henger}} = 1 : 2 : 3',
    lessonIds: ['cylinder-cone-net-3d', 'solid-geometry-3d'],
  },
]
