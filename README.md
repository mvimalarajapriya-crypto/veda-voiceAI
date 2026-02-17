<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://github.com/user-attachments/assets/0aa67016-6eaf-458a-adb2-6e31a0763ed6" />
</div>

# Run and deploy your AI Studio app

This contains everything you need to run your app locally.

View your app in AI Studio: https://ai.studio/apps/drive/1F2IEBjltup2Ez_6lakG-m4AMythceW7U

## Run Locally

**Prerequisites:**  Node.js


1. Install dependencies:
   `npm install`
2. Set the `GEMINI_API_KEY` in [.env.local](.env.local) to your Gemini API key
3. Run the app:
   `npm run dev`

### Guest login (optional)

To allow "Continue as guest", enable **Anonymous sign-ins** in Supabase:

1. Open your [Supabase](https://supabase.com) project.
2. Go to **Authentication** → **Providers**.
3. Find **Anonymous Sign-Ins** and turn it **On**.
4. Save.

Until this is enabled, users will need to sign up or use Google to log in.
