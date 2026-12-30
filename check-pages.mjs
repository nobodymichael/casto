import {chromium} from 'playwright';
import {resolve} from 'node:path';
const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader']});
try {
 const p=await browser.newPage({viewport:{width:667,height:375}});
 p.on('pageerror',console.error);
 const url=process.argv[2]||'http://localhost/casto/';
 if(!process.argv[2])await p.route('**/*',r=>{
 const file=new URL(r.request().url()).pathname.slice('/casto/'.length)||'index.html';
 return ['index.html','game.webmanifest','icon.png','small.png','sw.js'].includes(file)?r.fulfill({path:resolve(file)}):r.abort();
 });
 await p.goto(url);
 await p.getByText('Sandbox').click();
 await p.locator('.metrics').waitFor();
 console.log(await p.locator('.metrics').innerText());
} finally {await browser.close()}
