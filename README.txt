I.T. Solutions ERP - deploy on Vercel
1. Upload this folder to GitHub (replace old files), Vercel redeploys automatically.
2. Storage: Upstash Redis connected. Env vars: ADMIN_USER, ADMIN_PASS, AUTH_SECRET.
3. vercel.json sets the server region to Mumbai (bom1) for speed. Keep your Upstash database in Mumbai/ap-south-1 too.
Customers: https://YOUR-SITE/    Admin ERP: https://YOUR-SITE/admin.html
Optional automatic WhatsApp (Meta Cloud API): WA_TOKEN, WA_PHONE_ID.
