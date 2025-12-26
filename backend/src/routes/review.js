const express = require('express');
const router = express.Router();
const pool = require('../db');
const authenticateToken = require('../Middleware/authMiddleware');

// GET /api/review/today
router.get('/today', authenticateToken, async (req, res) => {
  try {
    const result = await pool.query(
      `
      SELECT
      rl.id AS review_id,
      rl.word_id,
      rl.interval_level,
      rl.success_rate,
      w.term,
      w.part_of_speech,
      w.definition,
      w.example_sentence,
      w.pronunciation_url,
      d.id AS deck_id,
      d.title AS deck_title
      FROM review_logs rl
      JOIN words w ON rl.word_id = w.id
      JOIN decks d ON w.deck_id = d.id
      WHERE rl.user_id = $1
        AND rl.next_review_date <= NOW()
      ORDER BY rl.next_review_date ASC
      `,
      [req.user.id]
    );

    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


const {
  calculateNextReview,
  calculateSuccessRate
} = require('../services/spacedRepetitionService');


// POST /api/review/:wordId
router.post('/:wordId', authenticateToken, async (req, res) => {
  const { wordId } = req.params;
  const { result } = req.body;

  if (!['correct', 'incorrect'].includes(result)) {
    return res.status(400).json({ error: 'Invalid result value' });
  }

  try {
    // 1️⃣ Fetch review log
    const reviewResult = await pool.query(
      `
      SELECT * FROM review_logs
      WHERE user_id = $1 AND word_id = $2
      `,
      [req.user.id, wordId]
    );

    if (reviewResult.rows.length === 0) {
      return res.status(404).json({ error: 'Review log not found' });
    }

    const review = reviewResult.rows[0];

    // 2️⃣ Calculate spaced repetition updates
    const { newInterval, nextReviewDate } =
      calculateNextReview(review.interval_level, result);

    const newSuccessRate =
      calculateSuccessRate(review.success_rate, result);

    // 3️⃣ Update review log
    await pool.query(
      `
      UPDATE review_logs
      SET
        interval_level = $1,
        next_review_date = $2,
        last_reviewed = NOW(),
        success_rate = $3
      WHERE id = $4
      `,
      [newInterval, nextReviewDate, newSuccessRate, review.id]
    );

    // ============================
    // 🎯 XP & LEVEL SYSTEM
    // ============================

    const XP_PER_CORRECT = 10;
    const XP_PER_LEVEL = 500;

    if (result === 'correct') {
      const userResult = await pool.query(
        `SELECT total_xp, level FROM users WHERE id = $1`,
        [req.user.id]
      );

      let { total_xp, level } = userResult.rows[0];

      total_xp += XP_PER_CORRECT;
      const newLevel = Math.floor(total_xp / XP_PER_LEVEL) + 1;

      await pool.query(
        `
        UPDATE users
        SET total_xp = $1,
            level = $2
        WHERE id = $3
        `,
        [total_xp, newLevel, req.user.id]
      );
    }

    // ============================
    // 🔥 STREAK LOGIC
    // ============================

    const today = new Date().toISOString().split('T')[0];

    const streakResult = await pool.query(
      `
      SELECT streak, last_active_date
      FROM users
      WHERE id = $1
      `,
      [req.user.id]
    );

    let { streak, last_active_date } = streakResult.rows[0];

    if (!last_active_date) {
      streak = 1;
    } else {
      const lastDate = new Date(last_active_date);
      const diffDays =
        (new Date(today) - lastDate) / (1000 * 60 * 60 * 24);

      if (diffDays === 1) {
        streak += 1;
      } else if (diffDays > 1) {
        streak = 1;
      }
      // diffDays === 0 → no change
    }

    await pool.query(
      `
      UPDATE users
      SET streak = $1,
          last_active_date = $2
      WHERE id = $3
      `,
      [streak, today, req.user.id]
    );

    // 4️⃣ Response
    res.json({
      message: 'Review recorded',
      interval_level: newInterval,
      next_review_date: nextReviewDate,
      success_rate: newSuccessRate
    });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});




module.exports = router;
