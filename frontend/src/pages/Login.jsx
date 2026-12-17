
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";

function Login() {
  const navigate = useNavigate();

  const [isRegister, setIsRegister] = useState(false);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  // Convert backend validation errors into readable text
  const getErrorMessage = (detail, fallback) => {
    if (Array.isArray(detail)) {
      return detail
        .map((item) =>
          typeof item === "string"
            ? item
            : item?.msg || "Invalid input"
        )
        .join(", ");
    }

    if (typeof detail === "string") {
      return detail;
    }

    if (detail && typeof detail === "object") {
      return detail.msg || fallback;
    }

    return fallback;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");
    setLoading(true);

    try {
      if (isRegister) {
        await api.post("/api/auth/register", {
          name,
          email,
          password,
        });

        setSuccess("Account created successfully! Please login.");

        setName("");
        setPassword("");
        setIsRegister(false);
      } else {
        const response = await api.post("/api/auth/login", {
          email,
          password,
        });

        localStorage.setItem(
          "access_token",
          response.data.access_token
        );

        localStorage.setItem(
          "user",
          JSON.stringify(response.data.user)
        );

        navigate("/");
      }
    } catch (err) {
      const fallback = isRegister
        ? "Registration failed. Please try again."
        : "Login failed. Please try again.";

      setError(
        getErrorMessage(err.response?.data?.detail, fallback)
      );
    } finally {
      setLoading(false);
    }
  };

  const switchMode = () => {
    setIsRegister(!isRegister);
    setError("");
    setSuccess("");
    setName("");
    setEmail("");
    setPassword("");
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-slate-950 px-6 py-8">

      <div className="w-full max-w-xl bg-slate-900 p-9 rounded-2xl border border-slate-800 shadow-2xl shadow-black/40">

        <h1 className="text-4xl font-black text-cyan-400 text-center mb-2.5 tracking-tight">
          {isRegister ? "Create Account" : "Welcome Back"}
        </h1>

        <p className="text-xl font-bold text-slate-200 text-center mb-8">
          {isRegister
            ? "Register to AI Speech Intelligence System"
            : "Login to AI Speech Intelligence System"}
        </p>

        <form onSubmit={handleSubmit} className="space-y-6">

          {isRegister && (
            <div>
              <label className="block text-xl font-extrabold text-slate-100 mb-2.5">
                Full Name
              </label>

              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter your name"
                required
                className="w-full p-4 rounded-xl bg-slate-800 border border-slate-700 text-xl font-bold text-white placeholder-slate-400 outline-none focus:border-cyan-400"
              />
            </div>
          )}

          <div>
            <label className="block text-xl font-extrabold text-slate-100 mb-2.5">
              Email
            </label>

            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email"
              required
              className="w-full p-4 rounded-xl bg-slate-800 border border-slate-700 text-xl font-bold text-white placeholder-slate-400 outline-none focus:border-cyan-400"
            />
          </div>

          <div>
            <label className="block text-xl font-extrabold text-slate-100 mb-2.5">
              Password
            </label>

            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              required
              className="w-full p-4 rounded-xl bg-slate-800 border border-slate-700 text-xl font-bold text-white placeholder-slate-400 outline-none focus:border-cyan-400"
            />
          </div>

          {error && (
            <p className="text-red-400 text-lg font-bold">
              {error}
            </p>
          )}

          {success && (
            <p className="text-green-400 text-lg font-bold">
              {success}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-black text-2xl py-4 px-6 rounded-xl disabled:opacity-50 transition"
          >
            {loading
              ? isRegister
                ? "Creating Account..."
                : "Logging in..."
              : isRegister
                ? "Register"
                : "Login"}
          </button>

        </form>

        <div className="text-center mt-7">

          <p className="text-slate-300 text-lg font-semibold">
            {isRegister
              ? "Already have an account?"
              : "Don't have an account?"}
          </p>

          <button
            type="button"
            onClick={switchMode}
            className="text-cyan-400 hover:text-cyan-300 font-black text-lg mt-2 transition"
          >
            {isRegister ? "Login" : "Create an Account"}
          </button>

        </div>

      </div>
    </div>
  );
}

export default Login;
