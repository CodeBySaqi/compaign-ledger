/* =========================================================
   Campaign Ledger — configuration
   ---------------------------------------------------------
   1. Create a free project at https://supabase.com
   2. In the SQL editor, run the schema from README.md
   3. Paste your project URL + anon (public) key below.
   4. If you leave these as placeholders, the app runs in
      demo mode with sample data (no cloud needed).
   ========================================================= */

window.SUPABASE_URL = 'https://rrinpqmyypvousfsdaic.supabase.co';
window.SUPABASE_ANON_KEY = 'sb_publishable_D4wue04Pd2LcXt3LhqjV1Q_DMQTQ5X-';

/* =========================================================
   Email notifications for the Suggestion page
   ---------------------------------------------------------
   Turn this ON and every submitted suggestion is emailed to
   the address in SUGGEST_EMAIL_TO automatically.

   How it works (zero backend, works on any static host):
   - Uses FormSubmit.co: set SUGGEST_EMAIL_TO to your inbox,
     set SUGGEST_EMAIL_ENABLE = true, re-upload.
   - IMPORTANT: submit ONE test suggestion. FormSubmit sends
     you an activation email — click "Activate" once. After
     that, every suggestion arrives in your inbox.

   Set SUGGEST_EMAIL_ENABLE = false (or empty endpoint) to
   keep the old behavior (save locally / Supabase only).
   ========================================================= */

window.SUGGEST_EMAIL_ENABLE = true;
window.SUGGEST_EMAIL_TO = 'saqlainsiyal397@gmail.com';

/* =========================================================
   Admin access (Settings → Binance API section)
   ---------------------------------------------------------
   Only these emails can see/edit the Binance API keys in
   Settings. Common users won't see the section at all.
   In demo mode (no Supabase) you're always the admin.
   ========================================================= */

window.ADMIN_EMAILS = ['saqlainsiyal397@gmail.com'];
