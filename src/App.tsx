import "./App.css";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { VisitedPagesProvider } from "./context/VisitedPagesContext";
import PremierePage from "./Pages/PremierePage";
import P1 from "./Pages/P1";
import P2 from "./Pages/P2";
import P3 from "./Pages/P3";
import P4 from "./Pages/P4";
import P5 from "./Pages/P5";
import P6 from "./Pages/P6";
import P7 from "./Pages/P7";
import P8 from "./Pages/P8";

function App() {
  return (
    <Router>
      <VisitedPagesProvider>
        <Routes>
          <Route path="/" element={<PremierePage />} />
          <Route path="/p1" element={<P1 />} />
          <Route path="/p2" element={<P2 />} />
          <Route path="/p3" element={<P3 />} />
          <Route path="/p4" element={<P4 />} />
          <Route path="/p5" element={<P5 />} />
          <Route path="/p6" element={<P6 />} />
          <Route path="/p7" element={<P7 />} />
          <Route path="/p8" element={<P8 />} />
        </Routes>
      </VisitedPagesProvider>
    </Router>
  );
}

export default App;