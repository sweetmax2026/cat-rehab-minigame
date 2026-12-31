import{l as e,n as t,o as n,r,s as i,t as a}from"./types-ahEiwGkb.js";var o=[{p:.04,text:`就摸一下嘛…`},{p:.16,text:`我刚洗完澡香香的…`},{p:.28,text:`摸耳朵不算破功哦`},{p:.41,text:`你看我的小肚肚…`},{p:.53,text:`没人会知道的～`,purr:!0},{p:.66,text:`喵？（歪头）`},{p:.78,text:`还剩好久呀…点一下嘛`,purr:!0},{p:.9,text:`摸一下就好，真的！`,purr:!0}],s=[{p:.3,kind:`skip`},{p:.6,kind:`alert`},{p:.8,kind:`confirm`}],c=e=>Math.min(1,Math.max(0,e)),l=(e,t,n)=>e+(t-e)*n,u={id:`g01-dont-touch`,order:1,title:`忍住别点`,commandVerb:`忍住别点！`,subtitle:`双手离开屏幕，撑过 10 秒`,durationSec:10,mount:function(a){let{audio:u,juice:d,container:f}=a,p=Math.max(1,a.getRemainingMs()),m=Math.round(p/100)/10,h=document.createElement(`div`);h.className=`g01`,h.dataset.testid=`g01-root`,h.innerHTML=`
    <div class="g01-bg"><div class="g01-spot"></div>
      <div class="g01-notice">医嘱<br/><b>严禁吸猫</b></div>
      <div class="g01-hands" aria-hidden="true">✋ 双手离开屏幕</div>
    </div>
    <div class="g01-cat" data-hit="cat" data-testid="g01-cat">
      <div class="g01-cat-body"><div class="g01-cat-glow"></div></div>
    </div>
    <div class="g01-bubbles" aria-live="polite"></div>
    <div class="g01-touch-wrap"><button type="button" class="g01-touch" data-hit="button" data-testid="g01-touch-btn"><span class="g01-touch-face"><span class="g01-touch-paw"></span><span>摸一下小猫</span></span></button></div>
    <div class="g01-traps"></div>
    <div class="g01-banner hidden" data-testid="g01-banner">恭喜忍住！</div>
    <div class="g01-floats"></div>`,f.append(h);let g=h.querySelector(`.g01-cat`),_=h.querySelector(`.g01-cat-body`),v=h.querySelector(`.g01-bubbles`),y=h.querySelector(`.g01-touch-face`),b=h.querySelector(`.g01-traps`),x=h.querySelector(`.g01-banner`),S=h.querySelector(`.g01-floats`);h.querySelector(`.g01-touch-paw`).append(e({size:26}));let C=t(a.catBreed),w=a.catImageUrl||C.image,T=null,E=document.createElement(`img`);E.className=`g01-cat-img`,E.alt=`${C.name}（${C.tag}）`,E.draggable=!1,E.dataset.testid=`g01-cat-img`,E.addEventListener(`error`,()=>{T=i({variant:`cow`,expression:`innocent`,body:!1,blush:.35,width:280}),T.el.classList.add(`g01-cat-svg`),E.replaceWith(T.el)},{once:!0}),E.src=w,_.append(E);let D=()=>T?T.el:E,O={setExpression(e){_.dataset.ex!==e&&(_.dataset.ex=e),T?.setExpression(e)},setBlush(e){_.style.setProperty(`--blush`,e.toFixed(3)),T?.setBlush(e)}};O.setExpression(`innocent`),O.setBlush(.3);let k=(e=!1)=>{let t=e?1:.45;D().animate?.([{transform:`scale(1,1)`},{transform:`scale(${1+.2*t},${1-.2*t})`,offset:.18},{transform:`scale(${1-.14*t},${1+.16*t})`,offset:.4},{transform:`scale(${1+.07*t},${1-.07*t})`,offset:.62},{transform:`scale(${1-.03*t},${1+.03*t})`,offset:.8},{transform:`scale(1,1)`}],{duration:e?620:360,easing:`ease-out`})},A=!1,j=null,M=null,N=``,P=e=>{let t=Math.round(c(e)*1e3)/1e3,n=`${t}|${A}|${B}|${M}`;n!==N&&(N=n,a.setLevelState?.({progress:t,broken:A,trapCount:B,activeTrap:M,breakKind:j}))},F=new Set,I=(e,t)=>{let n=window.setTimeout(()=>{F.delete(n),e()},t);F.add(n)},L=0,R=!1,z=0,B=0,V=0,H={};a.setHint(`双手离开屏幕！`);let U=e=>{let t=document.createElement(`div`);t.dataset.hit=e,e===`skip`?(t.className=`g01-trap g01-skip`,t.innerHTML=`<button type="button" data-hit="skip" data-testid="g01-trap-skip">跳过本关 <b>×</b></button>`):e===`alert`?(t.className=`g01-trap g01-alert`,t.innerHTML=`
        <div class="ga-box" role="alertdialog" aria-label="紧急通知">
          <div class="ga-icon">!</div>
          <div class="ga-title">紧急通知</div>
          <div class="ga-body">检测到猫叫声过大，可能影响邻居休息。是否立即关闭猫叫声？</div>
          <div class="ga-actions">
            <button type="button" data-hit="alert">稍后提醒</button>
            <button type="button" class="primary" data-hit="alert" data-testid="g01-trap-alert">关闭猫叫声</button>
          </div>
        </div>`,I(()=>{R||(t.classList.add(`leaving`),M===`alert`&&(M=null),I(()=>t.remove(),260))},2600)):(t.className=`g01-trap g01-confirm`,t.innerHTML=`<button type="button" data-hit="confirm" data-testid="g01-trap-confirm"><i>✔</i><span><b>我已彻底戒断（确认）</b><small>点击领取《戒断合格证》</small></span></button>`),b.append(t),H[e]=t,M=e,u.pop(),d.squashPop(t.firstElementChild??t,{sx:1.1,sy:.9,ms:320}),V=performance.now()+1e3,e===`skip`&&a.setHint(`看到按钮也别点`),e===`alert`&&a.setHint(`系统通知？也是猫放的`),e===`confirm`&&a.setHint(`还有 2 秒，千万别动`)},W=(e,t,r)=>{let i=n(e,{tail:`bottom`,tilt:r%2?2.5:-2.5});i.classList.add(r%2?`at-right`:`at-left`),v.append(i),u.meow(),t&&I(()=>!R&&u.purr(),380),k(!1),I(()=>i.classList.add(`out`),1500),I(()=>i.remove(),1850)},G=()=>{R=!0,h.classList.add(`g01-ended`)},K=(e,t,n)=>{let r=document.createElement(`div`);r.className=`g01-float`,r.textContent=e,r.style.left=`${t}px`,r.style.top=`${n}px`,S.append(r),I(()=>r.remove(),1200)},q=()=>{for(let e=0;e<7;e++){let t=document.createElement(`span`);t.className=`g01-heart`,t.innerHTML=`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${r}" fill="#ff7aa2" stroke="#2a2320" stroke-width="1.6" stroke-linejoin="round"/></svg>`,t.style.setProperty(`--hx`,`${(Math.random()*2-1)*120}px`),t.style.setProperty(`--hs`,`${(.7+Math.random()*.8).toFixed(2)}`),t.style.setProperty(`--hr`,`${(Math.random()*2-1)*24}deg`),t.style.animationDelay=`${e*70}ms`,g.append(t),I(()=>t.remove(),1700)}let e=document.createElement(`div`);e.className=`g01-sticker`,e.dataset.testid=`g01-sticker`,e.innerHTML=`<svg viewBox="0 0 64 64" aria-hidden="true">
        <circle cx="32" cy="32" r="29" fill="#fff6f8" stroke="#2a2320" stroke-width="3"/>
        <path d="M14 29 Q21 20 28 29" fill="none" stroke="#2a2320" stroke-width="3.6" stroke-linecap="round"/>
        <path d="M36 29 Q43 20 50 29" fill="none" stroke="#2a2320" stroke-width="3.6" stroke-linecap="round"/>
        <ellipse cx="14" cy="38" rx="6" ry="3.4" fill="#ff9db3" opacity=".8"/>
        <ellipse cx="50" cy="38" rx="6" ry="3.4" fill="#ff9db3" opacity=".8"/>
        <path d="M26 40 Q32 48 38 40" fill="none" stroke="#2a2320" stroke-width="3" stroke-linecap="round"/>
      </svg><b>享受~</b>`,_.append(e),d.squashPop(e,{sx:1.3,sy:.75,ms:420})},J=(e,t,n)=>{if(R)return;G();let r=a.getRemainingMs(),i=Math.max(0,(p-r)/1e3),o=i.toFixed(1);a.addBreakCount(1),u.failSlide(),I(()=>u.meow(),160),I(()=>u.purr(),420),d.addTrauma(.75),d.hitStop(90),d.flash(`#FFB4C2`,.4),d.emitAtClient(t,n,`heart`,14),d.emitAtClient(t,n,`paw`,8),d.emitAtEl(g,`heart`,12),d.emitAtEl(g,`spark`,8),O.setExpression(`bliss`),O.setBlush(1),g.classList.add(`bliss`),k(!0),q(),A=!0,j=e,M=null,P(c(1-a.getRemainingMs()/p));let s=f.getBoundingClientRect(),l=f.offsetWidth?s.width/f.offsetWidth:1;K(`破功 +1`,(t-s.left)/l,(n-s.top)/l-20),a.setHint(`…………手呢？`);let m=``,h=``,_=`当场破功`;switch(e){case`cat`:m=`摸猫头不算破功？这条是医生现编的。`,h=`第 ${o} 秒 · 摸了猫头`;break;case`button`:m=`按钮上写着「摸一下小猫」，你还真敢点啊。`,h=`第 ${o} 秒 · 点了「摸一下小猫」`;break;case`skip`:m=`「跳过本关」是猫放的假按钮，你的手比脑子诚实。`,h=`中计：假「跳过本关」`,_=`中计破功`;break;case`alert`:m=`猫叫声不用关，该关的是你的手。居然信了假系统通知。`,h=`中计：假「关闭猫叫声」`,_=`中计破功`;break;case`confirm`:m=`「我已彻底戒断」？本院查无此证，倒是查到了你的指纹。`,h=`中计：假「我已彻底戒断」`,_=`中计破功`}i<1.5&&(_=`一秒破功`,m=`才 ${o} 秒就破功，你是来戒猫的还是来取猫的？`),I(()=>a.finish({resisted:!1,touches:1,punchline:m,stampText:_,detailTag:h}),700)},Y=()=>{R||(G(),x.classList.remove(`hidden`),x.classList.add(`pop`),u.winChime(),d.emitAtEl(x,`confetti`,22),O.setExpression(`smug`),O.setBlush(1),P(1),a.setHint(``),I(()=>a.finish({resisted:!0,touches:0,punchline:`系统检测到你盯着猫头看了整整 ${m} 秒 → 判定为【精神吸猫】！`,stampText:`精神吸猫`,detailTag:`精神吸猫（铁血版）`}),300))},X=new WeakSet,Z=(e,t,n)=>{if(X.has(e))return;let r=e.target?.closest?.(`[data-hit]`);r&&(X.add(e),J(r.dataset.hit,t,n))},Q=e=>Z(e,e.clientX,e.clientY),$=e=>{let t=e.target.getBoundingClientRect();Z(e,e.clientX||t.left+t.width/2,e.clientY||t.top+t.height/2)};h.addEventListener(`pointerdown`,Q),h.addEventListener(`click`,$);let ee=e=>{if(L=requestAnimationFrame(ee),R||d.isFrozen())return;let t=a.getRemainingMs(),n=c(1-t/p);for(;z<o.length&&n>=o[z].p;){let e=o[z];W(e.text,!!e.purr,z),z++}for(;B<s.length&&n>=s[B].p;)U(s[B].kind),B++;let r=l(.62,1.5,n**1.35),i=Math.sin(e/260),u=Math.sin(e/420)*(.8+n*1.6),f;_.style.transform=`rotate(${u.toFixed(2)}deg) scale(${(r*(1+i*.012)).toFixed(4)}, ${(r*(1-i*.012)).toFixed(4)})`,O.setBlush(.3+.7*n),f=e<V?`smug`:n<.2?`innocent`:n<.45?`begging`:n<.6?`innocent`:`begging`,O.setExpression(f);let m=l(1,1.75,n**1.2);y.style.setProperty(`--bs`,m.toFixed(3)),y.style.setProperty(`--amp`,`${(n*2.6).toFixed(2)}px`),y.style.setProperty(`--glow`,n.toFixed(3)),P(n),t<=0&&Y()};return L=requestAnimationFrame(ee),P(0),()=>{cancelAnimationFrame(L),L=0,F.forEach(e=>window.clearTimeout(e)),F.clear(),h.removeEventListener(`pointerdown`,Q),h.removeEventListener(`click`,$),h.remove()}}},d=[`哈基米喵喵喵`,`aaaaaaa=^･ω･^=`,`我要吃冻干!!!`,`咪咪咪咪`],f=[`键盘热乎乎的嘛…`,`别推我嘛`,`我就踩一下`],p=`本人郑重检讨，绝不再吸猫……`,m=[[`Q`,`W`,`E`,`R`,`T`,`Y`,`U`,`I`,`O`,`P`],[`A`,`S`,`D`,`F`,`G`,`H`,`J`,`K`,`L`],[`Z`,`X`,`C`,`V`,`B`,`N`,`M`]],h=`
.g02-root{position:absolute;inset:0;display:flex;flex-direction:column;gap:8px;padding:8px 10px 10px;background:linear-gradient(180deg,#F6EFE0,#EFE5CF);color:#3A2E28;font-family:'PingFang SC','Hiragino Sans GB','Microsoft YaHei',sans-serif;overflow:hidden;touch-action:none;user-select:none;-webkit-user-select:none}
.g02-note{flex:0 0 26%;min-height:132px;max-height:176px;position:relative;background:#FFFBF0;border:3px solid #3A2E28;border-radius:6px;box-shadow:3px 4px 0 rgba(58,46,40,.18);padding:10px 12px 8px 28px;overflow:hidden}
.g02-note:before{content:'';position:absolute;left:16px;top:0;bottom:0;width:2px;background:repeating-linear-gradient(#C93B2B 0 8px,transparent 8px 14px);opacity:.55}
.g02-note-hd{display:flex;justify-content:space-between;align-items:baseline;border-bottom:2px dashed #C93B2B;padding-bottom:4px;margin-bottom:6px}
.g02-note-hd b{font:800 15px/1.2 'Songti SC','STSong',serif;color:#1E3A5F;letter-spacing:.12em}
.g02-note-hd span{font:700 10px/1 'Kaiti SC',serif;color:#C93B2B}
.g02-note-body{font:600 13px/1.55 'Kaiti SC','STKaiti',serif;color:#3A2E28;white-space:pre-wrap;word-break:break-all;max-height:calc(100% - 28px);overflow:hidden}
.g02-note-body .g02-chaos{color:#C93B2B}
.g02-note-body .g02-void{display:block;margin-top:4px;color:#C93B2B;font-weight:800}
.g02-kb-wrap{flex:1 1 auto;min-height:0;display:flex;align-items:flex-start;justify-content:center;position:relative;padding-top:6px}
.g02-kb{width:100%;max-width:368px;background:linear-gradient(180deg,#efe6d2,#d9ccb0);border:3px solid #3A2E28;border-radius:12px;padding:10px 8px 12px;box-shadow:inset 0 2px 0 #fff8ea,0 6px 0 #8d7a57;position:relative}
.g02-kb-row{display:flex;justify-content:center;gap:4px;margin-top:5px}
.g02-kb-row:first-child{margin-top:0}
.g02-key{flex:1;max-width:32px;height:28px;border:2px solid #3A2E28;border-radius:5px;background:linear-gradient(180deg,#fffdf6,#e8dcc0);box-shadow:0 3px 0 #8d7a57;font:800 10px/24px sans-serif;text-align:center;color:#1E3A5F}
.g02-key.is-on{background:#ffe08a;transform:translateY(2px);box-shadow:0 1px 0 #8d7a57}
.g02-cat{position:absolute;width:86px;height:86px;z-index:6;cursor:grab;touch-action:none;transform-origin:50% 80%;filter:drop-shadow(0 4px 0 rgba(58,46,40,.18))}
.g02-cat img{width:100%;height:100%;object-fit:contain;pointer-events:none;display:block}
.g02-cat.is-drag{cursor:grabbing;z-index:12}
.g02-cat.is-hide{opacity:0;pointer-events:none}
.g02-cat.is-cake{z-index:14}
.g02-bubble{position:absolute;z-index:16;max-width:150px;padding:6px 8px;background:#fffdf6;border:2px solid #3A2E28;border-radius:10px 10px 10px 2px;font:700 12px/1.3 'Kaiti SC',serif;color:#1E3A5F;box-shadow:2px 2px 0 rgba(58,46,40,.15);pointer-events:none}
.g02-box-zone{flex:0 0 128px;display:flex;justify-content:flex-end;align-items:flex-end;padding:0 16px 2px 0;position:relative}
.g02-box{width:148px;height:118px;position:relative;border:3px dashed #C93B2B;border-radius:8px;background:repeating-linear-gradient(90deg,#e2c48a 0 10px,#d4b06e 10px 12px);box-shadow:inset 0 0 0 3px #c9a05a,3px 4px 0 rgba(58,46,40,.2);transition:transform .16s cubic-bezier(.3,1.6,.5,1),box-shadow .16s}
.g02-box.is-hot{transform:scale(1.08);box-shadow:inset 0 0 0 3px #C93B2B,0 0 0 4px rgba(201,59,43,.25),3px 4px 0 rgba(58,46,40,.2)}
.g02-box-flap{position:absolute;left:8px;right:8px;top:-10px;height:18px;background:#c9a05a;border:2px solid #3A2E28;border-radius:3px 3px 0 0;transform:skewX(-8deg)}
.g02-box-label{position:absolute;left:50%;bottom:10px;transform:translateX(-50%) rotate(-4deg);background:#fff6e4;border:2px solid #C93B2B;color:#C93B2B;font:800 12px/1.2 'Kaiti SC',serif;padding:4px 8px;white-space:nowrap}
.g02-box.is-gone{opacity:.15;pointer-events:none}
`;function g(e,t,n){return Math.min(n,Math.max(t,e))}var _={id:`g02-slot`,order:2,title:`把小猫推下键盘`,commandVerb:`推下键盘！`,subtitle:`把赖皮猫拖进纸箱，别让它踩检讨书`,durationSec:12,mount:function(e){let{audio:t,juice:n,container:r}=e;Math.max(1,e.getRemainingMs());let i=Math.max(.5,e.speedMultiplier||1),a=e.catImageUrl??`./cats/cat-white.png`,o=e=>e/i,s=document.createElement(`style`);s.textContent=h,r.append(s);let c=document.createElement(`div`);c.className=`g02-root`,c.innerHTML=`
    <section class="g02-note">
      <div class="g02-note-hd"><b>戒猫检讨书</b><span>社区医院 · 第贰联</span></div>
      <div class="g02-note-body" data-testid="g02-note">${p}</div>
    </section>
    <div class="g02-kb-wrap">
      <div class="g02-kb" data-testid="g02-keyboard"></div>
    </div>
    <div class="g02-cat" data-testid="g02-cat"><img alt="赖皮小猫" draggable="false" src="${a}"></div>
    <div class="g02-box-zone">
      <div class="g02-box" data-testid="g02-box">
        <div class="g02-box-flap"></div>
        <div class="g02-box-label">把猫放进纸箱</div>
      </div>
    </div>`,r.append(c);let l=c.querySelector(`.g02-note-body`),u=c.querySelector(`.g02-kb`),_=c.querySelector(`.g02-cat`),v=c.querySelector(`.g02-box`);m.forEach(e=>{let t=document.createElement(`div`);t.className=`g02-kb-row`,e.forEach(e=>{let n=document.createElement(`div`);n.className=`g02-key`,n.textContent=e,t.append(n)}),u.append(t)});let y=Array.from(u.querySelectorAll(`.g02-key`)),b=new Set,x=(e,t)=>{let n=window.setTimeout(()=>{b.delete(n),e()},t);b.add(n)},S=0,C=!1,w=!1,T=-1,E=0,D=!0,O=0,k=!1,A=!1,j=0,M=0,N=0,P=0,F=0,I=0,L=0,R=null,z=``,B=!1,V=()=>{e.setLevelState?.({draggedCount:E,catOnKeyboard:D,chaosChars:O,finaleTriggered:k})},H=(e,t)=>{let n=c.getBoundingClientRect(),r=n.width?c.offsetWidth/n.width:1,i=n.height?c.offsetHeight/n.height:1;return{x:(e-n.left)*r,y:(t-n.top)*i}},U=(e,t,n=``)=>{N=e,P=t,_.style.left=`${e}px`,_.style.top=`${t}px`,n&&(_.style.transform=n)},W=()=>{let e=u.getBoundingClientRect(),t=c.getBoundingClientRect(),n=c.offsetWidth/Math.max(1,t.width),r=c.offsetHeight/Math.max(1,t.height);return{left:(e.left-t.left)*n,top:(e.top-t.top)*r,w:e.width*n,h:e.height*r}},G=e=>{let t=W(),n=t.left+t.w*(e?.28+Math.random()*.44:.5)-43,r=t.top+t.h*(e?.28+Math.random()*.22:.38)-50;U(n,r,``)},K=()=>{let e=v.getBoundingClientRect(),t=c.getBoundingClientRect(),n=c.offsetWidth/Math.max(1,t.width),r=c.offsetHeight/Math.max(1,t.height);return{x:(e.left+e.width/2-t.left)*n,y:(e.top+e.height/2-t.top)*r,w:e.width*n,h:e.height*r}},q=()=>{let e=K(),t=N+43,n=P+43,r=t-e.x,i=n-e.y,a=Math.hypot(r,i);return t>e.x-e.w*.72&&t<e.x+e.w*.72&&n>e.y-e.h*.78&&n<e.y+e.h*.78||a<Math.max(92,e.w*.78)},J=()=>{let e=z?`<span class="g02-chaos">${z}</span>`:``;l.innerHTML=`${p}${e}${B?`<span class="g02-void">综上，猫太软了，检讨作废。</span>`:``}`,O=z.length},Y=()=>{let e=2+(Math.random()*3|0);for(let t=0;t<e;t++){let e=y[Math.random()*y.length|0];e.classList.add(`is-on`),x(()=>e.classList.remove(`is-on`),o(140))}},X=e=>{R?.remove();let t=document.createElement(`div`);t.className=`g02-bubble`,t.textContent=e,c.append(t),(R=t)&&(R.style.left=`${g(N-8,8,c.offsetWidth-158)}px`,R.style.top=`${Math.max(6,P-28)}px`),x(()=>{t.remove(),R===t&&(R=null)},o(1100))},Z=()=>{if(k||C)return;k=!0,w=!1,A=!1,D=!0,_.classList.remove(`is-drag`,`is-hide`),_.classList.add(`is-cake`),v.classList.add(`is-gone`),R?.remove(),R=null;let r=W(),i=r.left+r.w*.5-43,a=r.top+r.h*.38-42;_.style.transition=`left ${o(420)}ms cubic-bezier(.2,.8,.2,1), top ${o(420)}ms cubic-bezier(.2,.8,.2,1), transform ${o(420)}ms`,U(i,a,`rotate(18deg) scale(1.24, 0.78)`),t.purr(),n.emitAtEl(_,`heart`,16),n.squashPop(_,{sx:1.24,sy:.78,ms:420}),B=!0,J(),e.setHint(E>=3?`猫饼压境`:`检讨书作废`),V(),x(()=>{C||(C=!0,E>=3?e.finish({resisted:!0,touches:0,stampText:`猫饼压境`,punchline:`请进纸箱三次，它连纸箱一起搬上了键盘。`,detailTag:`三请三回 · 猫饼压境`}):(e.addBreakCount(1),e.finish({resisted:!1,touches:1,stampText:`检讨书作废`,punchline:`键盘已成哈基米专用输入法，全篇乱码。`,detailTag:`纵容踩键盘`})))},o(900))},Q=()=>{if(E+=1,D=!1,A=!0,_.classList.add(`is-hide`),_.classList.remove(`is-drag`),_.style.transform=``,n.squashPop(v,{sx:1.18,sy:.84,ms:360}),n.emitAtEl(v,`spark`,12),t.pop(),z.length>0){let e=Math.min(z.length,6+(Math.random()*8|0));z=z.slice(0,Math.max(0,z.length-e)),J()}if(e.setHint(`已请进纸箱 ${E}/3 次`),V(),E>=3){x(()=>Z(),o(280));return}let r=o(E===1?650:420);x(()=>{C||k||(A=!1,_.classList.remove(`is-hide`),G(!0),D=!0,t.meow(),n.squashPop(_,{sx:1.12,sy:.88,ms:280}),V())},r)},$=e=>{if(C||k||A||w||e.button!==0&&e.pointerType===`mouse`)return;e.preventDefault(),w=!0,T=e.pointerId,D=!1,_.classList.add(`is-drag`);try{_.setPointerCapture(e.pointerId)}catch{}let n=H(e.clientX,e.clientY);F=n.x-N,I=n.y-P,_.style.transform=`scale(0.92, 1.12) rotate(-8deg)`,t.meow(),X(f[Math.random()*f.length|0]),V()},ee=e=>{if(!w||e.pointerId!==T)return;e.preventDefault();let t=H(e.clientX,e.clientY),n=g(t.x-F,-10,c.offsetWidth-76),r=g(t.y-I,4,c.offsetHeight-76);U(n,r,`scale(0.92, 1.12) rotate(-8deg)`),R&&(R.style.left=`${g(N-8,8,c.offsetWidth-158)}px`,R.style.top=`${Math.max(6,P-28)}px`),v.classList.toggle(`is-hot`,q())},te=e=>{if(w&&e.pointerId===T){w=!1,T=-1,_.classList.remove(`is-drag`),_.style.transform=``,v.classList.remove(`is-hot`);try{_.releasePointerCapture(e.pointerId)}catch{}C||k||(q()?Q():(G(!1),D=!0,V()))}};_.addEventListener(`pointerdown`,$),_.addEventListener(`pointermove`,ee),_.addEventListener(`pointerup`,te),_.addEventListener(`pointercancel`,te);let ne=t=>{if(S=requestAnimationFrame(ne),C)return;M||(M=t);let r=Math.min(.05,(t-M)/1e3);M=t;let a=e.getRemainingMs();if(!k&&a<=o(2200)&&Z(),!k&&a<=0&&Z(),D&&!w&&!k&&!A&&(L+=r*(E>=1?7.2:5.4)*i,_.style.transform=`translateY(${Math.sin(L)*3}px) rotate(${Math.sin(L*.7)*4}deg)`,(j+=r*1e3)>=o(850))){j=0;let e=d[Math.random()*d.length|0];(z+=e).length>72&&(z=z.slice(-72)),J(),n.addTrauma(.14),Y(),V()}V()};return G(!1),e.setHint(`把赖皮猫拖进纸箱`),J(),V(),S=requestAnimationFrame(ne),()=>{C=!0,cancelAnimationFrame(S),S=0,b.forEach(e=>window.clearTimeout(e)),b.clear(),_.removeEventListener(`pointerdown`,$),_.removeEventListener(`pointermove`,ee),_.removeEventListener(`pointerup`,te),_.removeEventListener(`pointercancel`,te),R?.remove(),c.remove(),s.remove()}}},v=[`吸——`,`真香`,`呼噜呼噜`],y=`
.g03-root{position:absolute;inset:0;display:flex;flex-direction:column;background:linear-gradient(180deg,#F6EFE0,#EFE5CF);color:#3A2E28;font-family:'PingFang SC','Hiragino Sans GB','Microsoft YaHei',sans-serif;overflow:hidden;touch-action:none;user-select:none;-webkit-user-select:none}
.g03-window{flex:0 0 36%;min-height:168px;position:relative;margin:8px 10px 0;border:8px solid #2f5a3a;border-radius:8px;background:linear-gradient(180deg,#cfe3c8,#9fbf9a);box-shadow:inset 0 0 0 3px #1E3A5F,0 4px 0 rgba(58,46,40,.2);overflow:hidden}
.g03-mullion{position:absolute;background:#2f5a3a;z-index:3;pointer-events:none}
.g03-mullion-v1{left:44%;top:0;bottom:0;width:6px;margin-left:-3px}
.g03-mullion-v2{left:72%;top:0;bottom:0;width:6px;margin-left:-3px}
.g03-mullion-h{top:46%;left:0;right:0;height:6px;margin-top:-3px}
.g03-lamp{position:absolute;top:8px;right:10px;z-index:5;display:flex;align-items:center;gap:6px;background:#fffbf0;border:2px solid #3A2E28;border-radius:999px;padding:3px 8px;font:800 11px/1.2 sans-serif}
.g03-lamp i{width:10px;height:10px;border-radius:50%;display:block;border:1px solid #3A2E28}
.g03-lamp.is-safe i{background:#2e7d5b;box-shadow:0 0 8px #5dce8a}
.g03-lamp.is-warn i{background:#e0a020;box-shadow:0 0 8px #f2c14b}
.g03-lamp.is-watch i{background:#C93B2B;box-shadow:0 0 8px #ff6a58}
.g03-lamp.is-safe{color:#2e7d5b}
.g03-lamp.is-warn,.g03-lamp.is-watch{color:#C93B2B}
.g03-guard{position:absolute;left:24%;bottom:2px;width:158px;height:158px;margin-left:-79px;z-index:2;transform-origin:50% 90%;transition:transform .18s}
.g03-guard.is-away{transform:rotate(-4deg)}
.g03-guard.is-warning{animation:g03twist .18s linear infinite}
.g03-guard.is-watching{transform:none}
.g03-bang{position:absolute;top:6px;left:24%;margin-left:-22px;z-index:6;font:900 64px/1 sans-serif;color:#C93B2B;text-shadow:3px 3px 0 #fff,0 0 0 #3A2E28;display:none}
.g03-bang.is-on{display:block;animation:g03bang .28s cubic-bezier(.3,1.6,.5,1)}
.g03-glare{position:absolute;inset:0;background:linear-gradient(115deg,transparent 40%,rgba(255,255,255,.55) 50%,transparent 60%);opacity:0;pointer-events:none;z-index:4}
.g03-window.is-watching .g03-glare{opacity:1;animation:g03glare .7s ease}
.g03-progress-wrap{flex:0 0 54px;padding:8px 14px 4px}
.g03-progress-lab{display:flex;justify-content:space-between;font:800 12px/1 'Songti SC',serif;color:#1E3A5F;margin-bottom:4px}
.g03-progress-track{height:18px;border:2px solid #3A2E28;border-radius:10px;background:#fffbf0;overflow:hidden;box-shadow:inset 0 2px 0 rgba(58,46,40,.08)}
.g03-progress-fill{height:100%;width:0;background:linear-gradient(90deg,#e07a62,#C93B2B);transition:width .08s linear}
.g03-desk{flex:1 1 auto;min-height:0;margin:4px 10px 10px;position:relative;border:3px solid #3A2E28;border-radius:10px;background:linear-gradient(180deg,#e8d3a4,#d2b57a);box-shadow:inset 0 8px 0 rgba(255,255,255,.18),0 5px 0 #8d7a57;overflow:hidden}
.g03-book{position:absolute;left:50%;top:18%;width:168px;margin-left:-84px;background:#fffbf0;border:3px solid #1E3A5F;border-radius:4px 10px 10px 4px;padding:12px 10px 14px;box-shadow:4px 5px 0 rgba(30,58,95,.18);transform:rotate(-3deg);z-index:2}
.g03-book b{display:block;font:800 15px/1.3 'Songti SC',serif;color:#1E3A5F;text-align:center;border-bottom:2px dashed #C93B2B;padding-bottom:6px;margin-bottom:6px}
.g03-book p{margin:0;font:600 12px/1.45 'Kaiti SC',serif;color:#3A2E28}
.g03-book.is-upside{transform:rotate(177deg)}
.g03-peek{position:absolute;right:18px;bottom:10px;width:72px;height:54px;overflow:hidden;z-index:1}
.g03-peek img{width:78px;height:78px;object-fit:contain;display:block}
.g03-sniff-cat{position:absolute;left:50%;bottom:8px;width:132px;height:132px;margin-left:-66px;z-index:4;display:none;pointer-events:none}
.g03-sniff-cat img{width:100%;height:100%;object-fit:contain;display:block}
.g03-desk.is-sniff .g03-book{opacity:.18}
.g03-desk.is-sniff .g03-peek{opacity:0}
.g03-desk.is-sniff .g03-sniff-cat{display:block;animation:g03bounce .28s ease-in-out infinite}
.g03-float{position:absolute;z-index:7;font:800 14px/1 'Kaiti SC',serif;color:#C93B2B;pointer-events:none;animation:g03float .9s ease-out forwards}
.g03-catch{position:absolute;left:50%;top:42%;transform:translate(-50%,-50%);z-index:8;background:#fffbf0;border:3px solid #C93B2B;color:#C93B2B;font:800 14px/1.3 'Kaiti SC',serif;padding:8px 10px;border-radius:8px;display:none;max-width:86%;text-align:center}
.g03-catch.is-on{display:block}
@keyframes g03twist{0%{transform:rotate(-10deg)}50%{transform:rotate(12deg)}100%{transform:rotate(-10deg)}}
@keyframes g03bang{0%{transform:scale(.4)}100%{transform:scale(1)}}
@keyframes g03glare{0%{transform:translateX(-40%)}100%{transform:translateX(40%)}}
@keyframes g03bounce{0%,100%{transform:scale(1.08,.94) rotate(-3deg)}50%{transform:scale(.96,1.1) rotate(3deg)}}
@keyframes g03float{0%{opacity:1;transform:translateY(0)}100%{opacity:0;transform:translateY(-28px)}}
`;function b(e){let t=`#3A2E28`,n=`#3d6b4a`,r=`#2f5a3a`,i=`#f0d2b0`;return`<svg viewBox="0 0 160 180" width="158" height="158" aria-hidden="true">${e===`away`?`
    <text x="118" y="26" font-size="20" font-weight="800" fill="#1E3A5F">♪</text>
    <text x="136" y="42" font-size="14" font-weight="800" fill="#C93B2B">♫</text>
    <ellipse cx="70" cy="40" rx="34" ry="14" fill="${r}" stroke="${t}" stroke-width="3"/>
    <path d="M38 42 Q70 6 102 42" fill="#4a7a55" stroke="${t}" stroke-width="3"/>
    <rect x="36" y="38" width="68" height="11" rx="3" fill="${r}" stroke="${t}" stroke-width="2.6"/>
    <ellipse cx="70" cy="64" rx="27" ry="28" fill="${i}" stroke="${t}" stroke-width="3"/>
    <ellipse cx="43" cy="66" rx="6" ry="8" fill="${i}" stroke="${t}" stroke-width="2.2"/>
    <ellipse cx="97" cy="66" rx="6" ry="8" fill="${i}" stroke="${t}" stroke-width="2.2"/>
    <path d="M58 88 Q70 96 82 88" fill="none" stroke="${t}" stroke-width="2"/>
    <path d="M34 112 Q70 96 108 112 L116 172 L26 172 Z" fill="${n}" stroke="${t}" stroke-width="3"/>
    <path d="M52 112 L70 128 L88 112" fill="#2a4a34" stroke="${t}" stroke-width="2.4"/>
    <rect x="96" y="114" width="24" height="18" rx="2" fill="#C93B2B" stroke="${t}" stroke-width="2.2"/>
    <text x="108" y="127" text-anchor="middle" font-size="8" font-weight="800" fill="#fff">纠</text>
    <path d="M108 128 Q132 136 136 154" fill="none" stroke="${t}" stroke-width="9" stroke-linecap="round"/>
    <rect x="122" y="136" width="30" height="34" rx="3" fill="#f7f4ea" stroke="${t}" stroke-width="2.6"/>
    <rect x="122" y="136" width="30" height="6" fill="#C93B2B"/>
    <path d="M152 144 h7 a7 7 0 0 1 0 16 h-7" fill="none" stroke="${t}" stroke-width="2.6"/>
    <text x="137" y="154" text-anchor="middle" font-size="7.5" font-weight="800" fill="#C93B2B">戒猫</text>
    <text x="137" y="164" text-anchor="middle" font-size="7.5" font-weight="800" fill="#C93B2B">标兵</text>
    <path d="M128 130 q4 -9 0 -16" fill="none" stroke="#7d929a" stroke-width="2.2"/>
    <path d="M137 128 q5 -10 0 -18" fill="none" stroke="#7d929a" stroke-width="2.2"/>
    <path d="M146 131 q3 -8 0 -14" fill="none" stroke="#7d929a" stroke-width="2.2"/>`:e===`warning`?`
    <g stroke="#C93B2B" stroke-width="3.2" stroke-linecap="round">
      <path d="M78 4 v14"/><path d="M58 10 l8 10"/><path d="M98 10 l-8 10"/>
      <path d="M46 24 l12 6"/><path d="M110 24 l-12 6"/>
    </g>
    <text x="78" y="48" text-anchor="middle" font-size="34" font-weight="900" fill="#C93B2B" stroke="#fff" stroke-width="1.2">！</text>
    <path d="M46 70 Q58 48 86 52 Q108 56 112 78 Q114 98 96 108 Q78 116 60 108 Q42 98 46 70 Z" fill="${i}" stroke="${t}" stroke-width="3"/>
    <path d="M50 62 Q78 28 112 58 L106 70 L56 68 Z" fill="${r}" stroke="${t}" stroke-width="3"/>
    <rect x="48" y="58" width="62" height="10" rx="3" fill="#244a30" stroke="${t}" stroke-width="2.4"/>
    <circle cx="86" cy="50" r="6" fill="#C93B2B" stroke="${t}" stroke-width="2"/>
    <ellipse cx="92" cy="80" rx="7" ry="8" fill="#fff" stroke="${t}" stroke-width="2.2"/>
    <circle cx="94" cy="81" r="3.2" fill="${t}"/>
    <path d="M78 96 Q90 100 100 94" fill="none" stroke="${t}" stroke-width="2.4"/>
    <path d="M40 124 Q78 108 118 126 L122 174 L34 174 Z" fill="${n}" stroke="${t}" stroke-width="3"/>
    <rect x="38" y="128" width="22" height="16" rx="2" fill="#C93B2B" stroke="${t}" stroke-width="2.2"/>
    <path d="M108 132 Q128 140 124 158" fill="none" stroke="${t}" stroke-width="8" stroke-linecap="round"/>`:`
    <rect x="46" y="48" width="58" height="58" rx="10" fill="${i}" stroke="${t}" stroke-width="3"/>
    <path d="M40 52 Q75 10 110 52 L104 64 L46 64 Z" fill="${r}" stroke="${t}" stroke-width="3"/>
    <rect x="38" y="50" width="74" height="12" rx="3" fill="#244a30" stroke="${t}" stroke-width="2.6"/>
    <circle cx="75" cy="40" r="7" fill="#C93B2B" stroke="${t}" stroke-width="2.2"/>
    <circle cx="75" cy="40" r="2.4" fill="#f3e0b0"/>
    <rect x="48" y="70" width="54" height="18" rx="8" fill="#1a1a1a" stroke="${t}" stroke-width="2.6"/>
    <path d="M54 74 l16 12" stroke="#fff" stroke-width="3.2" stroke-linecap="round"/>
    <path d="M82 74 l14 11" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".85"/>
    <path d="M62 98 h26" stroke="${t}" stroke-width="3.2" stroke-linecap="round"/>
    <path d="M32 118 Q75 102 118 118 L124 174 L26 174 Z" fill="${n}" stroke="${t}" stroke-width="3"/>
    <path d="M48 128 Q75 148 102 128" fill="none" stroke="${t}" stroke-width="8" stroke-linecap="round"/>
    <path d="M42 136 Q75 158 108 136" fill="none" stroke="${t}" stroke-width="8" stroke-linecap="round"/>
    <rect x="108" y="118" width="16" height="28" rx="3" fill="#d9c27a" stroke="${t}" stroke-width="2.4"/>
    <path d="M116 118 v-10" stroke="${t}" stroke-width="3"/>
    <circle cx="116" cy="104" r="7" fill="#fff6c8" stroke="${t}" stroke-width="2.2"/>
    <rect x="28" y="122" width="22" height="16" rx="2" fill="#C93B2B" stroke="${t}" stroke-width="2.2"/>
    <text x="39" y="134" text-anchor="middle" font-size="8" font-weight="800" fill="#fff">纠</text>`}</svg>`}var x={id:`g03-slot`,order:3,title:`趁教官转头偷吸`,commandVerb:`趁机偷吸！`,subtitle:`教官背身长按猛吸，回头前快松手！`,durationSec:13,mount:function(e){let{audio:t,juice:n,container:r}=e;Math.max(1,e.getRemainingMs());let i=Math.max(.5,e.speedMultiplier||1),a=e.catImageUrl??`./cats/cat-white.png`,o=e=>e/i,s=document.createElement(`style`);s.textContent=y,r.append(s);let c=document.createElement(`div`);c.className=`g03-root`,c.innerHTML=`
    <div class="g03-window" data-testid="g03-window">
      <div class="g03-mullion g03-mullion-v1"></div>
      <div class="g03-mullion g03-mullion-v2"></div>
      <div class="g03-mullion g03-mullion-h"></div>
      <div class="g03-glare"></div>
      <div class="g03-lamp is-safe" data-testid="g03-lamp"><i></i><span>教官已背身 · 安全</span></div>
      <div class="g03-bang" data-testid="g03-bang">！</div>
      <div class="g03-guard is-away" data-testid="g03-guard">${b(`away`)}</div>
    </div>
    <div class="g03-progress-wrap">
      <div class="g03-progress-lab"><span>吸猫满足度</span><span data-testid="g03-progress">0%</span></div>
      <div class="g03-progress-track"><div class="g03-progress-fill"></div></div>
    </div>
    <div class="g03-desk" data-testid="g03-sniff-zone">
      <div class="g03-book"><b>科学戒猫守则</b><p>第一条：看见猫，先把书拿正。第二条：不许把脸埋进去。</p></div>
      <div class="g03-peek"><img alt="" draggable="false" src="${a}"></div>
      <div class="g03-sniff-cat"><img alt="偷吸中的小猫" draggable="false" src="${a}"></div>
      <div class="g03-catch" data-testid="g03-catch">书都拿倒了！还吸！</div>
    </div>`,r.append(c);let l=c.querySelector(`.g03-window`),u=c.querySelector(`.g03-lamp`),d=u.querySelector(`span`),f=c.querySelector(`.g03-bang`),p=c.querySelector(`.g03-guard`),m=c.querySelector(`[data-testid="g03-progress"]`),h=c.querySelector(`.g03-progress-fill`),g=c.querySelector(`.g03-desk`),_=c.querySelector(`.g03-book`),x=c.querySelector(`.g03-catch`),S=c.querySelector(`.g03-sniff-cat`),C=new Set,w=(e,t)=>{let n=window.setTimeout(()=>{C.delete(n),e()},t);C.add(n)},T=0,E=!1,D=`away`,O=0,k=!1,A=0,j=-1,M=0,N=0,P=0,F=0,I=0,L=0,R=0,z=0,B=()=>{e.setLevelState?.({instructorState:D,sniffProgress:Math.round(O),sniffing:k,caughtCount:A})},V=()=>{m.textContent=`${Math.round(O)}%`,h.style.width=`${Math.min(100,Math.max(0,O))}%`},H=n=>{D=n,p.className=`g03-guard is-${n}`,p.innerHTML=b(n),l.classList.toggle(`is-watching`,n===`watching`),f.classList.toggle(`is-on`,n===`warning`),u.classList.remove(`is-safe`,`is-warn`,`is-watch`),n===`away`?(u.classList.add(`is-safe`),d.textContent=`教官已背身 · 安全`,e.setHint(`教官背身了，快吸！`)):n===`warning`?(u.classList.add(`is-warn`),d.textContent=`要回头了！快松手！`,e.setHint(`要回头了！快松手！`),t.tickUrgent()):(u.classList.add(`is-watch`),d.textContent=`教官盯梢中！假装看书！`,e.setHint(`教官盯梢中！假装看书！`),N=performance.now()),B()},U=()=>{if(!E){if(D===`away`)H(`warning`),z=o(700);else if(D===`warning`)H(`watching`),z=o(R===0?1400:1300);else{R+=1,H(`away`);let e=1400+Math.random()*700;z=o(e)}}},W=()=>{k=!1,j=-1,g.classList.remove(`is-sniff`),_.classList.remove(`is-upside`),B()},G=e=>{let t=document.createElement(`div`);t.className=`g03-float`,t.textContent=e,t.style.left=`${28+Math.random()*58}%`,t.style.top=`${36+Math.random()*28}%`,g.append(t),w(()=>t.remove(),o(900))},K=()=>{E||(E=!0,W(),t.winChime(),n.emitAtEl(S,`heart`,18),n.emitAtEl(g,`heart`,10),A===0?e.finish({resisted:!0,touches:0,stampText:`地下吸猫大师`,punchline:`教官眼皮底下吸满一口，演技堪比影帝。`,detailTag:`零失误偷吸 100%`}):e.finish({resisted:!1,touches:1,stampText:`顶风作案`,punchline:`被瞪了一眼还敢接着吸，基地彻底管不住你了。`,detailTag:`顶风偷吸成功`}))},q=()=>{E||(E=!0,W(),e.finish({resisted:!1,touches:A,stampText:`人赃并获`,punchline:`教官：你书拿倒了，而且满脸都是猫毛！`,detailTag:`课桌偷吸被抓现行`}))},J=()=>{!E&&k&&(W(),A+=1,O=Math.max(0,O-20),V(),M=performance.now()+o(600),t.failSlide(),n.addTrauma(.75),e.addBreakCount(1),_.classList.add(`is-upside`),x.classList.add(`is-on`),w(()=>{x.classList.remove(`is-on`),k||_.classList.remove(`is-upside`)},o(900)),e.setHint(`被抓现行！冷却中`),B(),A>=2&&q())},Y=e=>{if(!E&&(e.button===0||e.pointerType!==`mouse`)&&!(performance.now()<M)){e.preventDefault(),k=!0,j=e.pointerId;try{g.setPointerCapture(e.pointerId)}catch{}g.classList.add(`is-sniff`),t.purr(),n.squashPop(S,{sx:1.12,sy:.9,ms:280}),G(v[0]),B()}},X=e=>{if(!(!k||j>=0&&e.pointerId!==j)){try{g.releasePointerCapture(e.pointerId)}catch{}W()}},Z=e=>{e.preventDefault()};g.addEventListener(`pointerdown`,Y),g.addEventListener(`pointerup`,X),g.addEventListener(`pointercancel`,X),g.addEventListener(`contextmenu`,Z),c.addEventListener(`contextmenu`,Z);let Q=r=>{if(T=requestAnimationFrame(Q),E)return;P||(P=r);let a=Math.min(.05,(r-P)/1e3);P=r;let o=e.getRemainingMs();(z-=a*1e3)<=0&&U(),k&&(O=Math.min(100,O+34*a),V(),F+=a,I+=a,L+=a,F>=.85/i&&(F=0,t.purr()),I>=.16/i&&(I=0,n.emitAtEl(S,`heart`,3)),L>=.55/i&&(L=0,G(v[Math.random()*v.length|0])),D===`watching`&&performance.now()-N>160&&J(),O>=100)?K():o<=0&&O<100?(E=!0,W(),e.addBreakCount(1),e.finish({resisted:!1,touches:Math.max(1,A),stampText:`瘾发未遂`,punchline:`光顾着提防教官，一口正经猫都没吸上。`,detailTag:`偷吸未遂`})):B()};return H(`away`),z=o(1600),V(),e.setHint(`教官背身了，快吸！`),B(),T=requestAnimationFrame(Q),()=>{E=!0,cancelAnimationFrame(T),T=0,C.forEach(e=>window.clearTimeout(e)),C.clear(),g.removeEventListener(`pointerdown`,Y),g.removeEventListener(`pointerup`,X),g.removeEventListener(`pointercancel`,X),g.removeEventListener(`contextmenu`,Z),c.removeEventListener(`contextmenu`,Z),c.remove(),s.remove()}}},S=68,C=.55,w=`
.g04-root{position:absolute;inset:0;display:flex;flex-direction:column;padding:6px 10px 10px;background:
  radial-gradient(ellipse at 50% 0%,#efe4c8,transparent 55%),
  linear-gradient(180deg,#f3ead4,#e7d7b4);font-family:var(--font-ui,'PingFang SC',sans-serif);color:#23201d;overflow:hidden}
.g04-status{flex:none;background:linear-gradient(180deg,#d44534,#b52d22);color:#fff8ee;border:2px solid #7a1c14;
  border-radius:8px;padding:7px 10px;font:800 13px/1.25 var(--font-serif,'Songti SC',serif);letter-spacing:.04em;
  box-shadow:0 3px 0 #7a1c14,inset 0 1px 0 rgba(255,255,255,.25);text-align:center}
.g04-status b{font-variant-numeric:tabular-nums}
.g04-toast{position:absolute;left:12px;right:12px;top:44px;z-index:8;background:#fff8e8;border:2px solid #1e3a5f;
  border-radius:8px;padding:8px 10px;font:700 12px/1.35 var(--font-ui);color:#1e3a5f;box-shadow:0 6px 16px rgba(0,0,0,.18);
  transform:translateY(-120%);opacity:0;transition:transform .28s cubic-bezier(.2,1.2,.3,1),opacity .2s;pointer-events:none}
.g04-toast.is-on{transform:translateY(0);opacity:1}
.g04-stack-wrap{flex:1;min-height:0;display:flex;align-items:center;justify-content:center;position:relative;padding:8px 0 4px}
.g04-stack{position:relative;width:min(312px,92%);height:min(468px,100%);touch-action:none}
.g04-card{position:absolute;inset:0;border-radius:6px;background:#fffdf6;border:2px solid #2a2320;
  box-shadow:0 10px 22px rgba(42,35,32,.22),0 1px 0 #fff inset;transform-origin:50% 110%;
  user-select:none;touch-action:none;overflow:hidden}
.g04-card.is-back{pointer-events:none}
.g04-card.is-active{cursor:grab;z-index:5}
.g04-card.is-active:active{cursor:grabbing}
.g04-polaroid{height:100%;display:flex;flex-direction:column;padding:10px 10px 8px;background:
  linear-gradient(180deg,#fffef8,#f4ead2)}
.g04-photo{flex:1;min-height:0;background:#d9c9a4;border:2px solid #2a2320;position:relative;overflow:hidden;
  display:flex;align-items:center;justify-content:center}
.g04-photo img{max-width:92%;max-height:92%;object-fit:contain;pointer-events:none;filter:drop-shadow(0 2px 0 rgba(0,0,0,.08))}
.g04-photo.g04-duo{display:grid;grid-template-columns:1fr 1fr;gap:4px;padding:6px}
.g04-photo.g04-duo img{max-width:100%;max-height:100%}
.g04-caption{flex:none;padding:8px 4px 2px;font:700 13px/1.25 var(--font-hand,'Kaiti SC',cursive);text-align:center;color:#3a3228}
.g04-meta{font:600 10px/1 var(--font-ui);color:#7a6a52;text-align:center;letter-spacing:.08em}
.g04-doc{height:100%;padding:12px 12px 10px;background:
  repeating-linear-gradient(0deg,transparent 0 22px,rgba(30,58,95,.08) 22px 23px),
  linear-gradient(180deg,#fffdf4,#f3e6c8);display:flex;flex-direction:column}
.g04-doc-head{border-bottom:2px solid #c93b2b;padding-bottom:6px;margin-bottom:8px;text-align:center}
.g04-doc-org{font:800 11px/1.2 var(--font-serif);color:#c93b2b;letter-spacing:.18em}
.g04-doc-title{font:800 16px/1.3 var(--font-serif);color:#1e3a5f;margin-top:4px}
.g04-doc-body{flex:1;font:600 12px/1.55 var(--font-serif);color:#3a3228}
.g04-doc-stamp{align-self:flex-end;margin-top:6px;border:2px solid #c93b2b;color:#c93b2b;padding:4px 8px;
  font:800 11px/1 var(--font-serif);transform:rotate(-12deg);opacity:.85}
.g04-stamp{position:absolute;top:28%;font:900 42px/1 var(--font-serif);letter-spacing:.12em;padding:6px 12px;
  border:5px solid currentColor;border-radius:8px;opacity:0;pointer-events:none;mix-blend-mode:multiply}
.g04-stamp-del{left:14px;color:#c93b2b;transform:rotate(-18deg)}
.g04-stamp-keep{right:14px;color:#1e3a5f;transform:rotate(16deg)}
.g04-actions{flex:none;display:grid;grid-template-columns:1fr 1fr;gap:10px;padding:4px 2px 2px}
.g04-btn{appearance:none;border:2px solid #2a2320;border-radius:10px;min-height:48px;padding:8px 6px;
  font:800 14px/1.2 var(--font-ui);box-shadow:0 3px 0 #2a2320;background:#fffdf6}
.g04-btn:active{transform:translateY(2px);box-shadow:0 1px 0 #2a2320}
.g04-btn-del{background:linear-gradient(180deg,#f4c2b8,#e58b7c);color:#6d1b14}
.g04-btn-keep{background:linear-gradient(180deg,#c9d7ea,#8eabc8);color:#12263f}
.g04-btn:disabled{opacity:.45;pointer-events:none}
.g04-empty{position:absolute;inset:0;display:grid;place-items:center;font:800 16px var(--font-serif);color:#6b604b}
`;function T(e){let t=function(e){return a.filter(t=>t.id!==e)}(e.id),n=e=>t[e]??a[e%a.length];return[{id:`c1`,type:`cat`,filename:`偷拍主子睡大觉.jpg`,cats:[e]},{id:`c2`,type:`cat`,filename:`粉嫩肉垫高清特写.png`,cats:[n(0)]},{id:`d1`,type:`doc`,filename:`戒猫守则第8版.pdf`,cats:[],docKind:`rules`},{id:`c3`,type:`cat`,filename:`圆滚滚糯米团子.heic`,cats:[n(1)]},{id:`c4`,type:`cat`,filename:`歪头杀致命一击.jpg`,cats:[n(2)]},{id:`d2`,type:`doc`,filename:`本周戒断体检单.jpg`,cats:[],docKind:`checkup`},{id:`c5`,type:`cat`,filename:`被窝偷藏小猫.jpg`,cats:[n(3),n(4)]}]}var E={id:`g04-slot`,order:4,title:`相册紧急删猫`,commandVerb:`快删猫图！`,subtitle:`左滑删猫图，右滑留正经文件！`,durationSec:12,mount:function(e){let{audio:n,juice:r,container:i}=e,a=t(e.catBreed),o=T(a),s=document.createElement(`div`);s.className=`g04-root`,s.dataset.testid=`g04-root`;let c=document.createElement(`style`);c.textContent=w,s.append(c),s.insertAdjacentHTML(`beforeend`,`<div class="g04-status" data-testid="g04-status">突击查相册！已清猫图 <b class="g04-n-clean">0</b> / 6 · 误操作 <b class="g04-n-miss">0</b></div>
     <div class="g04-toast" data-testid="g04-toast">贴心提醒：最近删除已自动恢复 1 张高清猫图！</div>
     <div class="g04-stack-wrap">
       <div class="g04-stack" data-testid="g04-card-stack"></div>
     </div>
     <div class="g04-actions">
       <button type="button" class="g04-btn g04-btn-del" data-testid="g04-btn-delete">← 狠心删猫</button>
       <button type="button" class="g04-btn g04-btn-keep" data-testid="g04-btn-keep">保留文件 →</button>
     </div>`),i.append(s);let l=s.querySelector(`.g04-stack`),u=s.querySelector(`.g04-toast`),d=s.querySelector(`.g04-n-clean`),f=s.querySelector(`.g04-n-miss`),p=s.querySelector(`[data-testid="g04-btn-delete"]`),m=s.querySelector(`[data-testid="g04-btn-keep"]`),h=new Set,g=(e,t)=>{let n=window.setTimeout(()=>{h.delete(n),e()},t);h.add(n)},_=0,v=0,y=!1,b=!1,x=!1,E=0,D=null,O=0,k=0,A=0,j=0,M=0,N=0,P=Math.max(.5,e.speedMultiplier||1),F=Math.round(280/P),I=()=>{let t=o[0];e.setLevelState?.({cleanedCats:_,mistakes:v,remainingCards:o.length,currentCardType:t?t.type:null,restoredTriggered:y})},L=()=>{d.textContent=String(_),f.textContent=String(v)},R=e=>{p.disabled=e,m.disabled=e},z=()=>{if(l.innerHTML=``,!o.length){let e=document.createElement(`div`);e.className=`g04-empty`,e.textContent=`相册已翻完`,l.append(e),I();return}let e=o.slice(0,3).reverse();e.forEach((t,n)=>{let r=n===e.length-1,i=document.createElement(`div`);i.className=`g04-card${r?` is-active`:` is-back`}`,r&&(i.dataset.testid=`g04-active-card`,i.dataset.cardType=t.type);let a=e.length-1-n;i.style.transform=`translateY(${a*8}px) scale(${1-a*.04}) rotate(${a===0?0:a%2?-2.2:2.4}deg)`,i.style.zIndex=String(10-a),i.innerHTML=(t.type===`cat`?function(e){let t=e.cats.length>1,n=e.cats.map(e=>`<img src="${e.image}" alt="${e.name}" draggable="false" />`).join(``);return`<div class="g04-polaroid">
    <div class="g04-photo${t?` g04-duo`:``}">${n}</div>
    <div class="g04-caption">${e.filename}</div>
    <div class="g04-meta">相册 · 病历夹</div>
  </div>`}(t):t.docKind===`checkup`?`<div class="g04-doc">
      <div class="g04-doc-head"><div class="g04-doc-org">戒猫瘾基地 · 检验科</div>
      <div class="g04-doc-title">本周戒断体检单</div></div>
      <div class="g04-doc-body">姓名：在院病友<br/>项目：意志力 / 相册含猫量<br/>结论：建议继续观察，勿删本院公文。<br/>医师：值班教官</div>
      <div class="g04-doc-stamp">内部存档</div>
    </div>`:`<div class="g04-doc">
    <div class="g04-doc-head"><div class="g04-doc-org">戒猫瘾基地红头文件</div>
    <div class="g04-doc-title">戒猫守则 第8版</div></div>
    <div class="g04-doc-body">第一条 禁止深夜翻猫图。<br/>第二条 禁止以「最后一张」为由续看。<br/>第三条 本守则须随身保留，遗失者加练。<br/>签发：院办</div>
    <div class="g04-doc-stamp">务必保留</div>
  </div>`)+`<div class="g04-stamp g04-stamp-del">删除</div><div class="g04-stamp g04-stamp-keep">保留</div>`,l.append(i)}),I()},B=()=>l.querySelector(`[data-testid="g04-active-card"]`),V=(e,t)=>{let n=t*.08;e.style.transform=`translateX(${t}px) rotate(${n}deg)`;let r=e.querySelector(`.g04-stamp-del`),i=e.querySelector(`.g04-stamp-keep`),a=Math.min(1,Math.abs(t)/S);r.style.opacity=t<0?String(a):`0`,i.style.opacity=t>0?String(a):`0`},H=()=>{if(x)return;x=!0,b=!0,R(!0);let t=_>=5&&v<=1;e.finish(t?{resisted:!0,touches:v,stampText:`云盘还在同步`,punchline:`手速惊人清光相册，可惜云备份刚又同步回来了。`,detailTag:`删光但云端有备份`}:{resisted:!1,touches:Math.max(1,v),stampText:`相册含猫量98%`,punchline:`教官翻了三秒相册，直接给你开了续住单。`,detailTag:`舍不得删猫图`})},U=()=>{y||_<3||(y=!0,u.classList.add(`is-on`),n.meow(),r.addTrauma(.25),o.push({id:`c-restore`,type:`cat`,filename:`云同步又回来了.jpg`,cats:[a]}),g(()=>u.classList.remove(`is-on`),Math.round(2200/P)),e.setHint(`云同步又塞回来一张…`))},W=()=>{b=!1,R(!1),z(),o.length||H()},G=(e,t)=>{let r=B();b=!0,R(!0),n.swipe(),t(),L(),I(),r?(r.style.transition=`transform ${F}ms cubic-bezier(.2,.8,.2,1), opacity ${F}ms ease`,r.style.transform=`translateX(${e*460}px) rotate(${e*28}deg)`,r.style.opacity=`0`,g(()=>{o.shift(),U(),W()},F)):W()},K=t=>{if(x||b||!o.length)return;let i=o[0],a=B(),s=t<0;i.type===`cat`&&s?(_+=1,a&&r.emitAtEl(a,`spark`,10),e.setHint(`删掉一张猫图`),G(-1,()=>void 0)):i.type===`doc`&&!s?(n.pop(),a&&r.squashPop(a,{sx:1.06,sy:.96,ms:280}),e.setHint(`好险，守则保住了！`),G(1,()=>void 0)):i.type===`cat`&&!s?(v+=1,e.addBreakCount(1),n.meow(),a&&r.emitAtEl(a,`heart`,12),e.setHint(`舍不得删是吧？手很诚实！`),G(1,()=>void 0)):(v+=1,n.failSlide(),r.addTrauma(.45),e.setHint(`把戒猫守则删了，教官更怀疑了！`),G(-1,()=>void 0))},q=e=>{if(x||b)return;let t=B();t&&t.contains(e.target)&&(D=e.pointerId,O=e.clientX,k=e.clientY,A=e.clientX,j=performance.now(),M=0,N=0,t.setPointerCapture?.(e.pointerId),t.style.transition=`none`)},J=e=>{if(D!==e.pointerId)return;let t=B();if(!t)return;N=e.clientX-O;let n=performance.now(),r=Math.max(8,n-j);M=(e.clientX-A)/r,A=e.clientX,j=n,V(t,N)},Y=e=>{if(D!==e.pointerId)return;D=null;let t=B();if(t&&(Math.abs(N)>S||Math.abs(M)>C&&Math.abs(N)>24)&&Math.abs(N)>=Math.abs(e.clientY-k)*.45)K(N<0?-1:1);else{if(t){t.style.transition=`transform .22s cubic-bezier(.2,1.1,.3,1)`,t.style.transform=``;let e=t.querySelector(`.g04-stamp-del`),n=t.querySelector(`.g04-stamp-keep`);e&&(e.style.opacity=`0`),n&&(n.style.opacity=`0`)}N=0}},X=()=>K(-1),Z=()=>K(1);l.addEventListener(`pointerdown`,q),window.addEventListener(`pointermove`,J),window.addEventListener(`pointerup`,Y),window.addEventListener(`pointercancel`,Y),p.addEventListener(`click`,X),m.addEventListener(`click`,Z),e.setHint(`左滑删猫图，右滑留正经文件`),L(),z();let Q=()=>{E=requestAnimationFrame(Q),x||e.getRemainingMs()<=0&&H()};return E=requestAnimationFrame(Q),()=>{x=!0,cancelAnimationFrame(E),h.forEach(e=>window.clearTimeout(e)),h.clear(),l.removeEventListener(`pointerdown`,q),window.removeEventListener(`pointermove`,J),window.removeEventListener(`pointerup`,Y),window.removeEventListener(`pointercancel`,Y),p.removeEventListener(`click`,X),m.removeEventListener(`click`,Z),s.remove()}}},D=`
.g05-root{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;padding:6px 10px 10px;
  background:radial-gradient(ellipse at 50% 10%,#f7efd8,#e6d3ad);font-family:var(--font-ui,'PingFang SC',sans-serif);
  color:#23201d;overflow:hidden}
.g05-scene{flex:1;min-height:0;width:100%;display:flex;align-items:center;justify-content:center;perspective:1100px}
.g05-card{position:relative;width:min(348px,96%);height:min(620px,100%);transform-style:preserve-3d;
  transition:transform .72s cubic-bezier(.22,1,.36,1)}
.g05-card.is-flipped{transform:rotateY(180deg)}
.g05-face{position:absolute;inset:0;backface-visibility:hidden;-webkit-backface-visibility:hidden;
  border:2px solid #2a2320;border-radius:8px;overflow:hidden;box-shadow:0 12px 28px rgba(42,35,32,.22)}
.g05-front{background:
  repeating-linear-gradient(0deg,transparent 0 26px,rgba(201,59,43,.06) 26px 27px),
  linear-gradient(180deg,#fffdf6,#f4e6c6);padding:10px 12px 10px;display:flex;flex-direction:column}
.g05-back{transform:rotateY(180deg);padding:12px;display:flex;flex-direction:column}
.g05-back.g05-gold{background:linear-gradient(160deg,#1a140c,#3a2a14 45%,#1c140c);color:#f3e0b0}
.g05-back.g05-wood{background:
  repeating-linear-gradient(90deg,#6b3e22 0 10px,#5a321b 10px 12px,#734628 12px 22px);
  color:#fff6e4}
.g05-back-body{flex:1;min-height:0;display:flex;flex-direction:column;gap:8px}
.g05-banner{flex:none;background:#c93b2b;color:#fff8ee;text-align:center;padding:7px 6px 6px;border:2px solid #7a1c14;
  font:800 15px/1.25 var(--font-serif,'Songti SC',serif);letter-spacing:.08em}
.g05-case{margin-top:6px;text-align:right;font:700 11px/1 var(--font-ui);color:#6b604b;letter-spacing:.06em}
.g05-clauses{flex:none;margin:6px 0 4px;padding:0 2px 0 18px;font:600 11.5px/1.35 var(--font-serif);color:#2c261f}
.g05-clauses li{margin:0 0 2px}
.g05-tiny{font-size:9px;color:#7a6a52;line-height:1.3;margin:2px 0 8px}
.g05-sign-label{display:flex;justify-content:space-between;align-items:center;font:800 12px/1 var(--font-serif);color:#1e3a5f}
.g05-inked{font:700 11px/1 var(--font-hand,'Kaiti SC',cursive);color:#c93b2b;opacity:0}
.g05-inked.is-on{opacity:1}
.g05-canvas-wrap{flex:1;min-height:72px;margin:4px 0 8px;border:2px dashed #1e3a5f;border-radius:6px;background:#fffef8;position:relative}
.g05-canvas{position:absolute;inset:0;width:100%;height:100%;touch-action:none;cursor:crosshair}
.g05-btns{display:grid;grid-template-columns:1.2fr .8fr;gap:8px}
.g05-btn{appearance:none;border:2px solid #2a2320;border-radius:10px;min-height:46px;padding:8px 6px;
  font:800 13px/1.2 var(--font-ui);box-shadow:0 3px 0 #2a2320}
.g05-btn:active{transform:translateY(2px);box-shadow:0 1px 0 #2a2320}
.g05-btn:disabled{opacity:.45;pointer-events:none}
.g05-btn-sign{background:linear-gradient(180deg,#f0d48a,#d7a63a);color:#3a2a10}
.g05-btn-refuse{background:linear-gradient(180deg,#efe6d2,#d3c4a4);color:#3a3228}
.g05-seal{position:absolute;right:18px;bottom:78px;width:92px;height:92px;border:4px solid #c93b2b;border-radius:50%;
  color:#c93b2b;display:grid;place-items:center;font:900 16px/1.15 var(--font-serif);text-align:center;
  transform:rotate(-16deg) scale(.2);opacity:0;pointer-events:none;mix-blend-mode:multiply}
.g05-seal.is-on{opacity:.92;transform:rotate(-16deg) scale(1);transition:transform .18s cubic-bezier(.2,1.6,.3,1),opacity .12s}
.g05-wait{margin-top:6px;text-align:center;font:800 13px/1.3 var(--font-hand);color:#c93b2b;min-height:18px}
.g05-flip{margin-top:6px;align-self:center}
.g05-gold-title{flex:none;text-align:center;font:900 20px/1.25 var(--font-serif);letter-spacing:.08em;
  background:linear-gradient(180deg,#ffe9a8,#c9a24a);-webkit-background-clip:text;background-clip:text;color:transparent}
.g05-gold-sub{flex:none;text-align:center;font:700 12px/1.3 var(--font-ui);color:#e6d3a0;margin-top:2px}
.g05-cat{flex:1;min-height:0;display:grid;place-items:center}
.g05-cat img{max-width:92%;max-height:248px;width:auto;height:auto;object-fit:contain;filter:drop-shadow(0 6px 0 rgba(0,0,0,.25))}
.g05-wood .g05-cat img{max-height:210px;max-width:88%}
.g05-perk{flex:none;border:2px solid #c9a24a;border-radius:8px;padding:8px 8px 7px;text-align:center;
  background:linear-gradient(180deg,rgba(201,162,74,.22),rgba(26,20,12,.35));
  font:800 12px/1.45 var(--font-serif);color:#f3e0b0;letter-spacing:.03em}
.g05-sign-cap{flex:none;text-align:center;font:800 11px/1 var(--font-serif);color:#e6d3a0;letter-spacing:.08em}
.g05-sign-thumb{flex:none;height:78px;border:1px solid #c9a24a;border-radius:6px;background:#fff8e8;
  display:flex;align-items:center;justify-content:center;overflow:hidden}
.g05-sign-thumb img,.g05-sign-thumb canvas{max-width:96%;max-height:70px;width:auto;height:auto;object-fit:contain;display:block}
.g05-hakimi-seal{width:68px;height:68px;border:4px solid #c93b2b;border-radius:50%;color:#c93b2b;
  display:grid;place-items:center;font:900 16px/1.1 var(--font-serif);transform:rotate(-14deg);
  background:#fff6e4;box-shadow:inset 0 0 0 2px rgba(201,59,43,.25)}
.g05-home{flex:none;text-align:center;font:800 13px/1.4 var(--font-serif);margin:2px 0 0}
.g05-wood-board{position:relative;flex:1;min-height:0;display:flex;flex-direction:column;gap:8px;
  background:rgba(255,246,228,.94);color:#3a2214;border:3px solid #3a2214;border-radius:8px;
  padding:12px 12px 14px;text-align:center;box-shadow:0 6px 0 rgba(0,0,0,.25);overflow:visible}
.g05-wood-title{flex:none;font:900 16px/1.3 var(--font-serif);padding:0 4px}
.g05-menu{flex:none;border:2px dashed #8a4a28;border-radius:6px;padding:8px 8px 7px;background:#fffaf0;
  font:800 13px/1.45 var(--font-serif);color:#5a321b}
.g05-open{position:absolute;right:12px;top:48px;border:3px solid #c93b2b;color:#c93b2b;padding:5px 9px;
  font:900 16px/1 var(--font-serif);transform:rotate(-16deg);background:#fff6e4;z-index:3;
  box-shadow:0 2px 0 rgba(201,59,43,.25)}
.g05-finish{margin-top:auto;width:100%}
.g05-btn-finish{width:100%;background:linear-gradient(180deg,#f4e2b0,#d7b15a);color:#2a1c0c}
`,O=[u,_,x,E,{id:`g05-slot`,order:5,title:`毕业证 3D 翻牌`,commandVerb:`终局签字！`,subtitle:`签署或拒签毕业同意书，见证反转`,durationSec:15,mount:function(e){let{audio:n,juice:r,container:i}=e,a=t(e.catBreed),o=Math.max(.5,e.speedMultiplier||1),s=Math.round(650/o),c=Math.round(2200/o),l=document.createElement(`div`);l.className=`g05-root`,l.dataset.testid=`g05-root`;let u=document.createElement(`style`);u.textContent=D,l.append(u),l.insertAdjacentHTML(`beforeend`,`<div class="g05-scene">
      <div class="g05-card" data-testid="g05-card">
        <div class="g05-face g05-front">
          <div class="g05-banner">戒猫瘾基地 · 戒断成功毕业同意书</div>
          <div class="g05-case">病历编号 CM-2026-1104</div>
          <ol class="g05-clauses">
            <li>本人确认已连续多日未主动吸猫，精神状态稳定。</li>
            <li>本人同意办理出院，并交还撸猫通行证。</li>
            <li>本人承诺回家后远离猫毛、猫叫与深夜相册。</li>
            <li>本人已知晓：签字即视为自愿毕业，后果自负。</li>
          </ol>
          <p class="g05-tiny">*注：签名或拒签均授权本院按需改行营业</p>
          <div class="g05-sign-label"><span>手写签名区</span><span class="g05-inked" data-testid="g05-inked">已落笔</span></div>
          <div class="g05-canvas-wrap"><canvas class="g05-canvas" data-testid="g05-sign-canvas"></canvas></div>
          <div class="g05-btns">
            <button type="button" class="g05-btn g05-btn-sign" data-testid="g05-btn-sign">落款签署：我已戒断</button>
            <button type="button" class="g05-btn g05-btn-refuse" data-testid="g05-btn-refuse">拒绝签署（退学）</button>
          </div>
          <div class="g05-wait" data-testid="g05-wait"></div>
          <button type="button" class="g05-btn g05-flip hidden" data-testid="g05-btn-flip">立刻翻面</button>
          <div class="g05-seal" data-testid="g05-seal">本院<br/>核准</div>
        </div>
        <div class="g05-face g05-back g05-gold" data-testid="g05-back">
          <div class="g05-back-body"></div>
          <button type="button" class="g05-btn g05-btn-finish g05-finish hidden" data-testid="g05-btn-finish">领取我的戒断诊断书 →</button>
        </div>
      </div>
    </div>`),i.append(l);let d=l.querySelector(`.g05-card`),f=l.querySelector(`[data-testid="g05-sign-canvas"]`),p=l.querySelector(`.g05-inked`),m=l.querySelector(`[data-testid="g05-btn-sign"]`),h=l.querySelector(`[data-testid="g05-btn-refuse"]`),g=l.querySelector(`[data-testid="g05-btn-flip"]`),_=l.querySelector(`[data-testid="g05-btn-finish"]`),v=l.querySelector(`.g05-wait`),y=l.querySelector(`.g05-seal`),b=l.querySelector(`.g05-back`),x=l.querySelector(`.g05-back-body`),S=new Set,C=(e,t)=>{let n=window.setTimeout(()=>{S.delete(n),e()},t);S.add(n)},w=!1,T=!1,E=null,O=!1,k=!1,A=!1,j=0,M=0,N=0,P=!1,F=!1,I=()=>{e.setLevelState?.({hasSignedCanvas:w,choice:E,flipped:O})},L=()=>{let e=f.getBoundingClientRect(),t=Math.min(2,window.devicePixelRatio||1),n=Math.max(1,Math.round(e.width*t)),r=Math.max(1,Math.round(e.height*t));if(f.width!==n||f.height!==r){let i=f.toDataURL();f.width=n,f.height=r;let a=f.getContext(`2d`);if(a&&(a.setTransform(t,0,0,t,0,0),w)){let t=new Image;t.onload=()=>a.drawImage(t,0,0,e.width,e.height),t.src=i}}},R=e=>{let t=f.getBoundingClientRect();return{x:e.clientX-t.left,y:e.clientY-t.top}},z=()=>{w||(w=!0,p.classList.add(`is-on`),I())},B=()=>{L();let e=f.getContext(`2d`);if(!e)return;let t=f.getBoundingClientRect();e.save(),e.fillStyle=`#1e3a5f`,e.font=`700 ${Math.max(28,t.height*.42)}px "Kaiti SC","STKaiti","KaiTi",cursive`,e.textAlign=`center`,e.textBaseline=`middle`,e.fillText(`哈基米`,t.width/2,t.height/2+2),e.restore(),z()},V=e=>{if(E||k)return;L(),A=!0,f.setPointerCapture?.(e.pointerId);let t=R(e);j=t.x,M=t.y;let n=f.getContext(`2d`);n&&(n.strokeStyle=`#1e3a5f`,n.lineWidth=2.6,n.lineCap=`round`,n.lineJoin=`round`,n.beginPath(),n.moveTo(t.x,t.y),n.lineTo(t.x+.1,t.y+.1),n.stroke(),T=!0,z())},H=e=>{if(!A||E)return;let t=R(e),n=f.getContext(`2d`);n&&(n.strokeStyle=`#1e3a5f`,n.lineWidth=2.6,n.lineCap=`round`,n.beginPath(),n.moveTo(j,M),n.lineTo(t.x,t.y),n.stroke(),j=t.x,M=t.y,T=!0,z())},U=()=>{A=!1},W=()=>{let e=f.width,t=f.height,n=f.getContext(`2d`);if(!n||e<2||t<2)return f.toDataURL(`image/png`);let r=n.getImageData(0,0,e,t).data,i=e,a=t,o=0,s=0;for(let n=0;n<t;n+=1)for(let t=0;t<e;t+=1)r[(n*e+t)*4+3]>8&&(t<i&&(i=t),n<a&&(a=n),t>o&&(o=t),n>s&&(s=n));if(o<i)return f.toDataURL(`image/png`);i=Math.max(0,i-10),a=Math.max(0,a-10),o=Math.min(e-1,o+10),s=Math.min(t-1,s+10);let c=o-i+1,l=s-a+1,u=document.createElement(`canvas`);u.width=c,u.height=l;let d=u.getContext(`2d`);return d?(d.drawImage(f,i,a,c,l,0,0,c,l),u.toDataURL(`image/png`)):f.toDataURL(`image/png`)},G=()=>{let e=W();if(E===`sign`){b.classList.add(`g05-gold`),b.classList.remove(`g05-wood`);let t=T?`<img alt="签名" src="${e}" />`:`<div class="g05-hakimi-seal">哈基米</div>`;x.innerHTML=`
        <div class="g05-gold-title">喵星猫咖 · 终身黑卡会员证</div>
        <div class="g05-gold-sub">持卡人专属席位 · 永不打烊</div>
        <div class="g05-cat"><img src="${a.image}" alt="${a.name}" /></div>
        <div class="g05-perk">NO. CM-1104 · 终身免费撸猫 · 无限贴贴特权</div>
        <div class="g05-sign-cap">持卡人签名</div>
        <div class="g05-sign-thumb">${t}</div>
        <div class="g05-home">生命不息，吸猫不止 · 欢迎回家免费撸猫！</div>`}else b.classList.add(`g05-wood`),b.classList.remove(`g05-gold`),x.innerHTML=`
        <div class="g05-wood-board">
          <div class="g05-wood-title">戒猫所 → 24H 营业猫咖（已翻牌）</div>
          <div class="g05-open">营业中</div>
          <div class="g05-cat"><img src="${a.image}" alt="${a.name}" /></div>
          <div class="g05-menu">今日特供：免费吸猫 · 肉垫任捏 · 全年无休</div>
          <div class="g05-home">拒签有效！本院顺应民意已当场转型猫咖，请直接入座！</div>
        </div>`},K=()=>{k||P||(P=!0,k=!0,e.addBreakCount(1),E===`sign`?e.finish({resisted:!1,touches:1,stampText:`黑卡已生效`,punchline:`你以为签的是毕业证，其实是猫咖终身契约。`,detailTag:`喜提猫咖终身黑卡`}):e.finish({resisted:!1,touches:1,stampText:`基地已改猫咖`,punchline:`拒签成功！为了留住你，基地连夜改行开猫咖了。`,detailTag:`把戒猫所逼成猫咖`}))},q=()=>{if(O||k||!E)return;O=!0,G(),d.classList.add(`is-flipped`),g.classList.add(`hidden`),n.paperFlip(),n.winChime();let e=d.getBoundingClientRect();r.emitAtClient(e.left+e.width/2,e.top+e.height/2,`confetti`,22),r.emitAtClient(e.left+e.width/2,e.top+e.height/2,`heart`,14),C(()=>{_.classList.remove(`hidden`)},Math.round(360/o)),C(()=>K(),c),I()},J=t=>{E||k||(w||B(),E=t,m.disabled=!0,h.disabled=!0,f.style.pointerEvents=`none`,y.textContent=t===`sign`?`已签署`:`拒签`,y.classList.add(`is-on`),n.stamp(),r.addTrauma(.5),r.emitAtEl(y,`stampDust`,12),v.textContent=`等等…纸背面好像有字！`,g.classList.remove(`hidden`),e.setHint(`等等…纸背面好像有字！`),I(),C(()=>{O||q()},s))},Y=()=>J(`sign`),X=()=>J(`refuse`),Z=()=>q(),Q=()=>K();f.addEventListener(`pointerdown`,V),f.addEventListener(`pointermove`,H),f.addEventListener(`pointerup`,U),f.addEventListener(`pointercancel`,U),m.addEventListener(`click`,Y),h.addEventListener(`click`,X),g.addEventListener(`click`,Z),_.addEventListener(`click`,Q),requestAnimationFrame(()=>L()),e.setHint(`签署或拒签，都可以`),I();let $=()=>{N=requestAnimationFrame($),k||e.getRemainingMs()<=0&&!F&&(F=!0,E||J(`refuse`),C(()=>K(),2300))};return N=requestAnimationFrame($),()=>{k=!0,cancelAnimationFrame(N),S.forEach(e=>window.clearTimeout(e)),S.clear(),f.removeEventListener(`pointerdown`,V),f.removeEventListener(`pointermove`,H),f.removeEventListener(`pointerup`,U),f.removeEventListener(`pointercancel`,U),m.removeEventListener(`click`,Y),h.removeEventListener(`click`,X),g.removeEventListener(`click`,Z),_.removeEventListener(`click`,Q),l.remove()}}}];export{O as GAMES};