# GeoMűhely — Fejlesztői Dokumentáció

> **Projekt:** GeoMűhely — Magyar NAT 2020 szerinti interaktív geometriai webalkalmazás (5–12. évfolyam) + dinamikus körző-vonalzó szerkesztő homokozó  
> **Gyökérkönyvtár:** `c:\Work\AI\geomuhely`  
> **Utolsó frissítés:** 2026-11-25  
> **Aktuális verzió:** `v2.7.0`  
> **Részletes architektúra és Mermaid diagramok:** [ARCHITEKTURA_ES_TECHNOLOGIAK.md](./ARCHITEKTURA_ES_TECHNOLOGIAK.md)  
> **Matematikai modell és algoritmusok (Lektori dokumentáció):** [MATEMATIKAI_MODELL_ES_ALGORITMUSOK.md](./MATEMATIKAI_MODELL_ES_ALGORITMUSOK.md)

---

## 1. Technológiai stack

| Réteg | Technológia | Megjegyzés |
| --- | --- | --- |
| Keretrendszer | React 19 + TypeScript 7 | Szigorú típusosság, deklaratív geometriai modell |
| Build & Dev | Vite 8 (`@vitejs/plugin-react`) | Gyors HMR, `tsc -b && vite build` |
| Stílus | Tailwind CSS v4 (`@tailwindcss/vite`) | Világos „rajzlap” és sötét „műhely” téma |
| Matematikai képletek | KaTeX (`katex`) | Inline és display LaTeX renderelés hibamentes fallbackkel |
| Ikonok | `lucide-react` | Egységes geometriai és kezelőfelületi ikonkészlet |
| Rajzolómotor | Egyedi 2D vektoros SVG motor | Nincs külső canvas függőség, tűéles skálázás és natív `getScreenCTM()` koordináta-leképezés |
| Export | Önálló SVG szerializálás + `jspdf` | Minden lecke és a homokozó is exportálható önálló `.svg` és nyomtatható A4 fekvő `.pdf` ábralapként |
| Állapotmegőrzés | `localStorage` + URL hash (`#home`, `#sandbox`, `#<lessonId>`) | Kvíz-teljesítések és téma mentése |

### Futtatási parancsok

```powershell
cd c:\Work\AI\geomuhely
npm install
npm run dev      # Fejlesztői szerver (alapértelmezett: http://localhost:5173)
npm test         # Vitest matematikai és solver unit tesztek (src/engine/__tests__)
npm run build    # TypeScript ellenőrzés (tsc -b) + production bundle (dist/)
npm run preview  # Elkészült production build helyi előnézete
```

---

## 2. Projektstruktúra és architektúra

```text
geomuhely/
├── docs/
│   ├── FEJLESZTOI_DOKUMENTACIO.md   # Ez a dokumentum (műszaki referencia + fejlesztési napló)
│   └── FELHASZNALOI_UTMUTATO.md     # Diákoknak és tanároknak szóló használati útmutató
├── public/
│   └── favicon.svg                  # Geometriai embléma
├── src/
│   ├── types/
│   │   └── geometry.ts              # Vec2, SceneElement, Lesson, Category, CurriculumInfo típusok
│   ├── geometry/
│   │   ├── math.ts                  # 2D euklideszi műveletek (metszéspontok, forgatás, ív, nevezetes pontok)
│   │   └── sandboxEngine.ts         # Parametrikus függőségi gráf motor a Szerkesztő Homokozóhoz
│   ├── data/
│   │   ├── categories.ts            # NAT 2020 szerinti 6 évfolyamcsoport (Ált. isk. 5–8., Középisk. 9–12.)
│   │   ├── curriculumMap.ts         # Központi NAT besorolás (évfolyam, vizsgaszint, módszertan, előzmények)
│   │   └── lessons/
│   │       ├── index.ts             # 33 lecke egyesítése, NAT metaadatok ráillesztése és rendezése
│   │       ├── natPrimary567.ts     # 5–7. évf.: Szögpárok, Tükrözés, Háromszög-egyenlőtlenség, Sokszögek, Trapéz átdarabolás
│   │       ├── natPrimary8.ts       # 8. évf.: Kör területe (π), Középpontos hasonlóság (λ), 3D Térgeometria (henger/gömb/kúp)
│   │       ├── natHigh910.ts        # 9–10. évf.: Magasság-/befogótétel, Húrnégyszögek, Vektorok & skaláris szorzat
│   │       ├── natHigh1112.ts       # 10–12. évf.: Egységkör, ½ab·sinγ, Egyenes egyenlete, Parabola
│   │       ├── natBookends.ts       # 5–6. évf. (Háromszög szögösszege) és 11–12. évf. (Kör egyenlete)
│   │       ├── goldenRatio.ts       # Aranymetszés — 4 szerkesztési módszer
│   │       ├── triangles.ts         # Püthagorasz-átdarabolás, Thalész-tétel, Euler-egyenes
│   │       ├── extraCore.ts         # Szögfelező szerkesztése, Háromszög beírt köre
│   │       ├── circlesAndConstructions.ts # Kerületi/középponti szög, Érintő, Felezőmerőleges, Hatszög
│   │       ├── similarity.ts        # Párhuzamos szelők tétele és n-részre osztás
│   │       └── trigonometry.ts      # Szinusztétel (2R), Koszinusztétel
│   ├── components/
│   │   ├── GeometryCanvas.tsx       # Deklaratív interaktív SVG rajztábla (leckék + előnézeti kártyák)
│   │   ├── LessonWorkspace.tsx      # Lecke nézet (eszköztár, lejátszó, mérések, bizonyítás, kvíz)
│   │   ├── SandboxWorkspace.tsx     # Dinamikus körző-vonalzó szerkesztő homokozó UI
│   │   ├── HomeView.tsx             # NAT 5–12. évfolyamos tantervi térkép élő SVG kártyákkal
│   │   ├── Sidebar.tsx              # Kétfokozatú, kereshető navigációs menü + mobil fiók
│   │   └── MathText.tsx             # KaTeX inline/display komponensek (`MathBlock`, `RichMathText`)
│   ├── utils/
│   │   └── exportDiagram.ts         # Önálló SVG és nagyfelbontású A4 fekvő PDF ábralap exportáló (jsPDF)
│   ├── App.tsx                      # Hash-alapú nézetkezelés, téma és haladás perzisztencia
│   └── index.css                    # Tailwind v4, SVG rajzolási animációk, érintésbarát csúszkák
└── vite.config.ts
```

