import {readFileSync} from 'node:fs'
export const cfg=JSON.parse(readFileSync(new URL('./project.json',import.meta.url),'utf8'))
const assert=(ok,msg)=>{if(!ok)throw new Error(msg)}
const {fps,city,year,title,cards,relief}=cfg
export const accents=[3.30,3.80,4.30,4.80]
// The brightest first frame is anchored to the nearest output sample, even for off-grid transients.
const timing=cfg.timing.map(([t,s])=>[t,accents.includes(t)?Math.round(s*fps)/fps:s])
assert(Array.isArray(timing)&&timing.length>=2 && timing.every((k,i)=>Array.isArray(k)&&k.length===2&&k.every((v,j)=>Number.isFinite(v)&&(i?v>timing[i-1][j]:v===0)))&&timing.at(-1)[0]===40,'timing 须从 [0,0] 开始，每列严格递增，第一列末值为 40。')
assert(Number.isInteger(fps)&&fps>0,'fps 须为正整数。')
assert([city,year,title].every(s=>typeof s==='string'&&!/[\r\n]/.test(s)) && Array.isArray(cards),'城市、年份和题字为单行文字，cards 为列表。')
assert(typeof relief==='boolean','relief 须为布尔值。')
assert(!year||/^\d{4}$/.test(year),'如需别的首行格式，请同时调整 src/wish.js。')
assert(!title||title.trim(),'题字不得只含空格。')
export const seconds=timing.at(-1)[1]
export const total=Math.round(fps*seconds)
assert(total>0&&Math.abs(fps*seconds-total)<.00001,'片长和帧率须对应完整帧数。')
for(const [i,c] of cards.entries()){
 assert(c && typeof c.place==='string'&&c.place.trim()&&Number.isFinite(c.start)&&Number.isFinite(c.end)&&c.start>=0&&c.end<=seconds&&c.start<c.end&&(!i||cards[i-1].end<=c.start),'请按时间升序排不重叠的地名卡，采用输出秒数。')
}
function map(t,j){
 const i=timing.findIndex((r,n)=>n>0&&r[j]>=t)
 if(i<1)return timing.at(-1)[1-j]
 const a=timing[i-1],b=timing[i]
 return a[1-j]+(b[1-j]-a[1-j])*(t-a[j])/(b[j]-a[j])
}
export const stageTime=t=>map(t,1)
export const outputTime=t=>map(t,0)
export const at=t=>Math.max(0,Math.min(total-1,Math.round(outputTime(t)*fps)))
export const marks=[...new Set([0,.37,1.23,1.47,1.88,2.51,3,3.16,...accents.flatMap(t=>[t-.067,t,t+.1,t+.292]),5.41,6.76,7.35,7.68,8.63,9.963,10,10.795,11.86,13.41,15.39,18.39,19.36,20.92,23.39,25.81,27.16,29.45,31.38,33.26,34.39,36.43,37.43,37.74,38.33,40].map(at))].sort((a,b)=>a-b)
export function parseFrames(spec){
 if(spec==='all')return Array.from({length:total},(_,i)=>i)
 if(spec==='marks')return marks
 if(spec==='last')return [total-1]
 const frames=spec.split(',').flatMap(x=>{
    assert(/^\d+(-\d+)?$/.test(x),'可用 all、last、marks 或 0,82-164。')
    const [a,b=a]=x.split('-').map(Number)
    assert(a<=b&&b<total,'帧号超出有效范围 0 到 '+(total-1))
    return Array.from({length:b-a+1},(_,i)=>a+i)
 })
 return [...new Set(frames)].sort((a,b)=>a-b)
}
