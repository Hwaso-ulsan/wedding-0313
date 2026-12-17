(() => {
  const frame = document.querySelector('figure');
  const button = frame.querySelector('button');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const canvas=document.createElement('canvas');
  const ctx=canvas.getContext('2d');
  if(!ctx)return;
  canvas.setAttribute('aria-hidden','true');
  canvas.id='petals';
  document.body.append(canvas);

  // Draw one flat, face-on daisy once. Individual flowers only translate in 2D.
  const flower=document.createElement('canvas');
  flower.width=flower.height=128;
  const ink=flower.getContext('2d');
  ink.translate(64,64);
  const angles=[-97,-74,-62,-49,-27,-9,6,23,44,66,87,105,123,163,181,198,212,226,248];
  for(const [i,angle] of angles.entries()){
    ink.save();
    ink.rotate(angle*Math.PI/180);
    ink.scale(.97+.04*Math.sin(7*i),.96+.08*Math.sin(i*3));
    ink.beginPath();
    ink.moveTo(15,-2);
    ink.bezierCurveTo(24,-5,54,-11,60,-4);
    ink.quadraticCurveTo(64,0,60,4);
    ink.bezierCurveTo(55,10,26,6,15,2);
    ink.closePath();
    ink.fillStyle=i%3?'#fffefd':'#f5faff';
    ink.fill();
    ink.lineWidth=1.35;
    ink.strokeStyle='#ccd9df';
    ink.stroke();
    ink.restore();
  }
  function dot(x,y,r,color){
    ink.beginPath();ink.arc(x,y,r,0,Math.PI*2);ink.fillStyle=color;ink.fill();
  }
  dot(0,0,20.6,'#f5a616');
  for(let i=0;i<130;i++){
    const r=1.72*Math.sqrt(i),a=i*2.4;
    dot(r*Math.cos(a),r*Math.sin(a),1.25,['#ffcd30','#e99512','#ffbe23'][i%3]);
  }
  const flowers=Array.from({length:23},(_,i)=>({
    phase:i*2.4,speed:.032+.013*((i*7)%13)/13,size:13+(i*5)%8
  }));
  let count,enabled=!motion.matches,raf=0,last=0,t=0;
  // Fade over the invitation text and controls, keeping flowers visible at the edges.
  const protectedAreas=document.querySelectorAll('h1,small,time,p,h2,.family,table,address,button,nav,summary,footer,.save,.pair section>div');
  let bounds=[],dirty=true;
  function refreshBounds(){
    bounds=[];
    for(const el of protectedAreas){
      const range=document.createRange();
      range.selectNodeContents(el);
      for(const r of range.getClientRects())if(r.bottom>0&&r.top<innerHeight)bounds.push(r);
    }
    dirty=false;
  }
  addEventListener('scroll',()=>{dirty=true},{passive:true});
  document.addEventListener('invitation:opened',()=>{dirty=true});
  new ResizeObserver(()=>{dirty=true}).observe(document.querySelector('main'));
  function draw(){
    if(dirty)refreshBounds();
    ctx.clearRect(0,0,innerWidth,innerHeight);
    flowers.forEach(({phase,speed,size},i)=>{
      if(i>=count)return;
      const px=innerWidth*((i*.618+.09)%1)+Math.min(28,innerWidth*.0525)*Math.sin(t*.8+phase);
      const py=(innerHeight+size*2)*((t*speed+i/count)%1)-size;
      let distance=45;
      for(const r of bounds)distance=Math.min(distance,Math.max(r.left-px,px-r.right,r.top-py,py-r.bottom));
      ctx.globalAlpha=.17+.79*Math.max(0,Math.min(1,(distance-size*.28)/23));
      ctx.save();
      ctx.translate(px,py);
      ctx.rotate(phase);
      ctx.drawImage(flower,-size/2,-size/2,size,size);
      ctx.restore();
    });
  }
  function resize(){
    dirty=true;
    count=Math.min(23,Math.max(11,Math.round(innerWidth/39)));
    const dpr=Math.min(devicePixelRatio,2);
    canvas.width=Math.round(innerWidth*dpr);
    canvas.height=Math.round(innerHeight*dpr);
    ctx.setTransform(dpr,0,0,dpr,0,0);
    ctx.imageSmoothingQuality='high';
    if(enabled) draw();
  }
  window.addEventListener('resize',resize);
  resize();
  function tick(now){
    if(now-last>=32){ t+=Math.min(.06,(now-last)/1000);last=now;draw(); }
    raf=requestAnimationFrame(tick);
  }
  function sync(){
    cancelAnimationFrame(raf);
    canvas.hidden=!enabled;
    button.setAttribute('aria-label',enabled?'데이지 효과 끄기':'데이지 효과 켜기');
    button.textContent=enabled?'Ⅱ':'▷';
    if(enabled && !document.hidden) raf=requestAnimationFrame(tick);
  }
  button.hidden=false;
  button.onclick=()=>{enabled=!enabled;sync()};
  motion.addEventListener('change',()=>{enabled=!motion.matches;sync()});
  document.addEventListener('visibilitychange',sync);
  sync();
})();
