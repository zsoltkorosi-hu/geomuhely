# GeoMűhely — Felhasználói Útmutató (Diákoknak és Tanároknak)

Üdvözlünk a **GeoMűhelyben**! Ez az interaktív geometriai webalkalmazás azért készült, hogy ne csak bemagold a geometriai tételeket és szerkesztéseket, hanem **saját kezeddel mozgatva lásd meg, miért igazak**.

> **Elérés helyi futtatáskor:** `http://localhost:5173`  
> **Támogatott eszközök:** Mobiltelefon, tablet (ujjal is kényelmesen!), laptop és asztali számítógép  
> **Utolsó frissítés:** 2026-12-13 (`v2.7.0`)

---

## 1. Tájékozódás a magyar tanterv (NAT 5–12. évfolyam) mentén

A **NAT tantervi térkép** (kezdőlap) és a bal oldali **Menü** a legelső alapfogalmaktól indulva, pontos tantervi sorrendben tartalmazza mind a **46 interaktív (2D és 3D!) leckét**:

### Általános iskola — Felső tagozat (5–8. évfolyam, 17 lecke)
1. **5–6. évfolyam — Szögek, tükrözés és alapszerkesztések** *(6 lecke — Alapozás)*
   - Szögpárok és párhuzamos egyenesek szögei (csúcsszögek, mellékszögek, váltó- és egyállású szögek)
   - Háromszög belső szögeinek összege ($180^\circ$)
   - Tengelyes tükrözés (mozgatható háromszög és tükörtengely)
   - Szakaszfelező merőleges szerkesztése
   - Szögfelező szerkesztése
   - Szabályos hatszög és háromszög körbe
2. **7. évfolyam — Háromszögek, sokszögek, négyszögek és Thalész** *(6 lecke — Alapozás & Felvételi)*
   - Háromszög-egyenlőtlenség ($a + b > c$) két körrel
   - Sokszögek belső szögei és átlóinak száma ($n = 3\text{–}10$ csúszkával)
   - Trapéz és négyszögek területe ($180^\circ$-os átdarabolás téglalappá!)
   - Thalész-tétel (félkörbe írt derékszög)
   - A háromszög beírt köre és a $T = r \cdot s$ képlet
   - Érintő szerkesztése külső pontból körhöz
3. **8. évfolyam — Püthagorasz, kör, hasonlóság és térgeometria** *(5 lecke — Felvételi mag)*
   - Püthagorasz-tétel — Vizuális átdarabolás ($0\% \to 100\%$ csúszkával!)
   - A kör kerülete ($2r\pi$) és területe ($r^2\pi$) körcikkek összefésülésével
   - Középpontos hasonlóság — Nagyítás, kicsinyítés ($\lambda$ és $\lambda^2$ területarány)
   - Párhuzamos szelők tétele és szakasz felosztása $n$ egyenlő részre
   - Térgeometria (3D): Henger, gömb és kúp — Arkhimédész $1 : 2 : 3$ aránya

### Középiskola — Gimnázium és Technikum (9–12. évfolyam, 16 lecke)
4. **9–10. évfolyam — Euklidész, körgeometria, vektorok és aranymetszés** *(9 lecke)*
   - Magasságtétel ($m^2 = pq$) és befogótétel ($a^2 = cq, b^2 = cp$)
   - Kerületi és középponti szögek tétele
   - Húrnégyszögek tétele ($\alpha + \gamma = 180^\circ$)
   - Háromszög nevezetes pontjai és az Euler-egyenes ($O, S, M$ és a $2:1$ arány)
   - Vektorok a síkban — Összeadás és skaláris szorzat ($\vec{a}\cdot\vec{b} = 0$ merőlegesség-teszt)
   - **Aranymetszés 4 különböző szerkesztési módszerrel:**
     1. Klasszikus belső osztás derékszögű háromszöggel
     2. Négyzetből aranytéglalap + állítható arany spirál
     3. Szabályos ötszög és pentagramma
     4. Odom-módszer (egyenlő oldalú háromszög + köré írt kör)
