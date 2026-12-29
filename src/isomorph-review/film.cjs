// node film.cjs wide|tall out.mp4 [stillTimes]
const {chromium}=require('/home/claude/.npm-global/lib/node_modules/playwright');const {spawn}=require('child_process');const fs=require('fs');
const [,,fmt,out,stills]=process.argv,tall=fmt=='tall',W=tall?864:1600,H=tall?1080:900,FPS=30,END=30;
const sel=(s,p=40)=>({s,p});
const WIN={x:0,y:0,w:1360,h:850};
const ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
(async()=>{
 const b=await chromium.launch({args:['--force-color-profile=srgb']});const c=await b.newContext({viewport:{width:W,height:H},permissions:['clipboard-read','clipboard-write']});const p=await c.newPage();
 p.on('pageerror',e=>console.log('PE',e.message));
 await p.goto('http://localhost:8123/film.html');await p.waitForTimeout(900);
 await p.addStyleTag({content:`:root{--cb:${tall?60:44}px;--cs:${tall?37:31}px}`});
 const area={x:tall?36:50,y:tall?50:34,w:W-(tall?72:100),h:H-(tall?210:150)};
 const fit=(r,pad,max=2.1)=>{const w=r.w+pad*2,h=r.h+pad*2,z=Math.min(area.w/w,area.h/h,max);return{z,tx:area.x+area.w/2-(r.x+r.w/2)*z,ty:area.y+area.h/2-(r.y+r.h/2)*z}};
 const union=a=>{const x=Math.min(...a.map(r=>r.x)),y=Math.min(...a.map(r=>r.y));return{x,y,w:Math.max(...a.map(r=>r.x+r.w))-x,h:Math.max(...a.map(r=>r.y+r.h))-y}};
 const rect=s=>p.evaluate(s=>rect(s),s);
 const target=async(t,pad)=>{if(t==WIN)return fit(WIN,tall?0:14);const l=[].concat(t);return fit(union(await Promise.all(l.map(rect))),pad)};
 let cam=fit(WIN,tall?0:14),camT=null,cur={x:900,y:620},curT=null,rip=9,cap={s:'',a:0},capT=null,T=0;
 const E=[];const at=(t,fn)=>E.push({t,fn});
 const go=(t,tg,d=1.3,pad=40)=>at(t,async()=>{camT={a:{...cam},b:await target(tg,pad),t0:t,d}});
 const mv=(t,s,d=.9,fx=.5,fy=.5)=>at(t,async()=>{const r=await rect(s);curT={a:{...cur},b:{x:r.x+r.w*fx,y:r.y+r.h*fy},t0:t,d}});
 const scr=()=>({x:cur.x*cam.z+cam.tx,y:cur.y*cam.z+cam.ty});
 const click=t=>at(t,async()=>{const s=scr();rip=0;await p.mouse.move(s.x,s.y);await p.mouse.down();await p.mouse.up();await p.waitForTimeout(60)});
 const say=(t,s,e)=>{at(t,()=>{cap.s=s;capT={t0:t,e}})};
 // ── storyboard ──
 say(.3,'3 apps want to reach something new',3.5);
 go(1.1,'[data-film=queue] ul',1.5,tall?20:70); mv(1.3,'[data-req=quote]',.9,.62,.5); mv(2.4,'[data-req=freight]',.9,.62,.55); click(3.6);
 go(3.8,tall?'[data-film=headline] h2':'[data-film=headline]',1.4,tall?30:60); mv(4.0,'[data-film=headline]',1.2,.8,.95); say(4.3,'It opens with what would change',7.0);
 go(6.6,tall?['[data-film=changes]']:['[data-film=changes]','[data-film=hint]'],1.3,tall?14:50); mv(6.9,'[data-film=same]',1,.45,.6); say(7.5,'What stays the same is one quiet line',9.7);
 say(10.0,'It points out what the app doesn’t need',12.0); go(9.8,'[data-film=hint]',1.2,tall?14:90); mv(10.1,'[data-act=hint]',1.3); click(12.0);
 go(12.2,'[data-film=limits]',1.2,tall?16:16); say(12.7,'So you approve with limits',14.7); mv(12.9,'[data-pick=end]',1.2,.6,.5); click(14.4);
 mv(14.7,'[data-opt="30"]',.7,.4,.5); click(15.7);
 go(16.0,['[data-pick=end]','[data-film=summary]','[data-act=save-limits]'],1.2,tall?26:60); say(16.3,'And read them back in one sentence',18.6); mv(17.2,'[data-act=save-limits]',1,.5,.5); click(18.7);
 go(18.9,tall?['[data-film=settled]','[data-film=headline]']:WIN,1.3,16); go(20.5,['[data-film=headline]','[data-film=settled]'],1.1,tall?16:60); say(20.3,'Approved, minus the bank details',22.2);
 mv(20.6,'[data-nav=builder]',1.7,.5,.5); go(21.7,tall?'nav':WIN,1.1,tall?60:0); click(22.8);
 go(23.0,'[data-film=builder] article',1.3,tall?14:70); mv(23.4,'[data-film=builder] article button',1.3); say(23.4,'The builder gets the fix, ready to paste',25.7); click(25.1);
 mv(25.6,'[data-nav=shipped]',1.1,.5,.5); go(25.6,tall?'nav':WIN,1.1,tall?60:0); click(26.9);
 go(27.0,WIN,1.3); mv(27.3,'[data-film=shipped] table',1.4,.6,.7); say(27.3,'Everything else ships without asking',29.6);
 E.sort((a,b)=>a.t-b.t);
 const want=stills?stills.split(',').map(Number):null;let ff;
 if(!want){ff=spawn('ffmpeg',['-y','-loglevel','error','-f','image2pipe','-c:v','mjpeg','-framerate',''+FPS,'-i','-','-c:v','libx264','-crf','20','-preset','slow','-pix_fmt','yuv420p','-color_range','tv','-vf','scale=out_color_matrix=bt709:out_range=tv','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-movflags','+faststart',out.replace('.mp4','.tmp.mp4')],{stdio:['pipe','inherit','inherit']})}
 for(let i=0;i<END*FPS;i++){T=i/FPS;
  while(E.length&&E[0].t<=T+1e-6)await E.shift().fn();
  if(camT){const k=Math.min(1,(T-camT.t0)/camT.d),e=ease(k),m=(a,b)=>a+(b-a)*e;const z=Math.exp(m(Math.log(camT.a.z),Math.log(camT.b.z)));
    const ctr=(q)=>({x:(W/2-q.tx)/q.z,y:(H/2-q.ty)/q.z}),A=ctr(camT.a),B=ctr(camT.b);cam={z,tx:W/2-m(A.x,B.x)*z,ty:H/2-m(A.y,B.y)*z};if(k==1)camT=null}
  if(curT){const k=Math.min(1,(T-curT.t0)/curT.d),e=ease(k),dx=curT.b.x-curT.a.x,dy=curT.b.y-curT.a.y,bow=Math.sin(Math.PI*e)*.06;cur={x:curT.a.x+dx*e-dy*bow,y:curT.a.y+dy*e+dx*bow};if(k==1)curT=null}
  if(rip<1)rip+=1/(FPS*.5);
  if(capT){cap.a=Math.max(0,Math.min(1,(T-capT.t0)/.3,(capT.e-T)/.25))}
  const s=scr();await p.mouse.move(s.x,s.y);
  const fade=0;
  await p.evaluate(([o,d])=>frameSet(o,d),[{...cam,mx:s.x,my:s.y,cs:tall?1.35:1.15,rip:rip<1?rip:0,cap:cap.s,ca:cap.a,fade:Math.min(1,fade)},1000/FPS]);
  if(want){if(want.some(w=>Math.abs(w-T)<.5/FPS))await p.screenshot({path:`/tmp/f_${fmt}_${T.toFixed(1)}.png`})}
  else{const j=await p.screenshot({type:'jpeg',quality:92});if(!ff.stdin.write(j))await new Promise(r=>ff.stdin.once('drain',r))}
 }
 if(ff){ff.stdin.end();const code=await new Promise(r=>ff.on('close',r));if(code)throw Error('ffmpeg '+code);fs.renameSync(out.replace('.mp4','.tmp.mp4'),out)}
 await b.close()})().catch(e=>{console.error(e);process.exit(1)})
