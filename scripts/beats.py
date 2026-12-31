#!/usr/bin/env python3
"""Locate local audio transients. Optionally compare a finished CFR film to its own projected impact regions."""
import argparse, json, math, subprocess as sp
from fractions import Fraction
from pathlib import Path
try:
    import numpy as np
except ImportError:
    raise SystemExit('测拍需要 NumPy，请在独立虚拟环境里安装。')

def require(ok,message):
    if not ok:
        raise SystemExit(message)

def probe(path,track):
    cmd=['ffprobe','-v','error','-select_streams',track+':0','-show_entries',
         'stream=start_time,r_frame_rate,avg_frame_rate,nb_frames:format=start_time','-of','json',str(path)]
    info=json.loads(sp.check_output(cmd))
    require(info.get('streams'), '找不到所需音轨或画面。')
    stream=info['streams'][0]
    t0=float(stream.get('start_time',0))-float(info['format'].get('start_time',0))
    return stream,t0

def read_audio(path,lo,hi,lead):
    _,start=probe(path,'a')
    rate=44100
    base=start+lead
    lo=max(base,lo-.125)
    require(hi>lo,'分析窗早于音轨起点。')
    cmd=['ffmpeg','-nostdin','-v','error','-xerror','-i',str(path),'-map','0:a:0','-vn',
         '-af',f'aresample={rate},asetpts=N/SR/TB,atrim=start={lo-base:.9f}:duration={hi-lo+.125:.9f}',
         '-ac','1','-ar',str(rate),'-f','f32le','-']
    pcm=np.frombuffer(sp.check_output(cmd),np.float32)
    require(len(pcm)>2048, '窗口内的音频太短。')
    n,hop=2048,64
    wins=np.lib.stride_tricks.sliding_window_view(np.pad(pcm,(n//2,n//2)),n)[::hop]
    hann=np.hanning(n+1)[:-1]
    # Small blocks cap memory even for a slow entrance.
    scores=[]
    for begin in range(0,len(wins)-3,256):
        y=np.log1p(np.abs(np.fft.rfft(wins[begin:begin+259]*hann,axis=1))*(600/hann.sum()))
        scores.append(np.maximum(y[3:]-y[:-3],0).mean(axis=1))
    flux=np.concatenate(scores)
    peak=np.flatnonzero((flux[1:-1]>flux[:-2]) & (flux[1:-1]>=flux[2:]))+1
    return lo+(peak+2)*hop/rate,flux[peak]

def local_colour(path,fps,hit):
    n=hit['frame']
    x,y=hit['uv']
    w,h=480,270
    require(n>=2, '缺少拍前两帧。')
    cmd=['ffmpeg','-nostdin','-v','error','-xerror','-ss',f'{(n-2)/fps:.9f}','-i',str(path),
         '-map','0:v:0','-an','-frames:v','7','-vf',f'scale={w}:{h}:flags=area',
         '-pix_fmt','rgb24','-f','rawvideo','-']
    rgb=np.frombuffer(sp.check_output(cmd),np.uint8)
    require(rgb.size==7*h*w*3,'缺少拍后四帧。')
    r=.153*h
    area=rgb.reshape(7,h,w,3)[:,max(0,round(y*h-r)):round(y*h+r),max(0,round(x*w-r)):round(x*w+r)]
    ratio=((area.max(axis=3)-area.min(axis=3))>77).mean(axis=(1,2))
    return ratio[:2].mean(),ratio[2],ratio[2:].max()

def main():
    p=argparse.ArgumentParser(description='只测候选重音。以听感和具体动作复核，勿将每个鼓声都当作歌词。')
    p.add_argument('file',type=Path,help='本单音视频。--check 时给与工程一致的成片。')
    mode=p.add_mutually_exclusive_group(required=True)
    mode.add_argument('--at',type=float,nargs=4,metavar=('S1','S2','S3','S4'),help='四处大致秒数，按输出时钟')
    mode.add_argument('--project',type=Path,help='自己建立的工程根目录，执行其中的 cues.mjs 计算落点')
    p.add_argument('--fps',type=int,default=30,help='--at 模式下的输出帧率')
    p.add_argument('--lead',type=float,default=0.,help='额外声音延迟，秒；已有音轨起点会自动读取')
    p.add_argument('--window',type=float,default=.09,help='每侧搜索秒数')
    p.add_argument('--check',action='store_true',help='检查已编码成片的声画时差和局部爆彩')
    a=p.parse_args()
    require(a.file.is_file() and a.fps>0 and 0<a.window<.5 and math.isfinite(a.lead), '输入路径、帧率、偏移或测量窗口无效。')
    require(not a.check or (a.project and a.lead==0),'检查成片请用 --project，不额外偏移声轨。')
    if a.project:
        cfg=json.loads(sp.check_output(['node','cues.mjs'],cwd=a.project))
        hits=cfg['beats']
        fps=cfg['fps']
    else:
        fps=a.fps
        require(all(math.isfinite(t) and t>=0 for t in a.at),'拍点秒数无效。')
        hits=[dict(time=t,frame=math.floor(t*fps+.5)) for t in a.at]
    require(all(h['frame']<k['frame'] for h,k in zip(hits,hits[1:])),'四拍应按顺序、分帧给出。')
    if a.check:
        v,offset=probe(a.file,'v')
        require(abs(offset)<.001 and Fraction(v['avg_frame_rate'])==fps and int(v.get('nb_frames',0))==cfg['total'],
                '成片时间基准、总帧数或帧率与工程不匹配。')
    measured=[]
    bad=[]
    for i,h in enumerate(hits,1):
        t=h['time']
        ts,flux=read_audio(a.file,t-a.window,t+a.window,a.lead)
        candidates=np.flatnonzero((abs(ts-t)<=a.window)&(flux>1e-6))
        require(len(candidates)>0,f'第 {i} 处附近没有明显的声音起点，请试听确认。')
        m=float(ts[candidates[np.argmax(flux[candidates])]])
        measured.append(m)
        n=h['frame'] if a.project else math.floor(m*fps+.5)
        delta=n/fps-m
        print(f'{i}  声音候选 {m:.5f}s  画面帧 {n}  画面减声音 {1000*delta:+.1f} ms',end='')
        if a.check:
            b,c,d=local_colour(a.file,fps,h)
            print(f'  落点彩色面积 拍前 {b:.1%} / 当帧 {c:.1%} / 峰值 {d:.1%}',end='')
            if abs(delta)>.5/fps or c-b<=.045 or d-b<=.27:
                bad.append(i)
        print()
    require(all(i<j for i,j in zip(measured,measured[1:])), '候选重音重复，请缩小 --window 或重新试听。')
    if bad:
        raise SystemExit(f'请复核第 {bad} 拍的触地、同步和爆色，阈值针对线描底。')
    if not a.check:
        print('候选参数，需试听确认  --hits',' '.join(f'{t:.6f}' for t in measured))
if __name__=='__main__':
    main()
