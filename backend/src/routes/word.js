const express = require('express');
const router = express.Router();
const pool = require('../db');
const authenticateToken = require('../Middleware/authMiddleware');


// Get words in deck
router.get('/:deckId', authenticateToken, async (req, res) => {
  try {
    const { deckId } = req.params;

    const deckCheck = await pool.query(
      `SELECT id FROM decks WHERE id = $1 AND owner_id = $2`,
      [deckId, req.user.id]
    );
    if (deckCheck.rows.length === 0) return res.status(403).json({ error: 'Not your deck' });

    const result = await pool.query(
      `SELECT * FROM words WHERE deck_id = $1`,
      [deckId]
    );

    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Edit word
router.put('/:deckId/:wordId', authenticateToken, async (req, res) => {
  try {
    const { deckId, wordId } = req.params;
    const { term, definition, example_sentence, part_of_speech, pronunciation_url } = req.body;

    const deckCheck = await pool.query(
      `SELECT id FROM decks WHERE id = $1 AND owner_id = $2`,
      [deckId, req.user.id]
    );
    if (deckCheck.rows.length === 0) return res.status(403).json({ error: 'Not your deck' });

    const result = await pool.query(
      `UPDATE words
       SET term = $1, definition = $2, example_sentence = $3, part_of_speech = $4, pronunciation_url = $5
       WHERE id = $6 AND deck_id = $7
       RETURNING *`,
      [term, definition, example_sentence, part_of_speech, pronunciation_url, wordId, deckId]
    );

    if (result.rows.length === 0) return res.status(404).json({ error: 'Word not found' });
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Delete word
router.delete('/:deckId/:wordId', authenticateToken, async (req, res) => {
  try {
    const { deckId, wordId } = req.params;

    const deckCheck = await pool.query(
      `SELECT id FROM decks WHERE id = $1 AND owner_id = $2`,
      [deckId, req.user.id]
    );
    if (deckCheck.rows.length === 0) return res.status(403).json({ error: 'Not your deck' });

    const result = await pool.query(
      `DELETE FROM words WHERE id = $1 AND deck_id = $2 RETURNING *`,
      [wordId, deckId]
    );

    if (result.rows.length === 0) return res.status(404).json({ error: 'Word not found' });
    res.json({ message: 'Word deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


// Add word to deck
router.post('/:deckId', authenticateToken, async (req, res) => {
  console.log('🔥 ADD WORD ROUTE HIT');

  try {
    const { deckId } = req.params;
    const { term, definition, example_sentence, part_of_speech, pronunciation_url } = req.body;

    const deckCheck = await pool.query(
      `SELECT id FROM decks WHERE id = $1 AND owner_id = $2`,
      [deckId, req.user.id]
    );
    if (deckCheck.rows.length === 0) return res.status(403).json({ error: 'Not your deck' });

    // Insert word
    const wordResult = await pool.query(
      `INSERT INTO words (deck_id, term, definition, example_sentence, part_of_speech, pronunciation_url)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
      [deckId, term, definition, example_sentence, part_of_speech, pronunciation_url]
    );

    const word = wordResult.rows[0];

    // 🔥 Create review log
    await pool.query(
      `INSERT INTO review_logs (user_id, word_id, interval_level, next_review_date)
       VALUES ($1, $2, 1, NOW() + INTERVAL '1 day')`,
      [req.user.id, word.id]
    );
    console.log('🔥 REVIEW LOG INSERT ATTEMPTED');

    res.status(201).json(word);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
  

});

module.exports = router;
