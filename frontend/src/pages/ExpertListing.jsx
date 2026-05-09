import { useState, useEffect, useCallback } from "react";

const API = process.env.REACT_APP_API_URL || "http://localhost:5000";
const CATEGORIES = ["All", "Finance", "Technology", "Marketing", "Legal", "Health"];

export default function ExpertListing({ navigate }) {
  const [experts, setExperts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const fetchExperts = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const params = new URLSearchParams({ page, limit: 9 });
      if (search) params.append("search", search);
      if (category && category !== "All") params.append("category", category);
      const res = await fetch(`${API}/experts?${params}`);
      if (!res.ok) throw new Error("Failed to fetch experts");
      const data = await res.json();
      setExperts(data.experts);
      setTotalPages(data.pages);
    } catch (err) {
      setError("Could not load experts. Is the backend running?");
    } finally {
      setLoading(false);
    }
  }, [search, category, page]);

  useEffect(() => {
    const timer = setTimeout(fetchExperts, 300);
    return () => clearTimeout(timer);
  }, [fetchExperts]);

  const handleSearch = (e) => { setSearch(e.target.value); setPage(1); };
  const handleCategory = (e) => { setCategory(e.target.value); setPage(1); };
  const initials = (name) => name.split(" ").map((n) => n[0]).join("").toUpperCase();

  return (
    <div>
      <h1 className="page-title">Find an Expert</h1>
      <div className="filters-row">
        <input
          className="search-input"
          type="text"
          placeholder="Search by name..."
          value={search}
          onChange={handleSearch}
        />
        <select className="filter-select" value={category} onChange={handleCategory}>
          {CATEGORIES.map((c) => (
            <option key={c} value={c === "All" ? "" : c}>{c}</option>
          ))}
        </select>
      </div>

      {loading && (
        <div className="loading">
          <div className="spinner" />
          <p>Loading experts...</p>
        </div>
      )}
      {error && !loading && <div className="alert alert-error">{error}</div>}
      {!loading && !error && experts.length === 0 && (
        <div className="empty">No experts found.</div>
      )}

      {!loading && !error && (
        <div className="experts-grid">
          {experts.map((expert) => (
            <div
              key={expert._id}
              className="expert-card"
              onClick={() => navigate("detail", expert._id)}
            >
              <div className="expert-avatar">{initials(expert.name)}</div>
              <div className="expert-name">{expert.name}</div>
              <span className="expert-category">{expert.category}</span>
              <div className="expert-meta">
                <span className="expert-rating">★ {expert.rating.toFixed(1)}</span>
                <span>{expert.experience} yrs exp</span>
              </div>
              {expert.bio && <p className="expert-bio">{expert.bio}</p>}
            </div>
          ))}
        </div>
      )}

      {totalPages > 1 && (
        <div className="pagination">
          <button className="page-btn" onClick={() => setPage((p) => p - 1)} disabled={page === 1}>
            ← Prev
          </button>
          {Array.from({ length: totalPages }, (_, i) => (
            <button
              key={i + 1}
              className={`page-btn ${page === i + 1 ? "active" : ""}`}
              onClick={() => setPage(i + 1)}
            >
              {i + 1}
            </button>
          ))}
          <button className="page-btn" onClick={() => setPage((p) => p + 1)} disabled={page === totalPages}>
            Next →
          </button>
        </div>
      )}
    </div>
  );
}