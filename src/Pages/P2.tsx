// P2.tsx
import { Link } from "react-router-dom";
import Header from "./Header";
import NavigationPages from "../Composents/NavigationPages";


export default function P2() {
  return (
    <>
      <Header />
      <main style={{ padding: "24px" }}>
        <h2>Page 2</h2>
        <p>Contenu de la page 2.</p>
        <Link to="/p3">Page suivante</Link>
      </main>
      <NavigationPages />
    </>
  );
}