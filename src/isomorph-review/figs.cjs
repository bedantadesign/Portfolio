const {chromium}=require('/home/claude/.npm-global/lib/node_modules/playwright');const {execSync}=require('child_process');
const A='/home/claude/portfolio/assets/isomorph/',U='file:///home/claude/proto/dist/index.html';
(async()=>{const b=await chromium.launch();
const run=async(m)=>{const c=await b.newContext({viewport:m?{width:390,height:720}:{width:1180,height:740},deviceScaleFactor:m?2:1.69});const p=await c.newPage();const x=m?'-m':'';
 const s=async n=>{await p.waitForTimeout(500);await p.screenshot({path:`/tmp/${n}${x}.png`});execSync(`cwebp -quiet -q 82 /tmp/${n}${x}.png -o ${A}${n}${x}.webp || ffmpeg -y -loglevel error -i /tmp/${n}${x}.png -quality 82 ${A}${n}${x}.webp`)};
 const nav=async v=>{await p.click(`[data-nav=${v}]`)};const open=async i=>{if(m)await nav('review');await p.click(`[data-req=${i}]`)};
 await p.goto(U);await p.addStyleTag({content:'[data-sonner-toaster]{display:none!important}'});
 await open('freight');await p.mouse.move(5,5);await s('change');
 await p.click('[data-act=hint]');await p.click('[data-pick=end]');await p.click('[data-opt="30"]');await p.waitForTimeout(300);await p.evaluate(()=>document.activeElement.blur());if(m)await p.evaluate(()=>{const d=document.querySelector('[data-film=limits]');d.scrollTop=9999});await s('limits');
 await p.click('[data-act=save-limits]');await nav('review');await open('shift');await p.mouse.move(5,5);await s('first');
 await p.click('[data-act=back]');await p.click('[data-act=save-back]');await nav('builder');await p.mouse.move(5,5);await s('builder');
 await nav('shipped');await p.mouse.move(5,5);await s('shipped');await c.close()};
await run(false);await run(true);await b.close()})()
