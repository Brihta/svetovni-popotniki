# Svetovni popotniki — kviz zastav

Spletna stran za učenje zastav v slovenščini. Nastala je za RAP **Svetovni popotniki**
na OŠ Šempeter v Savinjski dolini. Deluje brez povezave (PWA), vse je v brskalniku,
zaledja ni.

## Potek ure

1. Na **Pripravi** izberi 6 zastav — ročno iz spustnega menija ali z gumbom
   **Naključnih 6 zastav**. Filter po celini in *Ne ponavljaj že vprašanih*
   poskrbita, da se izbor ne vrti v krogu.
2. **Začni kviz** — zastave se pokažejo čez cel zaslon, imena so skrita.
3. Zaženi **2:00** in učenci pišejo na mini tablice.
4. **Razkrij 1 ▸** odpre prvo zastavo: veliko sliko, slovensko ime in seznam
   učencev. Klikni tiste, ki so uganili. Ponovni klik točko vzame nazaj.
5. **Naprej ▸** do konca, nato **Lestvica**.

Tipkovnica med kvizom: `preslednica` časovnik, `1`–`6` skok na zastavo,
`Enter` naprej, `Esc` zapri.

## Vadba za učence (`vadba.html`)

Samostojna stran za otroke (povezava z Brihta Šole › Programi in igre): 6 naključnih zastav,
otrok ime vpiše ali izbere med 4 državami (napačne z iste celine), nato Preveri. Brez točk,
skupin, lestvice in prijave; nič se ne shranjuje. Uporablja `js/drzave.js` in `assets/zastave/`,
učiteljevega kviza (`zastave.html`) se ne dotika. Pri vpisu šumniki, velike črke in ena tipkarska
napaka (pri imenih s 6 ali več črkami) niso pomembni; druga imena (ZDA, VB …) so v `DRUGA_IMENA`.

**Napredek** (samo prijavljen učenec Brihte, `brihta_profile_v1` v localStorage): po vsakem Preveri se
rezultat shrani v Supabase (`supabase_zastave.sql` v repozitoriju `sola`). Zastavo »zna«, ko jo dvakrat
zapored ugane. Na začetku vidi, koliko zastav zna (skupaj in po celinah), in zastave, ki jih še vadi
(gumb 🎯 Vadi te zastave). Krogi dajo najprej do 2 zastavi, ki jih vadi, nato nove.

## Zemljevid sveta: igra (`zemljevid-igra.html`)

Igra na političnem zemljevidu (povezava z Brihta Šole › Programi in igre). Učenec izbere območje (cel svet ali celina),
način (ime države, zastava, glavno mesto) in dolžino kroga (10, 20, vse), nato klika države. Točke, nizi, tiha glasba (♫).
Napredek je v localStorage (`brihta-zemljevid-igra-v1`): zeleno = v prvo, rumeno = v drugo ali tretje, rdeče = zgrešeno.
Vsak krog nadaljuje pot (najprej rdeče in rumene, nato nove), dokler ni območje zeleno. Ob povečavi se po vsaki državi
zemljevid sam pomanjša nazaj.

**Raziskuj** (gumb ob »Na pot!«): otrok se dotakne države in vidi ime in zastavo (pri glavnih mestih še mesto), brez točk,
časa in napak; kaže isto območje, kot ga bo igral, rdeče države so poudarjene. Začetniku (na območju še nič odigranega)
je gumb poudarjen. Na zemljevidu so izpisana imena vseh držav območja (večja država = večje ime; imena se ne prekrivajo,
majhna se umaknejo ob državo s črtico ali se pokažejo ob povečavi); stikalo »Imena: vklop/izklop«, v igri imen ni. Če je v krogu v prvo najdenih manj kot `NIZEK_REZULTAT` (50 %, na vrhu skripta), konec svetuje
Raziskuj (glavni gumb, z zgrešenimi državami poudarjenimi), »Igraj znova« je drugoten.

