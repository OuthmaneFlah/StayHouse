import { useEffect, useMemo, useState, useCallback, useRef } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import {
  ArrowLeft,
  MapPin,
  Star,
  Users,
  Maximize2,
  BedDouble,
  Bath,
  Heart,
  CheckCircle2,
  Calendar,
  AlertTriangle,
} from "lucide-react";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";

const FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=1200&q=80";

function parseDateOnly(dateStr) {
  if (!dateStr) return null;
  const [y, m, d] = dateStr.split("-").map(Number);
  if (!y || !m || !d) return null;
  return new Date(y, m - 1, d);
}

function formatDateOnly(dateObj) {
  const y = dateObj.getFullYear();
  const m = String(dateObj.getMonth() + 1).padStart(2, "0");
  const d = String(dateObj.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function addDaysStr(dateStr, days) {
  const dt = parseDateOnly(dateStr);
  if (!dt) return dateStr;
  dt.setDate(dt.getDate() + days);
  return formatDateOnly(dt);
}

export default function HouseDetailPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated, favoriteIds, toggleFavorite } = useAuth();

  const checkInPickerRef = useRef(null);
  const checkOutPickerRef = useRef(null);

  const [house, setHouse] = useState(null);
  const [bookedRanges, setBookedRanges] = useState([]);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [activeImageIdx, setActiveImageIdx] = useState(0);

  const todayStr = useMemo(() => formatDateOnly(new Date()), []);

  const [checkIn, setCheckIn] = useState(todayStr);
  const [checkOut, setCheckOut] = useState(() => addDaysStr(todayStr, 2));
  const [guests, setGuests] = useState(1);

  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const isDateBlockedForCheckIn = useCallback(
    (dateStr) => {
      if (!dateStr || dateStr < todayStr) return true;
      return bookedRanges.some(
        (range) => dateStr >= range.check_in && dateStr < range.check_out,
      );
    },
    [bookedRanges, todayStr],
  );

  const hasRangeOverlap = useCallback(
    (startStr, endStr) => {
      if (!startStr || !endStr || endStr <= startStr) return false;
      return bookedRanges.some(
        (range) => startStr < range.check_out && endStr > range.check_in,
      );
    },
    [bookedRanges],
  );

  const findNextAvailablePair = useCallback(
    (ranges) => {
      let candidateIn = todayStr;
      for (let i = 0; i < 365; i++) {
        const candidateOut = addDaysStr(candidateIn, 2);
        const overlaps = ranges.some(
          (r) => candidateIn < r.check_out && candidateOut > r.check_in,
        );
        if (!overlaps) {
          return { checkIn: candidateIn, checkOut: candidateOut };
        }
        candidateIn = addDaysStr(candidateIn, 1);
      }
      return { checkIn: todayStr, checkOut: addDaysStr(todayStr, 2) };
    },
    [todayStr],
  );

  useEffect(() => {
    setActiveImageIdx(0);
  }, [slug]);

  useEffect(() => {
    let active = true;

    const loadHouse = async () => {
      setLoading(true);
      setNotFound(false);
      setFeedback(null);
      try {
        const { data } = await api.get(`/houses/${slug}`);
        if (!active) return;
        const ranges = data.booked_ranges || [];
        setHouse(data.house);
        setBookedRanges(ranges);
        const suggested = findNextAvailablePair(ranges);
        setCheckIn(suggested.checkIn);
        setCheckOut(suggested.checkOut);
      } catch (err) {
        if (!active) return;
        if (err.response?.status === 404) {
          setNotFound(true);
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    loadHouse();
    return () => {
      active = false;
    };
  }, [slug, findNextAvailablePair]);

  const galleryImages = useMemo(() => {
    const main = house?.main_image || FALLBACK_IMAGE;
    const extras = Array.isArray(house?.gallery_images)
      ? house.gallery_images.slice(0, 3)
      : [];
    return [main, ...extras].filter(Boolean);
  }, [house]);

  const currentImage =
    galleryImages[activeImageIdx] || galleryImages[0] || FALLBACK_IMAGE;

  const sideThumbnails = useMemo(
    () => galleryImages.slice(1, 4),
    [galleryImages],
  );

  const handleCheckInChange = (date) => {
    if (!date) return;

    const val = formatDateOnly(date);
    setFeedback(null);

    if (isDateBlockedForCheckIn(val)) return;

    setCheckIn(val);

    if (!checkOut || checkOut <= val || hasRangeOverlap(val, checkOut)) {
      const nextDay = addDaysStr(val, 1);
      const twoDays = addDaysStr(val, 2);

      if (!hasRangeOverlap(val, twoDays)) {
        setCheckOut(twoDays);
      } else if (!hasRangeOverlap(val, nextDay)) {
        setCheckOut(nextDay);
      } else {
        setCheckOut(nextDay);
      }
    }
  };

  const handleCheckOutChange = (date) => {
    if (!date) return;

    const val = formatDateOnly(date);
    setFeedback(null);
    setCheckOut(val);
  };

  const preventKeyboardTyping = (e) => {
    if (e.key !== "Tab" && e.key !== "Escape") {
      e.preventDefault();
    }
  };

  const nights = useMemo(() => {
    if (!checkIn || !checkOut) return 0;
    const start = parseDateOnly(checkIn);
    const end = parseDateOnly(checkOut);
    if (!start || !end) return 0;
    const diff = Math.round((end - start) / (1000 * 60 * 60 * 24));
    return diff > 0 ? diff : 0;
  }, [checkIn, checkOut]);

  const isOverlapSelected = useMemo(
    () => nights > 0 && hasRangeOverlap(checkIn, checkOut),
    [nights, checkIn, checkOut, hasRangeOverlap],
  );

  const estimatedTotal = useMemo(() => {
    if (!house || nights <= 0) return "0.00";
    return (Number(house.price_per_night) * nights).toFixed(2);
  }, [house, nights]);

  const isSaved = house ? favoriteIds.includes(house.id) : false;

  const handleSave = async () => {
    if (!house) return;
    const res = await toggleFavorite(house.id);
    if (res?.requiresAuth) {
      navigate("/login", { state: { from: `/houses/${house.slug}` } });
    }
  };

  const handleBooking = async (e) => {
    e.preventDefault();
    setFeedback(null);

    if (!isAuthenticated) {
      navigate("/login", { state: { from: `/houses/${house.slug}` } });
      return;
    }

    if (nights <= 0) {
      setFeedback({
        type: "error",
        text: "Check-out date must be after check-in date.",
      });
      return;
    }

    if (isOverlapSelected) {
      setFeedback({
        type: "error",
        text: "Selected dates overlap with an existing confirmed booking. Choose available dates.",
      });
      return;
    }

    setSubmitting(true);
    try {
      const { data } = await api.post("/bookings", {
        house_id: house.id,
        check_in: checkIn,
        check_out: checkOut,
        guests: Number(guests),
      });

      const updatedRanges = [
        ...bookedRanges,
        { check_in: data.booking.check_in, check_out: data.booking.check_out },
      ];
      setBookedRanges(updatedRanges);

      setFeedback({
        type: "success",
        text: `Booking confirmed (${data.booking.booking_code}) for ${data.booking.nights} nights — Total €${Number(data.booking.total_price).toFixed(2)}.`,
      });

      const nextPair = findNextAvailablePair(updatedRanges);
      setCheckIn(nextPair.checkIn);
      setCheckOut(nextPair.checkOut);
    } catch (err) {
      setFeedback({
        type: "error",
        text:
          err.response?.data?.message ||
          "Could not complete booking for the selected dates.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="h-96 animate-pulse rounded-2xl border border-[#7C4A2D]/15 bg-white/80 backdrop-blur-xs" />
      </main>
    );
  }

  if (notFound || !house) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-16 text-center">
        <div className="rounded-2xl border border-[#7C4A2D]/15 bg-white/90 p-10 backdrop-blur-md">
          <h1 className="text-xl font-semibold text-stone-900">
            Property not found
          </h1>
          <p className="mt-2 text-sm text-stone-500">
            The stay you&apos;re looking for does not exist or has been removed.
          </p>
          <Link
            to="/"
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#1B4332] px-4 py-2 text-sm font-medium text-[#F6F4EF] transition-colors duration-200 hover:bg-[#143628]"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to stays
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6 flex items-center justify-between">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-stone-700 transition-colors duration-200 hover:text-[#143628]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to stays
        </Link>

        <button
          type="button"
          onClick={handleSave}
          className={`inline-flex cursor-pointer items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-medium transition-all duration-200 hover:scale-[1.02] ${
            isSaved
              ? "border-[#1B4332] bg-[#1B4332] text-[#F6F4EF] opacity-100"
              : "border-[#7C4A2D]/25 bg-white/85 text-stone-700 opacity-90 backdrop-blur-xs hover:border-[#7C4A2D]/45 hover:bg-[#F6F4EF] hover:text-[#5C351E] hover:opacity-100"
          }`}
        >
          <Heart className={`h-4 w-4 ${isSaved ? "fill-current" : ""}`} />
          {isSaved ? "Saved" : "Save stay"}
        </button>
      </div>

      {/* Title & Location */}
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4 rounded-2xl border border-[#7C4A2D]/15 bg-white/80 p-5 backdrop-blur-md">
        <div>
          <span className="rounded-md border border-[#7C4A2D]/20 bg-[#7C4A2D]/10 px-2.5 py-1 text-xs font-medium text-[#6B3F25]">
            {house.property_type}
          </span>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight text-stone-900 sm:text-3xl">
            {house.title}
          </h1>
          <p className="mt-1 inline-flex items-center gap-1.5 text-sm text-stone-600">
            <MapPin className="h-4 w-4 text-[#1B4332]" />
            {house.address} ({house.district})
          </p>
        </div>

        <div className="inline-flex items-center gap-1.5 rounded-xl border border-[#7C4A2D]/20 bg-white/95 px-3.5 py-2 text-sm font-medium text-stone-900 shadow-2xs">
          <Star className="h-4 w-4 fill-[#7C4A2D] text-[#7C4A2D]" />
          <span>{Number(house.rating).toFixed(1)}</span>
          <span className="text-stone-400">
            · {house.reviews_count} reviews
          </span>
        </div>
      </div>

      {/* Main Image (Left) + 3 Extra Images (Right) */}
      <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
        <div
          onClick={() => activeImageIdx !== 0 && setActiveImageIdx(0)}
          className={`overflow-hidden rounded-2xl border border-[#7C4A2D]/20 bg-white/80 shadow-xs md:col-span-8 ${
            activeImageIdx !== 0 ? "cursor-pointer" : ""
          }`}
        >
          <img
            src={currentImage}
            alt={house.title}
            onError={(e) => {
              if (e.currentTarget.src !== FALLBACK_IMAGE) {
                e.currentTarget.src = FALLBACK_IMAGE;
              }
            }}
            className="h-[340px] w-full object-cover transition-transform duration-300 sm:h-[460px]"
          />
        </div>

        <div className="grid grid-cols-3 gap-3 md:col-span-4 md:grid-cols-1 md:h-[460px]">
          {sideThumbnails.map((imgUrl, i) => {
            const actualIdx = i + 1;
            const isSelected = activeImageIdx === actualIdx;
            return (
              <button
                key={`${imgUrl}-${actualIdx}`}
                type="button"
                onClick={() => setActiveImageIdx(isSelected ? 0 : actualIdx)}
                className={`cursor-pointer overflow-hidden rounded-2xl border bg-white/80 transition-all duration-200 md:min-h-0 md:flex-1 ${
                  isSelected
                    ? "border-[#1B4332] opacity-100 ring-2 ring-[#1B4332]/25"
                    : "border-[#7C4A2D]/20 opacity-85 hover:border-[#1B4332]/45 hover:opacity-100"
                }`}
              >
                <img
                  src={imgUrl}
                  alt={`${house.title} ${actualIdx + 1}`}
                  loading="lazy"
                  onError={(e) => {
                    if (e.currentTarget.src !== FALLBACK_IMAGE) {
                      e.currentTarget.src = FALLBACK_IMAGE;
                    }
                  }}
                  className="h-24 w-full object-cover sm:h-28 md:h-full"
                />
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Content + Booking Card */}
      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="space-y-8 lg:col-span-7">
          {/* Quick Specs */}
          <div className="grid grid-cols-2 gap-3 rounded-2xl border border-[#7C4A2D]/15 bg-white/90 p-5 backdrop-blur-md sm:grid-cols-4">
            <div>
              <span className="inline-flex items-center gap-1 text-xs text-[#6B3F25]">
                <Users className="h-3.5 w-3.5 text-[#1B4332]" /> Guests
              </span>
              <p className="mt-1 text-sm font-semibold text-stone-900">
                Up to {house.max_guests}
              </p>
            </div>
            <div>
              <span className="inline-flex items-center gap-1 text-xs text-[#6B3F25]">
                <BedDouble className="h-3.5 w-3.5 text-[#1B4332]" /> Bedrooms
              </span>
              <p className="mt-1 text-sm font-semibold text-stone-900">
                {house.bedrooms}
              </p>
            </div>
            <div>
              <span className="inline-flex items-center gap-1 text-xs text-[#6B3F25]">
                <Bath className="h-3.5 w-3.5 text-[#1B4332]" /> Bathrooms
              </span>
              <p className="mt-1 text-sm font-semibold text-stone-900">
                {house.bathrooms}
              </p>
            </div>
            <div>
              <span className="inline-flex items-center gap-1 text-xs text-[#6B3F25]">
                <Maximize2 className="h-3.5 w-3.5 text-[#1B4332]" /> Area
              </span>
              <p className="mt-1 text-sm font-semibold text-stone-900">
                {house.area_sqm} m²
              </p>
            </div>
          </div>

          {/* Description */}
          <div className="rounded-2xl border border-[#7C4A2D]/15 bg-white/90 p-6 backdrop-blur-md">
            <h2 className="text-base font-semibold text-stone-900">
              About this space
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-stone-600">
              {house.description}
            </p>
          </div>

          {/* Amenities */}
          {Array.isArray(house.amenities) && house.amenities.length > 0 && (
            <div className="rounded-2xl border border-[#7C4A2D]/15 bg-white/90 p-6 backdrop-blur-md">
              <h2 className="text-base font-semibold text-stone-900">
                Included amenities
              </h2>
              <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {house.amenities.map((item) => (
                  <div
                    key={item}
                    className="flex items-center gap-2 text-sm text-stone-700"
                  >
                    <CheckCircle2 className="h-4 w-4 text-[#1B4332]" />
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Booked Dates */}
          <div className="rounded-2xl border border-[#7C4A2D]/15 bg-white/90 p-6 backdrop-blur-md">
            <h2 className="inline-flex items-center gap-2 text-base font-semibold text-stone-900">
              <Calendar className="h-4 w-4 text-[#7C4A2D]" />
              Already booked dates (locked for all accounts)
            </h2>
            {bookedRanges.length === 0 ? (
              <p className="mt-2 text-sm text-stone-500">
                No confirmed reservations yet. Dates are open for booking.
              </p>
            ) : (
              <div className="mt-3 flex flex-wrap gap-2">
                {bookedRanges.map((r, i) => (
                  <span
                    key={i}
                    className="rounded-lg border border-[#7C4A2D]/25 bg-[#7C4A2D]/10 px-3 py-1.5 text-xs font-medium text-[#5C351E]"
                  >
                    Booked: {r.check_in} → {r.check_out}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Reservation Form */}
        <div className="lg:col-span-5">
          <div className="sticky top-24 rounded-2xl border border-[#7C4A2D]/20 bg-white/92 p-6 shadow-sm backdrop-blur-md">
            <div className="flex items-baseline justify-between border-b border-[#7C4A2D]/12 pb-4">
              <div>
                <span className="text-2xl font-semibold text-[#143628]">
                  €{Number(house.price_per_night).toFixed(0)}
                </span>
                <span className="text-sm text-stone-500"> / night</span>
              </div>
              <span className="text-xs font-medium text-[#6B3F25]">
                {house.city}
              </span>
            </div>

            {feedback && (
              <div
                className={`mt-4 rounded-xl border px-3.5 py-2.5 text-sm ${
                  feedback.type === "success"
                    ? "border-[#1B4332]/30 bg-[#1B4332]/10 text-[#143628]"
                    : "border-red-200 bg-red-50 text-red-700"
                }`}
              >
                <p>{feedback.text}</p>
                {feedback.type === "success" && (
                  <Link
                    to="/bookings"
                    className="mt-1.5 inline-block text-xs font-semibold underline"
                  >
                    View my bookings →
                  </Link>
                )}
              </div>
            )}

            {isOverlapSelected && (
              <div className="mt-4 flex items-start gap-2 rounded-xl border border-[#7C4A2D]/25 bg-[#7C4A2D]/10 px-3.5 py-2.5 text-xs text-[#5C351E]">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#7C4A2D]" />
                <span>
                  These dates overlap an existing booking. Pick dates outside
                  the booked ranges below.
                </span>
              </div>
            )}

            <form onSubmit={handleBooking} className="mt-5 space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-stone-700">
                    Check-in
                  </label>
                  <div className="relative mt-1.5">
                    <DatePicker
                      ref={checkInPickerRef}
                      selected={parseDateOnly(checkIn)}
                      onChange={handleCheckInChange}
                      onKeyDown={preventKeyboardTyping}
                      minDate={parseDateOnly(todayStr)}
                      filterDate={(date) => {
                        const dateStr = formatDateOnly(date);
                        return !isDateBlockedForCheckIn(dateStr);
                      }}
                      dateFormat="yyyy-MM-dd"
                      placeholderText="Check-in"
                      required
                      wrapperClassName="w-full"
                      className="w-full cursor-pointer rounded-xl border border-[#7C4A2D]/20 bg-[#F6F4EF]/85 py-2 pl-3 pr-9 text-sm text-stone-900 transition-colors duration-200 hover:border-[#1B4332]/35 focus:border-[#1B4332] focus:bg-white focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => checkInPickerRef.current?.setOpen(true)}
                      aria-label="Open check-in calendar"
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 cursor-pointer text-[#6B3F25] transition-colors hover:text-[#143628]"
                    >
                      <Calendar className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-stone-700">
                    Check-out
                  </label>
                  <div className="relative mt-1.5">
                    <DatePicker
                      ref={checkOutPickerRef}
                      selected={parseDateOnly(checkOut)}
                      onChange={handleCheckOutChange}
                      onKeyDown={preventKeyboardTyping}
                      minDate={
                        checkIn
                          ? parseDateOnly(addDaysStr(checkIn, 1))
                          : parseDateOnly(todayStr)
                      }
                      filterDate={(date) => {
                        const dateStr = formatDateOnly(date);
                        return (
                          Boolean(checkIn) &&
                          dateStr > checkIn &&
                          !hasRangeOverlap(checkIn, dateStr)
                        );
                      }}
                      dateFormat="yyyy-MM-dd"
                      placeholderText="Check-out"
                      required
                      wrapperClassName="w-full"
                      className="w-full cursor-pointer rounded-xl border border-[#7C4A2D]/20 bg-[#F6F4EF]/85 py-2 pl-3 pr-9 text-sm text-stone-900 transition-colors duration-200 hover:border-[#1B4332]/35 focus:border-[#1B4332] focus:bg-white focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => checkOutPickerRef.current?.setOpen(true)}
                      aria-label="Open check-out calendar"
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 cursor-pointer text-[#6B3F25] transition-colors hover:text-[#143628]"
                    >
                      <Calendar className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-stone-700">
                  Guests
                </label>
                <select
                  value={guests}
                  onChange={(e) => setGuests(e.target.value)}
                  className="mt-1.5 w-full cursor-pointer rounded-xl border border-[#7C4A2D]/20 bg-[#F6F4EF]/85 px-3 py-2.5 text-sm text-stone-900 transition-colors duration-200 hover:border-[#1B4332]/35 focus:border-[#1B4332] focus:bg-white focus:outline-none"
                >
                  {Array.from(
                    { length: house.max_guests },
                    (_, idx) => idx + 1,
                  ).map((num) => (
                    <option key={num} value={num}>
                      {num} {num === 1 ? "Guest" : "Guests"}
                    </option>
                  ))}
                </select>
              </div>

              <div className="rounded-xl border border-[#7C4A2D]/15 bg-[#F6F4EF]/85 p-4 text-sm">
                <div className="flex justify-between text-stone-600">
                  <span>
                    €{Number(house.price_per_night).toFixed(2)} × {nights}{" "}
                    nights
                  </span>
                  <span>€{estimatedTotal}</span>
                </div>
                <div className="mt-2 flex justify-between border-t border-[#7C4A2D]/15 pt-2 font-semibold text-stone-900">
                  <span>Total (server-verified)</span>
                  <span className="text-[#143628]">€{estimatedTotal}</span>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting || nights <= 0 || isOverlapSelected}
                className="w-full cursor-pointer rounded-xl bg-[#1B4332] py-3 text-sm font-medium text-[#F6F4EF] opacity-95 transition-all duration-200 hover:bg-[#143628] hover:opacity-100 disabled:cursor-not-allowed disabled:opacity-45"
              >
                {submitting
                  ? "Confirming reservation..."
                  : isOverlapSelected
                    ? "Dates unavailable"
                    : isAuthenticated
                      ? "Confirm booking"
                      : "Sign in to book"}
              </button>
            </form>
          </div>
        </div>
      </div>
    </main>
  );
}
