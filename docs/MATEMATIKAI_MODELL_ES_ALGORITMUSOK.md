# GeoMűhely — Matematikai modell, algoritmusok és elméleti háttér (Lektori dokumentáció)

Ez a dokumentum a **GeoMűhely** (`v2.7.0`) matematikai alapjait, geometriai modelljeit, szerkesztési algoritmusait, numerikus stabilitási döntéseit és automatizált ellenőrzési módszereit foglalja össze szakmai lektorok (matematikusok, pedagógusok, szoftverarchitektek) számára.

A rendszer matematikai magja keretrendszer-független, tiszta TypeScript modulokban él (`src/engine/`), és szigorúan el van választva a megjelenítési rétegtől (`GeometryCanvas`, `Viewport3D`, `SandboxWorkspace`).

---

## 1. A modellezési csővezeték (Pipeline)

```mermaid
flowchart LR
  IN["Felhasználói bemenet\n(húzható pontok, csúszka θ/t,\nkamera yaw/pitch, zoom/pan)"]
  M2["2D Euklideszi mag\nsrc/engine/math2d/"]
  M3["3D Vektor-, Rodrigues- és\nPoliéder mag\nsrc/engine/math3d/"]
  SOL["Parametrikus DAG Solver\nsrc/engine/solver/"]
  SCENE["Deklaratív geometriai jelenet\n(SceneElement / Scene3DElement\n+ élő mérések)"]
  REN["Vektoros SVG megjelenítő\n(CTM⁻¹ • viewBox Zoom • Painter's + Lambert)"]

  IN --> M2 --> SCENE
  IN --> M3 --> SCENE
  IN --> SOL --> SCENE
  SCENE --> REN
```

---

## 2. Koordinátarendszerek és transzformációk

### 2.1. 2D rajzlap (SVG felhasználói tér)
- A 2D leckék és a Szerkesztő Homokozó síkbeli koordinátái $\mathbf{p} = (x, y) \in \mathbb{R}^2$ alakúak egy névleges `viewBox` téglalapon (leckéknél tipikusan $700 \times 430$, a homokozóban $780 \times 470$).
- **Tengelyirányítás:** $+x$ jobbra, $+y$ lefelé (szabványos képernyő-/SVG-rendszer). Az irányított szögek $\operatorname{atan2}(y_2 - y_1, x_2 - x_1)$ értékei ennek megfelelően az óramutató járásával megegyezően nőnek; a `perpCCW` merőleges operátor $\mathbf{v} = (v_x, v_y) \mapsto (-v_y, v_x)$ ortogonális elforgatást ad.
- **Képernyő $\leftrightarrow$ SVG leképezés (`getScreenCTM().inverse()`):**
  A kurzor képernyőkoordinátáját $(x_s, y_s)$ a böngésző aktuális affin transzformációs mátrixának inverzével képezzük vissza a geometriai térbe:
  $$\begin{pmatrix} x \\ y \\ 1 \end{pmatrix} = \mathbf{M}_{\text{CTM}}^{-1} \begin{pmatrix} x_s \\ y_s \\ 1 \end{pmatrix}$$
  Ez garantálja, hogy tetszőleges képarány, `letterboxing`, teljes képernyős mód, nagyítás (`zoom`) és eltolás (`pan`) mellett is **0 pixeles** marad a kattintási és húzási hiba.

### 2.2. Nagyítás és eltolás (Fókuszpont-invariáns SVG `viewBox` Zoom)
A `src/hooks/useCanvasZoom.ts` modul a nagyítást (`zoom` $\in [0{,}5;\; 4{,}0]$) és eltolást (`panX`, `panY`) közvetlenül az SVG `viewBox` ablakán végzi, így a vektoros rajz 400%-os nagyításnál is végtelen élességű marad.

Ha az aktuális látható ablak $[x_0, x_0 + W/z] \times [y_0, y_0 + H/z]$, és a felhasználó $\mathbf{f} = (f_x, f_y)$ fókuszpont körül $z \to z'$ nagyítást végez (`Ctrl + egérgörgő` vagy pinch), akkor a fókuszpont relatív képernyő-aránya:
$$u = \frac{f_x - x_0}{W / z}, \qquad v = \frac{f_y - y_0}{H / z}$$
invariáns marad az új eltolással:
$$x_0' = f_x - u \cdot \frac{W}{z'}, \qquad y_0' = f_y - v \cdot \frac{H}{z'}$$

