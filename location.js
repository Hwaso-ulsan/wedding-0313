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
new IntersectionObserver(([entry],observer)=>{
  if(!entry.isIntersecting || !window.L) return;
  observer.disconnect();
  const point=[35.56156056,129.35537131];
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