5. **10–11. évfolyam — Trigonometria és egységkör** *(4 lecke — Érettségi mag)*
   - Egységkör és szögfüggvények ($0^\circ\text{–}360^\circ$: $\sin, \cos, \tan$)
   - Szinusztétel — A köré írt kör $2R$ átmérője
   - Koszinusztétel — Az általánosított Püthagorasz-tétel
   - Trigonometrikus területképlet ($T = \frac{1}{2}ab\sin\gamma$)
6. **11–12. évfolyam — Koordinátageometria és kúpszeletek** *(3 lecke — Érettségi)*
   - Az egyenes egyenlete (normálvektoros $Ax + By = C$ és meredekséges $y = mx + b$ alak)
   - A kör egyenlete a koordinátarendszerben: $(x - u)^2 + (y - v)^2 = r^2$
   - A parabola fókuszpont–vezéregyenes definíciója ($PF = PD$)

> **Tipp:** A bal oldali menü tetején lévő 3 piktogramos gombbal bármikor válthatsz az **Évfolyam** (NAT 5–12.), **Témakör** (8 geometriai téma) és **A–Z** (magyar ábécé sorrend) menünézetek között! A kezdőlapon a **Teljes tanterv / Általános iskola / Középiskola** gombokkal és az **évfolyam-szűrőkkel** (`5–6.`, `7.`, `8.`...) egyetlen koppintással leszűkítheted a saját osztályod tananyagára, a keresőben pedig évfolyamra (`8. évf.`) vagy vizsgaszintre (`érettségi`, `felvételi`) is kereshetsz.

---

## 2. Hogyan használd az interaktív leckéket?

1. **Mozgasd a piros pontokat!**  
   Minden ábrán a piros gyűrűvel jelölt pontokat egérrel vagy **ujjal** szabadon húzhatod. Figyeld közben a rajztábla alatti **élő mérési sávot** — látni fogod, hogy az aranymetszés ($\varphi = 1{,}6180$), a Thalész-féle $90^\circ$ vagy a $180^\circ$-os szögösszeg akármilyen állásban változatlan marad!
2. **Nézd meg lépésről lépésre a szerkesztést!**  
   A rajztábla alatti lejátszóval (**Előző**, **Lejátszás elölről / Szünet**, **Következő**, vagy a számozott gombokkal) pontosan követheted, milyen sorrendben kell használni a körzőt és a vonalzót.
3. **Használd a rajztábla kapcsolóit:**
   - **Segédvonalak:** elrejtheted vagy megjelenítheted a szaggatott köríveket és segédvonalakat.
   - **Feliratok / Rács:** tisztább nézethez ki-be kapcsolhatók.
   - **Alaphelyzet:** egy kattintással visszaállítja az ábrát a kiinduló állapotba.
   - **SVG és PDF export:** bármelyik lecke aktuális állapotát (a beállított pontokkal, lépéssel és élő mérésekkel együtt) elmentheted vektoros **SVG** képként vagy nyomtatható, A4 fekvő **PDF ábralapként** (házi feladathoz, prezentációhoz vagy órai kinyomtatáshoz)!
   - **Nagyítás és kicsinyítés (`Ctrl + egérgörgő` vagy `− / 100% / +` gombok):** minden 2D és 3D leckében, valamint a Szerkesztő Homokozóban is belenagyíthatsz a finom részletekbe (`50%–400%` között) a jobb alsó sarokban lévő nagyítógombokkal, **`Ctrl + egérgörgővel`** vagy érintőpadon kétujjas csippentéssel! Nagyított 2D nézetben az üres háttér húzásával el is tolhatod az ábrát, a **`100%`** gombra (vagy az *Alaphelyzet* gombra) kattintva pedig azonnal visszaugrik az eredeti méretre.
   - **Teljes képernyő / Normál nézet:** a kék **Teljes képernyő** gombbal a rajztábla (a lejátszóval és mérésekkel együtt) kitölti az egész képernyőt — kiváló mobilra, tabletre és tantermi kivetítésre is! Visszalépéshez kattints a **Normál nézet** gombra vagy nyomd meg az `Esc` billentyűt.
   - **Extra csúszkák** (egyes leckéknél): pl. *Arany spirál íveinek száma*, *Püthagorasz átdarabolás*, *Egyenlő részek száma*, *Köré írt kör sugara*.
