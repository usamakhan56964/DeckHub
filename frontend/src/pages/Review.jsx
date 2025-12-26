// src/pages/Review.jsx
import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router-dom";
import "./Review.css";

const API_URL = "http://localhost:5000/api";

export default function Review() {
  const navigate = useNavigate();
  const token = localStorage.getItem("token");

  const [queue, setQueue] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [showBack, setShowBack] = useState(false);
  const [loading, setLoading] = useState(true);
  const [completed, setCompleted] = useState(false);

  const currentCard = queue[currentIndex];

  useEffect(() => {
    const fetchQueue = async () => {
      const res = await fetch(`${API_URL}/review/today`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      const data = await res.json();
      setQueue(data);
      setLoading(false);
    };

    fetchQueue();
  }, [token]);

  const handleAnswer = async (result) => {
    if (!currentCard) return;

    await fetch(`${API_URL}/review/${currentCard.word_id}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ result }),
    });

    setShowBack(false);

    if (currentIndex + 1 < queue.length) {
      setCurrentIndex((prev) => prev + 1);
    } else {
      setCompleted(true);
    }
  };

  const playPronunciation = () => {
    if (currentCard.pronunciation_url) {
      new Audio(currentCard.pronunciation_url).play();
    } else {
      const utterance = new SpeechSynthesisUtterance(currentCard.term);
      speechSynthesis.speak(utterance);
    }
  };

  if (loading) {
    return <div className="review-loading">Loading review…</div>;
  }

  if (completed) {
    return (
      <div className="review-complete">
        <h1>🎉 Review Complete!</h1>
        <p>You reviewed {queue.length} words.</p>
        <button onClick={() => navigate("/dashboard")}>
          Back to Dashboard
        </button>
      </div>
    );
  }

  if (!currentCard) {
    return <div className="review-empty">No reviews due 🎉</div>;
  }

  return (
    <div className="review-container">
      <div className="review-progress">
        {currentIndex + 1} / {queue.length}
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={currentCard.word_id + showBack}
          className="flashcard"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -30 }}
          transition={{ duration: 0.3 }}
          onClick={() => setShowBack(!showBack)}
        >
          {!showBack ? (
            <div className="card-front">
              <h2>{currentCard.term}</h2>
              <span className="pos">{currentCard.part_of_speech}</span>
            </div>
          ) : (
            <div className="card-back">
              <p className="definition">{currentCard.definition}</p>
              <p className="example">
                “{currentCard.example_sentence}”
              </p>
              <button
                className="pronounce-btn"
                onClick={(e) => {
                  e.stopPropagation();
                  playPronunciation();
                }}
              >
                🔊 Pronounce
              </button>
            </div>
          )}
        </motion.div>
      </AnimatePresence>

      <div className="review-actions">
        <button
          className="forgot"
          onClick={() => handleAnswer("incorrect")}
        >
          Forgot
        </button>
        <button
          className="remembered"
          onClick={() => handleAnswer("correct")}
        >
          Remembered
        </button>
      </div>
    </div>
  );
}
