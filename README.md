# PRIME CREATIVES — Personalised Email Website

A responsive Next.js website for the PRIME CREATIVES seasonal message campaign. Visitors enter their name and email address and receive the personalised Christmas message supplied in the PRIME CREATIVES brief. The website uses the brand colours `#990000` and `#FFCC00`, with a restrained editorial design and Framer Motion animations.

## Requirements

- Windows 10/11
- Node.js 20.9 or newer (LTS recommended): https://nodejs.org/
- A code editor such as Visual Studio Code: https://code.visualstudio.com/
- A Resend account and API key: https://resend.com/

## 1. Open the project locally

1. Extract `prime-creatives-site.zip` to a folder you can find, for example `C:\Users\YourName\Projects\prime-creatives-site`.
2. Open that folder in VS Code (File → Open Folder).
3. In VS Code, open Terminal → New Terminal.
4. Run:

   ```bash
   npm install
   ```

5. Copy `.env.example` and rename the copy to `.env.local`.
6. Open `.env.local` and add your real Resend details:

   ```env
   RESEND_API_KEY=re_your_actual_key
   EMAIL_FROM=PRIME CREATIVES <hello@your-verified-domain.com>
   ```

   `EMAIL_FROM` must use a sender/domain verified in Resend. Never put the API key in a file inside `app`, in browser JavaScript, or in a `NEXT_PUBLIC_` variable. Do not commit `.env.local` to GitHub.

7. Start the local website:

   ```bash
   npm run dev
   ```

8. Open http://localhost:3000 in your browser.

The page will display locally without email credentials, but sending will return a configuration message until Resend is configured. Test with an address you control first.

## 2. Configure email delivery (Resend)

1. Create/sign in to a Resend account.
2. Create an API key and copy it into `.env.local` as `RESEND_API_KEY`.
3. Add and verify a domain you control in Resend, including the DNS records Resend provides. This is normally done where the domain's DNS is managed.
4. Set `EMAIL_FROM` to an address on that verified domain, for example `PRIME CREATIVES <hello@yourdomain.com>`.
5. Restart the local server after changing `.env.local` (stop with Ctrl+C, then run `npm run dev`).
6. Submit the form using your own name and email address. Check your inbox and spam folder.

Do not use a made-up sender address. Email providers require a permitted/verified sender. For production, configure the domain and sender before launch.

## 3. Push the project to GitHub

Create a new empty repository on https://github.com (do not add a README or .gitignore there if you already have these locally). In the VS Code terminal, run:

```bash
git init
git add .
git commit -m "Build PRIME CREATIVES email website"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/prime-creatives-site.git
git push -u origin main
```

Replace `YOUR-USERNAME` with your GitHub username and use the repository URL GitHub gives you. If Git asks you to sign in, complete its browser sign-in. `.env.local` is excluded by `.gitignore`; check before pushing that your API key is not in any committed file.

## 4. Deploy on Vercel (recommended)

1. Sign in at https://vercel.com using GitHub.
2. Choose **Add New → Project**, then import `prime-creatives-site`.
3. Vercel should detect Next.js automatically.
4. In project settings / deployment setup, add these Environment Variables:
   - `RESEND_API_KEY` = your Resend API key
   - `EMAIL_FROM` = your verified sender, e.g. `PRIME CREATIVES <hello@yourdomain.com>`
5. Deploy.
6. Open the Vercel URL and test a real email delivery.

Every push to the connected GitHub main branch will trigger a new production deployment. Add the environment variables to Production (and Preview if you want preview emails to work). Do not expose the secret in client-side code.

## 5. Deploy on Netlify instead

1. Sign in at https://app.netlify.com and choose **Add new site → Import an existing project**.
2. Connect GitHub and select `prime-creatives-site`.
3. Netlify should recognise the Next.js project. Keep the detected Next.js build settings.
4. In **Site configuration → Environment variables**, add `RESEND_API_KEY` and `EMAIL_FROM` with the same values as above.
5. Deploy and test the live form.

Use either Vercel or Netlify for the production site; you do not need to deploy to both.

## How the form works

- The browser sends the name and email address to `/api/send`.
- The server validates the fields and sends the prepared message using Resend.
- The visitor receives the Christmas greeting addressed to the name they entered.
- A hidden honeypot field provides a basic bot check.

## Important before launch

- The message currently uses the Christmas greeting text from the supplied PRIME CREATIVES PDF. Edit the subject/body in `app/api/send/route.ts` if the campaign message changes.
- This starter sends one message per form submission. It does not include a mailing-list dashboard or bulk email tools.
- Add a privacy notice explaining the use of submitted email addresses and decide how long any records should be retained. This version does not save sign-up details to a database.
- For a public campaign with significant traffic, add stronger anti-abuse controls (for example, CAPTCHA/Turnstile and server-side rate limiting) before launch.
- Email delivery depends on the Resend account, verified sender/domain, provider limits, and recipient mail server. A successful API request does not guarantee inbox placement.
