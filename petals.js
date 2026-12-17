(() => {
  const frame = document.querySelector('figure');
  const button = frame.querySelector('button');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  if (!window.THREE) return;
  const canvas = document.createElement('canvas');
  const gl = canvas.getContext('webgl2', {alpha:true, antialias:true});
  if (!gl) return;
  const renderer = new THREE.WebGLRenderer({canvas, context:gl, alpha:true});
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.6));
  canvas.setAttribute('aria-hidden','true');
  canvas.id='petals';
  document.body.append(canvas);
  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-1,1,1,-1,.1,20);
  camera.position.z = 6;
  // One shared mesh per flower, with cupped petals around a raised pollen disc.
  const vertices=[],colors=[],indices=[];
  function surface(rows,cols,point){
    const start=vertices.length/3;
    for(let i=0;i<=rows;i++)for(let j=0;j<=cols;j++){
      const [x,y,z,shade]=point(i/rows,j/cols);
      vertices.push(x,y,z);
      colors.push(...new THREE.Color(shade).toArray());
      if(i&&j){
        const a=start+i*(cols+1)+j;
        indices.push(a-cols-2,a-1,a,a-cols-2,a,a-cols-1);
      }
    }
  }
  const tau=Math.PI*2;
  for(let k=0;k<14;k++){
    const angle=tau*k/14,c=Math.cos(angle),s=Math.sin(angle);
    surface(10,4,(u,v)=>{
      const r=.13+(.84+.035*Math.sin(k*7))*u;
      const q=2*v-1;
      const w=.185*q*Math.pow(Math.sin(Math.PI*u),.46)*(.72+.48*u);
      const z=.085*q*q+.11*u*u+.045*Math.sin(k*3)*u;
      return [r*c-w*s,r*s+w*c,z,u<.27?0xf4dfad:(v===0||v===1?0xe2d8bd:0xfffefa)];
    });
  }
  surface(5,24,(u,v)=>{
    const r=.305*u;
    return [r*Math.cos(tau*v),r*Math.sin(tau*v),.239-.14*u*u,
      u>.8?0xd08c19:Math.cos(v*tau*9+u*12)>.1?0xffdc52:0xf5b626];
  });
  const geometry=new THREE.BufferGeometry();
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));
  geometry.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  scene.add(new THREE.AmbientLight(0xfff8ed,2.45));
  const sun=new THREE.DirectionalLight(0xffffff,1.03);
  sun.position.set(-2,3,5);
  scene.add(sun);
  const material=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide,transparent:true});
  const flowers=Array.from({length:23},(_,i)=>{
    const mesh=new THREE.Mesh(geometry,material.clone());
    scene.add(mesh);
    return {mesh,phase:i*2.4,speed:.032+.013*((i*7)%13)/13,size:16+(i*7)%15};
  });
  let ratio,count,enabled=!motion.matches,raf=0,last=0,t=0;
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
    flowers.forEach(({mesh,phase,speed,size},i)=>{
      mesh.visible=i<count;
      if(!mesh.visible)return;
      const y=1.1-2.2*((t*speed+i/count)%1);
      const x=2*((i*.618+.09)%1)-1+.105*Math.sin(t*.8+phase);
      const px=(1+x)*innerWidth/2,py=(1-y)*innerHeight/2;
      let distance=45;
      for(const r of bounds)distance=Math.min(distance,Math.max(r.left-px,px-r.right,r.top-py,py-r.bottom));
      mesh.material.opacity=.17+.79*Math.max(0,Math.min(1,(distance-size*.28)/23));
      mesh.scale.setScalar(size/innerHeight);
      mesh.position.set(x*ratio,y,Math.sin(phase));
      mesh.rotation.set(.52*Math.sin(t*1.1+phase),.48*Math.cos(t*.88+phase),phase+t*.41);
    });
    renderer.render(scene,camera);
  }
  function resize(){
    dirty=true;
    count=Math.min(23,Math.max(11,Math.round(innerWidth/39)));
    ratio=innerWidth/innerHeight;
    camera.left=-ratio; camera.right=ratio; camera.updateProjectionMatrix();
    renderer.setSize(innerWidth,innerHeight,false);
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
