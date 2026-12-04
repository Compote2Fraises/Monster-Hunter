import { Link, useLocation } from "react-router-dom";
import precedenteImg from "../assets/page_precedente.png";
import suivanteImg from "../assets/page_suivante.png";

const ORDRE = ["/", "/p1", "/p2", "/p3", "/p4", "/p5", "/p6", "/p7", "/p8"];

const styleBarre = {
  position: "fixed",
  bottom: 0,
  left: 0,
  right: 0,
  height: "100px",
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  padding: "0 16px",
  backgroundColor: "#0B162C",
  boxShadow: "0 -12px 16px 0 #0B162C", // petit dégradé doux au-dessus de la barre
  zIndex: 50,
} as const;

const styleImage = {
  display: "block",
  width: "220px",
  maxWidth: "40vw",
  height: "auto",
} as const;

export default function NavigationPages() {
  const { pathname } = useLocation();
  const index = ORDRE.indexOf(pathname);

  const precedent = index > 0 ? ORDRE[index - 1] : null;
  const suivant = index >= 0 && index < ORDRE.length - 1 ? ORDRE[index + 1] : null;

  return (
    <nav style={styleBarre}>
      {precedent ? (
        <Link to={precedent} aria-label="Page précédente">
          <img src={precedenteImg} alt="Page précédente" style={styleImage} />
        </Link>
      ) : (
        <span />
      )}

      {suivant ? (
        <Link to={suivant} aria-label="Page suivante">
          <img src={suivanteImg} alt="Page suivante" style={styleImage} />
        </Link>
      ) : (
        <span />
      )}
    </nav>
  );
}