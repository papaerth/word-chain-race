// Copies the game's web files into www/, the folder the app is built from.
const fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..'),out=path.join(root,'www');
fs.rmSync(out,{recursive:true,force:true});fs.mkdirSync(out);
for(const f of ['index.html','three.min.js'])fs.copyFileSync(path.join(root,f),path.join(out,f));
for(const d of ['dict','voice'])fs.cpSync(path.join(root,d),path.join(out,d),{recursive:true});
console.log('www/ ready');
