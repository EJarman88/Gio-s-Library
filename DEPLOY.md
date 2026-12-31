# Going live: Gio's Library

The website lives on GitHub Pages. The accounts, library cards, scores and live rooms live in a Cloudflare Worker. Until you do the steps below, the site runs in **preview mode** (no login, no live rooms), so nothing breaks.

## One-time setup (about 20 minutes)

1. **Make this repo private.** Settings > General > Danger zone > Change visibility. (GitHub Pages still works on a private repo on a paid plan. If Pages is unavailable, keep it public but never put secrets in it. The secrets below live only in Cloudflare.)
2. **Create the database.** On a computer with Node installed, open a terminal in the `worker` folder:
   - `npm install`
   - `npx wrangler login`
   - `npx wrangler d1 create gio-library`
   - Paste the `database_id` it prints into `worker/wrangler.toml`.
   - `npx wrangler d1 execute gio-library --remote --file=schema.sql`
3. **Set the two secrets** (pick long random values; keep the admin key in your password manager):
   - `npx wrangler secret put ADMIN_KEY`
   - `npx wrangler secret put TOKEN_SECRET`
4. **Deploy the Worker:** `npx wrangler deploy`. It prints an address like `https://gio-library-api.YOURNAME.workers.dev`.
5. **Point the site at it.** Edit `config.js` and set `api` to that address. Commit and push.
6. **Turn on the site.** Settings > Pages > Source = **GitHub Actions**. The next push publishes it.
7. If your Pages address is not `https://ejarman88.github.io`, update `ALLOWED_ORIGIN` in `wrangler.toml` and run `npx wrangler deploy` again.

## Using it

- **Admin page:** `/admin/` on your site. Log in with the admin key. Add household members, approve card requests, renew guest cards, reset PINs, unlock, revoke.
- **Guests:** open the site, tap **Request a card**, enter a nickname, PIN, sponsor and how they know you. You approve it in the admin page. Then they log in and see their library card.
- **Card renewal:** guest cards last 90 days. Sixteen days or so out, the admin page shows "days left" and the guest sees a reminder. A sponsor or admin taps **Renew 90 days** to confirm they are still welcome. Expired cards cannot log in until renewed.
- **Kids and parents:** you create these in the admin page. They do not expire. Ten wrong PINs lock the account until an admin unlocks it.

## What this first version does not do yet

- No voice, no recordings, no real kid data until we have reviewed it together.
- The admin key is a stopgap until the TutorHub login is connected.
- Static files (the pages, books list, games) are public by nature. Never put private data in them. Anything private must be fetched from the Worker after login.
- Scores are checked against a maximum per game, but a determined person calling the API directly could still post a high score.

- Optional cloned voice for Story Time: add secrets `CARTESIA_API_KEY` and `CARTESIA_VOICE_ID` to the `gio-library-api` Worker.
