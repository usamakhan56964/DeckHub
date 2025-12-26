const express = require('express');
const router = express.Router();
const pool = require('../db');
const authenticateToken = require('../Middleware/authMiddleware');
const bcrypt = require('bcrypt');

// ==============================
// GET CURRENT USER PROFILE
// ==============================
router.get('/me', authenticateToken, async (req, res) => {
  try {
    const result = await pool.query(
      `
      SELECT
        id,
        name,
        email,
        level,
        total_xp,
        streak,
        theme,
        created_at
      FROM users
      WHERE id = $1
      `,
      [req.user.id]
    );

    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ==============================
// UPDATE NAME & EMAIL
// ==============================
router.put('/me', authenticateToken, async (req, res) => {
  try {
    const { name, email } = req.body;

    const result = await pool.query(
      `
      UPDATE users
      SET name = $1,
          email = $2
      WHERE id = $3
      RETURNING id, name, email
      `,
      [name, email, req.user.id]
    );

    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ==============================
// CHANGE PASSWORD
// ==============================
router.put('/password', authenticateToken, async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    const userResult = await pool.query(
      `SELECT password FROM users WHERE id = $1`,
      [req.user.id]
    );

    const valid = await bcrypt.compare(
      currentPassword,
      userResult.rows[0].password
    );

    if (!valid) {
      return res.status(400).json({ error: 'Incorrect current password' });
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);

    await pool.query(
      `
      UPDATE users
      SET password = $1
      WHERE id = $2
      `,
      [hashedPassword, req.user.id]
    );

    res.json({ message: 'Password updated successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ==============================
// UPDATE THEME (LIGHT / DARK)
// ==============================
router.put('/theme', authenticateToken, async (req, res) => {
  try {
    const { theme } = req.body;

    if (!['light', 'dark'].includes(theme)) {
      return res.status(400).json({ error: 'Invalid theme' });
    }

    await pool.query(
      `UPDATE users
      SET theme = $1
      WHERE id = $2
      `,
      [theme, req.user.id]
    );

    res.json({ theme });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
