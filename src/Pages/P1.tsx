// P1.tsx
import { Link } from "react-router-dom";
import Header from "./Header";
import NavigationPages from "../Composents/NavigationPages";


export default function P1() {
  return (
    <>
      <Header />
      <main style={{ padding: "24px" }}>
        <h2>Page 1</h2>
        <p>Contenu de la page 1.</p>
        <Link to="/p2">Page suivante</Link>
      </main>
      <NavigationPages />
    </>
  );
}