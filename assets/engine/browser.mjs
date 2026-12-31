import {existsSync,readdirSync} from 'node:fs'
import path from 'node:path'
import {chromium} from 'playwright-core'

// Use the same isolated Chromium for preview and final renders.
export function executable(){
 const specified=process.env.CHROMIUM
 if(specified){
   if(!existsSync(specified))throw Error('CHROMIUM 路径不存在，请在本机指向浏览器可执行文件。')
   return specified
 }
 const chrome=chromium.executablePath()
 let root=path.dirname(chrome)
 while(root!==path.dirname(root)&&!/^chromium-\d+$/.test(path.basename(root)))root=path.dirname(root)
 if(/^chromium-\d+$/.test(path.basename(root))){
   const base=path.join(path.dirname(root),path.basename(root).replace('chromium-','chromium_headless_shell-'))
   if(existsSync(base)){
     for(const child of readdirSync(base,{withFileTypes:true})){
        if(!child.isDirectory())continue
        for(let f of ['chrome-headless-shell','headless_shell','chrome-headless-shell.exe','headless_shell.exe']){
           const name=path.join(base,child.name,f)
           if(existsSync(name))return name
        }
     }
   }
 }
 if(existsSync(chrome))return chrome
 throw Error('请在解压的工程目录执行 npx playwright-core install chromium 或设置 CHROMIUM。')
}
