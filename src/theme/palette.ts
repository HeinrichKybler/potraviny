/**
 * Violet Neon paleta appky Potraviny.
 * Ploché plochy, žádné gradienty ani stíny. Zaoblené rohy karet ~10–12px.
 */
export const colors = {
  // Pozadí appky
  bg: '#060508',
  // Pozadí karet / položek
  card: '#120D1F',
  cardAlt: '#1A1224',
  // Sekundární pozadí (neaktivní záložky)
  tabInactive: '#2A1650',
  // Akcent / aktivní prvky
  accent: '#6B1FA8',
  accentBright: '#9B2FD4',
  // Zvýraznění cen a aktivních prvků
  highlight: '#CC44FF',
  // Text
  textPrimary: '#EEEDFE',
  textSecondary: '#8A7FA8',
  // Ještě tmavší text pro odškrtnuté položky (nižší kontrast, NIKDY strikethrough)
  textMuted: '#544B6E',
  // Ztlumené zvýraznění ceny u odškrtnuté položky
  highlightMuted: '#5A3A6E',
  // Jemný oddělovač
  divider: '#231733',
} as const;

export const radius = 12;

export type Colors = typeof colors;
