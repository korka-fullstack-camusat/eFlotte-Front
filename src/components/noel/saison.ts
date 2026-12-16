/**
 * Décoration des fêtes : visible du 1er décembre au 6 janvier inclus.
 * Rien à retirer ensuite : hors de cette période, chapeau et bandeau ne s'affichent pas.
 */
export function estPeriodeDesFetes(jour = new Date()): boolean {
  const mois = jour.getMonth(); // 0 = janvier, 11 = décembre
  return mois === 11 || (mois === 0 && jour.getDate() <= 6);
}

/** Message du bandeau : Noël jusqu'au 31 décembre, puis bonne année. */
export function messageDesFetes(jour = new Date()): { titre: string; texte: string } {
  if (jour.getMonth() === 0) {
    return { titre: `Bonne année ${jour.getFullYear()} !`, texte: "CAMUSAT vous présente ses meilleurs vœux pour la nouvelle année." };
  }
  return { titre: "Joyeux Noël !", texte: "CAMUSAT vous souhaite de joyeuses fêtes de fin d'année." };
}