**🏆 Tekmovanje** (vožnja na čas, ime države): izbor celine ali Svetovni pokal (Cel svet, 197 držav). Po odštevanju 3, 2, 1
igra kaže imena držav v naključnem vrstnem redu, dokler niso na vrsti vse. Napačen klik +3 s, po treh napakah na isti državi
se država pokaže (ura med tem stoji) in doda še +10 s. Rezultat je čas s kaznimi na desetinko. Gumb ✕ Končaj = rezultat se ne šteje.
Svetovni pokal se odklene, ko je tekma končana na vseh 6 celinah (prijavljen: iz Supabase, neprijavljen: na tej napravi).
Naslov `zemljevid-igra.html?tekma=Evropa` (tudi druge celine ali `svet`) takoj odpre Tekmovanje s tem območjem (gumb Izziv tedna na domači strani Šole).
**Videz tekmovanja = dirka (Nino, 25. 12. 2026). Zemljevid ima vedno naravne barve, enake kot pri vadbi;** vijolično »noč« je Nino zavrnil
(»looks like a radar«). Posebno je samo okrog zemljevida: zlata glava okna (Svetovni pokal temno modra s krono), ciljna karo črta, štartna tabla,
velika zlata ura, rdeč utrip roba ob napaki (`kazenBlisk`) in zamah zastave ob vstopu. `body.tekma` / `body.tekma-svet` preklaplja `dirka(true/false)`.
**Meni tekmovanja je arena čez cel zaslon (Nino, 25. 12. 2026: potni list in tekmovanje morata biti na prvi pogled različna).** Potni list = majhna
knjižica na zemljevidu; arena = oranžni žarki (Svetovni pokal zlati), velike ploščice celin z obrisom (`obris`), semafor s stopničkami
(`narisiStopnicke`, vidijo ga tudi neprijavljeni) in velik gumb Start. Zemljevid se pokaže šele med tekmo. Okno Na cilju ostane na zemljevidu.
**Najboljši vseh časov** v potnem listu (`narisiVecno`, `#vecna`): za izbrano območje (Cel svet = Svetovni pokal) prvi trije in otrokovo mesto,
gumb »Pokaži prvih 10«. Vidijo ga vsi, tudi brez prijave. Izziv tedna na domači strani Šole se vsak ponedeljek začne znova, ti časi ostanejo.
Pod lestvico piše, koliko otroku manjka do naslednjega mesta (`doNaslednjega`). Na lestvici je samo uporabniško ime.
Lestvica (Moj razred / Cela šola, prvih 10 + moje mesto, 📺 velik prikaz za projektor) je samo za prijavljene učence Brihte
(`brihta_profile_v1`) in se bere iz Supabase: `supabase_zemljevid_tekmovanje.sql` v repozitoriju `sola` (pisanje samo prek
RPC `sola_zemljevid_shrani`, ki zavrne čas pod 0,4 s na državo in napačno število držav). V repozitoriju ni imen ali časov učencev.

