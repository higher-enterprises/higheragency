# Higher Agency asset import
Copy scripts/ into the existing Next.js project. Run from project root with dependencies installed and .env.local containing NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY. Existing migrations 001–004 must already be applied. No new migration required. Extract tbbbq-organized-assets.zip separately.

    node scripts/import-client-assets.mjs upload "$HOME/Downloads/tbbbq-organized-assets"
    node scripts/import-client-assets.mjs upload "$HOME/Downloads/tbbbq-organized-assets" --apply

First command verifies local checksums only. Second uploads and downloads each object to verify checksum. Existing objects are never overwritten. Eight logos use original database paths. Other files retain archive paths. Upload does not publish new records.

Edit scripts/tbbbq-assets.json: for each approved non-logo asset set publish to true and identity to "shared" or a verified visual identity position ("1" through "8"). All default false because associations are not confirmed. Never approve internal reference boards or archive. Existing logos already have database records. Then run:

    node scripts/import-client-assets.mjs register "$HOME/Downloads/tbbbq-organized-assets" --apply

Reports are written to project root; do not commit reports or credentials. Registration verifies remote bytes, refuses conflicting associations, and inserts only approved assets. Existing storage policy makes unregistered objects inaccessible to clients. Existing public teasers are unchanged. Optional app/dashboard.tsx patch is based on overlay-fix release; copy only if that is your current dashboard, otherwise merge the preview fallback expression. It automatically uses the first visible section image when no explicit preview exists. No live Supabase test performed.
