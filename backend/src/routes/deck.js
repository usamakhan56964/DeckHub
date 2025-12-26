const express = require('express');
const router = express.Router();
const pool = require('../db');
const authenticateToken = require('../Middleware/authMiddleware');

// Create deck
router.post('/', authenticateToken, async (req, res) => {
  try {
    const { title, description, category } = req.body;
    const ownerId = req.user.id;

    const result = await pool.query(
      `INSERT INTO decks (title, description, category, owner_id)
       VALUES ($1, $2, $3, $4) RETURNING *`,
      [title, description, category, ownerId]
    );

    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get user decks
router.get('/', authenticateToken, async (req, res) => {
  try {
    const ownerId = req.user.id;
    const result = await pool.query(
      `SELECT * FROM decks WHERE owner_id = $1`,
      [ownerId]
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Update deck
router.put('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const { title, description, category } = req.body;
    const ownerId = req.user.id;

    const result = await pool.query(
      `UPDATE decks
       SET title = $1, description = $2, category = $3
       WHERE id = $4 AND owner_id = $5
       RETURNING *`,
      [title, description, category, id, ownerId]
    );

    if (result.rows.length === 0) return res.status(404).json({ error: 'Deck not found' });
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Delete deck
router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const ownerId = req.user.id;

    const result = await pool.query(
      `DELETE FROM decks WHERE id = $1 AND owner_id = $2 RETURNING *`,
      [id, ownerId]
    );

    if (result.rows.length === 0) return res.status(404).json({ error: 'Deck not found' });
    res.json({ message: 'Deck deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/decks/with-progress
router.get('/with-progress', authenticateToken, async (req, res) => {
  try {
    const result = await pool.query(
      `
      SELECT
        d.id,
        d.title,
        d.description,
        d.category,
        COUNT(w.id) AS total_words,
        COUNT(w.id) FILTER (WHERE rl.interval_level >= 5) AS mastered_words
      FROM decks d
      LEFT JOIN words w ON w.deck_id = d.id
      LEFT JOIN review_logs rl
        ON rl.word_id = w.id
       AND rl.user_id = $1
      WHERE d.owner_id = $1
      GROUP BY d.id
      ORDER BY d.created_at DESC
      `,
      [req.user.id]
    );

    res.json(
      result.rows.map(deck => ({
        ...deck,
        progress:
          deck.total_words === '0'
            ? 0
            : Math.round((deck.mastered_words / deck.total_words) * 100)
      }))
    );
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


module.exports = router;
