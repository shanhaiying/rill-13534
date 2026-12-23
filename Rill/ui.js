const $=s=>document.getElementById(s),tank=$('tank'),g=tank.getContext('2d'),bg=document.createElement('canvas'),b=bg.getContext('2d');
let a=1,U=1,x=0,y=1,paths=[],run=true,last=performance.now(),time=0;
const X=x=>550+x*1100/12,Y=y=>275-y*1100/12,f=n=>(Math.abs(n)<.0005?0:n).toFixed(3);
bg.width=1100;bg.height=550;
function line(c,x,y,u,v){c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke()}
function disk(c,x,y,r){c.beginPath();c.arc(x,y,r,0,2*Math.PI);c.fill()}
function rebuild(){
 a=+$('a').value;U=+$('u').value;time=0;paths=[];
 $('radius').value=a.toFixed(1)+' m';$('speed').value=U.toFixed(1)+' m/s';
 b.fillStyle='#092c39';b.fillRect(0,0,1100,550);b.strokeStyle='#21414e';
 for(let i=-5;i<=5;i++)line(b,X(i),0,X(i),550);
 for(let j=-2;j<=2;j++)line(b,0,Y(j),1100,Y(j));
 b.strokeStyle='#338184';b.lineWidth=1.4;
 for(let k=-14;k<14;k++){
  let p=[-6,(k+.5)*.21],track=[];
  b.beginPath();
  for(let n=0;p&&p[0]<=6.02&&n<1100;n++){
   track.push(p);b.lineTo(X(p[0]),Y(p[1]));p=step(...p,a,1,.015)
  }
  b.stroke();paths.push(track)
 }
 if($('vectors').checked){
  b.strokeStyle='#f7c07d';
  for(let j=-4;j<=4;j++)for(let i=-9;i<=9;i++){
   const p=i*.6,q=j*.6,F=flow(p,q,a,U);if(!F||F.s<.001)continue;
   let endX=X(p)+F.u*10,endY=Y(q)-F.v*10,theta=Math.atan2(-F.v,F.u);
   line(b,X(p),Y(q),endX,endY);
   for(let sign of [-1,1])line(b,endX,endY,endX-4*Math.cos(theta+.5*sign),endY-4*Math.sin(theta+.5*sign))
  }
 }
 b.fillStyle='#acbdc1';disk(b,550,275,X(a)-550);b.fillStyle='#415c66';disk(b,550,275,X(a)-553);
 b.strokeStyle='#c3d1d3';line(b,550,275,X(a),275);b.fillStyle='white';b.font='italic 19px serif';b.fillText('a',X(a/2)-4,267);
 measure()
}
function render(){
 g.drawImage(bg,0,0);g.fillStyle='#81efe0';
 for(let [k,path] of paths.entries()){
  for(let i=(time*U/.015+37*k)%85;i<path.length;i+=85){
   const p=path[Math.floor(i)];disk(g,X(p[0]),Y(p[1]),2.8)
  }
 }
 g.strokeStyle='#ffb05f';g.lineWidth=3;g.beginPath();g.arc(X(x),Y(y),10,0,2*Math.PI);g.stroke();
 line(g,X(x)-16,Y(y),X(x)+16,Y(y));line(g,X(x),Y(y)-16,X(x),Y(y)+16)
}
function measure(){
 x=Math.max(-6,Math.min(6,x));y=Math.max(-3,Math.min(3,y));
 const F=flow(x,y,a,U);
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
