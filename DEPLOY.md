# Deploying to Vercel

1. **GitHub:** push the project to a public repository. Check that `.env.local` and `node_modules` are not in it.
2. **MongoDB Atlas:** create a free cluster and a database user. Under Network Access allow `0.0.0.0/0` (Vercel has no fixed IP, so use a strong password). Copy the connection string.
3. **Vercel:** Add New Project and import the repository (framework: Next.js).
4. **Environment variables:** add `MONGODB_URI`, `MONGODB_DB`, `JWT_SECRET` and `NEXT_PUBLIC_SITE_URL`.
5. **Blob:** in the project's Storage tab create a **public** Blob store and connect it. Check that `BLOB_READ_WRITE_TOKEN` appears in the variables.
6. **Deploy.** Redeploy after any change to variables.
7. **Seed once** from your computer: put the Atlas values and a strong `SEED_PASSWORD` in `.env.local`, then `npm run seed`. This wipes the four collections, so never run it on data you want.

## Test after deploying
- [ ] Home, Play, Leaderboard and About load
- [ ] Sign up, log out, log in
- [ ] Play a run and see the score and rank
- [ ] Upload an avatar and edit the bio
- [ ] Delete one of your scores
- [ ] Worker: flag and unflag a score, add a pinned announcement
- [ ] Admin: ban and unban a user, edit a game setting
- [ ] A normal user opening `/admin` sees the 403 page
- [ ] Night mode survives a reload
- [ ] Try it on a real phone
