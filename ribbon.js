(()=>{
 const cover=document.getElementById('invitation-cover');
 if(!cover || !window.Path2D)return;
 const $=s=>cover.querySelector(s),canvas=$('#silk'),g=canvas.getContext('2d');
 if(!g)return;
 const main=document.querySelector('main');
 function finish(){
   if(!cover.isConnected)return;
   window.removeEventListener('resize',size);
   window.removeEventListener('keydown',escape);
   cover.remove();
   main.inert=false;
   main.tabIndex=-1;
   main.focus({preventScroll:true});
   document.dispatchEvent(new Event('invitation:opened'));
 }
 function escape(event){if(event.key==='Escape')finish()}
 const ease=u=>(u=Math.min(1,Math.max(0,u)),u*u*(3-2*u)),mix=(a,b,t)=>a+(b-a)*t;
 let w,h,scale,start=null;
 function stroke(path,d=3.8){
   g.lineCap='round';g.lineJoin='round';
   g.strokeStyle='#a82231';g.lineWidth=d;g.stroke(path);
   g.strokeStyle='#c3323e';g.lineWidth=d*.71;g.stroke(path);
   g.strokeStyle='#e4796944';g.lineWidth=d*.5;g.setLineDash([.55,1.45]);g.stroke(path);g.setLineDash([]);
 }
 function frame(ms){
   const f=(a,b)=>ease((ms-a)/(b-a)),fly=f(930,1850),open=f(1370,2480);
   g.clearRect(-w,-h,2*w,2*h);
   const mid=14*f(0,720)+w*.065*f(570,1000),cy=1+6*Math.sin(Math.PI*f(0,900));
   const band=new Path2D();
   for(let i=0;i<=180;i++){
     let u=i/180, x=(u-.5)*(w+24)+(w+40)*fly;
     let y=cy+Math.sin(2*Math.PI*u)*1.2+fly*(45*u+12*Math.sin(6*u-5*fly));
     if(i===0)band.moveTo(x,y);else band.lineTo(x,y);
   }
   stroke(band,3.45);
   g.save();g.translate(mid,cy);
   for(let side of [-1,1]){
     const r=side===1,a=r?0:340,k=f(a+60,a+710),pull=f(a,a+770),lift=Math.sin(Math.PI*k);
     if(k<.997){
       g.save();g.scale(side*(1-k),Math.pow(1-k,.72));g.rotate((r?.035:-.026)+lift*.18);
       const loop=new Path2D('M0 0 C17 -10 42 -48 68 -38 C93 -28 80 -10 58 -7 C35 -4 15 -7 0 0');
       stroke(loop,3.9);g.restore();
     }
     if(pull<.999){
       const tail=new Path2D(),dx=(w*.6-side*mid)*pull,dy=1-pull;
       tail.moveTo(0,0);
       tail.bezierCurveTo(side*(25+dx*.28),9*dy,side*(20+dx*.63),65*dy,side*((r?64:58)+dx),(r?75:79)*dy+lift*10);
       stroke(tail);
     }
   }
   const knot=1-f(735,1080);
   if(knot>0){g.scale(knot,knot);stroke(new Path2D('M-7 1 C-8 -7 3 -6 5 -1 C8 6 -3 6 -5 2 L0 -4 M-1 3 L3 -3'),4.5)}
   g.restore();
   $('.mat').style.opacity=1-f(1350,1550);
   $('.paper.left').style.transform='rotateY('+(-103*open)+'deg)';
   $('.paper.right').style.transform='rotateY('+(103*open)+'deg)';
   if(ms>=2480)finish();
 }
 function size(){
   const d=Math.min(3,devicePixelRatio),W=canvas.clientWidth,H=canvas.clientHeight;
   canvas.width=W*d;canvas.height=H*d;scale=Math.min(W/342,H/582,1.85);
   w=W/scale;h=H/scale;g.setTransform(d*scale,0,0,d*scale,W*d*.5,H*d*.492);if(!start)frame(0)
 }
 function step(t){
   if(!cover.isConnected)return;
   frame(Math.max(0,t-start));
   if(cover.isConnected)requestAnimationFrame(step);
 }
 size();
 cover.classList.add('rendered');
 main.inert=true;
 $('.open-card').onclick=()=>{
   if(start!==null)return;
   if(matchMedia('(prefers-reduced-motion: reduce)').matches)return finish();
   cover.classList.add('opening');
   start=performance.now();
   requestAnimationFrame(step);
 };
 window.addEventListener('resize',size);
 window.addEventListener('keydown',escape);
})();
