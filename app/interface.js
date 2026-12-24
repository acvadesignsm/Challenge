'use strict';

// Вторая визуальная итерация: календарь расписания, круг времени, свой аудиофайл
let calendarMonth = new Date(new Date().getFullYear(),new Date().getMonth(),1);
function renderCalendar() {
  const grid = document.querySelector('#calendar-grid');
  if (!grid) return;
  const year = calendarMonth.getFullYear();
  const month = calendarMonth.getMonth();
  const first = (new Date(year,month,1).getDay()+6)%7;
  const length = new Date(year,month+1,0).getDate();
  const today = new Date();
  const colors = ['#fa9ad3','#84c9ff','#80d89f','#ffbe65','#c9aafa'];
  document.querySelector('#calendar-month').textContent = calendarMonth.toLocaleDateString('ru-RU',{month:'long',year:'numeric'});
  let html = '<span aria-hidden="true"></span>'.repeat(first);
  for(let day=1;day<=length;day++) {
    const weekday = (new Date(year,month,day).getDay()+6)%7;
    const scheduled = state.alarms.some(alarm=>alarm.enabled && alarm.days.includes(weekday));
    const isToday = today.getFullYear()===year && today.getMonth()===month && today.getDate()===day;
    const label = new Date(year,month,day).toLocaleDateString('ru-RU',{day:'numeric',month:'long',year:'numeric'});
    const date=SleepLog.dayKey(new Date(year,month,day));
    const hours=SleepLog.hours(date);const mood=SleepLog.mood(hours);
    html += `<button class="calendar-day ${scheduled?'scheduled':''} ${isToday?'today':''}" data-calendar-day="${day}" aria-label="${label}${scheduled?', подъём по расписанию':''}${hours!==null?`, сон ${hours} ч, ${mood.label}`:', сон не отмечен'}" ${isToday?'aria-current="date"':''}>${SleepLog.face(mood.id)}<span class="date-label">${day}</span>${scheduled?'<i class="schedule-dot" aria-hidden="true"></i>':''}</button>`;
  }
  grid.innerHTML=html;
}
document.addEventListener('alarms-updated',renderCalendar);
document.addEventListener('sleep-updated',renderCalendar);
document.querySelector('#month-prev').addEventListener('click',()=>{calendarMonth.setMonth(calendarMonth.getMonth()-1);renderCalendar();});
document.querySelector('#month-next').addEventListener('click',()=>{calendarMonth.setMonth(calendarMonth.getMonth()+1);renderCalendar();});
document.querySelector('#calendar-grid').addEventListener('click',event=>{
  const day=Number(event.target.closest('[data-calendar-day]')?.dataset.calendarDay);
  if(!day)return;
  SleepLog.open(SleepLog.dayKey(new Date(calendarMonth.getFullYear(),calendarMonth.getMonth(),day)));
});

const dial=document.querySelector('#time-dial');
const ARC = {cx:180, cy:222, radius:202, start:-146*Math.PI/180, end:-34*Math.PI/180};
const timeInput=document.querySelector('#alarm-time');
let dialPointerAngle=null;
function arcMinutes(angle){
  const step=Math.round((angle-ARC.start)/(ARC.end-ARC.start)*1440/5)*5;
  return ((step%1440)+1440)%1440;
}
function syncDial(){
  const [hours,minutes]=(timeInput.value||'07:30').split(':').map(Number);
  const value=hours*60+minutes;
  const fraction = value / 1439;
  const angle = ARC.start + fraction * (ARC.end - ARC.start);
  document.querySelector('#dial-handle').setAttribute('cx', String(ARC.cx + ARC.radius * Math.cos(angle)));
  document.querySelector('#dial-handle').setAttribute('cy', String(ARC.cy + ARC.radius * Math.sin(angle)));
  document.querySelector('#dial-progress').setAttribute('stroke-dasharray', `${fraction * 100} 100`);
  document.querySelector('#dial-progress').style.opacity=value===0?'0':'1';
  const character=document.querySelector('.editor-character');
  character.style.setProperty('--look-x',`${Math.cos(angle)*8}px`);
  character.style.setProperty('--look-y',`${Math.sin(angle)*8}px`);
  dial.setAttribute('aria-valuenow',String(value));
  dial.setAttribute('aria-valuemax','1439');
  dial.setAttribute('aria-valuetext',timeInput.value);
}
function setDialMinutes(value){
  const total=((value%1440)+1440)%1440;
  timeInput.value=`${String(Math.floor(total/60)).padStart(2,'0')}:${String(total%60).padStart(2,'0')}`;
  syncDial();
}
function setDialFromPointer(event){
  const rect=dial.getBoundingClientRect();
  const x = (event.clientX - rect.left) / rect.width * 360;
  const y = (event.clientY - rect.top) / rect.height * 240;
  let angle = Math.atan2(y - ARC.cy, x - ARC.cx);
  if(dialPointerAngle!==null){
    while(angle-dialPointerAngle>Math.PI)angle-=2*Math.PI;
    while(angle-dialPointerAngle<-Math.PI)angle+=2*Math.PI;
  }
  dialPointerAngle=angle;
  setDialMinutes(arcMinutes(angle));
}
dial.addEventListener('pointerdown',event=>{const rect=dial.getBoundingClientRect();const x=(event.clientX-rect.left)/rect.width*360-ARC.cx;const y=(event.clientY-rect.top)/rect.height*240-ARC.cy;if(Math.abs(Math.hypot(x,y)-ARC.radius)>27)return;dialPointerAngle=null;dial.setPointerCapture(event.pointerId);setDialFromPointer(event);});
dial.addEventListener('pointermove',event=>{if(dial.hasPointerCapture(event.pointerId))setDialFromPointer(event);});
dial.addEventListener('lostpointercapture',()=>{dialPointerAngle=null;dial.classList.remove('dragging');});
dial.addEventListener('pointerup',event=>{if(dial.hasPointerCapture(event.pointerId))dial.releasePointerCapture(event.pointerId);});
dial.addEventListener('keydown',event=>{
  const [h,m]=(timeInput.value||'07:30').split(':').map(Number);
  const steps={ArrowRight:5,ArrowUp:5,ArrowLeft:-5,ArrowDown:-5,PageUp:60,PageDown:-60};
  if(event.key in steps){event.preventDefault();setDialMinutes(h*60+m+steps[event.key]);}
  else if(event.key==='Home'){event.preventDefault();setDialMinutes(0);}
  else if(event.key==='End'){event.preventDefault();setDialMinutes(1435);}
});
timeInput.addEventListener('input',syncDial);
document.addEventListener('alarm-editor-opened',syncDial);

renderCalendar();syncDial();

for (let index = 0; index <= 48; index++) {
  const angle = ARC.start + index / 48 * (ARC.end - ARC.start);
  const outer = 188;
  const inner = index % 4 === 0 ? 177 : 182;
  const tick = document.createElementNS('http://www.w3.org/2000/svg', 'line');
  tick.setAttribute('x1', ARC.cx + inner * Math.cos(angle));
  tick.setAttribute('y1', ARC.cy + inner * Math.sin(angle));
  tick.setAttribute('x2', ARC.cx + outer * Math.cos(angle));
  tick.setAttribute('y2', ARC.cy + outer * Math.sin(angle));
  document.querySelector('#dial-ticks').append(tick);
}
if (location.hash === '#alarm') openEditor();
document.querySelector('.calendar-caption').textContent='Точка — есть будильник по расписанию. Нажми прошедший день, чтобы отметить сон';
document.querySelector('.calendar-card .field-hint').textContent='Эмоции — по твоим записям сна, без автоматического измерения';

