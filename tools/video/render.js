const { chromium } = require('playwright');
const { spawn } = require('child_process');
const [,, a, b, out] = process.argv; const A=+a, B=+b;
(async()=>{
 const br=await chromium.launch({executablePath:'/usr/bin/google-chrome'});
 const p=await br.newPage({viewport:{width:1920,height:1080}});
 await p.goto('http://localhost:8766/comp.html');await p.evaluate(()=>window.READY);
 const cdp=await p.context().newCDPSession(p);
 const ff=spawn('ffmpeg',['-y','-loglevel','error','-f','image2pipe','-framerate','30','-c:v','mjpeg','-i','-','-c:v','libx264','-preset','medium','-crf','15','-pix_fmt','yuv420p','-r','30',out],{stdio:['pipe','inherit','inherit']});
 for(let f=A;f<B;f++){
   await p.evaluate(t=>window.renderAt(t),f/30);
   const {data}=await cdp.send('Page.captureScreenshot',{format:'jpeg',quality:95});
   if(!ff.stdin.write(Buffer.from(data,'base64'))) await new Promise(r=>ff.stdin.once('drain',r));
   if(f%300===0) console.log(out,f);
 }
 ff.stdin.end(); await new Promise(r=>ff.on('close',r)); await br.close();
})();
