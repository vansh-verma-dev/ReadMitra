
import axios from "axios";
import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  FaUser,
  FaEnvelope,
  FaCalendarAlt,
  FaFileAlt,
  FaCog,
  FaLock,
  FaChevronRight,
  FaSignOutAlt,
  FaRedo,
  FaGlobe,
  FaVolumeUp,
  FaEdit,
} from "react-icons/fa";

function ProfilePage() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchProfile = async () => {
    try {
      setLoading(true);
      setError("");

      const token = localStorage.getItem("token");

      if (!token) {
        throw new Error("Please login to view your profile");
      }

      const response = await axios.get(
        `${import.meta.env.VITE_API_URL}/api/auth/profile`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setUser(response.data.user);
    } catch (error) {
      setError(
        error.response?.data?.message ||
        error.message ||
        "Something went wrong"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  const handleLogout = () => {
    if (window.confirm("Are you sure you want to logout?")) {
      localStorage.removeItem("token");
      window.location.href = "/login";
    }
  };

  const menuItems = [
    {
      icon: FaGlobe,
      title: "Reading Language",
      subtitle: "Manage your preferred language",
      link: "/settings",
    },
    {
      icon: FaVolumeUp,
      title: "Voice Settings",
      subtitle: "Manage voice and speech speed",
      link: "/settings",
    },
    {
      icon: FaLock,
      title: "Change Password",
      subtitle: "Update your account password",
      link: "/change-password",
    },
    {
      icon: FaCog,
      title: "Account Settings",
      subtitle: "Manage your account",
      link: "/settings",
    },
  ];

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F1F7F7] px-5 py-12">
        <div className="max-w-4xl mx-auto animate-pulse">
          <div className="h-8 w-48 bg-gray-200 rounded mb-8" />
          <div className="bg-white rounded-3xl p-8">
            <div className="w-20 h-20 bg-gray-200 rounded-2xl mb-5" />
            <div className="h-5 w-40 bg-gray-200 rounded mb-3" />
            <div className="h-4 w-56 bg-gray-200 rounded" />
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-[#F1F7F7] flex items-center justify-center px-5">
        <div className="bg-white max-w-md w-full p-8 rounded-3xl text-center shadow-sm border border-[#E3ECEB]">
          <div className="w-16 h-16 bg-red-50 text-red-500 rounded-2xl flex items-center justify-center mx-auto mb-5">
            <FaUser size={28} />
          </div>

          <h2 className="text-xl font-bold text-[#123B4A]">
            Unable to Load Profile
          </h2>

          <p className="text-[#61777C] text-sm mt-3">
            {error}
          </p>

          <button
            onClick={fetchProfile}
            className="mt-6 bg-[#168C83] text-white px-6 py-3 rounded-xl flex items-center gap-2 mx-auto hover:bg-[#11776F] transition"
          >
            <FaRedo size={15} />
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F1F7F7] px-4 sm:px-6 py-8 sm:py-12">

      <div className="max-w-4xl mx-auto">

        <div className="mb-8">
          <p className="text-sm text-[#168C83] font-semibold">
            READMITRA ACCOUNT
          </p>

          <h1 className="text-3xl sm:text-4xl font-bold text-[#123B4A] mt-2">
            My Profile
          </h1>

          <p className="text-[#61777C] mt-2 text-sm">
            Manage your personal information and preferences.
          </p>
        </div>

        <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-[#E3ECEB]">

          <div className="flex flex-col sm:flex-row sm:items-center gap-5">

            <div className="w-20 h-20 rounded-2xl bg-[#DDF1EE] text-[#168C83] flex items-center justify-center">
              <FaUser size={34} />
            </div>

            <div className="flex-1">
              <h2 className="text-2xl font-bold text-[#123B4A]">
                {user?.name}
              </h2>

              <p className="text-sm text-[#61777C] mt-1">
                {user?.email}
              </p>

              <span className="inline-flex mt-3 px-3 py-1 rounded-full bg-[#E6F5F1] text-[#168C83] text-xs font-semibold">
                Active Account
              </span>
            </div>

            <Link
              to="/edit-profile"
              className="px-5 py-3 rounded-xl bg-[#168C83] text-white text-sm font-semibold hover:bg-[#11776F] transition flex items-center justify-center gap-2"
            >
              <FaEdit size={14} />
              Edit Profile
            </Link>

          </div>

          <div className="border-t border-[#E3ECEB] mt-7 pt-7 grid grid-cols-1 sm:grid-cols-2 gap-6">

            <div className="flex items-center gap-4">
              <div className="w-11 h-11 rounded-xl bg-[#F1F7F7] flex items-center justify-center text-[#168C83]">
                <FaUser size={18} />
              </div>
              <div>
                <p className="text-xs text-[#8A9B9E]">Full Name</p>
                <p className="font-semibold text-[#123B4A] mt-1">
                  {user?.name}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <div className="w-11 h-11 rounded-xl bg-[#F1F7F7] flex items-center justify-center text-[#168C83]">
                <FaEnvelope size={18} />
              </div>
              <div>
                <p className="text-xs text-[#8A9B9E]">Email Address</p>
                <p className="font-semibold text-[#123B4A] mt-1 break-all">
                  {user?.email}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <div className="w-11 h-11 rounded-xl bg-[#F1F7F7] flex items-center justify-center text-[#168C83]">
                <FaCalendarAlt size={18} />
              </div>
              <div>
                <p className="text-xs text-[#8A9B9E]">Member Since</p>
                <p className="font-semibold text-[#123B4A] mt-1">
                  {user?.createdAt
                    ? new Date(user.createdAt).toLocaleDateString("en-IN", {
                        day: "numeric",
                        month: "long",
                        year: "numeric",
                      })
                    : "Not available"}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <div className="w-11 h-11 rounded-xl bg-[#F1F7F7] flex items-center justify-center text-[#168C83]">
                <FaFileAlt size={18} />
              </div>
              <div>
                <p className="text-xs text-[#8A9B9E]">Account</p>
                <p className="font-semibold text-[#123B4A] mt-1">
                  ReadMitra User
                </p>
              </div>
            </div>

          </div>
        </div>

        <div className="mt-9">
          <h2 className="text-xl font-bold text-[#123B4A] mb-4">
            Preferences & Settings
          </h2>

          <div className="bg-white rounded-3xl border border-[#E3ECEB] overflow-hidden shadow-sm">

            {menuItems.map((item, index) => {
              const Icon = item.icon;

              return (
                <Link
                  to={item.link}
                  key={index}
                  className="flex items-center gap-4 p-5 hover:bg-[#F8FBFB] transition border-b last:border-b-0 border-[#E3ECEB]"
                >
                  <div className="w-11 h-11 rounded-xl bg-[#F1F7F7] flex items-center justify-center text-[#168C83]">
                    <Icon size={19} />
                  </div>

                  <div className="flex-1">
                    <h3 className="font-semibold text-[#123B4A]">
                      {item.title}
                    </h3>
                    <p className="text-xs text-[#8A9B9E] mt-1">
                      {item.subtitle}
                    </p>
                  </div>

                  <FaChevronRight size={15} className="text-[#8A9B9E]" />
                </Link>
              );
            })}

          </div>
        </div>

        <button
          onClick={handleLogout}
          className="mt-8 w-full bg-white border border-red-100 rounded-2xl p-5 flex items-center gap-4 text-red-500 hover:bg-red-50 transition"
        >
          <FaSignOutAlt size={19} />
          <span className="font-semibold">Logout</span>
        </button>

        <p className="text-center text-xs text-[#8A9B9E] mt-8">
          ReadMitra · A simpler way to read and understand
        </p>

      </div>
    </div>
  );
}

export default ProfilePage;
