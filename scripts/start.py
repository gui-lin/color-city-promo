#!/usr/bin/env python3
"""Copy a clean Three.js stage for an independent shot or film. No external requests."""
import argparse
from pathlib import Path
import json
import math
import shutil

ENGINE=Path(__file__).resolve().parents[1]/'assets'/'engine'

def main():
    p=argparse.ArgumentParser(description="建立独立的彩色城市三维工程。先换场景，再交付。时刻均按输出时间线。")
    p.add_argument('dest',type=Path,help='尚未存在的目标目录')
    p.add_argument('--city',default='',help='红印文字。无地名卡时不显示')
    p.add_argument('--guide',choices=['spark','qilin'],default='spark')
    p.add_argument('--fps',type=int,default=30)
    p.add_argument('--seconds',type=float,default=40.)
    p.add_argument('--opening',type=float,help='引子结束秒数，默认按片长等比')
    p.add_argument('--hits',nargs=4,type=float,metavar=('T1','T2','T3','T4'),help='四次爆彩的输出秒数')
    p.add_argument('--card',action='append',nargs=3,default=[],metavar=('IN','OUT','PLACE'),help='一处红印白字地名，起止秒数和名称，可重复')
    p.add_argument('--year',default='',help='四位年份，默认无')
    p.add_argument('--title',default='',help='末行题字，默认无')
    a=p.parse_args()
    dest=a.dest.expanduser().resolve()
    if dest.exists() or a.dest.expanduser().is_symlink() or ENGINE.parent.parent in dest.parents:
        p.error('请使用技能目录以外的新路径，不覆盖旧工程。')
    if a.fps<=0 or not math.isfinite(a.seconds) or a.seconds<=0 or not math.isclose(a.seconds*a.fps,round(a.seconds*a.fps),rel_tol=0,abs_tol=1e-6):
        p.error('片长与帧率应对应正的整数帧。')
    if any('\n' in value or '\r' in value for value in [a.city]+[c[2] for c in a.card]):
        p.error('城市和景点请用单行文字。')
    if a.year and not (len(a.year)==4 and a.year.isascii() and a.year.isdigit()):
        p.error('年份请用四个数字。其他首行形式在字形模块调整。')
    if a.title and (not a.title.strip() or '\n' in a.title or '\r' in a.title):
        p.error('默认片尾排一行正文，长文案需要在字形模块重新排版。')
    begin=a.opening if a.opening is not None else a.seconds*.25
    hits=a.hits or [v*begin/10 for v in (3.3,3.8,4.3,4.8)]
    cue=[0.,*hits,begin,a.seconds]
    if not all(math.isfinite(t) for t in cue) or any(math.floor(x*a.fps+.5)>=math.floor(y*a.fps+.5) for x,y in zip(cue,cue[1:])):
        p.error('须满足 0 < 四个递增且分帧的拍点 < 开场时长 < 整片时长。')
    cards=[]
    for x,y,place in a.card:
        try:s,e=float(x),float(y)
        except ValueError:p.error('地名卡时段请用秒数。')
        if not (0<=s<e<=a.seconds and (not cards or s>=cards[-1]['end']) and place.strip()):
            p.error('地名卡须有文字、在片内且按时序无重叠。')
        cards.append(dict(start=s,end=e,place=place))
    end_title=begin+(a.seconds-begin)*(27.273/30)
    if math.floor(begin*a.fps+.5)>=end_title*a.fps:
        p.error('片头结束后缺少有效帧。')
    timing=list(map(list,zip([0.,3.3,3.8,4.3,4.8,10.,37.273,40.],[0.,*hits,begin,end_title,a.seconds])))
    config=json.loads((ENGINE/'project.json').read_text(encoding='utf-8'))
    config.update(city=a.city,guide=a.guide,fps=a.fps,year=a.year,title=a.title,cards=cards,timing=timing)
    shutil.copytree(ENGINE,dest,ignore=shutil.ignore_patterns('build','checks','exports','media','node_modules','__pycache__','.DS_Store'))
    (dest/'project.json').write_text(json.dumps(config,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
    (dest/'media').mkdir()
    print(dest)
    print('技术样板，地标造型与机位仍需按本单实物定制。')
    print('输出帧数',round(a.seconds*a.fps),'，四拍帧号从 0 计',*[math.floor(t*a.fps+.5) for t in hits])
if __name__=='__main__':
    main()
