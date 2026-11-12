// Shared static thumbnail renderer. No episode animation or video build is executed.
const fs=require('fs'),path=require('path'),http=require('http');
const work=path.resolve(process.argv[2]),root=path.resolve(__dirname,'..');
const cfg=JSON.parse(fs.readFileSync(path.join(root,'config/ambiente.local.json'),'utf8').replace(/^\uFEFF/,''));
const M=JSON.parse(fs.readFileSync(path.join(work,'episode.json'),'utf8')),ep=M.source_episode;
const {chromium}=require(path.join(cfg.lemo_root,'node_modules/playwright-core'));
const mime={'.js':'text/javascript','.json':'application/json','.geojson':'application/json','.html':'text/html','.ttf':'font/ttf','.png':'image/png'};
const server=http.createServer((req,res)=>{
 try{
  const u=decodeURIComponent(new URL(req.url,'http://localhost').pathname);
  if(u==='/art.js'){res.setHeader('Content-Type','text/javascript');return res.end(require(path.join(work,'tools/art-adapter.cjs'))(ep));}
  const base=u.startsWith('/library/')?cfg.lemo_root:u.startsWith('/episode/')?ep:work;
  const file=u==='/logo'?path.join(cfg.lemo_root,'assets/branding/logo-ese.png'):path.resolve(base,u.replace(/^\/(episode|work|library)\//,''));
  if(u!='/logo'&&!file.startsWith(base+path.sep))throw Error('outside root');
  res.setHeader('Content-Type',mime[path.extname(file)]||'application/octet-stream');res.end(fs.readFileSync(file));
 }catch(e){res.statusCode=404;res.end(e.message);}
});
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));let browser;
 try{
  browser=await chromium.launch({headless:true,...(M.thumbnail_gpu?{args:['--use-gl=angle','--use-angle=d3d11','--enable-webgl','--ignore-gpu-blocklist']}: {})});
  const page=await browser.newPage({viewport:{width:M.params.width,height:M.params.height},deviceScaleFactor:1});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto(`http://127.0.0.1:${server.address().port}/work/thumbnail.html`);
  await page.waitForFunction(()=>window.READY,{},{timeout:30000});if(errors.length)throw Error(errors.join('\n'));
  await page.screenshot({path:path.join(work,'thumbnail.jpg'),type:'jpeg',quality:96});
  fs.writeFileSync(path.join(work,'validation/thumbnail/layout.json'),JSON.stringify(await page.evaluate(()=>window.THUMBNAIL),null,2));
  fs.writeFileSync(path.join(work,'validation/thumbnail/browser.json'),JSON.stringify({executable:chromium.executablePath(),version:browser.version(),errors},null,2));
 }finally{if(browser)await browser.close();await new Promise(r=>server.close(r));}
})().catch(e=>{console.error(e);process.exitCode=1;});