---

## 3. Kulcsfontosságú alrendszerek

### 3.1. Deklaratív geometriai jelenetmotor (`GeometryCanvas.tsx` & `math.ts`)
- Minden lecke egy tiszta `buildScene(pts, extraValue)` függvényen keresztül állítja elő a `SceneElement[]` (poligon, szakasz, egyenes/félegyenes, kör, körív, derékszögjel, szögív, pont, szöveg) és `Measurement[]` listákat.
- A rétegrend (`renderOrder`) garantálja, hogy a kitöltött poligonok hátul, a segédvonalak és fő szakaszok középen, a húzható vezérlőpontok pedig mindig legfelül jelenjenek meg.
- **Képernyő-koordináta leképezés:** `svg.getScreenCTM().inverse()` mátrix-transzformációval történik, így `preserveAspectRatio="xMidYMid meet"` (letterboxing) mellett is `0 px` a kurzor-eltérés minden képernyőarányon.
- **Érintőképernyős ergonómia:**
  - `r = 38` SVG-egységű láthatatlan érintési célfelület a húzható pontokon.
  - `pointerType === 'touch'` esetén aktív szaggatott **touch halo** gyűrű jelenik meg a pont körül.
  - `touch-action: none` és `preventDefault()` gátolja a véletlen oldal-görgetést húzás közben.

### 3.2. Parametrikus függőségi gráf — Szerkesztő Homokozó (`sandboxEngine.ts` & `SandboxWorkspace.tsx`)
- A szerkesztett objektumok (`freePoint`, `midpoint`, `intersection`, `segment`, `line`, `perpLine`, `circle`, `angle`) topologikus sorrendben tárolódnak.
- A `resolveSandbox(objects)` egyetlen előrefutással újraszámolja az összes függő pontot, görbét, szöget és az összes görbepár közötti **élő metszéspontot** (egyenes–egyenes, egyenes–kör, kör–kör, szakasz-határ ellenőrzéssel).
- A `removeObjectCascade(objects, targetId)` bármely elem törlésekor tranzitívan eltávolítja a rá épülő függő objektumokat.
- **Érintéshez alkalmazkodó illesztés:** `isTouch` esetén megnövelt sugárral tapad pontokra (`32` vs `16`), metszéspontokra (`28` vs `14`), és görbékre (`24` vs `13`).
- **Látható szabad metszéspontok:** rajzoló eszközök használatakor minden még nem lefoglalt metszéspontnál szaggatott arany célgyűrű jelenik meg, így mobil/tablet nézetben (hover nélkül) is könnyen megérinthetők.
- **Automatikus aranymetszés-detektor:** a megszerkesztett szakaszpárok hosszarányából felismeri, ha két szakasz aránya $\approx 1{,}618$ ($\pm 0{,}015$), és jelvényt jelenít meg.

### 3.3. NAT 2020 tantervi architektúra (`categories.ts` & `curriculumMap.ts`)
- A leckék tantervi besorolása egyetlen központi táblában (`NAT_CURRICULUM_MAP`) van karbantartva:
  - `stage`: `'altalanos'` (5–8. évf.) vagy `'kozepiskola'` (9–12. évf.)
  - `categoryId`: `grade-5-6`, `grade-7`, `grade-8`, `grade-9-10`, `grade-10-11`, `grade-11-12`
  - `order`: tantervi sorrend (1–18), amely meghatározza az „Előző / Következő lecke” láncot is
  - `curriculum`: `gradeLabel`, `natFocus`, `examTag`, `prerequisiteIds`

### 3.4. Új lecke hozzáadása
1. Definiálj egy új `Lesson` objektumot a megfelelő `src/data/lessons/*.ts` fájlban.
2. Add hozzá a `RAW_LESSONS` tömbhöz a `src/data/lessons/index.ts` fájlban.
3. Vedd fel a NAT besorolását a `src/data/curriculumMap.ts` fájlba (`categoryId`, `order`, `curriculum`).
4. Frissítsd a `CATEGORIES` megfelelő `badge` darabszámát a `src/data/categories.ts`-ben.
5. Futtasd az `npm run build` ellenőrzést, és frissítsd a `docs/` dokumentációkat!

---

## 4. Fejlesztési napló (Changelog)

