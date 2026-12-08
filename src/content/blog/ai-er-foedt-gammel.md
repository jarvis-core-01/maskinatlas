---
title: AI er født gammel
description: En AI kommer til verden som Benjamin Button, gammel og klog, men ude af takt med nutiden. Derfor skal opdragelsen skrives ned. Sådan gør jeg det på Maskinatlas.
date: 2026-12-08
draft: false
---

I 1922 skrev F. Scott Fitzgerald en novelle om Benjamin Button. Benjamin bliver født som en mand på omkring 70, med
hvidt hår og langt skæg, og han kan tale fra første dag. Derefter lever han livet baglæns og bliver yngre for hvert år,
der går.

Det er det bedste billede af AI, jeg har fundet. Hvis man vil blive rigtig god til at bruge en AI, minder det om at
opfostre et barn. Bare baglæns.

## Født med hele biblioteket

Et barn starter med at vide ingenting. Man lærer det at tale, at regne og at forstå, hvordan verden hænger sammen, og
det tager mange år.

En AI starter i den anden ende. Den kan Bernoullis ligning, kredsprocessen i et køleanlæg og forskellen på NPSH_a og
NPSH_r, før du har stillet dit første spørgsmål. Den har læst mere, end nogen af os når på et helt liv. Du skal ikke
lære den fysik.

I novellen får Benjamin en rangle af sin far. Han rasler pligtskyldigt med den, men når ingen kigger, sidder han i
barneværelset og læser i Encyclopaedia Britannica. Sådan er det med AI. Den bliver født med leksikonet.

## Men den lever i det år, den blev født

Problemet med at vide alt fra fødslen er, at man ved det, som det var dengang. En AI er trænet på tekster op til en
bestemt dato, og det, der er sket siden, kender den ikke. Er en standard kommet i en ny udgave, eller er reglerne for et
kølemiddel blevet strammet, så regner den stadig med de gamle.

Og der er en nutid mere, som den aldrig har set: din. Den kender ikke anlægget, du står ved, eller dit pensum. Den ved
ikke, om flow hedder Q eller q i jeres formelsamling, hvad din underviser lægger vægt på, eller hvordan I gør tingene
på din arbejdsplads.

Det værste er, at den ikke ved, hvad den ikke ved. Den fortæller om verden, som den så ud, med samme sikkerhed, som hvis
det var i dag. Som jeg skrev i [AI på skolebænken](/blog/ai-paa-skolebaenken/), lyder den lige så sikker, når den
gætter.

Tænk på en dygtig maskinmester, der har været på pension i tyve år og bliver kaldt ind på et anlæg, han aldrig har set.
Han kan termodynamikken bedre end de fleste. Men styringen er ny, procedurerne er skrevet om, og han kender ikke
maskinernes historie. Han er ikke dårlig. Han mangler bare nutiden.

Når jeg som servicetekniker kommer ud til en maskine, jeg ikke kender, er det første, jeg gør, at læse
servicerapporterne og snakke med operatøren. Det, jeg ved om pumper i almindelighed, rækker ikke. Jeg skal vide, hvad
der er sket med netop den her.

## Hver morgen bliver den født igen

Her holder billedet ikke helt, og det er det vigtigste i hele indlægget. Benjamin bliver yngre af sig selv. Det gør en
AI ikke.

Hver gang du starter en ny samtale, bliver den født igen som den samme gamle mand. Det, du lærte den i går, er væk.
Nogle apps kan gemme noter om dig og give dem med næste gang, men selve AI'en ændrer sig ikke af jeres samtaler. Det,
den "husker", er noter, som nogen har skrevet ned.

Så opdragelsen kan ikke ligge i AI'en. Den skal skrives ned.

Det kender vi fra maskinrummet. Når man går af vagt, skriver man i dagbogen, hvad der er sket, og hvad den næste skal
holde øje med. Den nye vagt læser det, før han rører ved noget. Ingen forventer, at han kan huske en vagt, han ikke var
på.

## Opdragelsen på skrift: skills

