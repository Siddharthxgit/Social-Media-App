const jwt = require('jsonwebtoken');
const User = require('../models/User');

module.exports = async (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    req.user = jwt.verify(token, process.env.JWT_SECRET); // { id, username }
    if (!(await User.exists({ _id: req.user.id }))) throw new Error('Account deleted');
    next();
  } catch {
    res.status(401).json({ message: 'Please log in again' });
  }
};