**Novosti (`js/zemljevid-novo.js`, `js/zemljevid-namigi.js`, `js/zemljevid-zanimivosti.js`; Claudio, 27. 12. 2026): od 29. 12. 2026 ZA VSE, tudi brez prijave** (`NOVO_ZA_VSE = true` na koncu
`zemljevid-igra.html`; umik: `false`, potem jih vidijo samo računi v `NOVO_VIDI`). Datoteka ovije funkcije iz
`zemljevid-igra.html` (vprasaj, narobe, meni …), zato ob spremembi teh funkcij preveri še novosti.
- **Obris** (oblika države; po 1. napaki začetnica, po 2. ime) in **Poimenuj** (država je označena, otrok izbere med štirimi imeni iste okolice).
- **Posebne poti**: Sosede Slovenije, Evropska unija, Nekdanja Jugoslavija, Ob Sredozemlju, Velikani, Palčki, Ob ekvatorju (seznami v `POTI`). Brez tekmovanja.
- **Smerokaz**: po napaki pove smer neba in razdaljo med središčema držav (ali da državi mejita).
- **Skrivnostna država** (Nino, 27. 12. 2026; zamenjala je »toplo–hladno«, kjer so otroci gledali samo merilnik in ne držav). Današnja igra je Evropa, **Cel svet** je posebna igra.
  - **Potek**: dnevna igra = 3 države. Prva je za vse enaka, drugi dve sta izpeljani iz računa in datuma, najprej iz držav brez žiga. Šteje enkrat na dan, začeto lahko otrok nadaljuje.
    **Vaja** je naključna in ne šteje (brez žigov in lestvice).
  - **Cel svet** (Ninova želja, 27. 12. 2026): 3 naključne države s treh različnih celin, iskanih je 163. Prvi namig vedno pove celino; ko otrok zadene prvo državo na njej, se zemljevid približa.
    Namigi in viri so v `js/zemljevid-namigi-svet.js` (pokrajine, ekvator, oceani, jeziki, Sahara, Andi, zastava, sosede, zabavna dejstva). Da žige za album (od 29. 12. 2026),
    za lestvico ne šteje. Najprej izbira države brez žiga; celina se ponovi šele, ko žigi manjkajo na manj kot treh. Poln album je mogoč v približno 55 igrah.
  - **Pravilo** (Ninova zamisel, 27. 12. 2026; prejšnja različica s plačljivimi namigi, karticami in prečrtavanjem je bila dolgočasna): otrok se dotakne države, ki ustreza vsem namigom.
    Ustreza, a ni prava: **nov namig zastonj**. Ne ustreza: igra pove zakaj in **zadnji namig vzame** (prvi vedno ostane). Prava: država je najdena, pokaže se cela kartica.
  - **Namigi se izbirajo sproti** (`NAMIGI.naslednji`): nov namig nikoli ne velja za pravkar dotaknjeno državo in pusti približno polovico možnih. Najprej široki (`NAMIGI_LASTNOSTI`: lega glede na
    Slovenijo, morja, EU, evro, zastava, kralji, slovanski jeziki …, del Evrope, sosede, reke, prva črka), nato ozki (`fora`, znamenitost, mesto, oseba), nazadnje glavno mesto.
    `morda` pri lastnosti in `NAMIGI_DEL_TUDI` pomenita, da viri niso enotni: tam dotik ne velja za napako.
  - **Točke na državo**: 100, vsaka napaka −15, najdena nikoli pod 20, predana 0. Žig: zlat od 70, srebrn od 40, sicer bronast. SQL je ostal isti: igra vedno pošlje `n = 2` in `spomin = najdena`
    (`NAMIGI.zapis`). Čas se meri potiho in samo loči izenačene. Ob spremembi točk ali seznama iskanih držav popravi tudi SQL.
  - **Album žigov** (Ninova želja, 29. 12. 2026): gumb na kartici, vrstica »Žigi: 6 od 163« in sličice odprejo pregled vseh 163 iskanih držav (37 evropskih, 126 drugih). Stran za vsako celino s svojim štetjem,
    znotraj nje pokrajine; Rusija je v Evropi, Turčija v Aziji, vsaka samo enkrat (Iran v Zahodni Aziji, Južni Sudan v Vzhodni Afriki). Zbran žig pokaže zastavo, barvo in točke, dotik odpre celo kartico;
    manjkajoč je siv obris, dotik pove le, v kateri igri ga dobiš (brez dejstev o državi). Preklop Vsi / Zbrani / Manjkajo.
    Album je vedno odprt, tudi ko je dnevna igra začeta (zapora med začeto državo je bila za otroka nerazumljiva; Nino, 29. 12. 2026).
  - **Od kod so žigi**: dnevna igra (strežnik jih izračuna iz shranjenih iger) in končana igra Cel svet, poljubno velikokrat, obvelja najboljši rezultat. Vaja: Evropa žigov ne da.
    Žigi igre Cel svet čakajo v `S.sd.svet`, dokler jih funkcija `sola_zemljevid_svet_zigi` ne potrdi (`supabase_zemljevid_svet_zigi.sql` v repozitoriju `sola`, ZAGNANO 29. 12. 2026).
    Brez nje igra deluje, žigi ostanejo na napravi in se po zagonu pošljejo sami. Lestvica bere samo dnevno igro. Ob spremembi točk ali seznama držav popravi tudi ta SQL.
  - **Shramba**: `S.sd = { dni, zigi, svet, zdaj }`. Stari vnosi `S.skr` ostanejo shranjeni, igra jih ne rabi več.
  - **Podatki, viri in dogovori pri spornih podatkih** so v glavi `js/zemljevid-namigi.js`. Iskanih je 37 držav (brez zelo majhnih, Slovenije, Cipra in Turčije), kartice ima vseh 47.
    Po vsaki spremembi podatkov poženi `node orodja/preveri_namige.js`: preveri podatke in odigra več tisoč iger z različnim znanjem (z `--vse` izpiše vse namige, z `--igre` zglede iger).
  - **Lestvica tedna** (seštevek dnevnih iger od ponedeljka, samo uporabniška imena): `supabase_zemljevid_skrivnostna.sql` v repozitoriju `sola` (zagnano 27. 12. 2026).
    Točke izračuna strežnik sam. Brez povezave rezultat ostane na napravi in se pošlje pozneje (velja za danes ali včeraj).