### 2.3. 3D világ- és kamerakoordináta-rendszer (`src/engine/math3d/vectors3d.ts`)
- **Jobbsodrású 3D világkoordináták:** $+x$ jobbra, $+y$ felfelé, $+z$ a néző felé.
- **Gömbkoordinátás orbit-kamera** (`yaw` $= \psi$, `pitch` $= \theta$, fókusztávolság $d > 0$, lépték $s = s_0 \cdot z_{\text{3D}}$):
  1. Vízszintes elforgatás az $y$ tengely körül:
     $$\mathbf{p}_1 = \mathbf{R}_y(\psi)\mathbf{p} = \begin{pmatrix} x\cos\psi + z\sin\psi \\ y \\ -x\sin\psi + z\cos\psi \end{pmatrix}$$
  2. Függőleges billentés az $x$ tengely körül ($\theta \in [-1{,}42;\; +1{,}42]\text{ rad}$, gimbal-lock elkerülése):
     $$\mathbf{p}_2 = \mathbf{R}_x(\theta)\mathbf{p}_1 = \begin{pmatrix} x_1 \\ y_1\cos\theta - z_1\sin\theta \\ y_1\sin\theta + z_1\cos\theta \end{pmatrix}$$
  3. Perspektivikus projekció (ha $d > 0$; $d = 0$ esetén ortografikus):
     $$\kappa = \frac{d}{\max(0{,}2,\; d - z_2)}, \qquad x_{\text{2D}} = c_x + x_2 \cdot s \cdot \kappa, \qquad y_{\text{2D}} = c_y - y_2 \cdot s \cdot \kappa, \qquad \text{depth} = z_2$$
  A `max(0.2, d - z_2)` alsó korlát kizárja a nullával való osztást és a kamera mögötti inverziós szingularitást.

---

## 3. 2D Euklideszi geometria és szerkesztési algoritmusok (`src/engine/math2d/`)

### 3.1. Vektor-alapműveletek és metszéspontok (`vectors.ts`, `intersections.ts`)

1. **Pont merőleges vetülete egyenesre (`projectPointToLine`) és tengelyes tükrözése (`reflectOverLine`):**
   Az $\mathbf{a}, \mathbf{b}$ pontokon átmenő egyenesre a $\mathbf{p}$ pont talppontja:
   $$t = \frac{(\mathbf{p} - \mathbf{a}) \cdot (\mathbf{b} - \mathbf{a})}{\|\mathbf{b} - \mathbf{a}\|^2}, \qquad \mathbf{f} = \mathbf{a} + t(\mathbf{b} - \mathbf{a}), \qquad \mathbf{p}' = 2\mathbf{f} - \mathbf{p}$$
   Szakasznál (`distanceToSegment`) $t$ a $[0, 1]$ intervallumra szorítva.

2. **Két egyenes metszéspontja (`lineLineIntersect`):**
   $\mathbf{r} = \mathbf{a}_2 - \mathbf{a}_1$ és $\mathbf{s} = \mathbf{b}_2 - \mathbf{b}_1$ irányvektorokkal, a 2D determinánssal ($\mathbf{u} \times \mathbf{v} = u_x v_y - u_y v_x$):
   $$\Delta = \mathbf{r} \times \mathbf{s}$$
   Ha $|\Delta| < 10^{-9}$, az egyenesek párhuzamosak (visszatérés: `null`). Egyébként:
   $$t = \frac{(\mathbf{b}_1 - \mathbf{a}_1) \times \mathbf{s}}{\Delta}, \qquad \mathbf{M} = \mathbf{a}_1 + t\mathbf{r}$$

