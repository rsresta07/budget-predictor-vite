import { useState } from "react";
import axios from "axios";
import { motion } from "framer-motion";
import { Wallet } from "lucide-react";

export function Login({ onLoginSuccess }: { onLoginSuccess: () => void }) {
  const [email, setEmail] = useState("rsresta07@gmail.com"); // Pre-filled from your Go DB Seeder
  const [password, setPassword] = useState("Password123");
  const [error, setError] = useState("");

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await axios.post("http://localhost:8080/login", {
        email,
        password,
      });
      localStorage.setItem("token", res.data.token);
      onLoginSuccess();
    } catch (err) {
      setError("Invalid credentials");
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative w-full max-w-md overflow-hidden rounded-3xl border border-white/10 bg-slate-900/80 p-8 shadow-2xl backdrop-blur-xl"
      >
        <div className="absolute -top-24 -left-24 h-48 w-48 rounded-full bg-indigo-500/20 blur-[80px]" />

        <div className="mb-8 flex flex-col items-center">
          <div className="mb-4 rounded-full bg-indigo-500/20 p-4 text-indigo-400">
            <Wallet size={32} />
          </div>
          <h1 className="text-2xl font-bold text-white">Welcome Back</h1>
          <p className="text-slate-400">Sign in to your AI Budget Predictor</p>
        </div>

        <form onSubmit={handleLogin} className="flex flex-col gap-4">
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full rounded-xl border border-white/10 bg-white/5 p-3 text-white outline-none focus:border-indigo-500/50 focus:bg-white/10"
          />
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full rounded-xl border border-white/10 bg-white/5 p-3 text-white outline-none focus:border-indigo-500/50 focus:bg-white/10"
          />
          {error && <p className="text-sm text-red-400">{error}</p>}
          <button
            type="submit"
            className="mt-2 rounded-xl bg-indigo-500 p-3 font-semibold text-white transition hover:bg-indigo-600"
          >
            Sign In
          </button>
        </form>
      </motion.div>
    </div>
  );
}