### `v2.7.0` — Játékos tanulás 2. kör: Játéksarok (`#games`) 3 mini-játékkal és 6 Felfedező Jelvénnyel (2026-12-13)
- **`src/data/gamesData.ts` & `src/components/GamesView.tsx` (Lazy-loaded `#games` modul):**
  - **1. Szög-saccoló bajnokság:** 5 körös, $5^\circ\text{–}355^\circ$ SVG szög-becslő játék azonnali vizuális összehasonlító vonallal és pontozással (`scoreAngleGuess`, max. 500 pont + rekordmentés).
  - **2. „Ki vagyok én?” Alakzat-nyomozó:** 10 geometriai rejtély 3 fokozatosan kérhető nyommal (100 / 70 / 45 pont) és közvetlen *„Nézd meg a leckében”* ugrógombbal.
  - **3. Tippelj, mielőtt kihajtod! (Testháló-kitaláló 2D → 3D):** 6 vektoros 2D kiterített testháló-rejtvény (kocka, téglatest, négyoldalú gúla, henger, háromoldalú hasáb, tetraéder) *„Próbáld ki 3D-ben!”* linkkel.
  - **6 gyűjthető Felfedező Jelvény (`EXPLORER_BADGES`):** *Alapok Felfedezője, Szögvadász, Területmester, 3D Építész, Aranymetsző, Geometria Bajnok* — a teljesített leckék, küldetések és játékrekordok alapján automatikusan kioldva.
- **`progressStorage.ts`, `App.tsx`, `Sidebar.tsx`, `HomeView.tsx`:** Szanitizált `geomuhely-games-v1` rekordmentés (`sanitizeGameStats`), `#games` lazy útvonal, *Játéksarok* menüpont jelvény-számlálóval (`🏆 x/6`) és kezdőlap gyorsgomb.
- **Vitest tesztek:** 24 automatizált unit teszt (szög-saccoló pontozás, nyomozó/testháló link-integritás, jelvény-számítás és rekord-szanitizálás).

### `v2.6.0` — Játékos tanulás 1. kör: Hétköznapi sztori-kártyák és élő, automatikusan ellenőrzött küldetések mind a 46 leckéhez (2026-12-13)
- **`src/data/playfulGuides.ts` (46 hétköznapi sztori + ~93 élő interaktív küldetés):**
  - Minden egyes leckéhez közérthető, gyerekek világából vett valós életbeli felvezető példa (*„Hol látod a való életben?”* — pizzaszelet, kutyafuttató-kerítés, lézerpointer, konzervcímke, piramis, Wi-Fi hatótáv, zseblámpa fénykúpja stb.) és valós idejű `check(ctx)` predikátumokkal figyelt *„Próbáld ki az ábrán!”* küldetések.
- **`src/components/LessonPlayfulCard.tsx` & `LessonWorkspace.tsx`:**
  - Kéthasábos játékos kártya a rajztábla fölött, amely pont-húzás (`hasMovedPoint`), csúszka-mozgatás (`hasMovedSlider`), élő mérések és lépés-lejátszás alapján azonnal kipipálja a teljesített küldetéseket és csillaggal jelzi a kész állapotot (*„Küldetés kész!”*).
- **`src/services/storage/progressStorage.ts` & `App.tsx`:**
  - Új `geomuhely-missions-v1` `localStorage` kulcs (`sanitizeCompletedMissions` regex-validálással) és integrálás a GDPR `clearAllLocalData()` törlésbe.
- **Vitest tesztek:** 22 automatizált unit teszt (mind a 46 lecke sztori/küldetés lefedettsége, élő predikátumok és tároló-szanitizálás).

### `v2.5.1` — Cloudflare Workers Static Assets (`wrangler.jsonc`) és `.node-version` automatikus GitHub buildhez (2026-12-10)
- **`wrangler.jsonc` & `.node-version`:**
  - Hozzáadva a Cloudflare Workers Static Assets konfiguráció (`name: "geomuhely"`, `compatibility_date: "2026-12-10"`, `assets: { directory: "./dist", not_found_handling: "single-page-application" }`, `observability.enabled` és `observability.traces.enabled`), valamint a `.node-version` (`22`) a Cloudflare Workers Builds automatikus `main` push → `npm run build` → `npx wrangler deploy` folyamatához.
  - Helyi `wrangler` `devDependency` hozzáadva a reprodukálható buildhez és `--dry-run` validáláshoz.

### `v2.5.0` — Interaktív Fogalomgyűjtemény és Definíciók (`#glossary`) közvetlen lecke-navigációval (2026-11-25)
- **`src/data/glossary.ts` (48 kulcsfogalom 9 témakörben):**
  - Teljes NAT 4–12. évfolyamos geometriai fogalomtár definíciókkal, matematikai jelölésekkel (`symbol`), KaTeX képletekkel (`formula`) és közvetlen `lessonIds` kereszthivatkozásokkal mind a 46 interaktív leckére.
- **`src/components/GlossaryView.tsx` (Lazy-loaded `#glossary` nézet):**
  - Azonnali teljes szöveges kereső (fogalom, jelölés, definíció és kapcsolódó lecke-címek között), 9 témakör-szűrő és magyar A–Z gyorsbetűs sáv.
  - Minden definíció-kártyán kattintható **Interaktív lecke** ugrógombok (3D jelvénnyel és teljesítési pipával), amelyek közvetlenül a vonatkozó tételhez / animált ábrához navigálnak.
