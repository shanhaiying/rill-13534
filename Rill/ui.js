const $=s=>document.getElementById(s),tank=$('tank'),g=tank.getContext('2d'),bg=document.createElement('canvas'),b=bg.getContext('2d');
let a=1,U=1,x=0,y=1,paths=[],run=true,last=performance.now(),time=0;
const X=x=>550+x*1100/12,Y=y=>275-y*1100/12,f=n=>(Math.abs(n)<.0005?0:n).toFixed(3);
bg.width=1100;bg.height=550;
function line(c,x,y,u,v){c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke()}
function disk(c,x,y,r){c.beginPath();c.arc(x,y,r,0,2*Math.PI);c.fill()}
function rebuild(){
 a=+$('a').value;U=+$('u').value;time=0;paths=[];
 $('radius').value=a.toFixed(1)+' m';$('speed').value=U.toFixed(1)+' m/s';
 // Sample the analytic relative speed on a half-resolution grid, independent of U.
 const field=document.createElement('canvas');field.width=550;field.height=275;
 const ctx=field.getContext('2d'),im=ctx.createImageData(550,275);
 const palette=[[10,20,43],[12,69,91],[9,155,156],[236,217,120]];
 for(let r=0;r<275;r++)for(let c=0;c<550;c++){
  const F=flow((c+.5)*12/550-6,3-(r+.5)*6/275,a,1);
  const d=Math.min(3,1.5*(F?F.s:0)),j=Math.min(2,Math.floor(d)),i=4*(r*550+c);
  for(let k=0;k<3;k++)im.data[i+k]=palette[j][k]+(d-j)*(palette[j+1][k]-palette[j][k]);
  im.data[i+3]=255
 }
 ctx.putImageData(im,0,0);b.drawImage(field,0,0,1100,550);
 b.lineWidth=1;b.strokeStyle='rgba(210,250,255,.22)';
 for(let i=-5;i<=5;i++)line(b,X(i),0,X(i),550);
 for(let j=-2;j<=2;j++)line(b,0,Y(j),1100,Y(j));
 b.strokeStyle='rgba(204,255,248,.47)';b.lineWidth=1.2;
 for(let k=-14;k<14;k++){
  let p=[-6,(k+.5)*.21],track=[];
  b.beginPath();
  for(let n=0;p&&p[0]<=6.02&&n<1100;n++){
   track.push(p);b.lineTo(X(p[0]),Y(p[1]));p=step(...p,a,1,.015)
  }
  b.stroke();paths.push(track)
 }
 if($('vectors').checked){
  b.strokeStyle='#ffdb9a';b.lineWidth=2.3;
  for(let j=-4;j<=4;j++)for(let i=-9;i<=9;i++){
   const p=i*.6,q=j*.6,F=flow(p,q,a,U);if(!F||F.s<.001)continue;
   let endX=X(p)+F.u*10,endY=Y(q)-F.v*10,theta=Math.atan2(-F.v,F.u);
   line(b,X(p),Y(q),endX,endY);
   for(let sign of [-1,1])line(b,endX,endY,endX-4*Math.cos(theta+.5*sign),endY-4*Math.sin(theta+.5*sign))
  }
 }
 const radius=X(a)-550;
 const rim=b.createLinearGradient(550-radius,275-radius,550+radius,275+radius);
 ['#ffffff','#88a5ac','#e9f8f8','#53737e'].forEach((c,i)=>rim.addColorStop(i/3,c));
 b.fillStyle=rim;disk(b,550,275,radius);
 const core=b.createRadialGradient(520,235,0,550,275,radius*1.35);
 core.addColorStop(0,'#547580');core.addColorStop(1,'#152b39');
 b.fillStyle=core;disk(b,550,275,radius-4);
 b.strokeStyle='rgba(227,247,255,.35)';b.lineWidth=1;b.beginPath();b.arc(550,275,radius-10,0,2*Math.PI);b.stroke();
 b.strokeStyle='#c3d1d3';line(b,550,275,X(a),275);b.fillStyle='white';b.font='italic 19px serif';b.fillText('a',X(a/2)-4,267);
 measure()
}
function render(){
 g.drawImage(bg,0,0);g.fillStyle='#e5fffb';g.strokeStyle='rgba(199,255,246,.55)';g.lineWidth=2.3;
 for(let [k,path] of paths.entries()){
  for(let i=(time*U/.015+37*k)%85;i<path.length;i+=85){
   const j=Math.floor(i),p=path[j],q=path[j+1]||p,h=path[Math.max(0,j-7)];
   const px=X(p[0]+(i-j)*(q[0]-p[0])),py=Y(p[1]+(i-j)*(q[1]-p[1]));
   line(g,X(h[0]),Y(h[1]),px,py);disk(g,px,py,2.6)
  }
 }
 g.strokeStyle='#602d0e';g.lineWidth=6;g.beginPath();g.arc(X(x),Y(y),10,0,2*Math.PI);g.stroke();g.strokeStyle='#ffae53';g.lineWidth=3;g.beginPath();g.arc(X(x),Y(y),10,0,2*Math.PI);g.stroke();
 line(g,X(x)-16,Y(y),X(x)+16,Y(y));line(g,X(x),Y(y)-16,X(x),Y(y)+16)
}
function measure(){
 x=Math.max(-6,Math.min(6,x));y=Math.max(-3,Math.min(3,y));
 const F=flow(x,y,a,U);
 const onWall=Math.abs(Math.hypot(x,y)-a)<1e-8;
 $('hint').textContent=!F?'探针位于圆柱内部。请选择圆周上或流体中的点。':
 onWall&&Math.abs(y)<1e-8?'驻点 · 圆柱表面法向速度为零，此处切向速度也为零，因此 Cp = 1。':
 onWall&&Math.abs(x)<1e-8?'柱面加速 · 此处流速为来流的 2 倍。由伯努利关系，Cp = 1 − 2² = −3。':
 '相对速率为 '+f(F.s/U)+'。由伯努利关系，Cp = 1 − (|V| / U)² = '+f(F.cp)+'。';
 let v=[x.toFixed(2)+' , '+y.toFixed(2),F?f(F.u)+' , '+f(F.v):'柱内',F?f(F.s):'—',F?f(F.cp):'—'];
 $('readings').innerHTML=['探针 (x, y) · m','分量 (u, v) · m/s','流速 · m/s','压力系数 Cp'].map((s,i)=>'<article><small>'+s+'</small><b>'+v[i]+'</b></article>').join('');render()
}
for(const id of ['a','u','vectors'])$(id).oninput=rebuild;
for(const [id,h,k] of [['front',-1,0],['top',0,1],['side',0,2],['axis',2,0]])$(id).onclick=()=>{x=a*h;y=a*k;measure()};
tank.onpointerdown=e=>{let r=tank.getBoundingClientRect();x=Math.round(((e.clientX-r.left)*12/r.width-6)*100)/100;y=Math.round((3-(e.clientY-r.top)*6/r.height)*100)/100;measure()};
tank.onkeydown=e=>{let d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,1],ArrowDown:[0,-1]}[e.key];if(d){e.preventDefault();x=Math.round((x+.1*d[0])*100)/100;y=Math.round((y+.1*d[1])*100)/100;measure()}};
function toggle(v){run=v;last=performance.now();$('play').textContent=v?'暂停':'播放'}
$('play').onclick=()=>toggle(!run);$('reset').onclick=()=>{$('a').value=$('u').value=1;$('vectors').checked=false;x=0;y=1;toggle(true);rebuild()};
function loop(now){if(run){time+=Math.max(0,Math.min(.1,(now-last)/1000));render()}last=now;requestAnimationFrame(loop)}
rebuild();requestAnimationFrame(loop)
