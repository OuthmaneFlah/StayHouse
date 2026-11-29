import { Link, NavLink, useNavigate } from "react-router-dom";
import {
  Heart,
  CalendarCheck,
  LogOut,
  User,
  Building2,
  ShieldCheck,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const { user, isAuthenticated, isAdmin, favoriteIds, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate("/");
  };

  const navLinkClass = ({ isActive }) =>
    `text-sm font-medium transition-colors duration-200 ${
      isActive
        ? "text-[#143628] underline underline-offset-8 decoration-[#7C4A2D] decoration-2"
        : "text-stone-700/90 hover:text-[#143628]"
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-[#7C4A2D]/15 bg-[#F6F4EF]/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link
  to="/"
  className="group flex items-center gap-2.5 text-stone-900 transition-opacity duration-200 hover:opacity-85"
>
  <span className="flex h-9 w-9 items-center justify-center overflow-hidden rounded-xl bg-[#1B4332] shadow-xs transition-all duration-200 group-hover:bg-[#143628] group-hover:scale-[1.03]">
    <img
      src="https://www.freestock.com/450/freestock_565677370.jpg"
      alt="StayHaus Logo"
      className="h-full w-full object-contain"
    />
  </span>

  <span className="text-lg font-semibold tracking-tight text-stone-900">
    StayHaus
  </span>

  <span className="hidden rounded-full border border-[#7C4A2D]/25 bg-[#7C4A2D]/10 px-2 py-0.5 text-[11px] font-medium text-[#6B3F25] sm:inline-block">
    DE
  </span>
</Link>

        <nav className="flex items-center gap-6">
          <NavLink to="/" className={navLinkClass} end>
            Stays
          </NavLink>

          {isAuthenticated && (
            <>
              <NavLink to="/bookings" className={navLinkClass}>
                <span className="inline-flex items-center gap-1.5">
                  <CalendarCheck className="h-4 w-4 text-[#1B4332]" />
                  Bookings
                </span>
              </NavLink>
              <NavLink to="/favorites" className={navLinkClass}>
                <span className="inline-flex items-center gap-1.5">
                  <Heart className="h-4 w-4 text-[#7C4A2D]" />
                  Saved
                  {favoriteIds.length > 0 && (
                    <span className="rounded-full bg-[#1B4332] px-1.5 py-0.5 text-[11px] font-medium text-[#F6F4EF]">
                      {favoriteIds.length}
                    </span>
                  )}
                </span>
              </NavLink>
            </>
          )}

          {isAdmin && (
            <NavLink to="/admin" className={navLinkClass}>
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4 text-[#7C4A2D]" />
                Admin
              </span>
            </NavLink>
          )}
        </nav>

        <div className="flex items-center gap-3">
          {isAuthenticated ? (
            <>
              <div className="hidden items-center gap-1.5 rounded-xl border border-[#7C4A2D]/15 bg-white/85 px-3 py-1.5 text-xs font-medium text-stone-700 backdrop-blur-xs md:flex">
                <User className="h-3.5 w-3.5 text-[#1B4332]" />
                <span>{user?.name}</span>
              </div>
              <button
                onClick={handleLogout}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#7C4A2D]/25 bg-white/80 px-3 py-1.5 text-xs font-medium text-stone-700 opacity-90 transition-all duration-200 hover:border-[#7C4A2D]/50 hover:bg-[#7C4A2D]/10 hover:text-[#5C351E] hover:opacity-100"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>Logout</span>
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="rounded-xl px-3 py-1.5 text-sm font-medium text-stone-700 opacity-90 transition-all duration-200 hover:bg-[#7C4A2D]/10 hover:text-[#5C351E] hover:opacity-100"
              >
                Sign in
              </Link>
              <Link
                to="/register"
                className="rounded-xl bg-[#1B4332] px-3.5 py-1.5 text-sm font-medium text-[#F6F4EF] opacity-95 shadow-2xs transition-all duration-200 hover:bg-[#143628] hover:opacity-100"
              >
                Create account
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
