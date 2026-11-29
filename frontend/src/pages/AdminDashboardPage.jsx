import { useEffect, useState, useCallback, useMemo } from "react";
import { adminAPI } from "../services/api";

const INITIAL_HOUSE_FORM = {
  title: "",
  city: "",
  district: "",
  postal_code: "",
  address: "",
  property_type: "Apartment",
  price_per_night: "",
  max_guests: 2,
  bedrooms: 1,
  bathrooms: 1,
  area_sqm: 55,
  description: "",
  main_image: "",
};

const INITIAL_BOOKING_FORM = {
  house_id: "",
  check_in: "",
  check_out: "",
  guests: 1,
};

export default function AdminDashboardPage() {
  const [activeTab, setActiveTab] = useState("houses");
  const [stats, setStats] = useState({
    total_houses: 0,
    total_bookings: 0,
    confirmed_bookings: 0,
    total_revenue: 0,
    total_users: 0,
  });

  const [bookings, setBookings] = useState([]);
  const [houses, setHouses] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [editingHouse, setEditingHouse] = useState(null);
  const [editForm, setEditForm] = useState(INITIAL_HOUSE_FORM);

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState({ type: "", message: "" });

  const [houseForm, setHouseForm] = useState(INITIAL_HOUSE_FORM);
  const [bookingForm, setBookingForm] = useState(INITIAL_BOOKING_FORM);

  const notify = (type, message) => {
    setFeedback({ type, message });
  };

  const loadDashboardData = useCallback(async () => {
    setLoading(true);
    try {
      const [statsRes, bookingsRes, housesRes] = await Promise.all([
        adminAPI.getStats(),
        adminAPI.getBookings({ per_page: 50 }),
        adminAPI.getHouses({ per_page: 100 }),
      ]);

      setStats(statsRes.data.stats || {});
      setBookings(bookingsRes.data.data || []);

      const houseList = housesRes.data.data || [];
      setHouses(houseList);
      if (houseList.length > 0) {
        setBookingForm((prev) =>
          prev.house_id ? prev : { ...prev, house_id: String(houseList[0].id) },
        );
      }
    } catch (err) {
      notify(
        "error",
        err.response?.data?.message || "Failed to load admin dashboard data.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboardData();
  }, [loadDashboardData]);

  const filteredHouses = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return houses;
    return houses.filter((h) =>
      [h.title, h.city, h.district, h.postal_code, h.property_type]
        .filter(Boolean)
        .some((val) => String(val).toLowerCase().includes(q)),
    );
  }, [houses, searchQuery]);

  const handleCreateHouse = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setFeedback({ type: "", message: "" });

    try {
      const payload = {
        ...houseForm,
        postal_code: houseForm.postal_code.trim() || "10115",
        price_per_night: Number(houseForm.price_per_night),
        max_guests: Number(houseForm.max_guests),
        bedrooms: Number(houseForm.bedrooms),
        bathrooms: Number(houseForm.bathrooms),
        area_sqm: Number(houseForm.area_sqm),
        main_image: houseForm.main_image.trim() || null,
      };

      await adminAPI.createHouse(payload);
      setHouseForm(INITIAL_HOUSE_FORM);
      notify("success", "Property added successfully.");
      await loadDashboardData();
      setActiveTab("houses");
    } catch (err) {
      const firstValidationError = err.response?.data?.errors
        ? Object.values(err.response.data.errors).flat()[0]
        : null;
      notify(
        "error",
        firstValidationError ||
          err.response?.data?.message ||
          "Could not add property.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  const startEditingHouse = (house) => {
    setEditingHouse(house);
    setEditForm({
      title: house.title || "",
      city: house.city || "",
      district: house.district || "",
      postal_code: house.postal_code || "10115",
      address: house.address || "",
      property_type: house.property_type || "Apartment",
      price_per_night: house.price_per_night ?? "",
      max_guests: house.max_guests ?? 2,
      bedrooms: house.bedrooms ?? 1,
      bathrooms: house.bathrooms ?? 1,
      area_sqm: house.area_sqm ?? 55,
      description: house.description || "",
      main_image: house.main_image || "",
    });
    setFeedback({ type: "", message: "" });
  };

  const handleUpdateHouse = async (e) => {
    e.preventDefault();
    if (!editingHouse) return;
    setSubmitting(true);
    setFeedback({ type: "", message: "" });

    try {
      const payload = {
        ...editForm,
        postal_code: editForm.postal_code.trim() || "10115",
        price_per_night: Number(editForm.price_per_night),
        max_guests: Number(editForm.max_guests),
        bedrooms: Number(editForm.bedrooms),
        bathrooms: Number(editForm.bathrooms),
        area_sqm: Number(editForm.area_sqm),
        main_image: editForm.main_image.trim() || null,
      };

      await adminAPI.updateHouse(editingHouse.id, payload);
      setEditingHouse(null);
      notify("success", "Property updated successfully.");
      await loadDashboardData();
    } catch (err) {
      const firstValidationError = err.response?.data?.errors
        ? Object.values(err.response.data.errors).flat()[0]
        : null;
      notify(
        "error",
        firstValidationError ||
          err.response?.data?.message ||
          "Could not update property.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteHouse = async (houseId) => {
    setSubmitting(true);
    setFeedback({ type: "", message: "" });
    try {
      await adminAPI.deleteHouse(houseId);
      if (editingHouse?.id === houseId) {
        setEditingHouse(null);
      }
      notify("success", "Property removed.");
      await loadDashboardData();
    } catch (err) {
      notify(
        "error",
        err.response?.data?.message || "Could not delete property.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleCreateBooking = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setFeedback({ type: "", message: "" });

    try {
      await adminAPI.createBooking({
        house_id: Number(bookingForm.house_id),
        check_in: bookingForm.check_in,
        check_out: bookingForm.check_out,
        guests: Number(bookingForm.guests),
      });

      setBookingForm((prev) => ({
        ...prev,
        check_in: "",
        check_out: "",
        guests: 1,
      }));
      notify("success", "Booking created and dates verified.");
      await loadDashboardData();
      setActiveTab("bookings");
    } catch (err) {
      const firstValidationError = err.response?.data?.errors
        ? Object.values(err.response.data.errors).flat()[0]
        : null;
      notify(
        "error",
        firstValidationError ||
          err.response?.data?.message ||
          "Could not create booking.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancelBooking = async (bookingId) => {
    setSubmitting(true);
    setFeedback({ type: "", message: "" });
    try {
      await adminAPI.cancelBooking(bookingId);
      notify("success", "Booking status set to cancelled.");
      await loadDashboardData();
    } catch (err) {
      notify(
        "error",
        err.response?.data?.message || "Could not cancel booking.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteBooking = async (bookingId) => {
    setSubmitting(true);
    setFeedback({ type: "", message: "" });
    try {
      await adminAPI.deleteBooking(bookingId);
      notify("success", "Booking deleted.");
      await loadDashboardData();
    } catch (err) {
      notify(
        "error",
        err.response?.data?.message || "Could not delete booking.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F6F4EF] text-[#1B4332] pt-24 pb-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-[#1B4332]/15 pb-6">
          <div>
            <p className="text-xs uppercase tracking-widest text-[#7C4A2D] font-semibold">
              StayHaus Control Center
            </p>
            <h1 className="text-3xl font-bold tracking-tight text-[#1B4332] mt-1">
              Admin Dashboard
            </h1>
          </div>

          <div className="flex flex-wrap gap-2">
            {[
              { id: "houses", label: `All Rooms (${houses.length})` },
              { id: "bookings", label: `Bookings (${bookings.length})` },
              { id: "add-house", label: "+ Add Room / House" },
              { id: "add-booking", label: "+ Add Booking" },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`px-4 py-2 rounded-xl text-sm font-medium transition ${
                  activeTab === tab.id
                    ? "bg-[#1B4332] text-[#F6F4EF]"
                    : "bg-white/75 backdrop-blur-md text-[#1B4332] border border-[#1B4332]/15 hover:bg-white"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {feedback.message && (
          <div
            className={`rounded-2xl px-4 py-3 text-sm font-medium border ${
              feedback.type === "error"
                ? "bg-[#7C4A2D]/10 text-[#7C4A2D] border-[#7C4A2D]/30"
                : "bg-[#1B4332]/10 text-[#1B4332] border-[#1B4332]/30"
            }`}
          >
            {feedback.message}
          </div>
        )}

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="rounded-2xl bg-white/75 backdrop-blur-md border border-[#1B4332]/15 p-5">
            <p className="text-xs uppercase tracking-wider text-[#1B4332]/70">
              Properties
            </p>
            <p className="text-2xl font-bold mt-2">{stats.total_houses ?? 0}</p>
          </div>
          <div className="rounded-2xl bg-white/75 backdrop-blur-md border border-[#1B4332]/15 p-5">
            <p className="text-xs uppercase tracking-wider text-[#1B4332]/70">
              Total Bookings
            </p>
            <p className="text-2xl font-bold mt-2">
              {stats.total_bookings ?? 0}
            </p>
          </div>
          <div className="rounded-2xl bg-white/75 backdrop-blur-md border border-[#1B4332]/15 p-5">
            <p className="text-xs uppercase tracking-wider text-[#7C4A2D]">
              Confirmed
            </p>
            <p className="text-2xl font-bold text-[#7C4A2D] mt-2">
              {stats.confirmed_bookings ?? 0}
            </p>
          </div>
          <div className="rounded-2xl bg-white/75 backdrop-blur-md border border-[#1B4332]/15 p-5">
            <p className="text-xs uppercase tracking-wider text-[#1B4332]/70">
              Confirmed Revenue
            </p>
            <p className="text-2xl font-bold mt-2">
              ${Number(stats.total_revenue ?? 0).toLocaleString()}
            </p>
          </div>
        </div>

        {loading && (
          <div className="rounded-2xl bg-white/75 backdrop-blur-md border border-[#1B4332]/15 p-8 text-center text-sm">
            Loading dashboard data...
          </div>
        )}

        {!loading && activeTab === "houses" && (
          <div className="space-y-6">
            {editingHouse && (
              <form
                onSubmit={handleUpdateHouse}
                className="rounded-2xl bg-white/90 backdrop-blur-md border-2 border-[#7C4A2D]/40 p-6 space-y-5"
              >
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-semibold text-[#7C4A2D]">
                    Edit Property: {editingHouse.title}
                  </h2>
                  <button
                    type="button"
                    onClick={() => setEditingHouse(null)}
                    className="text-xs font-medium text-[#1B4332]/70 hover:text-[#1B4332]"
                  >
                    Cancel Edit
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div>
                    <label className="block text-xs font-medium mb-1">
                      Title
                    </label>
                    <input
                      type="text"
                      required
                      value={editForm.title}
                      onChange={(e) =>
                        setEditForm({ ...editForm, title: e.target.value })
                      }
                      className="w-full rounded-xl border border-[#1B4332]/20 bg-[#F6F4EF]/70 px-3 py-2 text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium mb-1">
                      City
                    </label>
                    <input
                      type="text"
                      required
                      value={editForm.city}
                      onChange={(e) =>
                        setEditForm({ ...editForm, city: e.target.value })
                      }
                      className="w-full rounded-xl border border-[#1B4332]/20 bg-[#F6F4EF]/70 px-3 py-2 text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium mb-1">
                      District
                    </label>
                    <input
                      type="text"
                      required
                      value={editForm.district}
                      onChange={(e) =>
                        setEditForm({ ...editForm, district: e.target.value })
                      }
                      className="w-full rounded-xl border border-[#1B4332]/20 bg-[#F6F4EF]/70 px-3 py-2 text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium mb-1">
                      Postal Code
                    </label>
                    <input
                      type="text"
                      value={editForm.postal_code}
                      onChange={(e) =>
                        setEditForm({
                          ...editForm,
                          postal_code: e.target.value,
                        })
                      }
                      className="w-full rounded-xl border border-[#1B4332]/20 bg-[#F6F4EF]/70 px-3 py-2 text-sm"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-xs font-medium mb-1">
                      Address
                    </label>
                    <input
                      type="text"
                      required
                      value={editForm.address}
                      onChange={(e) =>
                        setEditForm({ ...editForm, address: e.target.value })
                      }
                      className="w-full rounded-xl border border-[#1B4332]/20 bg-[#F6F4EF]/70 px-3 py-2 text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium mb-1">
                      Type
                    </label>
                    <select
                      value={editForm.property_type}
                      onChange={(e) =>
                        setEditForm({
                          ...editForm,
                          property_type: e.target.value,
                        })
                      }
                      className="w-full rounded-xl border border-[#1B4332]/20 bg-[#F6F4EF]/70 px-3 py-2 text-sm"
                    >
                      <option value="Apartment">Apartment</option>
                      <option value="Loft">Loft</option>
                      <option value="Studio">Studio</option>
                      <option value="House">House</option>
                      <option value="Villa">Villa</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-medium mb-1">
                      Price / Night ($)
                    </label>
                    <input
                      type="number"
                      min="1"
                      step="0.01"
                      required
                      value={editForm.price_per_night}
                      onChange={(e) =>
                        setEditForm({
                          ...editForm,
                          price_per_night: e.target.value,
                        })
                      }
                      className="w-full rounded-xl border border-[#1B4332]/20 bg-[#F6F4EF]/70 px-3 py-2 text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium mb-1">
                      Max Guests
                    </label>
                    <input
                      type="number"
                      min="1"
                      required
                      value={editForm.max_guests}
                      onChange={(e) =>
                        setEditForm({
                          ...editForm,
                          max_guests: e.target.value,
                        })
                      }
                      className="w-full rounded-xl border border-[#1B4332]/20 bg-[#F6F4EF]/70 px-3 py-2 text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium mb-1">
                      Area (sqm)
                    </label>
                    <input
                      type="number"
                      min="5"
                      required
                      value={editForm.area_sqm}
                      onChange={(e) =>
                        setEditForm({ ...editForm, area_sqm: e.target.value })
                      }
                      className="w-full rounded-xl border border-[#1B4332]/20 bg-[#F6F4EF]/70 px-3 py-2 text-sm"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-xs font-medium mb-1">
                      Image URL
                    </label>
                    <input
                      type="text"
                      value={editForm.main_image}
                      onChange={(e) =>
                        setEditForm({ ...editForm, main_image: e.target.value })
                      }
                      className="w-full rounded-xl border border-[#1B4332]/20 bg-[#F6F4EF]/70 px-3 py-2 text-sm"
                    />
                  </div>

                  <div className="sm:col-span-2 lg:col-span-4">
                    <label className="block text-xs font-medium mb-1">
                      Description
                    </label>
                    <textarea
                      rows={2}
                      required
                      value={editForm.description}
                      onChange={(e) =>
                        setEditForm({
                          ...editForm,
                          description: e.target.value,
                        })
                      }
                      className="w-full rounded-xl border border-[#1B4332]/20 bg-[#F6F4EF]/70 px-3 py-2 text-sm"
                    />
                  </div>
                </div>

                <div className="flex gap-3">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="px-5 py-2.5 rounded-xl bg-[#1B4332] text-[#F6F4EF] text-sm font-medium hover:opacity-95 disabled:opacity-50"
                  >
                    {submitting ? "Saving..." : "Save Changes"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingHouse(null)}
                    className="px-4 py-2.5 rounded-xl border border-[#1B4332]/20 text-sm font-medium"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}

            <div className="rounded-2xl bg-white/80 backdrop-blur-md border border-[#1B4332]/15 overflow-hidden">
              <div className="p-5 border-b border-[#1B4332]/10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <div>
                  <h2 className="text-lg font-semibold">
                    All Rooms & Properties
                  </h2>
                  <p className="text-xs text-[#1B4332]/70">
                    Showing {filteredHouses.length} of {houses.length}{" "}
                    properties
                  </p>
                </div>

                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search title, city, district, postal code..."
                  className="w-full sm:w-80 rounded-xl border border-[#1B4332]/20 bg-[#F6F4EF]/70 px-3.5 py-2 text-sm"
                />
              </div>

              <div className="divide-y divide-[#1B4332]/10">
                {filteredHouses.map((house) => (
                  <div
                    key={house.id}
                    className="p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 hover:bg-[#F6F4EF]/60"
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      {house.main_image && (
                        <img
                          src={house.main_image}
                          alt={house.title}
                          className="h-12 w-16 rounded-xl object-cover shrink-0 border border-[#1B4332]/15"
                        />
                      )}
                      <div className="min-w-0">
                        <p className="font-semibold truncate">{house.title}</p>
                        <p className="text-xs text-[#1B4332]/70 truncate">
                          #{house.id} · {house.city} · {house.district} (
                          {house.postal_code || "10115"}) ·{" "}
                          {house.property_type} · {house.max_guests} guests
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2.5 shrink-0">
                      <span className="font-bold text-[#7C4A2D] mr-2">
                        ${Number(house.price_per_night)} / night
                      </span>
                      <button
                        type="button"
                        disabled={submitting}
                        onClick={() => startEditingHouse(house)}
                        className="px-3 py-1.5 rounded-lg text-xs font-medium bg-[#1B4332]/12 text-[#1B4332] hover:bg-[#1B4332]/20"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        disabled={submitting}
                        onClick={() => handleDeleteHouse(house.id)}
                        className="px-3 py-1.5 rounded-lg text-xs font-medium bg-[#7C4A2D]/15 text-[#7C4A2D] hover:bg-[#7C4A2D]/25"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))}

                {filteredHouses.length === 0 && (
                  <div className="p-8 text-center text-sm text-[#1B4332]/70">
                    No matching properties found.
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {!loading && activeTab === "bookings" && (
          <div className="rounded-2xl bg-white/80 backdrop-blur-md border border-[#1B4332]/15 overflow-hidden">
            <div className="p-5 border-b border-[#1B4332]/10 flex items-center justify-between">
              <h2 className="text-lg font-semibold">All Bookings</h2>
              <span className="text-xs text-[#1B4332]/70">
                {bookings.length} records
              </span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-[#1B4332]/5 text-xs uppercase text-[#1B4332]/75">
                  <tr>
                    <th className="py-3 px-4">Code</th>
                    <th className="py-3 px-4">Guest</th>
                    <th className="py-3 px-4">Property</th>
                    <th className="py-3 px-4">Dates</th>
                    <th className="py-3 px-4">Total</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#1B4332]/10">
                  {bookings.map((booking) => (
                    <tr key={booking.id} className="hover:bg-[#F6F4EF]/60">
                      <td className="py-3 px-4 font-mono text-xs">
                        {booking.booking_code}
                      </td>
                      <td className="py-3 px-4">
                        <div className="font-medium">
                          {booking.user?.name || "Guest"}
                        </div>
                        <div className="text-xs text-[#1B4332]/65">
                          {booking.user?.email}
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        {booking.house?.title || `House #${booking.house_id}`}
                      </td>
                      <td className="py-3 px-4 text-xs">
                        {booking.check_in} → {booking.check_out}
                      </td>
                      <td className="py-3 px-4 font-semibold">
                        ${Number(booking.total_price).toLocaleString()}
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={`inline-block px-2.5 py-1 rounded-full text-xs font-medium ${
                            booking.status === "confirmed"
                              ? "bg-[#1B4332]/15 text-[#1B4332]"
                              : "bg-[#7C4A2D]/15 text-[#7C4A2D]"
                          }`}
                        >
                          {booking.status}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right space-x-2">
                        {booking.status === "confirmed" && (
                          <button
                            type="button"
                            disabled={submitting}
                            onClick={() => handleCancelBooking(booking.id)}
                            className="px-3 py-1 rounded-lg text-xs font-medium bg-[#7C4A2D]/15 text-[#7C4A2D] hover:bg-[#7C4A2D]/25"
                          >
                            Cancel
                          </button>
                        )}
                        <button
                          type="button"
                          disabled={submitting}
                          onClick={() => handleDeleteBooking(booking.id)}
                          className="px-3 py-1 rounded-lg text-xs font-medium border border-[#1B4332]/20 hover:bg-[#1B4332]/10"
                        >
                          Remove
                        </button>
                      </td>
                    </tr>
                  ))}
                  {bookings.length === 0 && (
                    <tr>
                      <td
                        colSpan={7}
                        className="py-8 text-center text-sm text-[#1B4332]/70"
                      >
                        No bookings found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {!loading && activeTab === "add-house" && (
          <form
            onSubmit={handleCreateHouse}
            className="rounded-2xl bg-white/80 backdrop-blur-md border border-[#1B4332]/15 p-6 space-y-5"
          >
            <h2 className="text-lg font-semibold">Add New Room / Property</h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-medium mb-1">Title</label>
                <input
                  type="text"
                  required
                  value={houseForm.title}
                  onChange={(e) =>
                    setHouseForm({ ...houseForm, title: e.target.value })
                  }
                  placeholder="Mitte Sunny Loft"
                  className="w-full rounded-xl border border-[#1B4332]/20 bg-[#F6F4EF]/60 px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-medium mb-1">City</label>
                <input
                  type="text"
                  required
                  value={houseForm.city}
                  onChange={(e) =>
                    setHouseForm({ ...houseForm, city: e.target.value })
                  }
                  placeholder="Berlin"
                  className="w-full rounded-xl border border-[#1B4332]/20 bg-[#F6F4EF]/60 px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-medium mb-1">
                  District
                </label>
                <input
                  type="text"
                  required
                  value={houseForm.district}
                  onChange={(e) =>
                    setHouseForm({ ...houseForm, district: e.target.value })
                  }
                  placeholder="Mitte"
                  className="w-full rounded-xl border border-[#1B4332]/20 bg-[#F6F4EF]/60 px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-medium mb-1">
                  Postal Code (Optional)
                </label>
                <input
                  type="text"
                  value={houseForm.postal_code}
                  onChange={(e) =>
                    setHouseForm({ ...houseForm, postal_code: e.target.value })
                  }
                  placeholder="10115"
                  className="w-full rounded-xl border border-[#1B4332]/20 bg-[#F6F4EF]/60 px-3 py-2 text-sm"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-medium mb-1">
                  Address
                </label>
                <input
                  type="text"
                  required
                  value={houseForm.address}
                  onChange={(e) =>
                    setHouseForm({ ...houseForm, address: e.target.value })
                  }
                  placeholder="Torstraße 112"
                  className="w-full rounded-xl border border-[#1B4332]/20 bg-[#F6F4EF]/60 px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-medium mb-1">Type</label>
                <select
                  value={houseForm.property_type}
                  onChange={(e) =>
                    setHouseForm({
                      ...houseForm,
                      property_type: e.target.value,
                    })
                  }
                  className="w-full rounded-xl border border-[#1B4332]/20 bg-[#F6F4EF]/60 px-3 py-2 text-sm"
                >
                  <option value="Apartment">Apartment</option>
                  <option value="Loft">Loft</option>
                  <option value="Studio">Studio</option>
                  <option value="House">House</option>
                  <option value="Villa">Villa</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium mb-1">
                  Price / Night ($)
                </label>
                <input
                  type="number"
                  min="1"
                  step="0.01"
                  required
                  value={houseForm.price_per_night}
                  onChange={(e) =>
                    setHouseForm({
                      ...houseForm,
                      price_per_night: e.target.value,
                    })
                  }
                  placeholder="120"
                  className="w-full rounded-xl border border-[#1B4332]/20 bg-[#F6F4EF]/60 px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-medium mb-1">
                  Max Guests
                </label>
                <input
                  type="number"
                  min="1"
                  required
                  value={houseForm.max_guests}
                  onChange={(e) =>
                    setHouseForm({ ...houseForm, max_guests: e.target.value })
                  }
                  className="w-full rounded-xl border border-[#1B4332]/20 bg-[#F6F4EF]/60 px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-medium mb-1">
                  Area (sqm)
                </label>
                <input
                  type="number"
                  min="5"
                  required
                  value={houseForm.area_sqm}
                  onChange={(e) =>
                    setHouseForm({ ...houseForm, area_sqm: e.target.value })
                  }
                  className="w-full rounded-xl border border-[#1B4332]/20 bg-[#F6F4EF]/60 px-3 py-2 text-sm"
                />
              </div>

              <div className="sm:col-span-2 lg:col-span-3">
                <label className="block text-xs font-medium mb-1">
                  Image URL (Optional)
                </label>
                <input
                  type="text"
                  value={houseForm.main_image}
                  onChange={(e) =>
                    setHouseForm({ ...houseForm, main_image: e.target.value })
                  }
                  placeholder="https://..."
                  className="w-full rounded-xl border border-[#1B4332]/20 bg-[#F6F4EF]/60 px-3 py-2 text-sm"
                />
              </div>

              <div className="sm:col-span-2 lg:col-span-3">
                <label className="block text-xs font-medium mb-1">
                  Description
                </label>
                <textarea
                  rows={3}
                  required
                  value={houseForm.description}
                  onChange={(e) =>
                    setHouseForm({ ...houseForm, description: e.target.value })
                  }
                  placeholder="Quiet apartment with natural light and fast Wi-Fi..."
                  className="w-full rounded-xl border border-[#1B4332]/20 bg-[#F6F4EF]/60 px-3 py-2 text-sm"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2.5 rounded-xl bg-[#1B4332] text-[#F6F4EF] text-sm font-medium hover:opacity-95 disabled:opacity-50"
            >
              {submitting ? "Saving..." : "Create Property"}
            </button>
          </form>
        )}

        {!loading && activeTab === "add-booking" && (
          <form
            onSubmit={handleCreateBooking}
            className="rounded-2xl bg-white/80 backdrop-blur-md border border-[#1B4332]/15 p-6 space-y-5 max-w-2xl"
          >
            <h2 className="text-lg font-semibold">Add Booking</h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium mb-1">
                  Property
                </label>
                <select
                  value={bookingForm.house_id}
                  onChange={(e) =>
                    setBookingForm({ ...bookingForm, house_id: e.target.value })
                  }
                  className="w-full rounded-xl border border-[#1B4332]/20 bg-[#F6F4EF]/60 px-3 py-2 text-sm"
                >
                  {houses.map((house) => (
                    <option key={house.id} value={house.id}>
                      {house.title} ({house.city}) - ${house.price_per_night}
                      /night
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium mb-1">
                  Check-in
                </label>
                <input
                  type="date"
                  required
                  value={bookingForm.check_in}
                  onChange={(e) =>
                    setBookingForm({ ...bookingForm, check_in: e.target.value })
                  }
                  className="w-full rounded-xl border border-[#1B4332]/20 bg-[#F6F4EF]/60 px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-medium mb-1">
                  Check-out
                </label>
                <input
                  type="date"
                  required
                  value={bookingForm.check_out}
                  onChange={(e) =>
                    setBookingForm({
                      ...bookingForm,
                      check_out: e.target.value,
                    })
                  }
                  className="w-full rounded-xl border border-[#1B4332]/20 bg-[#F6F4EF]/60 px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-medium mb-1">Guests</label>
                <input
                  type="number"
                  min="1"
                  required
                  value={bookingForm.guests}
                  onChange={(e) =>
                    setBookingForm({ ...bookingForm, guests: e.target.value })
                  }
                  className="w-full rounded-xl border border-[#1B4332]/20 bg-[#F6F4EF]/60 px-3 py-2 text-sm"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2.5 rounded-xl bg-[#1B4332] text-[#F6F4EF] text-sm font-medium hover:opacity-95 disabled:opacity-50"
            >
              {submitting ? "Creating..." : "Confirm Booking"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
