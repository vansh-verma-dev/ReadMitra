
import { Routes, Route, useLocation } from "react-router-dom";

import Navbar from "./components/Navbar";
import SplashScreen from "./components/SplaceScreen";
import Home from "./pages/HomePage";

function App() {
  const location = useLocation();

  return (
    <>
      {location.pathname !== "/" && <Navbar />}

      <main className="pt-20 pb-20 md:pb-0">
        <Routes>
          <Route path="/" element={<SplashScreen />} />
          <Route path="/home" element={<Home />} />

       
        </Routes>
      </main>
    </>
  );
}

export default App;
