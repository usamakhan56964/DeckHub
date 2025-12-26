//src/pages/Profile.jsx
import { useEffect, useState } from "react";
import api from "../api/api";
import { useTheme } from "../context/ThemeContext";
import "./Profile.css";

export default function Profile() {
  const [user, setUser] = useState(null);
  const [form, setForm] = useState({ name: "", email: "" });
  const { toggleTheme } = useTheme();

  useEffect(() => {
    api.get("/users/me").then(res => {
      setUser(res.data);
      setForm({ name: res.data.name, email: res.data.email });
    });
  }, []);

  const saveProfile = async () => {
    await api.put("/users/me", form);
    alert("Profile updated");
  };

  if (!user) return <p>Loading...</p>;

  return (
    <div className="profile-page">
      <h1>👤 Profile & Settings</h1>

      <section className="card">
        <h3>Account Info</h3>
        <input
          value={form.name}
          onChange={e => setForm({ ...form, name: e.target.value })}
          placeholder="Name"
        />
        <input
          value={form.email}
          onChange={e => setForm({ ...form, email: e.target.value })}
          placeholder="Email"
        />
        <button onClick={saveProfile}>Save</button>
      </section>

      <section className="card">
        <h3>Stats</h3>
        <p>Level: {user.level}</p>
        <p>Total XP: {user.total_xp}</p>
        <p>🔥 Streak: {user.streak}</p>
        <p>Joined: {new Date(user.created_at).toDateString()}</p>
      </section>

      <section className="card">
        <h3>Appearance</h3>
        <button onClick={toggleTheme}>Toggle Dark Mode</button>
      </section>
    </div>
  );
}
