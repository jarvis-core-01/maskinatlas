// Bløde bindestreger i de fagnavne, der er for lange til en smal mobil. De ses kun, når ordet deles over to linjer.
// Brug den i overskrifter, ikke i sidetitler og links: dér skal navnet være uden usynlige tegn.
const DELINGER: [string, string][] = [
  ['Forbrændingsmotor', 'Forbrændings\u00admotor'],
  ['Skibshovedfordelingsanlæg', 'Skibshoved\u00adfordelings\u00adanlæg'],
  ['Skibshovedfordeling ', 'Skibshoved\u00adfordeling '],
];

export const medDeling = (navn: string) => DELINGER.reduce((s, [ord, delt]) => s.replace(ord, delt), navn);
