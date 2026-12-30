I.T. Solutions ERP - deploy on Vercel
1. Upload this folder to GitHub (replace old files). Vercel redeploys automatically.
2. Storage: Upstash Redis connected. Environment variables (Vercel > Settings > Environment Variables):
   ADMIN_USER, ADMIN_PASS  = SUPER ADMIN login (full access, delete, users, backup, activity log)
   AUTH_SECRET             = any long random text
   CRON_SECRET             = any long random text (turns on the automatic daily backup)
   GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET = for Google Drive (see below)
3. Staff users (max 3, view/add/edit only): super admin > Users tab > add email/login ID.
   Staff open /admin.html and tap "Register here" to set their own password.
4. Region: vercel.json uses Mumbai (bom1). Keep the Upstash database in Mumbai too.

GOOGLE DRIVE BACKUP SETUP (one time, about 10 minutes)
a. Go to console.cloud.google.com and create a project (e.g. "IT Solutions ERP").
b. APIs & Services > Library > search "Google Drive API" > Enable.
c. APIs & Services > OAuth consent screen > External > fill app name + your email > Save.
   Add scope ".../auth/drive.file". Then click "Publish app" (status: In production).
   (If you leave it in "Testing", Google expires the connection every 7 days.)
d. APIs & Services > Credentials > Create credentials > OAuth client ID > Web application.
   Authorized redirect URI:  https://YOUR-SITE.vercel.app/api/gdrive   (your real main domain)
e. Copy the Client ID and Client Secret into Vercel as GOOGLE_CLIENT_ID / GOOGLE_CLIENT_SECRET. Redeploy.
f. ERP > Backup tab > Connect Google Drive > sign in with the super admin Google account > Allow.
   (You may see "Google hasn't verified this app": click Advanced > Continue.)
g. Daily backup runs automatically at about 2:00 AM IST (needs CRON_SECRET). Last 30 are kept in the
   Drive folder "IT Solutions ERP Backups". You can also back up / restore any time from the Backup tab.