3. **Egyenes és kör metszéspontjai (`lineCircleIntersect`):**
   Az $\mathbf{a} + t\mathbf{d}$ ($\mathbf{d} = \mathbf{b} - \mathbf{a}$) paraméteres egyenlet behelyettesítése $\|\mathbf{p} - \mathbf{c}\|^2 = r^2$ egyenletbe ($\mathbf{f} = \mathbf{a} - \mathbf{c}$):
   $$A t^2 + B t + C = 0, \qquad A = \mathbf{d}\cdot\mathbf{d},\quad B = 2(\mathbf{f}\cdot\mathbf{d}),\quad C = \mathbf{f}\cdot\mathbf{f} - r^2$$
   Diszkrimináns: $D = B^2 - 4AC$.
   - Ha $D < -10^{-4}$: nincs valós metszéspont.
   - Ha $-10^{-4} \le D < 0$: érintési tolerancia miatt $D := 0$ (numerikus kerekítési hibából adódó érintő-elvesztés elkerülése!).
   - Ha a két gyökhöz tartozó pont távolsága $< 10^{-3}$, egyetlen érintési pontot ad vissza.

4. **Két kör metszéspontjai (`circleCircleIntersect` — hatványvonal / radikálistengely módszer):**
   Középpontok távolsága $d = \|\mathbf{c}_2 - \mathbf{c}_1\|$. Ha $d < 10^{-6}$, vagy $d > r_1 + r_2 + 10^{-6}$, vagy $d < |r_1 - r_2| - 10^{-6}$, nincs metszéspont (`null`). Egyébként:
   $$a = \frac{r_1^2 - r_2^2 + d^2}{2d}, \qquad h = \sqrt{\max(0,\; r_1^2 - a^2)}$$
   Egységvektorral $\hat{\mathbf{u}} = \frac{\mathbf{c}_2 - \mathbf{c}_1}{d}$ és normálvektorral $\hat{\mathbf{n}} = (-u_y, u_x)$:
   $$\mathbf{p}_0 = \mathbf{c}_1 + a\hat{\mathbf{u}}, \qquad \mathbf{M}_{1,2} = \mathbf{p}_0 \pm h\hat{\mathbf{n}}$$
   Ez a képlet trigonometrikus hívások nélkül, pusztán négyzetgyökkel és alapműveletekkel adja a két szimmetrikus metszéspontot, stabil sorrendben (`index: 0 | 1`).

### 3.2. Háromszög nevezetes pontjai és sokszög-algoritmusok (`polygons.ts`)
- **Súlypont (`centroid`):** $\mathbf{S} = \frac{\mathbf{A} + \mathbf{B} + \mathbf{C}}{3}$.
- **Körülírt kör középpontja (`circumcenter`):**
  $$D = 2\bigl(x_A(y_B - y_C) + x_B(y_C - y_A) + x_C(y_A - y_B)\bigr)$$
  $|D| < 10^{-6}$ esetén kollineáris (`null`), egyébként a zárt determináns-képlet adja $\mathbf{O}$-t.
- **Magasságpont (`orthocenter`):** Két magasságvonal ($\mathbf{A}\mathbf{f}_A$ és $\mathbf{B}\mathbf{f}_B$) metszéspontja `lineLineIntersect`-tel. (A tesztek ellenőrzik az **Euler-egyenes** egzakt tulajdonságait: kollinearitás és $\|\mathbf{S}\mathbf{M}\| = 2\|\mathbf{S}\mathbf{O}\|$.)
- **Beírt kör (`incenter`):** Oldalhosszakkal $a = \|\mathbf{BC}\|, b = \|\mathbf{AC}\|, c = \|\mathbf{AB}\|$ és kerülettel $p = a+b+c$:
  $$\mathbf{I} = \frac{a\mathbf{A} + b\mathbf{B} + c\mathbf{C}}{p}, \qquad r = \operatorname{dist}(\mathbf{I}, \overline{\mathbf{AB}})$$
- **Általános egyszerű sokszög területe (`polygonArea` — Gauss-féle cipőfűző / Shoelace képlet):**
  $$T = \frac{1}{2}\left|\sum_{i=0}^{n-1} (x_i y_{i+1} - x_{i+1} y_i)\right| \quad (\text{ciklikus indexeléssel})$$
- **Heron-képlet (`triangleAreaHeron`):** $s = \frac{a+b+c}{2}$, $T = \sqrt{\max(0, s(s-a)(s-b)(s-c))}$.

---

## 4. Dinamikus Parametrikus Szerkesztő Solver (`src/engine/solver/sandboxEngine.ts`)

