# Reel Vault: Anleitung

Reel Vault ist deine eigene App für gespeicherte Instagram-Reels. Sie hat eigene Collections, eine schnelle Suche, und du kannst die Reels nacheinander ansehen.

**Woher die Reels kommen:**
1. **Instagram-Export (`saved_posts.html`):** alle deine gespeicherten Beiträge auf einmal. Sie landen in **Unsortiert**, und du sortierst sie in der App.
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
2. Oben rechts **＋ → New repository**. Als Name z. B. `reel-vault` eintragen, **Public** auswählen und **Create repository** klicken.
3. Auf der neuen Seite den Link **„uploading an existing file“** anklicken. Dann **alle Dateien aus dem ZIP** (nicht den Ordner selbst) ins Fenster ziehen und **Commit changes** klicken.
4. **Settings → Pages**. Unter „Branch“ **main** und **/(root)** wählen, dann **Save**.
5. Nach 1–2 Minuten ist die App erreichbar unter
   `https://DEIN-NAME.github.io/reel-vault/`

> Im öffentlichen Repository liegt nur der App-Code. Deine Reels, Collections und der Sheet-Link stecken **nicht** darin. Sie liegen nur in der App auf deinem Handy.

---

## Schritt 2: Instagram-Export laden & sortieren

**Datei bei Meta anfordern** (einmalig, dauert meist Minuten bis wenige Stunden):
1. Instagram-App → Profil → Menü ☰ → **Kontencenter**.
2. **Deine Informationen und Berechtigungen → Deine Informationen herunterladen**.
3. **Informationen herunterladen** → dein Konto → **Einige deiner Informationen** → nur **Gespeichert** anhaken.
4. **Auf Gerät herunterladen**, Format **HTML**, Zeitraum **Gesamter Zeitraum** → **Datei erstellen**.
5. Wenn Meta Bescheid gibt: ZIP herunterladen und entpacken. Die Datei heißt `saved_posts.html` und liegt im Ordner `your_instagram_activity/saved`.

Die Menünamen können je nach App-Version leicht abweichen.

**In Reel Vault laden:** Auf der Startseite (beim ersten Mal) oder unter ⚙️ → **Instagram-Export** die Datei wählen. Alle Beiträge kommen in **📥 Unsortiert**. Hast du noch keine Collections, bietet dir die App an, deine Kanäle (AS_Cooking … AS_ThinkAboutThat) anzulegen.

**Sortieren:** Auf der Startseite **🗂️ Sortieren** tippen. Die unsortierten Beiträge kommen als Karten, vom ältesten zum neuesten:
- **rechts wischen:** einordnen (Collection wählen; am PC auch per Zahl)
- **links wischen:** Trash
- **hoch wischen:** überspringen (bleibt in Unsortiert)
- **runter wischen:** zurück
- **Am PC:** Zahlentasten **1–9, 0** ordnen direkt in die Collection an dieser Stelle ein.

**Schon teilweise sortiert? Sortierstand aus dem Sheet übernehmen:** Im Google Sheet **Datei → Herunterladen → Microsoft Excel (.xlsx)** wählen. In Reel Vault unter ⚙️ → **Sortierstand aus Sheet übernehmen** die Datei laden (direkt nach dem Export-Import gibt es dafür auch einen Knopf). Bereits sortierte Beiträge landen sofort in ihren Collections, „Trash“ im Trash, „Offen“ in Unsortiert. Kategorien, die es noch nicht gibt, legt die App an. Was du in der App schon sortiert hast, wird nicht überschrieben. Die Reihenfolge ist egal: erst Export, dann Sheet, oder umgekehrt. Eine .csv-Datei oder direkt eingefügte Zeilen gehen auch.

**Später einen neueren Export laden?** Einfach wieder die Datei wählen. Nur neue Beiträge kommen in Unsortiert, alles bereits Sortierte bleibt, wie es ist.

---

