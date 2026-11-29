import { Link, useNavigate } from "react-router-dom";
import { Heart, MapPin, Star, Users, Maximize2 } from "lucide-react";
import { useAuth } from "../context/AuthContext";

const FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=1200&q=80";

export default function HouseCard({ house }) {
  const { favoriteIds, toggleFavorite } = useAuth();
  const navigate = useNavigate();

  const isSaved = favoriteIds.includes(house.id);

  const handleSaveClick = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    const res = await toggleFavorite(house.id);
    if (res?.requiresAuth) {
      navigate("/login");
    }
  };

  return (
    <Link
      to={`/houses/${house.slug}`}
      className="group flex flex-col overflow-hidden rounded-2xl border border-[#7C4A2D]/15 bg-white/90 shadow-2xs backdrop-blur-xs transition-all duration-200 hover:-translate-y-1 hover:border-[#1B4332]/40 hover:bg-white hover:shadow-md"
    >
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-stone-200/70">
        <img
          src={house.main_image || FALLBACK_IMAGE}
          alt={house.title}
          loading="lazy"
          onError={(e) => {
            if (e.currentTarget.src !== FALLBACK_IMAGE) {
              e.currentTarget.src = FALLBACK_IMAGE;
            }
          }}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.04]"
        />

        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-stone-950/35 via-transparent to-transparent opacity-75 transition-opacity duration-200 group-hover:opacity-95" />

        <button
          type="button"
          onClick={handleSaveClick}
          aria-label={isSaved ? "Remove from saved" : "Save property"}
          className={`absolute right-3 top-3 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border backdrop-blur-md transition-all duration-200 hover:scale-105 ${
            isSaved
              ? "border-[#1B4332] bg-[#1B4332] text-[#F6F4EF] opacity-100"
              : "border-white/75 bg-white/80 text-stone-700 opacity-90 hover:border-[#7C4A2D]/40 hover:bg-[#F6F4EF] hover:text-[#6B3F25] hover:opacity-100"
          }`}
        >
          <Heart className={`h-4 w-4 ${isSaved ? "fill-current" : ""}`} />
        </button>

        <span className="absolute bottom-3 left-3 rounded-md border border-[#7C4A2D]/20 bg-[#F6F4EF]/90 px-2.5 py-1 text-xs font-medium text-[#5C351E] opacity-95 backdrop-blur-xs transition-all duration-200 group-hover:bg-white group-hover:opacity-100">
          {house.property_type}
        </span>
      </div>

      <div className="flex flex-1 flex-col justify-between p-4">
        <div>
          <div className="flex items-center justify-between gap-2 text-xs text-stone-500">
            <span className="inline-flex items-center gap-1 font-medium text-[#6B3F25]">
              <MapPin className="h-3.5 w-3.5 text-[#1B4332]" />
              {house.city} · {house.district}
            </span>
            <span className="inline-flex items-center gap-1 font-medium text-stone-800">
              <Star className="h-3.5 w-3.5 fill-[#7C4A2D] text-[#7C4A2D]" />
              {Number(house.rating).toFixed(1)}
              <span className="font-normal text-stone-400">
                ({house.reviews_count})
              </span>
            </span>
          </div>

          <h3 className="mt-1.5 line-clamp-1 text-base font-semibold text-stone-900 transition-colors duration-200 group-hover:text-[#143628]">
            {house.title}
          </h3>

          <div className="mt-3 flex items-center gap-4 text-xs text-stone-600">
            <span className="inline-flex items-center gap-1">
              <Users className="h-3.5 w-3.5 text-[#7C4A2D]/80" />
              Up to {house.max_guests} guests
            </span>
            <span className="inline-flex items-center gap-1">
              <Maximize2 className="h-3.5 w-3.5 text-[#7C4A2D]/80" />
              {house.area_sqm} m²
            </span>
            <span>{house.bedrooms} bed</span>
          </div>
        </div>

        <div className="mt-4 flex items-baseline justify-between border-t border-[#7C4A2D]/12 pt-3">
          <div>
            <span className="text-base font-semibold text-[#143628]">
              €{Number(house.price_per_night).toFixed(0)}
            </span>
            <span className="text-xs text-stone-500"> / night</span>
          </div>
          <span className="text-xs font-medium text-[#7C4A2D] opacity-85 transition-all duration-200 group-hover:translate-x-0.5 group-hover:text-[#143628] group-hover:opacity-100">
            View details →
          </span>
        </div>
      </div>
    </Link>
  );
}
