const copy = document.querySelector('#copy');
copy.onclick = async () => {
  const address = document.querySelector('address');
  try {
    await navigator.clipboard.writeText(address.textContent);
    copy.textContent='복사 완료';
    setTimeout(()=>copy.textContent='주소 복사',2200);
  } catch {
    const range=document.createRange();
    range.selectNodeContents(address);
    getSelection().removeAllRanges();
    getSelection().addRange(range);
    copy.textContent='선택한 주소를 복사해 주세요';
  }
};
const box=document.querySelector('#map');
const point=[35.56156056,129.35537131];
const kakaoJavaScriptKey='bec970b1233e48f314890f0bf9372af5';
function loadKakaoMap(){
  return new Promise((resolve,reject)=>{
    const sdk=document.createElement('script');
    const timer=setTimeout(reject,9000);
    sdk.src='https://dapi.kakao.com/v2/maps/sdk.js?autoload=false&appkey='+encodeURIComponent(kakaoJavaScriptKey);
    sdk.onerror=()=>{clearTimeout(timer);reject()};
    sdk.onload=()=>{
      if(!window.kakao?.maps?.load)return reject();
      kakao.maps.load(()=>{clearTimeout(timer);resolve(kakao.maps)});
    };
    document.head.append(sdk);
  });
}
function showKakaoMap(maps){
  const center=new maps.LatLng(...point);
  const map=new maps.Map(box,{center,level:3,scrollwheel:false,draggable:!matchMedia("(pointer: coarse)").matches});
  map.addControl(new maps.ZoomControl(),maps.ControlPosition.RIGHT);
  new maps.Marker({map,position:center,title:'W시티컨벤션 별관 7층 하우스가든홀'});
  const label=document.createElement('div');
  label.className='venue-label';
  label.textContent='하우스가든홀 · 별관 7층';
  label.style.cssText='background:white;color:#394125;padding:6px 10px;border:1px solid #85896c;border-radius:5px;font-size:13px;line-height:1.5;font-weight:600;transform:translateY(-46px)';
  new maps.CustomOverlay({map,position:center,content:label,yAnchor:1});
  new ResizeObserver(()=>{map.relayout();map.setCenter(center)}).observe(box);
}
new IntersectionObserver(async ([entry],observer)=>{
  if(!entry.isIntersecting)return;
  observer.disconnect();
  if(location.hostname==='hwaso-ulsan.github.io'){
    try{
      showKakaoMap(await loadKakaoMap());
      return;
    }catch{
      box.replaceChildren();
    }
  }
  if(!window.L){box.hidden=true;return}
  const map=L.map(box,{scrollWheelZoom:false,dragging:!L.Browser.mobile}).setView(point,16);
  const tiles=L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{
    maxZoom:19,attribution:'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
  });
  let loaded=false;
  tiles.on('tileload',()=>{loaded=true;box.hidden=false});
  tiles.on('load',()=>{if(!loaded)box.hidden=true});
  tiles.addTo(map);
  L.marker(point,{title:'W시티컨벤션 별관',icon:L.divIcon({className:'pin',iconSize:[24,24],iconAnchor:[12,24]})})
    .addTo(map).bindTooltip('하우스가든홀 · 별관 7층',{permanent:true,direction:'top',offset:[0,-27]});
  new ResizeObserver(()=>{if(!box.hidden)map.invalidateSize()}).observe(box);
},{rootMargin:'300px'}).observe(box);