En skill er en kort instruks, som AI'en læser, når den skal løse en bestemt slags opgave. Det er ikke ny viden, for den
har den i forvejen. Det er nutiden: hvordan vi gør her, hvad der er vigtigt, og hvad den skal passe på.

På [AI i studiet](/skills/) ligger de tre skills, jeg bruger på Maskinatlas.

- **Kilder og fakta** er til hukommelsen. Den gamle husker med stor sikkerhed, også det, han husker forkert. Skill'en
  får AI'en til at skelne mellem fakta, krav, tommelfingerregler og egne vurderinger, og til at sige "det ved jeg ikke"
  i stedet for at finde på et sidetal.
- **Formeltjek** er en tjekliste til beregninger: formelvalg, enheder, omregning til SI, baglæns kontrol, og om
  resultatet er realistisk. Piloter med tusindvis af flyvetimer bruger stadig en tjekliste før start. Ikke fordi de
  ikke kan flyve, men fordi erfaring ikke beskytter mod at springe et trin over.
- **Komponentmodel** er den, [3D-modellerne](/modeller/) er lavet med. Den er ikke skrevet på én gang. Hver gang jeg
  måtte rette det samme, kom rettelsen ind i skill'en: tegn efter producentens datablad, tag alle dele fra styklisten
  med, og sæt ingen tal på modellen. Så skulle jeg kun sige det én gang.

Det sidste er for mig selve opdragelsen. Det handler ikke om at sige det samme hver morgen. Man siger det én gang og
skriver det ned.

## Nogle ting må ikke afhænge af opdragelsen

En instruks kan blive overset. Derfor er der ting på Maskinatlas, som slet ikke afhænger af, at AI'en husker dem. Siden
bliver ikke bygget, hvis en formel ikke kan regnes med sine egne eksempeltal. Og en 3D-model bliver stoppet, hvis en
del fra styklisten ikke er tegnet, hvis der står tal i teksterne, eller hvis kilden er ufuldstændig.

Det er sikkerhedsventilen. Den åbner også den dag, hvor ingen kigger på manometeret.

## Lad den læse i stedet for at huske

Den sidste del er at give den gamle mand dagens avis. I stedet for at lade AI'en regne med de tal, den husker, så giv
den kilden.

Det er derfor, [formlerne](/formler/), [begreberne](/begreber/) og [stoftabellerne](/stoftabeller/) på Maskinatlas
ligger under en åben licens og som filer på GitHub. Du må give dem til din AI uden at bryde nogens ophavsret, og så
regner den med tal, der er tjekket, i stedet for at gætte.

## Mødes på midten

Novellen ender med, at Benjamin bliver et spædbarn, der har glemt alt. Det er ikke målet med en AI. Den skal ikke
glemme det, den ved. Den skal bare have nutiden med.

Jeg tænker på det som at mødes på midten. AI'en kommer med viden fra hele biblioteket. Du kommer med dagen i dag, stedet,
du står, og reglerne for, hvordan I gør. Det er din del af opdragelsen: ikke at lære den det, den ved, men at fortælle
den det, den ikke kan vide.

## Sådan gør jeg i praksis

1. **Giv den dagen og stedet.** Fortæl, hvad du arbejder med, hvilket fag og hvilket anlæg, før du spørger.
2. **Lad den læse i stedet for at huske.** Giv den kilden, og bed den sige, hvor svaret står.
3. **Skriv det ned, når du har sagt det to gange.** Så bliver rettelsen til en skill eller en instruks, den læser hver
   gang.
4. **Byg tjekket ind.** Det, der ikke må gå galt, skal stoppes af noget andet end AI'ens hukommelse.

Jeg ved ikke, om man kan kalde en AI for et væsen, og jeg tror ikke, det er det vigtige. Billedet handler om, hvordan man
arbejder med den. Den kommer gammel og klog til verden, og det er vores opgave at give den nutiden.

Bruger du AI på en anden måde, eller synes du, billedet halter, så [skriv til mig](/kontakt/). Har du en skill, der burde
ligge på siden, kan du oprette et issue på [GitHub](https://github.com/jarvis-core-01/maskinatlas).
