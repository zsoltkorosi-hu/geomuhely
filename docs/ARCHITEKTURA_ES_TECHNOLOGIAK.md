# GeoMűhely — Rendszerarchitektúra és Felhasznált Technológiák

> **Projekt:** GeoMűhely — Magyar NAT 2020 szerinti interaktív geometriai oktatóplatform (5–12. évfolyam) + dinamikus körző-vonalzó műhely  
> **Aktuális verzió:** `v2.7.0` (46 lecke sztorikkal & küldetésekkel, 48 fogalom, Játéksarok 3 mini-játékkal & 6 jelvénnyel)  
> **Utolsó frissítés:** 2026-12-13  
> **Matematikai modell és algoritmusok (lektorálási referencia):** [MATEMATIKAI_MODELL_ES_ALGORITMUSOK.md](./MATEMATIKAI_MODELL_ES_ALGORITMUSOK.md)

---

## 1. Felhasznált technológiák és szerepük

| Kategória | Technológia | Verzió | Szerep a rendszerben |
| --- | --- | --- | --- |
| **UI Keretrendszer** | React | `^19.3.1` | Deklaratív komponens- és SVG-renderelés, `React.lazy` kódfelosztás |
| **Programozási nyelv** | TypeScript | `~7.0.2` | Szigorú típusbiztonság a geometriai motorban (`Vec2`, `Vec3`, `SceneElement`, `SandboxObject`) |
| **Build & Dev eszköz** | Vite + `@vitejs/plugin-react` | `^8.3.6` | Villámgyors HMR, ES modul alapú production bundling és dinamikus import alapú chunking |
| **CSS Keretrendszer** | Tailwind CSS v4 (`@tailwindcss/vite`) | `^4.3.5` | Reszponzív mobil/tablet/desktop elrendezés, világos és sötét téma |
| **Matematikai szedés** | KaTeX (`katex`) | `^0.19.1` | Nyomdai minőségű LaTeX képletek (`trust: false`, `maxExpand: 100` XSS-keményítéssel) |
| **Tipográfia (Helyi)** | `@fontsource/*` (Plus Jakarta Sans, Newsreader, JetBrains Mono) | `^5.x` | 100%-ban lokálisan becsomagolt betűtípusok — nulla külső Google Fonts kérés (GDPR & offline-barát) |
| **Ikonkészlet** | Lucide React (`lucide-react`) | `^1.79.0` | Egységes geometriai és navigációs piktogramok |
| **PDF Generálás** | jsPDF (`jspdf`) | `^4.x` | Igény szerint (`await import('jspdf')`) betöltődő A4 fekvő PDF ábralap export |
| **2D / 3D Grafika** | Natív SVG + `GeometryCanvas` & `Viewport3D` | — | Tűéles vektoros 2D/3D rajzolás (Painter's algorithm, Lambert-árnyékolás, 360° touch/egér forgatás, Rodrigues testháló-hajtogatás), teljes SVG/PDF export-kompatibilitás külső WebGL overhead nélkül |
| **Tesztelés & CI/CD** | Vitest (`vitest`) + Oxlint + GitHub Actions + Dependabot | `^5.1.2` | 17 automatizált unit teszt, statikus kódelemzés, `npm audit` és automatikus függőség-figyelés |
| **Production Deploy** | `wrangler.jsonc` + `public/_headers` + `Dockerfile` (`nginx:1.27-alpine`) | — | Cloudflare Workers Static Assets (SPA + Observability Logs & Traces + HSTS/CSP) és 15 MB-os Nginx konténer |
| **Perzisztencia** | Browser `localStorage` + URL Hash | — | Haladás, téma és menünézet mentése backend nélkül (`progressStorage.ts`) |

---

## 2. Rendszerarchitektúra (Rétegzett felépítés)

A rendszer **4 tisztán elválasztott rétegre** épül. A legfontosabb tervezési alapelv, hogy az **`engine/` réteg 100%-ban keretrendszer-független tiszta TypeScript**, így React nélkül is tesztelhető (`Vitest`), és a jövőben bármilyen más megjelenítővel (WebGL / Three.js, Angular, vagy szerveroldali feladatgenerátor) közvetlenül használható.

```mermaid
flowchart TD
    subgraph UI["UI Réteg (React 19 + Tailwind v4)"]
        App["App.tsx (Hash Routing & State)"]
        Sidebar["Sidebar.tsx (Évfolyam / Témakör / A-Z)"]
        Home["HomeView.tsx (NAT 5-12 Térkép)"]
        LessonUI["LessonWorkspace.tsx (Lejátszó, Bizonyítás, Kvíz, Fullscreen)"]
        SandboxUI["SandboxWorkspace.tsx (Lazy-loaded Homokozó)"]
        GlossaryUI["GlossaryView.tsx (Lazy-loaded Fogalomgyűjtemény)"]
        GamesUI["GamesView.tsx (Lazy-loaded Játéksarok & Jelvények)"]
        Canvas2D["GeometryCanvas.tsx (2D SVG + Zoom/Pan + getScreenCTM)"]
        View3D["Viewport3D.tsx (3D Orbit + Zoom + Mélységrendezés + Árnyékolás)"]
        ZoomHook["hooks/useCanvasZoom.ts (Ctrl+Wheel & viewBox Zoom/Pan)"]
        KaTeX["MathText.tsx (KaTeX + Félkövér)"]
    end

    subgraph Data["Tantervi Tartalom Réteg (NAT 2020)"]
        Cat["categories.ts (7 évfolyamcsoport: Bevezető + 5-12.)"]
        CurMap["curriculumMap.ts (NAT besorolás & 10 témakör)"]
        Lessons["lessons/*.ts (46 interaktív 2D & 3D lecke)"]
    end

    subgraph Engine["Geometriai Motor Réteg (Keretrendszer-független TS)"]
        Math2D["engine/math2d (Vec2, metszéspontok, sokszögek, ívek)"]
        Math3D["engine/math3d (Vec3, Rodrigues-forgatás, vetítés, 3D testek)"]
        Solver["engine/solver (Parametrikus függőségi gráf)"]
    end

    subgraph Services["Szolgáltatások Réteg"]
        Export["services/export/diagramExport.ts (SVG & dinamikus jsPDF)"]
        Storage["services/storage/progressStorage.ts (localStorage adapter)"]
    end

    App --> Sidebar
    App --> Home
    App --> LessonUI
    App -.->|"React.lazy()"| SandboxUI
    App -.->|"React.lazy()"| GlossaryUI
    App -.->|"React.lazy()"| GamesUI
    App --> Storage

    Home --> Canvas2D
    Home --> View3D
    Home --> Cat
    Home --> Lessons
    Sidebar --> CurMap
    Sidebar --> Lessons

    LessonUI --> Canvas2D
    LessonUI --> View3D
    LessonUI --> KaTeX
    LessonUI --> Export

    SandboxUI --> Solver
    SandboxUI --> ZoomHook
    SandboxUI --> Export
    Canvas2D --> ZoomHook

    Lessons --> Math2D
    Lessons --> Math3D
    View3D --> Math3D
    Solver --> Math2D
    Math3D --> Math2D
```

---

## 3. Interaktív adatfolyam (Érintés, Solver és Export)

Az alábbi szekvenciadiagram mutatja, mi történik valós időben, amikor egy diák elhúz egy pontot (egérrel vagy ujjal), majd az elkészült ábrát PDF-be exportálja:

```mermaid
sequenceDiagram
    actor User as "Diák / Tanár (Egér vagy Ujj)"
    participant SVG as "GeometryCanvas / Sandbox SVG"
    participant Engine as "engine/ (math2d / solver)"
    participant Export as "services/export/diagramExport"
    participant PDF as "jsPDF (Dinamikus import)"

    User->>SVG: PointerDown / PointerMove (clientX, clientY)
    SVG->>SVG: svg.getScreenCTM().inverse() -> pontos SVG Vec2
    SVG->>Engine: Kényszerítés + buildScene() / resolveSandbox()
    Engine-->>SVG: Újraszámolt SceneElement[] + Measurement[]
    SVG-->>User: 60 FPS azonnali vektoros újrarajzolás

    User->>Export: Kattintás a "PDF" gombra
    Export->>PDF: await import("jspdf") (igény szerinti betöltés)
    Export->>Export: Önálló SVG klónozás -> 2480x1754 offscreen Canvas
    PDF-->>User: Nyomtatható A4 fekvő .pdf letöltése
```

---

## 4. Könyvtárstruktúra és réteghatárok

```text
src/
├── engine/                       # Keretrendszer-független matematikai és solver mag
│   ├── math2d/                   # vectors.ts, intersections.ts, polygons.ts
│   ├── math3d/                   # vectors3d.ts (Vec3, Rodrigues, síkmetszés, kamera), solids.ts (testek + képletek)
│   ├── solver/                   # sandboxEngine.ts (parametrikus függőségi gráf)
│   ├── __tests__/                # engine.test.ts (Vitest unit tesztek)
│   └── index.ts                  # Egységes motor API
├── services/                     # Külső / böngésző szolgáltatások
│   ├── export/diagramExport.ts   # SVG + lazy jsPDF A4 ábralap export
│   └── storage/progressStorage.ts# Haladás és téma perzisztencia
├── data/                         # NAT 2020 tantervi modell (6 évfolyamcsoport, 9 témakör, 42 lecke)
├── hooks/                        # useCanvasZoom.ts (fókuszpont-invariáns 2D SVG viewBox zoom & pan)
├── components/                   # React UI komponensek (Canvas2D, Viewport3D, Workspace, Sandbox, Sidebar, Home)
├── geometry/ & utils/            # Visszafelé kompatibilis re-export shim-ek
└── types/geometry.ts             # Közös adatmodellek
```

---

## 5. Teljesítmény és Bundle-optimalizálás

- **Kódfelosztás (Code-Splitting — `v1.9.0`):**
  - A `jspdf` könyvtár (`~400 KB`) csak akkor töltődik be dinamikusan, amikor a felhasználó ténylegesen a **PDF** gombra kattint.
  - A `SandboxWorkspace` (`~32 KB`) `React.lazy()` segítségével csak a Homokozó megnyitásakor töltődik le.
  - **Mért eredmény:** Az induló fő JS csomag mérete **`1 214 KB` (372 KB gzip) → `783 KB` (233 KB gzip)** méretre csökkent (**−35,5%**).
- **Tesztelhetőség:** A tiszta TypeScript `engine/` modulokat `npm test` (`vitest run`) ~12 ms alatt automatikusan ellenőrzi (aranymetszés-azonosságok, Euler-egyenes `SM = 2·SO`, Rodrigues 3D forgatás, 3D síkmetszés, Arkhimédész `1:2:3` arány, homokozó függőségi gráf).

---

## 6. Architektúra változásnapló

- **`v2.7.0` (2026-12-13) — Lazy-loaded Játéksarok (`#games`) & Felfedező Jelvények:**
  - Új `src/data/gamesData.ts` (szög-saccoló pontozó, 10 alakzat-nyomozó rejtély, 6 testháló-rejtvény, 6 jelvény-szabály) és `React.lazy()`-val betöltött `GamesView.tsx`, plusz szanitizált `geomuhely-games-v1` rekordtárolás. Vitest tesztkészlet **24** tesztre bővítve.
- **`v2.6.0` (2026-12-13) — Játékos tanulás 1. kör (Sztori-kártyák & Élő Küldetés-motor):**
  - Új központi tartalom- és predikátum-modul (`src/data/playfulGuides.ts`) és `LessonPlayfulCard.tsx` komponens mind a 46 leckéhez, szanitizált `localStorage` mentéssel (`geomuhely-missions-v1`). Vitest tesztkészlet **22** tesztre bővítve.
- **`v2.5.1` (2026-12-10) — Cloudflare Workers Static Assets (`wrangler.jsonc`) & `.node-version`:**
  - Hozzáadva a `wrangler.jsonc` (`assets.directory: "./dist"`, `not_found_handling: "single-page-application"`, `observability` logs & traces) és `.node-version` (`22`), plusz a projekt-lokális `wrangler` `devDependency` az automatikus GitHub → Cloudflare Workers Builds deployhoz.
- **`v2.5.0` (2026-11-25) — Lazy-loaded Fogalomgyűjtemény (`#glossary`):**
  - Új `src/data/glossary.ts` (48 NAT fogalom, definíció, jelölés, KaTeX képlet és közvetlen lecke-hivatkozás) és `React.lazy()`-val betöltött `GlossaryView.tsx` (kereső, 9 témakör, magyar A–Z szűrő, azonnali ugrás a vonatkozó leckékre).
  - Vitest lefedettség **20** tesztre bővítve (teljes fogalomtár ↔ lecke referenciális integritás-ellenőrzéssel).
- **`v2.4.0` (2026-11-25) — Bevezető alapfogalmak modul (42 → 46 lecke):**
  - Új `src/data/lessons/natIntroFoundations.ts` (4 interaktív bevezető lecke: pont/egyenes/félegyenes/szakasz, egyenesek kölcsönös helyzete, 7 szögfajta $0^\circ\text{–}360^\circ$, síkidomok és konvexitás).
  - Új nyitó kategória (`grade-intro`) és nyitó témakör (`topic-intro`, összesen 7 évfolyamcsoport és 10 témakör); Vitest tesztkészlet **19** tesztre bővítve.
- **`v2.3.0` (2026-11-25) — Production-ready biztonsági és GDPR keményítés:**
  - Külső Google Fonts CDN lecserélve lokálisan csomagolt `@fontsource` betűtípusokra (0 külső hálózati kérés).
  - Hozzáadva a teljes biztonsági fejléc- és deploy réteg: `public/_headers`, `Dockerfile` + `deploy/nginx.conf` + `deploy/security-headers.conf`, `.github/workflows/ci.yml`, `.github/dependabot.yml`, `public/robots.txt`, `vite.config.ts` (`base: './'`, `sourcemap: false`).
  - KaTeX `trust: false` / `maxExpand: 100`, `progressStorage.ts` input-szanitizálás (`sanitizeCompletedLessons`) + `PrivacyNoticeModal.tsx` (GDPR/Impresszum és helyi adattörlés).
- **`v2.2.0` (2026-11-25) — Síkidomok (K, T) és 3D Testek kiterítése, felszíne, térfogata (36 → 42 lecke):**
  - Új tartalommodulok: `natPlaneFigures.ts` (3 animált 2D síkidom-átdarabolásos lecke) és `nat3dSolidsExtended.ts` (3 forgatható 3D testháló: téglatest, négyoldalú gúla csillagháló, izometrikusan kigördülő hengerpalást).
  - A `TOPIC_GROUPS` 9 témakörre bővítve (*Síkidomok — Kerület, terület és sokszögek* és *Testek — Felszín, térfogat és 3D kiterítés* kiemelve). Vitest lefedettség 16 tesztre bővítve.
- **`v2.1.0` (2026-11-25) — Vektoros Zoom/Pan (`useCanvasZoom`) és Lektori Matematikai Dokumentáció:**
  - Új `src/hooks/useCanvasZoom.ts` modul (fókuszpont-invariáns `viewBox` nagyítás `50%–400%` + háttér-húzásos pan + nem-passzív `Ctrl + egérgörgő` kezelő), bekötve a `GeometryCanvas` és a `SandboxWorkspace` komponensekbe.
  - 3D kameraskálázó nagyítás (`45%–320%`, `Ctrl + egérgörgő` + HUD gombok) a `Viewport3D.tsx`-ben.
  - Létrehozva a szakmai lektorálásra szolgáló [docs/MATEMATIKAI_MODELL_ES_ALGORITMUSOK.md](./MATEMATIKAI_MODELL_ES_ALGORITMUSOK.md), Vitest tesztkészlet 12 tesztre bővítve.
- **`v2.0.0` (2026-11-25) — 2. fázis (Interaktív 3D Viewport3D és 3D NAT térgeometria modulok):**
  - Új deklaratív 3D jelenetmodell (`Scene3DElement`: `face3d`, `segment3d`, `curve3d`, `point3d`, `text3d`) a `types/geometry.ts`-ben.
  - Új tiszta vektoros 3D renderer (`Viewport3D.tsx`): 360°-os egér/érintés forgatás, Painter's algorithm mélységrendezés, Lambert-irányfény árnyékolás, 3D padlórács, kamera-előbeállítások (*Forgat / Elöl / Felül / Alaphelyzet*) és 100%-os SVG + PDF export-kompatibilitás külső WebGL csomag nélkül!
  - 3 új interaktív 3D NAT lecke (`nat3dSolids.ts` → **36 lecke** összesen): *Kocka testhálója 3D (Rodrigues hajtogatás)*, *Téglatest lap- és testátlója 3D*, *Kúpszeletek 3D-ben (kettős kúp + dönthető metszősík)*.
  - Vitest lefedettség 11 tesztre bővítve (3D testháló síkba fektetése/zárása és 4 kúpszelet-ág ellenőrzése).
- **`v1.9.0` (2026-11-25) — 1. fázis (Moduláris 2D/3D motor + Services + Vitest):**
  - Kialakítva a keretrendszer-független `src/engine/` (`math2d`, `math3d`, `solver`) és `src/services/` (`export`, `storage`) réteg.
  - Hozzáadva a teljes `math3d` alapmotor (`Vec3`, kamera-vetítés, Rodrigues tengely körüli forgatás, 3D sík–szakasz metszés, kocka/téglatest/gúla/hasáb generátorok és térgeometriai képletek) a 2. fázis interaktív 3D nézetének előkészítésére.
  - Dinamikus `jspdf` import + `SandboxWorkspace` lazy-loading (−35,5% induló JS bundle).
  - Bevezetve a `Vitest` tesztrendszer 9 matematikai és solver unit teszttel.
- **`v1.0.0` – `v1.8.0` (2026-11-24 – 2026-11-25):**
  - Alap React 19 + Vite 8 + Tailwind v4 + KaTeX felépítés, 33 NAT 2020 lecke, dinamikus homokozó, reszponzív érintőképernyős támogatás, teljes képernyős mód, SVG/PDF export és 3-nézetes menürendszer.
