const router = require("express").Router();
const { isValidObjectId } = require("mongoose");
const Post = require("../models/Post");
const auth = require("../middleware/auth");

const PAGE = 10;
// Express 4 does not catch async errors, so wrap each handler.
const safe = (fn) => (req, res) =>
  fn(req, res).catch(() =>
    res.status(500).json({ message: "Something went wrong" }),
  );
const me = (req) => ({ userId: req.user.id, username: req.user.username });
const clean = (value) => (typeof value === "string" ? value.trim() : "");
const send = (res, post) =>
  post ? res.json(post) : res.status(404).json({ message: "Post not found" });

// Public feed, newest first
// Public feed, newest first. ?user=name filters by author.
router.get('/', safe(async (req, res) => {
  const { before } = req.query;
  const user = clean(req.query.user).slice(0, 30);
  const filter = before && isValidObjectId(before) ? { _id: { $lt: before } } : {};
  if (user) filter['author.username'] = new RegExp(user.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
  const found = await Post.find(filter).sort({ _id: -1 }).limit(PAGE + 1).lean();
  res.json({ posts: found.slice(0, PAGE), hasMore: found.length > PAGE });
}));

router.post(
  "/",
  auth,
  safe(async (req, res) => {
    const text = clean(req.body.text);
    const image = clean(req.body.image);
    if (!text && !image)
      return res.status(400).json({ message: "Add text or an image" });
    if (image && !/^data:image\/(jpeg|png|webp);base64,/.test(image))
      return res.status(400).json({ message: "Unsupported image" });
    if (text.length > 2000)
      return res.status(400).json({ message: "Post is too long" });
    res.status(201).json(await Post.create({ author: me(req), text, image }));
  }),
);

router.param("id", (req, res, next, id) =>
  isValidObjectId(id) ? next() : send(res, null),
);

// Toggle like
router.post(
  "/:id/like",
  auth,
  safe(async (req, res) => {
    const { id } = req.params;
    const userId = req.user.id;
    const unliked = await Post.findOneAndUpdate(
      { _id: id, "likes.userId": userId },
      { $pull: { likes: { userId } } },
      { new: true },
    );
    if (unliked) return res.json(unliked);
    send(
      res,
      await Post.findOneAndUpdate(
        { _id: id, "likes.userId": { $ne: userId } },
        { $push: { likes: me(req) } },
        { new: true },
      ),
    );
  }),
);

router.post(
  "/:id/comments",
  auth,
  safe(async (req, res) => {
    const text = clean(req.body.text);
    if (!text || text.length > 500)
      return res
        .status(400)
        .json({ message: "Comment must be 1-500 characters" });
    send(
      res,
      await Post.findByIdAndUpdate(
        req.params.id,
        { $push: { comments: { ...me(req), text } } },
        { new: true },
      ),
    );
  }),
);

// Delete own post
router.delete(
  "/:id",
  auth,
  safe(async (req, res) => {
    const post = await Post.findOneAndDelete({
      _id: req.params.id,
      "author.userId": req.user.id,
    });
    send(res, post);
  }),
);

// Delete own comment on any post
router.delete(
  "/:id/comments/:commentId",
  auth,
  safe(async (req, res) => {
    const { id, commentId } = req.params;
    if (!isValidObjectId(commentId)) return send(res, null);
    send(
      res,
      await Post.findOneAndUpdate(
        {
          _id: id,
          comments: { $elemMatch: { _id: commentId, userId: req.user.id } },
        },
        { $pull: { comments: { _id: commentId } } },
        { new: true },
      ),
    );
  }),
);

// Edit the text of your own post
router.patch('/:id', auth, safe(async (req, res) => {
  const text = clean(req.body.text);
  if (text.length > 2000) return res.status(400).json({ message: 'Post is too long' });
  const post = await Post.findOne({ _id: req.params.id, 'author.userId': req.user.id });
  if (!post) return send(res, null);
  if (!text && !post.image) return res.status(400).json({ message: 'Post cannot be empty' });
  post.text = text;
  await post.save();
  res.json(post);
}));

module.exports = router;
