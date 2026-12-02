
import { useState, useEffect } from "react";
import { NavLink, useNavigate, useLocation } from "react-router-dom";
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
  const location = useLocation();

  const [isLoggedIn, setIsLoggedIn] = useState(
    () => !!localStorage.getItem("token")
  );

  const [menuOpen, setMenuOpen] = useState(false);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

  useEffect(() => {
    const checkAuth = () => {
      setIsLoggedIn(!!localStorage.getItem("token"));
    };

    checkAuth();

    window.addEventListener("storage", checkAuth);

    return () => window.removeEventListener("storage", checkAuth);
  }, [location.pathname]);

  const navLinks = [
    { name: "Home", path: "/home", icon: <FaHouse /> },
    { name: "Scan", path: "/scan", icon: <FaCamera /> },
    { name: "History", path: "/history", icon: <FaClockRotateLeft /> },
    { name: "Profile", path: "/profile", icon: <FaUser /> },
  ];

  const handleLogout = () => {
    localStorage.removeItem("token");
    setIsLoggedIn(false);
    setShowLogoutConfirm(false);
    setMenuOpen(false);
    navigate("/home", { replace: true });
  };

  const linkClass = ({ isActive }) =>
    `transition font-medium ${
      isActive
        ? "text-[#168C83]"
        : "text-slate-600 hover:text-[#168C83]"
    }`;

  const handleNavigation = (path) => {
    setMenuOpen(false);
    navigate(path);
  };

  return (
    <>
      <header className="fixed top-0 left-0 w-full z-50 bg-white/95 backdrop-blur-xl border-b border-[#E3ECEB]">
        <nav className="max-w-7xl mx-auto h-20 px-5 lg:px-8 flex items-center justify-between">

          <NavLink
            to="/home"
            className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#123B4A]"
          >
            Read<span className="text-[#168C83]">Mitra</span>
          </NavLink>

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

          <div className="hidden md:flex items-center gap-3">
            {isLoggedIn ? (
              <button
                onClick={() => setShowLogoutConfirm(true)}
                className="flex items-center gap-2 bg-[#F1F7F7] hover:bg-red-50 hover:text-red-600 text-[#29464D] px-5 py-2.5 rounded-xl font-semibold transition"
              >
                <FaRightFromBracket />
                Logout
              </button>
            ) : (
              <>
                <button
                  onClick={() => navigate("/login")}
                  className="text-[#29464D] hover:text-[#168C83] font-semibold px-4 py-2 transition"
                >
                  Login
                </button>

                <button
                  onClick={() => navigate("/signup")}
                  className="bg-[#168C83] hover:bg-[#11766F] text-white px-5 py-2.5 rounded-xl font-semibold transition"
                >
                  Sign Up
                </button>
              </>
            )}
          </div>

          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="md:hidden text-2xl text-[#29464D] p-2"
          >
            {menuOpen ? <FaXmark /> : <FaBars />}
          </button>
        </nav>

        {menuOpen && (
          <div className="md:hidden bg-white border-t border-[#E3ECEB] px-6 py-5 space-y-5 shadow-lg">

            {navLinks.map((link) => (
              <NavLink
                key={link.name}
                to={link.path}
                onClick={() => setMenuOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 font-medium transition ${
                    isActive ? "text-[#168C83]" : "text-[#29464D]"
                  }`
                }
              >
                {link.icon}
                {link.name}
              </NavLink>
            ))}

            {isLoggedIn ? (
              <button
                onClick={() => setShowLogoutConfirm(true)}
                className="flex items-center gap-3 text-red-600 font-semibold"
              >
                <FaRightFromBracket />
                Logout
              </button>
            ) : (
              <div className="flex gap-3 pt-2">
                <button
                  onClick={() => handleNavigation("/login")}
                  className="flex-1 border border-[#168C83] text-[#168C83] py-3 rounded-xl font-semibold"
                >
                  Login
                </button>

                <button
                  onClick={() => handleNavigation("/signup")}
                  className="flex-1 bg-[#168C83] text-white py-3 rounded-xl font-semibold"
                >
                  Sign Up
                </button>
              </div>
            )}
          </div>
        )}
      </header>

      <nav className="md:hidden fixed bottom-0 left-0 w-full z-50 bg-white border-t border-[#E3ECEB] shadow-[0_-5px_20px_rgba(0,0,0,0.05)]">
        <div className="grid grid-cols-4 h-[70px]">
          {navLinks.map((link) => (
            <NavLink
              key={link.name}
              to={link.path}
              className={({ isActive }) =>
                `flex flex-col items-center justify-center gap-1 transition ${
                  isActive
                    ? "text-[#168C83]"
                    : "text-slate-400 hover:text-[#168C83]"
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

      {showLogoutConfirm && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 backdrop-blur-sm px-5">

          <div className="bg-white w-full max-w-sm rounded-2xl p-6 shadow-2xl">

            <div className="w-12 h-12 rounded-full bg-red-50 text-red-500 flex items-center justify-center text-xl mb-4">
              <FaRightFromBracket />
            </div>

            <h2 className="text-xl font-bold text-[#123B4A]">
              Confirm Logout
            </h2>

            <p className="text-sm text-slate-500 mt-2">
              Are you sure you want to logout from ReadMitra?
            </p>

            <div className="flex gap-3 mt-7">
              <button
                onClick={() => setShowLogoutConfirm(false)}
                className="flex-1 py-3 rounded-xl border border-[#DCE6E6] text-[#29464D] font-semibold hover:bg-slate-50 transition"
              >
                No
              </button>

              <button
                onClick={handleLogout}
                className="flex-1 py-3 rounded-xl bg-red-500 hover:bg-red-600 text-white font-semibold transition"
              >
                Yes, Logout
              </button>
            </div>

          </div>
        </div>
      )}
    </>
  );
};

export default Navbar;
