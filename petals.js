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
  frame.prepend(canvas);
  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-1,1,1,-1,.1,20);
  camera.position.z = 6;
  const geometry = new THREE.SphereGeometry(1,12,8);
  const pos = geometry.attributes.position;
  for(let n=0;n<pos.count;n++){
    const x=pos.getX(n), y=pos.getY(n);
    pos.setXYZ(n,x*(.68+.22*y),y,.1*pos.getZ(n)+.32*x*x+.19*y*y);
  }
  geometry.computeVertexNormals();
  scene.add(new THREE.AmbientLight(0xfff3ed,1.65));
  const sun = new THREE.DirectionalLight(0xfff5e5,2);
  sun.position.set(2,3,4);
  scene.add(sun);
  const petals = Array.from({length:17},(_,n)=>{
    const mesh = new THREE.Mesh(geometry,new THREE.MeshStandardMaterial({
      color:n%3 ? 0xfff7ef : 0xffd5c7, transparent:true, opacity:.8, side:THREE.DoubleSide, depthWrite:false
    }));
    mesh.scale.setScalar(.011+Math.random()*.018);
    scene.add(mesh);
    return {mesh,offset:n/17,speed:.042+.033*Math.random(),phase:Math.random()*6.28};
  });
  let ratio,visible=false,enabled=!motion.matches,raf=0,last=0,t=0;
  function draw(){
    petals.forEach(({mesh,offset,speed,phase})=>{
      const y=1.12-2.24*((t*speed+offset)%1);
      let x=2*((offset*7)%1)-.94+.12*Math.sin(t*.87+phase)+.08*(1-y);
      if(y>.12 && Math.abs(x)<.44) x+=(offset>.5?1:-1)*.49*Math.min(1,(y-.12)*4);
      mesh.position.set(x*ratio,y,phase*.3);
      mesh.rotation.set(t*1.45+phase,phase+t*.93,t*.6+phase);
    });
    renderer.render(scene,camera);
  }
  new ResizeObserver(()=>{
    ratio=frame.clientWidth/frame.clientHeight;
    camera.left=-ratio; camera.right=ratio; camera.updateProjectionMatrix();
    renderer.setSize(frame.clientWidth,frame.clientHeight,false);
    if(enabled) draw();
  }).observe(frame);
  function tick(now){
    if(now-last>=32){ t+=Math.min(.06,(now-last)/1000);last=now;draw(); }
    raf=requestAnimationFrame(tick);
  }
  function sync(){
    cancelAnimationFrame(raf);
    canvas.hidden=!enabled;
    button.setAttribute('aria-label',enabled?'꽃잎 효과 끄기':'꽃잎 효과 켜기');
    button.textContent=enabled?'Ⅱ':'▷';
    if(visible && enabled && !document.hidden) raf=requestAnimationFrame(tick);
  }
  button.hidden=false;
  button.onclick=()=>{enabled=!enabled;sync()};
  motion.addEventListener('change',()=>{enabled=!motion.matches;sync()});
  document.addEventListener('visibilitychange',sync);
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()}).observe(frame);
  sync();
})();
