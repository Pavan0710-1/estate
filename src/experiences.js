import { floors, palettes } from './residence-data.js';
import { e, icon, image } from './ui.js';

const button=(attr,label,pressed)=>`<button type="button" class="button outline" ${attr}${pressed===undefined?'':` aria-pressed="${pressed}"`}>${label}</button>`;
const select=(name,label,options)=>`<label>${label}<select name="${name}">${options.map(([id,text])=>`<option value="${id}">${text}</option>`).join('')}</select></label>`;

function planRooms(index,active=0) {
  const {rooms}=floors[index];
  return `<svg viewBox="0 0 120 60" preserveAspectRatio="none" aria-hidden="true" class="plan-lines">
    ${rooms.map(r=>`<rect x="${r.x*10}" y="${r.z*10}" width="${r.w*10}" height="${r.d*10}"/>`).join('')}
    <path d="M5 4h55M64 4h51M5 57h110M2 5v50M118 5v31"/><path class="plan-glazing" d="M5 5h60m5 0h43"/>
    </svg>${rooms.map((r,i)=>`<button type="button" data-measured-room="${i}" style="--left:${r.x/12*100}%;--top:${r.z/6*100}%;--width:${r.w/12*100}%;--height:${r.d/6*100}%" aria-pressed="${i===active}">${r.name}</button>`).join('')}`;
}
function roomInfo(room){
  return `<div><strong>${room.name} · ${room.w.toFixed(1)} × ${room.d.toFixed(1)} m</strong><p>${room.feature}</p></div>${image(room.photo,'Concept photograph for '+room.name)}`;
}
export function measuredPlan({embedded=false}={}){
  return `<div class="measured-plan" data-floor="0" data-scale="1"><div class="experience-controls"><div>${floors.map(({name},i)=>button(`data-floor-plan="${i}"`,name,i===0)).join('')}</div><div>${button('data-plan-zoom=".8" aria-label="Zoom out floor plan"','−')}${button('data-plan-zoom="1.25" aria-label="Zoom in floor plan"','+')}${button('data-plan-zoom="0"','Reset view')}</div></div>
    <div class="measured-scroll" tabindex="0" aria-label="Measured floor plan, scroll to pan when zoomed"><div class="measured-canvas">${planRooms(0)}</div></div>
    <div class="room-info" role="status">${roomInfo(floors[0].rooms[0])}</div><p class="caption">Concept dimensions for the 3D pavilion. Zoom, then scroll to pan. The pavilion illustrates part of the fictional listing.</p>
    ${embedded?'':button('data-residence data-property="the-sandstone-house"','Switch to 3D')}</div>`;
}
export function planClick(target){
  const plan=target.closest('.measured-plan');
  if(!plan)return;
  const d=target.dataset;
  if(d.floorPlan!==undefined){
    plan.dataset.floor=d.floorPlan;
    plan.querySelectorAll('[data-floor-plan]').forEach(b=>b.setAttribute('aria-pressed',b===target));
    plan.querySelector('.measured-canvas').innerHTML=planRooms(Number(d.floorPlan));
    plan.querySelector('.room-info').innerHTML=roomInfo(floors[Number(d.floorPlan)].rooms[0]);
  }
  if(d.measuredRoom!==undefined){
    plan.querySelectorAll('[data-measured-room]').forEach(b=>b.setAttribute('aria-pressed',b===target));
    plan.querySelector('.room-info').innerHTML=roomInfo(floors[Number(plan.dataset.floor)].rooms[Number(d.measuredRoom)]);
  }
  if(d.planZoom!==undefined){
    const scale=Number(d.planZoom)?Math.min(2.5,Math.max(1,Number(plan.dataset.scale)*Number(d.planZoom))):1;
    plan.dataset.scale=scale;
    plan.querySelector('.measured-canvas').style.width=(scale*100)+'%';
    if(scale===1)plan.querySelector('.measured-scroll').scrollTo(0,0);
  }
}
const styles={
  warm:{floor:'oak',wall:'lime',cabinet:'wood',island:'cream',light:'day'},
  coastal:{floor:'stone',wall:'chalk',cabinet:'wood',island:'grey',light:'day'},
  evening:{floor:'dark',wall:'olive',cabinet:'ink',island:'bronze',light:'night'},
};

export function residenceMarkup(studio){
  return `<h2>${studio?'Make It Yours':'Explore the Residence'}</h2>
    <p class="caption">An original architectural concept for The Sandstone House. Materials and dimensions illustrate the pavilion.</p>
    <div class="experience-controls residence-tabs">${button('data-res-tab="model"','3D residence',!studio)}${button('data-res-tab="plan"','Floor plans',false)}${button('data-res-tab="studio"','Make It Yours',studio)}</div>
    <div class="residence-view">
      <div class="residence-stage" role="group" aria-label="Concept architectural rendering"><div class="residence-fallback">${image('sandstone-editorial','Photographic concept of the sandstone residence')}<p class="caption" data-3d-message>Loading the interactive residence…</p></div></div>
      <div class="experience-controls residence-navigation"><div>${['Arrival','Terrace','Garden'].map((name,i)=>button(`data-res-view="${i}"`,name,i===0)).join('')}
      ${button('data-res-zoom="1.25" aria-label="Zoom out model"','−')}${button('data-res-zoom=".8" aria-label="Zoom in model"','+')}</div>
      <div>${button('data-res-mode="day"','Day',true)}${button('data-res-mode="night"','Night',false)}${button('data-res-explode','Explode floors',false)}</div></div>
      <div class="residence-details">
        ${select('level','Model floors',[['-1','All floors'],...floors.map(({name},i)=>[i,name])])}
        ${select('hotspot','Architectural hotspot',[['','Select a room'],...floors.flatMap((level,f)=>level.rooms.map((r,i)=>[`${f}:${i}`,r.name]))])}
        <p role="status" data-hotspot-detail>Drag the model to orbit. Choose a room to inspect its layout and finishes.</p>
      </div>
    </div>
    <div class="residence-plan" hidden>${measuredPlan({embedded:true})}</div>
    <div class="residence-studio" ${studio?'':'hidden'}>
      <p>Test conceptual finishes on the pavilion. These visualisations are design studies and carry no renovation quotation.</p>
      <div class="studio-controls">
      ${select('preset','Interior style',[['warm','Quiet modernism'],['coastal','Light coastal'],['evening','Evening retreat'],['custom','Custom palette']])}
      ${Object.entries({floor:'Flooring',wall:'Wall colour',cabinet:'Cabinetry',island:'Kitchen island'}).map(([key,label])=>select(key,label,palettes[key])).join('')}
      ${select('light','Lighting atmosphere',[['day','Daylight'],['night','Evening light']])}
      </div><div class="experience-controls">${button('data-res-remember','Store current palette')}${button('data-res-restore disabled','View stored palette')}</div>
      <p class="caption" data-studio-status role="status"></p>
    </div>`;
}

