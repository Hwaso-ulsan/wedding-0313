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
 let w,h,scale,start=null,route;
 function stroke(path,d=3.8){
   g.lineCap='round';g.lineJoin='round';
   g.strokeStyle='#a82231';g.lineWidth=d;g.stroke(path);
   g.strokeStyle='#c3323e';g.lineWidth=d*.71;g.stroke(path);
   g.strokeStyle='#e4796944';g.lineWidth=d*.5;g.setLineDash([.55,1.45]);g.stroke(path);g.setLineDash([]);
 }
 function frame(ms){
   const f=(a,b)=>ease((ms-a)/(b-a)),fly=f(1060,2070),open=f(1370,2480);
   g.clearRect(-w,-h,2*w,2*h);
   const mid=14*f(0,720)+w*.065*f(570,1000),cy=1+6*Math.sin(Math.PI*f(0,900));
   const band=new Path2D();
   // Sweep the free end down and settle along the real, scroll-driven path.
   for(let i=0;i<=120;i++){
     const u=i/120, point=route?.[i];
     const bend=f(1090+u*170,1880+u*550);
     const x0=(.5-u)*(w+24),y0=cy-1.2*Math.sin(2*Math.PI*u);
     const x1=point?point[0]/scale-w*.5:w*.55;
     const y1=point?point[1]/scale-h*.492:h*.29;
     const x=mix(x0,x1,bend);
     const y=mix(y0,y1,bend)+Math.sin(Math.PI*bend)*u*(20+8*Math.sin(u*5+fly*3));
     if(i===0)band.moveTo(x,y);else band.lineTo(x,y);
   }
   const settle=f(1100,2110);
   if(settle<1)stroke(band,mix(3.45,1.6/scale,settle));
   else{g.strokeStyle='#bd2638';g.lineWidth=1.6/scale;g.stroke(band)}
   g.save();g.translate(mid,cy);
   for(let side of [-1,1]){
     const r=side===1,a=r?0:340,k=f(a+60,a+710),pull=f(a,a+770),lift=Math.sin(Math.PI*k);
     if(k<.997){
       g.save();g.scale(side,1);g.rotate((r?.035:-.026)+lift*.18);
       const loop=new Path2D(),sx=1-k,sy=Math.pow(sx,.77);
       loop.moveTo(0,0);
       loop.bezierCurveTo(17*sx,-10*sy,42*sx,-48*sy,68*sx,-38*sy);
       loop.bezierCurveTo(93*sx,-28*sy,80*sx,-10*sy,58*sx,-7*sy);
       loop.bezierCurveTo(35*sx,-4*sy,15*sx,-7*sy,0,0);
       stroke(loop,3.9);g.restore();
     }
     if(pull<.999){
       const tail=new Path2D(),dx=(w*.6-side*mid)*pull,dy=1-pull;
       tail.moveTo(0,0);
       tail.bezierCurveTo(side*(25+dx*.28),9*dy,side*(20+dx*.63),65*dy,side*((r?64:58)+dx),(r?75:79)*dy+lift*10);
       stroke(tail);
     }
   }
   // Two rounded turns: the lower strand crosses under the binding.
   const knot=1-f(800,1080);
   if(knot>0){
     g.scale(knot,knot);
     g.rotate(-.16+.37*f(100,895));
     g.fillStyle='#8e192a';
     g.fill(new Path2D('M-7 -1 Q-7 -6 -2 -5 L5 -4 Q9 -3 7 2 Q6 6 0 5 L-5 4 Q-8 3 -7 -1Z'));
     stroke(new Path2D('M-8 -2 Q-2 1 8 2'),3.5);
     stroke(new Path2D('M-4 3 C-2 1 -4 -3 0 -5'),4);
     stroke(new Path2D('M0 4 C4 2 1 -2 5 -4'),4);
   }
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
   const detail={};
   document.dispatchEvent(new CustomEvent('invitation:untying',{detail}));
   route=detail.points;
   start=performance.now();
   requestAnimationFrame(step);
 };
 window.addEventListener('resize',size);
 window.addEventListener('keydown',escape);
})();
