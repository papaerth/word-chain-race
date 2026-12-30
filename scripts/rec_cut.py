# usage: cut2.py <batch index> <saved result file>
import sys,json,subprocess,os,concurrent.futures as cf
bi=int(sys.argv[1]);r=json.load(open(sys.argv[2]));assert r['status']=='completed',r['status']
L=sorted(r['result']['lines'],key=lambda x:x['index']);B=json.load(open('/tmp/batches.json'));n=len(B[bi]);assert len(L)==n,(len(L),n)
kind,base=('s',bi*50) if bi<10 else ('b',(bi-10)*50) if bi<20 else ('a',(bi-20)*50)
out=f'/home/claude/word-chain-race/voice/{kind}';os.makedirs(out,exist_ok=True)
def one(k):
    src=f'/tmp/ln_{bi}_{k}.mp3';subprocess.run(['curl','-sS','-f','-o',src,L[k]['audioUrl']],check=True)
    subprocess.run(['ffmpeg','-v','error','-y','-i',src,'-af','silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse,apad=pad_dur=0.08','-ac','1','-b:a','48k',f'{out}/{base+k}.mp3'],check=True);os.remove(src)
    return float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',f'{out}/{base+k}.mp3']).decode())
with cf.ThreadPoolExecutor(6) as ex:d=list(ex.map(one,range(n)))
print('batch',bi,kind,base,'→',base+n-1,'길이',round(min(d),2),'~',round(max(d),2),'초, 크레딧',r.get('_credits'))