A *Szabad Szerkesztő Homokozó* dinamikus geometriai motorja (hasonlóan a GeoGebra / Euclidea elvéhez) **irányított aciklikus függőségi gráfként (DAG)** tárolja a szerkesztést.

### 4.1. Objektum-hierarchia és kiértékelés (`resolveSandbox`)
- **Szabad pontok (`freePoint`):** Közvetlen koordináta $(x, y)$.
- **Származtatott pontok:**
  - `midpoint(p1, p2)` $\mapsto \frac{\mathbf{p}_1 + \mathbf{p}_2}{2}$
  - `intersection(obj1, obj2, index)` $\mapsto$ `intersectCurves(c1, c2)[index]` (stabil ágválasztás `0 | 1`)
- **Görbék:** `segment(p1, p2)`, `line(p1, p2)`, `perpLine(throughPoint, refObjId)`, `circle(center, radiusPoint)`.
- **Mérések:** `angle(p1, vertex, p2)` $\mapsto \arccos\!\left(\operatorname{clamp}\!\left(\hat{\mathbf{u}}\cdot\hat{\mathbf{v}}, -1, 1\right)\right) \cdot \frac{180^\circ}{\pi}$.

A `resolveSandbox` minden egérmozdulatnál $O(|V| + |E| + |C|^2)$ időben újraszámítja az összes függő pontot és az élő jelölt metszéspontokat (`intersections`), ahol $|C|$ a görbék száma.

### 4.2. Kaszkádolt törlés és Aranymetszés-detektor
- **Kaszkádolt törlés (`removeObjectCascade`):** Fixpont-iterációval eltávolít minden olyan objektumot, amely közvetlenül vagy tranzitívan hivatkozik a törölt azonosítóra — így nem maradhat árván maradt (dangling) hivatkozás.
- **Aranymetszés-felismerő (`SandboxWorkspace.tsx`):** Minden élő szakaszpárra $(l_i, l_j)$ ellenőrzi a $\left|\frac{\max(l_i, l_j)}{\min(l_i, l_j)} - \varphi\right| < 0{,}015$ feltételt ($\varphi = \frac{1+\sqrt{5}}{2} \approx 1{,}618034$).

---

## 5. 3D Geometria, Rodrigues-forgatás és Renderelés (`src/engine/math3d/`, `Viewport3D.tsx`)

### 5.1. Rodrigues-féle tengely körüli forgatás (`rotateAroundAxis`)
Egy tetszőleges $\mathbf{p} \in \mathbb{R}^3$ pont elforgatása az $\mathbf{o}$ ponton átmenő, $\hat{\mathbf{k}}$ egységvektor irányú tengely körül $\theta$ szöggel ($\mathbf{v} = \mathbf{p} - \mathbf{o}$):
$$\mathbf{p}' = \mathbf{o} + \mathbf{v}\cos\theta + (\hat{\mathbf{k}} \times \mathbf{v})\sin\theta + \hat{\mathbf{k}}(\hat{\mathbf{k}} \cdot \mathbf{v})(1 - \cos\theta)$$

**Alkalmazás a kocka, téglatest és négyoldalú gúla kiteríthető testhálójában (`cube-net-3d`, `cuboid-net-3d`, `pyramid-net-3d`):**
- **Kocka és téglatest (`cube-net-3d`, `cuboid-net-3d`):** A `unfoldPct` $\in [0, 100]$ csúszkából a hajtási szög $\theta = \frac{100 - \text{unfoldPct}}{100}\cdot\frac{\pi}{2}$. A 4 oldallap egyszeri Rodrigues-forgatással hajlik fel, a **6. (fedő-) lap** pedig **hierarchikus összetett forgatást** kap (először a hátsó lap felső csuklóéle, majd annak alsó alapéle körül). Téglatestnél ($a \ne b \ne c$) 3 színpár jeleníti meg a $2ab + 2ac + 2bc$ felszínt.
- **Szabályos négyoldalú gúla csillaghálója (`pyramid-net-3d`):** Alapél $a$ ($h = a/2$), testmagasság $m$, oldallap-magasság $m_o = \sqrt{h^2 + m^2}$. Az alaplap $y = y_0$ síkjában kifelé fekvő háromszög csúcsának távolsága az éltől $m_o$. A zárt állapothoz szükséges egzakt csuklószög:
  $$\gamma_{\text{zárt}} = \arccos\!\left(-\frac{h}{m_o}\right) \in \left(\frac{\pi}{2}, \pi\right)$$
  mivel $z(\gamma) = h + m_o\cos\gamma = 0$ és $y(\gamma) = y_0 + m_o\sin\gamma = y_0 + m$. Így `0%`-nál mind a 4 háromszög csúcsa egzaktul az $(0, y_0 + m, 0)$ gúlacsúcsban találkozik, `100%`-nál pedig pontosan az $y = y_0$ síkba terül ki.