- **`App.tsx`, `Sidebar.tsx`, `HomeView.tsx`:** Lazy-loaded `#glossary` útvonal, kiemelt *Fogalomgyűjtemény* menüpont darabszámmal az oldalsávban és gyorsgomb a kezdőlap fejlécében.
- **Vitest tesztek:** 20 automatizált unit teszt (referenciális integritás-teszt: minden fogalom egyedi azonosítójú, minden `lessonId` valós leckére mutat, és nincs elszabadult `\b`/`\t` LaTeX escape).

### `v2.4.0` — Bevezető modul: Geometriai alapfogalmak (42 → 46 lecke) (2026-11-25)
- **`src/data/lessons/natIntroFoundations.ts` (4 új interaktív bevezető lecke):**
  - `points-lines-segments`: Pont, egyenes, félegyenes és szakasz (nyilakkal jelölt végtelenség, felezőpont, nézetváltó csúszka és élő $P \in e$ / $P \notin e$ illeszkedés-ellenőrzés merőleges távolsággal).
  - `parallel-perpendicular-lines`: Két egyenes helyzete (metsző, merőleges $\perp$, párhuzamos $\parallel$, egybeeső) mágneses $0^\circ/90^\circ$ rögzítéssel és eltolás-csúszkával.
  - `angles-and-types`: Mind a 7 szögfajta ($0^\circ\text{–}360^\circ$ szögmérőn: null-, hegyes-, derék-, tompa-, egyenes-, homorú-, teljesszög) + húzható szárhossz annak bizonyítására, hogy a szög nagysága független a szárak hosszától.
  - `plane-shapes-overview`: Síkidomok világa 6 választható családdal (háromszögek, téglalap/négyzet, paralelogramma/rombusz, trapéz, **konvex vs. konkáv** ötszög külső átlóval, kör anatómiája).
- **`categories.ts`, `curriculumMap.ts`, `Sidebar.tsx`:** Új kiemelt kezdő kategória (`grade-intro` — *Bevezető • Alapfogalmak*) és kezdő témakör (`topic-intro`) a teljes tanterv élén; előzmény-hivatkozások rákötve a `5–6. évf.` leckékre.
- **Vitest tesztek:** 19 automatizált unit teszt (7 magyar szögfajta, kollinearitás, párhuzamosság/merőlegesség és konvex/konkáv osztályozás ellenőrzésével).

### `v2.3.0` — Production-ready biztonsági keményítés, 100% helyi betűtípusok, CI/CD és GDPR/Impresszum (2026-11-25)
- **1. Helyi `@fontsource` betűtípusok (0 külső CDN hívás, GDPR-tiszta):**
  - Telepítve és `src/main.tsx`-ben lokálisan becsomagolva: `@fontsource/plus-jakarta-sans`, `@fontsource/newsreader`, `@fontsource/jetbrains-mono`.
  - Eltávolítva a `fonts.googleapis.com` és `fonts.gstatic.com` külső linkek az `index.html`-ből; hozzáadva SEO/Open Graph metaadatok és `public/robots.txt`.
- **2. Production Security Headers & Deploy konfigurációk:**
  - `public/_headers` (Cloudflare Pages / Netlify): HSTS, szigorú CSP (`default-src 'self'`, `img-src 'self' data: blob:` a PDF/SVG export vászonhoz, nulla külső font-szerver), `X-Content-Type-Options: nosniff`, `X-Frame-Options: SAMEORIGIN`, `Referrer-Policy`, `Permissions-Policy`, valamint `index.html` (`no-cache`) és `/assets/*` (`immutable`) cache-szabályok.
  - `Dockerfile` (multi-stage `node:22-alpine` → `nginx:1.27-alpine`), `deploy/nginx.conf` + `deploy/security-headers.conf` (az Nginx `location`-szintű `add_header` öröklési buktatójának kivédésével) és `.dockerignore`.
  - `vite.config.ts`: `base: './'` (gyökér- és alkönyvtár-kompatibilis) és explicit `build.sourcemap: false`.
- **3. Kliensoldali XSS és tároló-keményítés:**
  - `MathText.tsx`: explicit `trust: false`, `maxExpand: 100`, `maxSize: 500` KaTeX paraméterek + hiba esetén tiszta React szöveg-fallback (soha nem nyers HTML).
  - `progressStorage.ts`: `sanitizeCompletedLessons()` (`/^[a-z0-9-]{1,64}$/` whitelist + deduplikálás + 200-as korlát) és `clearAllLocalData()`.
- **4. Ellátási lánc biztonság és CI/CD kapu:**
  - `.github/workflows/ci.yml`: `npm ci` → `oxlint` → `vitest run` → `tsc -b && vite build` → `npm audit --omit=dev --audit-level=high`.
  - `.github/dependabot.yml`: heti automatikus npm és GitHub Actions biztonsági frissítések.
- **5. GDPR Adatvédelem & Impresszum (`PrivacyNoticeModal.tsx` + `App.tsx`):**
  - Lábléc link és akadálymentes modal ablak egykattintásos **„Helyi adatok törlése”** funkcióval.
- **Vitest tesztek:** 17 automatizált unit teszt (kibővítve a `sanitizeCompletedLessons` XSS/sérült adat tesztjével).

