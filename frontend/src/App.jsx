import { useState } from "react";
import ExpertListing from "./pages/ExpertListing";
import ExpertDetail from "./pages/ExpertDetail";
import MyBookings from "./pages/MyBookings";
import "./App.css";

export default function App() {
  const [page, setPage] = useState("listing");
  const [selectedExpertId, setSelectedExpertId] = useState(null);

  const navigate = (to, expertId = null) => {
    setSelectedExpertId(expertId);
    setPage(to);
  };

  return (
    <div className="app">
      <nav className="navbar">
        <div className="nav-brand" onClick={() => navigate("listing")}>
          <span className="brand-icon">⚡</span> ExpertConnect
        </div>
        <div className="nav-links">
          <button
            className={`nav-btn ${page === "listing" ? "active" : ""}`}
            onClick={() => navigate("listing")}
          >
            Experts
          </button>
          <button
            className={`nav-btn ${page === "mybookings" ? "active" : ""}`}
            onClick={() => navigate("mybookings")}
          >
            My Bookings
          </button>
        </div>
      </nav>

      <main className="main-content">
        {page === "listing" && <ExpertListing navigate={navigate} />}
        {page === "detail" && (
          <ExpertDetail expertId={selectedExpertId} navigate={navigate} />
        )}
        {page === "mybookings" && <MyBookings />}
      </main>
    </div>
  );
}