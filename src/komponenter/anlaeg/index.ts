// Alle anlæg. Et nyt anlæg: lav en fil med et Anlaeg-objekt og tilføj det her.
import { fjernvarmeanlaeg } from './fjernvarmeanlaeg';
import { hydraulikanlaeg } from './hydraulikanlaeg';
import { pumpeanlaeg } from './pumpeanlaeg';
import { renseanlaeg } from './renseanlaeg';
import { trykluftanlaeg } from './trykluftanlaeg';
import type { Anlaeg } from '../typer';

export const anlaeg: Anlaeg[] = [pumpeanlaeg, hydraulikanlaeg, renseanlaeg, trykluftanlaeg, fjernvarmeanlaeg];
