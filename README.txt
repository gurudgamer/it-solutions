I.T. Solutions CRM - deploy on Vercel
1. Upload this folder to GitHub, then Vercel > Add New Project > import it (no build settings needed).
2. Project > Storage > add "Upstash Redis" (Marketplace). It adds KV_REST_API_URL and KV_REST_API_TOKEN automatically.
3. Project > Settings > Environment Variables, add: ADMIN_USER, ADMIN_PASS, AUTH_SECRET (any long random text). Then Redeploy.
4. Customers: https://YOUR-SITE/   Admin: https://YOUR-SITE/admin.html
Optional automatic WhatsApp (Meta WhatsApp Cloud API): add WA_TOKEN and WA_PHONE_ID.