4. **Olvasd el a közérthető bizonyítást és teszteld magad!**  
   Az ábra alatt 4 fül segíti a megértést:
   - **Szerkesztés lépései:** kattints bármelyik lépésre, és az ábra odaugrik.
   - **Közérthető bizonyítás:** rövid, érthető magyarázatok képletekkel és **„Mutasd az ábrán”** gombokkal.
   - **Kísérletezz & Érdekességek:** felfedező mini-feladatok és matematikatörténeti sztorik.
   - **Ellenőrző kvíz:** ha helyesen válaszolsz, a lecke zöld pipát kap, és a bal oldali haladásjelző elmenti az eredményedet!
5. **NAT útmutató és előzmények:**  
   Minden lecke tetején látod, mikor és hogyan tanulják az iskolában, és ha egy korábbi tételre épül (pl. a kör egyenlete a Püthagorasz-tételre), az **Előzmény** gombra kattintva rögtön átismételheted.

---

## 3. A Szabad Szerkesztő Homokozó használata

A bal oldali menüből vagy a kezdőlapról megnyitható a **Szerkesztő homokozó**, ahol teljesen szabadon szerkeszthetsz körzővel és vonalzóval:

### Elérhető eszközök
- **Mozgatás:** húzz el bármelyik piros alappontot — a rá épülő körök, felezőpontok, merőlegesek és metszéspontok **együtt mozognak vele**!
- **Pont:** új pont elhelyezése bárhová, vagy metszéspont rögzítése.
- **Szakasz / Egyenes:** két pont összekötése (a szakaszok hossza élőben látható).
- **Körző:** 1. koppintás = középpont, 2. koppintás = körvonal egy pontja.
- **Felezőpont:** két pont kijelölésével létrehozza a pontos felezőpontot.
- **Merőleges:** 1. koppintás = egy szakasz vagy egyenes, 2. koppintás = pont, amelyen a merőleges áthalad.
- **Szög:** 3 pont kijelölésével ($A \to \text{csúcs} \to C$) élő szögmérést helyez el.
- **Törlés:** bármely elem (és a rá épülő elemek) eltávolítása.

### Hasznos trükkök (mobilon és tableten is!)
- **Arany metszéspont-célkeresztek:** amikor két kör vagy egyenes metszi egymást, rajzolási módban egy finom **szaggatott arany gyűrű** mutatja a metszéspontot — koppints rá bátran ujjal, és a program hajszálpontosan rögzíti!
- **Mégse gomb (`Esc`):** ha félbehagynál egy kört vagy merőlegest, a kék útmutató sávban lévő **Mégse** gombbal azonnal megszakíthatod.
- **Teljes képernyő / Normál nézet:** telefonon, tableten vagy kivetítőn egy koppintással teljes képernyőre teheted a szerkesztőtáblát, és a **Normál nézet** gombbal (vagy `Esc`-pel) bármikor visszatérhetsz.
- **Aranymetszés-felismerő:** ha a saját szerkesztésedben két szakasz aránya $\approx 1{,}618$, a program arany jelvénnyel ünnepli a felfedezést!
- **SVG és PDF letöltés:** a kész rajzodat elmentheted vektoros `.svg` képként vagy nyomtatható A4 fekvő `.pdf` ábralapként a mért szakaszhosszakkal együtt.
- **Sablonok és kihívások:** próbáld ki a kész *Euklidész I.1 (Szabályos háromszög)* mintát, vagy oldd meg a *Kihívás: Aranymetszés* és *Kihívás: Felezőmerőleges* feladatokat!

### Világos és Sötét mód
A jobb felső sarokban található **Sötét mód / Világos mód** gombbal bármikor válthatsz a papír-rajzlap és a szemkímélő esti műhely megjelenés között.

---

## 4. Újdonságok és fejlesztési történet

