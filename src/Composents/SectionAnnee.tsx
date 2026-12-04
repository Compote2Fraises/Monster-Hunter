import "@fontsource/orbitron/700.css";
import "./SectionAnnee.css";

type Disposition = "photo-gauche" | "photo-droite" | "photo-haut" | "photo-bas";

interface SectionAnneeProps {
  annee: number | string;
  image: string;
  alt: string;
  texte: string[]; // un élément = un paragraphe
  disposition: Disposition;
}

export default function SectionAnnee({ annee, image, alt, texte, disposition }: SectionAnneeProps) {
  return (
    <section className={`section-annee ${disposition}`}>
      <h2 className="section-annee__annee">{annee}</h2>
      <img className="section-annee__photo" src={image} alt={alt} />
      <div className="section-annee__texte" lang="fr">
        {texte.map((paragraphe, i) => (
          <p key={i}>{paragraphe}</p>
        ))}
      </div>
    </section>
  );
}