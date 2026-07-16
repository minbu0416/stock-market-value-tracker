# Firebase hosting setup (Google Sign-In)

This app uses **Firebase Hosting** (website), **Google Sign-In** (who you are), and **Firestore** (private per-user portfolios). The public GitHub copy stays a blank template; each signed-in user gets their own data.

## 1. Create a Firebase project

1. Open [Firebase Console](https://console.firebase.google.com/) and create a project (Spark / free plan is fine).
2. Enable **Authentication** → Sign-in method → **Google** → Enable → Save.
3. Create a **Firestore** database (start in **production** mode). Then deploy the rules from this repo (step 4).
4. Add a **Web app** in Project settings → Your apps → `</>` Web.
5. Copy the `firebaseConfig` values into `static/firebase-config.js`.
6. Put your project id in `.firebaserc` (`default` field).

## 2. Authorized domains

In Authentication → Settings → Authorized domains, add:

- `localhost` (already there for local testing)
- Your Firebase Hosting domain, e.g. `YOUR_PROJECT_ID.web.app`
- Any custom domain you attach later

## 3. Install tools & deploy

```bash
npm install -g firebase-tools
firebase login
cd "c:\Users\minbu\Documents\Documents\Cursor\tmp\stock track"
firebase deploy
```

That deploys Hosting + Firestore rules. Your live URL will look like:

`https://YOUR_PROJECT_ID.web.app`

## 4. How privacy works

- Firestore rules only allow `portfolios/{userId}` to be read/written by that signed-in user.
- A friend who opens the same link signs in with **their** Google account and starts on a **blank** sheet.
- Your holdings never appear in the public GitHub repo (`portfolio.json` is gitignored).

## 5. Local preview (this machine)

With Flask (prices via local Yahoo proxy):

```bash
cd "c:\Users\minbu\Documents\Documents\Cursor\tmp"
.\.venv\Scripts\python.exe "stock track\app.py"
```

Open http://127.0.0.1:5055/

Until `firebase-config.js` is filled in, you will see the **login screen** with Google Sign-In disabled and a setup hint.

## 6. Migrating your existing local data

Your old local file is `portfolio.json`. After you sign in on the live site, paste those holdings into the blank sheet once (or ask the agent to add a one-time import helper).

## Notes

- **Refresh / Save** uses free Firestore reads/writes (not AI tokens).
- **Update today's prices** on Firebase Hosting uses Yahoo via a public CORS proxy when Flask is not available. Local Flask still uses `/api/prices` first.
- Do not commit a filled `firebase-config.js` if you prefer to keep project ids private; the web config is public by design, and security comes from Auth + Firestore rules.