- **v2.7.0 (2026-12-13) — Játékos tanulás 2. kör: Játéksarok & Felfedező Jelvények!** Új **Játéksarok** menüpont 3 szórakoztató mini-játékkal (**Szög-saccoló bajnokság**, **„Ki vagyok én?” Alakzat-nyomozó** és **Testháló-kitaláló 2D → 3D**), saját rekordmentéssel és **6 gyűjthető Felfedező Jelvénnyel** (🧭, 📐, 🟩, 🧊, ✨, 🏆)!
- **v2.6.0 (2026-12-13) — Játékos tanulás 1. kör (Hétköznapi sztorik + Élő küldetések!):** mind a 46 lecke tetején megjelent egy színes, gyerekbarát **„Hol látod a való életben?”** történet (pizzaszelet, kutyafuttató-kerítés, konzervcímke, zseblámpa fénykúpja stb.) és **élő „Próbáld ki az ábrán!” küldetések**, amelyeket a program automatikusan érzékel, kipipál és elment, amint teljesíted őket a rajztáblán!
- **v2.5.1 (2026-12-10) — Automatikus Cloudflare élesítés beállítva:** a projekt megkapta a Cloudflare Workers (`wrangler.jsonc`) és Node 22 (`.node-version`) konfigurációt, így minden frissítés automatikusan élesedik.
- **v2.5.0 (2026-11-25) — Interaktív Fogalomgyűjtemény és Definíciók (`48` kulcsfogalom):** új, kereshető, kategória- és A–Z betűszűrős **Fogalomgyűjtemény** a bal oldali menüben és a kezdőlapon — minden definícióból és képletből egyetlen kattintással átugorhatsz a hozzá tartozó élő, animált 2D vagy 3D leckére!
- **v2.4.0 (2026-11-25) — Új Bevezető rész: Geometriai alapfogalmak (46 lecke!):** 4 látványos, teljesen az alapoktól induló interaktív lecke a tananyag élén: **Pont, egyenes, félegyenes és szakasz** ($P \in e$ illeszkedéssel), **Metsző, párhuzamos és merőleges egyenesek**, **Szögek és fajtái** (mind a 7 szögfajta $0^\circ\text{–}360^\circ$ szögmérőn), valamint a **Síkidomok világa** (háromszögek, négyszögek, konvex–konkáv sokszögek és a kör)!
- **v2.3.0 (2026-11-25) — 100% adatvédelmi és iskolai hálózat-kompatibilis kiadás:** minden betűtípus és erőforrás közvetlenül az alkalmazásból töltődik be (0 külső szerverhívás, 0 nyomkövető süti — zárt iskolai Wi-Fi-n és intraneten is működik!), valamint az oldal alján megjelent az **Adatvédelem & Impresszum** ablak egykattintásos *Helyi adatok törlése* gombbal.
- **v2.2.0 (2026-11-25) — Síkidomok (K, T) és 3D Testek kiterítése, felszíne, térfogata (42 lecke!):** 6 új, látványosan animált interaktív lecke: **Téglalap & négyzet** (egységnégyzet-feltöltéssel), **Háromszög & paralelogramma** (téglalappá átdarabolással), **Rombusz & deltoid** (4 sarok kihajtásával, $e\cdot f/2$), **3D Téglatest testháló**, **3D Négyoldalú gúla csillagháló**, és **3D Henger palástjának kigördítése $2r\pi \times m$ téglalappá**! A Témakör nézetben külön csoportot kaptak a *Síkidomok* és a *3D Testek*.
- **v2.1.0 (2026-11-25) — Nagyítás, kicsinyítés és eltolás (`Ctrl + egérgörgő` + gombok):** minden 2D és 3D leckében, valamint a Szerkesztő Homokozóban elérhető a tűéles vektoros nagyítás/kicsinyítés **`Ctrl + egérgörgővel`**, trackpad csippentéssel vagy a jobb alsó sarokban lévő `− / 100% / +` gombokkal, nagyított 2D nézetben pedig szabadon eltolható az ábra!
- **v2.0.0 (2026-11-25) — Interaktív 3D térgeometria nézet (36 lecke!):** ujjal és egérrel 360°-ban forgatható 3D vászon (*Forgat / Elöl / Felül* gombokkal, teljes képernyővel, SVG és PDF exporttal) és 3 látványos új 3D lecke: **Kocka kiteríthető testhálója (0% → 100%)**, **Téglatest lap- és testátlója (3D)**, valamint **Kúpszeletek 3D-ben (Kör → Ellipszis → Parabola → Hiperbola)**!
- **v1.9.0 (2026-11-25) — Gyorsabb betöltés és 3D-re felkészített matematikai motor:** az alkalmazás 35%-kal gyorsabban töltődik be (a PDF-exportáló és a Homokozó csak megnyitáskor töltődik le), a motorháztető alatt pedig elkészült a tesztelt 2D/3D matematikai alapmotor a közelgő interaktív 3D térgeometriai leckékhez.
- **v1.8.0 (2026-11-25) — Váltható menü nézetek (Évfolyam / Témakör / A–Z):** a bal oldali menü tetején új, piktogramos gombokkal egy kattintással válthatsz NAT évfolyam, geometriai témakör és magyar ábécé sorrend között.
- **v1.7.0 (2026-11-25) — SVG és nyomtatható PDF export minden ábrához:** mind a 33 leckében és a Szerkesztő Homokozóban elérhető az egykattintásos **SVG** (vektoros kép) és **PDF** (A4 fekvő ábralap címmel és élő mérésekkel) letöltés.
- **v1.6.0 (2026-11-25) — Teljes képernyős rajztábla mód:** új **Teljes képernyő / Normál nézet** gomb minden leckében és a Szerkesztő Homokozóban is (`Esc`-pel is bezárható), hogy kényelmesen elférjenek az ábrák mobilon, tableten és tantermi kivetítőn is.
- **v1.5.0 (2026-11-25) — Teljes tanéves NAT 2020 geometriai tananyag (33 lecke!):** 15 új interaktív lecke került be az 5. osztálytól az érettségiig — szögpárok, tengelyes tükrözés, háromszög-egyenlőtlenség, sokszögek szögei/átlói, trapéz átdarabolás, a kör területe körcikkekből ($\pi$), középpontos hasonlóság ($\lambda, \lambda^2$), 3D térgeometria (kúp–gömb–henger $1:2:3$), magasság- és befogótétel, húrnégyszögek, vektorok és skaláris szorzat, egységkör ($0^\circ\text{–}360^\circ$), $\frac{1}{2}ab\sin\gamma$ területképlet, egyenes egyenlete és a parabola.
- **v1.4.0 (2026-11-25) — Mobil-, tablet- és érintőképernyő-barát frissítés:** nagyobb, ujjal könnyen megfogható pontok és csúszkák, aktív érintési gyűrű, látható metszéspont-célkeresztek, *Mégse* és *Nagyobb rajzlap* gomb a homokozóban, teljes reszponzivitás minden kijelzőméreten.
- **v1.3.0 (2026-11-24) — Magyar NAT 2020 szerinti felépítés (5–12. évfolyam):** évfolyamonkénti tantervi térkép, fokozat- és évfolyamszűrők, iskolai módszertani útmutató és előzmény-linkek minden leckében, plusz 2 új lecke (*Háromszög szögösszege 180°* és *A kör egyenlete*).
- **v1.2.1 (2026-11-24) — Pontos kurzor-illesztés széles kijelzőn:** pixelpontos pontelhelyezés a homokozó és a leckék teljes rajzfelületén.
- **v1.2.0 (2026-11-24) — Szerkesztő Homokozó és 4 új tétel:** elindult a dinamikus körző-vonalzó homokozó sablonokkal és kihívásokkal, valamint bekerült a *Szögfelező*, a *Beírt kör*, a *Szinusztétel* és a *Koszinusztétel*.
- **v1.0.0 – v1.1.0 (2026-11-24) — A GeoMűhely indulása:** az aranymetszés 4 szerkesztési módszere, Püthagorasz-átdarabolás, Thalész-tétel, Euler-egyenes, körgeometriai és alapszerkesztési leckék lépésenkénti animációval, KaTeX bizonyításokkal és mini kvízekkel.
