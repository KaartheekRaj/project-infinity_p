# Project Infinity: Vercel deployment

This project can be hosted on Vercel's Hobby plan as a personal, non-commercial gift. The site uses Vercel Blob for Instagram archive files in production because serverless function filesystems are not persistent. Do not commit the Instagram export, Blob token, app password, or session secret.

## Before deploying

1. Push this project to a private GitHub repository. Confirm `Insta_feed/` and `.env.local` are excluded by `.gitignore`.
2. Create a Vercel account, import the repository, and create a private Blob store from the project's Storage tab.
3. Add these server-only environment variables in Vercel for Production (and Preview only if needed):
   - `INFINITY_PASSWORD`: a unique password for the recipient.
   - `INSTACHAT_PASSWORD`: a different, unique password for the InstaChat archive.
   - `SESSION_SECRET`: a random secret of at least 32 characters.
   - `PRIVATE_ARCHIVE_STORAGE`: `blob`.
4. Connect the private Blob store to the Vercel project for Production and Development. The current Vercel SDK uses short-lived OIDC credentials in Vercel functions; local uploads can use the linked project's pulled OIDC values or a read-write token. Never use a NEXT_PUBLIC_ prefix for credentials.
5. Deploy once, then pull the Vercel environment locally and upload the private archive:

   ```powershell
   npx vercel login
   npx vercel link
   npx vercel env pull .env.local
   npm install
   npm run archive:upload
   ```

   Run `npm run archive:upload` only after confirming the linked Vercel project and Blob store are the intended ones. `vercel env pull` should include the connected store credentials for local CLI use. The script uploads exported message JSON and supported photos under the private `project-infinity/` Blob prefix.

6. Redeploy after archive upload, open the deployment URL in a private/incognito window, test the main password gate and the separate InstaChat password gate, and confirm the private archive APIs return an unauthorized response until InstaChat is unlocked.
7. Generate a QR code from the final HTTPS `*.vercel.app` URL, then scan it from a phone on mobile data. Keep a printed URL as a backup.

## Local development

For local work, set `PRIVATE_ARCHIVE_STORAGE=local` in `.env.local`, set `INSTACHAT_PASSWORD` to a separate local-only password, and keep the export in the ignored `Insta_feed/` folder. To test Blob locally, use the connected store token in `.env.local`, set storage to `blob`, and do not share or commit that file.

## Launch checklist

- Use a long, unique app password; do not put it in the URL or QR code.
- Use a private GitHub repository and private Blob storage. Treat chat exports and photos as personal data.
- Test on mobile and desktop after deployment. Vercel's default URL is public, so the password gate must be enabled before sharing.
- Hobby plan terms/limits can change. Confirm current eligibility and storage usage in Vercel before publishing.
