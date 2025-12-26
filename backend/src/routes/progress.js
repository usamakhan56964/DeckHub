const express = require('express');
const router = express.Router();
const pool = require('../db');
const authenticateToken = require('../Middleware/authMiddleware');

const XP_PER_LEVEL = 500;

// GET /api/progress
router.get('/', authenticateToken, async (req, res) => {
  try {
    // 1️⃣ User core stats
    const userResult = await pool.query(
      `
      SELECT total_xp, level, streak
      FROM users
      WHERE id = $1
      `,
      [req.user.id]
    );

    const { total_xp, level, streak } = userResult.rows[0];

    // 2️⃣ Review analytics
    const reviewStats = await pool.query(
      `
      SELECT
        COUNT(*) AS total_words,
        COUNT(*) FILTER (WHERE interval_level >= 5) AS words_mastered,
        COALESCE(AVG(success_rate), 0) AS avg_accuracy
      FROM review_logs
      WHERE user_id = $1
      `,
      [req.user.id]
    );

    const {
      total_words,
      words_mastered,
      avg_accuracy
    } = reviewStats.rows[0];

    const accuracy = Math.round(avg_accuracy * 100);
    const xpToNextLevel = XP_PER_LEVEL - (total_xp % XP_PER_LEVEL);

    res.json({
      accuracy,
      words_mastered: Number(words_mastered),
      total_words: Number(total_words),
      streak,
      total_xp,
      level,
      xp_to_next_level: xpToNextLevel
    });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


// GET /api/leaderboard
router.get('/leaderboard', async (req, res) => {
  const limit = Math.min(parseInt(req.query.limit) || 10, 50);
  const sortBy = req.query.sort === 'streak' ? 'streak' : 'total_xp';

  try {
    const result = await pool.query(
      `
      SELECT name, total_xp, streak, level
      FROM users
      ORDER BY ${sortBy} DESC
      LIMIT $1
      `,
      [limit]
    );

    res.json(result.rows);

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


module.exports = router;
