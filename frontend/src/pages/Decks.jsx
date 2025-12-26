//src/pages/Decks.jsx
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./Decks.css";

function Decks() {
  const [decks, setDecks] = useState([]);
  const [loading, setLoading] = useState(true);

  const [showForm, setShowForm] = useState(false);
  const [editingDeck, setEditingDeck] = useState(null);

  const [form, setForm] = useState({
    title: "",
    description: "",
    category: "",
  });

  const navigate = useNavigate();

  useEffect(() => {
    fetchDecks();
  }, []);

  const fetchDecks = async () => {
    try {
      const res = await fetch(
        "http://localhost:5000/api/decks/with-progress",
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        }
      );
      const data = await res.json();
      setDecks(data);
    } catch (err) {
      console.error("Failed to fetch decks", err);
    } finally {
      setLoading(false);
    }
  };

  const openCreate = () => {
    setEditingDeck(null);
    setForm({ title: "", description: "", category: "" });
    setShowForm(true);
  };

  const openEdit = (deck, e) => {
    e.stopPropagation();
    setEditingDeck(deck);
    setForm({
      title: deck.title,
      description: deck.description || "",
      category: deck.category || "",
    });
    setShowForm(true);
  };

  const submit = async e => {
    e.preventDefault();

    if (!form.title.trim()) {
      return alert("Deck title is required");
    }

    try {
      const url = editingDeck
        ? `http://localhost:5000/api/decks/${editingDeck.id}`
        : "http://localhost:5000/api/decks";

      const method = editingDeck ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
        body: JSON.stringify(form),
      });

      const data = await res.json();

      if (editingDeck) {
        setDecks(d =>
          d.map(deck => (deck.id === data.id ? { ...deck, ...data } : deck))
        );
      } else {
        setDecks(d => [data, ...d]);
      }

      setShowForm(false);
    } catch (err) {
      alert("Failed to save deck");
    }
  };

  if (loading) return <div className="decks-loading">Loading decks...</div>;

  return (
    <div className="decks-page">
      <div className="decks-header">
        <h1>Your Decks</h1>
        <button className="create-deck-btn" onClick={openCreate}>
          + Create Deck
        </button>
      </div>

      {showForm && (
        <div className="deck-modal">
          <form className="deck-form" onSubmit={submit}>
            <h2>{editingDeck ? "Edit Deck" : "Create Deck"}</h2>

            <input
              placeholder="Deck title"
              value={form.title}
              onChange={e => setForm({ ...form, title: e.target.value })}
            />

            <input
              placeholder="Description"
              value={form.description}
              onChange={e => setForm({ ...form, description: e.target.value })}
            />

            <input
              placeholder="Category"
              value={form.category}
              onChange={e => setForm({ ...form, category: e.target.value })}
            />

            <div className="deck-form-actions">
              <button type="submit">
                {editingDeck ? "Save Changes" : "Create"}
              </button>
              <button type="button" onClick={() => setShowForm(false)}>
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {decks.length === 0 ? (
        <p className="no-decks">No decks yet.</p>
      ) : (
        <div className="decks-grid">
          {decks.map(deck => (
            <div
              key={deck.id}
              className="deck-card"
              onClick={() => navigate(`/decks/${deck.id}`)}
            >
              <div className="deck-card-header">
                <h3>{deck.title}</h3>
                <button
                  className="edit-deck-btn"
                  onClick={e => openEdit(deck, e)}
                >
                  ✏️
                </button>
              </div>

              <p>{deck.description || "No description"}</p>

              <div className="progress-wrapper">
                <div className="progress-text">
                  {deck.mastered_words} / {deck.total_words} mastered
                </div>
                <div className="progress-bar">
                  <div
                    className="progress-fill"
                    style={{ width: `${deck.progress}%` }}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default Decks;
