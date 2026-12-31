import {build} from 'esbuild'
import {chromium} from 'playwright-core'
import {executable} from './browser.mjs'
import {cfg,total,seconds,stageTime,parseFrames,at,accents} from './clock.mjs'
import {fileURLToPath,pathToFileURL} from 'node:url'
import {mkdir,readFile,writeFile,rename,readdir} from 'node:fs/promises'
import {existsSync} from 'node:fs'
import {createHash} from 'node:crypto'
import path from 'node:path'
process.chdir(path.dirname(fileURLToPath(import.meta.url)))
const [tag='proof',request='marks',width='768',quality='4',format='jpg']=process.argv.slice(2)
const w=Number(width),q=Number(quality),frames=parseFrames(request)
if(!/^[A-Za-z0-9_-]+$/.test(tag)||!Number.isInteger(w)||w<320||w%16||!['jpg','png'].includes(format)||!Number.isInteger(q)||q<1||q>48)throw Error('node render.mjs TAG all|marks|last|0,55-80 WIDTH SAMPLES jpg|png')
const dir=(format==='png'?'exports/':'checks/')+tag
const hash=createHash('sha256')
const files=['package-lock.json','project.json','clock.mjs','render.mjs','browser.mjs','boot.js']
async function collect(dir){
 const rows=(await readdir(dir,{withFileTypes:true})).sort((a,b)=>a.name<b.name?-1:1)
 for(const entry of rows){
  if(entry.name.startsWith('.'))continue
  const name=dir+'/'+entry.name
  if(entry.isDirectory())await collect(name)
  else if(entry.isFile())files.push(name)
  else throw Error('请使用本工程内的普通文件 '+name)
 }
}
for(const f of ['src','overture','media'])if(existsSync(f))await collect(f)
if(cfg.relief&&!files.includes('media/relief.jpg'))throw Error('缺少本单浮雕贴图 media/relief.jpg。')
for(const f of files){hash.update(f);hash.update(await readFile(f))}
const recipe=JSON.stringify({w,h:w*9/16,fps:cfg.fps,total,seconds,format,q,beats:accents.map(at),sha256:hash.digest('hex')},null,2)+'\n'
await mkdir(dir,{recursive:true})
const manifest=dir+'/recipe.json'
if(existsSync(manifest)){
 if((await readFile(manifest,'utf8'))!==recipe)throw Error('素材、参数或代码已变化，请另用新标签。')
}else{
 if((await readdir(dir)).length)throw Error('同名旧目录缺渲染记录，请换一个新标签。')
 await writeFile(manifest,recipe,{flag:'wx'})
}
const image=n=>path.join(dir,String(n).padStart(5,'0')+'.'+format)
const need=[]
for(const n of frames){
 if(!existsSync(image(n))){need.push(n);continue}
 const b=await readFile(image(n))
 const ok=format==='png'?b.length>24&&b.toString('ascii',1,4)==='PNG'&&b.readUInt32BE(16)===w&&b.readUInt32BE(20)===w*9/16&&b.toString('ascii',b.length-8,b.length-4)==='IEND':b[0]===255&&b[1]===216&&b.at(-2)===255&&b.at(-1)===217
 if(!ok)throw Error('已有缓存帧损坏 '+image(n))
}
console.log('Output',dir,'scheduled',need.length,'of',total,'beats',accents.map(at))
if(!need.length)process.exit(0)
const outDir='build/'+tag
await mkdir(outDir,{recursive:true})
await build({entryPoints:['boot.js'],outfile:outDir+'/movie.js',bundle:true,format:'iife',globalName:'city'})
await writeFile(outDir+'/preview.html','<!doctype html><html lang="zh-CN"><meta charset="utf-8"><base href="../../build/"><canvas></canvas><script src="'+tag+'/movie.js"></script>')
const browser=await chromium.launch({executablePath:executable(),headless:true,args:['--allow-file-access-from-files','--enable-gpu','--ignore-gpu-blocklist','--enable-webgl','--use-gl=angle','--use-angle='+(process.platform==='darwin'?'metal':'default'),'--enable-unsafe-swiftshader']})
try{
 const started=Date.now()
 let count=0
 // Each part has a separate GPU lifetime. Keep the camera handoff continuous.
 for(const part of [0,1]){
   const batch=need.map(n=>({n,format,seconds:n/cfg.fps,source:stageTime(n/cfg.fps)-part*10})).filter(d=>part?d.source>=0:d.source<10)
   if(!batch.length)continue
   const page=await browser.newPage({viewport:{width:w,height:w*9/16}})
   let error=''
   page.on('pageerror',e=>{error=String(e)})
   page.on('console',m=>{if(m.type()==='error')error=m.text(); if(m.type()==='log'||m.type()==='error')console.log(m.text().slice(0,2000))})
   await page.route(/^https?:\/\//,r=>r.abort())
   await page.goto(pathToFileURL(path.resolve(outDir,'preview.html')).href)
   await page.evaluate(async opts=>{window.draw=await city.open(opts)}, {w,q,first:batch[0].source,last:batch.at(-1).source,part})
   for(const f of batch){
     const data=await page.evaluate(item=>window.draw(item),f)
     if(error||!data)throw Error(error||'Blank render')
     const dest=image(f.n)
     await writeFile(dest+'.part',Buffer.from(data,'base64'))
     await rename(dest+'.part',dest)
     ++count
     if(count%30===0||count===1||count===need.length)console.log(f.n,count,need.length,((Date.now()-started)/1000).toFixed(1)+'s')
   }
   await page.close()
 }
 if(count!==need.length)throw Error('Missing frames at scene boundary')
}finally{await browser.close()}
