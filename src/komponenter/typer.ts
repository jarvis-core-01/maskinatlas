// Fælles typer for 3D-komponenterne: én komponent pr. model, uden tal, med labels for dele og begreber.
import type * as THREE from 'three';

/** Lagene, man kan slå til og fra i viseren. */
export const LAG = {
  dele: 'Dele',
  tryk: 'Tryk og flow',
  effekt: 'Effekt og tab',
} as const;
export type Lag = keyof typeof LAG;

/**
 * Et label på modellen. Peger det på et begreb i begreber.json, kommer navn, symbol, enhed og definition derfra,
 * og labelet linker til begrebsordbogen. Felterne her overskriver begrebets, hvor labelet skal sige noget mere
 * specifikt om netop denne komponent.
 */
export interface Label {
  id: string;
  lag: Lag;
  /**
   * Kun i laget "dele": hvilken gruppe delen hører til, fx "Akseltætning". Har dele-labels en gruppe, viser siden
   * en knap pr. gruppe, og kun én gruppe vises ad gangen, så labels ikke dækker modellen. Gruppernes rækkefølge
   * er den rækkefølge, de første gang optræder i labels.
   */
  gruppe?: string;
  /** Kun i et anlæg: komponentens id, så labelet linker til komponentens egen side. */
  komponent?: string;
  begreb?: string;
  navn?: string;
  /** Symbol med understregning for sænket skrift, fx "p_1" eller "q_V". */
  symbol?: string;
  enhed?: string;
  def?: string;
}

/** Det, viseren får fra en komponents byg(): modellen, hvor labelene sidder, og hvordan den bevæger sig. */
export interface Model {
  gruppe: THREE.Group;
  /** Labelets id → punkt i verdenskoordinater. */
  ankre: Record<string, THREE.Vector3>;
  /** Objekter, der kun vises, når et lag er slået til (fx flowpartikler i "tryk"). */
  lagObjekter?: Partial<Record<Lag, THREE.Object3D[]>>;
  /** Kaldes hvert billede; t er tid i sekunder, mens bevægelsen kører. */
  opdater(t: number): void;
  kamera: { position: [number, number, number]; mål: [number, number, number] };
  /**
   * Modellens skala: hvor mange enheder én mm er (komponentens mm(1)). Skal sættes, når modellen har tilslutninger,
   * så et anlæg kan sætte modeller med hver sin skala sammen i samme målestok.
   */
  enhedPrMm?: number;
  /** Flanger og andre tilslutninger, som et anlæg kan forbinde rør og andre komponenter til. */
  tilslutninger?: Record<string, Tilslutning>;
}

/** En tilslutning (fx en flange) i verdenskoordinater. */
export interface Tilslutning {
  /** Midten af flangens anlægsflade. */
  punkt: THREE.Vector3;
  /** Enhedsvektor ud af komponenten, vinkelret på anlægsfladen. */
  retning: THREE.Vector3;
  /** Nominel diameter (DN) i mm. */
  dn: number;
}

/**
 * Databladet, modellen er tegnet efter. Ydre mål og opbygning kommer fra databladet; det, databladet ikke viser
 * (typisk den indvendige geometri), står under antaget. Målene skrives som beskrivelser, ikke som tal, så siden
 * forbliver uden værdier; tallene står som kommentarer i komponentens fil.
 */
export interface Kilde {
  titel: string;
  udgiver: string;
  udgave: string;
  url: string;
  /** Den konkrete størrelse/variant, målene er taget fra. */
  model: string;
  maal: string[];
  antaget: string[];
  /** Hvor delelisten kommer fra, fx "Snittegningen i databladets produktbeskrivelse". */
  stykliste: string;
  /** Andre dokumenter fra producenter, fx en snittegning eller et datablad for akseltætningen. */
  bilag?: Bilag[];
}

export interface Bilag {
  titel: string;
  udgiver: string;
  udgave: string;
  url: string;
  /** Hvad dokumentet er brugt til i modellen. */
  brugtTil: string;
}

/**
 * En del fra producentens snittegning eller stykliste. Alle dele skal være tegnet, så hver del peger på et label
 * i laget "dele". Flere dele kan dele et label, hvis de sidder samlet (fx skruerne i et dæksel).
 */
export interface Del {
  navn: string;
  label: string;
}

export interface Komponent {
  id: string;
  titel: string;
  beskrivelse: string;
  /** Fag fra src/data/fag.ts, fx "Centrifugalpumper". */
  fag: string;
  /** Link til formlerne for komponenten, hvis der er nogen. */
  formler?: string;
  kilde: Kilde;
  /** Producentens stykliste. Bygget stopper, hvis en del ikke peger på et label i laget "dele". */
  dele: Del[];
  labels: Label[];
  byg(three: typeof THREE): Model;
}

/**
 * Et anlæg: komponentmodeller sat sammen flange mod flange med rør imellem (se placering.ts). Hver komponent har
 * sit eget label, der linker til komponentens side, og strømbåndet løber gennem hele anlægget.
 */
export interface Anlaeg {
  id: string;
  titel: string;
  beskrivelse: string;
  /** Fag fra src/data/fag.ts. */
  fag: string;
  labels: Label[];
  /** Det, der er antaget ved sammensætningen (rækkefølge, rørføring, længder). Komponenternes egne kilder står på deres sider. */
  antaget: string[];
  byg(three: typeof THREE): Model;
}
