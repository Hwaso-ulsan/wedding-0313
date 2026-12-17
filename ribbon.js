(()=>{
  const main=document.querySelector('main');
  if(!main||location.hash)return;
  const cover=document.createElement('div');
  cover.id='invitation-cover';
  const print=`<span class="print" aria-hidden="true">
    <svg class="sprig" viewBox="0 0 100 60" fill="none" stroke="currentColor" stroke-width="1.25">
    <path id="twig" d="M60 53Q27 44 24 16M26 25Q12 23 12 12Q24 14 26 25M31 34Q28 20 38 15Q40 28 31 34M40 43Q23 44 17 32Q32 33 40 43M47 47Q39 38 47 27Q53 35 47 47M24 17Q18 9 25 3Q30 11 24 17"/>
    <use href="#twig" transform="translate(100 0) scale(-1 1)"/></svg>
    <span class="label">WEDDING INVITATION</span><em>Our Wedding</em>
    <span class="names">성명준　이경주</span><span class="date">2027 · 03 · 13</span></span>`;
  cover.innerHTML=`<div class="mat"></div><div id="unseal">
    <span class="paper left">${print}</span><span class="paper right">${print.replaceAll('twig','twig2')}</span>
    <canvas id="silk" aria-hidden="true"></canvas>
    <button class="open-card" aria-label="리본을 풀고 청첩장 열기"><span class="hint">카드를 눌러 열어보세요</span></button>
    <button class="skip">바로 열기</button></div>`;
  const find=s=>cover.querySelector(s), silk=find('#silk'), panel=find('#unseal');
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const clean=new AbortController(), options={signal:clean.signal};
  let renderer,raf,closed=false;
  const materials=[],meshes=[];
  function finish(){
    if(closed)return;
    closed=true;
    cancelAnimationFrame(raf);
    clean.abort();
    cover.remove();
    for(const mesh of meshes)mesh.geometry.dispose();
    for(const mat of materials)mat.dispose();
    renderer?.dispose();
    renderer?.forceContextLoss();
    main.inert=false;main.tabIndex=-1;main.focus({preventScroll:true});
    document.dispatchEvent(new Event('invitation:opened'));
  }
  // Keep the invitation usable without WebGL and release its GPU resources on exit.
  if(!window.THREE)return;
  const gl=silk.getContext('webgl2',{alpha:true,antialias:true});
  if(!gl)return;
  renderer=new THREE.WebGLRenderer({canvas:silk,context:gl,alpha:true,antialias:true});
  renderer.setPixelRatio(Math.min(devicePixelRatio,2));
  const T=THREE,scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.1,1200);
  camera.position.z=600;
  const thread=new T.ShaderMaterial({
    side:T.DoubleSide,
    vertexShader:`
      varying vec3 N; varying vec2 tex; varying float height;
      void main(){
        N=normalMatrix*normal; tex=uv; height=position.z;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      varying vec3 N; varying vec2 tex; varying float height;
      void main(){
        vec3 n=normalize(N);
        vec3 light=normalize(vec3(-.44,.76,.62));
        float phase=tex.x*4.8+tex.y*6.;
        float braid=sin(phase)*.65+.35*sin(tex.x*5.3-tex.y*8.);
        float diffuse=max(0.,dot(n,light)+.12*braid);
        float highlight=pow(max(0.,dot(n,normalize(light+vec3(0.,0.,1.)))),19.);
        vec3 colour=mix(vec3(.48,.004,.038),vec3(.99,.048,.103),diffuse);
        colour+=vec3(.18,.19,.13)*highlight*(.72+.42*braid);
        colour+=vec3(.05,.013,.009)*braid;
        colour*=.87+.13*smoothstep(1.,8.,height);
        gl_FragColor=vec4(colour,1.);
      }`
  });
  materials.push(thread);
  const {sin,cos,PI}=Math;
  const mix=(a,b,k)=>a+(b-a)*k;
  function smooth(t,a,b){
    const u=Math.max(0,Math.min(1,(t-a)/(b-a)));
    return u*u*(3-2*u);
  }
  // Carry a circular cross-section along each bend without flipping at a turn.
  function cord(n,baseRadius){
    const radius=baseRadius*1.5;
    const m=16,geo=new T.PlaneGeometry(1,1,n,m);
    const mesh=new T.Mesh(geo,thread);
    mesh.frustumCulled=false;
    meshes.push(mesh);scene.add(mesh);
    const {position,normal,uv}=geo.attributes;
    const pts=Array.from({length:n+1},()=>new T.Vector3());
    const tangent=new T.Vector3(),a=new T.Vector3(),b=new T.Vector3();
    return (path,visible=true)=>{
      mesh.visible=visible;
      if(!visible)return;
      for(let i=0;i<=n;i++){
        const [x,y,z]=path(i/n);
        pts[i].set(x,-y,z);
      }
      a.set(0,0,1);
      let length=0;
      for(let i=0;i<=n;i++){
        const pt=pts[i];
        if(i)length+=pt.distanceTo(pts[i-1]);
        tangent.subVectors(pts[Math.min(n,i+1)],pts[Math.max(0,i-1)]).normalize();
        b.crossVectors(tangent,a).normalize();
        a.crossVectors(b,tangent).normalize();
        for(let j=0;j<=m;j++){
          const index=i+j*(n+1),angle=j*2*PI/m,c=cos(angle),s=sin(angle);
          const nx=c*a.x+s*b.x,ny=c*a.y+s*b.y,nz=c*a.z+s*b.z;
          position.setXYZ(index,pt.x+radius*nx,pt.y+radius*ny,pt.z+radius*nz);
          normal.setXYZ(index,nx,ny,nz);
          uv.setXY(index,length,angle);
        }
      }
      position.needsUpdate=normal.needsUpdate=uv.needsUpdate=true;
    };
  }
  function bezier(points,u){
    const q=u*(points.length-1)/3,k=Math.min(Math.floor(q),(points.length-4)/3);
    const t=q-k,v=1-t,j=k*3;
    return [0,1,2].map(d=>v*v*v*points[j][d]+3*v*v*t*points[j+1][d]+3*v*t*t*points[j+2][d]+t*t*t*points[j+3][d]);
  }
  const loops=[cord(112,2.62),cord(112,2.62)];
  const ends=[cord(112,2.6),cord(112,2.6)];
  const knot=cord(104,3.04),band=cord(184,2.48);
  // Mirror the curves about the knot, keeping the two release timings independent.
  const bow=[[0,-1,8],[14,-14,9],[38,-43,7],[59,-43,6],
    [79,-43,6],[85,-23,7],[69,-15,8],
    [53,-7,9],[21,-9,10],[0,0,11]];
  const tail=[[3,2,8],[17,10,7],[25,27,6],[30,44,5],
    [35,61,5],[42,78,5],[62,87,6]];
  const wrap=[[-9,2,7],[-6,2,13],[-7,-6,14],[-1,-5,14],
    [4,-4,13],[1,4,11],[-2,4,11],[-4,4,10],[-1,-4,8],[5,-3,9],
    [10,-2,11],[4,6,14],[0,3,14]];
  let w,cy,scale,start=null;
  function resize(){
    const width=panel.clientWidth,height=panel.clientHeight;
    scale=Math.min(width/342,height/582,1.85);
    cy=height*.492;w=width/scale;
    Object.assign(camera,{left:-w/2,right:w/2,top:cy/scale,bottom:(cy-height)/scale});
    camera.updateProjectionMatrix();
    renderer.setSize(width,height,false);
    draw(start===null?0:performance.now()-start);
  }
  function draw(t){
    const tug=smooth(t,0,610),release=smooth(t,520,1120);
    const travel=smooth(t,1010,1950),wave=smooth(t,1120,1560);
    const x=9*tug+10*release;
    const y=-3*tug+3*release;
    const half=w/2+55;
    const rippleAt=u=>wave*(27*sin(u*5.5+t*.005)+7*sin(u*8+t*.007));
    band(u=>{
      const v=u*2-1;
      return [v*half+(w+90)*travel,1.5+rippleAt(v)-travel*(90+v*35),2.6];
    });
    for(let i=0;i<2;i++){
      const feed=i?smooth(t,90,760):smooth(t,475,1160);
      const reach=1-feed,side=i?1:-1;
      loops[i](u=>{
        const [px,py,pz]=bezier(bow,u);
        return [x+side*px*reach,y+py*Math.pow(reach,.74)+side*sin(PI*u)*sin(feed*PI)*6,
          pz+sin(PI*u)*sin(feed*PI)*9];
      },reach>.025);
      ends[i](u=>{
        const [px,py,pz]=bezier(tail,u);
        const pull=i?smooth(t,0,865):smooth(t,420,1190);
        const align=i?smooth(t,290,885):smooth(t,715,1190);
        const extension=side*u*(half+30)*pull;
        const bend=sin(PI*u)*sin(PI*align)*9;
        return [x+side*px*(1-align)+extension,
          mix(y+py+bend,1.5+rippleAt(side*u),align),pz+feed*2];
      },t<(i?885:1190));
    }
    const loosen=smooth(t,940,1180);
    knot(u=>{
      const [px,py,pz]=bezier(wrap,u);
      return [x+px*(1-loosen),y+py*(1-loosen)+loosen*(1.5+rippleAt(0)),pz];
    },loosen<.98);
    renderer.render(scene,camera);
    const opening=smooth(t,1740,2810);
    find('.mat').style.opacity=1-smooth(t,1710,1940);
    find('.left').style.transform='rotateY('+(-105*opening)+'deg)';
    find('.right').style.transform='rotateY('+(105*opening)+'deg)';
  }
  function tick(now){
    if(closed)return;
    const elapsed=Math.max(0,now-start);
    if(elapsed>=2810)return finish();
    draw(elapsed);
    raf=requestAnimationFrame(tick);
  }
  find('.open-card').addEventListener('click',()=>{
    if(start!==null)return;
    if(reduce.matches)return finish();
    start=performance.now();
    cover.classList.add('opening');
    raf=requestAnimationFrame(tick);
  },options);
  find('.skip').addEventListener('click',finish,options);
  window.addEventListener('keydown',e=>{if(e.key==='Escape')finish()},options);
  window.addEventListener('resize',resize,options);
  silk.addEventListener('webglcontextlost',finish,options);
  document.body.append(cover);
  main.inert=true;
  try{resize()}catch(error){finish();console.error(error)}
})();
