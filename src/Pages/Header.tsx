import { Link, useNavigate, useLocation } from "react-router-dom";
import { useVisitedPages } from "../context/VisitedPagesContext";
import type { ChangeEvent } from "react";

function Header() {
  const { visited } = useVisitedPages();
  const navigate = useNavigate();
  const location = useLocation();

  function handleChange(e: ChangeEvent<HTMLSelectElement>) {
    navigate(e.target.value);
  }

  return (
    <header
      style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        padding: "16px 24px",
        backgroundColor: "#1a1a1a",
        borderBottom: "1px solid #333",
      }}
    >
      <Link to="/" style={{ color: "inherit", textDecoration: "none" }}>
        <h1 style={{ margin: 0, fontSize: "1.5rem", cursor: "pointer" }}>Le musée du TURFU</h1>
      </Link>

      <div>
        <label htmlFor="menu" style={{ marginRight: "8px" }}>
          Pages visitées :
        </label>
        <select id="menu" value={location.pathname} onChange={handleChange}>
          {visited.map((page) => (
            <option key={page.path} value={page.path}>
              {page.title}
            </option>
          ))}
        </select>
      </div>
    </header>
  );
}

export default Header;