# Taal op Niveau: handleiding voor de docent

Eén adaptieve leerlijn Nederlands van groep 3 tot vwo-eindniveau, in twaalf niveaus. Niveau 1–4 = groep 3–6, niveau 5 = groep 7
(1F), niveau 6 = groep 8 (2F, streefniveau), niveau 7–12 = klas 1–6 vwo. Havo start één niveau lager, vmbo twee. Niveau 8 is
eindniveau vmbo (2F), niveau 11 eindniveau havo (3F), niveau 12 eindniveau vwo (4F). De niveaus zijn nog niet statistisch geijkt.

## Domeinen
- **Lezen:** woorden lezen (groep 3–5), letterlijk begrijpen, tussen de regels lezen, hoofdzaak en opbouw, verwijs- en signaalwoorden,
  tekstdoel, feit en mening, argumentatie. Elke leesvraag hoort bij een echte tekst (verhaal, informatieve tekst, betoog, column, recensie).
  Daarnaast **schema's, tabellen en grafieken** (roosters, dienstregelingen, prijslijsten, enquêtes, misleidende grafieken) en
  **luisteren**: de app leest een fragment voor (mededeling, interview, podcast, debat, toespraak) en de tekst staat niet in beeld.
  Luisteropgaven zitten alleen in het oefenen, niet in de instaptoets of niveautoets (niet elke klas heeft koptelefoons).
