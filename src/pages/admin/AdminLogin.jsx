import { useState } from "react";
import { useNavigate } from "react-router-dom";
import InstagramEndpoints from "../../services/api-endpoints";

function Spinner() {
  return (
    <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none">
      <circle cx="12" cy="12" r="10" stroke="rgba(255,255,255,0.3)" strokeWidth="3" />
      <path d="M22 12a10 10 0 00-10-10" stroke="white" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

export default function AdminLogin() {
  const navigate = useNavigate();
  const [password, setPassword] = useState("");
  const [error, setError]       = useState("");
  const [loading, setLoading]   = useState(false);
  const [show, setShow]         = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!password.trim()) { setError("Password is required."); return; }

    setLoading(true);
    setError("");

    try {
      const res  = await fetch(`${InstagramEndpoints.backendBaseUrl}/api/auth/login`, {
        method:  "POST",
        headers: { "Content-Type": "application/json" },
        body:    JSON.stringify({ password: password.trim() }),
      });
      const data = await res.json();

      if (data.status === "SUCCESS" && data.data?.token) {
        // Store JWT in sessionStorage — clears when tab closes
        sessionStorage.setItem("adminAccess", "true");
        sessionStorage.setItem("adminToken", data.data.token);
        navigate("/dashboard", { replace: true });
      } else {
        setError(data.message || "Incorrect password.");
      }
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#060d1c] font-mono px-4"
      style={{
        backgroundImage:
          "linear-gradient(rgba(30,60,120,0.15) 1px, transparent 1px), linear-gradient(90deg, rgba(30,60,120,0.15) 1px, transparent 1px)",
        backgroundSize: "32px 32px",
      }}
    >
      <div className="w-full max-w-sm">
        {/* Header */}
        <div className="flex flex-col items-center mb-8">
          <div className="w-12 h-12 rounded-full border-2 border-[#3d7aba] bg-[#0b1527] flex items-center justify-center mb-4">
            <svg viewBox="0 0 24 24" fill="none" stroke="#3d7aba" strokeWidth={1.8} className="w-6 h-6">
              <rect x="3" y="11" width="18" height="11" rx="2" />
              <path d="M7 11V7a5 5 0 0 1 10 0v4" />
            </svg>
          </div>
          <h1 className="text-[18px] font-bold tracking-widest text-[#a0bce0] uppercase">
            Server Monitor
          </h1>
          <p className="text-[11px] text-[#3a5a8a] mt-1 tracking-widest uppercase">
            Admin Access Required
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="flex flex-col gap-3">
          <div className="relative">
            <input
              type={show ? "text" : "password"}
              placeholder="Enter control panel password"
              value={password}
              onChange={(e) => { setPassword(e.target.value); setError(""); }}
              autoFocus
              disabled={loading}
              className={`w-full h-[46px] px-4 pr-12 text-sm bg-[#0b1527] border rounded-lg outline-none text-[#a0bce0] placeholder:text-[#3a5a8a] transition-colors disabled:opacity-60
                ${error ? "border-red-500/60 focus:border-red-500/80" : "border-[#1e3260] focus:border-[#3d7aba]"}`}
            />
            {password && (
              <button
                type="button"
                onClick={() => setShow(!show)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#3a5a8a] hover:text-[#6ab0ff] cursor-pointer"
              >
                {show ? (
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="w-4 h-4">
                    <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
                    <line x1="1" y1="1" x2="23" y2="23" />
                  </svg>
                ) : (
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="w-4 h-4">
                    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                    <circle cx="12" cy="12" r="3" />
                  </svg>
                )}
              </button>
            )}
          </div>

          {error && (
            <p className="text-xs text-red-400 flex items-center gap-1.5 ml-1">
              <svg viewBox="0 0 20 20" fill="currentColor" className="w-3.5 h-3.5 shrink-0">
                <path fillRule="evenodd" d="M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0zm-8-5a.75.75 0 0 1 .75.75v4.5a.75.75 0 0 1-1.5 0v-4.5A.75.75 0 0 1 10 5zm0 8.25a1 1 0 1 0 0-2 1 1 0 0 0 0 2z" clipRule="evenodd" />
              </svg>
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading || !password.trim()}
            className="h-[46px] rounded-lg bg-[#3d7aba] hover:bg-[#2d6aa0] disabled:opacity-60 disabled:cursor-not-allowed text-white text-[13px] font-semibold tracking-widest uppercase transition-colors inline-flex items-center justify-center gap-2 cursor-pointer mt-1"
          >
            {loading ? <><Spinner /><span>Verifying...</span></> : "Access Dashboard"}
          </button>
        </form>

        <p className="text-center text-[10px] text-[#1e3260] mt-6 tracking-widest uppercase">
          Session expires when tab is closed
        </p>
      </div>
    </div>
  );
}