### 5.1.1. Egyenes körhenger izometrikus (nyúlásmentes) kiterítése (`cylinder-cone-net-3d`)
A görbült hengerpalást $t \in [0, 1]$ paraméter szerinti síkba gördítését **állandó ívhosszúságú görbület-csökkentéssel** modellezzük a rögzített hátsó $(x = 0, z = -r)$ érintőalkotó körül. Az ívhossz-koordináta $s \in [-\pi r, +\pi r]$, az aktuális görbület $\kappa(t) = \frac{1-t}{r}$ és görbületi sugár $R(t) = 1/\kappa(t)$:
$$x(s, t) = R(t)\sin\bigl(s\kappa(t)\bigr), \qquad z(s, t) = -r + R(t)\Bigl(1 - \cos\bigl(s\kappa(t)\bigr)\Bigr)$$
Határértékben ($t \to 1^-$) $x(s, 1) = s$ és $z(s, 1) = -r$, vagyis pontosan $2\pi r \times m$ síktéglalap jön létre, miközben minden köztes $t$-nél megmarad a $2\pi r$ teljes ívhossz (valódi izometria, $K_{\text{Gauss}} = 0$). Az alsó és felső alapkör a $(0, \pm m/2, -r)$ csuklópontban az $x$-tengely körül $\pm\frac{\pi}{2}t$ szöggel forogva pontosan ugyanabba a $z = -r$ síkba terül ki.

### 5.2. Sík–szakasz metszéspont és Poliéder-generátorok (`solids.ts`)
- **Sík–szakasz metszés (`planeSegmentIntersect`):** $(\mathbf{p} - \mathbf{p}_0)\cdot\mathbf{n} = 0$ sík és $\mathbf{a} + t(\mathbf{b} - \mathbf{a})$ szakasz metszése:
  $$t = \frac{\mathbf{n}\cdot(\mathbf{p}_0 - \mathbf{a})}{\mathbf{n}\cdot(\mathbf{b} - \mathbf{a})}$$
  Ha $|\mathbf{n}\cdot(\mathbf{b}-\mathbf{a})| < 10^{-9}$ vagy $t \notin [-10^{-6}, 1+10^{-6}]$, nincs metszéspont.
- **Poliéder-hálók:** `createCuboid`, `createCube`, `createRegularPyramid`, `createRegularPrism` mind kifelé mutató lap-orientációval és duplikátummentes él-kivonatolással (`extractEdges`) készülnek.
- **Egzakt térfogat- és felszínképletek:** Téglatest ($V = abc$, $A = 2(ab+bc+ac)$, $D = \sqrt{a^2+b^2+c^2}$), gúla ($V = \frac{T_a h}{3}$), henger, kúp és gömb (Arkhimédész $1 : 2 : 3$ aránya egységtesztelve).

