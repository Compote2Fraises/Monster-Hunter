import { Link } from "react-router-dom";
import rickrollVideo from "../assets/rickroll.mp4";

export function PageFinalFlag() {
  return (
    <div
      style={{
        maxWidth: "800px",
        margin: "2rem auto",
        padding: "2rem",
        fontFamily: "monospace",
        backgroundColor: "#0f172a",
        color: "#e2e8f0",
        borderRadius: "12px",
        border: "1px solid #334155",
        textAlign: "center",
      }}
    >
      <div style={{ textAlign: "left", marginBottom: "1.5rem" }}>
        <Link to="/" style={{ color: "#38bdf8", textDecoration: "none" }}>
          ← Retour à l'accueil
        </Link>
      </div>

      <h1 style={{ color: "#38bdf8", marginBottom: "0.5rem" }}>
        Bravo ! Voici Votre Récompense !!!
      </h1>
      <br></br>

      <video
        src={rickrollVideo}
        controls
        autoPlay
        playsInline
        style={{
          width: "100%",
          maxHeight: "460px",
          borderRadius: "8px",
          border: "1px solid #475569",
          backgroundColor: "#000",
        }}
      ></video>
    </div>
  );
}

export default PageFinalFlag;
