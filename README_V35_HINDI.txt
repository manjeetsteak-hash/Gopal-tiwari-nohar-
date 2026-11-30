GOPAL TIWARI NOHAR AI — V36.0.0

V36 single-worker architecture: Cloudflare Worker serves both website assets and AI API. Android app uses an embedded public Worker URL generated at APK build time, so no separate Server APK/Termux and no manual URL entry after install.

Native backend URL fix: Capacitor https://localhost no longer gets mistaken for the API host; native app prefers window.NOHAR_CONFIG.backendUrl. Website continues to use same-origin Worker.

All previous V34 features retained: chat-first UI, menu sections, smart routing/fallback, stream, web search option, local history, attachments, voice, Forex, Academy, prompt tools, library, themes and PWA. Provider secrets remain Cloudflare Worker Secrets only.

Build/deploy: DEPLOY_STEPS_V36_HINDI.txt. Optional GitHub Actions deploy workflow requires repository secrets CLOUDFLARE_API_TOKEN and CLOUDFLARE_ACCOUNT_ID. After deployment, supply the Worker URL as the APK workflow input or set repository secret NOHAR_BACKEND_URL.

Automated local checks do not prove live Cloudflare deployment, live provider API calls, or physical Android operation. Those require the user's Cloudflare authorization, provider keys, and a real device.
