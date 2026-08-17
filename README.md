# ⚽ Ultimate Head Football

Lojë futbolli 2D në stil **Head Soccer / Head Ball**, e ndërtuar 100% me
**HTML5 + CSS3 + Vanilla JavaScript (ES6 Modules) + Canvas API**.

Pa Phaser. Pa Unity. Pa Godot. Pa ThreeJS. Pa asnjë bibliotekë të jashtme.

I gjithë arti (personazhet, stemat, fanellat, topat, stadiumet, bari) dhe i
gjithë audioja gjenerohen **proceduralisht me kod** — projekti nuk ka asnjë
skedar imazhi apo tingulli.

---

## 🚀 Si instalohet

Nuk instalohet — thjesht shkarko dosjen. Nevojitet vetëm një shfletues modern
(Chrome, Edge, Firefox, Safari).

## ▶️ Si ekzekutohet

Loja përdor **ES6 Modules**, të cilat shfletuesit nuk i lejojnë nga `file://`.
Prandaj duhet një server lokal — një klikim larg:

**Windows**

```bash
start.bat
```

**macOS / Linux**

```bash
./start.sh
```

**Manualisht** (Python 3):

```bash
python -m http.server 8123
```

Pastaj hap `http://localhost:8123`.

> Nëse e hap `index.html` me dopio-klik, loja të tregon një njoftim me këto
> udhëzime në vend që të ngecë.

---

## 📤 Si t'ia dërgosh dikujt tjetër

Nëse marrësi **nuk ka Python, Node apo asgjë të instaluar**, ndërto skedarin
e vetëm dhe dërgoja atë:

```bash
build.bat
```

(ose `node build.mjs`). Krijohet **`UltimateHeadFootball.html`** — rreth 140 KB,
me gjithë kodin, stilet, grafikën dhe audion brenda.

Marrësi thjesht e **hap me dopio-klik**: pa server, pa instalime, pa internet.
Mund ta dërgosh me WhatsApp, email, USB ose Google Drive.

> Node.js nevojitet vetëm te ti, për ta ndërtuar skedarin — jo te shoku yt.

Alternativë online: ngarko dosjen në **GitHub Pages** ose **itch.io** dhe
dërgo vetëm linkun.

---

## 🎮 Kontrollet

| Veprim | Lojtari 1 | Lojtari 2 |
| ------ | --------- | --------- |
| Majtas | `←` | `A` |
| Djathtas | `→` | `D` |
| Kërcim | `↑` | `W` |
| Goditje | `P` | `Space` |
| Pauzë | `Esc` ose `M` | — |

Lojtari 1 shikon **gjithmonë djathtas**, Lojtari 2 **gjithmonë majtas** —
askush nuk ia kthen shpinën tjetrit. Nuk lejohet double jump.

### Këndi i goditjes

Goditja del nga **17°** deri në **68°** lart, në varësi të pozicionimit para
goditjes. Këndi minimal 17° siguron që asnjë gjuajtje të mos dalë si pasë
tokësore.

| Situata | Rezultati |
| ------- | --------- |
| Ndalur, topi ngjitur me atleten | goditje e lartë (~65°) |
| Duke vrapuar | goditje e fortë, më e ulët (~25–35°) |
| Nga ajri (pas kërcimit) | goditje e sheshtë e fortë |
| Topi larg përpara | goditje e ulët (~17–25°) |

Gjuajtja e plotë kalon **mbi 1000 px** para se të prekë tokën — mjaft për të
shënuar nga larg ose për ta humbur portën fare.

---

## 📁 Struktura

```
FootballGame/
├── index.html          Faqja + të gjitha ekranet e UI-t
├── start.bat / start.sh  Nisësit me server lokal
├── css/
│   ├── style.css       Variablat, reset, butonat, panelet
│   ├── menu.css        Menuja, ekrani i zgjedhjes, kartat
│   ├── game.css        Canvas, HUD, pauza, fituesi, prekja
│   ├── animations.css  Keyframes dhe tranzicione
│   └── responsive.css  Media queries
└── js/
    ├── main.js         Bootstrap, cikli kryesor, FPS, resize
    ├── game.js         Makina e gjendjeve të ndeshjes
    ├── config.js       Settings + setup + modifikuesit e motit
    ├── constants.js    Të gjitha konstantet e akorduara
    ├── assets.js       Asset Manager (cache + lazy loading)
    ├── audio.js        Fasada e sistemit audio
    ├── storage.js      LocalStorage i sigurt
    ├── art/            Gjeneruesit procedural të grafikës
    │   ├── artUtils.js characterArt.js kitArt.js
    │   └── logoArt.js  ballArt.js stadiumArt.js
    ├── sound/          sfx.js (efektet) music.js (muzika + turma)
    ├── physics/        vector.js gravity.js collision.js physics.js
    ├── players/        player.js player1.js player2.js kick.js
    │                   controls.js animation.js playerRenderer.js
    ├── ball/           ball.js spin.js
    ├── goal/           goal.js goalDetector.js
    ├── field/          field.js weather.js grass.js
    ├── ai/             ai.js
    ├── data/           teams.js characters.js balls.js stadiums.js
    └── ui/             menu.js select.js settings.js pause.js winner.js
                        scoreboard.js timer.js particles.js
                        screens.js i18n.js
```

