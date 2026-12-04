import "./App.css";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { VisitedPagesProvider } from "./context/VisitedPagesContext";
import PremierePage from "./Pages/PremierePage";
import PageCyber from "./CyberEscapeChallenge/PageCyber";
import PageFinalFlag from "./CyberEscapeChallenge/PageFinalFlag";
import P1 from "./Pages/P1";
import P2 from "./Pages/P2";
import HautBas from "./Pages/HautBas";
import PJeu from "./Pages/PJeu";
import P3 from "./Pages/P3";
import P4 from "./Pages/P4";
import P5 from "./Pages/P5";
import P6 from "./Pages/P6";
import P7 from "./Pages/P7";
import P8 from "./Pages/P8";
import SymbolTrail from "./Composents/SymbolTrail";
import HautBas from "./Pages/HautBas";

const SYMBOLS = ["福", "ㅊ", "力", "قوة", "☾", "✿", "§", "∞"];
const COLORS = ["#e0e79a", "#e0e79a", "#e0e79a", "#e0e79a"];
const SIZE: [number, number] = [10, 30];

function App() {
  return (
    <Router>
      <SymbolTrail
        symbols={SYMBOLS}
        colors={COLORS}
        spacing={10}
        lifetime={1500}
        size={SIZE}
        maxCount={70}
      />
      <VisitedPagesProvider>
        <Routes>
          <Route path="/" element={<PremierePage />} />
          <Route path="/pjeu" element={<PJeu />} />
          <Route path="/hautbas" element={<HautBas />} />
          <Route path="/p1" element={<P1 />} />
          <Route path="/p2" element={<P2 />} />
          <Route path="/p3" element={<P3 />} />
          <Route path="/p4" element={<P4 />} />
          <Route path="/p5" element={<P5 />} />
          <Route path="/p6" element={<P6 />} />
          <Route path="/p7" element={<P7 />} />
          <Route path="/p8" element={<P8 />} />
          <Route path="/hautbas" element={<HautBas />} />
          <Route path="/cyber" element={<PageCyber />} />
          <Route path="/final-flag" element={<PageFinalFlag />} />
        </Routes>
      </VisitedPagesProvider>
    </Router>
  );
}

export default App;
