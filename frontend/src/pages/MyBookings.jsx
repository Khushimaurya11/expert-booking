import { useState } from "react";

const API = process.env.REACT_APP_API_URL || "http://localhost:5000";

const statusClass = (s) => ({
  pending: "status-pending",
  confirmed: "status-confirmed",
  completed: "status-completed",
}[s] || "");

const formatDate = (dateStr) => {
  const d = new Date(dateStr + "T00:00:00");
  return d.toLocaleDateString("en-IN", {
    weekday: "short", day: "numeric", month: "short", year: "numeric",
  });
};

export default function MyBookings() {
  const [email, setEmail] = useState("");
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [searched, setSearched] = useState(false);

  const fetchBookings = async () => {
    if (!email.trim() || !/^\S+@\S+\.\S+$/.test(email)) {
      setError("Please enter a valid email address.");
      return;
    }
    setLoading(true);
    setError("");
    setSearched(true);
    try {
      const res = await fetch(`${API}/bookings?email=${encodeURIComponent(email)}`);
      if (!res.ok) throw new Error("Failed to fetch");
      const data = await res.json();
      setBookings(data);
    } catch (err) {
      setError("Could not load bookings. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h1 className="page-title">My Bookings</h1>
      <div className="email-form">
        <input
          className="search-input"
          type="email"
          placeholder="Enter your email to see bookings"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && fetchBookings()}
        />
        <button
          className="submit-btn"
          style={{ width: "auto", marginTop: 0 }}
          onClick={fetchBookings}
        >
          Find Bookings
        </button>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {loading && <div className="loading"><div className="spinner" /><p>Loading...</p></div>}

      {!loading && searched && bookings.length === 0 && !error && (
        <div className="empty">No bookings found for this email.</div>
      )}

      {!loading && bookings.length > 0 && (
        <div className="bookings-list">
          {bookings.map((b) => (
            <div key={b._id} className="booking-card">
              <div className="booking-info">
                <h3>{b.expertId?.name || "Expert"} — {b.expertId?.category || ""}</h3>
                <p>{formatDate(b.date)} at {b.timeSlot}</p>
                {b.notes && <p style={{ marginTop: "0.3rem" }}>Notes: {b.notes}</p>}
              </div>
              <span className={`status-badge ${statusClass(b.status)}`}>
                {b.status}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}