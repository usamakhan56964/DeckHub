// src/App.jsx
import { BrowserRouter as Router, Routes, Route, useLocation } from "react-router-dom";
import Login from "./forms/Login";
import Register from "./forms/Register";
import Navbar from "./components/Navbar";

// Placeholder pages
import Dashboard from "./pages/Dashboard";
import Review from "./pages/Review";
import Decks from "./pages/Decks";
import DeckDetails from "./pages/DeckDetails";
import Analytics from "./pages/AnalyticsPage";
import Leaderboard from "./pages/LeaderboardPage";
import Profile from "./pages/Profile";

function Layout({ children }) {
  const location = useLocation();
  const hideNavbar = location.pathname === "/" || location.pathname === "/register";

  return (
    <>
      {!hideNavbar && <Navbar />}
      {children}
    </>
  );
}

function App() {
  return (
    <Router>
      <Layout>
        <Routes>
          {/* Auth */}
          <Route path="/" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* App Pages */}
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/review" element={<Review />} />
          <Route path="/decks" element={<Decks />} />
          <Route path="/decks/:deckId" element={<DeckDetails />} />
          <Route path="/analytics" element={<Analytics />} />
          <Route path="/leaderboard" element={<Leaderboard />} />
          <Route path="/profile" element={<Profile />} />
        </Routes>
      </Layout>
    </Router>
  );
}

export default App;

