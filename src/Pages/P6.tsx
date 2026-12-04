// P6.tsx
import { Link } from "react-router-dom";
import Header from "./Header";
import NavigationPages from "../Composents/NavigationPages";


export default function P6() {
  return (
    <>
      <Header />
      <main style={{ padding: "24px" }}>
        <h2>Page 6</h2>
        <p>Contenu de la page 6.</p>
        <Link to="/p7">Page suivante</Link>
      </main>
      <NavigationPages />
    </>
  );
}