- **Zanimivosti** za vseh 197 držav (Raziskuj, cilj, konec skrivnostne države) in **Moji žigi** (vsako območje v vsakem načinu, skupaj 70).
- **Napredek za vsak račun posebej** (prej skupen za napravo) in v Supabase: `supabase_zemljevid_napredek.sql` v repozitoriju `sola` (ZAGNANO 27. 12. 2026).
- Zemljevid se prilagodi, ko otrok zavrti tablico.
- **Lupa za majhne države** (`js/zemljevid-lupa.js`, Claudio, 28. 12. 2026; učenci: majhne države je med tekmo težko zadeti). Dotik točno na iskano državo velja takoj.
  Dvoumen dotik (tik ob meji, do 17 točk od majhne države; z miško manj) odpre okroglo povečavo, v njej otrok izbere; dotik zunaj lupe jo zapre brez kazni. Odpre se ne glede na
  to, ali je iskana država zraven, zato ne izda odgovora. Velja za tekmovanje, vadbo in Skrivnostno državo, ne za Raziskuj in Poimenuj. Meritev z napako prsta 7 točk: neupravičene
  kazni na iPadu s 25 % (Azija) in 38 % (cel svet) na 1–2 %, na telefonu (cel svet) s 70 % na 11 %.
- **Tekmovanje proti sebi** (`js/zemljevid-dirka.js`, 28. 12. 2026): senca lastnega rekorda na progi (`S.tekSled`), medalje za povprečen čas na državo (`MEDALJE`), **Kratka dirka** 10 držav
  brez lestvice (`S.tekKr`, na strežnik ne gre nič) in »Vadi zgrešene« na cilju. Pravila in lestvica velike tekme so nespremenjeni.
- **Glasba tekmovanja** (`js/zemljevid-glasba.js`, 31. 12. 2026, Nino): živahna skladba na izbiri tekme in po cilju, bobni med odštevanjem, tih ritem med tekmo (vsakih 8 taktov druga
  sestava). Vse je zloženo v Web Audio, brez zvočnih datotek. Stran kliče samo `tekGlasba('meni' | 'odst' | 'dirka' | null)`; ♫, skrit zavihek in prvi dotik ureja datoteka sama. Lestvica za projektor je
  brez glasbe. Glasnost je v `GLASNOST`; izmerjeno nad 300 Hz (zvočnik tablice), povprečje: pravilen odgovor −31 dB, meni −32 dB, dirka −41 do −44 dB (stara glasba −53 dB). Glasba vadbe (`GL`) je nespremenjena.

