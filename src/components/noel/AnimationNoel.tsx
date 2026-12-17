import BoutonNoel from "./BoutonNoel";
import Guirlande from "./Guirlande";
import Neige from "./Neige";
import Pancarte from "./Pancarte";
import { useAnimationNoel } from "./saison";

/** Animation de Noël, montée une seule fois à la racine (toutes les pages, connecté ou non). */
export default function AnimationNoel() {
  const { periode, active } = useAnimationNoel();
  if (!periode) return null;
  return (
    <>
      {active && (
        <>
          <Neige />
          <Guirlande />
          <Pancarte />
        </>
      )}
      <BoutonNoel />
    </>
  );
}
