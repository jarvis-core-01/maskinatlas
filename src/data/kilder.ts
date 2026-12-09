// Svarene på "Hvordan hørte du om Atlasværk?" i kontaktformularen (kun når man kommer fra /atlasvaerk/).
// Nøglen bruges også i links fra hver kanal, fx /atlasvaerk/?kilde=linkedin, som udfylder feltet på forhånd.
// Workeren (worker/index.ts) slår teksten op her, så kun disse svar kommer med i mailen.
export const kilder: Record<string, string> = {
  linkedin: 'LinkedIn',
  opkald: 'Et opkald fra Claus',
  foredrag: 'Et foredrag eller en workshop',
  maskinatlas: 'Maskinatlas',
  soegning: 'Google eller en anden søgning',
  kollega: 'En kollega eller en bekendt',
  andet: 'Andet',
};