- **Woordenschat:** betekenis, het goede woord in de zin (zelf schrijven), synoniemen en tegenstellingen, woordvorming, uitdrukkingen, schooltaal.
- **Spelling:** klanken en klankgroepen, spellingregels (verdubbelen, verlengen, tussen-n), werkwoordspelling (tegenwoordige tijd, d/t/dt,
  't kofschip, voltooid deelwoord, bijvoeglijk gebruikt deelwoord, Engelse werkwoorden), hoofdletters en leestekens, leenwoorden. Spellingwoorden
  worden voorgelezen (dictee) en de leerling schrijft ze zelf.
- **Grammatica en schrijven:** zinsbouw, woordsoorten, zinsdelen (aantikken in de zin), formuleren (dubbelop, verwijzingen, stijlfouten) en
  schrijven. Schrijven kan niet automatisch worden nagekeken; daarom oefent de app deelvaardigheden die wel na te kijken zijn: zinnen en alinea's
  ordenen, verbindingswoorden kiezen, de fout in een tekst vinden en herschrijven, en drie antwoorden vergelijken met een kijkwijzer.
  Laat leerlingen daarnaast echte teksten schrijven en bespreek die in de klas.
  **Spreken en gesprekken** (om de twee niveaus): beurt nemen en luisteren, spreekbeurt, presenteren, discussiëren, debatteren en formeel
  spreken. De app oefent de kennis achter het spreken; het spreken zelf blijft iets voor in de klas.
- Welke leerdoelen er per niveau zijn en hoe ze aansluiten bij het referentiekader, staat in [DEKKING.md](DEKKING.md).

## Voor leerlingen
1. Open de app op de iPad (tip: Deel › Zet op beginscherm). Kies "Nieuw account", vul je naam in en kies je groep of klas. Schrijf je
   **leerling-ID** en **herstelcode** op.
2. Maak de **instaptoets** (20 opgaven, past zich aan). Daarna oefen je met **Verder oefenen**; bij elk antwoord kies je **Zeker** of **Gok**.
3. Staan alle vier domeinen op 80%, dan gaat de **taaltoets** voor het volgende niveau open.
4. **Taalflits (2 minuten):** snel woordbeelden en werkwoordvormen herkennen. Goed als start van de les.
5. **Regelkaart:** aan te zetten bij Account. Tijdens het oefenen staan de spellingregels dan bij de hand (handig bij dyslexie).
6. **Lees voor:** elke opgave kan worden voorgelezen; bij spelling wordt het woord gedicteerd.

## Hoe het adaptief werkt
Zoals in Rekenen op Niveau: na een fout volgen een uitgewerkt voorbeeld met checkvraag en een voorbeeld met één open stap; fouten komen in
de foutenbank en keren gespreid terug; beheerste onderdelen komen terug na 2 dagen tot 2 maanden; interleaving mengt verwarbare
leerdoelen (bijvoorbeeld tegenwoordige tijd en voltooid deelwoord). Bij meerkeuze telt een goed antwoord voor 60% (gokkans); een leerdoel met
een open vorm geldt pas als beheerst na een goed zelf geschreven antwoord.

## Op school (platform van Op Niveau)

Scholen werken via het platform van Op Niveau (servers in de EU). Op de server staan geen namen en geen e-mailadressen.

- **Leerlingen** loggen in met de code op hun kaartje (10 tekens). Via de schoolpagina (`?school=KU`) of via Inloggen, Ik heb een kaartje van school. Hetzelfde kaartje werkt ook in Rekenen op Niveau. De voornaam die een leerling invult, blijft op het eigen apparaat.
- **Leerkrachten** loggen in bij Docent met de docentcode van hun groep (16 tekens). De sessie geldt alleen in dat tabblad en verloopt na 12 uur. Bij Codekaartjes maak je een nieuwe code, een extra kaartje of wis je alle gegevens van een nummer.
- Welke naam bij welk nummer hoort, staat alleen op de papieren lijst van de leerkracht.

## Docentenscherm
Klik op **Docent** en vul je docentcode in. Je ziet per klas niveau en domeinscores (Lezen, Woordenschat, Spelling, Zinnen), de
hardnekkigste fouten, denkfouten per categorie (bijv. "werkwoord tegenwoordige tijd: t vergeten", "hoofdzaak en bijzaak verwarren"),
signalen, de analyse van de vragen, opdrachten voor de klas en de terugblik van vandaag met **Op het bord**.

## De server installeren (eenmalig, ongeveer 10 minuten)
Taal op Niveau heeft een **eigen** Google Sheet en Apps Script, los van Rekenen op Niveau.
1. Maak een nieuwe Google Sheet, bijv. "Taal op Niveau – resultaten". Kies Extensies › Apps Script.
2. Plak de inhoud van `server/Code.gs` in het script en sla op.
3. Projectinstellingen › Scripteigenschappen: voeg `DOCENT_CODE` toe met een eigen code.
   Voeg ook `MASTER_CODE` toe met je persoonlijke master-ontwikkelaarscode (dezelfde als in je andere apps).
4. Kies de functie `setup` en klik op Uitvoeren (geef toestemming). De tabbladen worden aangemaakt.
5. Implementeren › Nieuwe implementatie › Web-app: uitvoeren als **jijzelf**, toegang **iedereen**. Kopieer de URL.
6. Bouw de app met die URL: `ENDPOINT=<de URL> python3 src/build.py` en zet de nieuwe `index.html` op GitHub.

Na een wijziging in Code.gs: Implementeren › Implementaties beheren › bewerken › Nieuwe versie (de URL blijft dan hetzelfde).

## Master-ontwikkelaarsinlog (alleen voor de maker)
Eén persoonlijke code opent al je apps tegelijk. Typ hem in het veld **Docentcode** (zonder server: **Ontwikkelaarscode**) van het docentscherm. De app zet de ontwikkelaarsmodus aan (alle niveaus open, elk vraagtype bekijken) en opent, als de server de code kent, ook het docentendashboard. Daarna blijft dit apparaat ontgrendeld, ook in de Dock-app en in je andere apps op groefsema1984.github.io. *Master-inlog uitzetten op dit apparaat* (menu 🛠 Ontwikkelaar) vergrendelt alles weer.
In de app staat alleen een hash van de code (`src/master.js`, in alle apps gelijk). Nieuwe code: `node tools/masterhash.js "nieuwe code"`.