Asnjë skedar nuk i kalon **300 rreshtat**.

---

## ➕ Si shtohen gjëra të reja

### Stadium i ri

Shto një objekt te `js/data/stadiums.js`:

```js
{
  id: 'my_arena', name: 'My Arena', city: 'Tiranë', capacity: 45000,
  palette: { sky: ['#7fc2f0', '#cfe9ff'], structure: '#e8e8ee', deck: '#c9ccd6',
             seatA: '#f0f0f4', seatB: '#c8ccd8', roof: '#f4f4f8', accent: '#e0b64a' },
  grass: { light: '#3fa05a', dark: '#2f8548', stripes: 14 },
  features: { roof: 'ring', towers: 4, screens: 2, flags: 10 }
}
```

`roof` pranon `ring | open | flat | bubble`. Ilustrimi gjenerohet vetë.

### Lojtar i ri

Shto te `js/data/characters.js`:

```js
{
  id: 'my_player', name: 'Emri', country: 'ALB', tagline: 'Nofka',
  stats: { speed: 0.9, power: 0.9, jump: 0.9 },      // 0..1
  look: { skin: '#e8b48a', hair: '#20160f', hairStyle: 'spiky', beard: 'stubble',
          brow: '#160f0a', eye: '#3a2a18', accessory: 'none', shirtNumber: 9 },
  special: { name: 'Super Shot', power: 1.3, color: '#ff5a2b' }
}
```

`hairStyle`: `short | spiky | mid | quiff | mohawk | curly | ponytail`
`beard`: `none | stubble | goatee | full` · `accessory`: `none | headband`

### Ekip i ri

Shto te `js/data/teams.js` — `crest.shape` (`shield | circle`) dhe
`crest.symbol` (`trident, serpent, crown, cross, diamond, tower, eagle,
cannon, lion, sun, star`), `kit.style` (`solid, stripes, halves, band,
sleeves`). Stema dhe fanella vizatohen automatikisht.

### Top i ri

Shto te `js/data/balls.js`: `art.pattern` (`classic, flame, ice, street,
stars`), `physics` (`mass, bounce, drag, spinGain`) dhe `trail`.

### Efekt i ri

Shto një metodë te `ParticleSystem` (`js/ui/particles.js`) duke përdorur
`this.emit({...})` dhe thirre nga `js/game.js`.

### Tingull i ri

Shto një funksion te objekti `SFX` në `js/sound/sfx.js`:

```js
myEffect(ctx, dest) {
  tone(ctx, dest, { freq: 660, type: 'square', dur: 0.2, peak: 0.3 });
}
```

Pastaj: `Audio.play('myEffect')`.

---

## ⚙️ Karakteristikat

- **Fizikë**: graviteti vepron gjithmonë; topi bie, kërcen dhe **ndalon
  plotësisht** mbi bar. Asnjë kurbë (pa Magnus, pa erë anësore) — topi ruan
  drejtimin që i dha atletja.
- **Përplasja me lojtarin varet nga forca**: top i ngadaltë *ndalon* te
  lojtari (kontroll), i mesëm *largohet pak*, i fortë *kërcen plotësisht*.
- **Kërcimi kalon kundërshtarin**: kur një lojtar hidhet mbi tjetrin, e kalon
  dhe i del pas shpine (ndarja hiqet kur ndryshojnë nivelet).
- **Nisja**: pa numërim mbrapsht — bilbil dhe loja fillon. Topi bie nga lart;
  pas golit lojtarët rreshtohen te rrethi i qendrës dhe topi bën një hark te
  lojtari që e pësoi golin (i pësuari favorizohet).
- **AI** me 4 nivele: Easy, Medium, Hard, Expert (parashikim trajektoreje,
  kohë reagimi, gabim njerëzor, agresivitet).
- **6 lloje moti** që ndikojnë fizikën: Sunny, Cloudy, Night, Rain, Snow, Wind.
- **8 stadiume**, **12 ekipe**, **12 lojtarë**, **6 topa**.
- Ekrani i përgatitjes në kolonë: **NDESHJA** (modaliteti, vështirësia, moti,
  stadiumi, koha) → **LOJTARI 1** → **LOJTARI 2**.
- Scoreboard, kronometër i konfigurueshëm, pauzë, ekran fituesi, grimca,
  konfeti, hije, gjurmë topi, parallax.
- 60 FPS me delta time, fixed-step physics, object pooling dhe asset cache.
- Ndërfaqe **shqip / anglisht**, responsive, me kontrolle prekjeje për mobile.

---

## ⚖️ Shënim ligjor

Emrat e ekipeve dhe të futbollistëve janë realë dhe përdoren vetëm për
identifikim, ashtu si në një lojë amatore fansash. **Të gjitha stemat,
fanellat, fytyrat dhe ilustrimet janë vizatime origjinale të gjeneruara me
kod** — asnjë logo zyrtare, fotografi apo aset i mbrojtur nuk është kopjuar.

Projekt jokomercial, i ndërtuar për qëllime mësimore dhe argëtimi.
