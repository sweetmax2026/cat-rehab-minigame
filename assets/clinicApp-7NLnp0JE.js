import{c as e,o as t,s as n,t as r}from"./share-D8IlJDp6.js";var i={white:{name:`白猫`,nick:`糯米`,trait:`糯米团子`},black:{name:`黑猫`,nick:`煤球`,trait:`金瞳煤球`},tuxedo:{name:`黑白猫`,nick:`警长`,trait:`奶牛警长`},orange:{name:`橘猫`,nick:`大橘`,trait:`十橘九胖`},tabby:{name:`狸花猫`,nick:`阿狸`,trait:`中华虎斑`},calico:{name:`三花猫`,nick:`花花`,trait:`软糯三花`}};function a(e,t){return e===`white`?`./cats/poses/white-${t}.png`:t===`idle`?`./cats/cat-${e}.png`:`./cats/poses/${e}-${t===`sniff`?`squish`:t}.png`}var o=`CM-2026-1104`,s={room1:{time:`09:00`,title:`物理隔离课`,fallback:{summary:`未到场 · 1 米线形同虚设`,verdict:`你没来守线，它自己翻过来了，现在正坐在你枕头上。`}},room2:{time:`14:00`,title:`悔过专注室`,fallback:{summary:`悔过书 0 字 · 键盘已被占领`,verdict:`检讨由猫代写，全文：「喵喵喵喵喵」，情真意切。`}},room3:{time:`19:00`,title:`晚自习实操`,fallback:{summary:`自习缺席 · 书桌被猫霸占`,verdict:`教官背过身的那一刻，你的手比你的脑子诚实。`}},finale:{time:`21:00`,title:`结业窗口`,fallback:{summary:`毕业证未领 · 默认留院观察`,verdict:`没领证，窗口直接盖章：建议长期留院，陪猫。`}}},c=[`room1`,`room2`,`room3`,`finale`];function l(e){return c.map(t=>{let n=s[t],r=e[t],i=r?.summary?.trim(),a=r?.verdict?.trim(),o=!!(i||a);return{id:t,time:n.time,title:n.title,summary:i||n.fallback.summary,verdict:a||n.fallback.verdict,played:o}})}var u=1080,d=`#c93b2b`,f=`#F6EFE0`,p=`#5a4b3d`,m=`#8a7560`,h=`#e7849a`,g=`#D8C7A0`,_=`"PingFang SC","Hiragino Sans GB","Microsoft YaHei","Noto Sans SC",sans-serif`,v=`"Songti SC","STSong","SimSun","Noto Serif SC",serif`,y=`"Kaiti SC","STKaiti","KaiTi","BiauKai","Xingkai SC",cursive`;function b(e){return new Promise((t,n)=>{let r=new Image;r.onload=()=>t(r),r.onerror=()=>n(Error(`cat png load failed`)),r.src=new URL(e,document.baseURI).href})}function x(e,t,n){let r=[],i=``;for(let a of t)e.measureText(i+a).width>n&&i?(r.push(i),i=a):i+=a;return i&&r.push(i),r}function S(e,t,n,r,i,a){e.beginPath(),e.moveTo(t+a,n),e.arcTo(t+r,n,t+r,n+i,a),e.arcTo(t+r,n+i,t,n+i,a),e.arcTo(t,n+i,t,n,a),e.arcTo(t,n,t+r,n,a),e.closePath()}function C(e,t,n,r,i,a,o){e.save(),e.translate(t+r/2,n+i/2),e.rotate(a*Math.PI/180),e.globalAlpha=.9,e.strokeStyle=d,e.fillStyle=d,e.lineWidth=7,S(e,-r/2,-i/2,r,i,12),e.stroke(),e.lineWidth=2.5,S(e,-r/2+12,-i/2+12,r-24,i-24,7),e.stroke(),e.textAlign=`center`,e.textBaseline=`middle`;let s=-(o.reduce((e,t)=>e+t.size+(t.gap??0),0)-(o[o.length-1].gap??0))/2;for(let t of o)e.font=`${t.weight??900} ${t.size}px ${v}`,e.fillText(t.text,0,s+t.size/2),s+=t.size+(t.gap??0);e.restore()}function w(e,t,n,r,i){e.save(),e.translate(t,n),e.scale(r/24,r/24),e.fillStyle=i,e.beginPath(),e.moveTo(0,9),e.bezierCurveTo(-14,-2,-8,-12,0,-5),e.bezierCurveTo(8,-12,14,-2,0,9),e.fill(),e.restore()}async function T(e){let t=i[e.catBreed]??i.white,n=e.catName?.trim()||t.nick,r=l(e.roomResults),s=null;try{s=await b(a(e.catBreed,`belly`))}catch{s=null}let c=document.createElement(`canvas`).getContext(`2d`);c.font=`800 31px ${_}`;let T=r.map(e=>x(c,e.summary,762));c.font=`500 31px ${y}`;let E=r.map(e=>x(c,e.verdict,762)),D=r.map((e,t)=>46+T[t].length*40+E[t].length*44+34),O=900+D.reduce((e,t)=>e+t,0)+30,k=O+190,A=document.createElement(`canvas`);A.width=u,A.height=k;let j=A.getContext(`2d`);j.textBaseline=`alphabetic`,j.fillStyle=f,j.fillRect(0,0,u,k),j.strokeStyle=`rgba(180,160,120,0.13)`,j.lineWidth=2;for(let e=60;e<k;e+=54)j.beginPath(),j.moveTo(0,e),j.lineTo(u,e),j.stroke();j.strokeStyle=p,j.lineWidth=5,S(j,30,30,1020,k-60,24),j.stroke(),j.lineWidth=2,S(j,46,46,988,k-92,16),j.stroke();let ee=`戒猫瘾基地 · 全院总诊断书`;j.font=`900 54px ${v}`;let te=j.measureText(ee).width,M=Math.min(912,te+84);if(C(j,(u-M)/2,96,M,112,-1.5,[{text:ee,size:54}]),j.textAlign=`center`,j.fillStyle=m,j.font=`600 27px ${v}`,j.fillText(`病历号 ${o}　·　猫咖营业中，欢迎随时复诊`,u/2,268),s){let e=Math.min(560/s.naturalWidth,440/s.naturalHeight),t=s.naturalWidth*e,n=s.naturalHeight*e;j.drawImage(s,84+(560-t)/2,330+(440-n)/2,t,n)}else j.fillStyle=p,j.font=`800 36px ${_}`,j.textAlign=`center`,j.fillText(`（${t.name}翻肚皮）`,364,550);j.textAlign=`left`,j.fillStyle=m,j.font=`700 28px ${_}`,j.fillText(`主治致瘾源`,682,386),j.fillStyle=p,j.font=`500 46px ${y}`,x(j,`${t.name} · ${n}`,314).forEach((e,t)=>j.fillText(e,682,448+t*58)),C(j,692,534,286,196,-7,[{text:`无药可救`,size:66,gap:14},{text:`欢迎常来猫咖`,size:33,weight:800}]),j.textAlign=`left`,j.fillStyle=p,j.font=`900 36px ${v}`,j.fillText(`四项考核 · 全院评语`,84,854),j.strokeStyle=g,j.lineWidth=3,j.setLineDash([10,8]),j.beginPath(),j.moveTo(484,842),j.lineTo(996,842),j.stroke(),j.setLineDash([]);let N=900;r.forEach((e,t)=>{j.fillStyle=e.played?h:`#d9b9b0`,j.beginPath(),j.arc(98,N+22,9,0,Math.PI*2),j.fill(),j.textAlign=`left`,j.fillStyle=e.played?d:`#b99b92`,j.font=`900 34px ${_}`,j.fillText(e.time,122,N+34),j.fillStyle=p,j.font=`900 34px ${_}`,j.fillText(e.title,234,N+34),j.fillStyle=e.played?p:m,j.font=`800 31px ${_}`,T[t].forEach((e,t)=>j.fillText(e,234,N+34+46+t*40-6));let n=N+34+46+T[t].length*40-6+4;j.fillStyle=e.played?`#4a3d31`:m,j.font=`500 31px ${y}`,E[t].forEach((e,t)=>j.fillText(e,234,n+t*44)),N+=D[t]});let P=O;return j.strokeStyle=p,j.lineWidth=2,j.beginPath(),j.moveTo(84,P+40),j.lineTo(504,P+40),j.stroke(),j.textAlign=`left`,j.fillStyle=m,j.font=`600 25px ${v}`,j.fillText(`主治猫奴签字（已沦陷，不予执行）`,84,P+82),j.font=`500 24px ${v}`,j.fillText(`本诊断书纯属搞笑，请放心摸猫。`,84,P+122),w(j,956,P+70,56,h),await new Promise((e,t)=>{A.toBlob(n=>n?e(n):t(Error(`toBlob failed`)),`image/png`)})}var E=7,D=3,O=195,k=34,A=12,j=[`idle`,`paw`,`belly`,`squish`,`dangle`],ee={1:`第 1/3 阶段 · 试探蹭蹭`,2:`第 2/3 阶段 · 赖皮猫饼（有点沉，用力推！）`,3:`第 3/3 阶段 · 粘人冲刺`},te={1:[`就贴一下嘛…`,`我刚洗完澡香香的…`],2:[`我动不了了，自己滚过来的…`,`就躺在线边上晒太阳…`],3:[`线是画给别人的！`,`再近一厘米就好…`,`求求你摸一下嘛！`]},M={1:[`喵呜…推我干嘛`,`就蹭一下都不行！`],2:[`我只是重了一点点！`,`肚皮这么软你忍心推吗…`],3:[`线是画给别人的！`,`再近一厘米就好…`,`求求你摸一下嘛！`]},N=`
.r1-root {
  --r1-paper: #F6EFE0;
  --r1-ink: #5a4b3d;
  --r1-ink-soft: #8a6a48;
  --r1-pink: #e7849a;
  --r1-red: #c93b2b;
  position: absolute;
  inset: 0;
  display: grid;
  grid-template-rows: calc(var(--safe-t, 0px) + 46px) 34px minmax(0, 1fr) minmax(96px, 15%);
  background: var(--r1-paper);
  color: var(--r1-ink);
  font-family: var(--font-ui, "PingFang SC", sans-serif);
  overflow: hidden;
  touch-action: none;
  -webkit-user-select: none;
  user-select: none;
}
.r1-root * { box-sizing: border-box; }
.r1-top {
  display: grid;
  grid-template-columns: 1fr auto 1fr;
  align-items: center;
  padding: var(--safe-t, 0px) 10px 0 16px;
  min-height: 46px;
  z-index: 4;
}
.r1-progress {
  display: flex;
  align-items: center;
  gap: 7px;
  color: #b49a78;
  font: 600 13px/1 var(--font-hand, "Kaiti SC", serif);
  letter-spacing: 0.06em;
}
.r1-dot {
  width: 9px;
  height: 9px;
  border-radius: 50%;
  border: 1.5px solid #b49a78;
  background: transparent;
}
.r1-dot.is-now {
  border-color: var(--r1-pink);
  background: var(--r1-pink);
}
.r1-step { margin-left: 4px; }
.r1-hearts {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
  min-width: 72px;
}
.r1-heart {
  color: rgba(201, 59, 43, 0.22);
  font-size: 16px;
  line-height: 1;
  transition: color 0.2s, transform 0.2s;
}
.r1-heart.is-on { color: var(--r1-red); }
.r1-heart.is-lost { transform: scale(0.86); }
.r1-mute {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  min-width: 36px;
}
.r1-mute .cl-mute.in-room {
  position: relative;
  top: auto;
  right: auto;
}
.r1-wavebar {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0 16px;
  color: var(--r1-ink-soft);
  font: 600 13px/1.25 var(--font-hand, "Kaiti SC", serif);
  letter-spacing: 0.03em;
  text-align: center;
}
.r1-stage {
  position: relative;
  min-height: 0;
  overflow: hidden;
}
.r1-nest {
  position: absolute;
  left: 50%;
  top: 4.5%;
  width: min(228px, 64%);
  height: 86px;
  transform: translateX(-50%);
  pointer-events: none;
  z-index: 1;
}
.r1-nest-pad {
  width: 100%;
  height: 100%;
  border-radius: 50%;
  background: radial-gradient(ellipse at 50% 38%, #f4e6cc 0%, #ead6b4 58%, #e0c79a 100%);
  border: 1.5px dashed rgba(138, 106, 72, 0.34);
  box-shadow: inset 0 -8px 12px rgba(160, 120, 70, 0.1), 0 5px 0 rgba(180, 140, 90, 0.1);
}
.r1-nest-label {
  position: absolute;
  left: 50%;
  top: 50%;
  transform: translate(-50%, -50%);
  padding: 1px 8px;
  border: 1px dashed rgba(138, 106, 72, 0.42);
  border-radius: 99px;
  color: #8a6a48;
  background: rgba(246, 239, 224, 0.72);
  font: 600 11px/1.2 var(--font-hand, "Kaiti SC", serif);
  letter-spacing: 0.14em;
  white-space: nowrap;
}
.r1-line {
  position: absolute;
  left: 18px;
  right: 18px;
  height: 0;
  border-top: 1.5px dashed rgba(201, 59, 43, 0.55);
  pointer-events: none;
  z-index: 2;
}
.r1-line-label {
  position: absolute;
  left: 50%;
  top: -11px;
  transform: translateX(-50%);
  padding: 0 8px;
  background: var(--r1-paper);
  color: #b06a58;
  font: 600 11px/1 var(--font-hand, "Kaiti SC", serif);
  letter-spacing: 0.12em;
  white-space: nowrap;
}
.r1-cat {
  position: absolute;
  width: 195px;
  height: 195px;
  z-index: 5;
  cursor: grab;
  touch-action: none;
  will-change: left, top, transform;
}
.r1-cat img {
  width: 100%;
  height: 100%;
  object-fit: contain;
  pointer-events: none;
  -webkit-user-drag: none;
  filter: drop-shadow(0 8px 10px rgba(120, 80, 40, 0.12));
}
.r1-cat.is-idle img { animation: r1Breathe 2.6s ease-in-out infinite; }
.r1-cat.is-drag { cursor: grabbing; z-index: 8; }
.r1-cat.is-bounce img { animation: r1Bounce 0.42s cubic-bezier(.3,1.6,.5,1); }
.r1-cat.is-heavy img { transform-origin: 50% 80%; }
.r1-cat.is-heavy.is-drag img { animation: r1Squish 0.28s ease-in-out infinite; }
.r1-cat.is-belly { animation: r1Roll 0.9s ease-in-out infinite; }
.r1-bubble {
  position: absolute;
  left: 50%;
  top: 8px;
  transform: translate(-50%, -100%) scale(0.9);
  max-width: 78%;
  padding: 6px 12px;
  border-radius: 16px;
  background: #fffdf6;
  border: 1px solid rgba(170, 140, 100, 0.32);
  color: var(--r1-ink);
  font: 700 13px/1.3 var(--font-hand, "Kaiti SC", serif);
  white-space: nowrap;
  opacity: 0;
  pointer-events: none;
  z-index: 9;
  transition: opacity 0.18s, transform 0.18s;
}
.r1-bubble.is-show {
  opacity: 1;
  transform: translate(-50%, -100%) scale(1);
}
.r1-guide {
  position: absolute;
  width: 86px;
  pointer-events: none;
  z-index: 7;
  opacity: 0;
  text-align: center;
}
.r1-guide.is-show { opacity: 1; }
.r1-guide i {
  display: block;
  width: 0;
  height: 28px;
  margin: 0 auto;
  border-left: 2px dashed rgba(231, 132, 154, 0.85);
}
.r1-guide b {
  display: block;
  width: 16px;
  height: 16px;
  margin: -2px auto 4px;
  border-radius: 50% 50% 50% 4px;
  background: rgba(231, 132, 154, 0.55);
  transform: rotate(-20deg);
  animation: r1Hand 1.2s ease-in-out infinite;
}
.r1-guide span {
  display: block;
  color: #c46d82;
  font: 700 11px/1.2 var(--font-hand, "Kaiti SC", serif);
  white-space: nowrap;
}
.r1-fx {
  position: absolute;
  inset: 0;
  pointer-events: none;
  z-index: 10;
  overflow: hidden;
}
.r1-heartfly, .r1-float {
  position: absolute;
  pointer-events: none;
  animation: r1Fly 1.1s ease-out forwards;
}
.r1-heartfly { color: var(--r1-pink); font-size: 18px; }
.r1-float {
  color: var(--r1-ink-soft);
  font: 700 14px/1.2 var(--font-hand, "Kaiti SC", serif);
  white-space: nowrap;
}
.r1-stamp {
  position: absolute;
  left: 18px;
  bottom: 18px;
  padding: 8px 10px 7px;
  border: 2.5px solid var(--r1-red);
  color: var(--r1-red);
  font: 800 18px/1.05 var(--font-hand, "Kaiti SC", serif);
  letter-spacing: 0.12em;
  transform: rotate(-12deg) scale(1.4);
  opacity: 0;
  z-index: 11;
}
.r1-stamp.is-show {
  opacity: 0.92;
  transform: rotate(-12deg) scale(1);
  transition: opacity 0.18s, transform 0.22s cubic-bezier(.3,1.5,.5,1);
}
.r1-bottom {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: flex-start;
  padding: 6px 20px calc(var(--safe-b, 0px) + 12px);
  min-height: 0;
}
.r1-play {
  width: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
}
.r1-hint {
  margin: 0 0 10px;
  color: var(--r1-ink-soft);
  font: 600 13px/1.35 var(--font-hand, "Kaiti SC", serif);
  text-align: center;
}
.r1-bar {
  width: min(220px, 72%);
  height: 3px;
  border-radius: 99px;
  background: rgba(231, 132, 154, 0.18);
  overflow: hidden;
}
.r1-bar i {
  display: block;
  height: 100%;
  width: 0;
  background: var(--r1-pink);
  transition: width 0.25s ease;
}
.r1-end {
  display: none;
  width: 100%;
  flex-direction: column;
  align-items: center;
  gap: 10px;
}
.r1-root.is-done .r1-play { display: none; }
.r1-root.is-done .r1-end { display: flex; }
.r1-note {
  margin: 0;
  color: var(--r1-ink);
  font: 700 14px/1.4 var(--font-hand, "Kaiti SC", serif);
  text-align: center;
}
.r1-next {
  width: min(280px, 86%);
  height: 48px;
  border: 0;
  border-radius: 24px;
  background: var(--r1-red);
  color: #fff8f2;
  font: 700 16px/1 var(--font-hand, "Kaiti SC", serif);
  letter-spacing: 0.04em;
  box-shadow: 0 3px 0 #9a2c20;
}
.r1-next:active { transform: translateY(1px); }
.r1-root.is-shake { animation: r1Shake 0.32s ease; }
@keyframes r1Breathe {
  0%, 100% { transform: translateY(0) scale(1, 1); }
  50% { transform: translateY(-3px) scale(1.015, 0.985); }
}
@keyframes r1Bounce {
  0% { transform: translateY(0) scale(1, 1); }
  35% { transform: translateY(-16px) scale(1.08, 0.9); }
  100% { transform: translateY(0) scale(1, 1); }
}
@keyframes r1Squish {
  0%, 100% { transform: scale(1.04, 0.94); }
  50% { transform: scale(0.96, 1.05); }
}
@keyframes r1Roll {
  0%, 100% { transform: translate(-50%, 0) rotate(-4deg); }
  50% { transform: translate(-50%, 0) rotate(4deg); }
}
@keyframes r1Hand {
  0%, 100% { transform: rotate(-20deg) translateY(0); }
  50% { transform: rotate(-20deg) translateY(-8px); }
}
@keyframes r1Fly {
  0% { opacity: 0; transform: translateY(8px) scale(0.8); }
  20% { opacity: 1; }
  100% { opacity: 0; transform: translateY(-42px) scale(1.05); }
}
@keyframes r1Shake {
  0%, 100% { transform: translateX(0); }
  25% { transform: translateX(-4px); }
  50% { transform: translateX(4px); }
  75% { transform: translateX(-2px); }
}
@media (prefers-reduced-motion: reduce) {
  .r1-cat.is-idle img,
  .r1-cat.is-belly,
  .r1-cat.is-heavy.is-drag img,
  .r1-guide b { animation: none; }
}
`;function P(e,t,n){return Math.min(n,Math.max(t,e))}function ne(e){return e<2?1:e<4?2:3}function re(e){return e<2?4800:e<4?4600:[3500,3200,2900][e-4]??2900}function ie(e){return e===1?52:e===2?90:68}function ae(e){let t=t=>e.poseUrl?e.poseUrl(t):a(e.catBreed??`white`,t),n=e.catName??`糯米`;j.forEach(e=>{let n=new Image;n.src=t(e),n.decode?.().catch(()=>void 0)});let r=new Set,i=(e,t)=>{let n=window.setTimeout(()=>{r.delete(n),s&&e()},t);return r.add(n),n},o=()=>{r.forEach(e=>window.clearTimeout(e)),r.clear()},s=!0,c=`boot`,l=1,u=D,d=0,f=!1,p=!1,m=!1,h=null,g=0,_=0,v=0,y=0,b=0,x=0,S=0,C=0,w=0,T=0,ae=0,oe=1,F=0,I=0,se=0,L=0,ce=0,le=0,ue=0,de=0,et=0,tt=0,nt=`idle`,rt=document.createElement(`style`);rt.className=`r1-style`,rt.textContent=N;let R=document.createElement(`div`);R.className=`r1-root`,R.innerHTML=`
    <header class="r1-top">
      <div class="r1-progress" aria-label="进度 1/3 隔离课">
        <span class="r1-dot is-now"></span>
        <span class="r1-dot"></span>
        <span class="r1-dot"></span>
        <span class="r1-step">1/3 隔离课</span>
      </div>
      <div class="r1-hearts" data-testid="r1-hearts" aria-label="理智防线">
        <span class="r1-heart is-on">♥</span>
        <span class="r1-heart is-on">♥</span>
        <span class="r1-heart is-on">♥</span>
      </div>
      <div class="r1-mute"></div>
    </header>
    <div class="r1-wavebar"></div>
    <section class="r1-stage">
      <div class="r1-nest">
        <div class="r1-nest-pad"></div>
        <span class="r1-nest-label">安全猫窝</span>
      </div>
      <div class="r1-line"><span class="r1-line-label">── 1 米安全隔离线 ──</span></div>
      <div class="r1-cat is-idle" data-testid="r1-cat">
        <img alt="${n}" draggable="false" />
      </div>
      <div class="r1-bubble"></div>
      <div class="r1-guide" aria-hidden="true"><i></i><b></b><span>往上拖回猫窝</span></div>
      <div class="r1-fx"></div>
      <div class="r1-stamp"></div>
    </section>
    <footer class="r1-bottom">
      <div class="r1-play">
        <p class="r1-hint">按住把${n}向上推回猫窝</p>
        <div class="r1-bar"><i></i></div>
      </div>
      <div class="r1-end">
        <p class="r1-note"></p>
        <button type="button" class="r1-next" data-testid="r1-next-btn">前往 2 号悔过室 →</button>
      </div>
    </footer>
  `;let it=e.root.style.position,z=e.root.style.width,at=e.root.style.height,B=e.root.style.flex;e.root.style.position=`relative`,e.root.style.width=`100%`,e.root.style.height=`100%`,e.root.style.flex=`1`,e.root.append(rt,R);let ot=R.querySelector(`.r1-mute`),V=e.mountMuteBtn(ot),st=R.querySelector(`.r1-wavebar`),H=R.querySelector(`.r1-stage`),ct=R.querySelector(`.r1-line`),U=R.querySelector(`.r1-cat`),lt=U.querySelector(`img`),W=R.querySelector(`.r1-bubble`),ut=R.querySelector(`.r1-guide`),dt=R.querySelector(`.r1-fx`),en=R.querySelector(`.r1-stamp`),tn=R.querySelector(`.r1-hint`),G=R.querySelector(`.r1-bar i`),nn=R.querySelector(`.r1-note`),rn=R.querySelector(`.r1-next`),an=Array.from(R.querySelectorAll(`.r1-heart`)),K=()=>{e.setRoomState({room:`room1`,stage:l,repelled:d,targetRepels:E,hearts:u,pose:nt,done:f})},q=e=>{nt=e,lt.src=t(e),lt.alt=n,U.classList.toggle(`is-belly`,e===`belly`&&c===`approach`&&!m),U.classList.toggle(`is-heavy`,l===2),K()},on=()=>{an.forEach((e,t)=>{let n=t<u;e.classList.toggle(`is-on`,n),e.classList.toggle(`is-lost`,!n)})},J=()=>{let e=H.clientHeight||520,t=Math.round(e*.74);return ct.style.top=`${t}px`,t},sn=()=>Math.min(O,Math.round((H.clientWidth||390)*.52)),Y=(e,t)=>{C=e,w=t;let n=sn();U.style.width=`${n}px`,U.style.height=`${n}px`,U.style.left=`${e}px`,U.style.top=`${t}px`,U.classList.contains(`is-belly`)||(U.style.transform=`translate(-50%, 0)`)},X=()=>(H.clientWidth||390)*.5,Z=()=>Math.max(18,Math.round((H.clientHeight||520)*.078)),cn=()=>J()-sn()*.78,ln=()=>Math.min((H.clientHeight||520)-sn()-8,J()-sn()*.22),un=()=>w+sn()*.86,dn=()=>{let e=H.getBoundingClientRect(),t=U.getBoundingClientRect();W.style.left=`${t.left-e.left+t.width/2}px`,W.style.top=`${Math.max(18,t.top-e.top-6)}px`},Q=(e,t=!1)=>{W.textContent=e,dn(),W.classList.add(`is-show`),t||i(()=>W.classList.remove(`is-show`),1400)},er=()=>{W.classList.remove(`is-show`)},tr=()=>{ut.classList.remove(`is-show`)},nr=()=>{let e=H.getBoundingClientRect(),t=U.getBoundingClientRect();ut.style.left=`${Math.min((H.clientWidth||390)-90,t.left-e.left+t.width-8)}px`,ut.style.top=`${t.top-e.top+t.height*.28}px`,ut.classList.add(`is-show`)},rr=e=>{let t=H.getBoundingClientRect(),n=U.getBoundingClientRect(),r=n.left-t.left+n.width/2,a=n.top-t.top+24;for(let t=0;t<e;t++){let n=document.createElement(`span`);n.className=`r1-heartfly`,n.textContent=`♥`,n.style.left=`${r+(t-(e-1)/2)*22}px`,n.style.top=`${a}px`,dt.append(n),i(()=>n.remove(),1100)}},ir=()=>{e.juice.addTrauma(.28),R.classList.remove(`is-shake`),R.offsetWidth,R.classList.add(`is-shake`),i(()=>R.classList.remove(`is-shake`),340)},ar=()=>{st.textContent=ee[l],G.style.width=`${Math.round(d/E*100)}%`,tn.textContent=`按住把${n}向上推回猫窝`},$=()=>{u=Math.max(0,u-1),on()},or=t=>{f||(f=!0,c=`done`,m=!1,tr(),er(),U.classList.remove(`is-drag`,`is-idle`,`is-belly`,`is-heavy`),q(`belly`),e.audio.purr(),t?(Y(X(),ln()),en.textContent=`隔离失效`,nn.textContent=`扛住了三轮撒娇攻势，最后一秒还是被${n}滑铲钻进了怀里！`,e.onComplete({summary:`守住3轮 · 仍被滑铲钻怀`,verdict:`扛住了三轮撒娇攻势，最后一秒还是被${n}滑铲钻进了怀里！`,metrics:{heartsLeft:u,repelled:d,stage:l,targetRepels:E}})):(Y(X(),ln()),en.textContent=`防线失守`,nn.textContent=`理智防线全线崩溃，还没撑完三轮就抱着${n}不撒手了。`,e.onComplete({summary:`3颗心归零 · 当场沦陷`,verdict:`理智防线全线崩溃，还没撑完三轮就抱着${n}不撒手了。`,metrics:{heartsLeft:u,repelled:d,stage:l,targetRepels:E}})),en.classList.add(`is-show`),e.audio.stamp(),R.classList.add(`is-done`),K())},sr=()=>{c=`climaxWait`,m=!1,tr(),U.classList.remove(`is-drag`,`is-belly`,`is-heavy`),U.classList.add(`is-idle`),q(`idle`),Y(X(),Z()),Q(`哼，那我放大招了！`,!0),i(()=>{s&&!f&&(er(),c=`climaxSlide`,U.classList.remove(`is-idle`),q(`belly`),rr(7),e.audio.meow(),L=w,ce=ln(),le=performance.now())},450)},cr=()=>{s&&!f&&(u<=0?or(!1):d>=E?sr():ei())},lr=(t,n=l)=>{if(c=`return`,m=!1,h=null,tr(),U.classList.remove(`is-drag`,`is-belly`),U.classList.add(`is-bounce`),I=w,se=performance.now(),!t){n===2?(q(`belly`),e.audio.squish()):(q(d%2==0?`paw`:`idle`),d%2==0?e.audio.meow():e.audio.squish());let t=M[n],r=n===1?d-1:n===2?d-3:d-5;Q(t[r]??t[0]??`喵呜…`)}i(()=>U.classList.remove(`is-bounce`),430)},ur=()=>{if(c!==`approach`||f)return;let e=l;d+=1,ar(),K(),lr(!1,e)},dr=()=>{c!==`approach`||f||(c=`breach`,m=!1,h=null,tr(),U.classList.remove(`is-drag`,`is-idle`,`is-belly`),q(`squish`),Y(C,ln()),rr(6),e.audio.meow(),$(),ir(),Q(`蹭到了！真香…`,!0),K(),i(()=>{er(),u<=0?or(!1):lr(!0)},850))},ei=()=>{if(!s||f)return;l=ne(d),c=`approach`,x=0,S=0,U.classList.remove(`is-drag`,`is-idle`,`is-bounce`);let e=l===2?`belly`:d%2==0?`paw`:`idle`;q(e),e===`idle`&&U.classList.add(`is-idle`),T=Z(),ae=cn(),oe=re(d),F=performance.now(),et=Math.random()*Math.PI*2,tt=0,Y(X(),T);let t=te[l],n=l===1?d:l===2?d-2:d-4;Q(t[n]??t[0]??`就贴一下嘛…`,!0),ar(),d===0&&i(()=>nr(),280),K()},ti=e=>{if(!s)return;let t=de?Math.min(.05,(e-de)/1e3):0;if(de=e,J(),c===`approach`&&!m){let n=P((e-F)/oe,0,1),r=T+(ae-T)*n;et+=t*(l===3?7.4:l===2?4.6:3.4);let i=l===3?18:l===2?14:6,a=X()+Math.sin(et)*i;if(Y(a,r),tt+=t,l!==2&&tt>.42){tt=0;let e=nt===`paw`?`idle`:`paw`;q(e),U.classList.toggle(`is-idle`,e===`idle`)}W.classList.contains(`is-show`)&&dn(),ut.classList.contains(`is-show`)&&nr(),(n>=1||un()>=J())&&dr()}else if(c===`return`){let t=P((e-se)/320,0,1),n=1-(1-t)*(1-t);Y(X(),I+(Z()-I)*n),W.classList.contains(`is-show`)&&dn(),t>=1&&(U.classList.add(`is-idle`),ne(d)!==2&&q(`idle`),c=`boot`,i(()=>cr(),180))}else if(c===`climaxSlide`){let t=P((e-le)/720,0,1),n=t*t;Y(X()+Math.sin(t*Math.PI)*10,L+(ce-L)*n),t>=1&&or(!0)}ue=requestAnimationFrame(ti)},ni=()=>S>=ie(l)||v-w>=ie(l)||w<=Z()+8&&v-w>=18||x>=2,ri=t=>{if(s&&!f&&(t.preventDefault(),e.audio.unlock(),c===`approach`)){m=!0,h=t.pointerId,g=t.clientX,_=t.clientY,y=t.clientY,v=w,b=0,S=Math.max(0,S),U.classList.add(`is-drag`),U.classList.remove(`is-idle`,`is-belly`),l===1||l===3?q(`dangle`):(q(`belly`),e.audio.squish(.42));try{U.setPointerCapture(t.pointerId)}catch{}p||(p=!0,tr())}},ii=e=>{if(!m||c!==`approach`||h!==null&&e.pointerId!==h)return;let t=e.clientX-g,n=e.clientY-_;b=Math.max(b,Math.hypot(t,n));let r=y-e.clientY;r>0&&(S+=r);let i=(e.clientY-y)*(l===2?.62:1);y=e.clientY;let a=P(w+i,Z()-8,cn()+18);Y(C,a),W.classList.contains(`is-show`)&&dn(),b>A&&ni()&&(m=!1,h=null,U.classList.remove(`is-drag`),ur())},ai=t=>{if(h!==null&&t.pointerId!==h)return;try{U.releasePointerCapture(t.pointerId)}catch{}if(h=null,!m||c!==`approach`){m=!1;return}if(m=!1,U.classList.remove(`is-drag`),b<=A){x+=1,S+=k;let t=P(w-k,Z()-4,cn()+8);Y(C,t),nr(),l===2?e.audio.squish(.38):e.audio.meow(.55)}if(ni()){ur();return}l===2?q(`belly`):(q(`paw`),U.classList.add(`is-idle`)),T=w;let n=Math.max(.18,(cn()-w)/Math.max(1,cn()-Z()));oe=Math.max(700,re(d)*n),F=performance.now(),ae=cn()},oi=()=>{e.audio.click(),e.onNext()},si=e=>{e.preventDefault()};return U.addEventListener(`pointerdown`,ri),U.addEventListener(`pointermove`,ii),U.addEventListener(`pointerup`,ai),U.addEventListener(`pointercancel`,ai),U.addEventListener(`contextmenu`,si),rn.addEventListener(`click`,oi),q(`idle`),on(),J(),Y(X(),Z()),ar(),K(),i(()=>ei(),520),ue=requestAnimationFrame(ti),()=>{s=!1,m=!1,c=`done`,ue&&cancelAnimationFrame(ue),ue=0,o(),U.removeEventListener(`pointerdown`,ri),U.removeEventListener(`pointermove`,ii),U.removeEventListener(`pointerup`,ai),U.removeEventListener(`pointercancel`,ai),U.removeEventListener(`contextmenu`,si),rn.removeEventListener(`click`,oi),V(),e.audio.stopPurrLoop(),R.remove(),rt.remove(),e.root.style.position=it,e.root.style.width=z,e.root.style.height=at,e.root.style.flex=B}}var oe={id:`room1`,title:`09:00 物理隔离课：守住 1 米线！`,mount(e){return ae(e)}},F=[`人一旦染上猫，这辈子就彻底完了。`,`本人痛定思痛，从此路过猫咖绝不回头。`,`从今往后彻底戒断，绝不再吸一口——`],I=F.join(``).length,se=F[0].length,L=F[0].length+F[1].length,ce=[`哈基米`,`喵喵喵`],le=[`键盘热乎乎的嘛…`,`别拎我呀…`,`我就踩一下…`],ue=2200,de=800,et=1300,tt=1500,nt=3600,rt=450,R=`
.r2-root {
  --r2-paper: #F6EFE0;
  --r2-ink: #5a4b3d;
  --r2-ink-soft: #8a6a48;
  --r2-pink: #e7849a;
  --r2-red: #c93b2b;
  position: absolute;
  inset: 0;
  display: grid;
  grid-template-rows: calc(var(--safe-t, 0px) + 46px) 18% minmax(0, 1fr) minmax(132px, 22%);
  background: var(--r2-paper);
  color: var(--r2-ink);
  font-family: var(--font-ui, 'PingFang SC', sans-serif);
  overflow: hidden;
  touch-action: none;
  user-select: none;
  -webkit-user-select: none;
}
.r2-root * { box-sizing: border-box; }
.r2-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: var(--safe-t, 0px) 10px 0 16px;
  min-height: 46px;
}
.r2-progress {
  display: flex;
  align-items: center;
  gap: 7px;
  color: var(--r2-ink-soft);
  font: 600 13px/1 var(--font-hand, 'Kaiti SC', serif);
  letter-spacing: 0.06em;
}
.r2-dot {
  width: 9px;
  height: 9px;
  border-radius: 50%;
  border: 1.5px solid #b49a78;
  background: transparent;
}
.r2-dot.is-on {
  border-color: var(--r2-pink);
  background: var(--r2-pink);
}
.r2-step { margin-left: 6px; }
.r2-stage-label {
  margin-left: 8px;
  color: #b49a78;
  font: 600 12px/1 var(--font-hand, 'Kaiti SC', serif);
}
.r2-mute-slot {
  position: relative;
  width: 36px;
  height: 36px;
  flex: none;
}
.r2-mute-slot .cl-mute.in-room {
  position: relative;
  top: auto;
  right: auto;
}
.r2-paper {
  margin: 4px 22px 0;
  padding: 8px 14px 10px;
  background: rgba(255, 251, 240, 0.55);
  border-radius: 14px;
  min-height: 0;
}
.r2-paper-title {
  margin: 0 0 6px;
  font: 600 12px/1 var(--font-hand, 'Kaiti SC', serif);
  letter-spacing: 0.18em;
  color: #b49a78;
}
.r2-line {
  margin: 0;
  min-height: 1.35em;
  font: 600 13.5px/1.45 var(--font-hand, 'Kaiti SC', serif);
  color: var(--r2-ink);
}
.r2-line.is-void {
  color: var(--r2-red);
  font-weight: 700;
}
.r2-gib {
  min-height: 1.2em;
  margin-top: 2px;
  font: 600 12px/1.3 var(--font-hand, 'Kaiti SC', serif);
  color: #d48aa0;
  letter-spacing: 0.04em;
}
.r2-stage {
  position: relative;
  min-height: 0;
  overflow: hidden;
}
.r2-keyboard {
  position: absolute;
  left: 50%;
  top: 16%;
  width: min(342px, 90%);
  height: 138px;
  transform: translateX(-50%);
  padding: 12px 10px 14px;
  border: 0;
  border-radius: 16px 16px 12px 12px;
  background: linear-gradient(180deg, #f3ead6 0%, #e7d8bc 100%);
  box-shadow: 0 8px 0 rgba(176, 146, 104, 0.18);
  z-index: 1;
  cursor: pointer;
  touch-action: none;
}
.r2-kb-row {
  display: flex;
  justify-content: center;
  gap: 5px;
  margin-bottom: 6px;
  pointer-events: none;
}
.r2-kb-row:last-child { margin-bottom: 0; }
.r2-key {
  flex: 1;
  max-width: 30px;
  height: 30px;
  border-radius: 6px;
  background: #f7f0e2;
  border: 1px solid rgba(138, 106, 72, 0.28);
  box-shadow: 0 2px 0 rgba(138, 106, 72, 0.16);
  pointer-events: auto;
  transition: transform 0.12s ease, background 0.12s ease, box-shadow 0.12s ease;
}
.r2-key.is-space { max-width: 96px; flex: 2.4; }
.r2-key.is-hot {
  background: #f6c3d0;
  border-color: rgba(231, 132, 154, 0.7);
  animation: r2Hot 0.72s ease-in-out infinite;
}
.r2-key.is-down {
  transform: translateY(2px) scale(0.96);
  background: #f3b3c4;
  box-shadow: 0 0 0 rgba(138, 106, 72, 0.16);
  animation: none;
}
@keyframes r2Hot {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-2px); }
}
.r2-cat {
  position: absolute;
  width: 215px;
  height: 215px;
  left: 50%;
  top: 8%;
  transform: translate(-50%, 0);
  z-index: 4;
  cursor: grab;
  touch-action: none;
  will-change: transform, left, top;
}
.r2-cat img {
  width: 100%;
  height: 100%;
  object-fit: contain;
  pointer-events: none;
  -webkit-user-drag: none;
  filter: drop-shadow(0 8px 10px rgba(120, 80, 40, 0.12));
}
.r2-cat.is-home img { animation: r2Breathe 2.6s ease-in-out infinite; }
.r2-cat.is-drag {
  cursor: grabbing;
  z-index: 9;
  transform: translate(-50%, -58%);
}
.r2-cat.is-drag img { animation: none; }
.r2-cat.is-peek {
  width: 128px;
  height: 128px;
  left: 50%;
  top: -58px;
  z-index: 3;
  cursor: default;
  transform: translate(-50%, 0);
  pointer-events: none;
}
.r2-cat.is-peek img { animation: r2Breathe 2.6s ease-in-out infinite; }
.r2-cat.is-belly {
  width: 248px;
  height: 188px;
  z-index: 6;
  cursor: pointer;
  transform: translate(-50%, 0);
}
.r2-cat.is-belly img { animation: none; }
.r2-cat.is-hop img { animation: r2Hop 0.42s ease; }
@keyframes r2Breathe {
  0%, 100% { transform: translateY(0) scale(1, 1); }
  50% { transform: translateY(-3px) scale(1.015, 0.985); }
}
@keyframes r2Hop {
  0% { transform: translateY(0); }
  40% { transform: translateY(-18px); }
  100% { transform: translateY(0); }
}
.r2-bubble {
  position: absolute;
  left: 50%;
  top: 2%;
  transform: translate(-50%, -100%) scale(0.86);
  padding: 6px 14px;
  border-radius: 16px;
  background: #fffdf6;
  border: 1px solid rgba(170, 140, 100, 0.38);
  color: #5a4b3d;
  font: 700 13px/1.3 var(--font-hand, 'Kaiti SC', serif);
  white-space: nowrap;
  opacity: 0;
  pointer-events: none;
  z-index: 10;
  box-shadow: 0 4px 12px rgba(150, 110, 60, 0.1);
  transition: opacity 0.2s, transform 0.2s;
}
.r2-bubble.is-show {
  opacity: 1;
  transform: translate(-50%, -100%) scale(1);
}
.r2-box {
  position: absolute;
  right: 16px;
  bottom: 10px;
  width: 126px;
  height: 96px;
  z-index: 2;
  overflow: visible;
  transform-origin: 50% 80%;
  transition: transform 0.22s cubic-bezier(.3,1.5,.5,1), filter 0.2s;
}
.r2-box-back,
.r2-box-front {
  position: absolute;
  left: 0;
  right: 0;
  border-radius: 4px 4px 8px 8px;
}
.r2-box-back {
  top: 18px;
  bottom: 0;
  background: linear-gradient(180deg, #d8b888 0%, #c9a36e 100%);
  border: 1.5px solid rgba(138, 106, 72, 0.35);
  box-shadow: inset 0 8px 10px rgba(90, 60, 20, 0.12);
  z-index: 1;
}
.r2-box-front {
  left: -2px;
  right: -2px;
  bottom: 0;
  height: 46px;
  background: linear-gradient(180deg, #e2c496 0%, #cda56e 70%, #c1965c 100%);
  border: 1.5px solid rgba(138, 106, 72, 0.38);
  border-top-color: rgba(255, 244, 220, 0.45);
  z-index: 5;
  box-shadow: 0 4px 0 rgba(150, 110, 60, 0.12);
}
.r2-box-flap {
  position: absolute;
  top: 8px;
  width: 28px;
  height: 18px;
  background: #d4b07a;
  border: 1.5px solid rgba(138, 106, 72, 0.3);
  z-index: 0;
}
.r2-box-flap.left { left: 4px; transform: rotate(-18deg); border-radius: 3px; }
.r2-box-flap.right { right: 4px; transform: rotate(18deg); border-radius: 3px; }
.r2-box.is-lid .r2-box-flap.left { transform: rotate(-32deg) translateY(-6px); }
.r2-box.is-lid .r2-box-flap.right { transform: rotate(32deg) translateY(-6px); }
.r2-box.is-near { transform: scale(1.08); }
.r2-box.is-near::after {
  content: '';
  position: absolute;
  inset: -8px;
  border: 1.5px dashed rgba(231, 132, 154, 0.85);
  border-radius: 12px;
  pointer-events: none;
}
.r2-box.is-shake { animation: r2Shake 0.8s ease; }
.r2-box.is-pop { animation: r2BoxPop 0.38s cubic-bezier(.3,1.6,.5,1); }
@keyframes r2Shake {
  0%, 100% { transform: translateX(0); }
  20% { transform: translateX(-3px) rotate(-2deg); }
  40% { transform: translateX(3px) rotate(2deg); }
  60% { transform: translateX(-2px); }
  80% { transform: translateX(2px); }
}
@keyframes r2BoxPop {
  0% { transform: scale(1); }
  40% { transform: scale(1.12, 0.92); }
  100% { transform: scale(1); }
}
.r2-box.is-slide {
  right: auto;
  left: 50%;
  top: 34%;
  bottom: auto;
  transform: translateX(-50%);
  transition: left 0.5s ease, right 0.5s ease, top 0.5s ease, bottom 0.5s ease, transform 0.5s ease;
  z-index: 5;
}
.r2-lid-tip {
  position: absolute;
  right: 8px;
  bottom: 112px;
  padding: 4px 8px;
  border-radius: 10px;
  background: rgba(255, 252, 243, 0.94);
  color: #8a6a48;
  font: 700 11px/1.3 var(--font-hand, 'Kaiti SC', serif);
  opacity: 0;
  pointer-events: none;
  z-index: 8;
  white-space: nowrap;
}
.r2-lid-tip.is-show { opacity: 1; }
.r2-guide {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
  z-index: 7;
  opacity: 0;
  transition: opacity 0.28s ease;
}
.r2-guide.is-show { opacity: 1; }
.r2-guide path {
  fill: none;
  stroke: #e7849a;
  stroke-width: 2;
  stroke-dasharray: 6 7;
  stroke-linecap: round;
  opacity: 0.75;
}
.r2-hand {
  position: absolute;
  width: 34px;
  height: 40px;
  pointer-events: none;
  z-index: 8;
  opacity: 0;
  visibility: hidden;
  animation: r2Hand 1.4s ease-in-out infinite;
}
.r2-hand.is-show { opacity: 1; visibility: visible; }
.r2-hand-tip {
  position: absolute;
  left: 50%;
  bottom: 18%;
  transform: translateX(-50%);
  padding: 4px 10px;
  border-radius: 12px;
  background: rgba(255, 252, 243, 0.92);
  color: #8a6a48;
  font: 700 12px/1.3 var(--font-hand, 'Kaiti SC', serif);
  opacity: 0;
  pointer-events: none;
  z-index: 8;
  white-space: nowrap;
}
.r2-hand-tip.is-show { opacity: 1; }
@keyframes r2Hand {
  0%, 100% { transform: translate(0, 0); }
  50% { transform: translate(6px, 8px); }
}
.r2-fx {
  position: absolute;
  inset: 0;
  pointer-events: none;
  z-index: 8;
  overflow: hidden;
}
.r2-star, .r2-heart {
  position: absolute;
  opacity: 0;
  animation: r2Float 1.15s ease-out forwards;
}
.r2-star { color: #f0a0b4; font-size: 16px; }
.r2-heart { color: #f3a0b4; font-size: 15px; }
@keyframes r2Float {
  0% { opacity: 0; transform: translate(-50%, 0) scale(0.4); }
  20% { opacity: 0.95; transform: translate(-50%, -8px) scale(1.05); }
  100% { opacity: 0; transform: translate(calc(-50% + var(--dx, 0px)), -54px) scale(1); }
}
.r2-stamp {
  position: absolute;
  left: 16px;
  bottom: 18px;
  width: 78px;
  height: 78px;
  display: grid;
  place-items: center;
  border: 2.5px solid var(--r2-red);
  border-radius: 8px;
  color: var(--r2-red);
  font: 800 15px/1.15 var(--font-hand, 'Kaiti SC', serif);
  letter-spacing: 0.12em;
  text-align: center;
  transform: rotate(-14deg) scale(0.6);
  opacity: 0;
  z-index: 7;
  background: rgba(201, 59, 43, 0.04);
  box-shadow: inset 0 0 0 1px rgba(201, 59, 43, 0.25);
}
.r2-stamp.is-show { animation: r2Stamp 0.42s cubic-bezier(.2,1.4,.4,1) forwards; }
@keyframes r2Stamp {
  to { opacity: 0.92; transform: rotate(-14deg) scale(1); }
}
.r2-bottom {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 10px;
  padding: 4px 24px calc(var(--safe-b, 0px) + 12px);
}
.r2-hint {
  margin: 0;
  color: var(--r2-ink-soft);
  font: 600 14px/1.4 var(--font-hand, 'Kaiti SC', serif);
  text-align: center;
}
.r2-bar {
  width: min(220px, 70%);
  height: 5px;
  border-radius: 99px;
  background: rgba(231, 132, 154, 0.18);
  overflow: hidden;
}
.r2-bar > i {
  display: block;
  height: 100%;
  width: 0%;
  background: #e7849a;
  border-radius: 99px;
  transition: width 0.28s ease;
}
.r2-bar.is-gone { opacity: 0; }
.r2-note {
  margin: 0;
  color: var(--r2-ink);
  font: 600 14px/1.45 var(--font-hand, 'Kaiti SC', serif);
  text-align: center;
}
.r2-next {
  min-width: 188px;
  height: 44px;
  padding: 0 22px;
  border: 0;
  border-radius: 22px;
  background: var(--r2-red);
  color: #fff8f2;
  font: 700 16px/1 var(--font-ui, sans-serif);
  letter-spacing: 0.04em;
  box-shadow: 0 3px 0 #8e2218;
}
.r2-next:active { transform: translateY(1px); box-shadow: 0 2px 0 #8e2218; }
.r2-done { display: none; flex-direction: column; align-items: center; gap: 12px; }
.r2-root.is-done .r2-work { display: none; }
.r2-root.is-done .r2-done { display: flex; }
.r2-work { display: flex; flex-direction: column; align-items: center; gap: 10px; width: 100%; }
`,it=`<svg viewBox="0 0 48 58" width="34" height="40" aria-hidden="true"><path d="M21 4c-3 0-5.2 2.2-5.2 5.2V32l-4.6-4.2c-2.2-2-5.2-1.2-6.2 1.2-.8 1.8-.2 3.4 1 4.8L18 50c2.4 3.2 5.6 5 9.6 5h6c7.6 0 12-5 12-12.4V27c0-3-2.2-4.6-4.6-4.6-1.2 0-2.2.6-3 1.2-.4-2.2-2.2-3.4-4.2-3.4-1.2 0-2.4.5-3.2 1.3-.6-2-2.4-3.2-4.4-3.2-1 0-2 .3-2.8 1V9.2C26.2 6.2 24 4 21 4z" fill="#fffdf6" stroke="#c9a48a" stroke-width="2.2" stroke-linejoin="round"/></svg>`;function z(e){let t=t=>e.poseUrl?e.poseUrl(t):a(e.catBreed??`white`,t),n=e.catName??`糯米`,r=`综上，${n}实在太软，悔过书当场作废。`;[`keyboard`,`dangle`,`peek`,`belly`].forEach(e=>{let n=new Image;n.src=t(e),n.decode?.().catch(()=>void 0)});let i=new Set,o=new Set,s=(e,t)=>{let n=window.setTimeout(()=>{i.delete(n),e()},t);return i.add(n),n},c=(e,t)=>{let n=window.setInterval(e,t);return o.add(n),n},l=e=>{e&&(window.clearInterval(e),o.delete(e))},u=()=>{i.forEach(e=>window.clearTimeout(e)),i.clear(),o.forEach(e=>window.clearInterval(e)),o.clear()},d=`peek`,f=1,p=0,m=0,h=0,g=!1,_=!1,v=!1,y=!1,b=!1,x=!0,S=0,C=0,w=0,T=0,E=0,D=0,O=0,k=0,A=null,j=!1,ee=`center`,te=[],M=()=>{e.setRoomState({room:`room2`,stage:f,pose:d,catOnKeyboard:y,boxLidOpen:b,boxCount:p,typedChars:m,targetChars:I,done:_})},N=document.createElement(`style`);N.className=`r2-style`,N.textContent=R;let P=document.createElement(`div`);P.className=`r2-root`,P.innerHTML=`
    <header class="r2-top">
      <div class="r2-progress" aria-label="进度 2/3 悔过室">
        <span class="r2-dot is-on"></span>
        <span class="r2-dot is-on"></span>
        <span class="r2-dot"></span>
        <span class="r2-step">2/3 悔过室</span>
        <span class="r2-stage-label">第 1/3 段</span>
      </div>
      <div class="r2-mute-slot"></div>
    </header>
    <section class="r2-paper">
      <p class="r2-paper-title">悔过书</p>
      <p class="r2-line" data-line="0"></p>
      <p class="r2-line" data-line="1"></p>
      <p class="r2-line" data-line="2"></p>
      <p class="r2-gib"></p>
    </section>
    <section class="r2-stage">
      <button type="button" class="r2-keyboard" data-testid="r2-keyboard" aria-label="敲键盘写悔过书"></button>
      <div class="r2-cat is-peek" data-testid="r2-cat">
        <img alt="${n}躲在纸箱里探头" draggable="false" src="${t(`peek`)}" />
      </div>
      <div class="r2-bubble"></div>
      <div class="r2-box" data-testid="r2-box">
        <i class="r2-box-flap left"></i>
        <i class="r2-box-flap right"></i>
        <div class="r2-box-back"></div>
        <div class="r2-box-front"></div>
      </div>
      <div class="r2-lid-tip">点一下纸箱盖安抚</div>
      <svg class="r2-guide" viewBox="0 0 390 470" preserveAspectRatio="none" aria-hidden="true">
        <path d="M318 352 C 292 268, 250 210, 198 168" />
      </svg>
      <div class="r2-hand">${it}</div>
      <div class="r2-hand-tip">快把猫拎回纸箱！</div>
      <div class="r2-fx"></div>
      <div class="r2-stamp">猫饼<br/>压境</div>
    </section>
    <footer class="r2-bottom">
      <div class="r2-work">
        <p class="r2-hint">点亮粉键写悔过（0/${I}）</p>
        <div class="r2-bar"><i></i></div>
      </div>
      <div class="r2-done">
        <p class="r2-note">刚敲完三行悔过书，它连箱带猫滚回键盘——悔过书当场报废。</p>
        <button type="button" class="r2-next" data-testid="r2-next-btn">去 3 号晚自习 →</button>
      </div>
    </footer>
  `;let ne=e.root.style.position,re=e.root.style.width,ie=e.root.style.height,ae=e.root.style.flex;e.root.style.position=`relative`,e.root.style.width=`100%`,e.root.style.height=`100%`,e.root.style.flex=`1`,e.root.append(N,P);let oe=e.mountMuteBtn(P.querySelector(`.r2-mute-slot`)),z=P.querySelector(`.r2-stage`),at=P.querySelector(`.r2-keyboard`),B=P.querySelector(`.r2-cat`),ot=B.querySelector(`img`),V=P.querySelector(`.r2-box`),st=P.querySelector(`.r2-bubble`),H=P.querySelector(`.r2-guide`),ct=P.querySelector(`.r2-hand`),U=P.querySelector(`.r2-hand-tip`),lt=P.querySelector(`.r2-lid-tip`),W=P.querySelector(`.r2-fx`),ut=P.querySelector(`.r2-stamp`),dt=P.querySelector(`.r2-hint`),en=P.querySelector(`.r2-bar`),tn=en.querySelector(`i`),G=P.querySelector(`.r2-gib`),nn=P.querySelector(`.r2-stage-label`),rn=[0,1,2].map(e=>P.querySelector(`[data-line="${e}"]`)),an=P.querySelector(`.r2-next`);ot.addEventListener(`error`,()=>{let e=`./cats/poses/white-${d}.png`;ot.src.indexOf(e)===-1&&(ot.src=e)});let K=[],q=[];[10,9,7].forEach((e,t)=>{q.push(K.length);let n=document.createElement(`div`);n.className=`r2-kb-row`;for(let r=0;r<e;r++){let e=document.createElement(`i`);e.className=`r2-key`+(t===2&&r===3?` is-space`:``),n.append(e),K.push(e)}at.append(n)}),q.push(K.length);let on=()=>{f=m<se?1:m<L?2:3,nn.textContent=`第 ${f}/3 段`},J=e=>{d=e,ot.src=t(e),B.classList.toggle(`is-home`,e===`keyboard`&&!g),B.classList.toggle(`is-drag`,e===`dangle`),B.classList.toggle(`is-peek`,e===`peek`),B.classList.toggle(`is-belly`,e===`belly`),y=e===`keyboard`&&!_,M()},sn=()=>{B.parentElement!==z&&z.insertBefore(B,V)},Y=()=>{let e=V.querySelector(`.r2-box-front`);e?V.insertBefore(B,e):V.append(B)},X=()=>{sn(),B.style.left=ee===`left`?`32%`:ee===`right`?`68%`:`50%`,B.style.top=`8%`,B.style.transform=``},Z=()=>{Y(),B.style.left=`50%`,B.style.top=`-58px`,B.style.transform=`translate(-50%, 0)`},cn=()=>{sn(),B.style.left=`50%`,B.style.top=`16%`,B.style.transform=`translate(-50%, 0)`},ln=()=>{let e=z.getBoundingClientRect(),t=B.getBoundingClientRect();st.style.left=`${t.left-e.left+t.width/2}px`,st.style.top=`${Math.max(4,t.top-e.top-10)}px`,st.style.transform=``},un=()=>{st.classList.remove(`is-show`)},dn=(e,t=!1)=>{st.textContent=e,ln(),st.classList.add(`is-show`),window.clearTimeout(w),i.delete(w),t||(w=s(()=>st.classList.remove(`is-show`),1400))},Q=()=>{H.classList.remove(`is-show`),ct.classList.remove(`is-show`),U.classList.remove(`is-show`)},er=e=>{b=e,V.classList.toggle(`is-lid`,e),lt.classList.toggle(`is-show`,e),M()},tr=e=>{let t=z.getBoundingClientRect(),n=B.getBoundingClientRect(),r=V.getBoundingClientRect(),i=at.getBoundingClientRect(),a=e?(r.left+r.right)/2:(n.left+n.right)/2,o=e?(r.top+r.bottom)/2:(n.top+n.bottom)/2,s=e?(i.left+i.right)/2:(r.left+r.right)/2,c=e?(i.top+i.bottom)/2:(r.top+r.bottom)/2,l=H.querySelector(`path`);if(l&&t.width&&t.height){let e=(a-t.left)/t.width*390,n=(o-t.top)/t.height*470,r=(s-t.left)/t.width*390,i=(c-t.top)/t.height*470;l.setAttribute(`d`,`M ${e} ${n} C ${(e+r)/2} ${n-24}, ${(e+r)/2} ${i+18}, ${r} ${i}`)}ct.style.left=`${(a+s)/2-t.left-8}px`,ct.style.top=`${(o+c)/2-t.top-8}px`},nr=()=>{tr(!0),H.classList.add(`is-show`)},rr=()=>{j||(j=!0,tr(!1),H.classList.add(`is-show`),ct.classList.add(`is-show`),U.classList.add(`is-show`))},ir=(e,t,n,r)=>{for(let i=0;i<r;i++){let a=document.createElement(`span`);a.className=e===`star`?`r2-star`:`r2-heart`,a.textContent=e===`star`?`✦`:`♥`,a.style.left=`${t+(i-(r-1)/2)*18}px`,a.style.top=`${n}px`,a.style.setProperty(`--dx`,`${(i-(r-1)/2)*16}px`),W.append(a),s(()=>a.remove(),1200)}},ar=()=>{K.forEach(e=>{e.classList.remove(`is-hot`),e.removeAttribute(`data-testid`)});let e=Math.floor(Math.random()*3),t=q[e]??0,n=q[e+1]??K.length,r=Math.max(1,n-t-1),i=t+Math.floor(Math.random()*r);te=[i,Math.min(n-1,i+1)],te.forEach(e=>{K[e]?.classList.add(`is-hot`),K[e]?.setAttribute(`data-testid`,`r2-hot-key`)})},$=()=>{on();let e=m;F.forEach((t,n)=>{let r=Math.min(e,t.length);rn[n].textContent=t.slice(0,r),e-=r}),tn.style.width=`${Math.min(100,m/I*100)}%`,y?dt.textContent=`快把${n}拎回纸箱！（${m}/${I}）`:b?dt.textContent=`点纸箱盖安抚，再继续敲（${m}/${I}）`:dt.textContent=`点亮粉键写悔过（${m}/${I}）${h>1?` · 连击 ${h}`:``}`},or=t=>{let n=t??K[Math.floor(Math.random()*K.length)]??null;n&&(n.classList.add(`is-down`),e.audio.click(),window.clearTimeout(T),i.delete(T),T=s(()=>K.forEach(e=>e.classList.remove(`is-down`)),140))},sr=()=>{l(C),C=0},cr=()=>{sr(),C=c(()=>{x&&!_&&!g&&y&&m>0&&(--m,h=0,$(),M())},et)},lr=()=>{_||v||m<I||(v=!0,S+=1,sr(),er(!1),Q(),un(),s(()=>ci(),rt))},ur=e=>{if(!x||_||v)return;if(or(e),y&&!g){h=0;let e=ce[Math.floor(Math.random()*ce.length)]??`喵喵喵`,t=G.textContent?.trim()??``;G.textContent=t?`${t} ${e}`:e,(G.textContent??``).length>24&&(G.textContent=e);return}G.textContent=``;let t=e?K.indexOf(e):-1,n=t>=0&&te.includes(t);m=Math.min(I,m+(n?2:1)),h=n?h+1:0,ar(),$(),M(),lr()},dr=()=>{let e=B.getBoundingClientRect();return{x:e.left+e.width/2,y:e.top+e.height/2}},ei=()=>{let e=V.getBoundingClientRect();return{x:e.left+e.width/2,y:e.top+e.height/2}},ti=()=>{let e=B.getBoundingClientRect(),t=V.getBoundingClientRect();return e.left<t.right&&e.right>t.left&&e.top<t.bottom&&e.bottom>t.top},ni=e=>{let t=dr(),n=ei();return Math.hypot(t.x-n.x,t.y-n.y)<e||ti()},ri=t=>{!x||_||v||t!==S||(un(),Q(),er(!1),V.classList.remove(`is-shake`),ee=f===1?`center`:Math.random()<.5?`left`:`right`,B.classList.add(`is-hop`),J(`keyboard`),X(),e.audio.meow(),s(()=>B.classList.remove(`is-hop`),430),cr(),rr(),$(),M())},ii=e=>{!x||_||v||e!==S||(V.classList.remove(`is-shake`),V.offsetWidth,V.classList.add(`is-shake`),dn(`键盘好热乎…我要上来咯！`,!0),nr(),s(()=>ri(e),de))},ai=e=>{let t=++S;sr(),Q(),er(!1),J(`peek`),Z(),$(),s(()=>ii(t),e)},oi=()=>{let e=++S;sr(),Q(),J(`peek`),Z(),er(!0),$(),s(()=>{x&&!_&&!v&&e===S&&b&&(er(!1),ri(e))},tt)},si=()=>{if(!b||_||v)return;let t=++S;er(!1),e.audio.pop(),V.classList.remove(`is-pop`),V.offsetWidth,V.classList.add(`is-pop`),dn(`乖乖待着别出来`),s(()=>ii(t),nt)},ci=()=>{if(!x)return;un(),Q(),sr(),er(!1),V.classList.remove(`is-shake`,`is-near`),V.classList.add(`is-slide`),J(`belly`),cn(),y=!1,e.audio.purr();let t=z.getBoundingClientRect(),i=B.getBoundingClientRect();ir(`heart`,i.left-t.left+36,i.top-t.top+28,2),ir(`heart`,i.left-t.left+i.width-36,i.top-t.top+28,2),ut.classList.add(`is-show`),e.audio.stamp(),rn[0].textContent=F[0],rn[1].textContent=F[1],rn[2].textContent=r,rn[2].classList.add(`is-void`),G.textContent=``,m=I,_=!0,v=!1,P.classList.add(`is-done`),en.classList.add(`is-gone`),M(),e.onComplete({summary:`押进箱子 ${p} 次 · 猫饼压境`,verdict:`刚敲完三行悔过书，${n}连箱带猫滚回键盘，悔过书当场报废。`,metrics:{boxCount:p,typedChars:m}})},li=()=>{g=!1,un(),Q(),p+=1,V.classList.remove(`is-near`,`is-pop`),V.offsetWidth,V.classList.add(`is-pop`),e.audio.pop();let t=z.getBoundingClientRect(),n=V.getBoundingClientRect();ir(`star`,n.left-t.left+n.width/2,n.top-t.top-8,2),on(),f>=2?oi():ai(ue)},ui=()=>{g=!1,un(),V.classList.remove(`is-near`),J(`keyboard`),X(),cr(),$(),M()},di=t=>{if(!x)return;if(_&&d===`belly`){e.audio.purr(),B.animate?.([{transform:`translate(-50%, 0) scale(1,1)`},{transform:`translate(-50%, 0) scale(1.06, 0.94)`},{transform:`translate(-50%, 0) scale(1,1)`}],{duration:280,easing:`cubic-bezier(.3,1.5,.5,1)`});return}if(_||v||d!==`keyboard`)return;t.preventDefault(),t.stopPropagation(),sn(),g=!0,y=!1,sr(),A=t.pointerId,B.setPointerCapture(t.pointerId),Q();let n=B.getBoundingClientRect();D=t.clientX-(n.left+n.width/2),O=t.clientY-(n.top+n.height*.42),k=t.clientX,J(`dangle`),e.audio.softMeow(),dn(le[Math.floor(Math.random()*le.length)]??le[0]),$(),ea(t)},ea=e=>{if(!g||!x)return;let t=z.getBoundingClientRect();B.style.left=`${e.clientX-t.left-D}px`,B.style.top=`${e.clientY-t.top-O}px`;let n=function(e,t,n){return Math.min(n,Math.max(t,e))}((e.clientX-k)*.5,-14,14);k=e.clientX,B.style.transform=`translate(-50%, -58%) rotate(${n}deg)`,st.classList.contains(`is-show`)&&ln(),V.classList.toggle(`is-near`,ni(120))},ta=e=>{if(g&&x&&(A===null||e.pointerId===A)){try{B.releasePointerCapture(e.pointerId)}catch{}A=null,B.style.transform=``,ni(95)?li():ui()}},na=e=>{if(!x||_||v)return;e.preventDefault();let t=e.target?.closest?.(`.r2-key`);ur(t)},ra=e=>{x&&!_&&!v&&b&&(e.preventDefault(),e.stopPropagation(),si())},ia=()=>{e.audio.click(),e.onNext()};return B.addEventListener(`pointerdown`,di),B.addEventListener(`pointermove`,ea),B.addEventListener(`pointerup`,ta),B.addEventListener(`pointercancel`,ta),at.addEventListener(`pointerdown`,na),V.addEventListener(`pointerdown`,ra),an.addEventListener(`click`,ia),ar(),Z(),J(`peek`),$(),ai(ue),E=requestAnimationFrame(()=>{E=0,x&&tr(!0)}),M(),()=>{x=!1,g=!1,S+=1,u(),E&&cancelAnimationFrame(E),B.removeEventListener(`pointerdown`,di),B.removeEventListener(`pointermove`,ea),B.removeEventListener(`pointerup`,ta),B.removeEventListener(`pointercancel`,ta),at.removeEventListener(`pointerdown`,na),V.removeEventListener(`pointerdown`,ra),an.removeEventListener(`click`,ia),oe(),N.remove(),P.remove(),e.root.style.position=ne,e.root.style.width=re,e.root.style.height=ie,e.root.style.flex=ae}}var at={id:`room2`,title:`14:00 悔过专注室`,mount(e){return z(e)}},B=[`peek`,`paw`,`squish`,`sniff`,`belly`],ot={away:`./cats/instructor/instructor-away.png`,warning:`./cats/instructor/instructor-warn.png`,watching:`./cats/instructor/instructor-watch.png`},V=2400,st=220,H=.18,ct=700,U=3,lt=[`书都拿倒了，满脸都是猫毛！`,`我就知道你在吸！`,`再抓一次直接记大过！`],W=[`真香…`,`趁他喝茶再吸一口…`,`太阳味…`],ut=[`第 1 回合 · 轻闻解馋`,`第 2 回合 · 偷偷揉脸`,`第 3 回合 · 埋头狂吸续命`],dt=`
.r3-root {
  position: absolute;
  inset: 0;
  display: grid;
  grid-template-rows: calc(var(--safe-t, 0px) + 46px) 185px minmax(0, 1fr) minmax(78px, 18%);
  background: #f6efe0;
  color: #5a4b3d;
  font-family: var(--font-ui, "PingFang SC", sans-serif);
  overflow: hidden;
  touch-action: none;
  -webkit-user-select: none;
  user-select: none;
}
.r3-root * { box-sizing: border-box; }
.r3-top {
  display: grid;
  grid-template-columns: 1fr auto 1fr;
  align-items: center;
  padding: var(--safe-t, 0px) 14px 0 16px;
  z-index: 4;
}
.r3-dots {
  display: flex;
  align-items: center;
  gap: 7px;
  font: 600 13px/1 var(--font-hand, "Kaiti SC", serif);
  letter-spacing: 0.06em;
  color: #b49a78;
}
.r3-dot {
  width: 9px;
  height: 9px;
  border-radius: 50%;
  border: 1.5px solid #b49a78;
  background: transparent;
}
.r3-dot.is-done { border-color: #c93b2b; background: #c93b2b; }
.r3-dot.is-now { border-color: #e7849a; background: #e7849a; }
.r3-stars {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
  color: #c93b2b;
  font-size: 15px;
  letter-spacing: 0.04em;
}
.r3-stars span { opacity: 1; transition: opacity 0.2s, transform 0.2s; }
.r3-stars span.is-lost { opacity: 0.22; transform: scale(0.86); }
.r3-mute { display: flex; align-items: center; justify-content: flex-end; min-width: 36px; }
.r3-window {
  position: relative;
  margin: 2px 16px 0;
  min-height: 0;
  overflow: visible;
}
.r3-glass {
  position: absolute;
  inset: 0;
  z-index: 1;
  border: 1.1px solid rgba(150, 168, 142, 0.28);
  border-radius: 10px 10px 4px 4px;
  background:
    linear-gradient(180deg, rgba(214, 226, 210, 0.34), rgba(186, 204, 188, 0.16) 55%, rgba(168, 188, 170, 0.1));
  box-shadow: inset 0 0 0 1px rgba(255, 252, 243, 0.22);
  overflow: hidden;
}
.r3-glass::before {
  content: '';
  position: absolute;
  left: 12%;
  right: 12%;
  top: 16%;
  height: 1px;
  background: rgba(150, 168, 142, 0.08);
}
.r3-glass::after {
  content: '';
  position: absolute;
  top: 10%;
  bottom: 14%;
  left: 50%;
  width: 1px;
  background: rgba(150, 168, 142, 0.07);
}
.r3-sill {
  position: absolute;
  left: -4px;
  right: -4px;
  bottom: -4px;
  height: 8px;
  border-radius: 2px;
  background: rgba(196, 176, 142, 0.42);
  z-index: 2;
}
.r3-instructor {
  position: absolute;
  left: 42%;
  bottom: 2px;
  width: 172px;
  height: 172px;
  transform: translateX(-50%);
  pointer-events: none;
  z-index: 3;
}
.r3-instructor img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: contain;
  object-position: bottom center;
  opacity: 0;
  -webkit-user-drag: none;
  transform-origin: 50% 100%;
}
.r3-root[data-inst="away"] .r3-inst-away {
  opacity: 1;
  animation: r3Bob 2.6s ease-in-out infinite;
}
.r3-root[data-inst="warning"] .r3-inst-warn {
  opacity: 1;
  animation: r3WarnPop 0.34s cubic-bezier(0.2, 1.45, 0.4, 1);
}
.r3-root[data-inst="watching"] .r3-inst-watch { opacity: 1; }
@keyframes r3Bob {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-4px); }
}
@keyframes r3WarnPop {
  0% { transform: translateY(4px) rotate(-2deg) scale(0.96); }
  55% { transform: translateY(-3px) rotate(1.4deg) scale(1.03); }
  100% { transform: translateY(0) rotate(0) scale(1); }
}
.r3-note {
  position: absolute;
  left: 58%;
  top: 8px;
  color: #c4a06a;
  font: 700 15px/1 var(--font-hand, serif);
  opacity: 0;
  pointer-events: none;
  z-index: 5;
}
.r3-root[data-inst="away"] .r3-note {
  animation: r3Note 1.8s ease-in-out infinite;
}
@keyframes r3Note {
  0%, 100% { opacity: 0; transform: translateY(4px); }
  30% { opacity: 0.85; }
  100% { opacity: 0; transform: translateY(-10px); }
}
.r3-status {
  position: absolute;
  right: 8px;
  bottom: 10px;
  display: flex;
  align-items: center;
  gap: 5px;
  z-index: 5;
  font: 600 11px/1 var(--font-hand, serif);
  color: #8a9a7c;
  pointer-events: none;
}
.r3-led {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #9bb892;
}
.r3-root[data-inst="warning"] .r3-led { background: #e0b15a; }
.r3-root[data-inst="warning"] .r3-status { color: #b08948; }
.r3-root[data-inst="watching"] .r3-led { background: #c93b2b; }
.r3-root[data-inst="watching"] .r3-status { color: #c93b2b; }
.r3-toast {
  position: absolute;
  left: 50%;
  top: 8px;
  transform: translateX(-50%) translateY(-6px);
  padding: 4px 10px;
  border-radius: 12px;
  background: rgba(255, 252, 243, 0.92);
  color: #8a5a48;
  font: 700 12px/1.3 var(--font-hand, serif);
  opacity: 0;
  pointer-events: none;
  z-index: 6;
  white-space: nowrap;
  transition: opacity 0.25s, transform 0.25s;
}
.r3-toast.show { opacity: 1; transform: translateX(-50%) translateY(0); }
.r3-stage {
  position: relative;
  min-height: 0;
  overflow: hidden;
}
.r3-vignette {
  position: absolute;
  inset: 0;
  pointer-events: none;
  opacity: 0;
  background: radial-gradient(ellipse at 50% 58%, transparent 42%, rgba(231, 132, 154, 0.22) 100%);
  transition: opacity 0.35s ease;
  z-index: 1;
}
.r3-root.is-sniffing .r3-vignette { opacity: 1; }
.r3-desk {
  position: absolute;
  left: 8%;
  right: 8%;
  bottom: 10%;
  height: 18%;
  border-radius: 50% 50% 8px 8px / 28% 28% 8px 8px;
  background: radial-gradient(ellipse at 50% 30%, rgba(232, 200, 150, 0.28), rgba(246, 239, 224, 0) 72%);
  pointer-events: none;
}
.r3-book {
  position: absolute;
  left: 50%;
  bottom: 16%;
  width: min(168px, 46%);
  height: min(118px, 42%);
  transform: translateX(-50%);
  border: 1.3px solid rgba(170, 140, 100, 0.38);
  border-radius: 3px 8px 6px 3px;
  background: linear-gradient(90deg, #efe4cc 0 8px, #f7f0de 8px);
  box-shadow: 2px 4px 0 rgba(170, 140, 100, 0.08);
  transition: transform 0.38s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.3s;
  z-index: 2;
  pointer-events: none;
}
.r3-book-title {
  position: absolute;
  inset: 18% 12% auto 16%;
  text-align: center;
  font: 700 13px/1.35 var(--font-hand, serif);
  color: #8a6a48;
  letter-spacing: 0.08em;
}
.r3-book-line {
  position: absolute;
  left: 18%;
  right: 14%;
  height: 1px;
  background: rgba(170, 140, 100, 0.22);
}
.r3-root.is-sniffing .r3-book,
.r3-root.is-caught .r3-book {
  transform: translateX(-50%) translateY(78%);
  opacity: 0.18;
}
.r3-root.is-done .r3-book { opacity: 0; transform: translateX(-50%) translateY(90%); }
.r3-cat {
  position: absolute;
  left: 50%;
  bottom: 22%;
  width: min(210px, 58%);
  height: min(210px, 72%);
  transform: translateX(-50%);
  z-index: 3;
  pointer-events: none;
  transition: width 0.28s ease, height 0.28s ease, bottom 0.28s ease;
}
.r3-root.is-sniffing .r3-cat {
  width: min(268px, 74%);
  height: min(268px, 86%);
  bottom: 14%;
}
.r3-root.is-done .r3-cat {
  width: min(280px, 78%);
  height: min(220px, 78%);
  bottom: 16%;
}
.r3-cat img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: contain;
  object-position: 50% 100%;
  opacity: 0;
  transition: opacity 0.18s ease;
  -webkit-user-drag: none;
}
.r3-cat img.is-on { opacity: 1; }
.r3-sniff-zone {
  position: absolute;
  inset: 6% 8% 4%;
  z-index: 4;
  cursor: pointer;
  touch-action: none;
}
.r3-hint {
  position: absolute;
  left: 50%;
  bottom: 8%;
  transform: translateX(-50%);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  z-index: 5;
  pointer-events: none;
  transition: opacity 0.28s;
}
.r3-hint.is-gone { opacity: 0; }
.r3-hint-ring {
  width: 46px;
  height: 46px;
  border-radius: 50%;
  border: 1.6px solid rgba(231, 132, 154, 0.7);
  background: radial-gradient(circle, rgba(231, 132, 154, 0.16), transparent 70%);
  animation: r3Pulse 1.6s ease-in-out infinite;
}
@keyframes r3Pulse {
  50% { transform: scale(1.12); opacity: 0.55; }
}
.r3-hint-txt {
  font: 600 12px/1.3 var(--font-hand, serif);
  color: #b49a78;
  white-space: nowrap;
}
.r3-fx {
  position: absolute;
  inset: 0;
  pointer-events: none;
  z-index: 6;
  overflow: hidden;
}
.r3-heart, .r3-bubble {
  position: absolute;
  opacity: 0;
  animation: r3Float 1.7s ease-out forwards;
}
.r3-heart { color: #e7849a; font-size: 16px; }
.r3-bubble {
  color: #cf8aa0;
  font: 700 13px/1.2 var(--font-hand, serif);
  text-shadow: 0 0 6px #f6efe0;
  white-space: nowrap;
}
@keyframes r3Float {
  0% { opacity: 0; transform: translate(-50%, 0) scale(0.5); }
  18% { opacity: 0.95; transform: translate(-50%, -8px) scale(1.04); }
  100% { opacity: 0; transform: translate(calc(-50% + var(--dx, 0px)), -64px) scale(1); }
}
.r3-stamp {
  position: absolute;
  left: 10%;
  bottom: 8%;
  z-index: 7;
  padding: 7px 10px;
  border: 2px solid #c93b2b;
  color: #c93b2b;
  font: 800 15px/1.1 var(--font-hand, serif);
  letter-spacing: 0.12em;
  transform: rotate(-12deg) scale(1.4);
  opacity: 0;
  pointer-events: none;
}
.r3-stamp.show {
  animation: r3Stamp 0.38s cubic-bezier(0.2, 1.4, 0.4, 1) forwards;
}
@keyframes r3Stamp {
  to { opacity: 0.92; transform: rotate(-12deg) scale(1); }
}
.r3-bottom {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 10px;
  padding: 4px 22px calc(var(--safe-b, 0px) + 12px);
  min-height: 0;
}
.r3-play {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  width: 100%;
  transition: opacity 0.3s;
}
.r3-root.is-done .r3-play { opacity: 0; pointer-events: none; height: 0; overflow: hidden; }
.r3-round {
  font: 600 12px/1 var(--font-hand, serif);
  color: #b49a78;
}
.r3-hintline {
  font: 600 14px/1.3 var(--font-hand, serif);
  color: #8a6a48;
  letter-spacing: 0.04em;
}
.r3-bar {
  width: min(220px, 72%);
  height: 5px;
  border-radius: 3px;
  background: rgba(231, 132, 154, 0.18);
  overflow: hidden;
}
.r3-bar > i {
  display: block;
  height: 100%;
  width: 0%;
  border-radius: 3px;
  background: #e7849a;
  transition: width 0.08s linear;
}
.r3-done {
  display: none;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  text-align: center;
}
.r3-root.is-done .r3-done { display: flex; }
.r3-advice {
  margin: 0;
  max-width: 280px;
  font: 700 14px/1.45 var(--font-hand, serif);
  color: #7a5a3c;
}
.r3-next {
  height: 42px;
  padding: 0 22px;
  border: 0;
  border-radius: 21px;
  background: #c93b2b;
  color: #fff6e8;
  font: 800 16px/1 var(--font-ui, sans-serif);
  letter-spacing: 0.06em;
  box-shadow: 0 3px 0 #8e2218;
}
.r3-next:active { transform: translateY(3px); box-shadow: none; }
`;function en(e){for(let t of e){let e=new Image;e.src=t}}function tn(e){return Math.min(1,Math.max(0,e))}var G={id:`room3`,title:`19:00 晚自习 3 回合偷吸`,mount(e){let t=t=>e.poseUrl?e.poseUrl(t):a(e.catBreed??`white`,t),n=e.catName??`糯米`,r=Object.fromEntries(B.map(e=>[e,t(e)]));en([...Object.values(r),...Object.values(ot),t(`idle`)]);let i=document.createElement(`style`);i.textContent=dt,e.root.append(i);let o=document.createElement(`div`);o.className=`r3-root`,o.dataset.inst=`away`,o.innerHTML=`
      <header class="r3-top">
        <div class="r3-dots" aria-label="3/3 晚自习">
          <span class="r3-dot is-done"></span>
          <span class="r3-dot is-done"></span>
          <span class="r3-dot is-now"></span>
          <span>3/3 晚自习</span>
        </div>
        <div class="r3-stars" data-testid="r3-stars" aria-label="教官容忍度">
          <span>★</span><span>★</span><span>★</span>
        </div>
        <div class="r3-mute" data-r3-mute></div>
      </header>
      <section class="r3-window">
        <div class="r3-glass"></div>
        <div class="r3-sill"></div>
        <div class="r3-instructor">
          <img class="r3-inst-away" src="${ot.away}" alt="总教官背身喝茶" draggable="false">
          <img class="r3-inst-warn" src="${ot.warning}" alt="总教官侧身预警" draggable="false">
          <img class="r3-inst-watch" src="${ot.watching}" alt="总教官正面盯梢" draggable="false">
        </div>
        <span class="r3-note">♪</span>
        <div class="r3-status"><i class="r3-led"></i><span data-r3-status>教官背身中</span></div>
        <div class="r3-toast" data-r3-toast>书都拿倒了，满脸都是猫毛！</div>
      </section>
      <section class="r3-stage">
        <div class="r3-vignette"></div>
        <div class="r3-desk"></div>
        <div class="r3-book">
          <div class="r3-book-title">科学戒猫<br>守则</div>
          <i class="r3-book-line" style="top:62%"></i>
          <i class="r3-book-line" style="top:74%"></i>
        </div>
        <div class="r3-cat">
          <img data-pose="peek" src="${r.peek}" alt="${n}探头" draggable="false">
          <img data-pose="paw" src="${r.paw}" alt="${n}举爪" draggable="false">
          <img data-pose="squish" src="${r.squish}" alt="${n}被揉脸" draggable="false">
          <img data-pose="sniff" src="${r.sniff}" alt="${n}偷吸" draggable="false">
          <img data-pose="belly" src="${r.belly}" alt="${n}躺平" draggable="false">
        </div>
        <div class="r3-sniff-zone" data-testid="r3-sniff-zone"></div>
        <div class="r3-hint" data-r3-hint>
          <div class="r3-hint-ring"></div>
          <div class="r3-hint-txt">教官背身时，按住${n}偷吸</div>
        </div>
        <div class="r3-fx" data-r3-fx></div>
        <div class="r3-stamp" data-r3-stamp></div>
      </section>
      <footer class="r3-bottom">
        <div class="r3-play">
          <div class="r3-round" data-r3-round>${ut[0]}</div>
          <div class="r3-hintline" data-r3-line>按住${n}偷吸一口</div>
          <div class="r3-bar"><i data-r3-bar></i></div>
        </div>
        <div class="r3-done">
          <p class="r3-advice" data-r3-advice></p>
          <button type="button" class="r3-next" data-testid="r3-next-btn">去结业窗口 →</button>
        </div>
      </footer>
    `,e.root.append(o);let s=o.querySelector(`[data-r3-mute]`),c=e.mountMuteBtn(s),l=o.querySelector(`[data-testid="r3-sniff-zone"]`),u=o.querySelector(`[data-r3-hint]`),d=o.querySelector(`[data-r3-status]`),f=o.querySelector(`[data-r3-line]`),p=o.querySelector(`[data-r3-round]`),m=o.querySelector(`[data-r3-bar]`),h=o.querySelector(`[data-r3-fx]`),g=o.querySelector(`[data-r3-toast]`),_=o.querySelector(`[data-r3-stamp]`),v=o.querySelector(`[data-r3-advice]`),y=o.querySelector(`[data-testid="r3-next-btn"]`),b=Array.from(o.querySelectorAll(`.r3-stars span`)),x=Array.from(o.querySelectorAll(`.r3-cat img`));for(let e of x)e.addEventListener(`error`,()=>{let n=(e.dataset.pose??`peek`)===`peek`?r.paw:t(`idle`);e.src.indexOf(n)===-1&&(e.src=n)});let S=`away`,C=1,w=0,T=!1,E=0,D=3,O=!1,k=0,A=0,j=!1,ee=!1,te=0,M=0,N=0,P=0,ne=0,re=!1,ie=!1,ae=!0,oe=new Set,F=(e,t)=>{let n=window.setTimeout(()=>{oe.delete(n),ae&&e()},t);return oe.add(n),n},I=e=>{for(let t of x)t.classList.toggle(`is-on`,t.dataset.pose===e)},se=()=>{b.forEach((e,t)=>e.classList.toggle(`is-lost`,t>=D))},L=()=>{e.setRoomState({room:`room3`,round:C,totalRounds:U,starsLeft:D,instructorState:S,progress:Math.round(w*100),sniffing:T,caughtCount:E,done:O})},ce=t=>{S=t,o.dataset.inst=t,t===`away`?(d.textContent=`教官背身中`,O||(f.textContent=`按住${n}偷吸一口`)):t===`warning`?(d.textContent=`要回头了，快松手！`,O||(f.textContent=`快松手，假装看书！`),e.audio.click()):(d.textContent=`教官盯着呢！`,O||(f.textContent=`快松手，假装看书！`),A=performance.now()),L()},le=()=>S===`warning`?C===3?950:C===2?1e3:1100:S===`watching`?C===3?1500:1400:C===3?1800+Math.random()*500:C===2?2400:2600,ue=e=>{if(window.clearTimeout(N),!ae||O)return;let t=S===`away`&&(C===2||C===3)&&!ie&&Math.random()<.72;t&&(ie=!0);let n=e??(t?1200:le());N=window.setTimeout(()=>{if(ae&&!O){if(S===`away`){if(ce(`warning`),t){N=window.setTimeout(()=>{ae&&!O&&(ce(`watching`),ue(1300))},900);return}}else ce(S===`warning`?`watching`:`away`);ue()}},n)},de=()=>{if(C<3&&Math.random()<.45)return;let e=document.createElement(`span`);if(e.className=`r3-heart`,e.textContent=`♥`,e.style.left=`${38+Math.random()*28}%`,e.style.top=`${28+Math.random()*22}%`,e.style.setProperty(`--dx`,`${(Math.random()*24-12).toFixed(0)}px`),h.append(e),F(()=>e.remove(),1800),C===3&&Math.random()<.55){let e=document.createElement(`span`);e.className=`r3-bubble`,e.textContent=W[Math.floor(Math.random()*W.length)],e.style.left=`${18+Math.random()*58}%`,e.style.top=`${18+Math.random()*18}%`,h.append(e),F(()=>e.remove(),1800)}},et=()=>{T=!1,o.classList.remove(`is-sniffing`),e.audio.stopPurrLoop(),window.clearInterval(P),P=0},tt=t=>{O||(O=!0,j=!1,et(),w=t?w:1,m.style.width=`${Math.round(w*100)}%`,o.classList.add(`is-done`),o.classList.remove(`is-caught`),I(`belly`),e.audio.winChime(),t?(_.textContent=`晚自习违纪单`,v.textContent=`三颗容忍星全扣光仍不撒手，教官已彻底放弃管教。`,e.onComplete({summary:`三次被抓 · 顶风作案`,verdict:`三颗容忍星全扣光仍不撒手，教官已彻底放弃管教。`,metrics:{caughtCount:E,starsLeft:D,round:C,caughtOut:1}})):(_.textContent=E===0?`地下吸猫影帝`:`顶风吸猫大师`,v.textContent=E===0?`三回合零失误吸满，演技堪比影帝，建议直接移交猫咖。`:`被抓了几次还是把三管吸满，晚自习纪律已经名存实亡。`,e.onComplete({summary:E===0?`三回合零失误偷吸`:`顶风吸满三回合`,verdict:E===0?`三回合零失误吸满，演技堪比影帝，建议直接移交猫咖。`:`被抓了几次还是把三管吸满，晚自习纪律已经名存实亡。`,metrics:{caughtCount:E,starsLeft:D,round:U,caughtOut:0}})),_.classList.add(`show`),window.clearTimeout(N),L())},nt=()=>{et(),C>=U?tt(!1):(C+=1,w=0,ie=!1,m.style.width=`0%`,p.textContent=ut[C-1],I(`peek`),e.audio.pop(),L())},rt=()=>{O||re||!T||(re=!0,j=!1,et(),w=tn(w-H),E+=1,D=Math.max(0,D-1),k=performance.now()+ct,o.classList.add(`is-caught`),I(`paw`),e.audio.meow(),e.juice.addTrauma(.35),g.textContent=lt[Math.min(lt.length-1,E-1)],g.classList.add(`show`),window.clearTimeout(ne),ne=window.setTimeout(()=>g.classList.remove(`show`),1600),m.style.width=`${Math.round(w*100)}%`,se(),F(()=>{re=!1,o.classList.remove(`is-caught`),!O&&!T&&I(`peek`)},ct),L(),D<=0&&tt(!0))},R=()=>{var t;O||re||performance.now()<k||(S===`watching`&&performance.now()-A>st?(T=!0,rt()):(T=!0,o.classList.add(`is-sniffing`),o.classList.remove(`is-caught`),I((t=C)===1?`paw`:t===2?`squish`:`sniff`),C>=3?e.audio.startPurrLoop(!0):e.audio.startPurrLoop(!1),ee||(ee=!0,u.classList.add(`is-gone`)),de(),window.clearInterval(P),P=window.setInterval(()=>{T&&de()},520),L()))},it=()=>{j=!1,!T||O||(et(),re||I(`peek`)),L()},z=e=>{if(!ae)return;let t=te?Math.min(.05,(e-te)/1e3):0;te=e,T&&!O&&(w=tn(w+t*1e3/V),m.style.width=`${(w*100).toFixed(1)}%`,S===`watching`&&e-A>st?rt():w>=1?nt():L()),M=requestAnimationFrame(z)},at=t=>{t.preventDefault(),e.audio.unlock(),j=!0;try{l.setPointerCapture(t.pointerId)}catch{}R()},G=e=>{e.preventDefault(),(j||T)&&it()},nn=e=>{e.preventDefault()};return l.addEventListener(`pointerdown`,at),l.addEventListener(`pointerup`,G),l.addEventListener(`pointercancel`,G),l.addEventListener(`lostpointercapture`,G),l.addEventListener(`contextmenu`,nn),y.addEventListener(`click`,()=>{e.audio.click(),e.onNext()}),se(),I(`peek`),ce(`away`),ue(),M=requestAnimationFrame(z),L(),()=>{ae=!1,j=!1,T=!1,cancelAnimationFrame(M),window.clearTimeout(N),window.clearInterval(P),window.clearTimeout(ne);for(let e of oe)window.clearTimeout(e);oe.clear(),e.audio.stopPurrLoop(),l.removeEventListener(`pointerdown`,at),l.removeEventListener(`pointerup`,G),l.removeEventListener(`pointercancel`,G),l.removeEventListener(`lostpointercapture`,G),l.removeEventListener(`contextmenu`,nn),c(),o.remove(),i.remove()}}},nn=`./cats/instructor/instructor-watch.png`,rn=`总教官：签完这份戒断声明，你就彻底自由了。真的。`,an=`总教官：不装了，其实猫咖是我开的。进来坐，第一口免费。`,K=`
.rf-root {
  position: absolute;
  inset: 0;
  display: grid;
  grid-template-rows: calc(var(--safe-t, 0px) + 46px) minmax(0, 1fr) auto;
  background: #f6efe0;
  color: #5a4b3d;
  font-family: var(--font-ui, "PingFang SC", sans-serif);
  overflow: hidden;
  touch-action: none;
  -webkit-user-select: none;
  user-select: none;
}
.rf-root * { box-sizing: border-box; }
.rf-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: var(--safe-t, 0px) 14px 0 16px;
}
.rf-kicker {
  font: 600 13px/1 var(--font-hand, "Kaiti SC", serif);
  letter-spacing: 0.08em;
  color: #b49a78;
}
.rf-mute { display: flex; align-items: center; min-width: 36px; justify-content: flex-end; }
.rf-stage {
  position: relative;
  min-height: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 4px 16px 4px;
  perspective: 1100px;
}
.rf-aside {
  display: flex;
  align-items: center;
  gap: 8px;
  max-width: min(340px, 92%);
  min-height: 48px;
  pointer-events: none;
}
.rf-aside img {
  width: 48px;
  height: 48px;
  object-fit: contain;
  object-position: 50% 100%;
  flex: none;
  -webkit-user-drag: none;
}
.rf-aside p {
  margin: 0;
  font: 700 13px/1.35 var(--font-hand, serif);
  color: #8a6a48;
}
.rf-card {
  position: relative;
  width: min(340px, 92%);
  height: min(468px, calc(100% - 60px));
  transform-style: preserve-3d;
  transition: transform 0.75s cubic-bezier(0.22, 1, 0.36, 1);
}
.rf-card.is-flipped { transform: rotateY(180deg); }
.rf-face {
  position: absolute;
  inset: 0;
  backface-visibility: hidden;
  -webkit-backface-visibility: hidden;
  border-radius: 10px;
  overflow: hidden;
}
.rf-front {
  background: #fbf6ea;
  border: 1.4px solid rgba(180, 90, 80, 0.28);
  box-shadow:
    inset 0 0 0 5px rgba(30, 58, 95, 0.08),
    0 10px 28px rgba(90, 70, 40, 0.08);
  padding: 18px 16px 14px;
  display: flex;
  flex-direction: column;
}
.rf-front h1 {
  margin: 0 0 10px;
  text-align: center;
  font: 800 18px/1.35 var(--font-hand, serif);
  color: #5a4b3d;
  letter-spacing: 0.04em;
}
.rf-clauses {
  margin: 0 0 8px;
  padding: 0 4px 0 18px;
  color: #6a5644;
  font: 600 12.5px/1.55 var(--font-hand, serif);
}
.rf-note {
  margin: 0 0 8px;
  font: 500 10px/1.3 var(--font-ui, sans-serif);
  color: rgba(90, 75, 61, 0.42);
  text-align: center;
}
.rf-sign-wrap {
  position: relative;
  flex: 1;
  min-height: 92px;
  margin: 2px 2px 10px;
  border-bottom: 1px dashed rgba(30, 58, 95, 0.28);
}
.rf-sign-label {
  position: absolute;
  left: 2px;
  top: 0;
  font: 600 11px/1 var(--font-hand, serif);
  color: #b49a78;
  pointer-events: none;
}
.rf-canvas {
  width: 100%;
  height: 100%;
  display: block;
  touch-action: none;
  cursor: crosshair;
}
.rf-actions {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.rf-btn {
  height: 40px;
  border: 0;
  border-radius: 20px;
  font: 800 15px/1 var(--font-ui, sans-serif);
  letter-spacing: 0.04em;
}
.rf-btn-sign {
  background: #c93b2b;
  color: #fff6e8;
  box-shadow: 0 3px 0 #8e2218;
}
.rf-btn-refuse {
  background: transparent;
  color: #8a6a48;
  border: 1.3px solid rgba(170, 140, 100, 0.4);
}
.rf-btn:active { transform: translateY(2px); }
.rf-btn:disabled { opacity: 0.45; pointer-events: none; }
.rf-stamp {
  position: absolute;
  right: 18px;
  bottom: 108px;
  width: 72px;
  height: 72px;
  border: 2.4px solid #c93b2b;
  border-radius: 50%;
  color: #c93b2b;
  display: flex;
  align-items: center;
  justify-content: center;
  text-align: center;
  font: 800 13px/1.2 var(--font-hand, serif);
  letter-spacing: 0.08em;
  transform: rotate(-16deg) scale(1.5);
  opacity: 0;
  pointer-events: none;
  background: rgba(201, 59, 43, 0.04);
}
.rf-stamp.show {
  animation: rfStamp 0.32s cubic-bezier(0.2, 1.4, 0.4, 1) forwards;
}
@keyframes rfStamp {
  to { opacity: 0.9; transform: rotate(-16deg) scale(1); }
}
.rf-back {
  transform: rotateY(180deg);
  padding: 18px 16px 16px;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
}
.rf-back-sign {
  background: linear-gradient(180deg, #1a1612 0%, #2a241c 100%);
  color: #e8d5a3;
  border: 1.4px solid rgba(212, 176, 106, 0.45);
}
.rf-back-refuse {
  background: linear-gradient(180deg, #c4a078 0%, #a67c52 100%);
  color: #fff6e8;
  border: 1.4px solid rgba(90, 60, 30, 0.28);
}
.rf-back h2 {
  margin: 0 0 8px;
  font: 800 20px/1.3 var(--font-hand, serif);
  letter-spacing: 0.06em;
}
.rf-back-sign h2 { color: #e8c878; }
.rf-cat {
  width: min(220px, 78%);
  height: min(200px, 42%);
  object-fit: contain;
  margin: 4px 0 8px;
  -webkit-user-drag: none;
  pointer-events: none;
}
.rf-gold {
  margin: 0;
  font: 700 13px/1.45 var(--font-hand, serif);
  color: #e0c27a;
  letter-spacing: 0.04em;
}
.rf-sign-thumb {
  width: 120px;
  height: 42px;
  margin-top: 8px;
  object-fit: contain;
  opacity: 0.92;
  filter: invert(0.85) sepia(0.4) saturate(2);
}
.rf-open {
  position: absolute;
  right: 18px;
  top: 58px;
  padding: 6px 10px;
  border: 2.4px solid #c93b2b;
  color: #c93b2b;
  background: rgba(255, 246, 232, 0.88);
  font: 800 16px/1 var(--font-hand, serif);
  letter-spacing: 0.16em;
  transform: rotate(-18deg);
}
.rf-refuse-line {
  margin: 6px 10px 0;
  font: 700 14px/1.45 var(--font-hand, serif);
  color: #fff6e8;
}
.rf-bottom {
  display: flex;
  justify-content: center;
  padding: 8px 16px calc(var(--safe-b, 0px) + 16px);
  min-height: 64px;
}
.rf-next {
  display: none;
  height: 44px;
  padding: 0 22px;
  border: 0;
  border-radius: 22px;
  background: #c93b2b;
  color: #fff6e8;
  font: 800 16px/1 var(--font-ui, sans-serif);
  letter-spacing: 0.05em;
  box-shadow: 0 3px 0 #8e2218;
}
.rf-next.show { display: inline-flex; align-items: center; animation: rfNext 0.4s cubic-bezier(0.2, 1.4, 0.4, 1); }
.rf-next:active { transform: translateY(3px); box-shadow: none; }
@keyframes rfNext {
  from { transform: translateY(12px) scale(0.92); opacity: 0; }
}
`;function q(e){for(let t of e){let e=new Image;e.src=t}}function on(e){let t=e.getContext(`2d`);if(!t)return!0;let{data:n}=t.getImageData(0,0,e.width,e.height);for(let e=3;e<n.length;e+=4)if(n[e]>8)return!1;return!0}function J(e){let t=e.getContext(`2d`);if(!t)return;let n=e.width,r=e.height;t.save(),t.strokeStyle=`#1e3a5f`,t.lineWidth=Math.max(2.2,n*.012),t.lineCap=`round`,t.lineJoin=`round`,t.beginPath(),t.moveTo(n*.18,r*.62),t.bezierCurveTo(n*.22,r*.28,n*.3,r*.22,n*.34,r*.58),t.moveTo(n*.3,r*.42),t.lineTo(n*.4,r*.4),t.moveTo(n*.46,r*.3),t.quadraticCurveTo(n*.5,r*.7,n*.56,r*.38),t.moveTo(n*.62,r*.34),t.bezierCurveTo(n*.7,r*.2,n*.78,r*.7,n*.84,r*.48),t.stroke(),t.font=`${Math.round(r*.38)}px "Kaiti SC", "STKaiti", serif`,t.fillStyle=`#1e3a5f`,t.fillText(`哈基米`,n*.22,r*.72),t.restore()}var sn={id:`finale`,title:`毕业证 3D 翻牌`,mount(e){let t=t=>e.poseUrl?e.poseUrl(t):a(e.catBreed??`white`,t),n=e.catName??`糯米`,r=t(`belly`),i=t(`paw`);q([r,i,nn,t(`idle`)]);let o=document.createElement(`style`);o.textContent=K,e.root.append(o);let s=document.createElement(`div`);s.className=`rf-root`,s.innerHTML=`
      <header class="rf-top">
        <div class="rf-kicker">毕业窗口 · 终局签字</div>
        <div class="rf-mute" data-rf-mute></div>
      </header>
      <section class="rf-stage">
        <div class="rf-aside">
          <img src="${nn}" alt="总教官" draggable="false">
          <p data-rf-aside>${rn}</p>
        </div>
        <div class="rf-card" data-rf-card>
          <div class="rf-face rf-front">
            <h1>戒猫瘾基地 · 戒断成功声明</h1>
            <ol class="rf-clauses">
              <li>本人已认清「人一旦染上猫，这辈子就完了」的残酷现实。</li>
              <li>今后见猫仅作学术远观，绝不捏脸、不摸肚皮、不埋头深吸。</li>
              <li>若违背以上条例，自愿接受本院终生猫咖黑卡处分。</li>
            </ol>
            <p class="rf-note">*注：签名或拒签均授权本院按需改行</p>
            <div class="rf-sign-wrap">
              <div class="rf-sign-label">签名</div>
              <canvas class="rf-canvas" data-testid="rf-sign-canvas"></canvas>
            </div>
            <div class="rf-actions">
              <button type="button" class="rf-btn rf-btn-sign" data-testid="rf-btn-sign">落款签署：我已戒断</button>
              <button type="button" class="rf-btn rf-btn-refuse" data-testid="rf-btn-refuse">拒绝签署</button>
            </div>
            <div class="rf-stamp" data-rf-stamp>已阅</div>
          </div>
          <div class="rf-face rf-back" data-rf-back></div>
        </div>
      </section>
      <footer class="rf-bottom">
        <button type="button" class="rf-next" data-testid="rf-next-btn">查看全院总诊断书 →</button>
      </footer>
    `,e.root.append(s);let c=s.querySelector(`[data-rf-mute]`),l=e.mountMuteBtn(c),u=s.querySelector(`[data-rf-card]`),d=s.querySelector(`[data-testid="rf-sign-canvas"]`),f=s.querySelector(`[data-testid="rf-btn-sign"]`),p=s.querySelector(`[data-testid="rf-btn-refuse"]`),m=s.querySelector(`[data-rf-stamp]`),h=s.querySelector(`[data-rf-back]`),g=s.querySelector(`[data-rf-aside]`),_=s.querySelector(`[data-testid="rf-next-btn"]`),v=!1,y=``,b=!1,x=!1,S=!1,C=0,w=0,T=!0,E=0,D=0,O=``,k=!1,A=()=>{e.setRoomState({room:`finale`,hasSigned:v,choice:y,flipped:b,done:x})},j=()=>{let e=d.getBoundingClientRect(),t=Math.min(2,window.devicePixelRatio||1),n=Math.max(1,Math.round(e.width*t)),r=Math.max(1,Math.round(e.height*t));if(d.width===n&&d.height===r)return;let i=d.width>0?d.toDataURL():``;d.width=n,d.height=r;let a=d.getContext(`2d`);if(a&&(a.lineCap=`round`,a.lineJoin=`round`,a.strokeStyle=`#1e3a5f`,a.lineWidth=2.4*t,i)){let e=new Image;e.onload=()=>a.drawImage(e,0,0,n,r),e.src=i}},ee=e=>{let t=d.getBoundingClientRect(),n=t.width?d.width/t.width:1,r=t.height?d.height/t.height:1;return{x:(e.clientX-t.left)*n,y:(e.clientY-t.top)*r}},te=t=>{if(y)return;t.preventDefault(),e.audio.unlock(),S=!0;let n=ee(t);C=n.x,w=n.y;try{d.setPointerCapture(t.pointerId)}catch{}},M=e=>{if(!S||y)return;let t=d.getContext(`2d`);if(!t)return;let n=ee(e);t.beginPath(),t.moveTo(C,w),t.lineTo(n.x,n.y),t.stroke(),C=n.x,w=n.y},N=()=>{S=!1},P=e=>{e===`sign`?(h.className=`rf-face rf-back rf-back-sign`,h.innerHTML=`
          <h2>喵星猫咖 · 终身黑卡</h2>
          <img class="rf-cat" src="${r}" alt="${n}翻肚皮" draggable="false">
          ${O?`<img class="rf-sign-thumb" src="${O}" alt="签名缩略">`:``}
          <p class="rf-gold">NO. CM-1104 · 终身免费撸猫 · 永不打烊</p>
        `):(h.className=`rf-face rf-back rf-back-refuse`,h.innerHTML=`
          <h2>戒猫所 → 24H 营业猫咖</h2>
          <img class="rf-cat" src="${i}" alt="${n}举爪" draggable="false">
          <div class="rf-open">营业中</div>
          <p class="rf-refuse-line">拒签有效！本院连夜转型猫咖，请直接入座！</p>
        `)},ne=t=>{if(!(y||x)){if(e.audio.unlock(),y=t,f.disabled=!0,p.disabled=!0,t===`sign`){on(d)&&J(d),v=!0;try{O=d.toDataURL(`image/png`)}catch{O=``}m.textContent=`戒断`}else v=!1,m.textContent=`拒签`;m.classList.add(`show`),e.audio.stamp(),P(t),A(),E=window.setTimeout(()=>{T&&(b=!0,u.classList.add(`is-flipped`),g.textContent=an,e.audio.paperFlip(),e.audio.winChime(),e.juice.emitAtEl(u,`heart`,8),e.juice.emitAtEl(u,`confetti`,14),x=!0,e.onComplete({summary:t===`sign`?`签署毕业证 · 黑卡到手`:`拒签有效 · 猫咖开业`,verdict:t===`sign`?`字签得信誓旦旦，翻面却是终身黑卡。人一旦染上猫，确实没救了。`:`拒签有效！为防止你流落街头找猫，本院连夜改行开猫咖。`,metrics:{hasSigned:+!!v,refused:+(t===`refuse`)}}),A(),D=window.setTimeout(()=>{T&&_.classList.add(`show`)},760))},450)}},re=typeof ResizeObserver<`u`?new ResizeObserver(()=>j()):null;return re?.observe(d),j(),d.addEventListener(`pointerdown`,te),d.addEventListener(`pointermove`,M),d.addEventListener(`pointerup`,N),d.addEventListener(`pointercancel`,N),f.addEventListener(`click`,()=>ne(`sign`)),p.addEventListener(`click`,()=>ne(`refuse`)),_.addEventListener(`click`,()=>{k||(k=!0,_.disabled=!0,e.audio.click(),e.onNext())}),A(),()=>{T=!1,window.clearTimeout(E),window.clearTimeout(D),re?.disconnect(),d.removeEventListener(`pointerdown`,te),d.removeEventListener(`pointermove`,M),d.removeEventListener(`pointerup`,N),d.removeEventListener(`pointercancel`,N),l(),s.remove(),o.remove()}}},Y=`cat-rehab-breed`,X=[`white`,`black`,`tuxedo`,`orange`,`tabby`,`calico`],Z={white:`白猫`,black:`黑猫`,tuxedo:`黑白猫`,orange:`橘猫`,tabby:`狸花`,calico:`三花`},cn={white:`白猫`,black:`黑猫`,tuxedo:`黑白`,orange:`橘猫`,tabby:`狸花`,calico:`三花`},ln=[`idle`,`paw`,`belly`,`squish`,`sniff`,`keyboard`,`dangle`,`peek`],un=e=>`./cats/instructor/instructor-${e}.png`,dn={room1:oe,room2:at,room3:G,finale:sn},Q={room1:`room2`,room2:`room3`,room3:`finale`,finale:`report`},er={room2:{title:`14:00 · 2 号悔过专注室`,line:`隔都隔不住？去打 51 字悔过书冷静一下！`,img:`watch`,clock:1},room3:{title:`19:00 · 3 号晚自习教室`,line:`总教官亲自监考，千万管住你的手…`,img:`away`,clock:2},finale:{title:`21:00 · 结业领证窗口`,line:`总教官要当面给你颁发毕业证了`,img:`watch`,clock:3}},tr=1100,nr=[`09:00`,`14:00`,`19:00`,`21:00`],rr=[{time:`09:00`,text:`物理隔离课 · 守住 1 米线`},{time:`14:00`,text:`悔过专注室 · 敲字防扑键`},{time:`19:00`,text:`晚自习实操 · 教官背身偷吸`}],ir=(e,t,n)=>Math.min(n,Math.max(t,e)),ar=e=>e.replace(/[&<>"]/g,e=>({"&":`&amp;`,"<":`&lt;`,">":`&gt;`,'"':`&quot;`})[e]);function $(e,t=``,n=``){let r=document.createElement(e);return t&&(r.className=t),n&&(r.innerHTML=n),r}var or=e=>typeof e==`string`&&X.includes(e);function sr(){let e=new URLSearchParams(location.search).get(`cat`);if(or(e))return e;try{let e=localStorage.getItem(Y);if(or(e))return e}catch{}return`white`}var cr=new Set;function lr(e){let t=new URL(e,document.baseURI).href;if(cr.has(t))return;cr.add(t);let n=new Image;n.src=t,n.decode?.().catch(()=>void 0)}function ur(e){for(let t of ln)lr(a(e,t))}var dr=`<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4z" fill="currentColor"/><path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>`,ei=`<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4z" fill="currentColor"/><path d="M16 9l5 6M21 9l-5 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>`,ti=`<svg viewBox="0 0 24 22" width="1em" height="1em" aria-hidden="true"><path d="M12 21C5 15.6 1.5 12 1.5 7.6 1.5 4.4 4 2 7 2c2 0 3.7 1 5 2.8C13.3 3 15 2 17 2c3 0 5.5 2.4 5.5 5.6 0 4.4-3.5 8-10.5 13.4z" fill="currentColor"/></svg>`,ni=e=>({x:e,v:0,t:e}),ri=class{constructor(t,n){e(this,`el`,$(`div`,`cl-sprite`)),e(this,`box`,$(`div`,`cl-sprite-box`)),e(this,`img`,$(`img`,`cl-sprite-img`)),e(this,`ghost`,$(`img`,`cl-sprite-ghost`)),e(this,`pose`,`idle`),e(this,`breed`,void 0),e(this,`sx`,ni(1)),e(this,`sy`,ni(1)),e(this,`rot`,ni(0)),e(this,`tx`,ni(0)),e(this,`ty`,ni(0)),e(this,`breathe`,1),this.breed=t,this.img.alt=`${i[t].name}`,this.img.draggable=!1,this.ghost.alt=``,this.ghost.draggable=!1,this.ghost.setAttribute(`aria-hidden`,`true`),this.img.src=a(t,`idle`),n&&this.img.setAttribute(`data-testid`,n),this.img.dataset.pose=`idle`,this.box.append(this.img),this.el.append(this.box)}setBreed(e){e!==this.breed&&(this.breed=e,this.img.alt=i[e].name,this.swap(`idle`),this.kick(`idle`))}setPose(e,t=!0){e!==this.pose&&(this.swap(e),t&&this.kick(e))}swap(e){this.ghost.style.transition=`none`,this.ghost.src=this.img.src,this.ghost.isConnected||this.box.insertBefore(this.ghost,this.img),this.ghost.style.opacity=`1`,this.img.src=new URL(a(this.breed,e),document.baseURI).href,this.img.dataset.pose=e,this.pose=e,requestAnimationFrame(()=>requestAnimationFrame(()=>{this.ghost.style.transition=`opacity 0.2s ease-out`,this.ghost.style.opacity=`0`}))}kick(e=`poke`){let t=e===`belly`?1.3:e===`squish`?1.1:1;this.sy.v-=5.5*t,this.sx.v+=4.2*t,this.ty.v-=90*t,this.rot.v+=(Math.random()<.5?-1:1)*14}setTarget(e,t,n=0,r=0,i=0){this.sx.t=e,this.sy.t=t,this.rot.t=n,this.tx.t=r,this.ty.t=i}relax(){this.setTarget(1,1,0,0,0)}step(e,t){for(let t of[this.sx,this.sy,this.rot,this.tx,this.ty])t.v+=(230*(t.t-t.x)-13.5*t.v)*e,t.x+=t.v*e;let n=Math.sin(t*2.2)*this.breathe,r=this.sy.x*(1+.013*n),i=this.sx.x*(1-.008*n);this.box.style.transform=`translate(${this.tx.x.toFixed(2)}px, ${this.ty.x.toFixed(2)}px) rotate(${this.rot.x.toFixed(2)}deg) scale(${i.toFixed(4)}, ${r.toFixed(4)})`}},ii=[{id:`purr`,label:`听呼噜`,hint:`按住小猫，听它打呼噜；轻点一下戳戳它`},{id:`squish`,label:`揉猫饼`,hint:`按住小猫左右拖拽，揉成一块软糯猫饼`},{id:`sniff`,label:`深吸猫头`,hint:`按住小猫的脑袋，深吸一大口`}],ai=[`太阳晒过的被子味…`,`烤小饼干味…`,`好香…`,`奶香奶香的`,`再深吸一口…`,`完了，要上头`],oi=class{constructor(t){e(this,`d`,void 0),e(this,`sprite`,void 0),e(this,`stage`,void 0),e(this,`glowEl`,void 0),e(this,`floats`,void 0),e(this,`hintEl`,void 0),e(this,`unmountMute`,()=>void 0),e(this,`tool`,`purr`),e(this,`breed`,void 0),e(this,`down`,null),e(this,`active`,null),e(this,`restTimer`,0),e(this,`lastHeart`,0),e(this,`lastMew`,0),e(this,`lastPoke`,0),e(this,`squishDist`,0),e(this,`squishN`,0),e(this,`petDist`,0),e(this,`glow`,0),e(this,`glowT`,0),e(this,`dead`,!1),this.d=t,this.breed=t.breed,this.sprite=new ri(t.breed,`vip-stage-cat`),this.build()}build(){let{host:e}=this.d;e.innerHTML=`
      <header class="vip-bar">
        <button type="button" class="vip-back" data-testid="vip-back">← 诊断书</button>
        <h2 class="vip-title">猫咖 VIP 包间 · 随便撸</h2>
        <span class="vip-mute-slot"></span>
      </header>
      <nav class="vip-cats" aria-label="换只猫陪玩">
        ${X.map(e=>`<button type="button" class="vip-chip" data-testid="vip-cat-${e}" data-breed="${e}" aria-pressed="${e===this.breed}">${cn[e]}</button>`).join(``)}
      </nav>
      <section class="vip-stage" data-testid="vip-stage" aria-label="猫咖 VIP 包间舞台">
        <div class="vip-glow"></div>
        <div class="vip-cat"></div>
        <div class="vip-floats"></div>
        <p class="vip-hint" data-testid="vip-hint"></p>
      </section>
      <footer class="vip-tools" role="group" aria-label="互动方式">
        ${ii.map(e=>`<button type="button" class="vip-tool" data-testid="vip-tool-${e.id}" data-tool="${e.id}" aria-pressed="${e.id===this.tool}">${e.label}</button>`).join(``)}
      </footer>`;let t=t=>e.querySelector(t);this.stage=t(`.vip-stage`),this.glowEl=t(`.vip-glow`),this.floats=t(`.vip-floats`),this.hintEl=t(`.vip-hint`),t(`.vip-cat`).append(this.sprite.el),this.unmountMute=this.d.mountMute(t(`.vip-mute-slot`)),this.syncHint(),t(`.vip-back`).addEventListener(`click`,()=>this.d.onBack()),e.querySelectorAll(`.vip-chip`).forEach(e=>e.addEventListener(`click`,()=>{let t=e.dataset.breed;this.endInteraction(),this.d.onPickBreed(t),this.setBreed(t)})),e.querySelectorAll(`.vip-tool`).forEach(e=>e.addEventListener(`click`,()=>{this.d.audio.unlock(),this.d.audio.click(),this.setTool(e.dataset.tool)})),this.stage.addEventListener(`pointerdown`,e=>this.onDown(e)),this.stage.addEventListener(`pointermove`,e=>this.onMove(e));let n=e=>this.onUp(e);this.stage.addEventListener(`pointerup`,n),this.stage.addEventListener(`pointercancel`,n),this.stage.addEventListener(`lostpointercapture`,n)}syncHint(){this.hintEl.textContent=ii.find(e=>e.id===this.tool)?.hint??``}setBreed(e){this.breed=e,this.sprite.setBreed(e),this.d.host.querySelectorAll(`.vip-chip`).forEach(t=>t.setAttribute(`aria-pressed`,String(t.dataset.breed===e))),this.heartsBurst(3)}setTool(e){e!==this.tool&&(this.endInteraction(),this.tool=e,this.d.host.querySelectorAll(`.vip-tool`).forEach(t=>t.setAttribute(`aria-pressed`,String(t.dataset.tool===e))),this.syncHint(),this.sprite.kick(`poke`))}k(){return this.stage.getBoundingClientRect().width/(this.stage.offsetWidth||1)||1}catRect(){return this.sprite.img.getBoundingClientRect()}onDown(e){this.down||(e.preventDefault(),this.d.audio.unlock(),this.stage.setPointerCapture(e.pointerId),window.clearTimeout(this.restTimer),this.down={id:e.pointerId,x:e.clientX,y:e.clientY,lx:e.clientX,ly:e.clientY,t0:performance.now(),moved:0,begun:!1},this.sprite.sy.v-=1.2)}onMove(e){let t=this.down;if(!t||e.pointerId!==t.id)return;let n=e.clientX-t.lx,r=e.clientY-t.ly,i=Math.hypot(n,r)/this.k();if(t.lx=e.clientX,t.ly=e.clientY,t.moved+=i,t.begun){if(this.active===`squish`)for(this.applySquish(e),this.squishDist+=i;this.squishDist>=34;)this.squishDist-=34,this.squishTick();else if(this.active===`purr`)for(this.petDist+=i;this.petDist>=70;)this.petDist-=70,this.heartsBurst(1),this.softMew()}}onUp(e){let t=this.down;t&&(e.type===`lostpointercapture`||e.pointerId===t.id)&&(this.down=null,t.begun?this.endInteraction():this.poke(t.lx,t.ly))}beginIfNeeded(e){let t=this.down;t&&!t.begun&&(e-t.t0>=180||this.tool===`squish`&&t.moved>8)&&(t.begun=!0,this.active=this.tool,this.begin(this.tool))}begin(e){let{audio:t}=this.d;this.glowT=1,e===`purr`?(this.sprite.setPose(`belly`),t.startPurrLoop(!1),t.squish(.3),this.glowT=.75):e===`squish`?(this.sprite.setPose(`squish`),t.squish(.4),this.squishDist=0,this.glowT=.8,this.sprite.sy.v-=3,this.sprite.sx.v+=2.5):(this.sprite.setPose(`sniff`),t.startPurrLoop(!0),t.squish(.8),this.sprite.setTarget(1.17,1.17,0,0,22),this.glowT=1),this.lastHeart=0}endInteraction(){let e=this.active;this.active=null,this.down=null,this.d.audio.stopPurrLoop(e===`sniff`?.5:.3),this.glowT=0,e&&(this.sprite.relax(),this.sprite.sx.v-=3.2,this.sprite.sy.v+=4,this.sprite.rot.v+=this.sprite.rot.x*-3,window.clearTimeout(this.restTimer),this.restTimer=window.setTimeout(()=>{!this.down&&!this.dead&&this.sprite.setPose(`idle`)},e===`sniff`?1100:900),e===`sniff`&&this.sprite.setPose(`paw`))}poke(e,t){let n=performance.now();n-this.lastPoke<160||(this.lastPoke=n,this.d.audio.meow(),this.sprite.setPose(`paw`),this.sprite.rot.v+=(Math.random()<.5?-1:1)*40,this.sprite.sx.v+=3,this.sprite.sy.v-=4,this.heartAtClient(e,t-20),this.heartsBurst(1),this.glow=Math.max(this.glow,.5),window.clearTimeout(this.restTimer),this.restTimer=window.setTimeout(()=>{!this.down&&!this.dead&&this.sprite.setPose(`idle`)},1200))}applySquish(e){let t=this.catRect(),n=this.k(),r=(e.clientX-(t.left+t.width/2))/n,i=(e.clientY-(t.top+t.height*.55))/n;this.sprite.setTarget(1+ir(r/180,-.14,.18),1-ir(r/260,-.12,.12)-ir(Math.abs(i)/700,0,.05),ir(r/40,-6,6),ir(r*.08,-12,12),ir(i*.05,-8,8))}squishTick(){this.squishN++,this.d.audio.squish(this.squishN%8/8),this.squishN%4==0&&this.softMew(),this.squishN%3==0&&this.heartsBurst(1)}softMew(){let e=performance.now();e-this.lastMew<900||(this.lastMew=e,this.d.audio.softMeow())}heartAtClient(e,t){if(this.floats.childElementCount>16)return;let n=this.stage.getBoundingClientRect(),r=this.k(),i=$(`span`,`cl-float`,ti);i.style.left=`${(e-n.left)/r+(Math.random()-.5)*20}px`,i.style.top=`${(t-n.top)/r}px`,i.style.setProperty(`--dx`,`${((Math.random()-.5)*46).toFixed(0)}px`),i.style.setProperty(`--dr`,`${((Math.random()-.5)*30).toFixed(0)}deg`),i.style.setProperty(`--s`,(.8+Math.random()*.5).toFixed(2)),this.floats.append(i),window.setTimeout(()=>i.remove(),1700)}heartsBurst(e){let t=this.catRect();for(let n=0;n<e;n++){let e=Math.random()<.8?.5+(Math.random()<.5?-1:1)*(.26+Math.random()*.1):.5+(Math.random()-.5)*.2;this.heartAtClient(t.left+t.width*e,t.top+t.height*(.12+Math.random()*.06))}}sniffWord(){if(this.floats.childElementCount>12)return;let e=this.stage.getBoundingClientRect(),t=this.catRect(),n=this.k(),r=$(`span`,`cl-danmaku`);r.textContent=ai[Math.floor(Math.random()*ai.length)];let i=Math.random()<.5?.06:.58;r.style.left=`${ir((t.left-e.left)/n+t.width*i/n,8,this.stage.offsetWidth-150)}px`,r.style.top=`${(t.top-e.top)/n+t.height*(.15+Math.random()*.2)/n}px`,this.floats.append(r),window.setTimeout(()=>r.remove(),2400)}tick(e,t,n){if(this.beginIfNeeded(n),this.sprite.step(e,t),this.glow+=(this.glowT-this.glow)*(1-Math.exp(-e*4)),this.glow<.002&&this.glowT===0&&(this.glow=0),this.glowEl.style.opacity=this.glow.toFixed(3),this.active&&n-this.lastHeart>(this.active===`sniff`?850:650)&&(this.lastHeart=n,this.heartsBurst(1),this.active===`sniff`)){let e=this.catRect();this.d.juice.emitAtClient(e.left+e.width*.5,e.top+e.height*.2,`heart`,1),Math.random()<.55&&this.sniffWord()}}destroy(){this.dead=!0,window.clearTimeout(this.restTimer),this.d.audio.stopPurrLoop(.1),this.unmountMute(),this.d.host.innerHTML=``}},si=class{constructor(r){e(this,`audio`,void 0),e(this,`juice`,void 0),e(this,`shell`,void 0),e(this,`device`,void 0),e(this,`screen`,void 0),e(this,`world`,void 0),e(this,`view`,void 0),e(this,`roomStage`,void 0),e(this,`muteBtn`,void 0),e(this,`toastEl`,void 0),e(this,`phase`,`title`),e(this,`selectedBreed`,`white`),e(this,`vipBreed`,`white`),e(this,`storyIdx`,-1),e(this,`reportEnteredAt`,0),e(this,`replayArmedAt`,0),e(this,`storyNextAt`,0),e(this,`roomState`,{}),e(this,`roomResults`,{}),e(this,`transTo`,null),e(this,`roomCleanup`,null),e(this,`roomToken`,0),e(this,`roomMuteOff`,new Set),e(this,`vip`,null),e(this,`timers`,new Set),e(this,`titleTimer`,0),e(this,`previewToken`,0),e(this,`raf`,0),e(this,`lastTs`,0),e(this,`loop`,e=>{let t=Math.min(.05,this.lastTs?(e-this.lastTs)/1e3:.016);this.lastTs=e,this.vip&&this.vip.tick(t,e/1e3,e),this.raf=requestAnimationFrame(this.loop)}),this.selectedBreed=sr(),this.vipBreed=this.selectedBreed,this.buildDom(r),this.audio=new n,this.juice=new t({shakeTarget:this.world,fxCanvas:this.screen.querySelector(`canvas.fx`),flashEl:this.screen.querySelector(`.flash`),frameEl:this.device}),ur(this.selectedBreed);for(let e of[`away`,`warn`,`watch`])lr(un(e));this.bindGlobal(),this.exposeState(),this.fit(),window.addEventListener(`resize`,()=>this.fit()),window.addEventListener(`orientationchange`,()=>this.fit()),this.syncMute(),this.audio.onChange(()=>this.syncMute()),this.raf=requestAnimationFrame(this.loop);let i=new URLSearchParams(location.search).get(`room`);i===`1`||i===`2`||i===`3`?this.enterRoom(`room${i}`,!1):i===`finale`?this.enterRoom(`finale`,!1):i===`report`?this.showReport():i===`vip`||i===`freeplay`?this.showFreeplay():this.showTitle()}later(e,t){let n=window.setTimeout(()=>{this.timers.delete(n),e()},t);return this.timers.add(n),n}get catNick(){return i[this.selectedBreed].nick}poseUrl(e){return a(this.selectedBreed,e)}exposeState(){let e=this;Object.defineProperty(window,"__GAME_STATE__",{value:{mode:`clinic-v4`,get phase(){return e.phase},get selectedCat(){return e.selectedBreed},get vipCat(){return e.vipBreed},get catName(){return e.catNick},get storyIndex(){return e.storyIdx},get muted(){return e.audio.muted},get roomState(){return e.roomState},get roomResults(){return e.roomResults},get transitionTo(){return e.transTo},get vipTool(){return e.vip?e.vip.tool:null}},configurable:!0,enumerable:!0})}selectBreed(e){this.selectedBreed=e;try{localStorage.setItem(Y,e)}catch{}ur(e),this.audio.unlock(),this.audio.meow()}buildDom(e){e.innerHTML=``,this.shell=$(`div`,`shell cl-shell`),this.device=$(`div`,`device`);let t=$(`div`,`device-label`,`<span class="led"></span><span>戒猫瘾基地 · 猫咖营业中</span><span class="led led-off"></span>`),n=$(`div`,`device-foot`,`<i></i><i></i><i></i><i></i><i></i><i></i><span class="dev-btn"></span>`);this.screen=$(`div`,`screen cl-screen`),this.screen.innerHTML=`
      <div class="cl-world">
        <div class="cl-room-stage hidden" data-testid="room-stage"></div>
        <div class="cl-view hidden" data-testid="clinic-view"></div>
      </div>
      <canvas class="fx"></canvas>
      <div class="flash"></div>
      <button type="button" class="cl-mute" data-testid="clinic-mute" aria-label="静音开关"></button>
      <div class="cl-toast" data-testid="toast"></div>`,this.device.append(t,this.screen,n),this.shell.append(this.device),e.append(this.shell);let r=e=>this.screen.querySelector(e);this.world=r(`.cl-world`),this.roomStage=r(`.cl-room-stage`),this.view=r(`.cl-view`),this.muteBtn=r(`.cl-mute`),this.toastEl=r(`.cl-toast`)}fit(){let e=window.innerWidth<=520||window.innerHeight<=560;if(this.shell.classList.toggle(`mode-mobile`,e),this.shell.classList.toggle(`mode-desktop`,!e),!e){let e=this.device.offsetWidth||430,t=this.device.offsetHeight||930,n=Math.min(1,(window.innerHeight-16)/t,(window.innerWidth-16)/e);this.shell.style.setProperty(`--fit`,String(Math.max(.4,n)))}}syncMute(){this.muteBtn.innerHTML=this.audio.muted?ei:dr,this.muteBtn.classList.toggle(`is-muted`,this.audio.muted),this.muteBtn.setAttribute(`aria-pressed`,String(this.audio.muted))}bindGlobal(){this.screen.addEventListener(`contextmenu`,e=>e.preventDefault()),this.screen.addEventListener(`dragstart`,e=>e.preventDefault()),this.muteBtn.addEventListener(`click`,()=>{this.audio.unlock(),this.audio.toggleMute()||this.audio.click()})}toast(e){this.toastEl.textContent=e,this.toastEl.classList.remove(`show`),this.toastEl.offsetWidth,this.toastEl.classList.add(`show`),this.later(()=>this.toastEl.classList.remove(`show`),2200)}reset(){this.leaveRoom(),this.vip&&(this.vip.destroy(),this.vip=null),window.clearTimeout(this.titleTimer),this.timers.forEach(e=>window.clearTimeout(e)),this.timers.clear(),this.previewToken++,this.storyIdx=-1,this.transTo=null,this.audio.stopPurrLoop(.1),this.view.classList.add(`hidden`),this.view.innerHTML=``,this.view.className=`cl-view hidden`}openView(e,t){this.view.className=`cl-view ${e}`,this.view.innerHTML=t,this.view.scrollTop=0,this.setGlobalMute(!0)}setGlobalMute(e){this.muteBtn.classList.toggle(`hidden`,!e),e?this.muteBtn.setAttribute(`data-testid`,`clinic-mute`):this.muteBtn.removeAttribute(`data-testid`)}q(e){return this.view.querySelector(e)}showTitle(){this.reset(),this.phase=`title`,this.openView(`v-title`,`
      <div class="tt-cat" data-testid="clinic-title-cat" role="button" tabindex="0" aria-label="戳一下小猫">
        <img src="${this.poseUrl(`idle`)}" alt="${i[this.selectedBreed].name}" data-testid="clinic-title-cat-img" draggable="false" />
      </div>
      <h1 class="tt-title" data-testid="clinic-title">戒猫瘾基地</h1>
      <p class="tt-sub" data-testid="clinic-subtitle"><span>人一旦染上猫，这辈子就完了。</span><span>昨晚你对着手机里的猫傻笑到凌晨三点，亲友连夜把你押送到了这里。</span></p>
      <button type="button" class="cl-btn tt-start" data-testid="clinic-start">办理入院</button>`);let e=this.q(`.tt-cat`),t=this.q(`.tt-cat img`);e.addEventListener(`click`,()=>{this.audio.unlock(),t.src=this.poseUrl(`paw`),this.audio.meow();let n=t.getBoundingClientRect();this.juice.emitAtClient(n.left+n.width*.5,n.top+n.height*.28,`heart`,4),e.classList.remove(`poke`),e.offsetWidth,e.classList.add(`poke`),window.clearTimeout(this.titleTimer),this.titleTimer=window.setTimeout(()=>{t.src=this.poseUrl(`idle`)},1300)}),this.q(`.tt-start`).addEventListener(`click`,()=>{this.audio.unlock(),this.audio.paperFlip(),this.showStory(0)})}showStory(e){this.reset(),this.phase=`story`,this.storyIdx=e;let t=`
      <div class="st-bar">
        <span class="st-prog" data-testid="story-progress"><span class="st-dots" aria-hidden="true">${[0,1].map(t=>`<i class="${t===e?`on`:``}"></i>`).join(``)}</span><b>${e+1} / 2</b></span>
        <button type="button" class="st-skip" data-testid="story-skip">跳过</button>
      </div>`,n=``;if(e===0){let e=i[this.selectedBreed];n=`
        <div class="st-head" data-testid="story-text"><h2>入院登记 · 请指认你的致瘾源</h2><p>选一只最让你把持不住的猫，它会陪你走完全部课程</p></div>
        <div class="st-preview"><img src="${this.poseUrl(`paw`)}" alt="${e.name}" data-testid="cat-preview-img" draggable="false" /></div>
        <p class="st-cap" data-testid="cat-preview-name">${e.name} · ${e.nick}</p>
        <div class="st-grid" role="group" aria-label="6 选 1 认领致瘾源">
          ${X.map(e=>`
            <button type="button" class="st-pick" data-testid="cat-pick-${e}" data-breed="${e}" aria-pressed="${e===this.selectedBreed}">
              <img src="${a(e,`idle`)}" alt="" draggable="false" /><span>${Z[e]}</span>
            </button>`).join(``)}
        </div>
        <button type="button" class="cl-btn st-next" data-testid="story-next">就认领这只！</button>`}else n=`
        <div class="st-inst"><img src="${un(`watch`)}" alt="戒猫总教官" style="height:150px;object-fit:contain" draggable="false" /></div>
        <p class="st-bubble" data-testid="story-text">总教官：「今天就这三门硬核脱敏课，全部忍住不犯瘾，晚上 21:00 准你领毕业证回家！」</p>
        <ul class="st-sched" data-testid="story-schedule">
          ${rr.map(e=>`<li><b>${e.time}</b><span>${e.text}</span></li>`).join(``)}
        </ul>
        <button type="button" class="cl-btn st-next" data-testid="story-next">进入 09:00 隔离课</button>`;if(this.openView(`v-story`,`${t}<div class="st-body" data-frame="${e}">${n}</div>`),this.q(`.st-skip`).addEventListener(`click`,()=>{this.audio.unlock(),this.audio.paperFlip(),this.enterRoom(`room1`,!1)}),this.q(`.st-next`).addEventListener(`click`,()=>{let t=performance.now();t-this.storyNextAt<220||(this.storyNextAt=t,this.audio.unlock(),this.audio.paperFlip(),e<1?this.showStory(1):(this.audio.stamp(),this.juice.addTrauma(.15),this.enterRoom(`room1`,!1)))}),e===0){this.view.querySelectorAll(`.st-pick`).forEach(e=>e.addEventListener(`click`,()=>this.pickInStory(e.dataset.breed)));for(let e of X)lr(a(e,`paw`))}}pickInStory(e){this.selectBreed(e),this.view.querySelectorAll(`.st-pick`).forEach(t=>t.setAttribute(`aria-pressed`,String(t.dataset.breed===e)));let t=i[e];this.q(`.st-cap`).textContent=`${t.name} · ${t.nick}`;let n=this.q(`.st-preview img`),r=++this.previewToken,o=new URL(a(e,`paw`),document.baseURI).href,s=()=>{r===this.previewToken&&this.phase===`story`&&(n.src=o,n.alt=t.name,n.classList.remove(`spring`),n.offsetWidth,n.classList.add(`spring`))},c=new Image;c.src=o,c.complete?s():c.decode?c.decode().then(s,s):Promise.resolve().then(s);let l=n.getBoundingClientRect();this.juice.emitAtClient(l.left+l.width*.5,l.top+l.height*.3,`heart`,3)}leaveRoom(){this.roomToken++;let e=this.roomCleanup;if(this.roomCleanup=null,e)try{e()}catch(e){console.error(`[clinic] room cleanup failed`,e)}this.roomMuteOff.forEach(e=>e()),this.roomMuteOff.clear(),this.audio.stopPurrLoop(.1),this.roomStage.innerHTML=``,this.roomStage.classList.add(`hidden`),delete this.roomStage.dataset.room,this.roomState={}}mountMuteBtn(e,t=`mute-btn`){let n=$(`button`,`cl-mute in-room`);n.type=`button`,n.setAttribute(`data-testid`,t),n.setAttribute(`aria-label`,`静音开关`);let r=()=>{n.innerHTML=this.audio.muted?ei:dr,n.classList.toggle(`is-muted`,this.audio.muted),n.setAttribute(`aria-pressed`,String(this.audio.muted))},i=()=>{this.audio.unlock(),this.audio.toggleMute()||this.audio.click()};n.addEventListener(`click`,i);let a=this.audio.onChange(r);r(),e.append(n);let o=!1,s=()=>{o||(o=!0,a(),n.removeEventListener(`click`,i),n.remove(),this.roomMuteOff.delete(s))};return this.roomMuteOff.add(s),s}enterRoom(e,t){if(this.reset(),this.phase=e,this.setGlobalMute(!1),!t||e===`room1`){this.mountRoom(e);return}let n=er[e],r=this.roomToken;this.phase=`transition`,this.transTo=e,this.openView(`v-trans`,`
      <ol class="tr-clock" aria-hidden="true">${nr.map((e,t)=>`<li class="${t<n.clock?`past`:t===n.clock?`now`:``}"><i></i><span>${e}</span></li>`).join(``)}</ol>
      <div class="tr-main" data-testid="transition-card">
        <img class="tr-img" src="${un(n.img)}" alt="戒猫总教官" draggable="false" />
        <h2 class="tr-title" data-testid="transition-title">${n.title}</h2>
        <p class="tr-line" data-testid="transition-line">${n.line}</p>
      </div>
      <div class="tr-bar"><i style="animation-duration:${tr}ms"></i></div>
      <span class="tr-tap">轻点跳过</span>`),this.setGlobalMute(!1);let i=!1,a=()=>{i||(i=!0,this.view.removeEventListener(`click`,a),r===this.roomToken&&this.phase===`transition`&&this.transTo===e&&(this.phase=e,this.transTo=null,this.view.classList.add(`hidden`),this.view.innerHTML=``,this.mountRoom(e)))};this.view.addEventListener(`click`,a),this.later(()=>{this.view.removeEventListener(`click`,a),a()},tr)}mountRoom(e){this.audio.unlock(),this.view.classList.add(`hidden`),this.setGlobalMute(!1),this.roomStage.classList.remove(`hidden`),this.roomStage.dataset.room=e;let t=this.roomToken,n=()=>t===this.roomToken&&this.phase===e,r={root:this.roomStage,audio:this.audio,juice:this.juice,catBreed:this.selectedBreed,catName:this.catNick,poseUrl:e=>a(this.selectedBreed,e),onComplete:t=>{n()&&(this.roomResults[e]=t)},onNext:()=>{if(!n())return;let t=Q[e];t===`report`?this.showReport():this.enterRoom(t,!0)},setRoomState:e=>{n()&&(this.roomState={...this.roomState,...e})},mountMuteBtn:e=>n()?this.mountMuteBtn(e):()=>void 0};delete this.roomResults[e];try{this.roomCleanup=dn[e].mount(r)}catch(t){console.error(`[clinic] mount ${e} failed`,t),this.toast(`诊室临时停电，先去下一站～`)}}showReport(){this.reset(),this.phase=`report`,this.reportEnteredAt=performance.now(),this.replayArmedAt=0;let e=i[this.selectedBreed],t=l(this.roomResults);this.openView(`v-report`,`
      <h1 class="rp-title" data-testid="report-title"><span>戒猫瘾基地 · 全院总诊断书</span></h1>
      <div class="rp-body" data-testid="report-card">
        <div class="rp-hero">
          <div class="rp-cat"><img src="${this.poseUrl(`belly`)}" alt="${e.name}翻肚皮融化成猫饼" data-testid="report-cat-img" draggable="false" /></div>
          <div class="rp-stamp" data-testid="report-stamp" aria-label="无药可救 · 欢迎常来猫咖"><b>无药可救</b><small>欢迎常来猫咖</small></div>
        </div>
        <p class="rp-src" data-testid="report-source">主治致瘾源：${e.name} · ${e.nick}<em>病历号 ${o}</em></p>
        <ol class="rp-list" data-testid="report-lines">${t.map(e=>`
      <li data-testid="stat-${e.id}" class="${e.played?``:`is-default`}">
        <div class="rp-row-head"><time>${e.time}</time><b>${e.title}</b></div>
        <p class="rp-sum">${ar(e.summary)}</p>
        <p class="rp-ver">${ar(e.verdict)}</p>
      </li>`).join(``)}</ol>
      </div>
      <div class="rp-foot">
        <div class="rp-go" data-testid="go-vip"><button type="button" class="cl-btn rp-free" data-testid="clinic-freeplay">进猫咖 VIP 包间随便撸</button></div>
        <div class="rp-row">
          <button type="button" class="rp-paper" data-testid="clinic-save">保存诊断书长图</button>
          <button type="button" class="rp-paper" data-testid="clinic-replay">换只猫再戒一次</button>
        </div>
      </div>`),this.later(()=>{this.audio.stamp(),this.juice.addTrauma(.25)},160),this.q(`.rp-free`).addEventListener(`click`,()=>{performance.now()-this.reportEnteredAt<600||(this.audio.unlock(),this.audio.paperFlip(),this.showFreeplay())}),this.q(`[data-testid=clinic-replay]`).addEventListener(`click`,()=>{let e=performance.now();if(e-this.reportEnteredAt<800)return;let t=this.q(`[data-testid=clinic-replay]`);if(Object.keys(this.roomResults).length>0){if(!this.replayArmedAt){this.replayArmedAt=e,t.textContent=`确认重来？`,t.classList.add(`is-replay-armed`),this.later(()=>{this.phase===`report`&&this.replayArmedAt&&(this.replayArmedAt=0,t.textContent=`换只猫再戒一次`,t.classList.remove(`is-replay-armed`))},3500);return}if(e-this.replayArmedAt<350)return}this.audio.unlock(),this.audio.paperFlip(),this.roomResults={},this.replayArmedAt=0,this.showStory(0)});let n=this.q(`[data-testid=clinic-save]`);n.addEventListener(`click`,()=>void this.saveCard(n))}async saveCard(e){this.audio.unlock(),this.audio.click(),e.disabled=!0;let t=e.textContent;e.textContent=`正在盖章…`;try{let e=await T({catBreed:this.selectedBreed,catName:this.catNick,roomResults:this.roomResults});r(e,`戒猫瘾基地-全院总诊断书-${o}.png`),this.audio.winChime(),this.toast(`诊断书长图已保存～`)}catch{this.toast(`保存失败，请长按截图`)}finally{e.disabled=!1,e.textContent=t}}showFreeplay(){this.reset(),this.phase=`freeplay`,this.vipBreed=this.selectedBreed,this.openView(`v-vip`,``),this.setGlobalMute(!1),ur(this.vipBreed),this.vip=new oi({audio:this.audio,juice:this.juice,host:this.view,breed:this.vipBreed,onBack:()=>{this.audio.unlock(),this.audio.paperFlip(),this.showReport()},onPickBreed:e=>{this.vipBreed=e,ur(e)},mountMute:e=>this.mountMuteBtn(e,`clinic-mute`)})}};export{si as ClinicApp};