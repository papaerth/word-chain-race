// Copies the game's web files into www/, the folder the app is built from.
const fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..'),out=path.join(root,'www');
fs.rmSync(out,{recursive:true,force:true});fs.mkdirSync(out);
for(const f of ['index.html','three.min.js'])fs.copyFileSync(path.join(root,f),path.join(out,f));
// stamp the build (commit and time) so the app's first screen shows which version is installed
let tag='';try{tag=require('child_process').execSync('git log -1 --format=%h',{cwd:root}).toString().trim();}catch(e){}
const d=new Date(),p2=n=>String(n).padStart(2,'0');tag+=' · '+p2(d.getMonth()+1)+'/'+p2(d.getDate())+' '+p2(d.getHours())+':'+p2(d.getMinutes());
{const f=path.join(out,'index.html');fs.writeFileSync(f,fs.readFileSync(f,'utf8').replace('<style>','<script>window.WCR_BUILD='+JSON.stringify(tag)+'</script><style>'));}
for(const d of ['dict','voice'])fs.cpSync(path.join(root,d),path.join(out,d),{recursive:true});
console.log('www/ ready  ('+tag+')');
