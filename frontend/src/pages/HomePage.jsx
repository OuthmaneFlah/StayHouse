import { useEffect, useState } from "react";
import { Search, SlidersHorizontal, RotateCcw } from "lucide-react";
import api from "../services/api";
import HouseCard from "../components/HouseCard";

const PROPERTY_TYPES = ["All", "Apartment", "Loft", "Studio", "House", "Villa"];

export default function HomePage() {
  const [houses, setHouses] = useState([]);
  const [cities, setCities] = useState([]);
  const [meta, setMeta] = useState({ current_page: 1, last_page: 1, total: 0 });

  const [city, setCity] = useState("All");
  const [propertyType, setPropertyType] = useState("All");
  const [guests, setGuests] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    const fetchHouses = async () => {
      setLoading(true);
      setError("");
      try {
        const params = {
          page,
          per_page: 12,
        };
        if (city !== "All") params.city = city;
        if (propertyType !== "All") params.property_type = propertyType;
        if (guests) params.guests = Number(guests);
        if (search.trim()) params.search = search.trim();

        const { data } = await api.get("/houses", { params });
        if (!active) return;

        setHouses(data.data || []);
        setMeta(data.meta || { current_page: 1, last_page: 1, total: 0 });
        if (Array.isArray(data.cities) && data.cities.length > 0) {
          setCities(data.cities);
        }
      } catch {
        if (!active) return;
        setError(
          "Could not load properties from the API. Make sure Laravel server is running.",
        );
      } finally {
        if (active) setLoading(false);
      }
    };

    fetchHouses();
    return () => {
      active = false;
    };
  }, [city, propertyType, guests, search, page]);

  const handleReset = () => {
    setCity("All");
    setPropertyType("All");
    setGuests("");
    setSearch("");
    setPage(1);
  };

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Calm Architectural Header */}
      <section className="mb-8 rounded-2xl border border-[#7C4A2D]/15 bg-white/85 p-6 shadow-2xs backdrop-blur-md sm:p-8">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#7C4A2D]">
            Germany · 20 Cities · 100 Curated Stays
          </p>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight text-stone-900 sm:text-3xl">
            Quiet, well-proportioned spaces across Germany.
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-stone-600">
            Minimalist apartments, lofts, studios, and residences designed for
            calm stays, remote work, and seamless city access.
          </p>
        </div>

        {/* Filter Bar */}
        <div className="mt-6 grid grid-cols-1 gap-3 border-t border-[#7C4A2D]/12 pt-6 sm:grid-cols-2 lg:grid-cols-12">
          <div className="relative lg:col-span-4">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#7C4A2D]/70" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search city, district, or street..."
              className="w-full rounded-xl border border-[#7C4A2D]/20 bg-[#F6F4EF]/80 py-2.5 pl-9 pr-3 text-sm text-stone-900 placeholder:text-stone-400 transition-colors duration-200 hover:border-[#1B4332]/35 focus:border-[#1B4332] focus:bg-white focus:outline-none"
            />
          </div>

          <div className="lg:col-span-3">
            <select
              value={city}
              onChange={(e) => {
                setCity(e.target.value);
                setPage(1);
              }}
              className="w-full cursor-pointer rounded-xl border border-[#7C4A2D]/20 bg-[#F6F4EF]/80 px-3 py-2.5 text-sm text-stone-900 transition-colors duration-200 hover:border-[#1B4332]/35 focus:border-[#1B4332] focus:bg-white focus:outline-none"
            >
              <option value="All">
                All German Cities ({cities.length || 20})
              </option>
              {cities.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div className="lg:col-span-3">
            <select
              value={propertyType}
              onChange={(e) => {
                setPropertyType(e.target.value);
                setPage(1);
              }}
              className="w-full cursor-pointer rounded-xl border border-[#7C4A2D]/20 bg-[#F6F4EF]/80 px-3 py-2.5 text-sm text-stone-900 transition-colors duration-200 hover:border-[#1B4332]/35 focus:border-[#1B4332] focus:bg-white focus:outline-none"
            >
              {PROPERTY_TYPES.map((type) => (
                <option key={type} value={type}>
                  {type === "All" ? "All Property Types" : type}
                </option>
              ))}
            </select>
          </div>

          <div className="flex gap-2 lg:col-span-2">
            <input
              type="number"
              min="1"
              max="20"
              value={guests}
              onChange={(e) => {
                setGuests(e.target.value);
                setPage(1);
              }}
              placeholder="Guests"
              className="w-full rounded-xl border border-[#7C4A2D]/20 bg-[#F6F4EF]/80 px-3 py-2.5 text-sm text-stone-900 placeholder:text-stone-400 transition-colors duration-200 hover:border-[#1B4332]/35 focus:border-[#1B4332] focus:bg-white focus:outline-none"
            />
            <button
              type="button"
              onClick={handleReset}
              title="Reset filters"
              className="inline-flex shrink-0 cursor-pointer items-center justify-center rounded-xl border border-[#7C4A2D]/20 bg-[#F6F4EF]/85 px-3 text-[#6B3F25] opacity-90 transition-all duration-200 hover:border-[#1B4332]/40 hover:bg-[#1B4332]/10 hover:text-[#143628] hover:opacity-100"
            >
              <RotateCcw className="h-4 w-4" />
            </button>
          </div>
        </div>
      </section>

      {/* Results Header */}
      <div className="mb-5 flex items-center justify-between text-sm text-stone-600">
        <span className="inline-flex items-center gap-2">
          <SlidersHorizontal className="h-4 w-4 text-[#1B4332]" />
          <span>
            Showing{" "}
            <strong className="font-semibold text-stone-900">
              {meta.total}
            </strong>{" "}
            stays
          </span>
        </span>
        {meta.last_page > 1 && (
          <span>
            Page{" "}
            <strong className="font-semibold text-stone-900">
              {meta.current_page}
            </strong>{" "}
            of{" "}
            <strong className="font-semibold text-stone-900">
              {meta.last_page}
            </strong>
          </span>
        )}
      </div>

      {/* States */}
      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50/95 p-4 text-sm text-red-700 backdrop-blur-xs">
          {error}
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {Array.from({ length: 8 }).map((_, idx) => (
            <div
              key={idx}
              className="h-80 animate-pulse rounded-2xl border border-[#7C4A2D]/15 bg-white/75 backdrop-blur-xs"
            />
          ))}
        </div>
      ) : houses.length === 0 ? (
        <div className="rounded-2xl border border-[#7C4A2D]/15 bg-white/90 p-12 text-center backdrop-blur-md">
          <p className="text-base font-medium text-stone-900">
            No matching stays found
          </p>
          <p className="mt-1 text-sm text-stone-500">
            Try clearing your search or selecting another German city.
          </p>
          <button
            type="button"
            onClick={handleReset}
            className="mt-4 cursor-pointer rounded-xl bg-[#1B4332] px-4 py-2 text-sm font-medium text-[#F6F4EF] transition-colors duration-200 hover:bg-[#143628]"
          >
            Reset all filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {houses.map((house) => (
            <HouseCard key={house.id} house={house} />
          ))}
        </div>
      )}

      {/* Pagination */}
      {!loading && meta.last_page > 1 && (
        <div className="mt-10 flex items-center justify-center gap-2">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="cursor-pointer rounded-xl border border-[#7C4A2D]/20 bg-white/85 px-4 py-2 text-sm font-medium text-stone-700 opacity-90 backdrop-blur-xs transition-all duration-200 hover:border-[#1B4332]/40 hover:bg-white hover:text-[#143628] hover:opacity-100 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Previous
          </button>
          <span className="px-3 text-sm text-stone-600">
            {page} / {meta.last_page}
          </span>
          <button
            type="button"
            disabled={page >= meta.last_page}
            onClick={() => setPage((p) => Math.min(meta.last_page, p + 1))}
            className="cursor-pointer rounded-xl border border-[#7C4A2D]/20 bg-white/85 px-4 py-2 text-sm font-medium text-stone-700 opacity-90 backdrop-blur-xs transition-all duration-200 hover:border-[#1B4332]/40 hover:bg-white hover:text-[#143628] hover:opacity-100 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Next
          </button>
        </div>
      )}
    </main>
  );
}