### 5.3. Láthatóság és árnyékolás (`Viewport3D.tsx`)
- **Mélységrendezés (Painter's Algorithm):** Minden látható primitívhez kiszámítjuk a kameratérbeli átlagos $z_2$ mélységét (`depth`), és hátulról előre (`a.depth - b.depth`) rajzoljuk ki őket. A kiemelt metszetgörbék és átlók opcionális `alwaysOnTop` prioritással biztosítják a tananyag-központú olvashatóságot az áttetsző testeken belül.
- **Kétoldalas diffúz Lambert-árnyékolás:**
  A kameratérbe transzformált lap normálvektorával $\hat{\mathbf{n}} = \frac{(\mathbf{p}_1-\mathbf{p}_0)\times(\mathbf{p}_2-\mathbf{p}_0)}{\|(\mathbf{p}_1-\mathbf{p}_0)\times(\mathbf{p}_2-\mathbf{p}_0)\|}$ és rögzített fényiránnyal $\hat{\mathbf{l}} = \operatorname{norm}(0{,}45;\; 0{,}82;\; 0{,}65)$:
  $$I = 0{,}70 + 0{,}35\,|\hat{\mathbf{n}} \cdot \hat{\mathbf{l}}|$$
  Az effektív lap-opacitás $\operatorname{clamp}(\alpha_0 \cdot I,\; 0{,}08,\; 0{,}85)$, amely természetes 3D térlátást ad külső WebGL shader nélkül is.

---

## 6. Speciális analitikus modellek a leckékben

### 6.1. 3D Kettős kúp és egzakt kúpszeletek (`conic-sections-3d`)
- **Kettős kúp egyenlete:** Csúcs az origóban $\mathbf{O}(0,0,0)$, tengely az $y$-tengely, félnyílásszög $\alpha$ ($\tan\alpha = R/H$, ahol $R = 1{,}45$, $H = 2{,}05$, tehát $\alpha \approx 35{,}27^\circ$, az alkotó vízszintessel bezárt szöge $90^\circ - \alpha \approx 54{,}73^\circ$):
  $$x^2 + z^2 = (y \tan\alpha)^2$$
- **Antipodális alkotók:** A $12$ alkotóegyenes az alsó kör $\bigl(R\cos\varphi, -H, R\sin\varphi\bigr)$ pontját a felső kör **antipodális** $\bigl(-R\cos\varphi, +H, -R\sin\varphi\bigr)$ pontjával köti össze, így minden alkotó pontosan az $\mathbf{O}(0,0,0)$ csúcson halad át.
- **Metszősík egyenlete:** Az $(0, y_0, 0)$ ($y_0 = -0{,}72$) ponton átmenő, vízszinteshez képest $\theta \in [0^\circ, 78^\circ]$ szögben döntött sík:
  $$y = y_0 + x\tan\theta$$
- **Egzakt poláris/parametrikus metszetgörbe:**
  Behelyettesítve $x = y\tan\alpha\cos\varphi$ ($z = y\tan\alpha\sin\varphi$) alakot a sík egyenletébe:
  $$y(\varphi) = \frac{y_0}{1 - e\cos\varphi}, \qquad \text{ahol}\quad e = \tan\alpha \cdot \tan\theta$$
  Mivel a kúp félnyílásszöge $\alpha$, a görbe típusa **egzaktul** az $e$ excentricitás szerint alakul:
  - $\theta = 0^\circ \implies e = 0$: **Kör**
  - $0 < e < 1$ ($\theta < 90^\circ - \alpha \approx 54{,}7^\circ$): **Ellipszis**
  - $e = 1$ ($\theta \approx 54{,}7^\circ$): **Parabola**
  - $e > 1$ ($\theta > 54{,}7^\circ$): **Kétágú hiperbola** (egy ág az alsó $y < 0$, egy ág a felső $y > 0$ kúppaláston!)
- **Aszimptota- és határvágás:** A mintavételezés során a $|1 - e\cos\varphi| < 0{,}04$ póluskörnyezetet és a $|y| > H$ kúpperemen túli szakaszokat külön polivonal-ágakra bontjuk, így a parabola és a kétágú hiperbola soha nem húz át téves összekötő vonalat az aszimptotán.

### 6.2. Aranymetszés 4 klasszikus modellje (`goldenRatio.ts`)
- **Állandó:** $\varphi = \frac{1+\sqrt{5}}{2} \approx 1{,}6180339887$.
- **Belső osztás (`golden-inner`):** Derékszögű $\triangle ABM$ ($BM = a/2$, $AM = \frac{\sqrt{5}}{2}a$), körívvel $AP = AM - BM = \frac{\sqrt{5}-1}{2}a = \frac{a}{\varphi}$.
- **Arany téglalap & spirál (`golden-rectangle`):** $n$ iteratív négyzet-levágás negyedkörös SVG ívekkel (`buildArcPath`), közelítve a logaritmikus arany spirált.
- **Szabályos ötszög (`golden-pentagon`):** Átló és oldal egzakt aránya $d/a = 2\cos 36^\circ = \varphi$.
- **George Odom (1983) tétele (`golden-odom`):** Szabályos háromszög két oldalfelezőjének egyenese a körülírt kört pontosan $\varphi$ arányban metszi.

---

## 7. Numerikus stabilitás, szingularitások és automatizált verifikáció

| Eset / Kockázat | Védelem a kódban | Hely |
|---|---|---|
| Párhuzamos egyenesek osztás nullával | $\|\Delta\| < 10^{-9} \Rightarrow \text{null}$ | `intersections.ts` |
| Érintő egyenes–kör negatív kerekítési diszkrimináns | $-10^{-4} \le D < 0 \Rightarrow D := 0$ | `intersections.ts` |
| Kollineáris 3 pont körülírt köre | $\|D\| < 10^{-6} \Rightarrow \text{null}$ | `polygons.ts` |
| $\arccos$ tartományon kívüli kerekítés ($1{,}0000001$) | `clamp(dot, -1, 1)` | `vectors.ts`, `vectors3d.ts` |
| 3D kamera mögötti perspektivikus pólus | `Math.max(0.2, d - z2)` | `vectors3d.ts` |
| Hiperbola aszimptota-pólus ($1 - e\cos\varphi = 0$) | Pólus-küszöb $0{,}04$ + ág-szétválasztás | `nat3dSolids.ts` |
| Képernyő $\leftrightarrow$ SVG léptékhiba zoom/pan/wide kijelzőn | Natív `svg.getScreenCTM().inverse()` | `GeometryCanvas.tsx`, `SandboxWorkspace.tsx` |

### Automatizált matematikai tesztelés (`Vitest`)
A matematikai állítások regresszióját a [src/engine/__tests__/engine.test.ts](../src/engine/__tests__/engine.test.ts) tesztkészlet ellenőrzi (`npm test` — jelenleg **16/16 sikeres teszt**):
- Aranymetszés azonosságai ($\varphi - 1 = 1/\varphi$, $\varphi^2 = \varphi + 1$).
- Kör–kör és egyenes–kör egzakt metszéspontok.
- Háromszög nevezetes pontjai, Euler-egyenes kollinearitása és $SM = 2 \cdot SO$, beírt kör $T = r\cdot s$.
- Cipőfűző sokszögterület és Heron-képlet.
- 3D Rodrigues tengely körüli forgatás és 3D sík–szakasz metszés.
- Poliéder Euler-topológia (kocka: 8 csúcs / 12 él / 6 lap) és Arkhimédész $1:2:3$ térfogatarány.
- Parametrikus DAG solver: $60^\circ$-os szabályos háromszög invarianciája pont-húzás alatt + kaszkádolt törlés.
- Kocka és téglatest testháló $100\%$-os síkbaterülése és $0\%$-os egzakt záródása.
- Szabályos négyoldalú gúla csillagháló 4 csúcsának egzakt találkozása $(0, y_0+m, 0)$-ban (`0%`) és síkbaterülése (`100%`).
- Egyenes körhenger izometrikus palást-kigördítése pontosan $2\pi r$ szélességű téglalappá és két $z=-r$ síkban fekvő körlappá (`100%`).
- Síkidomok (téglalap/négyzet, háromszög/paralelogramma, rombusz/deltoid) egzakt kerület- és területmérése.
- 3D kettős kúp mind a 4 kúpszelete (`Kör`, `Ellipszis`, `Parabola`, 2-ágú `Hiperbola`).
- Fókuszpont-invariáns 2D `viewBox` zoom transzformáció (`computeZoomAroundPoint`).

---

## 8. Változásnapló (Matematikai modell)

### `v2.7.0` (2026-12-13)
- **Játéksarok pontozási és jelvény-modell (`src/data/gamesData.ts`):** lépcsőzetes szögbecslési hibatolerancia-függvény (`scoreAngleGuess`: $\Delta\alpha \le 3^\circ \to 100$, $\le 8^\circ \to 80$, $\le 15^\circ \to 55$, $\le 25^\circ \to 30$, $>25^\circ \to 10$), valamint determinisztikus jelvény-kiértékelés (`computeEarnedBadgeIds`). Vitest lefedettség **24/24** tesztre bővítve.

### `v2.6.0` (2026-12-13)
- **Élő geometriai küldetés-predikátumok (`src/data/playfulGuides.ts`):** a 2D/3D jelenetek kiszámolt állapotára épülő determinisztikus ellenőrző predikátumok (`MissionCheckContext`: pontos $90^\circ$-os derékszög, $180^\circ<\alpha<360^\circ$ homorúszög, $P\in e$ illeszkedés, merőleges/párhuzamos egyenesek, konkáv sokszög, négyzet/rombusz feltétel, $0\%/100\%$ 3D kiterítés, kör/hiperbola kúpszeletek). Vitest lefedettség **22/22** tesztre bővítve.

### `v2.5.1` (2026-12-10)
- A matematikai modellek és algoritmusok változatlanok; a Cloudflare Workers Static Assets deploy konfiguráció (`wrangler.jsonc`, `.node-version`) került be.

### `v2.5.0` (2026-11-25)
- **Fogalomgyűjtemény (`src/data/glossary.ts`):** 48 hivatalos magyar NAT geometriai definíció, jelölés és KaTeX képlet strukturált összekapcsolása a 46 interaktív modellel; Vitest tesztkészlet **20/20** tesztre bővítve a fogalomtár referenciális és LaTeX-escape ellenőrzésével.

### `v2.4.0` (2026-11-25)
- **Bevezető geometriai alapfogalmak modelljei (`natIntroFoundations.ts`):** illeszkedési távolság-teszt ($P \in e \iff d(P, e) = 0$ merőleges talpponttal), két egyenes kölcsönös helyzetének osztályozása ($\alpha \in [0^\circ, 90^\circ]$ és párhuzamos eltolás), $0^\circ\text{–}360^\circ$ orientált szögosztályozás (`classifyAngleHu` — mind a 7 hivatalos kategória), valamint orientáció/keresztszorzat-alapú konvex–konkáv sokszögteszt ($\mathbf{v}_{42} \times (\mathbf{P} - \mathbf{V}_4)$). Vitest lefedettség **19/19** tesztre bővítve.

### `v2.3.0` (2026-11-25)
- A matematikai modellek és algoritmusok változatlanok; a KaTeX képletrendező (`MathText.tsx`) `trust: false`, `maxExpand: 100`, `maxSize: 500` biztonsági korlátokkal és tiszta szöveges hiba-fallbackkel lett keményítve, a Vitest tesztkészlet **17/17** tesztre bővült a tároló-szanitizálási teszttel.

### `v2.2.0` (2026-11-25)
- **Síkidomok kerület/terület átdarabolási modellek (`natPlaneFigures.ts`):** egységnégyzet-rács lefedés ($T=ab$), paralelogramma→téglalap nyírásos/eltolásos átdarabolás ($T=am_a$, $T_\triangle = am_a/2$), rombusz/deltoid 4 sarokháromszög kihajtása ($T = ef/2$).
- **3D testek kiterítési modelljei (`nat3dSolidsExtended.ts`):** téglatest 3-színpáros hierarchikus Rodrigues-testháló, szabályos négyoldalú gúla egzakt $\gamma = \arccos(-h/m_o)$ csillagháló, valamint egyenes körhenger nyúlásmentes (izometrikus, $\kappa(t) = (1-t)/r$) palást-kigördítése + csuklós alapkörök. Vitest lefedettség **16/16** tesztre bővítve.

### `v2.1.0` (2026-11-25)
- Dokumentáció létrehozása szakmai lektorálási igényekhez igazítva (2D/3D transzformációk, szerkesztési algebrák, DAG solver, Rodrigues-forgatás, kúpszelet-analitika, numerikus stabilitás).
- Fókuszpont-invariáns `viewBox` nagyítási/eltolási transzformáció (`useCanvasZoom.ts` / `computeZoomAroundPoint`) és 3D skálázó zoom hozzáadása 2D, 3D és Homokozó vásznakhoz, egységteszttel igazolva.
