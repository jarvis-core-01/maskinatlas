// Alle komponentmodeller. En ny komponent: lav en fil med et Komponent-objekt og tilføj den her.
import { centrifugalpumpe } from './centrifugalpumpe';
import { tandhjulspumpe } from './tandhjulspumpe';
import type { Komponent } from './typer';

export const komponenter: Komponent[] = [centrifugalpumpe, tandhjulspumpe];
