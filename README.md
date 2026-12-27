# 📱 Social Media App

A full-stack social media app where people can create an account, share text and photos, and like and comment on each other's posts. Built for the 3W Full Stack Internship Assignment.

## 🔗 Live links
- **Website:** https://social-media-app-eight-sooty.vercel.app
- **API (public feed):** https://social-media-app-zvve.onrender.com/api/posts

> The backend runs on a free plan, so the first request may take about a minute.

## 🚀 How to use it
1. Open the website and click **Create an account**.
2. Write something, add a photo, or both, then click **Post**.
3. Like or comment on any post.
4. Use the **⋮** menu to edit or delete your own post.
5. Search by username, switch day/night mode, or open your profile circle to log out.

## ✨ Features
- Signup and login with email and password, with show/hide password
- Public feed with "Load more" pagination
- Text and image posts
- Likes and comments with usernames
- Edit post text; delete your own posts, comments or account
- Username search and night mode

## 🛠️ Tech stack
| Part | Technology | Hosted on |
|---|---|---|
| Frontend | React, Vite, React Router, CSS | Vercel |
| Backend | Node.js, Express | Render |
| Database | MongoDB, Mongoose | MongoDB Atlas |
| Security | JWT, bcrypt | |

## ⚙️ How it works
1. The React app sends requests to the Express API.
2. Login returns a token, which is sent with every protected action.
3. The API checks the token, then reads or writes data in MongoDB.

There are two collections: **users** (account details) and **posts** (content, with likes and comments stored inside each post).

## 📂 Project structure
```
backend/
  models/         User and Post schemas
  routes/         Login, signup and post APIs
  middleware/     Token check
  server.js       Starts the API
frontend/src/
  pages/          Login/signup and feed
  components/     Post card, composer, sidebar, theme toggle
  context/        Logged-in user
  api.js          Talks to the backend
```

## 💻 Run locally
Requires Node.js 20.19 or newer.

1. Copy `.env.example` to `.env` in both `backend` and `frontend`, then fill in the values.
2. Backend: `cd backend`, `npm install`, `npm run dev`
3. Frontend (second terminal): `cd frontend`, `npm install`, `npm run dev`
4. Open http://localhost:5173

## 🔒 Security
- Passwords are stored as bcrypt hashes.
- User identity comes from the login token.
- Secrets stay in environment variables and are not uploaded to GitHub.

## 📝 Note
Images are compressed and stored in MongoDB. A larger app should use an image hosting service.