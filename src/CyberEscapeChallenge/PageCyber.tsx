import { useEffect, useRef, useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";

export function PageCyber() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const navigate = useNavigate();

  const [userInput, setUserInput] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const comment = document.createComment(
      " FLAG{f6bc23780355dfcf245ca12ffeb37adc} "
    );
    container.prepend(comment);

    return () => {
      comment.remove();
    };
  }, []);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const cleaned = userInput
      .trim()
      .toLowerCase()
      .replace(/^flag\{|\}$/g, "");

    if (cleaned === "prenez_la_porte") {
      setErrorMsg("");
      navigate("/");
    } else {
      setErrorMsg("Mauvais mot de passe. Vérifiez votre décodage et réessayez.");
    }
  };

  return (
    <div ref={containerRef}>
      <Link to="/">← Retour à l'accueil</Link>

      <h1>Cyber Escape Challenge</h1>
      <p>Trouvez les flags !!! (Bonne Inspection hihihihi)</p>

      <form onSubmit={handleSubmit}>
        <label htmlFor="cyber-flag-input">Flag ou mot découvert :</label>
        <input
          id="cyber-flag-input"
          type="text"
          value={userInput}
          onChange={(e) => setUserInput(e.target.value)}
        />
        <button type="submit">Valider</button>
      </form>

      {errorMsg && <p style={{ color: "red" }}>{errorMsg}</p>}
    </div>
  );
}

export default PageCyber;