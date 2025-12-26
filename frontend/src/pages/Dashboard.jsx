// src/pages/Dashboard.jsx
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./Dashboard.css";

const API_URL = "http://localhost:5000/api";

export default function Dashboard() {
  const navigate = useNavigate();
  const token = localStorage.getItem("token");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [dueCount, setDueCount] = useState(0);
  const [mastered, setMastered] = useState(0);
  const [streak, setStreak] = useState(0);
  const [level, setLevel] = useState(1);
  const [xpToNext, setXpToNext] = useState(0);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const headers = {
          Authorization: `Bearer ${token}`,
        };

        const [reviewRes, progressRes] = await Promise.all([
          fetch(`${API_URL}/review/today`, { headers }),
          fetch(`${API_URL}/progress`, { headers }),
        ]);

        if (!reviewRes.ok || !progressRes.ok) {
          throw new Error("Failed to load dashboard data");
        }

        const reviewData = await reviewRes.json();
        const progressData = await progressRes.json();

        setDueCount(reviewData.length);
        setMastered(progressData.words_mastered);
        setStreak(progressData.streak);
        setLevel(progressData.level);
        setXpToNext(progressData.xp_to_next_level);

      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, [token]);

  if (loading) {
    return <div className="dashboard-loading">Loading dashboard...</div>;
  }

  if (error) {
    return <div className="dashboard-error">{error}</div>;
  }

  return (
    <div className="dashboard-container">
      <h1 className="dashboard-title">Your Learning Dashboard</h1>

      <div className="stats-grid">
        <StatCard
          title="Due Today"
          value={dueCount}
          subtitle="Words to review"
          accent="blue"
        />

        <StatCard
          title="Mastered"
          value={mastered}
          subtitle="Total words"
          accent="green"
        />

        <StatCard
          title="Streak"
          value={`${streak} 🔥`}
          subtitle="Days active"
          accent="orange"
        />
      </div>

      <div className="level-card">
        <div>
          <h3>Level {level}</h3>
          <p>{xpToNext} XP to next level</p>
        </div>

        <button
          className="review-button"
          onClick={() => navigate("/review")}
          disabled={dueCount === 0}
        >
          {dueCount > 0 ? "Start Review" : "No Reviews Due"}
        </button>
      </div>
    </div>
  );
}

function StatCard({ title, value, subtitle, accent }) {
  return (
    <div className={`stat-card ${accent}`}>
      <h2>{value}</h2>
      <p className="stat-title">{title}</p>
      <span className="stat-subtitle">{subtitle}</span>
    </div>
  );
}
