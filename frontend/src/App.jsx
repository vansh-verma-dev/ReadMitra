
import { Routes, Route, useLocation } from "react-router-dom";

import Navbar from "./components/Navbar";
import SplashScreen from "./components/SplaceScreen";
import ProtectedRoute from "./components/ProtectedRoute";

import Home from "./pages/HomePage";
import SignUpPage from "./pages/SignUpPage";
import LoginPage from "./pages/LoginPage";
import ProfilePage from "./pages/Profile";
import ScanPage from "./pages/ScanPage";
import HistoryPage from "./pages/History";

function App() {
  const location = useLocation();

  const isSplashScreen = location.pathname === "/";

  return (
    <>
      {!isSplashScreen && <Navbar />}

      <main className={isSplashScreen ? "" : "pt-20 pb-20 md:pb-0"}>
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<SplashScreen />} />
          <Route path="/signup" element={<SignUpPage />} />
          <Route path="/login" element={<LoginPage />} />

          {/* Protected Routes */}
          <Route element={<ProtectedRoute />}>
            <Route path="/home" element={<Home />} />
            <Route path="/profile" element={<ProfilePage />} />
            <Route path="/scan" element={<ScanPage />} />
            <Route path="/history" element={<HistoryPage />} />
          </Route>

          <Route path="*" element={<h1>404 Not Found</h1>} />
        </Routes>
      </main>
    </>
  );
}

export default App;
