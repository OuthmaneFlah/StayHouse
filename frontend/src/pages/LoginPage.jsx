import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { Building2 } from "lucide-react";
import { useAuth } from "../context/AuthContext";

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const from = location.state?.from || "/";

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await login({ email, password });
      navigate(from, { replace: true });
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to sign in. Please check your credentials.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="mx-auto flex min-h-[calc(100vh-4rem)] max-w-md items-center px-4 py-12">
      <div className="w-full rounded-2xl border border-[#7C4A2D]/20 bg-white/92 p-7 shadow-sm backdrop-blur-md">
        <div className="flex items-center gap-2 text-stone-900">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#1B4332] text-[#F6F4EF]">
            <Building2 className="h-4 w-4" />
          </span>
          <span className="text-sm font-semibold">StayHaus Account</span>
        </div>

        <h1 className="mt-4 text-2xl font-semibold tracking-tight text-stone-900">
          Welcome back
        </h1>
        <p className="mt-1 text-sm text-stone-500">
          Sign in to manage bookings and saved stays across Germany.
        </p>

        {error && (
          <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="block text-xs font-medium text-stone-700">
              Email address
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@example.com"
              className="mt-1.5 w-full rounded-xl border border-[#7C4A2D]/20 bg-[#F6F4EF]/85 px-3.5 py-2.5 text-sm text-stone-900 transition-colors duration-200 hover:border-[#1B4332]/35 focus:border-[#1B4332] focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-stone-700">
              Password
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="mt-1.5 w-full rounded-xl border border-[#7C4A2D]/20 bg-[#F6F4EF]/85 px-3.5 py-2.5 text-sm text-stone-900 transition-colors duration-200 hover:border-[#1B4332]/35 focus:border-[#1B4332] focus:bg-white focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full cursor-pointer rounded-xl bg-[#1B4332] py-2.5 text-sm font-medium text-[#F6F4EF] opacity-95 transition-all duration-200 hover:bg-[#143628] hover:opacity-100 disabled:opacity-50"
          >
            {submitting ? "Signing in..." : "Sign in"}
          </button>
        </form>

        <p className="mt-6 text-center text-xs text-stone-500">
          Don&apos;t have an account?{" "}
          <Link
            to="/register"
            className="font-semibold text-[#6B3F25] transition-colors hover:text-[#143628] hover:underline"
          >
            Create account
          </Link>
        </p>
      </div>
    </main>
  );
}
