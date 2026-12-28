---
name: el-installationer
description: Regner og besvarer opgaver i Elektriske installationer (lavspænding 3×400/230 V og forsyningsanlæg på 10 kV) med en færdig regnemotor og de danske regneregler, som en AI ellers glemmer - spændingsfaktoren c, varm ledermodstand 1,5·R20, netselskabets værdier i kabelskabet, tolerancer på udløsere. Åbn den ALTID, før du regner eller svarer på noget om netimpedans, kortslutningsstrøm (Ik3,maks, Ik1,min, Ief,min), kabeldimensionering, smeltesikringer, automatsikringer (MCB), kredsbrydere (MCCB), motorværn, RCD, koblingsudstyr, kabeldata, parallelle kabler, fejlbeskyttelse i TN, TT og IT, PE-ledere og udligning, spændingsfald, selektivitet, transformere, relæer, jordfejl, DS/HD 60364 eller el-autorisationsprøven - også når opgaven ser enkel ud, og også når tabeller, kurver eller kataloger mangler.
---

# Elektriske installationer

Målet er, at hvert tal kan efterregnes, og at hver konklusion holder i virkeligheden. Et forkert "ok" er farligere end et manglende svar.

Regn med scriptet, ikke i hovedet. Det kræver kun Python 3 (på Windows kan kommandoen hedde `python` eller `py`). Stierne er i forhold til denne mappe, så skift hertil først, eller skriv hele stien.

```bash
python3 scripts/el.py                       # alle kommandoer, og hvilke egne opslag der er på maskinen (privat/)
python3 scripts/el.py eksempel net          # JSON, du kan rette til din opgave
python3 scripts/el.py felter net            # alle felter; en stavefejl stopper beregningen
python3 scripts/el.py net opgave.json       # regner med mellemregninger, kontroller og antagelser
```

## Arbejdsgang

1. **Læs hele opgaven**, også figurer, tabeller og fodnoter. Skriv alle spørgsmål ned, så ingen bliver glemt.
2. **Læs [references/regneregler.md](references/regneregler.md), før du regner.** Opgaverne siger sjældent, hvilke forudsætninger de bruger, og det er her, de fleste fejl opstår.
3. **Find opgavetypen** i tabellen nedenfor, ret eksemplet til med opgavens tal, og kør kommandoen.
4. **Slå op, før du skønner.** Rækkefølgen er: opgavens egne tal, så `privat/` (tabeller, kurver, kataloger), så åbne formler, og til sidst det, du husker, mærket som skøn.
5. **Efterprøv.** Falder I_k mod enden af kablet? Er I_k,maks større end I_k,min? Passer enheden? Regn mindst ét resultat med håndformlen.
6. **Svar på hvert spørgsmål** med tal, enhed og konklusion. Skriv de antagelser, scriptet lister, og hvor hvert opslag kommer fra.

## Hvilken kommando?

| Opgaven spørger om | Kommando |
|---|---|
| Netimpedans, kortslutningsstrømme i tavler, transformer og kabler | `net` |
| Belastningsstrøm af flere maskiner, samtidighed | `last` |
| Valg af sikring, MCB, kredsbryder eller motorværn **med** kabel, PE, kortslutning og spændingsfald (uden `straekninger` vælger den kun beskyttelsen) | `kabel` |
| Er et givet kabel kortslutningsbeskyttet? | `beskyttet` |
| Valg af automatsikring alene, krævet I_k,min, varme og naboer | `mcb` |
| Er en eksisterende kreds fejlbeskyttet? Hvor langt må kablet være? | `tn`, `tt`, `it` |
| Indstilling af L-, S- og I-udløser | `udloeser` (eller `kabel` med type MCCB) |
| I²t mod k²S², mindste tværsnit, længste tid | `adiabatisk` |
| PE-ledere, hovedudligning, supplerende udligning | `pe` |
| Parallelle kabler: strømfordeling, fejl midt på kablet, fødning baglæns | `parallel` |
| Spændingsfald, motorstart | `fald`, `motorstart` |
| Selektivitet mellem to beskyttelser | `selektivitet` |
| Fasekompensering, tab, stødstrøm, nullederstrøm | `kompensering`, `tab`, `stoedstroem`, `nul` |
| 10 kV: relæer, ring, transformer, jordfejl, slukkespole, jording, koblingsanlæg | `hsp`, `hspfald`, `trafo` |
| Placering af tavle | `tyngdepunkt` |
| Smeltetid, I²t, gennemsluppen strøm, valg af afbryder | `kurve sikring`, `kurve mcb`, `kurve mccb`, `kurve os` |
| Strømværdi, korrektionsfaktor, metode, kabelmodstand, k-værdi, motorværn | `opslag` |
| Regler, begreber, kabelbetegnelser, udstyr, bekendtgørelser | [references/teori.md](references/teori.md), og `soeg` i egne kataloger |

