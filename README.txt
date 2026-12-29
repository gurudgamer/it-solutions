I.T. Solutions ERP - deploy on Vercel
1. Upload this folder to GitHub (replace old files). Vercel redeploys automatically.
2. Storage: Upstash Redis connected. Environment variables: ADMIN_USER, ADMIN_PASS, AUTH_SECRET.
   ADMIN_USER / ADMIN_PASS = the SUPER ADMIN login (full access, can delete, manages users).
3. Staff users (max 3, view/add/edit only, no delete): super admin opens Users tab, adds an email or login ID.
   The staff member opens /admin.html, taps "Register here" and sets their own password.
4. vercel.json sets the server region to Mumbai (bom1). Keep your Upstash database in Mumbai too.
Customers: https://YOUR-SITE/    Admin ERP: https://YOUR-SITE/admin.html
Excel export: Export tab > Download Excel (.xlsx)
Optional automatic WhatsApp (Meta Cloud API): WA_TOKEN, WA_PHONE_ID.
