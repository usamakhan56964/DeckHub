const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

// Auth routes
const authRoutes = require('./src/routes/auth');
app.use('/api/auth', authRoutes);

const usersRoutes = require('./src/routes/users');
app.use('/api/users', usersRoutes);

const deckRoutes = require('./src/routes/deck');
app.use('/api/decks', deckRoutes);

const wordRoutes = require('./src/routes/word');
app.use('/api/words', wordRoutes);

const reviewRoutes = require('./src/routes/review');
app.use('/api/review', reviewRoutes);

const progressRoutes = require('./src/routes/progress');
app.use('/api/progress', progressRoutes);



// Example protected route
const authenticateToken = require('./src/Middleware/authMiddleware');
app.get('/api/protected', authenticateToken, (req, res) => {
  res.json({ message: `Hello user ${req.user.id}, you accessed a protected route!` });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
