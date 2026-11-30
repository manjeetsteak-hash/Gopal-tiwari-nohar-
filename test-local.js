#!/usr/bin/env node
// V22.0 local source + mocked-provider tests. No network, no real keys.
const fs=require('fs'),vm=require('vm'),path=require('path'),{execFileSync}=require('child_process');
const rd=n=>fs.readFileSync(path.join(__dirname,n),'utf8');let fail=0;
const ok=(n,c)=>{console.log((c?'PASS ':'FAIL ')+n);if(!c)fail++};
const worker=rd('worker.js'),page0=rd('index.html'),html=page0+'\n'+rd('app.js');
try{execFileSync(process.execPath,['--input-type=module','--check'],{input:worker,stdio:'pipe'});ok('worker.js syntax',1)}catch{ok('worker.js syntax',0)}
const scripts=[rd('app.js')];
try{scripts.forEach(s=>new vm.Script(s));ok('app.js syntax',scripts.length>0)}catch(e){ok('index inline JS syntax: '+e.message,0)}
new vm.Script(rd('service-worker.js'));ok('service-worker syntax',1);
const VER=JSON.parse(rd('package.json')).version;ok('package version '+VER,/^\d+\.\d+\.\d+$/.test(VER));
ok('version strings consistent (worker, service-worker)',worker.includes("version:'"+VER+"'")&&rd('service-worker.js').includes('gtn-ai-shell-v'+VER.replace(/\./g,'-')));
ok('293 tools',vm.runInNewContext(rd('tools-data.js')+';tools.length')===293);
ok('300 forex lessons with valid answers',vm.runInNewContext(rd('forex-data.js')+';forexLessons.length===300&&forexLessons.every(l=>l[6].includes(l[7]))'));
ok('no personal URLs/origins',!/manjeetsteak|fancy-unit/.test(html+worker));
ok('no mandi section',!/id="mandi"/.test(html));
const ids=[...new Set([...html.matchAll(/\$\('([A-Za-z0-9_-]+)'\)/g)].map(m=>m[1]))];
ok('all $() ids exist in HTML',ids.every(i=>html.includes('id="'+i+'"')));
ok('live market embeds',html.includes('embed-widget-advanced-chart.js')&&html.includes('embed-widget-ticker-tape.js')&&html.includes('NSE:NIFTY')&&html.includes('FX:EURUSD'));
ok('free library (Gutendex + Internet Archive)',html.includes('gutendex.com/books')&&html.includes('archive.org/advancedsearch.php')&&html.includes('id="library"'));
ok('V34 Worker-only mode (no provider keys in frontend)',!html.includes('async function direct(')&&!html.includes('store.get(\'gtn15_gkey\'')&&!html.includes('store.get(\'gtn15_qkey\'')&&html.includes('Cloudflare Backend URL'));
ok('V34 Chat-first drawer navigation',page0.includes('<section id="chat" class="screen on"')&&page0.includes('id="appDrawer"')&&page0.includes('data-go="forex"'));
ok('V34 Worker serves website assets',rd('worker.js').includes('env.ASSETS.fetch(request)')&&rd('wrangler.toml').includes('binding = "ASSETS"'));
ok('OCR + voice + attachments present',html.includes('Tesseract.createWorker')&&html.includes('SpeechRecognition')&&html.includes('pdf_text'));
const cap=JSON.parse(rd('capacitor.config.json'));ok('capacitor webDir is www (not .)',cap.webDir==='www');
execFileSync(process.execPath,[path.join(__dirname,'scripts/build-www.js')],{stdio:'pipe'});
const wl=fs.readdirSync(path.join(__dirname,'www'));ok('www has app files only (no worker/tests)',wl.includes('index.html')&&wl.includes('tools-data.js')&&!wl.includes('worker.js')&&!wl.includes('test-local.js'));
ok('APK workflow + checklist + build guide exist',['.github/workflows/build-apk.yml','DEVICE_TEST_CHECKLIST_HINDI.txt','APK_BUILD_HINDI.txt'].every(f=>fs.existsSync(path.join(__dirname,f))));
ok('APK workflow adds Android11 speech queries',rd('.github/workflows/build-apk.yml').includes('android.speech.RecognitionService'));ok('APK workflow adds mic permission + uses www',rd('.github/workflows/build-apk.yml').includes('RECORD_AUDIO')&&rd('.github/workflows/build-apk.yml').includes('build-www.js'));
ok('native speech plugin wired (dep + code)',JSON.parse(rd('package.json')).dependencies['@capacitor-community/speech-recognition']&&html.includes('Plugins.SpeechRecognition')&&html.includes("registerPlugin('SpeechRecognition')"));
ok('stop button + AbortController in chat',html.includes('new AbortController()')&&html.includes('रोका गया'));
ok('rAF painter for streaming',html.includes('requestAnimationFrame'));
ok('continue-with-another-AI UI present',html.includes('दूसरे AI से जारी रखें')&&html.includes('continueFrom'));ok('Fast mode option is default',html.includes('<option value="fast" selected>'));ok('timing label in UI',html.includes('पहला शब्द')&&html.includes('performance.now()'));ok('data files lazy (no blocking script tags)',!/<script src="\.\/(tools|forex)-data\.js"/.test(html)&&html.includes('initTools')&&html.includes('initAcad'));ok('service worker is stale-while-revalidate',rd('service-worker.js').includes('e.waitUntil(net)'));ok('fonts non-blocking',rd('app.js').includes("l.rel='stylesheet'")&&rd('app.js').includes('fonts.googleapis.com'));ok('e2e test file present',fs.existsSync(path.join(__dirname,'tests/e2e.js')));
ok('Playwright declared for e2e tests',!!JSON.parse(rd('package.json')).devDependencies.playwright);
ok('V24 safe markdown renderer (no innerHTML)',html.includes('function mdInto(')&&!/innerHTML\s*=/.test(html.replace(/v\.innerHTML=chartIllustration\(cur\)/,'')));
ok('V24 copy + regenerate actions',html.includes('function addActs(')&&html.includes('↻ फिर से'));
ok('V25 multi-chat (new/open/delete) + quota warning',html.includes('function newChat(')&&html.includes('function openSession(')&&html.includes('id="chats"')&&html.includes('स्टोरेज/ब्राउज़र स्टोरेज भर गया'));
{const pk=JSON.parse(rd('package.json')).dependencies;ok('V26 Filesystem + Share plugins in package.json and code',!!pk['@capacitor/filesystem']&&!!pk['@capacitor/share']&&html.includes("directory:'CACHE'")&&html.includes('async function saveFile('))}
ok('V27 no inline <script> in index.html (CSP)',!/<script(?![^>]*\bsrc=)[^>]*>/i.test(page0));
ok('V27 CSP has script-src without unsafe-inline/unsafe-eval',/script-src [^;]*'self'/.test(page0)&&!/script-src[^;]*'unsafe-(inline|eval)'/.test(page0));
ok('V27 app.js in service worker + www build',rd('service-worker.js').includes('./app.js')&&rd('scripts/build-www.js').includes('app.js'));
ok('V27 APK workflow disables allowBackup',rd('.github/workflows/build-apk.yml').includes('allowBackup'));
{let out='';try{out=execFileSync(process.execPath,[path.join(__dirname,'scripts/check-release.js')],{stdio:'pipe'}).toString()}catch(e){out=String(e.stdout||'')+String(e.stderr||'')}ok('release check passes (version, files, secrets, workflow)',/release checks OK/.test(out));if(!/release checks OK/.test(out))console.log(out)}
ok('V29 settings (theme, font size, mic language) + offline guard + recent tools',['id="theme"','id="fsize"','id="mlang"'].every(x=>html.includes(x))&&html.includes('navigator.onLine===false')&&html.includes('function useTool('));
ok('V36 one-time network recovery without retrying aborts',html.includes('async function fetchWithRecovery')&&html.includes('init.signal.aborted')&&html.includes('return await fetch(url,init)'));
ok('V36 actionable HTTP diagnostics with request ID',html.includes('function explainError')&&html.includes('X-Request-Id')&&html.includes('Provider quota'));
ok('V36 corrupted chat history is recovered safely',html.includes('Array.isArray(saved)')&&html.includes("store.set('gtn15_chat','[]')"));
ok('V36 Worker health readiness diagnostics do not expose secrets',worker.includes("status:aiProviderCount(e)>0?'ready':'degraded'")&&worker.includes('providerCount')&&worker.includes('rateLimitMode'));

