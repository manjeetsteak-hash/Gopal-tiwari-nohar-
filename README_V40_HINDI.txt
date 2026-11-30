GOPAL TIWARI NOHAR AI — V40

V40 में जोड़े गए सुधार:
1. तेज़ प्रोवाइडर प्राथमिकता और 1.1s Hedging: Groq और Cerebras को तेज़ रिस्पॉन्स के लिए प्राथमिकता दी गई है और Fast मोड में 1100ms hedging सेट किया गया है।
2. Gemini ऑटो-फ़ॉलबैक (404 / 503 से बचाव): यदि किसी Gemini मॉडल पर 404 या 503 ("high demand") आए, तो सिस्टम अपने-आप वैकल्पिक Gemini मॉडल पर स्विच करके जवाब निकालने की कोशिश करता है।
3. Self-Contained APK Workflow: बिना scripts/ या tests/ फ़ोल्डर के भी GitHub Actions से सीधे debug APK बनाया जा सकता है।
