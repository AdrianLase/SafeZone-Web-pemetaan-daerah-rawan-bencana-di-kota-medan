import { Routes, Route } from "react-router-dom"; // HAPUS 'BrowserRouter as Router'
import LandingPage from "./Landing-page";
import MapView from "./components/map-view";

function App() {
  return (
    // HAPUS <Router> pembungkus di sini, biarkan Routes saja
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/data-spasial" element={<MapView />} />
    </Routes>
  );
}

export default App;