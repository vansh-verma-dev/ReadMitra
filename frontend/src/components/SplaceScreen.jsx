
import { useEffect } from "react";
import { useNavigate } from "react-router-dom";

const SplashScreen = () => {
  const navigate = useNavigate();

  useEffect(() => {
    const timer = setTimeout(() => {
      navigate("/home", { replace: true });
    }, 2500);

    return () => clearTimeout(timer);
  }, [navigate]);

  return (
    <div className="min-h-screen bg-[#F1F7F7] text-[#123B4A] flex items-center justify-center px-6">

      <div className="w-full max-w-sm text-center animate-[fadeIn_0.8s_ease-out]">

        <div className="flex justify-center mb-7">
          <div className="w-20 h-20 rounded-2xl bg-[#168C83] flex items-center justify-center shadow-lg shadow-[#168C83]/20">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="white"
              strokeWidth="1.7"
              className="w-10 h-10"
            >
              <path
                d="M5 4.5A2.5 2.5 0 0 1 7.5 2H19v17H7.5A2.5 2.5 0 0 0 5 21.5v-17Z"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M5 17.5A2.5 2.5 0 0 1 7.5 15H19"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M9 7h6M9 10h6"
                strokeLinecap="round"
              />
            </svg>
          </div>
        </div>

        <h1 className="text-4xl sm:text-5xl font-bold tracking-tight">
          Read<span className="text-[#168C83]">Mitra</span>
          <span className="text-[#168C83]">.</span>
        </h1>

        <p className="mt-5 text-[#61777C] text-sm sm:text-base leading-7">
          Every document has a story.
          <br />
          Let us read it for you.
        </p>

        <div className="mt-14 flex flex-col items-center">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-[#168C83] animate-bounce" />
            <span className="w-2 h-2 rounded-full bg-[#168C83] animate-bounce [animation-delay:150ms]" />
            <span className="w-2 h-2 rounded-full bg-[#168C83] animate-bounce [animation-delay:300ms]" />
          </div>

          <p className="mt-4 text-xs text-[#61777C] tracking-[0.18em] uppercase">
            Preparing your experience
          </p>
        </div>

        <p className="mt-20 text-xs text-[#8A9B9E]">
          A simpler way to read and understand
        </p>

      </div>
    </div>
  );
};

export default SplashScreen;
