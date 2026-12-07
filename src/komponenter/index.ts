// Alle komponentmodeller. En ny komponent: lav en fil med et Komponent-objekt og tilføj den her.
import { akkumulator } from './akkumulator';
import { asynkronmotor } from './asynkronmotor';
import { aksialstempelpumpe } from './aksialstempelpumpe';
import { centrifugalpumpe } from './centrifugalpumpe';
import { dekanter } from './dekanter';
import { dykpumpe } from './dykpumpe';
import { flowmaaler } from './flowmaaler';
import { hydraulikcylinder } from './hydraulikcylinder';
import { kapselblaeser } from './kapselblaeser';
import { kontraventil } from './kontraventil';
import { kugleleje } from './kugleleje';
import { pneumatikcylinder } from './pneumatikcylinder';
import { retningsventil } from './retningsventil';
import { reduktionsventil } from './reduktionsventil';
import { returfilter } from './returfilter';
import { rulleleje } from './rulleleje';
import { saedeventil } from './saedeventil';
import { sikkerhedsventil } from './sikkerhedsventil';
import { skruekompressor } from './skruekompressor';
import { smudsfanger } from './smudsfanger';
import { spjaeldventil } from './spjaeldventil';
import { stroemventil } from './stroemventil';
import { tandhjulspumpe } from './tandhjulspumpe';
import { trykbegraensningsventil } from './trykbegraensningsventil';
import { trykluftbeholder } from './trykluftbeholder';
import type { Komponent } from './typer';

export const komponenter: Komponent[] = [centrifugalpumpe, tandhjulspumpe, saedeventil, kontraventil, smudsfanger, flowmaaler, trykbegraensningsventil, retningsventil, hydraulikcylinder, akkumulator, returfilter, aksialstempelpumpe, kugleleje, spjaeldventil, pneumatikcylinder, skruekompressor, dykpumpe, kapselblaeser, dekanter, stroemventil, rulleleje, asynkronmotor, trykluftbeholder, sikkerhedsventil, reduktionsventil];
