// P2.tsx
import { Link } from "react-router-dom";
import Header from "./Header";
import NavigationPages from "../Composents/NavigationPages";
import SectionAnnee from "../Composents/SectionAnnee";
import photo2027 from "../assets/photo2027.jpeg";
import BoutonJeu from "../Composents/BoutonJeu";

export default function P2() {
  return (
    <>
      <Header />
      <BoutonJeu />
      <main>
        <SectionAnnee
  annee={2027}
  image={photo2027}
  alt="Une équipe soudée"
  auteur="Nirema B."
  titre ="Teleportation approximative"
  disposition="photo-gauche"
  texte={[
    "Les laboratoires annoncent une rupture majeure : le transfert instantané de matière d'un point à un autre. Les premiers essais sont suivis de près par les médias et les marchés, persuadés d'assister à la fin des distances.",
    "Pourtant, à l'issue de chaque expérience, rien n'apparaît à l'arrivée et le sujet testé ressort indemne au point de départ. Les équipes classent rapidement le projet comme un échec technique, sans suite officielle.",
  ]}

/>
      </main>
      
      <NavigationPages />
    </>
  );
}