# BE-TON

Website for BE-TON, concrete products in Mukhran, Georgia.

**Live website: https://betonmukhrani.com/**

- `index.html`: the whole site (Georgian and English, 3D scenes, prices, fence calculator)
- `betonis-ghobe/`, `saniaghvre-arkhi/`, `tsokolis-bloki/`: product pages for Google; `page.js` keeps their prices the same as the admin panel
- `privacy/`, `cookies.js`: privacy page, cookies button and consent
- `contact.js`: fills the address, phone, email and social links from the admin panel
- `scenes.js`: the 3D scenes, loaded after the page; `font/`: Noto Sans Georgian (Open Font License)
- `robots.txt`, `sitemap.xml`: for search engines
- `admin.html`, `admin.js`: admin panel with email sign-in: orders, where visitors come from, prices, phone, products and Meta Pixel ID
- `db.js`: public connection details for the Supabase database
- `supabase/schema.sql`: database tables, access rules, WhatsApp and email order alerts
- `supabase/order-email.gs`: Google Apps Script in the company Gmail that emails each order
- `settings.json`: backup prices, used only if the database cannot be reached
- `icon.svg`: browser tab icon

Admin panel: https://betonmukhrani.com/admin.html

Passwords, the Supabase secret key and WhatsApp tokens must never be put in this repository. WhatsApp details belong in the Supabase Vault as `whatsapp_token`, `whatsapp_phone_id` and `whatsapp_to`.

Website by [Brantsy Studio](https://studio.brantsy.com).
