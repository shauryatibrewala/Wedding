# Shaurya & Shruti — Wedding Dashboard

A single-site wedding dashboard for Taj The Trees, Mumbai (30 Jan 2027), built from the event contract. No build step, no backend — pure HTML/CSS/JS, ready for GitHub Pages.

**Sections**
- **Countdown** to the wedding date
- **Schedule** — Sangeet Dinner, Wedding Lunch, Hitea, Dinner Buffet, with venue/timing/guest counts
- **Budget ledger** — the 5 contracted installments with a paid/due/overdue toggle and progress bar
- **Guest list / RSVP** — add guests, tag which side they're on, track RSVP status

Guest list and payment status are saved in the browser's `localStorage`, so they persist for you (and only you) between visits on the same device/browser. There's no server, so data isn't shared across devices — see "Notes & limitations" below if you outgrow this.

## Editing content

All editable data lives at the top of `js/app.js`:
- `WEDDING_DATE` — powers the countdown
- `SCHEDULE` — the array of event blocks
- `INSTALLMENTS` / `TOTAL_ESTIMATE` — the payment ledger

Colors and type live in `css/style.css` under `:root`.

## Deploying to GitHub Pages

1. Create a new repository on GitHub (e.g. `wedding-dashboard`), don't initialize it with a README.
2. From this folder, run:
   ```bash
   git init
   git add .
   git commit -m "Initial wedding dashboard"
   git branch -M main
   git remote add origin https://github.com/<your-username>/<your-repo>.git
   git push -u origin main
   ```
3. On GitHub: go to **Settings → Pages**. Under "Build and deployment", set **Source** to "Deploy from a branch", branch `main`, folder `/ (root)`. Save.
4. After a minute or two, your site will be live at `https://<your-username>.github.io/<your-repo>/`.

To update later, just edit files and:
```bash
git add .
git commit -m "Update guest list"
git push
```

## Notes & limitations

- `localStorage` is per-browser, per-device — it won't sync your guest list between your phone and laptop, and if you clear browser data you'll lose it. Good for a personal planning view; not a shared multi-user RSVP form.
- If you want guests to RSVP themselves online, or want the data synced across devices, you'd need a small backend (e.g. a free Google Form + Sheet, or a serverless database like Airtable/Supabase) — happy to help wire that up if useful.
