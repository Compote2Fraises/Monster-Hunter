// P4.tsx
import { Link } from "react-router-dom";
import Header from "./Header";
import NavigationPages from "../Composents/NavigationPages";


export default function P4() {
  return (
    <>
      <Header />
      <main style={{ padding: "24px" }}>
        <h2>Page 4</h2>
        <p>Contenu de la page 4.</p>
        <Link to="/p5">Page suivante</Link>
      </main>
      <NavigationPages />
    </>
  );
}