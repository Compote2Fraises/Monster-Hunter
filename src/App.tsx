import "./App.css";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import PremierePage from "./Pages/PremierePage";
import PageCyber from "./CyberEscapeChallenge/PageCyber";
import P1 from "./Pages/P1";
import P2 from "./Pages/P2";

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<PremierePage />} />
        <Route path="/p1" element={<P1 />} />
        <Route path="/p2" element={<P2 />} />
        <Route path="/cyber" element={<PageCyber/>}/>
      </Routes>
    </Router>
  );
}

export default App;
