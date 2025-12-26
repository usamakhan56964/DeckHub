// src/components/WordForm.jsx
import { useState } from "react";

const API = "http://localhost:5000/api";

export default function WordForm({ deckId, onAdd }) {
  const [form, setForm] = useState({
    term: "",
    definition: "",
    example_sentence: "",
    part_of_speech: "",
    pronunciation_url: "",
  });

  const submit = async e => {
    e.preventDefault();

    if (!form.term || !form.definition) {
      return alert("Term and definition are required");
    }

    const res = await fetch(`${API}/words/${deckId}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${localStorage.getItem("token")}`,
      },
      body: JSON.stringify(form),
    });

    if (!res.ok) {
      return alert("Word already exists in this deck");
    }

    const data = await res.json();
    onAdd(data);
    setForm({
      term: "",
      definition: "",
      example_sentence: "",
      part_of_speech: "",
      pronunciation_url: "",
    });
  };

  return (
    <form className="word-form" onSubmit={submit}>
      <input placeholder="Word" value={form.term}
        onChange={e => setForm({ ...form, term: e.target.value })} />
      <input placeholder="Definition" value={form.definition}
        onChange={e => setForm({ ...form, definition: e.target.value })} />
      <input placeholder="Example sentence" value={form.example_sentence}
        onChange={e => setForm({ ...form, example_sentence: e.target.value })} />
      <input placeholder="Part of speech" value={form.part_of_speech}
        onChange={e => setForm({ ...form, part_of_speech: e.target.value })} />
      <input placeholder="Pronunciation URL" value={form.pronunciation_url}
        onChange={e => setForm({ ...form, pronunciation_url: e.target.value })} />
      <button>Add Word</button>
    </form>
  );
}
