import { useEffect, useState, type CSSProperties } from "react";
import "@fontsource/orbitron/700.css";
import "@fontsource/eb-garamond/400.css";
import Header from "./Header";
import NavigationPages from "../Composents/NavigationPages";
import finImg from "../assets/fin.png";
import "./PageFinale.css";

/* ✏️ TON TEXTE FINAL : modifie ces lignes */
const TITRE_FINAL = "La vraie histoire";
const TEXTE_FINAL = [
  "Votre visite du musée des souvenirs est terminée.",
  "De ce que savent les humains, la téléportation « ne marche pas ». À chaque expérience, rien n'arrive à destination et le sujet repart indemne, donc les labos classent ça comme un échec.",
  "En réalité, à chaque tentative, une copie parfaite du corps apparaît ailleurs dans l'univers. Mais la mémoire ne passe pas, les copies s'éveillent adultes, intactes mais sans aucun souvenir. Ce sont les 'Doubles'.",
  "Les Doubles naissent donc sans passé. Ils ne savent pas d'où ils viennent, ni ce qu'est un humain. Ils finissent par comprendre qu'ils descendent d'une civilisation qu'ils n'ont jamais connue, et ils construisent ce musée pour reconstituer ce qu'ils ont perdu : chaque salle représente une année, chaque salle contient un fragment de souvenir.",
  "Vous êtes l'un de ces doubles, vous venez d'être créé. Cette visite du musée vous permet maintenant de comprendre en partie vos origines et certains des évènements majeurs ayant eu lieu ces dernières années.",
  "Merci pour votre visite."
];

const COULEURS = ["#eac431", "#ff9f1c", "#ff5a1f", "#ffffff"];
const NB_PARTICULES = 1000;
const DUREE_EXPLOSION_MS = 1800;

type Phase = "bouton" | "explosion" | "texte";

interface Particule {
  dx: string;
  dy: string;
  taille: string;
  couleur: string;
  duree: string;
  delai: string;
}

function genererParticules(): Particule[] {
  return Array.from({ length: NB_PARTICULES }, () => {
    const angle = Math.random() * Math.PI * 2;
    const distance = 150 + Math.random() * 450;
    return {
      dx: `${Math.cos(angle) * distance}px`,
      dy: `${Math.sin(angle) * distance}px`,
      taille: `${6 + Math.random() * 14}px`,
      couleur: COULEURS[Math.floor(Math.random() * COULEURS.length)],
      duree: `${0.8 + Math.random() * 0.7}s`,
      delai: `${Math.random() * 0.15}s`,
    };
  });
}

export default function PageFinale() {
  const [phase, setPhase] = useState<Phase>("bouton");
  const [particules] = useState<Particule[]>(genererParticules);

  // Après l'explosion, on affiche le texte
  useEffect(() => {
    if (phase !== "explosion") return;
    const id = window.setTimeout(() => setPhase("texte"), DUREE_EXPLOSION_MS);
    return () => window.clearTimeout(id);
  }, [phase]);

  return (
    <>
      <Header />

      <main className={`finale ${phase === "explosion" ? "finale--secousse" : ""}`}>
        {phase === "bouton" && (
          <button
            className="finale__bouton"
            onClick={() => setPhase("explosion")}
            aria-label="Appuyer sur le bouton"
          >
            <img src={finImg} alt="" />
          </button>
        )}

        {phase === "texte" && (
          <div className="finale__texte" lang="fr">
            <h2>{TITRE_FINAL}</h2>
            {TEXTE_FINAL.map((paragraphe, i) => (
              <p key={i}>{paragraphe}</p>
            ))}
          </div>
        )}
      </main>

      {phase === "explosion" && (
        <div className="finale__explosion" aria-hidden="true">
          <div className="finale__flash" />
          <div className="finale__onde" />
          <div className="finale__onde finale__onde--2" />
          {particules.map((p, i) => (
            <span
              key={i}
              className="finale__particule"
              style={
                {
                  "--dx": p.dx,
                  "--dy": p.dy,
                  "--taille": p.taille,
                  "--couleur": p.couleur,
                  "--duree": p.duree,
                  "--delai": p.delai,
                } as CSSProperties
              }
            />
          ))}
        </div>
      )}

      <NavigationPages />
    </>
  );
}