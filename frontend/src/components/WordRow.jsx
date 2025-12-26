// src/components/WordRow.jsx
import { useState } from "react";

const API = "http://localhost:5000/api";

export default function WordRow({ word, deckId, onDelete, onUpdate }) {
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState(word);

  const save = async () => {
    const res = await fetch(`${API}/words/${deckId}/${word.id}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${localStorage.getItem("token")}`,
      },
      body: JSON.stringify(form),
    });

    const data = await res.json();
    onUpdate(data);
    setEditing(false);
  };

  const remove = async () => {
    if (!confirm("Delete this word?")) return;

    await fetch(`${API}/words/${deckId}/${word.id}`, {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${localStorage.getItem("token")}`,
      },
    });

    onDelete(word.id);
  };

  if (editing) {
    return (
      <div className="word-row edit">
        <input value={form.term} onChange={e => setForm({ ...form, term: e.target.value })} />
        <input value={form.definition} onChange={e => setForm({ ...form, definition: e.target.value })} />
        <button onClick={save}>Save</button>
        <button onClick={() => setEditing(false)}>Cancel</button>
      </div>
    );
  }

  return (
    <div className="word-row">
      <div>
        <strong>{word.term}</strong>
        <div className="word-def">{word.definition}</div>
      </div>
      <div className="word-actions">
        <button onClick={() => setEditing(true)}>Edit</button>
        <button className="danger" onClick={remove}>Delete</button>
      </div>
    </div>
  );
}
