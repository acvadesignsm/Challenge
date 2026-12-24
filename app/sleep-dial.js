'use strict';

// 24-часовой круг ручной отметки: два независимых доступных маркера
(() => {
  const dial=document.querySelector('#sleep-dial');
  const inputs={start:document.querySelector('#sleep-start'),end:document.querySelector('#sleep-end')};
  const handles={start:document.querySelector('#sleep-start-handle'),end:document.querySelector('#sleep-end-handle')};
  const fullDay=document.querySelector('#sleep-full-day');
  let active='start';
  const time=value=>{const total=((value%1440)+1440)%1440;return `${String(Math.floor(total/60)).padStart(2,'0')}:${String(total%60).padStart(2,'0')}`;};
  const point=minutes=>{const angle=minutes/1440*Math.PI*2-Math.PI/2;return {x:160+124*Math.cos(angle),y:160+124*Math.sin(angle)};};
  function select(kind){active=kind;dial.dataset.active=kind;Object.entries(handles).forEach(([name,handle])=>handle.classList.toggle('is-selected',name===kind));}
  function sync(){
    const start=SleepLog.minutes(inputs.start.value),end=SleepLog.minutes(inputs.end.value);
    const total=SleepLog.duration(inputs.start.value,inputs.end.value,fullDay.checked);
    const equal=start!==null&&start===end;
    document.querySelector('#sleep-full-day-field').hidden=!equal;
    if(!equal)fullDay.checked=false;
    for(const [kind,input] of Object.entries(inputs)){
      const minutes=SleepLog.minutes(input.value);if(minutes===null)continue;
      const p=point(minutes);handles[kind].style.left=`${p.x/320*100}%`;handles[kind].style.top=`${p.y/320*100}%`;
      handles[kind].setAttribute('aria-valuenow',String(minutes));handles[kind].setAttribute('aria-valuetext',input.value);
    }
    const progress=document.querySelector('#sleep-ring-progress');
    progress.setAttribute('stroke-dasharray',`${total??0} 1440`);progress.setAttribute('transform',`rotate(${(start??0)/4-90} 160 160)`);
    const hours=total===null?null:Math.floor(total/60),minutes=total===null?0:total%60;
    document.querySelector('#sleep-duration').textContent=hours===null?'—':`${hours} ч${minutes?` ${minutes} мин`:''}`;
    document.querySelector('#sleep-hours').value=total===null?'':String(total/60);
    document.querySelector('#sleep-period-note').textContent=total===null?'Укажи оба времени':total===1440?'Полные сутки':start>end?'Через полночь':'В пределах дня';
  }
  document.addEventListener('sleep-entry-opened',event=>{
    const saved=event.detail.period,value=event.detail.hours;
    inputs.end.value=saved?.end || '07:00';
    inputs.start.value=saved?.start || (value===null?'23:00':time(420-Math.round(value*60)));
    fullDay.checked=saved?.fullDay===true || value===24;
    select('start');sync();document.querySelector('#sleep-close').focus({preventScroll:true});
  });
  for(const [kind,input] of Object.entries(inputs)){
    input.addEventListener('focus',()=>select(kind));
    input.addEventListener('input',()=>{fullDay.checked=false;sync();});
    handles[kind].addEventListener('focus',()=>select(kind));
    handles[kind].addEventListener('keydown',event=>{
      const value=SleepLog.minutes(input.value)??0;
      const step={ArrowRight:5,ArrowUp:5,ArrowLeft:-5,ArrowDown:-5,PageUp:60,PageDown:-60}[event.key];
      if(step!==undefined){event.preventDefault();input.value=time(value+step);fullDay.checked=false;sync();}
      else if(event.key==='Home'||event.key==='End'){event.preventDefault();input.value=event.key==='Home'?'00:00':'23:55';fullDay.checked=false;sync();}
    });
  }
  fullDay.addEventListener('change',sync);
  function coords(event){const rect=dial.getBoundingClientRect();return {x:(event.clientX-rect.left)/rect.width*320,y:(event.clientY-rect.top)/rect.height*320};}
  function setFromPointer(event){const p=coords(event);let fraction=(Math.atan2(p.y-160,p.x-160)+Math.PI/2)/(2*Math.PI);fraction=(fraction+1)%1;inputs[active].value=time(Math.round(fraction*1440/5)*5);fullDay.checked=false;sync();}
  dial.addEventListener('pointerdown',event=>{
    const marker=event.target.closest('[data-sleep-handle]');const p=coords(event);
    if(!marker && Math.abs(Math.hypot(p.x-160,p.y-160)-124)>25)return;
    event.preventDefault();
    if(marker)select(marker.dataset.sleepHandle);
    else{const a=point(SleepLog.minutes(inputs.start.value)??1380),b=point(SleepLog.minutes(inputs.end.value)??420);select(Math.hypot(p.x-a.x,p.y-a.y)<=Math.hypot(p.x-b.x,p.y-b.y)?'start':'end');setFromPointer(event);}
    handles[active].focus({preventScroll:true});dial.setPointerCapture(event.pointerId);
  });
  dial.addEventListener('pointermove',event=>{if(dial.hasPointerCapture(event.pointerId))setFromPointer(event);});
  dial.addEventListener('pointerup',event=>{if(dial.hasPointerCapture(event.pointerId))dial.releasePointerCapture(event.pointerId);});
  for(let i=0;i<96;i++){
    const angle=i/96*2*Math.PI-Math.PI/2;const inner=i%4===0?98:103;
    const line=document.createElementNS('http://www.w3.org/2000/svg','line');
    for(const [name,value] of Object.entries({x1:160+inner*Math.cos(angle),y1:160+inner*Math.sin(angle),x2:160+108*Math.cos(angle),y2:160+108*Math.sin(angle)}))line.setAttribute(name,String(value));
    document.querySelector('#sleep-dial-ticks').append(line);
  }
  for(let hour=0;hour<24;hour+=3){
    const angle=hour/24*2*Math.PI-Math.PI/2;const text=document.createElementNS('http://www.w3.org/2000/svg','text');text.setAttribute('x',String(160+83*Math.cos(angle)));text.setAttribute('y',String(160+83*Math.sin(angle)));text.textContent=String(hour);document.querySelector('#sleep-dial-labels').append(text);
  }
})();
