(()=>{
function makeRings(box){
 const T=THREE, canvas=box.querySelector('canvas'),renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true});
 renderer.setPixelRatio(Math.min(2.5,devicePixelRatio*1.5));
 const scene=new T.Scene(), camera=new T.OrthographicCamera(-3,3,3/1.65,-3/1.65,.1,50);camera.position.z=10;
 const vertexShader=`varying vec3 n,p;
 void main(){vec4 pos=modelViewMatrix*vec4(position,1.);p=pos.xyz;n=normalMatrix*normal;gl_Position=projectionMatrix*pos;}`;
 const gold=new T.ShaderMaterial({vertexShader,uniforms:{time:{value:0}},fragmentShader:`
 varying vec3 n,p;uniform float time;
 float strip(float v,float a,float b){return smoothstep(a-.045,a+.045,v)*(1.-smoothstep(b-.045,b+.045,v));}
 void main(){
 vec3 N=normalize(n),R=reflect(normalize(vec3(p.xy*.07,-1.)),N);
 float y=R.y+.13*R.x+.05*sin(time);
 vec3 c=mix(vec3(.49,.267,.09),vec3(.99,.82,.51),smoothstep(-1.,.6,y));
 c=mix(c,vec3(1.,.94,.78),.78*strip(y,-.82,-.46));
 c=mix(c,vec3(.27,.115,.035),.86*strip(y,-.27,-.12));
 c=mix(c,vec3(.98,.73,.34),strip(y,-.09,.16));
 c+=vec3(.19,.25,.32)*strip(y,.38,.7);
 float side=R.x+.22*R.z+.14*cos(time*.75);
 c*=1.-.61*strip(side,.48,.65)-.45*strip(side,-.78,-.67);
 c+=vec3(.55,.59,.66)*(strip(side,-.52,-.33)+strip(side,.75,.86))*.82;
 c+=.5*pow(max(0.,dot(R,normalize(vec3(-.4,.38,1.)))),30.);
 c+=vec3(.25,.19,.15)*pow(1.-abs(N.z),3.);
 gl_FragColor=vec4(c,1.);}`});
 const rings=[];
 for(const side of [-1,1]){
   const g=new T.Group();scene.add(g);rings.push(g);
   const profile=[];
   for(let i=0;i<=80;i++){
     const a=2*Math.PI*i/80, curve=x=>Math.sign(x)*Math.pow(Math.abs(x),.57);
     profile.push(new T.Vector2(1+.079*curve(Math.cos(a)),(side===1?.115:.155)*curve(Math.sin(a))));
   }
   const band=new T.Mesh(new T.LatheGeometry(profile,192),gold);band.rotation.x=Math.PI/2;g.add(band);
   for(const k of [-1,1]){
     const lip=new T.Mesh(new T.TorusGeometry(1.065,.009,8,180),gold);
     lip.position.z=k*(side===1?.077:.105);g.add(lip);
   }
 }
 const shadow=document.createElement('canvas');shadow.width=shadow.height=128;
 const ctx=shadow.getContext('2d'),grad=ctx.createRadialGradient(64,64,0,64,64,64);
 grad.addColorStop(0,'rgba(112,66,21,.38)');grad.addColorStop(1,'rgba(122,69,10,0)');ctx.fillStyle=grad;ctx.fillRect(0,0,128,128);
 const shadows=rings.map(()=>{const s=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(shadow),transparent:true,depthWrite:false}));s.scale.set(2.7,.32,1);scene.add(s);return s});
 const cord=new T.CatmullRomCurve3([[2.58,0,.45],[2.41,-.055,.65],[1.96,-.28,.88],[1.34,-.39,.87],[.89,-.18,.14],[.45,.09,-.82],[0,.18,-1.08],[-.51,.05,-.8],[-1,-.23,.15],[-1.55,-.34,.9],[-2.3,.04,.82],[-2.59,.39,.52],[-2.28,.52,.39],[-2.25,.16,.5],[-2.65,-.32,.62],[-3,-.48,.6]].map(a=>new T.Vector3(...a)));
 const silk=new T.Mesh(new T.TubeGeometry(cord,300,.026,12,false),new T.ShaderMaterial({vertexShader,fragmentShader:`varying vec3 n,p;void main(){float l=dot(normalize(n),normalize(vec3(-.2,.7,.75)));gl_FragColor=vec4(mix(vec3(.56,.035,.08),vec3(.99,.23,.24),.5+.5*l),1.);}`}));
 scene.add(silk);
 const shine=document.createElement('canvas');shine.width=shine.height=128;const pen=shine.getContext('2d');pen.translate(64,64);
 pen.fillStyle='white';pen.shadowColor='#fff7cc';pen.shadowBlur=9;pen.beginPath();for(let i=0;i<8;i++){let a=i*Math.PI/4,r=i%2?6:60;pen.lineTo(Math.cos(a)*r,Math.sin(a)*r)}pen.closePath();pen.fill();
 const star=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(shine),transparent:true,depthTest:false}));star.renderOrder=10;scene.add(star);
 const clamp=x=>Math.min(1,Math.max(0,x)),smooth=x=>clamp(x)**2*(3-2*clamp(x));
 function resize(){renderer.setSize(box.clientWidth,box.clientHeight,false)}
 resize();new ResizeObserver(resize).observe(box);
 return (f,t)=>{
   const progress=smooth(f/.82);
   rings.forEach((g,i)=>{
     let side=i?1:-1;
     g.position.set(side*(.63+1.25*(1-progress)),(i?-.05:.06)+.06*Math.sin(t+i),0);
     g.rotation.order='ZXY';
     g.rotation.set(side*(.83+.07*Math.sin(t+i)),side*(1-progress)*1.15,side*(.43+.065*Math.cos(t)));
     g.scale.setScalar(i?.936:1);
     shadows[i].position.set(g.position.x,-1.02,-2);
   });
   gold.uniforms.time.value=t;
   silk.geometry.setDrawRange(0,Math.floor(300*smooth((f-.2)/.8))*72);
   rings[1].updateMatrixWorld();star.position.copy(rings[1].localToWorld(new T.Vector3(.74,.77,.09)));
   star.scale.setScalar(.42*smooth((f-.76)/.24)*Math.pow(.5+.5*Math.cos(t*2.5),5));
   renderer.render(scene,camera);
 }
}

