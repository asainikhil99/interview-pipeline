# Interview Pipeline Dashboard

A React app to track your interview pipeline. Reads and writes `pipeline.json` directly in this GitHub repo.

## Setup

### 1. Clone this repo
```bash
git clone https://github.com/asainikhil99/interview-pipeline.git
cd interview-pipeline
npm install
```

### 2. Add pipeline.json to the repo root
The app reads from `pipeline.json` in the root of this repo. Your existing file from Drive can be copied here.

### 3. Deploy to GitHub Pages
```bash
npm run deploy
```
This builds the app and pushes it to the `gh-pages` branch automatically.

Then go to: **Settings → Pages → Source: gh-pages branch** in your GitHub repo.

Your app will be live at: `https://asainikhil99.github.io/interview-pipeline`

### 4. Set your GitHub token in the app
1. Go to [github.com/settings/tokens](https://github.com/settings/tokens)
2. Generate a new token (classic) with **repo** scope
3. Open the app → click **settings** → paste your token
4. Token is stored in your browser's localStorage only

## How it works

- **Board view**: Kanban-style lanes — Interview, Screening, Submitted, Waiting, Closed
- **Add role**: Fill the form → saves directly to `pipeline.json` via GitHub API
- **Edit role**: Click edit on any card → updates existing entry (matched by `id` or company name)
- **History**: Every status/notes change is automatically logged with date

## Local dev
```bash
npm start
```

## pipeline.json format
```json
{
  "last_updated": "2026-04-29",
  "roles": [
    {
      "id": "google",
      "company": "Google",
      "role": "Senior ML Engineer",
      "recruiter": "Jim Joseph",
      "status": "Moving Forward",
      "stage": "Availability Sent",
      "next_action": "Prep for Round 1",
      "next_date": "2026-05-05T13:00:00",
      "priority": "High",
      "notes": "Round 1 scheduled May 5 @ 1 PM",
      "link": null,
      "history": [
        { "date": "2026-04-20", "event": "Phone screen passed." }
      ]
    }
  ]
}
```