const _log=console.log;console.log=(...a)=>{if(typeof a[0]==='string'&&a[0].startsWith('{"rid"'))return;_log(...a)};
(async()=>{
  const mod='/tmp/worker15.mjs';fs.writeFileSync(mod,worker);const W=(await import(mod)).default;
  const calls=[];globalThis.fetch=async(u,o)=>{calls.push(u);return new Response(JSON.stringify({choices:[{message:{content:'mock-reply'}}]}),{status:200,headers:{'Content-Type':'application/json'}})};
  const post=(env,h={},b={prompt:'hi',mode:'openai',stream:false})=>W.fetch(new Request('https://w.test/',{method:'POST',headers:{'Content-Type':'application/json',Origin:'https://localhost',...h},body:JSON.stringify(b)}),env);
  let r=await W.fetch(new Request('https://w.test/health',{headers:{Origin:'capacitor://localhost'}}),{});let d=await r.json();
  ok('health version matches package',d.version===VER);ok('Capacitor origin allowed',r.headers.get('Access-Control-Allow-Origin')==='capacitor://localhost');
  const assetEnv={ASSETS:{fetch:async req=>new Response('V34 site asset '+new URL(req.url).pathname,{status:200,headers:{'Content-Type':'text/plain'}})}};
  r=await W.fetch(new Request('https://w.test/',{headers:{Origin:'https://w.test'}}),assetEnv);let assetText=await r.text();
  ok('V34 Worker root serves website asset from ASSETS binding',r.status===200&&assetText.includes('V34 site asset /')&&!r.headers.has('Content-Security-Policy'));
  r=await W.fetch(new Request('https://w.test/health',{headers:{Origin:'https://w.test'}}),{});ok('V34 same-origin browser health request allowed',r.status===200);
  r=await W.fetch(new Request('https://w.test/health',{headers:{Origin:'https://evil.example'}}),{});ok('unknown origin blocked',r.status===403);
  r=await W.fetch(new Request('https://w.test/health',{headers:{Origin:'https://mine.pages.dev'}}),{ALLOWED_ORIGINS:'https://mine.pages.dev'});ok('ALLOWED_ORIGINS var works',r.status===200);
  r=await post({OPENAI_API_KEY:'k',APP_TOKEN:'t'});ok('missing token -> 401',r.status===401);
  r=await post({OPENAI_API_KEY:'k',APP_TOKEN:'t'},{'X-App-Token':'t'});d=await r.json();ok('valid token + OpenAI mock',r.status===200&&d.reply==='mock-reply'&&calls.at(-1).includes('api.openai.com'));
  r=await post({OPENAI_API_KEY:'k'},{},{prompt:'hi',mode:'ensemble',stream:false});ok('3-AI needs 3 providers',r.status===503);
  ok('CSP header on API',r.headers.get('Content-Security-Policy')==="default-src 'none'");

  // V16: pre-stream fallback + memory rate limit
  const sse=s=>new Response(s,{status:200,headers:{'Content-Type':'text/event-stream'}});
  globalThis.fetch=async(u)=>String(u).includes('generativelanguage')?sse('data: {"error":{"message":"quota"}}\n\n'):sse('data: {"choices":[{"delta":{"content":"hello"}}]}\n\ndata: [DONE]\n\n');
  r=await post({GEMINI_API_KEY:'k',GROQ_API_KEY:'k',COOLDOWN_MS:'0'},{},{prompt:'x'.repeat(700),mode:'auto',stream:true});let txt=await r.text();
  ok('stream error before first token -> falls back to next provider',r.headers.get('X-AI-Provider')==='groq'&&txt.includes('hello'));
  globalThis.fetch=async()=>sse('data: [DONE]\n\n');
  r=await post({GEMINI_API_KEY:'k'},{},{prompt:'hi',mode:'auto',stream:true});
  ok('empty stream -> 502 when no provider left',r.status===502);
  globalThis.fetch=async()=>new Response(JSON.stringify({choices:[{message:{content:'x'}}]}),{status:200,headers:{'Content-Type':'application/json'}});
  let got429=false;for(let i=0;i<35;i++){const x=await post({OPENAI_API_KEY:'k'},{'CF-Connecting-IP':'9.9.9.9'});if(x.status===429)got429=true}
  ok('in-memory rate limit works without KV',got429);
  ok('CSP meta on page',html.includes('http-equiv="Content-Security-Policy"'));
  // V19: continue-with-another-AI (worker side)
  let seen=[];globalThis.fetch=async(u,o)=>{seen.push({u:String(u),b:String(o&&o.body||'')});return sse('data: {"choices":[{"delta":{"content":"ok"}}]}\n\ndata: [DONE]\n\n')};
  r=await post({GEMINI_API_KEY:'k',GROQ_API_KEY:'k'},{},{prompt:'q',mode:'auto',stream:true,exclude:['gemini'],continueFrom:'आधा जवाब'});await r.text();
  ok('exclude skips provider + continueFrom reaches model',seen.length===1&&seen[0].u.includes('groq')&&seen[0].b.includes('आधा जवाब'));
  r=await post({GEMINI_API_KEY:'k'},{},{prompt:'q',mode:'gemini',stream:true,exclude:['gemini']});
  ok('exclude of only provider -> 503',r.status===503);
  seen=[];r=await post({GROQ_API_KEY:'k'},{},{prompt:'q',mode:'auto',stream:true,exclude:[1,'evil',{}]});await r.text();
  ok('invalid exclude values ignored',r.status===200&&seen.length===1);
  seen=[];r=await post({GEMINI_API_KEY:'k',GROQ_API_KEY:'k'},{},{prompt:'q',mode:'gemini',stream:true,exclude:['gemini']});await r.text();
  ok('explicit mode + exclude falls back to auto chain',r.headers.get('X-AI-Provider')==='groq');
  // V20: speed
  const OKSSE='data: {"choices":[{"delta":{"content":"ok"}}]}\n\ndata: [DONE]\n\n';const GEMSSE='data: {"candidates":[{"content":{"parts":[{"text":"gem"}]}}]}\n\ndata: [DONE]\n\n';
  let calls2=[];const mk=(slow)=>async(u,o)=>{u=String(u);calls2.push({u,b:String(o&&o.body||'')});if(slow&&slow.test(u))await new Promise(r=>setTimeout(r,300));if(u.includes('anthropic.com'))return new Response('down',{status:500});if(u.includes('tavily'))return new Response('{}',{status:500});return sse(u.includes('generativelanguage')?GEMSSE:OKSSE)};
  const E0={COOLDOWN_MS:'0'};
  globalThis.fetch=mk();calls2=[];
  r=await post({...E0,GEMINI_API_KEY:'k',GROQ_API_KEY:'k',OPENAI_API_KEY:'k'},{},{prompt:'hi',mode:'fast',stream:true});await r.text();
  ok('fast mode -> Groq first',calls2[0].u.includes('groq'));
  ok('X-First-Token-Ms header numeric',/^\d+$/.test(r.headers.get('X-First-Token-Ms')||''));
  calls2=[];r=await post({...E0,GEMINI_API_KEY:'k'},{},{prompt:'hi',mode:'fast',stream:true});await r.text();
  ok('fast mode + Gemini: thinking off, 4096 cap',calls2[0].b.includes('"thinkingBudget":0')&&calls2[0].b.includes('"maxOutputTokens":4096'));
  calls2=[];r=await post({...E0,GEMINI_API_KEY:'k'},{},{prompt:'hi',mode:'gemini',stream:true});await r.text();
  ok('normal Gemini keeps thinking + 8192',!calls2[0].b.includes('thinkingBudget')&&calls2[0].b.includes('"maxOutputTokens":8192'));
  calls2=[];r=await post({...E0,GEMINI_API_KEY:'k',GROQ_API_KEY:'k'},{},{prompt:'hello',mode:'auto',stream:true});await r.text();
  ok('auto + short prompt -> Groq first',calls2[0].u.includes('groq'));
  calls2=[];r=await post({...E0,GEMINI_API_KEY:'k',GROQ_API_KEY:'k'},{},{prompt:'y'.repeat(700),mode:'auto',stream:true});await r.text();
  ok('auto + long prompt -> Gemini first',calls2[0].u.includes('generativelanguage'));
  calls2=[];r=await post({...E0,GEMINI_API_KEY:'k',GROQ_API_KEY:'k'},{},{prompt:'compare A and B',mode:'auto',stream:true});await r.text();
  ok('auto + research prompt -> Gemini first',calls2[0].u.includes('generativelanguage'));
  // hedging
  globalThis.fetch=mk(/groq/);calls2=[];
  r=await post({...E0,HEDGE_MS:'50',GEMINI_API_KEY:'k',GROQ_API_KEY:'k'},{},{prompt:'hi',mode:'auto',stream:true});const ht=await r.text();
  ok('slow first provider -> hedge winner is second',r.headers.get('X-AI-Provider')==='gemini'&&ht.includes('gem')&&calls2.length===2);
  globalThis.fetch=mk();calls2=[];
  r=await post({...E0,HEDGE_MS:'200',GEMINI_API_KEY:'k',GROQ_API_KEY:'k'},{},{prompt:'hi',mode:'auto',stream:true});await r.text();await new Promise(r=>setTimeout(r,300));
  ok('fast first provider -> no hedge call',calls2.length===1);
  // history trim in fast mode
  calls2=[];const H=Array.from({length:12},(_,i)=>({role:i%2?'assistant':'user',content:'m'+i}));
  r=await post({...E0,GROQ_API_KEY:'k'},{},{prompt:'hi',mode:'fast',stream:true,history:H});await r.text();
  ok('fast mode trims history to 6',JSON.parse(calls2[0].b).messages.length===8);
  // circuit breaker (anthropic fails -> openai; next request skips anthropic)
  calls2=[];globalThis.fetch=mk();
  const CB={ANTHROPIC_API_KEY:'k',OPENAI_API_KEY:'k',COOLDOWN_MS:'60000'};
  r=await post(CB,{},{prompt:'z'.repeat(700),mode:'auto',stream:true});await r.text();
  ok('failed provider -> fallback answers',r.status===200&&calls2[0].u.includes('anthropic')&&calls2[1].u.includes('openai'));
  calls2=[];r=await post(CB,{},{prompt:'z'.repeat(700),mode:'auto',stream:true});await r.text();
  ok('circuit breaker: failed provider skipped next time',calls2[0].u.includes('openai')&&calls2.length===1);
  // web search degrade
  calls2=[];r=await post({...E0,TAVILY_API_KEY:'t',GROQ_API_KEY:'k'},{},{prompt:'news',mode:'fast',stream:true,webSearch:true});const wt=await r.text();
  ok('web search failure degrades to answer + notice',r.status===200&&wt.includes('notice')&&wt.includes('ok'));
  // V28: hardening
  const KEY='sk-abcdef1234567890SECRET';const logs=[];const _l=console.log;
  globalThis.fetch=async()=>new Response(JSON.stringify({error:{message:'Incorrect API key provided: '+KEY+'. You can find your key at...'}}),{status:401,headers:{'Content-Type':'application/json'}});
  r=await post({OPENAI_API_KEY:KEY,COOLDOWN_MS:'0'},{},{prompt:'hi',mode:'openai',stream:false});let rt=await r.text();
  ok('V28 non-stream provider error never leaks API key',r.status===502&&!rt.includes(KEY)&&!rt.includes('abcdef1234567890'));
  globalThis.fetch=async()=>new Response('{"error":"bad key '+KEY+'"}',{status:401});
  r=await post({OPENAI_API_KEY:KEY,COOLDOWN_MS:'0'},{},{prompt:'hi',mode:'openai',stream:true});rt=await r.text();
  ok('V28 stream-start error never leaks API key',r.status>=400&&!rt.includes(KEY)&&!rt.includes('abcdef1234567890'));
  globalThis.fetch=async()=>new Response('{"error":"bad AIzaSyD-1234567890abcdef and gsk_ABCDEFGH12345678"}',{status:400});
  r=await post({GROQ_API_KEY:'different-secret-value',COOLDOWN_MS:'0'},{},{prompt:'hi',mode:'groq',stream:true});rt=await r.text();
  ok('V28 key-shaped strings are redacted even if not our secret',!/AIzaSyD|gsk_ABCDEFGH/.test(rt)&&rt.includes('[hidden]'));
  r=await post({OPENAI_API_KEY:'k',APP_TOKEN:'abcd1234'},{'X-App-Token':'abcd1235'});ok('V28 wrong token of same length -> 401',r.status===401);
  r=await post({OPENAI_API_KEY:'k',APP_TOKEN:'abcd1234'},{'X-App-Token':'abcd12345'});ok('V28 longer/shorter token -> 401',r.status===401);
  r=await W.fetch(new Request('https://w.test/models',{headers:{Origin:'https://localhost'}}),{OPENROUTER_API_KEY:'k',APP_TOKEN:'t1234567'});ok('V28 /models needs token when APP_TOKEN set',r.status===401);
  globalThis.fetch=async()=>new Response(JSON.stringify({data:[{id:'a:free',name:'A'},{id:'paid',pricing:{prompt:'1',completion:'1'}}]}),{status:200,headers:{'Content-Type':'application/json'}});
  r=await W.fetch(new Request('https://w.test/models',{headers:{Origin:'https://localhost','X-App-Token':'t1234567'}}),{OPENROUTER_API_KEY:'k',APP_TOKEN:'t1234567'});d=await r.json();ok('V28 /models works with token and lists free only',r.status===200&&d.count===1);
  let n429=false;for(let i=0;i<35;i++){const x=await W.fetch(new Request('https://w.test/models',{headers:{Origin:'https://localhost','CF-Connecting-IP':'7.7.7.7'}}),{OPENROUTER_API_KEY:'k'});if(x.status===429)n429=true}ok('V28 /models is rate limited',n429);
  r=await W.fetch(new Request('https://w.test/health',{headers:{Origin:'https://localhost'}}),{});d=await r.json();ok('V28 health: request id header + limits',/^[\w-]{4,}$/.test(r.headers.get('X-Request-Id')||'')&&d.limits.promptChars===18000&&r.headers.get('Access-Control-Expose-Headers').includes('X-Request-Id'));
  r=await W.fetch(new Request('https://w.test/health'),{TAVILY_API_KEY:'search-only-secret'});d=await r.json();ok('V36 health does not mistake web-search-only key for AI readiness',d.ready===false&&d.status==='degraded'&&d.diagnostics.webSearchReady===true&&d.diagnostics.providerCount===0);
  const boom={get OPENAI_API_KEY(){throw Error('boom '+KEY)}};
  r=await W.fetch(new Request('https://w.test/',{method:'POST',headers:{'Content-Type':'application/json',Origin:'https://localhost'},body:JSON.stringify({prompt:'hi',mode:'openai',stream:false})}),boom);rt=await r.text();
  ok('V28 internal error -> 500 with requestId, CORS header kept, no leak',r.status===500&&rt.includes('requestId')&&!rt.includes(KEY)&&r.headers.get('Access-Control-Allow-Origin')==='https://localhost');
  globalThis.fetch=async()=>new Response(JSON.stringify({choices:[{message:{content:'fine'}}]}),{status:200,headers:{'Content-Type':'application/json'}});
  r=await post({OPENAI_API_KEY:'k'},{},{prompt:'hi',mode:'x'.repeat(5000),stream:false});d=await r.json();ok('V28 absurd mode string handled (falls back to auto)',r.status===200&&d.reply==='fine');
  r=await W.fetch(new Request('https://w.test/',{method:'POST',headers:{'Content-Type':'application/json',Origin:'https://localhost'},body:'{bad'}),{OPENAI_API_KEY:'k'});ok('V28 invalid JSON -> 400',r.status===400);
  r=await post({OPENAI_API_KEY:'k'},{},{prompt:'a'.repeat(18001)});ok('V28 oversize prompt -> 413',r.status===413);
  console.log(fail?'\n'+fail+' FAILED':'\nALL PASSED');process.exit(fail?1:0);
})();