### `v2.2.0` — Síkidomok (K, T átdarabolás) és 3D Testek (Felszín, Térfogat, Síkba Kiterítés) (36 → 42 lecke) (2026-11-25)
- **`src/data/lessons/natPlaneFigures.ts` (3 új interaktív, animált 2D síkidom lecke):**
  - `rectangle-square-area` (5–6. évf.): Téglalap és négyzet kerülete/területe (`0% → 100%` egységnégyzet-feltöltéssel és négyzet-felismeréssel).
  - `triangle-parallelogram-area` (6–7. évf.): Háromszög és paralelogramma kerülete/területe élőben átcsúszó háromszög-átdarabolással ($T_{\text{par}} = am$, $T_\triangle = am/2$).
  - `rhombus-deltoid-area` (7. évf.): Rombusz és deltoid kerülete/területe a 4 befoglaló téglalap-sarok kihajtásával ($T = ef/2$, deltoid $\leftrightarrow$ rombusz átalakítással).
- **`src/data/lessons/nat3dSolidsExtended.ts` (3 új forgatható 3D testháló + A/V lecke):**
  - `cuboid-net-3d` (5–6. évf.): Téglatest 3 színpáros kiteríthető testhálója ($A = 2(ab+ac+bc)$, $V = abc$).
  - `pyramid-net-3d` (8–11. évf.): Szabályos négyoldalú gúla egzakt Rodrigues csillaghálója ($\gamma = \arccos(-h/m_o)$), belső 3–4–5 pitagoraszi magasság-háromszöggel ($A = a^2 + 2am_o$, $V = a^2m/3$).
  - `cylinder-cone-net-3d` (8–11. évf.): Egyenes körhenger nyúlásmentes (izometrikus) palást-kigördítése $2r\pi \times m$ téglalappá + két csuklós alapkör ($A = 2r\pi(r+m)$, $V = r^2\pi m$).
- **`curriculumMap.ts` & `categories.ts`:** Mind a 42 lecke besorolva (9 témakör: kiemelt *„Síkidomok — Kerület, terület és sokszögek”* és *„Testek — Felszín, térfogat és 3D kiterítés”* szekciókkal).
- **Vitest tesztek:** 16 automatizált unit teszt (téglatest, gúla csúcstalálkozás, henger izometrikus $2\pi r$ palást + koplanáris körök és síkidomok ellenőrzésével).

### `v2.1.0` — Interaktív Nagyítás / Kicsinyítés (`Ctrl + egérgörgő` + HUD + Pan) és Lektori Matematikai Dokumentáció (2026-11-25)
- **`src/hooks/useCanvasZoom.ts`:**
  - Újrahasználható fókuszpont-invariáns SVG `viewBox` zoom és pan hook (`MIN_ZOOM = 0.5`, `MAX_ZOOM = 4.0`, `computeZoomAroundPoint` tiszta függvény).
  - Nem-passzív natív `wheel` eseménykezelő (`{ passive: false }`): `Ctrl + egérgörgő` (valamint trackpad pinch) a kurzor pozíciója körül nagyítja a vásznat anélkül, hogy a böngészőablakot nagyítaná.
- **`GeometryCanvas.tsx`, `Viewport3D.tsx`, `SandboxWorkspace.tsx`, `LessonWorkspace.tsx`:**
  - Minden 2D leckében, 3D leckében és a Szerkesztő Homokozóban elérhető a jobb alsó sarokban a **Kicsinyítés (`−`) / `100%` (visszaállítás) / Nagyítás (`+`)** vezérlő, `Ctrl + egérgörgő` támogatással.
  - 2D vásznakon nagyított állapotban (`zoom > 1`) az üres háttér húzásával (vagy középső egérgombbal) szabadon eltolható (pan) az ábra; a Homokozó metszéspont- és pont-illesztési sugara zoom-arányosan skálázódik, a kattintások pedig `getScreenCTM().inverse()` révén minden nagyításnál `0 px` pontosságúak maradnak.
  - A `LessonWorkspace` felső **Alaphelyzet** gombja (`resetTrigger`) a nagyítást, eltolást és a 3D kamerát is alaphelyzetbe állítja.
- **Új szakmai lektori dokumentáció:** Létrehozva a [docs/MATEMATIKAI_MODELL_ES_ALGORITMUSOK.md](./MATEMATIKAI_MODELL_ES_ALGORITMUSOK.md) (2D/3D koordináta-transzformációk, szerkesztési algebrák, parametrikus DAG solver, Rodrigues-forgatás, kettős kúp kúpszelet-analitika, numerikus stabilitás).
- **Vitest tesztek:** 12 automatizált unit teszt (hozzáadva a fókuszpont-invariáns `computeZoomAroundPoint` tesztje).

### `v2.0.0` — 2. fázis: Interaktív 3D Viewport3D és 3D NAT térgeometria leckék (33 → 36 lecke) (2026-11-25)
- **`src/components/Viewport3D.tsx` & `src/types/geometry.ts`:**
  - Deklaratív 3D primitívek (`face3d`, `segment3d`, `curve3d`, `point3d`, `text3d`), Painter's algorithm mélységrendezés, Lambert-árnyékolás, egér/ujj 360°-os kameraforgatás, *Forgat / Elöl / Felül / Alaphelyzet* HUD és natív SVG + A4 PDF export támogatás.
