GOPAL TIWARI NOHAR AI — V34.0.0

यह source project Chat-first UI + single Cloudflare Worker deployment + Capacitor Android APK है।
Website assets और AI backend एक ही Worker पर serve होते हैं। Android में केवल एक Nohar AI APK install करनी है; अलग Server APK/Termux की जरूरत नहीं।

Features preserved from V33: multi-provider smart routing/fallback, streaming, optional Tavily web search, local chat history, image/PDF/OCR tools, Hindi voice input, forex market/academy, 293 prompt tools, library, light/dark themes, PWA and Android workflow.

Security changes: direct Gemini/Groq key entry and frontend provider calls removed. Provider secrets stay in Cloudflare Worker. Existing local gtn15_gkey/gtn15_qkey values are cleared on app startup.

Quick start: DEPLOY_STEPS_V34_HINDI.txt. Build website payload: npm run build:www. Run automated checks: npm test && npm run check.

Limitations: Worker deployment, real provider credentials, live web search, Android APK build and physical-device tests are not performed by this source archive. Android requires the deployed Worker URL in Settings once unless you choose to embed it in a later APK build configuration.