(()=>{
const main=document.querySelector('main'),box=document.querySelector('#jewel'),thread=document.querySelector('#thread');
const paths=[...thread.children], lengths=[],clamp=x=>Math.min(1,Math.max(0,x)),motion=matchMedia('(prefers-reduced-motion:reduce)');
let draw,raf=0,from,ring,across,date,limits;
function measure(){
  const base=main.getBoundingClientRect(),w=base.width;
  const rect=s=>document.querySelector(s).getBoundingClientRect();
  const j=box.getBoundingClientRect(),cx=w/2,unit=j.width/6;
  ring=j.top-base.top+j.height/2;
  across=rect('#letter').bottom-base.top;
  const b=rect('.heart'), x=b.left-base.left+b.width/2;
  date=b.top-base.top+b.height/2;
  const a=Math.min(w*.032,32),r=w-a,m=Math.max(a,cx-260),q=w-m;

  from=Math.max(160,ring-Math.min(610,innerHeight*.68));
  const exit=ring+unit*.48;
  const endX=cx+unit*2.58;
  const size=Math.min(1,b.width/39);
  thread.style.height=(date+40)+'px';
  const seg=[
   `M${w} ${from} C${r-20} ${from+62} ${r+16} ${ring-160} ${q} ${ring-80} S${endX+34} ${ring-9} ${endX} ${ring}`,
   `M${cx-3*unit} ${exit} C${cx-3*unit-46} ${exit+13} ${m} ${exit-14} ${m} ${exit+80} S${m+10} ${across-120} ${m} ${across-91}`,
   `M${m} ${across-91} C${m-12} ${across+44} ${cx-95} ${across-23} ${cx-20} ${across} c55 17 45 -31 16 -17 c-30 18 20 40 60 24 Q${q} ${across-37} ${q} ${across+70}`,
   `M${q} ${across+70} C${q} ${across+140} ${q+10} ${date-30} ${x+17*size} ${date-11*size}`,
   `M${x+17*size} ${date-11*size} c${-3*size} ${-10*size} ${-12*size} ${-10*size} ${-17*size} ${-2*size} c${-13*size} ${-17*size} ${-35*size} ${4*size} 0 ${32*size} Q${x+23*size} ${date+1*size} ${x+17*size} ${date-11*size}`
  ];
  paths.forEach((p,i)=>{p.setAttribute('d',seg[i]);lengths[i]=p.getTotalLength();p.style.strokeDasharray=lengths[i]+' '+lengths[i]});
  limits=[[from,ring-86],[ring+74,across-91],[across-91,across+70],[across+70,date-60],[date-60,date+35]];
  refresh();
}
function refresh(){
 if(!raf)raf=requestAnimationFrame(paint);
}
function paint(now){
 raf=0;
 const focus=innerHeight*.79-main.getBoundingClientRect().top;
 const fraction=(a,b)=>motion.matches?1:clamp((focus-a)/(b-a));
 paths.forEach((p,i)=>{
   let progress=fraction(...limits[i]);
   p.style.opacity=progress>0?1:0;
   p.style.strokeDashoffset=lengths[i]*(1-progress);
 });
 const f=fraction(ring-121,ring+74);
 const b=box.getBoundingClientRect();
 if(draw&&b.top<innerHeight&&b.bottom>0){
   draw(f,motion.matches?0:now*.00082);
   if(!motion.matches)refresh();
 }
}
function begin(){
 try{draw=makeRings(box)}catch(err){
  box.innerHTML='<svg viewBox="-180 -109 360 218" fill="none"><g stroke="#c7974d" stroke-width="11"><ellipse cx="-39" cy="0" rx="62" ry="43" transform="rotate(24 -39 0)"/><ellipse cx="39" cy="0" rx="62" ry="43" transform="rotate(-24 39 0)"/></g><path d="M155 0 Q104 34 55 0 T-62 0 T-180 29" stroke="#bd2638" stroke-width="3"/></svg>';
 }
 measure();new ResizeObserver(measure).observe(main);document.fonts.ready.then(measure);
 addEventListener('scroll',refresh,{passive:true});addEventListener('resize',measure);
 motion.addEventListener?.('change',refresh);
}
if(document.querySelector('#invitation-cover'))document.addEventListener('invitation:opened',begin,{once:true});else begin();
})();

})();
