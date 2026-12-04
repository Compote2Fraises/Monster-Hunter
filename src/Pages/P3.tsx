// P3.tsx
import { Link } from "react-router-dom";
import Header from "./Header";
import NavigationPages from "../Composents/NavigationPages";


export default function P3() {
  return (
    <>
      <Header />
      <main style={{ padding: "24px" }}>
        <h2>Page 3</h2>
        <p>Contenu de la page 3.</p>
        <Link to="/p4">Page suivante</Link>
      </main>
      <NavigationPages />
    </>
  );
}