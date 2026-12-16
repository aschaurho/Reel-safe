# ReelSafe: Anleitung

ReelSafe holt deine gespeicherten Instagram-Reels aus dem „Saved-Friedhof“ zurück. Du sortierst sie per Wischen in eigene Collections und schaust sie in deinem eigenen For You wieder an.

**Datenschutz in einem Satz:** Alles liegt nur auf deinem Gerät. Kein Konto, kein Server, keine Werbung, kein Tracking. Die App scannt nichts, sie liest nur Dateien, die du selbst auswählst. Nach außen verbindet sie sich nur mit Instagram (zum Abspielen) und, wenn du es einrichtest, mit deinem Google-Sheet-Link.

**Woher die Reels kommen:**
1. **Instagram-Export (die ZIP aus der Meta-Mail):** alle deine gespeicherten Beiträge auf einmal. Sie landen in **Unsortiert**, und du sortierst sie in der App.
2. **„Teilen“ aus Instagram:** Neue Reels schickst du direkt in die App.
3. **Optional: Google Sheet** mit deiner Reels-Datenbank.

---

## Die Dateien

| Datei | Wofür |
|---|---|
| `index.html` | die App selbst |
| `manifest.webmanifest` | macht sie installierbar und zum Teilen-Ziel |
| `sw.js` | sorgt dafür, dass die App auch ohne Netz startet |
| `icon-*.png`, `apple-touch-icon.png` | App-Icons |

Alle Dateien müssen zusammen im selben Ordner liegen.

---

## Schritt 1: App online stellen (einmalig, ca. 10 Min.)

Eine PWA braucht eine echte `https://`-Adresse. Erst dann lässt sie sich installieren und erscheint im Teilen-Menü. Kostenlos und ohne Programmierkenntnisse geht das mit **GitHub Pages**:

1. Auf <https://github.com> ein kostenloses Konto anlegen.
2. Oben rechts **＋ → New repository**. Als Name z. B. `reelsafe` eintragen, **Public** auswählen und **Create repository** klicken.
3. Auf der neuen Seite den Link **„uploading an existing file“** anklicken. Dann **alle Dateien aus dem ZIP** (nicht den Ordner selbst) ins Fenster ziehen und **Commit changes** klicken.
4. **Settings → Pages**. Unter „Branch“ **main** und **/(root)** wählen, dann **Save**.
5. Nach 1–2 Minuten ist die App erreichbar unter
   `https://DEIN-NAME.github.io/reelsafe/`

> Im öffentlichen Repository liegt nur der App-Code. Deine Reels, Collections und der Sheet-Link stecken **nicht** darin. Sie liegen nur in der App auf deinem Handy.

---

## Schritt 2: Instagram-Export laden & sortieren

Auf der Startseite (beim ersten Mal) bzw. unter ⚙️ → **Instagram-Export** gibt es zwei Schritte:

**1. Export anfordern** (ca. 1 Minute): Auf **Instagram-Export anfordern** tippen. Das öffnet direkt die Export-Seite im Meta-Kontencenter. Dort:
- **Export erstellen** → dein Konto → **Auf Gerät exportieren**
- bei den Informationen **nur „Gespeichert“** anhaken (hält die Datei klein und den Export schnell)
- **Gesamter Zeitraum**, Format **HTML**, Medienqualität **Niedrig** → **Export starten**

Falls der Link nicht direkt öffnet: Instagram → Profil → ☰ → **Kontencenter → Deine Informationen und Berechtigungen → Informationen exportieren**. Meta schickt eine Mail, meist nach Minuten bis wenigen Stunden, selten später. Der Download-Link in der Mail gilt nur ein paar Tage.

**2. Datei laden:** Die **ZIP-Datei herunterladen und nicht entpacken**.
- **Am Handy:** In den Downloads die ZIP **teilen → ReelSafe**. Oder in der App **📥 ZIP / Datei laden** tippen.
- **Am PC:** Die ZIP einfach ins ReelSafe-Fenster ziehen.

Die App sucht sich `saved_posts.html` selbst aus der ZIP. Alle Beiträge kommen in **📥 Unsortiert**. Hast du noch keine Collections, bietet dir die App an, deine Kanäle (AS_Cooking … AS_ThinkAboutThat) anzulegen. Eine entpackte `saved_posts.html` oder `.json` geht natürlich auch.