- **`src/data/lessons/nat3dSolids.ts` (3 új interaktív 3D NAT lecke):**
  - `cube-net-3d` (5–6. évf.): Kocka kiteríthető testhálója (hierarchikus Rodrigues-féle tengely körüli forgatás `0% → 100%`, Euler-tétel $c - é + l = 2$).
  - `cuboid-diagonal-3d` (8–11. évf.): Téglatest lapátlója ($d$), testátlója ($D = \sqrt{a^2+b^2+c^2}$) és hajlásszöge ($\varphi$) állítható $c$ magassággal.
  - `conic-sections-3d` (11–12. évf.): 3D kettős kúp egzakt analitikus síkmetszetei ($y(\varphi) = \frac{y_0}{1 - e\cos\varphi}$): **Kör → Ellipszis → Parabola → kétágú Hiperbola**.
- **`LessonWorkspace.tsx` & `HomeView.tsx`:** Automatikus `Viewport3D` váltás `mode: '3d'` leckéknél és lila `3D` jelvény az élő kezdőlapos kártyákon.
- **Vitest tesztek:** 11 automatizált unit teszt (kocka testháló zárás/nyitás és 4 kúpszelet egzakt ellenőrzésével).
- **Hibajavítások és finomítások (`nat3dSolids.ts`):**
  - *Kettős kúp alkotóinak korrigálása:* az alsó és felső alapkör összekötése antipodális pontokkal (`φ` → `φ + π`, azaz `(-r cos φ, +H, -r sin φ)`) történik, így minden alkotó egzaktul az `O(0, 0, 0)` csúcsponton halad át (henger helyett homokóra alakú valódi kettős kúp).
  - *KaTeX és szöveg finomítás:* a magyar `é` ékezetes betű `\text{é}` formában renderelve az Euler-tétel képletében, valamint a `0%` / `100%` szöveg körüli nyers backtickek eltávolítva.

### `v1.9.0` — 1. fázis: Moduláris 2D/3D matematikai motor, Services réteg, Code-Splitting és Vitest (2026-11-25)
- **Keretrendszer-független `src/engine/` mag:**
  - `engine/math2d/` (`vectors.ts`, `intersections.ts`, `polygons.ts`): szétbontott, bővíthető 2D euklideszi motor + új általános függvények (`incenter`, `polygonArea`, `polygonPerimeter`, `regularPolygonVertices`, `triangleAreaHeron`, `reflectOverLine`, `distanceToSegment`).
  - `engine/math3d/` (`vectors3d.ts`, `solids.ts`): teljes 3D matematikai mag a 2. fázishoz (`Vec3`, `Camera3D` vetítés, Rodrigues-féle tengely körüli forgatás testhálókhoz, `planeSegmentIntersect`, poliéder-generátorok és egzakt térfogat/felszín képletek).
  - `engine/solver/sandboxEngine.ts`: a parametrikus függőségi gráf kiemelve a motor rétegbe (visszafelé kompatibilis `src/geometry/` re-exportokkal).
- **`src/services/` és teljesítmény-optimalizálás:**
  - `services/export/diagramExport.ts`: dinamikus `await import('jspdf')` — a PDF-könyvtár csak gombnyomásra töltődik be.
  - `services/storage/progressStorage.ts`: elkülönített `localStorage` adapter.
  - `App.tsx`: `SandboxWorkspace` lazy-load (`React.lazy` + `Suspense`). Az induló fő JS csomag **`1 214 KB → 783 KB`** méretre csökkent (**−35,5%**).
- **Unit tesztek (`Vitest`):** `src/engine/__tests__/engine.test.ts` — 9 automatizált teszt 2D, 3D és solver ellenőrzéssel (`npm test`).
- **Új architektúra dokumentum:** Létrehozva a [docs/ARCHITEKTURA_ES_TECHNOLOGIAK.md](./ARCHITEKTURA_ES_TECHNOLOGIAK.md) technológiai leltárral és Mermaid diagramokkal.

### `v1.8.0` — Háromnézetes menü csoportosítás (Évfolyam / Témakör / A–Z) (2026-11-25)
- **`src/data/curriculumMap.ts`:** Hozzáadva a `TOPIC_GROUPS` (8 geometriai témakör) és a teljes 33 leckét lefedő `LESSON_TOPIC_MAP` hozzárendelés.
- **`src/components/Sidebar.tsx`:**
  - Új piktogramos 3-állású nézetváltó sáv a menü tetején (`Évfolyam` / `Témakör` / `A–Z`), `localStorage` perzisztenciával (`geomuhely-menu-mode-v1`).
  - **Évfolyam nézet:** NAT 5–8. és 9–12. évfolyamos hierarchia.
  - **Témakör nézet:** 8 tematikus geometriai csoport, minden lecke mellett évfolyam-jelvénnyel.
  - **A–Z nézet:** Magyar `localeCompare('hu')` ábécé-rendezés betűcsoport-elválasztókkal és tisztított kezdőbetűkkel (névelők és sorszámok nélkül).

### `v1.7.0` — Egyetemes SVG és nyomtatható A4 PDF export minden ábrához (2026-11-25)
- **`src/utils/exportDiagram.ts` + `jspdf`:**
  - `exportDiagramToSvg`: az élő `<svg>` klónozása önálló, beágyazott betűkészlet-definíciókkal, háttértéglalappal és letisztított animációkkal rendelkező vektoros `.svg` fájllá.
  - `exportDiagramToPdf`: `2480 × 1754 px` nagyfelbontású offscreen `<canvas>` renderelés (100%-os magyar UTF-8 ékezet- és görög/matematikai szimbólum-hűség: `ő, ű, φ, α, β, π, √, °, ²`), majd beágyazás valódi A4 fekvő `.pdf` ábralapba `jsPDF`-fel (cím, NAT évfolyam-jelvény, keretezett ábra, élő mérési kártyák, lábléc).
