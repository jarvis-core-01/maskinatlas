// Data til søgefeltet på /begreber/ og til at sende gamle links (/begreber/#id) videre (se src/i18n/endepunkter.ts).
import { begrebSoeg } from '../../i18n/endepunkter';

export const GET = () => begrebSoeg('da');
