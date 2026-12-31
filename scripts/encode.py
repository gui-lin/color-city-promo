#!/usr/bin/env python3
"""Encode a complete render from inside an independent stage. Never edits the source."""
from pathlib import Path
import argparse,json,math,os,re,shutil,subprocess as sp,tempfile

def probe(file,packets=False):
    args=['ffprobe','-v','error','-show_entries','format=start_time,duration:stream=codec_name,width,height,nb_frames,pix_fmt,r_frame_rate,color_range,color_space,color_transfer,color_primaries,sample_rate,channels,start_time,duration'+(':packet=data_hash,pts_time' if packets else '')]
    if packets:args+=['-select_streams','a:0','-show_data_hash','sha256']
    return json.loads(sp.check_output([*args,'-of','json',str(file)]))
def ensure(ok,msg):
    if not ok:raise SystemExit(msg)
def origin(info):
    return float(info.get('start_time',0))

def main():
    arg=argparse.ArgumentParser(description=__doc__)
    arg.add_argument('sequence',type=Path,help='checks/demo 或 exports/master')
    arg.add_argument('output',type=Path)
    a=arg.add_mutually_exclusive_group(required=True)
    a.add_argument('--original',type=Path,help='本单完整 AAC 声轨，按包复制')
    a.add_argument('--mix',type=Path,help='已经完成剪辑的音轨，转为 AAC')
    a.add_argument('--silent',action='store_true')
    arg.add_argument('--lead',type=float,default=0,help='在源文件的原有时间轴上额外延后多少秒')
    arg.add_argument('--review',action='store_true',help='生成更小的审片文件')
    op=arg.parse_args()
    d=op.sequence.resolve()
    out=op.output.expanduser().resolve()
    ensure(not out.exists() and not op.output.is_symlink() and out.parent.is_dir() and out.suffix.lower()=='.mp4','请用新 MP4 路径。')
    target=out
    ensure(math.isfinite(op.lead) and op.lead>=0 and not(op.lead and op.silent),'请指定有效声音延时。')
    ensure((d/'recipe.json').is_file(),'找不到渲染清单。')
    r=json.loads((d/'recipe.json').read_text())
    n,fps,fmt,w,h=r['total'],r['fps'],r['format'],r['w'],r['h']
    ensure(fmt in ['jpg','png'] and re.fullmatch(r'[A-Za-z0-9_-]+',d.name),'无效的渲染目录。')
    root=d.parent.parent
    ensure(d.parent.name==('exports' if fmt=='png' else 'checks') and root==Path.cwd().resolve() and (root/'render.mjs').is_file(),'请从本工程根目录运行。')
    ensure(sorted(d.glob('*.'+fmt))==[d/f'{i:05d}.{fmt}' for i in range(n)] and not any(d.glob('*.part')),'只可封装完整帧序列，请先补齐缺帧。')
    # All frames are present. The renderer validates source hashes and cached headers and exits.
    sp.run(['node','render.mjs',d.name,'all',str(w),str(r['q']),fmt],check=True)
    vf='scale=out_color_matrix=bt709:out_range=tv:flags=lanczos+accurate_rnd,format=yuv420p,setparams=range=limited:color_primaries=bt709:color_trc=bt709:colorspace=bt709'
    cmd=['ffmpeg','-nostdin','-hide_banner','-xerror','-v','error','-n','-framerate',str(fps),'-start_number','0','-i',str(d/('%05d.'+fmt))]
    source=op.original or op.mix
    if source:
        ensure(source.is_file(),'请给出本地音频或视频。')
        info=probe(source,True)
        ensure(info.get('streams') and info.get('packets'),'没有可读音轨。')
        track=info['streams'][0]
        ensure(not op.original or track['codec_name']=='aac','原样复制需要 AAC。若允许重新编码，可明确用 --mix。')
        start=op.lead+origin(track)-origin(info['format'])
        end=start+float(track.get('duration') or info['format']['duration'])
        ensure(abs(end-n/fps)<=(.5/fps+.0002),f'音轨终点 {end:.5f}s 与画面 {n/fps:.5f}s 不一致。请先对时，保留需要的首尾。')
        rate=int(track['sample_rate'])
        ensure(start>=-1/rate,'音轨提前于片头，请先核对时间戳。')
        if op.original:cmd+=['-itsoffset',str(op.lead)]
        cmd+=['-i',str(source),'-map','0:v:0','-map','1:a:0','-movie_timescale',str(rate)]
        if op.original:
            cmd+=['-c:a','copy']
        else:
            # Give the AAC encoder actual leading silence. Encoder priming is not part of this delay.
            delay=round(max(start,0)*rate)
            cmd+=['-af',f'asetpts=PTS-STARTPTS,adelay=delays={delay}S:all=1','-c:a','aac','-b:a','256k']
    else:cmd+=['-map','0:v:0','-an']
    temp=tempfile.TemporaryDirectory(prefix='.check-city-',dir=target.parent)
    out=Path(temp.name)/'verify.mp4'
    cmd+=['-map_metadata','-1','-map_chapters','-1','-vf',vf,'-c:v','libx264','-preset','slow','-threads','6',
          '-crf','17' if op.review else '14','-maxrate','17900k' if op.review else '48000k','-bufsize','25000k' if op.review else '60000k',
          '-pix_fmt','yuv420p','-profile:v','high','-refs','4','-g',str(fps),'-keyint_min',str(fps),'-sc_threshold','0','-flags','+cgop',
          '-x264-params','open-gop=0:colorprim=bt709:transfer=bt709:colormatrix=bt709','-color_range','tv','-colorspace','bt709',
          '-color_primaries','bt709','-color_trc','bt709','-video_track_timescale',str(fps*512),'-movflags','+faststart+write_colr',str(out)]
    sp.run(cmd,check=True)
    result=probe(out)
    streams=result['streams'];v=streams[0]
    ensure((v.get('codec_name'),v.get('pix_fmt'),v.get('width'),v.get('height'),v.get('r_frame_rate'),int(v.get('nb_frames',0)))==('h264','yuv420p',w,h,f'{fps}/1',n),'画面参数不匹配。')
    ensure(all(v.get(k)=='bt709' for k in ['color_space','color_primaries','color_transfer']),'色彩标记不完整。')
    ensure(abs(float(v['duration'])-n/fps)<.0001 and abs(float(result['format']['duration'])-n/fps)<.5/fps+.001,'封装时长变化。')
    ensure(len(streams)==1+bool(source),'音轨数量错误。')
    if source:
        ensure(streams[1]['codec_name']=='aac','AAC 编码不正确。')
        # AAC may carry a negative priming packet. Once shifted past zero it becomes the first packet.
        first=max(0,float(info['packets'][0]['pts_time'])+op.lead-origin(info['format'])) if op.original else 0.
        ensure(abs(origin(streams[1])-first)<.002,'声音起点变化。')
        ensure(abs(origin(streams[1])+float(streams[1]['duration'])-n/fps)<.5/fps+.001,'音轨时长变化。')
    if op.original:
        new=probe(out,True)
        x,y=info['packets'],new['packets']
        ensure(len(x)==len(y) and all(i['data_hash']==j['data_hash'] for i,j in zip(x,y)),'音频内容有变动。')
        shift=origin(new['format'])+op.lead-origin(info['format'])
        err=max(abs(float(j['pts_time'])-float(i['pts_time'])-shift) for i,j in zip(x,y))
        ensure(err<.002,'AAC 时间戳异常。')
        print('AAC identical:',len(x),'packets, max drift',round(1000*err,3),'ms')
    sp.run(['ffmpeg','-v','error','-nostdin','-xerror','-i',str(out),'-f','null','-'],check=True)
    try:
        os.link(out,target)
    except FileExistsError:
        raise SystemExit('目标已被使用。')
    except OSError:
        with target.open('xb') as dest,out.open('rb') as src:
            shutil.copyfileobj(src,dest,length=1024*1024)
    temp.cleanup()
    print(target,w,h,n,'frames',n/fps,'s')
if __name__=='__main__':main()
