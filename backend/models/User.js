const { Schema, model } = require('mongoose');

module.exports = model('User', new Schema({
  username: { type: String, required: true, trim: true, maxlength: 30 },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true }, // bcrypt hash
}, { timestamps: true }));
