<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://github.com/user-attachments/assets/0aa67016-6eaf-458a-adb2-6e31a0763ed6" />
</div>

# Run and deploy your AI Studio app

This contains everything you need to run your app locally.

View your app in AI Studio: https://ai.studio/apps/477ba1e8-50b9-4ba2-a8d7-a253ede9d5bc

## Run Locally

**Prerequisites:**  Node.js


1. Install dependencies:
   `npm install`
2. Set the `GEMINI_API_KEY` in [.env.local](.env.local) to your Gemini API key
3. Run the app:
   `npm run dev`

## Preview without a backend or device

Set `VITE_DEMO_MODE=true` in `.env.local`, then run `npm run dev`. The login page
will offer **Continue with demo data** and the dashboard overview will use local
sample data. This option is only enabled by the development server; production
builds continue to use the configured backend API.
