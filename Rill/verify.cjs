const {flow,step}=require('./model'),assert=require('node:assert/strict');
let count=0,maxDrift=0;
function near(a,b){assert(Math.abs(a-b)<1e-9)}
for(let k=5;k<=15;k++)for(let l=5;l<=20;l++){
 let a=k/10,U=l/10;
 assert.equal(flow(0,0,a,U),null);
 for(let i=0;i<72;i++){
  let t=i*Math.PI/36,c=Math.cos(t),s=Math.sin(t);
  for(let r of [a,2*a,3*a]){
   let f=flow(c*r,s*r,a,U),ratio=(a/r)**2;
   near(c*f.u+s*f.v,U*(1-ratio)*c);near(c*f.v-s*f.u,-U*(1+ratio)*s);
   near(f.cp,1-(1-ratio)**2*c*c-(1+ratio)**2*s*s);count++
  }
 }
}
for(let k=5;k<=15;k++)for(let j=-14;j<14;j++){
 let a=k/10,p=[-6,(j+.5)*.21],psi=flow(...p,a,1).psi;
 for(let n=0;p[0]<6&&n<1100;n++){
  p=step(...p,a,1,.015);assert(p);maxDrift=Math.max(maxDrift,Math.abs(flow(...p,a,1).psi-psi))
 }
 assert(p[0]>=6)
}
assert(maxDrift<1e-6);console.log(count,'samples, 308 paths passed; drift',maxDrift)