**Sortieren:** Auf der Startseite **🗂️ Sortieren** tippen. Die unsortierten Beiträge kommen als Karten, vom ältesten zum neuesten:
- **rechts wischen:** einordnen (Collection wählen; am PC auch per Zahl)
- **links wischen:** Trash
- **hoch wischen:** überspringen (bleibt in Unsortiert)
- **runter wischen:** zurück
- **Am PC:** Zahlentasten **1–9, 0** ordnen direkt in die Collection an dieser Stelle ein.

**Reihenfolge:** Sortiert wird chronologisch nach Beitrag-Nr (so wie im Sheet). Unter jedem Reel steht #Nr und das Speicherdatum. Oben im Sortier-Modus:
- **⬆️ Alt → Neu / ⬇️ Neu → Alt:** Richtung umschalten. Das aktuelle Reel bleibt dabei stehen, die App merkt sich deine Wahl.
- **# Springen:** zu einer bestimmten Beitrag-Nr, z. B. dort weitermachen, wo du im Sheet aufgehört hast. Ist die Nummer schon sortiert, geht es beim nächsten unsortierten Beitrag weiter.
- **Weitermachen:** Öffnest du Sortieren erneut, geht es dort weiter, wo du aufgehört hast. Mit „Von vorne“ im Hinweis startest du wieder beim ersten unsortierten Beitrag (z. B. für übersprungene).
- Reels, die du später über „Teilen“ dazugibst, haben keine Beitrag-Nr und kommen hinter alle nummerierten.

**Einmalig per Teilen-Link (ohne Einrichten):** In Google Sheets **Teilen → Allgemeiner Zugriff → „Jeder, der über den Link verfügt“ → Betrachter**, dann **Link kopieren**. In ReelSafe unter ⚙️ → „Sortierstand aus Sheet übernehmen“ den Link einfügen → **Laden**. Am Android-Handy geht auch: in der Sheets-App den Link an **ReelSafe** teilen. Gelesen werden die Blätter „Reels-Datenbank“ und „Kategorienreferenz“ (bzw. das erste Blatt). Nach dem Import kannst du die Freigabe wieder auf „Eingeschränkt“ stellen. Am PC mit Google Drive für Desktop geht auch die `.gsheet`-Datei (gleiche Freigabe nötig).

**Schon teilweise sortiert? Sortierstand aus dem Sheet übernehmen:** Im Google Sheet **Datei → Herunterladen → Microsoft Excel (.xlsx)** wählen. In ReelSafe unter ⚙️ → **Sortierstand aus Sheet übernehmen** die Datei laden (oder die Datei ins Fenster ziehen bzw. am Handy an ReelSafe teilen) (direkt nach dem Export-Import gibt es dafür auch einen Knopf). Bereits sortierte Beiträge landen sofort in ihren Collections, „Trash“ im Trash, „Offen“ in Unsortiert. Kategorien, die es noch nicht gibt, legt die App an. Was du in der App schon sortiert hast, wird nicht überschrieben. Die Reihenfolge ist egal: erst Export, dann Sheet, oder umgekehrt. Eine .csv-Datei oder direkt eingefügte Zeilen gehen auch.

