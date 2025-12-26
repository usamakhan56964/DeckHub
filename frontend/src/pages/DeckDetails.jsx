// src/pages/DeckDetails.jsx
import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import WordForm from "../components/WordForm";
import WordRow from "../components/WordRow";
import "./DeckDetails.css";

const API = "http://localhost:5000/api";

export default function DeckDetails() {
  const { deckId } = useParams();
  const [words, setWords] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`${API}/words/${deckId}`, {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("token")}`,
      },
    })
      .then(res => res.json())
      .then(data => {
        setWords(data);
        setLoading(false);
      });
  }, [deckId]);

  return (
    <div className="deck-details-page">
      <div className="deck-details-header">
        <h1>Deck Words</h1>
        <span>{words.length} words</span>
      </div>

      <WordForm deckId={deckId} onAdd={word => setWords(w => [...w, word])} />

      {loading ? (
        <p>Loading words...</p>
      ) : words.length === 0 ? (
        <div className="empty-words">No words added yet.</div>
      ) : (
        <div className="words-table">
          {words.map(word => (
            <WordRow
              key={word.id}
              word={word}
              deckId={deckId}
              onDelete={id => setWords(w => w.filter(x => x.id !== id))}
              onUpdate={updated =>
                setWords(w => w.map(x => (x.id === updated.id ? updated : x)))
              }
            />
          ))}
        </div>
      )}
    </div>
  );
}
