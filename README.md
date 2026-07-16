# Stock Market Value Tracker

Web portfolio tracker with **Google Sign-In**. Each user gets a private blank sheet; data is stored in Firebase (not in this repo).

## Use the live app

**https://portfolio-manager-21d62.web.app**

1. Sign in with Google  
2. Enter holdings on a blank sheet (or your existing cloud data if you’ve used it before)  
3. Save — data stays private to your Google account  

Friends can use the same link; they will not see your holdings.

## What is *not* in this repo

- Personal `portfolio.json` / holdings (gitignored)
- Anyone’s live cloud data (that lives in Firestore)

## Local development (optional)

1. Install Python 3 and create a venv; `pip install -r requirements.txt`
2. Run: `python app.py`
3. Open http://localhost:5055/

Firebase web config is in `static/firebase-config.js` (same project as the live site).

## Deploy (maintainers)

```bash
npm install -g firebase-tools
firebase login
firebase deploy --only hosting,firestore:rules
```

See `SETUP.md` for Firebase Console details.
