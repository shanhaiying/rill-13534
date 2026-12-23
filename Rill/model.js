const presets=[[1,1],[1.5,2],[.5,.5]];
function flow(x,y,a,U){
 const d=x*x+y*y;
 if(d<a*a-1e-10)return null;
 const k=a*a/d,u=U*(1-k*(x*x-y*y)/d),v=-2*U*k*x*y/d;
 return {u,v,s:Math.hypot(u,v),cp:1-(u*u+v*v)/(U*U),psi:U*y*(1-k)}
}
function step(x,y,a,U,h){
 const p=flow(x,y,a,U); if(!p)return null;
 const q=flow(x+h*p.u/2,y+h*p.v/2,a,U);if(!q)return null;
 const r=flow(x+h*q.u/2,y+h*q.v/2,a,U);if(!r)return null;
 const s=flow(x+h*r.u,y+h*r.v,a,U);if(!s)return null;
 return [x+h*(p.u+2*q.u+2*r.u+s.u)/6,y+h*(p.v+2*q.v+2*r.v+s.v)/6]
}
if(typeof module!=='undefined')module.exports={presets,flow,step}