export function connectResidence(root, model, studio, {loading=false,active=studio?'studio':'model'}={}){
  const view=root.querySelector('.residence-view');
  const plan=root.querySelector('.residence-plan');
  const panel=root.querySelector('.residence-studio');
  const selects=Object.fromEntries([...panel.querySelectorAll('select')].map(node=>[node.name,node]));
  const level=root.querySelector('select[name=level]');
  const hotspot=root.querySelector('select[name=hotspot]');
  const status=panel.querySelector('[data-studio-status]');
  const explode=root.querySelector('[data-res-explode]');
  let palette={...styles.warm};
  let stored;
  const press=(group,node)=>group.forEach(b=>b.setAttribute('aria-pressed',b===node));
  function illumination(light){
    palette.light=light;
    selects.light.value=light;
    press(root.querySelectorAll('[data-res-mode]'),root.querySelector(`[data-res-mode="${light}"]`));
    model?.mode(light==='night');
  }
  function apply(choices){
    for(const [key,value] of Object.entries(choices)){
      selects[key].value=value;
      if(key==='light')illumination(value);
      else model?.finish(key,value);
    }
    palette={...choices};
    selects.preset.value=Object.keys(styles).find(key=>Object.entries(styles[key]).every(([surface,value])=>choices[surface]===value))||'custom';
  }
  function tab(key){
    view.hidden=key==='plan';
    plan.hidden=key!=='plan';
    panel.hidden=key!=='studio';
    press(root.querySelectorAll('[data-res-tab]'),root.querySelector(`[data-res-tab="${key}"]`));
    if(key==='studio'){
      level.value='0';
      model?.selectFloor(0);
      model?.focusRoom(floors[0].rooms[1],0);
    }
  }
  function click(event){
    const item=event.target.closest('button');
    if(!item)return;
    const d=item.dataset;
    if(d.resTab)tab(d.resTab);
    if(d.resZoom)model?.zoom(Number(d.resZoom));
    if(d.resMode)illumination(d.resMode);
    if(d.resView!==undefined){
      model?.view(Number(d.resView));
      press(root.querySelectorAll('[data-res-view]'),item);
    }
    if('resExplode' in d){
      const expanded=explode.getAttribute('aria-pressed')==='true';
      explode.setAttribute('aria-pressed',String(!expanded));
      if(!expanded){level.value='-1';model?.selectFloor(-1);}
      model?.explode(!expanded);
    }
    if('resRemember' in d){
      stored={...palette};
      root.querySelector('[data-res-restore]').disabled=false;
      status.textContent='Palette stored for comparison.';
    }
    if('resRestore' in d&&stored){
      const before={...palette};
      apply(stored);
      stored=before;
      status.textContent='Showing the alternate palette. Select View stored palette to switch back.';
    }
  }
  function change(event){
    const {name,value}=event.target;
    if(event.target===level){
      model?.selectFloor(Number(value));
      hotspot.value='';
      return;
    }
    if(event.target===hotspot&&value){
      const [i,j]=value.split(':').map(Number);
      level.value=String(i);
      model?.selectFloor(i);
      model?.focusRoom(floors[i].rooms[j],i);
      root.querySelector('[data-hotspot-detail]').textContent=floors[i].rooms[j].feature;
      return;
    }
    if(event.target===selects.preset&&styles[value])apply(styles[value]);
    else if(event.target===selects.light)illumination(value);
    else if(Object.hasOwn(palettes,name)){
      palette[name]=value;
      selects.preset.value='custom';
      model?.finish(name,value);
    }
  }
  root.addEventListener('click',click);
  root.addEventListener('change',change);
  tab(active);
  if(model){
    root.querySelector('.residence-navigation').hidden=false;
    root.querySelector('.residence-details').hidden=false;
    panel.querySelectorAll('select, button:not([data-res-restore])').forEach(control=>{control.disabled=false;});
  }else{
    root.querySelector('.residence-navigation').hidden=true;
    root.querySelector('.residence-details').hidden=true;
    if(!loading)root.querySelector('[data-3d-message]').textContent='Interactive 3D is unavailable here. The floor plans and reference photograph are available.';
    panel.querySelectorAll('button, select').forEach(control=>{control.disabled=true;});
  }
  return ()=>{
    root.removeEventListener('click',click);
    root.removeEventListener('change',change);
    model?.destroy();
  };
}
