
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
    <div className="min-h-screen overflow-hidden bg-[#080D25] text-white flex items-center justify-center relative px-6">
 
      <div className="absolute w-72 h-72 bg-violet-600/30 blur-[100px] rounded-full -top-20 -left-20" />
      <div className="absolute w-72 h-72 bg-blue-500/20 blur-[100px] rounded-full -bottom-20 -right-20" />

      <div className="relative z-10 w-full max-w-sm text-center">

     
        <h1 className="text-5xl sm:text-6xl font-bold tracking-tight">
          Read<span className="text-violet-400">Mitra</span>
          <span className="text-violet-400">.</span>
        </h1>

        <p className="mt-5 text-slate-300 text-sm sm:text-base leading-7">
          Every document has a story.
          <br />
          Let us read it for you.
        </p>

        {/* Loading */}
        <div className="mt-16">
          <div className="flex justify-center gap-2">
            <span className="w-2 h-2 bg-violet-400 rounded-full animate-bounce" />
            <span className="w-2 h-2 bg-violet-400 rounded-full animate-bounce [animation-delay:150ms]" />
            <span className="w-2 h-2 bg-violet-400 rounded-full animate-bounce [animation-delay:300ms]" />
          </div>

          <p className="mt-4 text-xs text-slate-400 tracking-widest uppercase">
            Preparing your experience
          </p>
        </div>

        {/* Footer */}
        <p className="mt-20 text-xs text-slate-500">
          A simpler way to read and understand
        </p>

      </div>
    </div>
  );
};

export default SplashScreen;
