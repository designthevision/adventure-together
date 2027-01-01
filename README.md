# Adventure Together

A tiny private app for logging shared activities, ratings, and a few conversation questions. v1 is a personal log: no in-app AI, no sharing, and no extra accounts.

This repository is public. Do not commit names, photos, activity history, or other personal data. Names belong in the database only, entered in the app or through the optional `SEED_PERSON_NAME` environment variable.

The app sends `noindex` headers and a `robots.txt` that disallows crawling.

## Local setup

1. Install Node.js 24 and npm.
2. Copy the example env file and fill in values:

```bash
cp .env.example .env.local
```

3. Install dependencies, apply migrations, and start the app:

```bash
npm install
npm run db:migrate
npm run dev
```

4. Open [http://localhost:3000](http://localhost:3000).

Useful scripts:

- `npm run typecheck`
- `npm run lint`
- `npm test`
- `npm run db:generate` after schema changes
- `npm run db:migrate` to apply SQL in `drizzle/`

## Environment variables

| Name | Required | Purpose |
| --- | --- | --- |
| `DATABASE_URL` | yes | Postgres connection string |
| `AUTH_SECRET` | yes | Auth.js secret (`openssl rand -base64 32`) |
| `AUTH_GITHUB_ID` | yes | GitHub OAuth client ID |
| `AUTH_GITHUB_SECRET` | yes | GitHub OAuth client secret |
| `ALLOWED_GITHUB_LOGIN` | yes | The only GitHub login that can sign in |
| `SEED_PERSON_NAME` | no | If the people table is empty, create this person as the default |

## Setup steps for Michael

Do these after reviewing the pull request. Do not merge until you are ready, and connect Vercel yourself.

### 1. Create a Neon free-plan database

1. Go to [https://console.neon.tech](https://console.neon.tech) and sign in.
2. Create a new project on the **Free** plan. Do not start a paid plan.
3. Copy the pooled or direct connection string. It should look like `postgresql://...neon.tech/...?sslmode=require`.
4. Keep that value for `DATABASE_URL`. Do not paste it into this repository.

### 2. Create a GitHub OAuth app

1. Open [https://github.com/settings/developers](https://github.com/settings/developers).
2. Click **OAuth Apps** → **New OAuth App**.
3. Fill in:
   - Application name: `Adventure Together`
   - Homepage URL: your future Vercel URL, or `http://localhost:3000` while testing locally
   - Authorization callback URL:
     - Local: `http://localhost:3000/api/auth/callback/github`
     - Production: `https://YOUR-VERCEL-DOMAIN/api/auth/callback/github`
4. Register the app, then copy the Client ID.
5. Generate a client secret and copy it once.

If you later add the Vercel URL, update the OAuth app homepage and callback to match.

### 3. Set environment variables in Vercel

After you import this GitHub repo into Vercel:

1. Open the project → **Settings** → **Environment Variables**.
2. Add these for Production (and Preview if you want preview deploys):
   - `DATABASE_URL` = the Neon connection string
   - `AUTH_SECRET` = a long random string from `openssl rand -base64 32`
   - `AUTH_GITHUB_ID` = the GitHub OAuth client ID
   - `AUTH_GITHUB_SECRET` = the GitHub OAuth client secret
   - `ALLOWED_GITHUB_LOGIN` = `designthevision`
   - Optional: `SEED_PERSON_NAME` = the default person's name. Leave this unset if you prefer to type the name in the app.
3. Save. Redeploy after changing env vars.

On Vercel, Auth.js also needs the deployment URL to be trusted. `trustHost` is enabled in the app. If sign-in fails with a host error, set `AUTH_URL` to `https://YOUR-VERCEL-DOMAIN`.

### 4. Run migrations

From your computer, with `DATABASE_URL` pointing at the Neon database:

```bash
npm install
npm run db:migrate
```

That creates `people`, `activities`, `activity_participants`, and `activity_answers`.

You can also run the same command against a local Postgres database while developing.

### 5. First use

1. Open the deployed app and sign in with GitHub as `designthevision`.
2. If you did not set `SEED_PERSON_NAME`, open **People** and add the default person.
3. Log an activity, answer any of the three questions, and use **Again tonight** the next evening.

## v1 features

- Log an activity with title, date, people, optional note, and a 3-face rating
- **Again tonight** repeats the last activity for today
- Timeline with a gentle consecutive-day streak
- Three post-activity questions, rotating by date
- **Copy prompt** copies a 14-day summary for an AI chat (clipboard only)
- Export JSON and Markdown

## Out of scope for v1

In-app AI suggestions, voice clips, sharing, and multiple user accounts.