Majhne države imajo krogec, kadar so pri trenutni povečavi manjše od ~16 × 16 točk (`MIN_PLOSCINA`); ob povečavi krogec izgine.
Pri prekrivajočih se krogcih velja najbližji prstu, zunanji rob krogca pa odstopi kopnemu sosednje države. Oceanija se pokaže
povečana (rob zemljevida je pri 191° v. d., zato Fidži, Samoa in Tonga ostanejo na desni).

| | |
|---|---|
| `js/igra-podatki.js` | 197 držav (članice OZN + Kosovo, Palestina, Vatikan, Tajvan): zastava, slovensko ime, glavno mesto, celina. Vir: world-countries (ODbL), imena iz `drzave.js` |
| `js/svet-50m.js` | meje držav, Natural Earth 1:50m prek world-atlas (javna last) |
| `js/d3.min.js`, `js/topojson-client.min.js` | knjižnici za risanje |

Za igro je dodanih 8 zastav (cg, cv, er, gw, mr, sd, td, tw) iz flag-icons. Izvorni skript za podatke: `~/Documents/Desna-roka/agenti/zemljevid/sestavi_igra.py`.

## Datoteke

| | |
|---|---|
| `zastave.html` | stran; `index.html` samo preusmeri nanjo |
| `vadba.html` | vadba za učence (brez točk) |
| `css/zastave.css` | videz |
| `js/zastave.js` | logika kviza, točkovanje, sinhronizacija |
| `js/drzave.js` | 200 držav — koda zastave, slovensko in angleško ime, celina |
| `js/oblak.js` | shramba na GitHubu — branje, zapis, zlivanje |
| `assets/zastave/` | 200 zastav v SVG |
| `popotniki.json` | zasilni seznam skupin — **ni v repozitoriju** |

