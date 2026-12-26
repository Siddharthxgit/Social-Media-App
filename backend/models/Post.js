const { Schema, model } = require('mongoose');

// Likes and comments are embedded, keeping the app to two collections.
const person = { userId: { type: String, required: true }, username: { type: String, required: true } };

module.exports = model('Post', new Schema({
  author: person,
  text: { type: String, trim: true, maxlength: 2000, default: '' },
  image: { type: String, default: '' },
  likes: [new Schema(person, { _id: false })],
  comments: [new Schema({ ...person, text: { type: String, required: true, maxlength: 500 } }, { timestamps: true })],
}, { timestamps: true }));