- **`GeometryCanvas.tsx`, `LessonWorkspace.tsx`, `SandboxWorkspace.tsx`:** Külső SVG referencia (`svgRefExternal`) hozzáadva, **SVG** és **PDF** exportgombok integrálva mind a 33 leckéhez és a Szerkesztő Homokozóhoz.

### `v1.6.0` — Teljes képernyős vászon mód (Leckék & Szerkesztő Homokozó) (2026-11-25)
- **`LessonWorkspace.tsx` & `SandboxWorkspace.tsx`:**
  - Kiemelt **„Teljes képernyő” / „Normál nézet”** (`Maximize2` / `Minimize2`) gomb mind a 33 lecke rajztábláján, mind a Szabad Szerkesztő Homokozóban.
  - Hibrid teljes képernyős megoldás: teljes `fixed inset-0 z-50 h-dvh w-screen flex flex-col` overlay (mobil iOS/Android böngészőkön is 100%-ban működik) + opcionális natív `documentElement.requestFullscreen()` támogatás `fullscreenchange` szinkronnal, `Escape` kilépéssel és háttér-görgetés tiltással.
  - Teljes képernyős módban a rajztábla (`flex-1 min-h-0`) az összes rendelkezésre álló helyet kitölti, miközben a lejátszó, az extra csúszkák és az élő mérési sáv továbbra is kéznél maradnak (ideális tantermi kivetítéshez és tablet/mobil szerkesztéshez).

### `v1.5.0` — Teljes NAT 2020 éves geometriai tananyag (18 → 33 lecke) (2026-11-25)
- **15 új, teljes tanévet lefedő interaktív lecke** 4 új modulban:
  - **`natPrimary567.ts` (5–7. évf.):** Szögpárok és párhuzamos egyenesek (`angle-pairs`), Tengelyes tükrözés (`axial-reflection`), Háromszög-egyenlőtlenség O–O–O (`triangle-inequality`), Sokszögek szögei és átlói (`polygon-angles`), Trapéz és négyszögek területe 180°-os átdarabolással (`quadrilaterals-area`).
  - **`natPrimary8.ts` (8. évf.):** A kör kerülete és területe körcikk-összefésüléssel (`circle-area-pi`), Középpontos hasonlóság $\lambda$ és $\lambda^2$ területaránnyal (`homothety`), Térgeometria 3D perspektívával — Arkhimédész $1 : 2 : 3$ kúp-gömb-henger tétele (`solid-geometry-3d`).
  - **`natHigh910.ts` (9–10. évf.):** Magasságtétel és befogótétel (`altitude-leg-theorems`), Húrnégyszögek tétele (`cyclic-tangential-quads`), Vektorok a síkban és skaláris szorzat (`vectors-2d`).
  - **`natHigh1112.ts` (10–12. évf.):** Egységkör $0^\circ\text{–}360^\circ$ (`unit-circle-trig`), Trigonometrikus területképlet $\frac{1}{2}ab\sin\gamma$ (`trig-area-formula`), Az egyenes normálvektoros és meredekséges egyenlete (`line-equation`), A parabola fókusz-vezéregyenes definíciója (`conic-parabola`).
- **`curriculumMap.ts` & `categories.ts`:** Mind a 33 lecke 1–33-as tantervi sorrendben, évfolyam-jelvénnyel, vizsgaszinttel és kattintható előzmény-hivatkozásokkal regisztrálva.
- **Finomítások (`MathText.tsx`, `natHigh910.ts`):** `RichMathText` komponens bővítve inline `**félkövér**` Markdown formázás támogatásával; a magasság- és befogótétel kezdő `C` csúcsa pontosan a Thalész-félkörre vetítve (`m² = p · q`, `b² = c · p`, `a² = c · q` egzakt egyenlőség).

### `v1.4.0` — Teljes reszponzivitás és érintőképernyős (mobil/tablet) ergonómia (2026-11-25)
- **`GeometryCanvas.tsx`:** Húzható pontok érintési zónája `r = 20 → r = 38` növelve; aktív `touch` halo gyűrű húzás közben; `touch-action: none` és `preventDefault()`.
- **`SandboxWorkspace.tsx`:**
  - Adaptív érintési érzékenység (`pointerType === 'touch'`) pontok, metszéspontok és görbék elkapásához.
  - Minden szabad metszéspontnál látható szaggatott arany célgyűrű rajzolási módban (hover nélküli érintőeszközökre).
  - **Mégse** gomb (+ `Escape` billentyű) félbehagyott többlépéses műveletekhez.
  - **Nagyobb / Normál** rajzlap méretváltó gomb.
  - Mobilon oldalra görgethető eszköz- és sablonsávok (`.no-scrollbar`).
- **`HomeView.tsx`, `LessonWorkspace.tsx`, `Sidebar.tsx`, `index.css`:**
  - 24 px-es érintésbarát `input[type="range"]` csúszkagombok.
  - Mobil fiók (`Sidebar`) megnyitásakor háttér-görgetés tiltása (`body.style.overflow = 'hidden'`).
  - Hosszú mérési értékek (pl. kör egyenlete) 2 oszlopos tördelése kis kijelzőn; `overflow-x: clip`.
