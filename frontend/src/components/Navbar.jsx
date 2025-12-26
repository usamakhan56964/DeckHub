// src/components/Navbar.jsx
import { Link, useNavigate } from "react-router-dom";
import "./Navbar.css";

function Navbar() {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/"); // back to login
  };

  return (
    <nav className="navbar">
      {/* Left side links */}
      <div className="navbar-links">
        <Link to="/dashboard">Dashboard</Link>
        <Link to="/review">Review</Link>
        <Link to="/decks">Decks</Link>
        <Link to="/analytics">Analytics</Link>
        <Link to="/leaderboard">Leaderboards</Link>
        <Link to="/profile">Profile</Link>
      </div>

      {/* Right side logout */}
      <button className="navbar-logout" onClick={handleLogout}>
        Logout
      </button>
    </nav>
  );
}

export default Navbar;
