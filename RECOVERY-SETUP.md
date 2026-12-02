# Higher Agency recovery setup

Existing login uses email, not a separate username. Both agency and client login screens now link to recovery. Existing project selection, membership checks, database and assets are retained. No SQL migration is needed.

1. Keep your existing `.env.local` and add `NEXT_PUBLIC_SITE_URL=http://localhost:3000` locally. Set `NEXT_PUBLIC_SITE_URL=https://higheragency.com` in production (or your actual trusted central portal domain). Recovery deliberately uses the configured central origin, not an untrusted request Host. Client-domain users can return to their original portal after reset.
2. Supabase Authentication > URL Configuration: set Site URL to your actual production origin; allow `http://localhost:3000/reset-password` and `https://higheragency.com/reset-password` (adjust domain if needed).
3. Authentication > Email Templates > Reset Password: replace the template with `supabase/recovery-email.html`. Do not use the old confirmation URL with this flow. Configure production SMTP and review rate limits/abuse protection.
4. Authentication > Users: find your existing email address. Request a fresh email at `/forgot-password`; old links will not be repaired. Open the new link, set a password, and sign in at `/` (the existing login route). If a client uses a different hostname, return there after recovery.
5. Run `npm ci`, `npm run build`, and `npm run dev`. Test both login screens, valid/expired/reused links, password mismatch, sign-out and project access. Do not log recovery URLs or include analytics on reset pages. The token is verified on form submission to avoid consuming it on email scanner GET requests. If the password update fails after token verification, request a new link.

No live Supabase settings have been changed. Existing middleware only refreshes sessions and does not need a public route exception. No separate username exists in the supplied login implementation; completely forgotten email requires administrator identity verification.
