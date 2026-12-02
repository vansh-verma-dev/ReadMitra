
import { useState, useEffect } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import {
  FaHouse,
  FaCamera,
  FaClockRotateLeft,
  FaUser,
  FaRightFromBracket,
  FaBars,
  FaXmark
} from "react-icons/fa6";

const Navbar = () => {
  const navigate = useNavigate();
  const [isLoggedIn, setIsLoggedIn] = useState(
    () => !!localStorage.getItem("token")
  );
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const checkAuth = () => {
      setIsLoggedIn(!!localStorage.getItem("token"));
    };

    window.addEventListener("storage", checkAuth);

    return () => window.removeEventListener("storage", checkAuth);
  }, []);

  const navLinks = [
    { name: "Home", path: "/home", icon: <FaHouse /> },
    { name: "Scan", path: "/scan", icon: <FaCamera /> },
    { name: "History", path: "/history", icon: <FaClockRotateLeft /> },
    { name: "Profile", path: "/profile", icon: <FaUser /> },
  ];

  const handleLogout = () => {
    localStorage.removeItem("token");
    setIsLoggedIn(false);
    setMenuOpen(false);
    navigate("/home");
  };

  const linkClass = ({ isActive }) =>
    `transition font-medium ${
      isActive
        ? "text-violet-600"
        : "text-slate-600 hover:text-violet-600"
    }`;

  return (
    <>
      {/* Desktop Navbar */}
      <header className="fixed top-0 left-0 w-full z-50 bg-white/90 backdrop-blur-xl border-b border-slate-200">
        <nav className="max-w-7xl mx-auto h-20 px-5 lg:px-8 flex items-center justify-between">

          {/* Logo */}
          <NavLink to="/home" className="text-2xl sm:text-3xl font-bold tracking-tight">
            Read<span className="text-violet-600">Mitra</span>
            <span className="text-violet-600">.</span>
          </NavLink>

          {/* Desktop Links */}
          <div className="hidden md:flex items-center gap-9">
            {navLinks.map((link) => (
              <NavLink
                key={link.name}
                to={link.path}
                className={linkClass}
              >
                {link.name}
              </NavLink>
            ))}
          </div>

          {/* Desktop Auth Buttons */}
          <div className="hidden md:flex items-center gap-3">
            {isLoggedIn ? (
              <button
                onClick={handleLogout}
                className="flex items-center gap-2 bg-slate-100 hover:bg-red-50 hover:text-red-600 text-slate-700 px-5 py-2.5 rounded-xl font-semibold transition"
              >
                <FaRightFromBracket />
                Logout
              </button>
            ) : (
              <>
                <button
                  onClick={() => navigate("/login")}
                  className="text-slate-700 hover:text-violet-600 font-semibold px-4 py-2"
                >
                  Login
                </button>

                <button
                  onClick={() => navigate("/register")}
                  className="bg-violet-600 hover:bg-violet-700 text-white px-5 py-2.5 rounded-xl font-semibold transition"
                >
                  Sign Up
                </button>
              </>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="md:hidden text-2xl text-slate-700 p-2"
          >
            {menuOpen ? <FaXmark /> : <FaBars />}
          </button>
        </nav>

        {/* Mobile Dropdown */}
        {menuOpen && (
          <div className="md:hidden bg-white border-t border-slate-100 px-6 py-5 space-y-5 shadow-lg">
            {navLinks.map((link) => (
              <NavLink
                key={link.name}
                to={link.path}
                onClick={() => setMenuOpen(false)}
                className="flex items-center gap-3 text-slate-700 font-medium"
              >
                {link.icon}
                {link.name}
              </NavLink>
            ))}

            {isLoggedIn ? (
              <button
                onClick={handleLogout}
                className="flex items-center gap-3 text-red-600 font-semibold"
              >
                <FaRightFromBracket />
                Logout
              </button>
            ) : (
              <div className="flex gap-3 pt-2">
                <button
                  onClick={() => {
                    navigate("/login");
                    setMenuOpen(false);
                  }}
                  className="flex-1 border border-violet-600 text-violet-600 py-3 rounded-xl font-semibold"
                >
                  Login
                </button>

                <button
                  onClick={() => {
                    navigate("/register");
                    setMenuOpen(false);
                  }}
                  className="flex-1 bg-violet-600 text-white py-3 rounded-xl font-semibold"
                >
                  Sign Up
                </button>
              </div>
            )}
          </div>
        )}
      </header>

      {/* Mobile Bottom Navigation */}
      <nav className="md:hidden fixed bottom-0 left-0 w-full z-50 bg-white border-t border-slate-200 shadow-[0_-5px_20px_rgba(0,0,0,0.05)]">
        <div className="grid grid-cols-4 h-[70px]">
          {navLinks.map((link) => (
            <NavLink
              key={link.name}
              to={link.path}
              className={({ isActive }) =>
                `flex flex-col items-center justify-center gap-1 transition ${
                  isActive
                    ? "text-violet-600"
                    : "text-slate-400 hover:text-violet-600"
                }`
              }
            >
              <span className="text-xl">{link.icon}</span>
              <span className="text-[11px] font-semibold">
                {link.name}
              </span>
            </NavLink>
          ))}
        </div>
      </nav>
    </>
  );
};

export default Navbar;