Seznam držav je povzet po Twinklovih karticah *Countries of the World with Flags*,
imena so prevedena v slovenščino. Zastave so iz zbirke
[flag-icons](https://github.com/lipis/flag-icons) (javna last); kurdistanska je
narisana posebej, ker je v zbirki ni.

## Učenci in točke

Skupini sta dve, ker je bila celotna skupina prevelika za eno uro:

- **A** — 3. in 5. razred
- **B** — 4. razred

Ker ure tečejo v različnih učilnicah, točke ne smejo živeti v enem brskalniku.
Zato so **seznam učencev in vse točke v ločenem zasebnem repozitoriju**, v
datoteki `podatki.json`. Brskalnik ima samo delovno kopijo.

### Nov učenec sredi ure

Pod mrežo imen je v razkritju gumb **+ učenec** — vpišeš ime in razred, `Enter`,
in učenec je takoj na seznamu, na koncu mreže, da ga je lahko najti. Isto je v
**Nastavitvah → Učenci**, kjer lahko dodaš tudi v drugo skupino.

Ime je ključ, na katerega se vežejo točke, zato ga pozneje ne spreminjaj —
točke bi ostale brez lastnika. In za razliko od krogov se seznam učencev ne
zliva: obvelja zadnji zapis, zato dodajaj na enem računalniku naenkrat.

### Enkratna nastavitev

1. Na GitHubu naredi nov **zaseben** repozitorij, npr. `nicki89-blip/popotniki-tocke`.
   Prazen je čisto v redu — datoteko ustvari aplikacija sama.
   Naredi ga **pod svojim računom, ne pod organizacijo `Brihta`** — pri organizaciji
   mora žeton posebej odobriti še organizacija sama.
2. Naredi *fine-grained* žeton: **Settings → Developer settings → Personal access
   tokens → Fine-grained tokens → Generate new token**.
   - *Repository access*: **Only select repositories** → izberi `popotniki-tocke` (pod svojim računom, ne pod organizacijo)
   - *Permissions → Repository permissions → Contents*: **Read and write**
   - *Expiration*: koliko časa hočeš; ko poteče, ga je treba obnoviti
3. V kvizu odpri **Nastavitve → Shramba na GitHubu**, vpiši `nicki89-blip/popotniki-tocke`
   in žeton, pritisni **Poveži**.

Korak 3 ponoviš na vsakem računalniku, ki ga uporabljaš. Žeton ostane na tistem
računalniku in ne gre nikoli v noben repozitorij.

### Če žeton po zaprtju brskalnika izgine

Chrome ima nastavitev *Delete data sites have saved to your device when you close
all windows*. Če je vklopljena, se ob zaprtju pobriše tudi žeton — in z njim
delovna kopija točk, ki morda še ni prišla na GitHub.

Odpri `chrome://settings/content/siteData` in pod **Allowed to save data on your
device → Add** dodaj `https://brihta.github.io`. Privzetega vedenja za ostale
strani ni treba spreminjati.

> Na tujem ali skupnem računalniku odkljukaj *Zapomni si žeton na tem računalniku* —
> takrat žeton velja samo do zaprtja brskalnika.

### Kako se podatki usklajujejo

Edini zapis, ki šteje, je **krog**: ena razkrita zastava z imeni tistih, ki so jo
uganili. Točke in „že videne zastave" sta izpeljanki. To ni malenkost — vsak krog
ima svoj `id`, zato se delo z dveh računalnikov **zlije brez konfliktov**.
Če bi shranjeval seštevke, bi se ob istočasnem delu izgubili.

Če se nekdo drug dotakne iste zastave, obvelja novejša sprememba. Če GitHub zapis
zavrne, ker je vmes pisal drug računalnik, aplikacija znova prebere, zlije in
poskusi še enkrat.

**Brez povezave ura ne stoji.** Točke gredo v brskalnik, značka v glavi pokaže
*Nesinhronizirano*, in takoj ko je wi-fi spet tu, gre vse na GitHub — samodejno,
tudi če zapis prej ni uspel. Značka je zato v glavi in ne skrita v nastavitvah.

Poleg tega lahko kadar koli shraniš kopijo v datoteko (**Nastavitve → Varnostna
kopija**). Nalaganje kopije zapise *zlije*, ne prepiše.

`popotniki.json` v tej mapi je samo zasilni vir za prvo povezavo in za delo brez
GitHuba; je v `.gitignore` in ne gre v repozitorij.

## Zagon lokalno

Service worker potrebuje `http://`, ne `file://`:

```bash
npx serve -l 3456 .
```

Nato odpri `http://localhost:3456/zastave.html`.

**Popotnik (`js/zemljevid-popotnik.js`; Claudio, 29. 12. 2026): zaenkrat SAMO pik5** (`POPOTNIK_ZA_VSE = false` na koncu `zemljevid-igra.html`; `true` = za vse).
- **Čez meje** (predelano 30. 12. 2026, težja različica): uganka z načrtovanjem. Otrok vnaprej načrta celo pot po sosednjih državah, ki mora držati vsa pravila
  (prepovedi, postanki z namigi, število mej). Igra med načrtovanjem ne pove, ali je prav; 3 poskusi (⭐⭐⭐, ⭐⭐, ⭐), 3 vprašanja o državah. Stopnje: Zvito, Težko, Mojstrsko.
  Uganke sproti ustvari `js/zemljevid-uganke.js`: vsaka ima 1 do 4 rešitve, najkrajša pot je vedno past, sporni podatki so izločeni. Preizkus: `node preveri-uganke.js 100`.
  Današnja uganka je ista za vse (Evropa; pon. do pet. težka, sobota in nedelja mojstrska).
- **Vozila** (superge … raketa): napredek po »odkritjih« = zelene države + žigi Skrivnostne države + prečkane meje.
- **Utrjevanje** (`UTRDI`): v krog z 10+ državami prideta največ 2 zeleni, ki ju otrok ni videl 3 dni.
- Shranjevanje v račun: `supabase_zemljevid_popotnik.sql` v repozitoriju `sola` (zapora na strežniku: tabela `sola_novosti`; odprtje:
  `update sola_novosti set od = now() where kljuc = 'popotnik';`). Brez SQL igra deluje, napredek ostane na napravi.
