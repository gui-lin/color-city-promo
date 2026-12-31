import {make as start} from './overture/scene.js'
import {make as main} from './src/film.js'
import {caption} from './src/captions.js'
export async function open({w,q,first,last,part}){
 const canvas=document.querySelector('canvas')
 const scene=await (part===0?start:main)(canvas,w,w*9/16,'city',q,[first-.065,last+.065])
 const ctx=canvas.getContext('2d',{alpha:false})
 return ({source,seconds,format})=>{
    scene.frame(30*source)
    caption(ctx,seconds)
    return canvas.toDataURL(format==='png'?'image/png':'image/jpeg',.97).split(',')[1]
 }
}
