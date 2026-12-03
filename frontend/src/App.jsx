
import { Routes, Route, useLocation } from "react-router-dom";

import Navbar from "./components/Navbar";
import SplashScreen from "./components/SplaceScreen";
import Home from "./pages/HomePage";
import SignUpPage from "./pages/SignUpPage";
import LoginPage from "./pages/LoginPage";
import ProfilePage from "./pages/Profile";
import ScanPage from "./pages/ScanPage";

function App() {
  const location = useLocation();

  return (
    <>
      {location.pathname !== "/" && <Navbar />}

      <main className="pt-20 pb-20 md:pb-0">
        <Routes>
          <Route path="/" element={<SplashScreen />} />
          <Route path="/home" element={<Home />} />
          <Route path="/signup" element={<SignUpPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/scan" element={<ScanPage />} />
          <Route path="*" element={<h1>404 Not Found</h1>} />

       
        </Routes>
      </main>
    </>
  );
}

export default App;
