# My 2027 Vision Board

An interactive planner with a daily dashboard, editable habit and goal widgets, workout analytics, a calendar and downloadable Weekly Pulse cards. Built with JavaScript, Canvas, Supabase Auth and Postgres. The production build runs as a static Cloudflare Pages site.

![Dashboard with sample entries](docs/dashboard.jpg)

## Deploy from this repository

### 1. Supabase

1. Open [New project](https://supabase.com/dashboard/new). Use a dedicated **Free** project. Generate a database password and save it in your password manager. It is never needed in the frontend.
2. Open **SQL Editor → New query**. Copy all of [supabase/setup.sql](supabase/setup.sql), paste it into the editor and press **Run** once. The script creates the table and owner-only access policies. A success message with no rows is expected.
3. Click **Connect** and copy your project URL and publishable key. Use the form `https://your-ref.supabase.co` and the new key starting with `sb_publishable_`. Do not paste a database password, secret or service-role key into this project.
4. In **Authentication**, ensure email/password signup is enabled. For initial owner testing, keep email confirmation enabled and sign up using the email on your Supabase team. The built-in mail service is restricted. See the public signup options below.

### 2. Cloudflare Pages

1. Open [Cloudflare](https://dash.cloudflare.com/). Go to **Workers & Pages → Create application → Pages → Connect to Git** or **Import an existing Git repository**. Choose Pages, not a Worker.
2. Authorize the GitHub integration for only **heyUtkarshJaiswal/vision-board-2027**. Pick the repository and begin setup. A private repo works.
3. Use these settings. Add the variables before saving.

| Setting | Value |
|---|---|
| Production branch | main |
| Framework preset | None |
| Build command | npm run build |
| Build output directory | dist |
| Root directory | Leave at the repository root |
| NODE_VERSION | 24 |
| SUPABASE_URL | Your project URL |
| SUPABASE_PUBLISHABLE_KEY | Your sb_publishable_ key |

4. Select **Save and Deploy**. Copy the production HTTPS address ending in `.pages.dev`. If a build ran before you added the variables, retry the deployment. Keep previews disabled or use a separate test database for previews.
5. In **Supabase → Authentication → URL Configuration**, set **Site URL** to that production address. Allow the exact production root URL with trailing slash as a redirect destination. Save.
6. Register and test with a second device. Share your Pages address with users. Keeping the source repository private does not make the website private.

### 3. Choose how to handle public signups

Supabase's default mailer restricts recipients to project team members. Before inviting others, either configure a custom SMTP provider with a suitable free allowance and keep **Confirm email** on, or choose **Authentication → Sign In / Providers → Email → Confirm email** off for a small, unverified demonstration. Turning confirmation off means a person can register an address without proving ownership. This option requires a dedicated project and should not be used to identify people or grant privileges. The app only keys data to the authenticated user ID. It does not implement password reset. For wider release, use verified email, abuse protection and a tested recovery flow.

### 4. Use your own board

- Choose **Classic** for the travel and internship preset. New accounts can select **Custom** and name their two goals, add daily habits and use separate streak cards. Switch layouts via **Customize board**.
- In v12, open **… → Back up** in your original browser. On the new site, sign in, choose **… → Restore**, select your private JSON and confirm. Restore replaces that account's current board. No data or credentials from the former SQLite server are imported automatically.
- On iPhone, sign in using Safari. Tap **Share → Add to Home Screen**, turn on **Open as Web App** if offered and tap **Add**. Launch the icon and sign in again if asked. Internet access is required.
- Wait for **Synced** before switching devices. The app checks for newer revisions every 15 seconds and on focus. Leave the active field to receive edits. Conflicts prompt you to save a backup before reloading. Back up regularly.

## Local development

Use Node.js 24 and run the following from the project directory. Replace the example values with the two public values from Supabase.

```sh
npm ci
npm test
SUPABASE_URL=https://your-ref.supabase.co SUPABASE_PUBLISHABLE_KEY=sb_publishable_REPLACE_ME npm run build
npx serve dist
```

The included test runs the SQL policies in PGlite with simulated Supabase roles. It does not contact your project. Cloudflare Pages serves /board from board.html. Do not use a file URL. The build rejects missing config and non-publishable keys.

## Limits and launch checks

- [Cloudflare static requests](https://developers.cloudflare.com/pages/functions/pricing/) are free. [Supabase Free](https://supabase.com/pricing) has quotas and can pause inactive projects. This setup uses no paid disk, Worker or always-on Node server. Leave paid upgrades off.
- Check that two distinct users cannot see each other's data, test sign-out on shared devices and review your [Supabase security settings](https://supabase.com/docs/guides/security/production-checklist). Sessions are stored by the Supabase browser client. Project administrators can access records. This is not end-to-end encrypted. Publish a privacy notice and deletion contact before inviting users.
- This project adapts a supplied planner. Verify redistribution rights before publishing source or launching publicly. Font license notices are included in the planner template. No additional rights to third-party material are implied.

## References

[Git integration](https://developers.cloudflare.com/pages/get-started/git-integration/) · [Supabase email restrictions](https://supabase.com/docs/guides/auth/auth-smtp) · [Row level security](https://supabase.com/docs/guides/database/postgres/row-level-security) · [Home Screen installation](https://support.apple.com/guide/iphone/open-as-web-app-iphea86e5236/ios)
