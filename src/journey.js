let model;
let pending=false;
let forced=false;
let initialised=false;

export function initJourney() {
  if(initialised)return;
  const section=document.querySelector('.journey');
  if(!section)return;
  initialised=true;
  const stage=section.querySelector('[data-home-model]');
  const toggle=section.querySelector('[data-home-render]');
  const caption=section.querySelector('[data-journey-caption]');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const small=matchMedia('(max-width: 880px), (pointer: coarse)');
  let scheduled=0;
  function sync(){
    scheduled=0;
    const rect=section.getBoundingClientRect();
    const scroll=Math.max(0,Math.min(1,-rect.top/Math.max(1,rect.height-section.firstElementChild.clientHeight)));
    section.style.setProperty('--journey',reduced.matches?0:scroll);
    caption.textContent=scroll>.42?'Approach · The Sandstone House':'Discover · The Sandstone House';
    if(!reduced.matches)model?.setProgress(scroll);
  }
  function onScroll(){
    if(!scheduled)scheduled=requestAnimationFrame(sync);
  }
  function restore(message){
    model?.destroy();
    model=undefined;
    stage.classList.remove('is-rendered');
    toggle.disabled=false;
    toggle.setAttribute('aria-pressed','false');
    toggle.textContent=message;
  }
  async function start(){
    if(model||pending)return;
    pending=true;
    toggle.disabled=true;
    toggle.textContent='Loading 3D…';
    try{
      const {mountResidence}=await import('./architecture.js');
      model=mountResidence(stage,{home:true});
      stage.classList.add('is-rendered');
      toggle.setAttribute('aria-pressed','true');
      toggle.disabled=false;
      toggle.textContent='Show photograph';
      sync();
    }catch{
      restore('3D unavailable');
      toggle.disabled=true;
    }finally{
      pending=false;
    }
  }
  toggle.addEventListener('click',()=>{
    forced=true;
    if(model)restore('Enter 3D view');
    else start();
  });
  stage.addEventListener('estate-webgl-lost',()=>{restore('3D unavailable');toggle.disabled=true;});
  addEventListener('scroll',onScroll,{passive:true});
  sync();
  const observer=new IntersectionObserver(([entry])=>{
    if(entry.isIntersecting&&!reduced.matches&&!small.matches&&!navigator.connection?.saveData){
      const ready=()=>{if(!forced&&section.getBoundingClientRect().bottom>0)start();};
      if('requestIdleCallback' in window)requestIdleCallback(ready,{timeout:2200});
      else setTimeout(ready,900);
      observer.disconnect();
    }
  });
  observer.observe(stage);
}
