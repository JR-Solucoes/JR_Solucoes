// node gerar-video.js  (precisa do Playwright e do ffmpeg)
const {chromium}=require('playwright'),path=require('path'),fs=require('fs'),os=require('os'),{execFileSync}=require('child_process');
const FPS=30,N=4;
(async()=>{const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'video-')),b=await chromium.launch(),total=20*FPS;
await Promise.all([...Array(N).keys()].map(async w=>{const p=await b.newPage({viewport:{width:1080,height:1920}});
 await p.goto('file://'+path.join(__dirname,'video.html'));await p.evaluate(()=>Promise.all([document.fonts.ready,...[...document.images].map(i=>i.decode())]));
 for(let i=w;i<total;i+=N){await p.evaluate(t=>seek(t),i/FPS);await p.screenshot({path:path.join(tmp,String(i).padStart(4,'0')+'.jpg'),type:'jpeg',quality:95})}}));
await b.close();
execFileSync('ffmpeg',['-v','error','-y','-framerate',FPS,'-i',path.join(tmp,'%04d.jpg'),'-vf','scale=out_color_matrix=bt709:out_range=tv,format=yuv420p','-c:v','libx264','-crf','17','-preset','medium','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-movflags','+faststart',path.join(__dirname,'../video-divulgacao.mp4')]);
fs.rmSync(tmp,{recursive:true})})()