Detaljer og faldgruber for hver type står i [references/opgavetyper.md](references/opgavetyper.md). Læs afsnittet for din type, når opgaven har mere end ét trin.

## Regler, der ikke må glemmes

- **c hører altid med på lavspænding:** 1,1 ved største og 0,9 ved mindste kortslutningsstrøm, også når opgaven ikke nævner den. På højspænding er den 1,1 og 1,0.
- **Største strøm:** kolde kabler (R20), alle transformere inde. Den bruges til brydeevne og til I²t for afbrydere.
- **Mindste strøm:** varme kabler (1,5·R20), én transformer, hele sløjfen frem og tilbage. Den bruges til udkoblingstid og smeltetid.
- **Regn med vinkler.** Impedanser lægges sammen som komplekse tal, ikke som tal.
- **Udløsere har tolerance:** I_start/0,8 ≤ indstilling ≤ I_k,min/1,2. For en MCB regnes med den øvre grænse: 5, 10, 14 eller 20·I_n for B, C, K og D.
- **Kortslutning og fejlbeskyttelse er to kontroller.** Kablet kan være beskyttet, selv om udkoblingen er for langsom, og omvendt.
- **`[UAFGJORT]` er ikke et ja.** Slå det op, eller skriv, at punktet ikke er afklaret.
- **Skriv systemjordingen ind** (`"system": "TT"` eller `"IT"`), når det ikke er TN. Så godkender scriptet ikke en fejlbeskyttelse, der kun gælder i TN.
- **Skriv aldrig "ok" ud fra en gættet smeltetid.** Uden kurve bruges standardens øvre grænse (`opslag sikring`), som er på den sikre side.
- **Afrund til sidst**, og vælg det nærmeste større trin for I_n, L og tværsnit.

## Når noget mangler

Siger scriptet `MANGLER ET OPSLAG`, så gør det i denne rækkefølge:

1. Står tallet i opgaven eller et bilag? Skriv det ind i JSON-filen.
2. Ligger der `privat/`? Prøv `kurve`, `opslag` og `soeg`.
3. Kan brugeren slå det op? Sig præcis hvilken tabel, kolonne og række.
4. Skal der svares nu, så brug den værdi, du kender fra DS/HD 60364 eller et almindeligt katalog, og skriv **"skøn, tjek i …"** ved både tallet og de svar, der bygger på det. Lad ikke et spørgsmål stå tomt.

Har du flere mulige produkter, så vælg ét, der opfylder kravene, og vis kravene. Andre valg kan være lige så rigtige.

## Sådan skal svaret se ud

Følg opgavens svarformat, hvis der er et. Ellers for hvert spørgsmål: formel med symboler, indsatte tal, resultat med enhed, og "ok" eller "ikke ok" med kravet ved siden af. Brug decimalkomma og 3-4 betydende cifre. Slut med en kort liste over antagelser og opslag.

Svar på brugerens sprog. Er brugeren i gang med at lære det, så forklar, hvorfor hvert trin er der, og ikke kun hvad det giver.

**Sikkerhed:** Beregningen er til studie og projektering. Arbejde på en rigtig installation kræver autorisation og kontrol af en sagkyndig, og de gældende regler skal slås op.
