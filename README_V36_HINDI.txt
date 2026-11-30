GOPAL TIWARI NOHAR AI — V36

V36 में Safe Self-Diagnostics और Recovery जोड़ा गया है:
- अस्थायी नेटवर्क failure पर एक बार अपने-आप retry.
- User द्वारा Stop करने पर retry नहीं होगा.
- 401/403/404/429/502/503/504 के लिए आसान कारण और समाधान संकेत.
- हर Worker request का Request ID error में दिखेगा.
- /health अब provider readiness और setup diagnostics दिखाता है; API key की वैल्यू कभी नहीं दिखती.
- खराब local chat-history JSON मिलने पर ऐप उसे सुरक्षित खाली history से recover करता है.
- npm run diagnose स्थानीय project की configuration जाँचता है.

महत्वपूर्ण: AI अपने आप Cloudflare secrets, account billing/quota, GitHub permissions या Android OS settings नहीं बदल सकता. ऐसे मामलों में owner action आवश्यक है.

पहले deployment के लिए DEPLOY_STEPS_V36_HINDI.txt देखें. वास्तविक Cloudflare deploy, live AI calls और APK/device tests तभी पूर्ण माने जाएँगे जब वे आपके account/device पर सफल हों.
