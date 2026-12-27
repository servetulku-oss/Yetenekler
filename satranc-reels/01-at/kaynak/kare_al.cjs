const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');
const [,,page,list,out]=process.argv;const mt={'.html':'text/html','.js':'text/javascript','.woff2':'font/woff2','.jpg':'image/jpeg'};
const srv=http.createServer((q,r)=>{const f=path.join(__dirname,decodeURIComponent(q.url.split('?')[0]));fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':mt[path.extname(f)]||'application/octet-stream'});r.end(d)})}).listen(0,async()=>{
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
for(const n of list.split(',')){const p=await b.newPage({viewport:{width:1080,height:1920}});p.on('console',m=>['error'].includes(m.type())&&console.log(n,m.text()));p.on('pageerror',e=>console.log(n,'ERR',e.message));
await p.goto(`http://localhost:${srv.address().port}/${page}?n=${n}`);await p.waitForFunction('window.__ok',null,{timeout:240000});await p.screenshot({path:`${out}${n}.png`,timeout:240000});await p.close();console.log('ok',n)}
await b.close();srv.close()});