**Weitersortieren ab dem Sheet-Stand:** Hast du das Sheet geladen (Datei, Link oder Verbindung), merkt sich ReelSafe, bis zu welcher Beitrag-Nr dort schon sortiert ist (z. B. #750). Unter ⚙️ zeigt die Karte **📊 Stand**: „im Sheet sortiert bis #750 · noch nicht im Sheet · unsortiert“ und den Knopf **▶ Weiter sortieren bei #751**. Auch „Sortieren“ auf der Startseite beginnt dort. Geparkte „Offen“ davor erreichst du über „Von vorne“ bzw. „# Springen“.

**Fortschritt ins Sheet (von Hand):** Unter ⚙️ → **📋 Fürs Sheet** steht eine Tabelle von der ersten bis zur letzten Änderung – lückenlos, jeder Beitrag an seinem festen Platz (**Beitrag n → Zeile n+1**). Hast du z. B. 751–850 sortiert und zusätzlich #1452, enthält der Block 751–1452; dazwischen stehen die noch offenen Beiträge als „Offen“. Auf **📋 kopieren** tippen, im Sheet die angegebene Zelle (z. B. **A752**) antippen und einfügen. Große Blöcke gibt es in Teilen zu 150 Zeilen (je mit eigener Zielzelle). Kopiert werden die Spalten **A–H** – „Im Kanal umgesetzt“ bleibt unberührt, Notizen und Daten aus dem Sheet bleiben exakt erhalten. Danach **✔︎ Im Sheet eingetragen** tippen.

**Neue Collection angelegt?** Steht sie noch nicht in deiner Kategorienreferenz, empfiehlt ReelSafe den **Export des gesamten Sheets** (Hinweis beim Anlegen und auf der Startseite). Unter ⚙️ → **📦 Gesamtes Sheet exportieren** bekommst du eine .xlsx-Datei mit beiden Blättern – Reels-Datenbank (jeder Beitrag in seiner Zeile, alle 9 Spalten) und Kategorienreferenz inkl. neuer Kategorien. In Google Sheets: **Datei → Importieren → Hochladen → „Neue Tabellenblätter einfügen“** (die alten Blätter bleiben als Sicherung), danach in der Spalte „Im Kanal umgesetzt“ **Einfügen → Kästchen**. Alternativ nur die neuen Kategorien kopieren. Mit der Sheet-Verbindung trägt das (aktualisierte) Script neue Kategorien automatisch ein.

**Neu → Alt / Alt → Neu:** Der Knopf oben im Sortier-Modus springt an den Anfang der neuen Reihenfolge: „Neu → Alt“ zum neuesten Beitrag, „Alt → Neu“ zum ersten nach dem Sheet-Stand. Die Reihenfolge richtet sich nach der Beitrag-Nr (sie stammt aus deinem Instagram-Export: ältester gespeicherter Beitrag = 1) – das funktioniert auch ohne Datum.

**Später einen neueren Export laden?** Einfach wieder die Datei wählen. Nur neue Beiträge kommen in Unsortiert, alles bereits Sortierte bleibt, wie es ist.

---

## Google Sheet verbinden – lesen & schreiben (empfohlen)

Damit lädt ReelSafe den Sortierstand direkt aus deinem Sheet **und trägt deinen Fortschritt selbst ins Sheet ein** – dein Sheet bleibt dabei **privat** (keine Freigabe nötig). Einmalig am PC einrichten (ca. 3 Min.):

1. Dein Google Sheet öffnen → **Erweiterungen → Apps Script**.
2. Alles im Editor löschen. In ReelSafe unter ⚙️ → „Google Sheet verbinden“ auf **📋 Script kopieren** tippen, im Editor einfügen → **Speichern**.
3. **Bereitstellen → Neue Bereitstellung** → Zahnrad „Typ auswählen“ → **Web-App**. Ausführen als: **Ich**, Zugriff: **Jeder** → **Bereitstellen**.
4. **Zugriff autorisieren** → dein Konto → „Erweitert“ → „Zu … wechseln (unsicher)“ → **Zulassen**. (Google warnt, weil das Script von dir selbst stammt und nicht von Google geprüft ist.)
5. Die **Web-App-URL** (endet auf `/exec`) kopieren, in ReelSafe einfügen → **Verbinden**. Der Sortierstand wird sofort geladen.

**Zweites Gerät (z. B. Handy):** Am ersten Gerät unter „Anderes Gerät verbinden“ den **Verbindungs-Code** kopieren, dir selbst schicken und am Handy statt der URL einfügen.

**Was ins Sheet geschrieben wird:**
- Neu einsortierte Reels kommen an ihren festen Platz (Beitrag n → Zeile n+1), Kontrollkästchen werden übernommen. Ist der Platz schon von einem anderen Reel belegt (abweichende Nummerierung), kommt die Zeile ans Ende.
- Bei Reels, die schon im Sheet stehen und in der App umsortiert wurden, ändert ReelSafe nur **Kategorie, Status und Datum hinzugefügt**. „Im Kanal umgesetzt“, Notizen und Formeln bleiben unangetastet.
- **Automatisch:** nach jedem Sortieren und beim Start (abschaltbar). Von Hand: **📤 Fortschritt ins Sheet schreiben** bzw. der Hinweis auf der Startseite.
- Optional: auch Unsortiertes als „Offen“ eintragen.

**Sicherheit:** „Zugriff: Jeder“ heißt nur, dass Google die Web-App ohne Anmeldung aufruft. Lesen oder schreiben kann sie nur, wer zusätzlich den geheimen Schlüssel kennt – der steht nur im Script und in deiner App. Den Verbindungs-Code daher nur dir selbst schicken.

> Warum ist die Sheets-Datei in der Dateiauswahl ausgegraut? Eine Google-Sheets-Datei ist keine echte Datei, sondern ein Online-Dokument – Android lässt sie deshalb nicht als Datei auswählen. Die Verbindung oben ersetzt das.

---

## Optional: Google Sheet live (nur lesen, veröffentlichter Link)

1. Google Sheet am PC öffnen → **Datei → Freigeben → Im Web veröffentlichen**.
2. Statt „Gesamtes Dokument“ das Blatt **Reels-Datenbank** wählen, rechts das Format **Kommagetrennte Werte (.csv)**.
3. **Veröffentlichen** klicken und den Link kopieren.
4. Dasselbe für das Blatt **Kategorienreferenz** wiederholen. Daraus übernimmt die App Emojis, Beschreibungen und die Reihenfolge deiner Collections.
5. In der App auf **⚙️ Einstellungen** gehen, beide Links einfügen und **Speichern & Sheet laden** tippen.

Hinweis: Wer den Link kennt, kann die Tabelle lesen, aber nicht bearbeiten. Der Link ist zufällig und nirgends verzeichnet.

**Alternative ohne Veröffentlichen:** Unter ⚙️ → **Sheet-Zeilen einfügen**. Markiere im Sheet die Spalten A–I der Reels-Datenbank, kopiere sie und füge sie in der App ein. Danach dasselbe mit der Kategorienreferenz. Eine heruntergeladene CSV-Datei geht ebenfalls. Der Nachteil: Die App aktualisiert sich dann nicht von selbst, du fügst nach Änderungen neu ein.

---

## Schritt 3: Auf dem Handy installieren (Android)

1. Die Adresse aus Schritt 1 in **Chrome** öffnen.
2. Unter ⚙️ auf **📲 App installieren** tippen, oder im Chrome-Menü ⋮ → **App installieren**.
3. ReelSafe liegt jetzt mit eigenem Icon auf dem Startbildschirm.

Die Einstellungen aus Schritt 2 machst du am besten **in der installierten App**. Dein Handy-Browser und die App teilen sich zwar den Speicher, aber so bist du auf der sicheren Seite.

---

## Schritt 3b: Auf dem iPhone installieren

1. Die Adresse aus Schritt 1 in **Safari** öffnen.
2. Unten auf **Teilen** (Quadrat mit Pfeil nach oben, ggf. erst auf „⋯“) tippen.
3. **Zum Home-Bildschirm** wählen, „Als Web-App öffnen“ eingeschaltet lassen → **Hinzufügen**.

**Wichtig:** Am iPhone hat die installierte App ihren **eigenen Speicher**, getrennt von Safari. Lade deinen Export und dein Sheet deshalb **in der installierten App**, nicht in Safari. Hast du schon in Safari etwas geladen: dort ⚙️ → Sicherung speichern, in der App ⚙️ → Sicherung laden.

**Instagram-Export am iPhone:** In der Mail von Meta die ZIP herunterladen und **in „Dateien“ sichern**. Dann in ReelSafe **ZIP / Datei laden** tippen und die Datei auswählen – ohne Entpacken. Dasselbe gilt für eine Sheet-Datei (.xlsx).

**Neue Reels am iPhone speichern:** Apple erlaubt Web-Apps nicht, im Teilen-Menü zu erscheinen. Deshalb geht es über „Link kopieren“:
1. In Instagram beim Reel auf **Teilen** (Papierflieger) → **Link kopieren**.
2. Zu ReelSafe wechseln. Es erscheint „Reel-Link kopiert? 📋 Einfügen“ – antippen. Oder auf **＋** bzw. die Leiste **„Kopierten Reel-Link speichern“** tippen.
3. iOS fragt einmal kurz „Einfügen“ – bestätigen. Collection wählen → **Speichern**.

**Sicherung am iPhone:** ⚙️ → Sicherung speichern öffnet das Teilen-Menü → **In „Dateien“ sichern**.

---

## Schritt 4: Neue Reels aus Instagram speichern (Android)

1. In Instagram beim Reel auf **Teilen** (Papierflieger) tippen.
2. In der unteren Reihe auf **Teilen über …** bzw. **Mehr** tippen. Es öffnet sich das Android-Teilen-Menü.
3. **ReelSafe** auswählen. Die App öffnet sich mit dem Fenster „Reel speichern“.
4. Collection antippen und **Speichern** tippen. Fertig.

> Erscheint ReelSafe noch nicht im Teilen-Menü, starte das Handy einmal neu. Android braucht nach der Installation manchmal etwas, bis das Teilen-Ziel auftaucht.

Ohne Teilen geht es auch: in der App auf **＋** tippen und den Link einfügen.

---

## Optional: Reels ins Sheet übertragen

Was du in der App sortierst, kannst du ins Sheet übertragen:

1. **⚙️ → „Neue Reels fürs Sheet“ → 📋 Für Sheet kopieren** tippen.
2. In der Reels-Datenbank unter die letzte Zeile in Spalte A einfügen (Strg+V). Die 9 Spalten passen genau, die Kontrollkästchen bleiben erhalten.
3. Danach **✔︎ Im Sheet eingetragen – als erledigt markieren** tippen, dann verschwinden die Zeilen aus der Liste.

Hast du ein Reel aus dem Sheet in der App in eine andere Collection verschoben, findest du es unter **„Änderungen fürs Sheet“**. Trag die neue Kategorie im Sheet nach, dann verschwindet der Eintrag.

---

## Testphase & ReelSafe Pro

- Die ersten **14 Tage** sind kostenlos und ohne Einschränkung. Auf der Startseite steht, wie viele Tage noch übrig sind.
- Danach braucht es einen Plan: **6,99 € im Monat**, **49 € im Jahr** oder **149 € einmalig**.
- Nach dem Kauf bekommst du einen **Lizenzschlüssel** (beginnt mit `RS1-`). Unter ⚙️ → **ReelSafe Pro** einfügen und **Aktivieren**. Der Schlüssel wird offline auf dem Gerät geprüft, ein Konto ist nicht nötig.
- Auch ohne Pro bleiben deine Daten da. Neue Reels über „Teilen“ speichern, Sicherung und Einstellungen funktionieren weiter.

### Für dich als Anbieter: Lizenzschlüssel erstellen

Im Ordner `reelsafe-license` (separat, **nicht** im Repository):

```
node license-tool.mjs issue lifetime "Max Muster"   # für immer
node license-tool.mjs issue yearly  "Max Muster"    # 1 Jahr + 7 Tage Kulanz
node license-tool.mjs issue monthly "Max Muster"    # 1 Monat + 7 Tage Kulanz
node license-tool.mjs issue days:30 "Max Muster"    # beliebige Tage
node license-tool.mjs check RS1-…                   # Schlüssel prüfen
```

Braucht Node.js 18 oder neuer. `private-key.json` ist der Generalschlüssel: niemals hochladen oder weitergeben, aber gut sichern. Geht er verloren, kannst du keine Schlüssel mehr ausstellen, die zur App passen.

Preise, Testdauer und Kauf-Links stehen in `index.html` ganz oben im Abschnitt `PAYWALL` (`trialDays`, `plans`, jeweils `url` für den Kauf-Link). `enabled: false` schaltet die Bezahlschranke komplett ab.

---

## Gut zu wissen

- **For You:** Über den großen Button auf der Startseite gehst du deine Reels als Karten durch, wie im Reel Sorter. **Hoch wischen** = nächstes Reel, **runter** = vorheriges, **rechts** = in eine andere Collection einordnen, **links** = aussortieren (mit „Rückgängig“). Oben wählst du, was du gerade brauchst: eine oder mehrere Collections, z. B. nur Motivation. Die Auswahl merkt sich die App, 🔀 mischt neu. Ein Tipp in die Mitte des Videos startet es. Gewischt wird am Rand des Videos oder auf der Info-Leiste darunter. Beim Wegwischen stoppt der Ton sofort. Am PC gehen auch Mausrad und Pfeiltasten (↑ ↓ ← →).
- **Collections:** Neue Collections legst du über **＋ Neue Collection** an, bearbeiten kannst du sie mit ✏️ in der Collection. Damit sie auch im Sheet auswählbar ist, trag sie zusätzlich in die Kategorienreferenz ein.
- **Inbox:** Hier landet alles, was im Sheet auf „Offen“ steht, sowie neue Reels ohne Collection.
- **Trash:** Reels mit „Trash“ blendet die App aus.
- **Suche:** Sie sucht über Account, Notiz, Collection und Nummer. `#51` findet genau Beitrag 51.
- **Ansehen:** Mit ‹ › blätterst du durch die Reels. Du kannst auch über die obere oder untere Leiste wischen.
- **Speicher:** Ab Version 2.3 liegen deine Daten in der Browser-Datenbank (IndexedDB) des Geräts – das reicht auch für viele tausend Reels, auch am iPhone. Beim ersten Start nach dem Update zieht die App die bisherigen Daten automatisch um.
- **Sicherung:** Unter ⚙️ → 💾 kannst du alles sichern (auch Sicherungen aus dem alten Reel Vault lassen sich einspielen), was nur in der App liegt (neue Reels, eigene Collections, Verschiebungen).
- **Updates:** Hast du eine neue Version der Dateien, lade sie bei GitHub wieder über **Add file → Upload files** hoch und überschreibe die alten. Wichtig: In `sw.js` die Zahl in der Zeile `const CACHE = 'reelsafe-v8'` hochzählen (v9, v10 …), damit das Handy die neue Version lädt. Bei den Dateien, die du von mir bekommst, ist das schon erledigt.
