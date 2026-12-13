# GeoMűhely — Interaktív Geometriai Műhely (NAT 5–12. évfolyam)

Magyar nyelvű, interaktív 2D és 3D geometriai oktató webalkalmazás általános iskolás (Bevezető & 5–8. évf.) és középiskolás (9–12. évf.) tanulóknak — **46 interaktív leckével** (hétköznapi sztorikkal és élő küldetésekkel), **Játéksarokkal & 6 Felfedező Jelvénnyel**, **48 kulcsfogalmas kereshető Fogalomgyűjteménnyel** és dinamikus körző-vonalzó **Szerkesztő Homokozóval**.

## Dokumentáció

- **Felhasználói útmutató (diákoknak és tanároknak):** [docs/FELHASZNALOI_UTMUTATO.md](./docs/FELHASZNALOI_UTMUTATO.md)
- **Fejlesztői dokumentáció (részletek és fejlesztési napló):** [docs/FEJLESZTOI_DOKUMENTACIO.md](./docs/FEJLESZTOI_DOKUMENTACIO.md)
- **Architektúra és felhasznált technológiák (Mermaid diagramokkal):** [docs/ARCHITEKTURA_ES_TECHNOLOGIAK.md](./docs/ARCHITEKTURA_ES_TECHNOLOGIAK.md)
- **Matematikai modell és algoritmusok (Lektori dokumentáció):** [docs/MATEMATIKAI_MODELL_ES_ALGORITMUSOK.md](./docs/MATEMATIKAI_MODELL_ES_ALGORITMUSOK.md)

## Gyors indítás és tesztelés

```powershell
npm install
npm run dev    # Fejlesztői szerver (http://localhost:5173)
npm test       # Vitest 2D/3D matematikai motor unit tesztek
npm run build  # TypeScript + production build
```
