import { useState, useEffect } from "react";
import { io } from "socket.io-client";

const API = process.env.REACT_APP_API_URL || "http://localhost:5000";

const groupByDate = (slots) => {
  return slots.reduce((acc, slot) => {
    if (!acc[slot.date]) acc[slot.date] = [];
    acc[slot.date].push(slot);
    return acc;
  }, {});
};

const formatDate = (dateStr) => {
  const d = new Date(dateStr + "T00:00:00");
  return d.toLocaleDateString("en-IN", {
    weekday: "short", day: "numeric", month: "short",
  });
};

export default function ExpertDetail({ expertId, navigate }) {
  const [expert, setExpert] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selected, setSelected] = useState({ date: null, time: null });
  const [form, setForm] = useState({ name: "", email: "", phone: "", notes: "" });
  const [formError, setFormError] = useState("");
  const [success, setSuccess] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const fetchExpert = async () => {
      setLoading(true);
      setError("");
      try {
        const res = await fetch(`${API}/experts/${expertId}`);
        if (!res.ok) throw new Error("Expert not found");
        const data = await res.json();
        setExpert(data);
      } catch (err) {
        setError("Failed to load expert details.");
      } finally {
        setLoading(false);
      }
    };
    fetchExpert();

    const socket = io(API);
    socket.on("slotBooked", ({ expertId: eid, date, timeSlot }) => {
      if (eid !== expertId) return;
      setExpert((prev) => {
        if (!prev) return prev;
        return {
          ...prev,
          availableSlots: prev.availableSlots.map((s) =>
            s.date === date && s.time === timeSlot ? { ...s, isBooked: true } : s
          ),
        };
      });
      setSelected((prev) =>
        prev.date === date && prev.time === timeSlot ? { date: null, time: null } : prev
      );
    });

    return () => socket.disconnect();
  }, [expertId]);

  const handleSlotClick = (date, time, isBooked) => {
    if (isBooked) return;
    setSelected({ date, time });
    setFormError("");
    setSuccess("");
  };

  const handleChange = (e) => {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async () => {
    const { name, email, phone } = form;
    if (!selected.date || !selected.time) return setFormError("Please select a time slot.");
    if (!name.trim()) return setFormError("Name is required.");
    if (!email.trim() || !/^\S+@\S+\.\S+$/.test(email)) return setFormError("Valid email is required.");
    if (!phone.trim()) return setFormError("Phone is required.");

    setSubmitting(true);
    setFormError("");
    setSuccess("");

    try {
      const res = await fetch(`${API}/bookings`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          expertId,
          name: form.name,
          email: form.email,
          phone: form.phone,
          date: selected.date,
          timeSlot: selected.time,
          notes: form.notes,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Booking failed");
      setSuccess("🎉 Booking confirmed! Check My Bookings to see your session.");
      setSelected({ date: null, time: null });
      setForm({ name: "", email: "", phone: "", notes: "" });
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const initials = (name) => name.split(" ").map((n) => n[0]).join("").toUpperCase();

  if (loading) return <div className="loading"><div className="spinner" /><p>Loading...</p></div>;
  if (error) return <div className="alert alert-error">{error}</div>;
  if (!expert) return null;

  const grouped = groupByDate(expert.availableSlots || []);

  return (
    <div>
      <button className="back-btn" onClick={() => navigate("listing")}>← Back to Experts</button>

      <div className="detail-header">
        <div className="detail-avatar">{initials(expert.name)}</div>
        <div className="detail-info">
          <h1>{expert.name}</h1>
          <span className="expert-category">{expert.category}</span>
          <div className="detail-meta">
            <span className="expert-rating">★ {expert.rating.toFixed(1)}</span>
            <span>{expert.experience} years experience</span>
          </div>
          {expert.bio && <p className="expert-bio" style={{ marginTop: "0.5rem" }}>{expert.bio}</p>}
        </div>
      </div>

      <div className="slots-section">
        <h2>Available Slots <span style={{ fontSize: "0.8rem", color: "var(--accent3)", fontWeight: 400 }}>(updates in real-time)</span></h2>
        {Object.keys(grouped).length === 0 && <p className="empty">No available slots.</p>}
        {Object.entries(grouped).map(([date, slots]) => (
          <div key={date} className="date-group">
            <div className="date-label">{formatDate(date)}</div>
            <div className="slots-row">
              {slots.map((slot) => (
                <button
                  key={slot.time}
                  className={`slot-btn 
                    ${slot.isBooked ? "booked" : ""} 
                    ${selected.date === date && selected.time === slot.time ? "selected" : ""}`}
                  onClick={() => handleSlotClick(date, slot.time, slot.isBooked)}
                >
                  {slot.isBooked ? `${slot.time} ✗` : slot.time}
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div className="booking-section">
        <h2>Book a Session</h2>
        {selected.date && (
          <div className="alert alert-success" style={{ marginBottom: "1rem" }}>
            Selected: {formatDate(selected.date)} at {selected.time}
          </div>
        )}
        {formError && <div className="alert alert-error">{formError}</div>}
        {success && <div className="alert alert-success">{success}</div>}

        <div className="form-grid">
          <div className="form-group">
            <label className="form-label">Full Name *</label>
            <input className="form-input" name="name" value={form.name} onChange={handleChange} placeholder="Your name" />
          </div>
          <div className="form-group">
            <label className="form-label">Email *</label>
            <input className="form-input" name="email" type="email" value={form.email} onChange={handleChange} placeholder="you@example.com" />
          </div>
          <div className="form-group">
            <label className="form-label">Phone *</label>
            <input className="form-input" name="phone" value={form.phone} onChange={handleChange} placeholder="+91 9999999999" />
          </div>
          <div className="form-group">
            <label className="form-label">Date & Time</label>
            <input className="form-input" value={selected.date ? `${selected.date} at ${selected.time}` : ""} readOnly placeholder="Select a slot above" />
          </div>
          <div className="form-group full">
            <label className="form-label">Notes (optional)</label>
            <textarea className="form-textarea" name="notes" value={form.notes} onChange={handleChange} placeholder="Topics you'd like to discuss..." />
          </div>
        </div>
        <button className="submit-btn" onClick={handleSubmit} disabled={submitting}>
          {submitting ? "Booking..." : "Confirm Booking"}
        </button>
      </div>
    </div>
  );
}