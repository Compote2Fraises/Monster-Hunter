import { Link, useLocation } from "react-router-dom";
import precedenteImg from "../assets/page_precedente.png";
import suivanteImg from "../assets/page_suivante.png";

const ORDRE = ["/", "/p1", "/p2", "/p3", "/p4", "/p5", "/p6", "/p7", "/p8"];

const styleBouton = {
  position: "fixed",
  bottom: "16px",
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
    <>
      {precedent && (
        <Link to={precedent} style={{ ...styleBouton, left: "16px" }} aria-label="Page précédente">
          <img src={precedenteImg} alt="Page précédente" style={styleImage} />
        </Link>
      )}

      {suivant && (
        <Link to={suivant} style={{ ...styleBouton, right: "16px" }} aria-label="Page suivante">
          <img src={suivanteImg} alt="Page suivante" style={styleImage} />
        </Link>
      )}
    </>
  );
}