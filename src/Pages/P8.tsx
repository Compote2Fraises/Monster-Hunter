// P8.tsx
import { Link } from "react-router-dom";
import Header from "./Header";
import NavigationPages from "../Composents/NavigationPages";

export default function P8() {
  return (
    <>
      <Header />
      <main style={{ padding: "24px" }}>
        <h2>Page 8</h2>
        <p>Contenu de la page 8.</p>
        <Link to="/">Retour à l'accueil</Link>
      </main>
      <NavigationPages />
    </>
  );
}