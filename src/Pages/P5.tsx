// P5.tsx
import { Link } from "react-router-dom";
import Header from "./Header";
import NavigationPages from "../Composents/NavigationPages";


export default function P5() {
  return (
    <>
      <Header />
      <main style={{ padding: "24px" }}>
        <h2>Page 5</h2>
        <p>Contenu de la page 5.</p>
        <Link to="/p6">Page suivante</Link>
      </main>
      <NavigationPages />
    </>
  );
}