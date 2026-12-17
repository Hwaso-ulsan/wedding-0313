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
  const petals = Array.from({length:31},(_,n)=>{
    const mesh = new THREE.Mesh(geometry,new THREE.MeshStandardMaterial({
      color:n%3 ? 0xffe2d9 : 0xf3b6b1, transparent:true, opacity:.68, side:THREE.DoubleSide, depthWrite:false
    }));
    mesh.scale.setScalar(.009+Math.random()*.013);
    scene.add(mesh);
    return {mesh,offset:n/31,speed:.042+.033*Math.random(),phase:Math.random()*6.28};
  });
  let ratio,enabled=!motion.matches,raf=0,last=0,t=0;
  function draw(){
    petals.forEach(({mesh,offset,speed,phase})=>{
      const y=1.12-2.24*((t*speed+offset)%1);
      const x=2*((offset*13)%1)-.97+.12*Math.sin(t*.87+phase)+.04*(1-y);
      mesh.position.set(x*ratio,y,phase*.3);
      mesh.rotation.set(t*1.45+phase,phase+t*.93,t*.6+phase);
    });
    renderer.render(scene,camera);
  }
  function resize(){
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
    button.setAttribute('aria-label',enabled?'꽃잎 효과 끄기':'꽃잎 효과 켜기');
    button.textContent=enabled?'Ⅱ':'▷';
    if(enabled && !document.hidden) raf=requestAnimationFrame(tick);
  }
  button.hidden=false;
  button.onclick=()=>{enabled=!enabled;sync()};
  motion.addEventListener('change',()=>{enabled=!motion.matches;sync()});
  document.addEventListener('visibilitychange',sync);
  sync();
})();
