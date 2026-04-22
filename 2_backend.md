// FILE: backend/package.json
{
  "name": "placement-backend",
  "version": "1.0.0",
  "main": "server.js",
  "scripts": {
    "start": "node server.js",
    "dev": "nodemon server.js"
  },
  "dependencies": {
    "bcryptjs": "^2.4.3",
    "cors": "^2.8.5",
    "dotenv": "^16.3.1",
    "express": "^4.18.2",
    "jsonwebtoken": "^9.0.2",
    "mongoose": "^7.5.0"
  },
  "devDependencies": {
    "nodemon": "^3.0.1"
  }
}

// FILE: backend/server.js
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');

const authRoutes = require('./routes/authRoutes');
const problemRoutes = require('./routes/problemRoutes');
const userRoutes = require('./routes/userRoutes');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/problems', problemRoutes);
app.use('/api/users', userRoutes);

const PORT = process.env.PORT || 5000;

connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
});

// FILE: backend/config/db.js
const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/placementDB');
    console.log('MongoDB connected successfully');
  } catch (error) {
    console.error('MongoDB connection failed:', error.message);
    process.exit(1);
  }
};
module.exports = connectDB;

// FILE: backend/models/User.js
const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  credits: { type: Number, default: 0 },
  totalSolved: { type: Number, default: 0 }
}, { timestamps: true });

module.exports = mongoose.model('User', userSchema);

// FILE: backend/models/Problem.js
const mongoose = require('mongoose');

const problemSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String, required: true },
  difficulty: { type: String, enum: ['Easy', 'Medium', 'Hard'], required: true },
  tags: [{ type: String }],
  companies: [{ type: String }],
  testCases: [{ input: String, expectedOutput: String }]
}, { timestamps: true });

module.exports = mongoose.model('Problem', problemSchema);

// FILE: backend/models/Submission.js
const mongoose = require('mongoose');

const submissionSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  problemId: { type: mongoose.Schema.Types.ObjectId, ref: 'Problem', required: true },
  status: { type: String, enum: ['Accepted', 'Wrong Answer', 'Time Limit Exceeded'], required: true },
  timeSpent: { type: Number, default: 0 }, // in seconds
  date: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Submission', submissionSchema);

// FILE: backend/models/Streak.js
const mongoose = require('mongoose');

const streakSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  currentStreak: { type: Number, default: 0 },
  lastActiveDate: { type: Date, default: null }
});

module.exports = mongoose.model('Streak', streakSchema);

// FILE: backend/models/Transaction.js
const mongoose = require('mongoose');

const transactionSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  amount: { type: Number, required: true },
  reason: { type: String, required: true },
  date: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Transaction', transactionSchema);

// FILE: backend/middleware/auth.js
const jwt = require('jsonwebtoken');

module.exports = (req, res, next) => {
  const token = req.header('Authorization');
  if (!token) return res.status(401).json({ msg: 'No token, authorization denied' });

  try {
    const decoded = jwt.verify(token.split(" ")[1], process.env.JWT_SECRET || 'secretcode');
    req.user = decoded.userId;
    next();
  } catch (error) {
    res.status(401).json({ msg: 'Token is not valid' });
  }
};

// FILE: backend/services/rewardService.js
const User = require('../models/User');
const Transaction = require('../models/Transaction');

exports.grantCredits = async (userId, amount, reason) => {
  const user = await User.findById(userId);
  if (user) {
    user.credits += amount;
    await user.save();

    await Transaction.create({
      userId,
      amount,
      reason
    });
  }
};

// FILE: backend/services/streakService.js
const Streak = require('../models/Streak');
const { grantCredits } = require('./rewardService');

exports.updateStreak = async (userId) => {
  let streak = await Streak.findOne({ userId });
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  if (!streak) {
    streak = await Streak.create({ userId, currentStreak: 1, lastActiveDate: today });
    return;
  }

  const lastActive = new Date(streak.lastActiveDate);
  lastActive.setHours(0, 0, 0, 0);

  const diffDays = Math.floor((today - lastActive) / (1000 * 60 * 60 * 24));

  if (diffDays === 1) {
    // Consecutive day
    streak.currentStreak += 1;
    streak.lastActiveDate = today;
    
    // Rewards logic
    if (streak.currentStreak === 7) await grantCredits(userId, 50, '7-Day Streak Bonus');
    if (streak.currentStreak === 30) await grantCredits(userId, 200, '30-Day Streak Bonus');
    
  } else if (diffDays > 1) {
    // Streak broken
    streak.currentStreak = 1;
    streak.lastActiveDate = today;
  }
  
  await streak.save();
};

// FILE: backend/controllers/authController.js
const User = require('../models/User');
const Streak = require('../models/Streak');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

exports.register = async (req, res) => {
  const { username, email, password } = req.body;
  try {
    const existingUser = await User.findOne({ email });
    if (existingUser) return res.status(400).json({ msg: 'User already exists' });

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await User.create({ username, email, password: hashedPassword });
    
    // Initialize streak
    await Streak.create({ userId: user._id });

    res.status(201).json({ msg: 'User registered successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.login = async (req, res) => {
  const { email, password } = req.body;
  try {
    const user = await User.findOne({ email });
    if (!user) return res.status(404).json({ msg: 'User not found' });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ msg: 'Invalid credentials' });

    const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET || 'secretcode', { expiresIn: '7d' });
    res.json({ token, user: { id: user._id, username: user.username, email: user.email, credits: user.credits } });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// FILE: backend/routes/authRoutes.js
const express = require('express');
const router = express.Router();
const { register, login } = require('../controllers/authController');

router.post('/register', register);
router.post('/login', login);

module.exports = router;

// FILE: backend/controllers/problemController.js
const Problem = require('../models/Problem');
const Submission = require('../models/Submission');
const User = require('../models/User');
const { updateStreak } = require('../services/streakService');

exports.getProblems = async (req, res) => {
  try {
    const problems = await Problem.find().select('-testCases');
    res.json(problems);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getProblemById = async (req, res) => {
  try {
    const problem = await Problem.findById(req.params.id);
    if (!problem) return res.status(404).json({ msg: 'Problem not found' });
    res.json(problem);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.submitSolution = async (req, res) => {
  const { problemId, status, timeSpent } = req.body;
  const userId = req.user;
  
  try {
    await Submission.create({ userId, problemId, status, timeSpent });
    
    if (status === 'Accepted') {
      const user = await User.findById(userId);
      user.totalSolved += 1;
      await user.save();
      
      await updateStreak(userId);
    }
    
    res.json({ msg: 'Submission recorded successfully', status });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// FILE: backend/routes/problemRoutes.js
const express = require('express');
const router = express.Router();
const { getProblems, getProblemById, submitSolution } = require('../controllers/problemController');
const auth = require('../middleware/auth');

router.get('/', getProblems);
router.get('/:id', getProblemById);
router.post('/submit', auth, submitSolution);

module.exports = router;

// FILE: backend/controllers/userController.js
const User = require('../models/User');
const Streak = require('../models/Streak');

exports.getDashboardData = async (req, res) => {
  try {
    const user = await User.findById(req.user).select('-password');
    const streak = await Streak.findOne({ userId: req.user });
    
    res.json({
      user,
      streak: streak ? streak.currentStreak : 0
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// FILE: backend/routes/userRoutes.js
const express = require('express');
const router = express.Router();
const { getDashboardData } = require('../controllers/userController');
const auth = require('../middleware/auth');

router.get('/dashboard', auth, getDashboardData);

module.exports = router;
