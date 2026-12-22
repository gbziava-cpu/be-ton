# BE-TON

Website for BE-TON, concrete products in Mukhran, Georgia.

**Live website: https://gbziava-cpu.github.io/be-ton/**

- `index.html`: the whole site (Georgian and English, 3D scenes, prices, fence calculator)
- `admin.html`, `admin.js`: admin panel with email sign-in: orders, where visitors come from, prices, phone, products and Meta Pixel ID
- `db.js`: public connection details for the Supabase database
- `supabase/schema.sql`: database tables, access rules and the WhatsApp order alert
- `settings.json`: backup prices, used only if the database cannot be reached
- `icon.svg`: browser tab icon

Admin panel: https://gbziava-cpu.github.io/be-ton/admin.html

Passwords, the Supabase secret key and WhatsApp tokens must never be put in this repository. WhatsApp details belong in the Supabase Vault as `whatsapp_token`, `whatsapp_phone_id` and `whatsapp_to`.

Website by [Brantsy Studio](https://studio.brantsy.com).
