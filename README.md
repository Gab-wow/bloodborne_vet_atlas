# Bloodborne — Atlante della Lore

Atlante interattivo standalone in HTML, CSS e JavaScript per raccogliere e collegare gli indizi narrativi di *Bloodborne*. Il progetto resta compatibile con la struttura attuale: niente framework o dipendenze aggiuntive senza una necessità concreta.

## Stato e contenuti

L'app comprende:

- **Cronologia — La Via del Sangue**, con passaggi protetti dal velo fino alla sconfitta di Rom, le conseguenze osservabili e l’avvio dell’esplorazione di Cainhurst.
- **Mappa del Viaggio**, con luoghi, collegamenti e punti chiave.
- **Personaggi (NPC)**, descritti con il tono e il livello di dettaglio già usati nell'atlante. Le scelte di questa partita sono annotate quando rilevanti: Arianna, Adella e la Vecchia sono state indirizzate alla Cappella di Oedon; l'Uomo Scettico e il Mendicante Sospetto alla Clinica di Iosefka.
- **Registro Certezze** e **Domande Aperte**, mantenendo distinta l'evidenza dalle ipotesi.
- **Fonti della Lore**, che ha sostituito il glossario-oggetti: la scheda **Note e messaggi** raccoglie le note ambientali importanti in ordine di luogo e avanzamento; la scheda **Dialoghi** è predisposta ma ancora vuota. Le descrizioni degli oggetti saranno valutate in seguito.
- Toggle **Intuizione / Luna Rossa**: cambia l'atmosfera e rivela i contenuti legati alla caduta del velo. Sullo sfondo compare in modo sfumato l'immagine dell'Amygdala fornita per il progetto.

## Perimetro narrativo blind-safe

L'atlante deve rimanere blind-safe fino alle prime sale del Castello di Cainhurst, fino alla scorciatoia che riporta al cortile. Sono ammessi gli eventi e i personaggi incontrati fino alla sconfitta di Rom, la caduta del velo, le sue conseguenze direttamente osservabili e le osservazioni fatte in questa prima esplorazione di Cainhurst.

Non anticipare rivelazioni successive, in particolare quelle su Laurence, Loran, il Coro o Mensis, gli esiti degli eventi della Clinica o ciò che accade oltre la scorciatoia del cortile di Cainhurst. Un nome già incontrato nel gioco può comparire nel contesto in cui il giocatore lo conosce, senza aggiungere rivelazioni future.

## Regole di sviluppo

1. **Prima analizzare, poi modificare.** Leggere la struttura HTML/CSS/JavaScript e i dati coinvolti prima di intervenire.
2. **Lavorare solo su `ai-development`.** Non modificare né usare direttamente `main`.
3. **Preservare il progetto.** Non riscriverlo da zero, non eliminare contenuti o funzionalità esistenti e non alterare arbitrariamente il design.
4. **Fare modifiche circoscritte.** Mantenere compatibilità con HTML/CSS/JavaScript esistenti; evitare framework e dipendenze non necessari.
5. **Ricercare ogni informazione di lore.** Consultare approfonditamente wiki e guide online, verificando testo, luogo e contesto nel gioco. Quando possibile confrontare più fonti, privilegiando trascrizioni affidabili e distinguendo le traduzioni dalle interpretazioni.
6. **Non trasformare teorie in fatti.** Etichettare chiaramente ipotesi e domande; non attribuire autori o significati alle note se il gioco non li conferma.
7. **Rispettare il testo delle fonti.** Per note e dialoghi riportare la formulazione italiana documentata dalle guide consultate, senza parafrasi interpretative dentro la citazione. Registrare la posizione in gioco e mantenere il testo entro il perimetro blind-safe.
8. **Tenere le sezioni coerenti.** Note e messaggi si ordinano per luogo/contesto; i dialoghi verranno organizzati per personaggio e potranno essere filtrati anche per tema quando verranno inseriti.
9. **Non aggiungere materiale speculativo o spoiler** proveniente da appunti privati o da fonti oltre il punto raggiunto nella partita.
10. **Non committare o pubblicare senza richiesta esplicita.** Quando richiesto, verificare branch e file inclusi; i commit vanno su `ai-development`.

## Verifica automatica

Playwright controlla che le sezioni, le tappe della mappa e i relativi modali si aprano; verifica espansione della cronologia, schede delle note e dei dialoghi, filtri, card delle domande e toggle della Luna. Per eseguire i controlli in locale servono Node.js e npm:

```bash
npm install
npx playwright install chromium
npm test
```

GitHub Actions esegue gli stessi controlli sui push a `ai-development` e `main` e sulle pull request dirette a `main`. Per bloccare il merge quando il controllo fallisce, rendere obbligatorio il check **Browser smoke tests** nelle regole di `main`.

## Lavoro recente

- Aggiunti e uniformati gli NPC indicati nelle note iniziali del progetto, inclusi i destinatari scelti per questa partita.
- Aggiornata la cronologia per registrare il cambiamento delle porte e il comportamento alterato di alcuni abitanti dopo la Luna Rossa.
- Convertito il glossario in una raccolta di note e messaggi; inserita la struttura per i dialoghi senza popolarla.
- Raccolte note importanti dalla Clinica di Iosefka, dal Sogno del Cacciatore, da Yharnam, Vecchia Yharnam, Byrgenwerth, dalla Grande Cattedrale e dal Villaggio Invisibile, entro il perimetro stabilito.
- Aggiunte domande aperte sul monito «Temi il Sangue Antico», sulle creature che sembrano non morte, sul sangue dei Calici e sull'amigdala anatomica.
- Aggiornata la tappa delle prime sale di Cainhurst con osservazioni sul cortile, i fantasmi, il segno dopo l’attacco da cerbottana, il drappo, gli oggetti trovati e la scorciatoia; aggiunte domande aperte che tengono separate le ipotesi dalle osservazioni.

