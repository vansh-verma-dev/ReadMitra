
import { useState } from "react";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";

function SignUpPage() {
  const navigate = useNavigate();

  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!username.trim() || !email.trim() || !password.trim()) {
      setError("Please fill all fields");
      return;
    }

    try {
      setLoading(true);
      setError("");

      const response = await axios.post(
        `${import.meta.env.VITE_API_URL}/api/auth/register`,
        {
          name: username.trim(),
          email: email.trim(),
          password
        }
      );

      const token = response.data.token;

      if (!token) {
        throw new Error("Authentication token not received");
      }

      localStorage.setItem("token", token);
      navigate("/home", { replace: true });

    } catch (error) {
      setError(
        error.response?.data?.message ||
        error.message ||
        "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="min-h-screen w-full grid md:grid-cols-2 bg-white"
      style={{ fontFamily: "'Inter', sans-serif" }}
    >
      <div className="hidden md:flex min-h-screen flex-col justify-between bg-[#F1F7F7] px-12 lg:px-20 py-12 relative overflow-hidden">

        <Link to="/" className="text-3xl font-extrabold tracking-tight text-[#123B4A]">
          Read<span className="text-[#168C83]">Mitra</span>
        </Link>

        <div className="relative z-10 max-w-lg">
           

          <h1 className="text-5xl lg:text-6xl font-bold text-[#123B4A] leading-[1.15] tracking-tight">
            Every document.
            <span className="block text-[#168C83] mt-2">
              Every voice.
            </span>
            <span className="block">One platform.</span>
          </h1>

          <p className="text-lg text-[#61777C] mt-7 leading-8 max-w-md">
            Make reading easier and information accessible. Read, listen and understand your documents with ReadMitra.
          </p>

          <div className="flex items-center gap-3 mt-10">
            <div className="w-2 h-2 rounded-full bg-[#168C83]" />
            <p className="text-sm font-medium text-[#527078]">
              Making information accessible for everyone
            </p>
          </div>
        </div>
        <p className="text-sm text-[#82989C]">
          © 2026 ReadMitra. All rights reserved.
        </p>
      </div>

      <div className="min-h-screen w-full flex items-center justify-center px-5 sm:px-10 lg:px-16 py-10 bg-white">

        <div className="w-full max-w-md">

          <Link to="/" className="md:hidden text-3xl font-extrabold tracking-tight text-[#123B4A]">
            Read<span className="text-[#168C83]">Mitra</span>
          </Link>

          <div className="mt-8 md:mt-0 mb-9">
            <p className="text-sm font-bold tracking-[0.18em] text-[#168C83]">
              GET STARTED
            </p>

            <h2 className="text-3xl sm:text-4xl font-bold text-[#123B4A] mt-3 tracking-tight">
              Create your account
            </h2>

            <p className="text-[#829398] mt-3 text-sm sm:text-base">
              Join ReadMitra and make reading easier.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">

            <div>
              <label className="block text-sm font-semibold text-[#29464D] mb-2">
                Full Name
              </label>

              <input
                type="text"
                placeholder="Enter your full name"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                disabled={loading}
                autoComplete="name"
                className="w-full px-4 py-4 rounded-xl border border-[#DCE6E6] bg-[#FAFCFC] text-[#123B4A] placeholder:text-[#A3B2B4] outline-none focus:border-[#168C83] focus:ring-4 focus:ring-[#168C83]/10 transition-all disabled:opacity-60"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-[#29464D] mb-2">
                Email Address
              </label>

              <input
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={loading}
                autoComplete="email"
                className="w-full px-4 py-4 rounded-xl border border-[#DCE6E6] bg-[#FAFCFC] text-[#123B4A] placeholder:text-[#A3B2B4] outline-none focus:border-[#168C83] focus:ring-4 focus:ring-[#168C83]/10 transition-all disabled:opacity-60"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-[#29464D] mb-2">
                Password
              </label>

              <input
                type="password"
                placeholder="Create a password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={loading}
                autoComplete="new-password"
                className="w-full px-4 py-4 rounded-xl border border-[#DCE6E6] bg-[#FAFCFC] text-[#123B4A] placeholder:text-[#A3B2B4] outline-none focus:border-[#168C83] focus:ring-4 focus:ring-[#168C83]/10 transition-all disabled:opacity-60"
              />
            </div>

            {error && (
              <div className="bg-red-50 border border-red-100 text-red-600 px-4 py-3 rounded-xl text-sm">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-3 bg-[#168C83] hover:bg-[#11766F] text-white font-semibold py-4 rounded-xl transition-all duration-200 shadow-lg shadow-[#168C83]/15 disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {loading && (
                <span className="w-5 h-5 border-2 border-white/40 border-t-white rounded-full animate-spin" />
              )}

              {loading ? "Creating Account..." : "Create Account"}
            </button>

          </form>

          <div className="flex items-center gap-4 my-7">
            <div className="h-px bg-[#E8EEEE] flex-1" />
            <span className="text-xs text-[#A3B2B4]">READMITRA</span>
            <div className="h-px bg-[#E8EEEE] flex-1" />
          </div>

          <p className="text-center text-sm text-[#829398]">
            Already have an account?{" "}
            <Link
              to="/login"
              className="font-bold text-[#168C83] hover:text-[#11766F]"
            >
              Login
            </Link>
          </p>

          <p className="text-center text-xs text-[#A3B2B4] mt-10">
            Making information accessible for everyone.
          </p>

        </div>
      </div>
    </div>
  );
}

export default SignUpPage;
