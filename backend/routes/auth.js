const router = require('express').Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Post = require('../models/Post');
const auth = require('../middleware/auth');

const session = (user) => {
  const data = { id: user.id, username: user.username };
  return { user: data, token: jwt.sign(data, process.env.JWT_SECRET, { expiresIn: '7d' }) };
};

router.post('/signup', async (req, res) => {
  try {
    const username = String(req.body.username || '').trim();
    const email = String(req.body.email || '').trim().toLowerCase();
    const password = String(req.body.password || '');
    if (!username || !/^\S+@\S+\.\S+$/.test(email) || password.length < 8)
      return res.status(400).json({ message: 'Enter a username, a valid email and 8+ character password' });
    const user = await User.create({ username, email, password: await bcrypt.hash(password, 10) });
    res.status(201).json(session(user));
  } catch (err) {
    const taken = err.code === 11000;
    res.status(taken ? 409 : 500).json({ message: taken ? 'Email already registered' : 'Signup failed' });
  }
});

router.post('/login', async (req, res) => {
  try {
    const user = await User.findOne({ email: String(req.body.email || '').trim().toLowerCase() });
    if (!user || !(await bcrypt.compare(String(req.body.password || ''), user.password)))
      return res.status(401).json({ message: 'Wrong email or password' });
    res.json(session(user));
  } catch {
    res.status(500).json({ message: 'Login failed' });
  }
});

router.delete('/me', auth, async (req, res) => {
  try {
    const userId = req.user.id;
    const user = await User.findById(userId);
    if (!(await bcrypt.compare(String(req.body?.password || ''), user.password)))
      return res.status(403).json({ message: 'Wrong password' });
    await Post.deleteMany({ 'author.userId': userId });
    await Post.updateMany({}, { $pull: { likes: { userId }, comments: { userId } } });
    await user.deleteOne(); // last, so a failed attempt can be retried
    res.json({ message: 'Account deleted' });
  } catch {
    res.status(500).json({ message: 'Could not delete account' });
  }
});

module.exports = router;