- **Ellenőrzés:** Mobil (`390×844`), Tablet (`768×1024`) és Laptop (`1280×800`) nézeteken `0 px` vízszintes túlcsordulás, `0` konzolos hiba, élő érintéses húzásteszt sikeres.

### `v1.3.0` — Magyar Nemzeti Alaptanterv (NAT 2020) szerinti évfolyamos átrendezés (2026-11-24)
- **Tantervi struktúra (`categories.ts`, `curriculumMap.ts`):** Általános iskola felső tagozat (`5–6.`, `7.`, `8.` évf.) → Középiskola (`9–10.`, `10–11.`, `11–12.` évf.) felbontás.
- **2 új NAT keret-lecke (`natBookends.ts`):**
  - `triangle-angle-sum` (5–6. évf.): Háromszög belső szögeinek összege ($180^\circ$) párhuzamos egyenessel és váltószögekkel.
  - `circle-equation` (11–12. évf.): A kör egyenlete $(x-u)^2 + (y-v)^2 = r^2$ interaktív koordinátarendszerben.
- **UI fejlesztések:** Iskolai fokozat és évfolyam-szűrők a kezdőlapon, kétfokozatú oldalsáv, minden leckében „Mikor és hogyan tanulják a NAT szerint?” útmutató sáv kattintható előzmény-leckékkel.
- Alapértelmezett nyitóoldal a `#home` NAT tantervi térkép lett (18 lecke, élő SVG előnézetekkel).

### `v1.2.1` — SVG koordináta-leképezés hibajavítás széles képernyőn (2026-11-24)
- **Hiba:** Széles kijelzőn a `max-h-[540px]` korlát miatt vízszintesen középre igazított SVG `viewBox` mellett a `rect.width`-alapú képlet a középponthoz viszonyítva eltolta a kattintott pontokat.
- **Javítás (`SandboxWorkspace.tsx`, `GeometryCanvas.tsx`):** Átállás a böngésző natív `svg.getScreenCTM().inverse()` mátrix-transzformációjára.
- **Ellenőrzés (`1440×900`):** Bal, közép és jobb oldali kattintásoknál egyaránt `dx = 0 px, dy = 0 px` pontosság.

### `v1.2.0` — Új témakörök és Szabad Szerkesztő Homokozó (2026-11-24)
- **4 új lecke:**
  - `angle-bisector` (Szögfelező szerkesztése) és `incircle` (Háromszög beírt köre, $T = r \cdot s$) (`extraCore.ts`).
  - `sine-rule` (Szinusztétel $2R$ átmérővel) és `cosine-rule` (Koszinusztétel) (`trigonometry.ts`).
- **Dinamikus Szerkesztő Homokozó (`sandboxEngine.ts`, `SandboxWorkspace.tsx`):**
  - 9 eszköz (*Mozgatás*, *Pont*, *Szakasz*, *Egyenes*, *Körző*, *Felezőpont*, *Merőleges*, *Szög*, *Törlés*).
  - Parametrikus függőségi gráf, automatikus metszéspont-illesztés, Undo/Redo, 5 szín + szaggatott stílus, SVG export, aranymetszés-felismerés és 4 sablon/kihívás.
- **Vizuális finomítás:** SVG felirat-pozíciók korrigálása a szögfelező, szinusztétel, koszinusztétel és homokozó nézetekben.

### `v1.1.0` — Kritikus állapotváltási és SVG renderelési hibajavítások (2026-11-24)
- **React állapotváltási crash javítása (`App.tsx`, `LessonWorkspace.tsx`):** Leckék közötti váltáskor (pl. `golden-inner` → `pythagoras-visual`) az első renderelésnél a régi `points` objektum `TypeError`-t dobott; megoldva `key={activeLesson.id}` + `safePoints` összefésüléssel.
- **SVG `objectBoundingBox` szűrő javítása (`GeometryCanvas.tsx`):** A vízszintes `AP` és `PB` szakaszok `y1 === y2` miatt 0 magasságú bounding boxot kaptak, így az SVG glow filter elrejtette őket; a szűrő eltávolításával az arany és smaragd szakaszok tökéletesen láthatók.
- **Felirat-átfedések megszüntetése (`goldenRatio.ts`):** `M` vs `a = 10,00`, `D` vs `√5/2·a`, `C` vs `φ·a = 16,18`, és `a × a` vs `√5/2·a` elrendezve.

### `v1.0.0` — Alaprendszer és első 12 interaktív lecke létrehozása (2026-11-24)
- Vite + React 19 + TypeScript + Tailwind CSS v4 + KaTeX + Lucide projekt felépítése.
- 2D euklideszi matematikai motor (`math.ts`) és deklaratív SVG vászon (`GeometryCanvas.tsx`).
- **Első 12 lecke:** Aranymetszés 4 módszere (`golden-inner`, `golden-rectangle` + arany spirál, `golden-pentagon`, `golden-odom`), Püthagorasz vizuális átdarabolás, Thalész-tétel, Euler-egyenes, Kerületi/középponti szögek, Kör érintője, Szakaszfelező merőleges, Szabályos hatszög, Párhuzamos szelők.
- Lépésenkénti animációs lejátszó, KaTeX bizonyítások *„Mutasd az ábrán”* ugrással, interaktív kvíz haladásmentéssel, Világos / Sötét mód.