## Optional: Google Sheet verbinden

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
3. Reel Vault liegt jetzt mit eigenem Icon auf dem Startbildschirm.

Die Einstellungen aus Schritt 2 machst du am besten **in der installierten App**. Dein Handy-Browser und die App teilen sich zwar den Speicher, aber so bist du auf der sicheren Seite.

---

## Schritt 4: Neue Reels aus Instagram speichern

1. In Instagram beim Reel auf **Teilen** (Papierflieger) tippen.
2. In der unteren Reihe auf **Teilen über …** bzw. **Mehr** tippen. Es öffnet sich das Android-Teilen-Menü.
3. **Reel Vault** auswählen. Die App öffnet sich mit dem Fenster „Reel speichern“.
4. Collection antippen und **Speichern** tippen. Fertig.

> Erscheint Reel Vault noch nicht im Teilen-Menü, starte das Handy einmal neu. Android braucht nach der Installation manchmal etwas, bis das Teilen-Ziel auftaucht.

Ohne Teilen geht es auch: in der App auf **＋** tippen und den Link einfügen.

---

## Optional: Reels ins Sheet übertragen

Was du in der App sortierst, kannst du ins Sheet übertragen:

1. **⚙️ → „Neue Reels fürs Sheet“ → 📋 Für Sheet kopieren** tippen.
2. In der Reels-Datenbank unter die letzte Zeile in Spalte A einfügen (Strg+V). Die 9 Spalten passen genau, die Kontrollkästchen bleiben erhalten.
3. Danach **✔︎ Im Sheet eingetragen – als erledigt markieren** tippen, dann verschwinden die Zeilen aus der Liste.

Hast du ein Reel aus dem Sheet in der App in eine andere Collection verschoben, findest du es unter **„Änderungen fürs Sheet“**. Trag die neue Kategorie im Sheet nach, dann verschwindet der Eintrag.

---

## Gut zu wissen

- **For You:** Über den großen Button auf der Startseite gehst du deine Reels als Karten durch, wie im Reel Sorter. **Hoch wischen** = nächstes Reel, **runter** = vorheriges, **rechts** = in eine andere Collection einordnen, **links** = aussortieren (mit „Rückgängig“). Oben wählst du, was du gerade brauchst: eine oder mehrere Collections, z. B. nur Motivation. Die Auswahl merkt sich die App, 🔀 mischt neu. Ein Tipp in die Mitte des Videos startet es. Gewischt wird am Rand des Videos oder auf der Info-Leiste darunter. Beim Wegwischen stoppt der Ton sofort. Am PC gehen auch Mausrad und Pfeiltasten (↑ ↓ ← →).
- **Collections:** Neue Collections legst du über **＋ Neue Collection** an, bearbeiten kannst du sie mit ✏️ in der Collection. Damit sie auch im Sheet auswählbar ist, trag sie zusätzlich in die Kategorienreferenz ein.
- **Inbox:** Hier landet alles, was im Sheet auf „Offen“ steht, sowie neue Reels ohne Collection.
- **Trash:** Reels mit „Trash“ blendet die App aus.
- **Suche:** Sie sucht über Account, Notiz, Collection und Nummer. `#51` findet genau Beitrag 51.
- **Ansehen:** Mit ‹ › blätterst du durch die Reels. Du kannst auch über die obere oder untere Leiste wischen.
- **Sicherung:** Unter ⚙️ → 💾 kannst du alles sichern, was nur in der App liegt (neue Reels, eigene Collections, Verschiebungen).
- **Updates:** Hast du eine neue Version der Dateien, lade sie bei GitHub wieder über **Add file → Upload files** hoch und überschreibe die alten. Wichtig: In `sw.js` die Zahl in der Zeile `const CACHE = 'reel-vault-v2'` hochzählen (v3, v4 …), damit das Handy die neue Version lädt. Bei den Dateien, die du von mir bekommst, ist das schon erledigt.
