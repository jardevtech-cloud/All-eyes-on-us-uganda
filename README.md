[README.md](https://github.com/user-attachments/files/33457976/README.md)
# All Eyes On Us Uganda  ; kalleous organization ltd

Official web platform for All Eyes on Us Uganda Foundation — empowering children through education, music, developing performing arts, and building communities through creative expression, scout programs, and brass band performances.





## Lead Developer & Credits

Designed, developed, and maintained by Jarsila Paul (JardevTech Web Team).

- Email: jardevtech@gmail.com
- Developer Credit: JardevTech Cloud

## Admin dashboard and Supabase setup

The admin UI is at `admin.html`; sign-in and password setup/reset are at `admin-login.html`. The application uses the supplied live project URL and a browser-safe publishable key. The key is public client configuration, not a secret.

1. Copy `.env.example` to `.env`, then enter your HTTPS project URL as `SUPABASE_URL` and your **publishable/anon key** as `SUPABASE_PUBLISHABLE_KEY`.
2. On Windows, run `powershell -NoProfile -ExecutionPolicy RemoteSigned -File .\scripts\build-supabase-config.ps1`. This sets the policy only for that PowerShell process and generates `supabase-config.js`, which the static site loads in the browser. The URL and publishable/anon key are public client values; never use a `service_role`/secret key or put any user's password in website files. Keep `.env` private and do not deploy it.
3. Carefully review `supabase/schema.sql` against the live project's table, policy, and Storage configuration before running it. It defines `programmes`, `projects`, `events`, `donations`, `members`, `board_members`, `testimonials`, `news`, `media_gallery`, `impact_metrics`, and `homepage_content`, plus their indexes, update triggers, RLS policies, Realtime publication entries, and the `media` and `documents` buckets. It does not drop tables or rows. It **does drop every existing RLS policy on those 11 managed tables** before recreating the policies below; applying it will replace current access rules. Back up/review the existing rules and confirm the resulting permissions before execution. The bucket upsert sets `media` public and `documents` private.
4. In Supabase Auth settings, enable email/password sign-in, disable public sign-ups, configure SMTP, set the site URL to `https://alleyesonusuganda.com/admin-login.html`, and allow the deployed and local `admin-login.html` redirect URLs.
5. Invite accounts from the Supabase Dashboard. Recipients create their own passwords from the invitation link. The supplied policies give every authenticated account the same data permissions; the app does not query a `user_roles` table.
6. To test locally, serve the project over HTTP (not by opening the HTML files as `file://` URLs) and allow that local admin-login URL in Supabase Auth redirects.

Admins can change a password after signing in by confirming the current password. The reset flow sends an email link; Supabase email/SMTP and redirect settings must be configured for it to work. Use a minimum 12-character password policy in Supabase Auth settings.

The public website reads published programmes, projects, events, and news, and public board profiles, testimonials, gallery media, impact metrics, and homepage content. It does not display private `members` or `donations` details. The admin dashboard provides CRUD for all 11 tables and uses live dashboard counts and donation totals. The supplied table definitions do not include member age, guardian, or talent fields; an attendance table; or document metadata, so those fields and reports are not fabricated. Attendance reporting explicitly reports that attendance data is unavailable. Admin media uploads use the public `media` bucket and save both its `getPublicUrl()` URL and object path to the relevant table; uploaded media is immediately public, so obtain consent and release approval first. Files over 6 MiB use resumable uploads with progress reporting and there is no client-side file-size cap. The schema leaves the bucket-level limit unset so the global Storage limit controls; set that to at least 50 MB for 50 MB uploads. Supabase Free projects are capped at 50 MB; larger limits require a higher plan. Admin documents use the private `documents` bucket and are opened with short-lived signed URLs, never public URLs.

The schema has not been applied to the live Supabase project by this repository setup. Before applying it, note that the current live project was observed to allow anonymous reads from `members` and `donations`; the replacement policies in `schema.sql` restrict those tables to authenticated users, but this protection does not take effect until the reviewed schema is applied. The `media` and `documents` buckets were also not present when checked. No production SQL or storage writes have been performed. This project is vanilla HTML/JavaScript and has no TypeScript source or database type files.
