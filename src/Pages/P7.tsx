// P7.tsx
import { Link } from "react-router-dom";
import Header from "./Header";
import NavigationPages from "../Composents/NavigationPages";

export default function P7() {
  return (
    <>
      <Header />
      <main style={{ padding: "24px" }}>
        <h2>Page 7</h2>
        <p>Contenu de la page 7.</p>
        <Link to="/p8">Page suivante</Link>
      </main>
      <NavigationPages />
    </>
  );
}