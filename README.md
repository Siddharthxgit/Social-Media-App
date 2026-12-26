# Mini Social Post App
React + Vite, Node + Express, MongoDB (two collections: users, posts).

## 1. Database
In MongoDB Atlas create a free cluster and a database user, allow 0.0.0.0/0 under Network Access (Render needs access), and copy the connection string.

## 2. Run locally (Node 20+)
    cd backend && cp .env.example .env    # fill in values
    npm install && npm run dev
    # second terminal
    cd frontend && cp .env.example .env
    npm install && npm run dev

## 3. Test
Sign up two accounts (use a private window). Post text, image, and both. Like, unlike, comment. Refresh. Test "Load more" with over 10 posts.

## 4. GitHub
Create an empty public repo, then from this folder:

    git init && git add . && git commit -m "Mini social app"
    git branch -M main && git remote add origin YOUR_REPO_URL && git push -u origin main

## 5. Deploy
- Render: New Web Service, root `backend`, build `npm install`, start `npm start`. Add MONGO_URI, JWT_SECRET, CLIENT_URL.
- Vercel: import repo, root `frontend`, add VITE_API_URL=https://YOUR-APP.onrender.com/api
- Set CLIENT_URL on Render to the Vercel URL (no trailing slash) and redeploy.

## Design notes
- Images are resized in the browser and stored with the post, so no image service is needed. For a larger app, use Cloudinary.
- Pagination is cursor based (`?before=<lastPostId>`), so new posts don't cause duplicates.
