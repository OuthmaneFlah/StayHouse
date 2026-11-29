import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Heart } from "lucide-react";
import api from "../services/api";
import HouseCard from "../components/HouseCard";
import { useAuth } from "../context/AuthContext";

export default function FavoritesPage() {
  const { favoriteIds } = useAuth();
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const loadFavorites = async () => {
      try {
        const { data } = await api.get("/favorites");
        if (active) setFavorites(data.favorites || []);
      } finally {
        if (active) setLoading(false);
      }
    };
    loadFavorites();
    return () => {
      active = false;
    };
  }, [favoriteIds]);

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-8 rounded-2xl border border-[#7C4A2D]/15 bg-white/85 p-6 backdrop-blur-md">
        <h1 className="text-2xl font-semibold tracking-tight text-stone-900">
          Saved Stays
        </h1>
        <p className="mt-1 text-sm text-stone-500">
          Your bookmarked apartments and residences across Germany.
        </p>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {[1, 2, 3, 4].map((n) => (
            <div
              key={n}
              className="h-80 animate-pulse rounded-2xl border border-[#7C4A2D]/15 bg-white/80 backdrop-blur-xs"
            />
          ))}
        </div>
      ) : favorites.length === 0 ? (
        <div className="rounded-2xl border border-[#7C4A2D]/15 bg-white/90 p-12 text-center backdrop-blur-md">
          <Heart className="mx-auto h-8 w-8 text-[#7C4A2D]" />
          <p className="mt-3 text-base font-medium text-stone-900">
            No saved properties yet
          </p>
          <p className="mt-1 text-sm text-stone-500">
            Click the heart icon on any stay to save it here.
          </p>
          <Link
            to="/"
            className="mt-5 inline-block rounded-xl bg-[#1B4332] px-4 py-2 text-sm font-medium text-[#F6F4EF] transition-colors duration-200 hover:bg-[#143628]"
          >
            Explore stays
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {favorites.map((house) => (
            <HouseCard key={house.id} house={house} />
          ))}
        </div>
      )}
    </main>
  );
}
