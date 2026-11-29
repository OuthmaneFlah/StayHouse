import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { CalendarCheck, MapPin, XCircle } from "lucide-react";
import api from "../services/api";

export default function BookingsPage() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cancellingId, setCancellingId] = useState(null);

  useEffect(() => {
    let active = true;
    const loadBookings = async () => {
      try {
        const { data } = await api.get("/bookings");
        if (active) setBookings(data.bookings || []);
      } finally {
        if (active) setLoading(false);
      }
    };
    loadBookings();
    return () => {
      active = false;
    };
  }, []);

  const handleCancel = async (id) => {
    setCancellingId(id);
    try {
      const { data } = await api.patch(`/bookings/${id}/cancel`);
      setBookings((prev) =>
        prev.map((item) => (item.id === id ? data.booking : item)),
      );
    } finally {
      setCancellingId(null);
    }
  };

  return (
    <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-8 rounded-2xl border border-[#7C4A2D]/15 bg-white/85 p-6 backdrop-blur-md">
        <h1 className="text-2xl font-semibold tracking-tight text-stone-900">
          My Bookings
        </h1>
        <p className="mt-1 text-sm text-stone-500">
          Review your reservations or cancel upcoming stays.
        </p>
      </div>

      {loading ? (
        <div className="space-y-4">
          {[1, 2].map((n) => (
            <div
              key={n}
              className="h-32 animate-pulse rounded-2xl border border-[#7C4A2D]/15 bg-white/80 backdrop-blur-xs"
            />
          ))}
        </div>
      ) : bookings.length === 0 ? (
        <div className="rounded-2xl border border-[#7C4A2D]/15 bg-white/90 p-12 text-center backdrop-blur-md">
          <CalendarCheck className="mx-auto h-8 w-8 text-[#1B4332]" />
          <p className="mt-3 text-base font-medium text-stone-900">
            No bookings yet
          </p>
          <p className="mt-1 text-sm text-stone-500">
            Explore properties across Germany and reserve your next stay.
          </p>
          <Link
            to="/"
            className="mt-5 inline-block rounded-xl bg-[#1B4332] px-4 py-2 text-sm font-medium text-[#F6F4EF] transition-colors duration-200 hover:bg-[#143628]"
          >
            Browse stays
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {bookings.map((b) => (
            <div
              key={b.id}
              className="flex flex-col justify-between gap-4 rounded-2xl border border-[#7C4A2D]/15 bg-white/90 p-5 backdrop-blur-md transition-all duration-200 hover:border-[#1B4332]/35 hover:bg-white sm:flex-row sm:items-center"
            >
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs font-semibold text-[#6B3F25]">
                    {b.booking_code}
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                      b.status === "confirmed"
                        ? "border border-[#1B4332]/25 bg-[#1B4332]/10 text-[#143628]"
                        : "border border-[#7C4A2D]/20 bg-[#7C4A2D]/10 text-[#6B3F25]"
                    }`}
                  >
                    {b.status}
                  </span>
                </div>

                <Link
                  to={b.house?.slug ? `/houses/${b.house.slug}` : "/"}
                  className="block text-lg font-semibold text-stone-900 transition-colors hover:text-[#143628] hover:underline"
                >
                  {b.house?.title || `Property #${b.house_id}`}
                </Link>

                <p className="inline-flex items-center gap-1 text-xs text-stone-500">
                  <MapPin className="h-3.5 w-3.5 text-[#1B4332]" />
                  {b.house?.city} · {b.house?.district}
                </p>

                <p className="text-xs text-stone-600">
                  <strong>{b.check_in}</strong> → <strong>{b.check_out}</strong>{" "}
                  ({b.nights} nights · {b.guests} guests)
                </p>
              </div>

              <div className="flex items-center justify-between gap-4 border-t border-[#7C4A2D]/12 pt-4 sm:flex-col sm:items-end sm:border-t-0 sm:pt-0">
                <div className="text-right">
                  <span className="text-xs text-stone-500">Total paid</span>
                  <p className="text-lg font-semibold text-[#143628]">
                    €{Number(b.total_price).toFixed(2)}
                  </p>
                </div>

                {b.status === "confirmed" && (
                  <button
                    type="button"
                    disabled={cancellingId === b.id}
                    onClick={() => handleCancel(b.id)}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#7C4A2D]/25 bg-white px-3 py-1.5 text-xs font-medium text-[#6B3F25] opacity-90 transition-all duration-200 hover:border-red-300 hover:bg-red-50 hover:text-red-700 hover:opacity-100 disabled:opacity-50"
                  >
                    <XCircle className="h-3.5 w-3.5" />
                    {cancellingId === b.id ? "Cancelling..." : "Cancel booking"}
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </main>
  );
}
