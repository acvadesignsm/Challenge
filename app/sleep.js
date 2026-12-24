'use strict';

// Записи пользователя, без вывода сна из активности телефона
const SleepLog = (() => {
  const key='alarm-sleep-log-v1';
  const dayKey=date=>`${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')}`;
  const dateFromKey=value=>new Date(`${value}T12:00:00`);
  function validDay(value){return typeof value==='string' && /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(dateFromKey(value).getTime()) && dayKey(dateFromKey(value))===value && value<=dayKey(new Date());}
  function minutes(time){return typeof time==='string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(time)?Number(time.slice(0,2))*60+Number(time.slice(3)):null;}
  function duration(start,end,fullDay=false){const a=minutes(start),b=minutes(end);return a===null||b===null?null:a===b&&fullDay?1440:(b-a+1440)%1440;}
  function validRecord(value){
    if(typeof value==='number')return Number.isFinite(value)&&value>=0&&value<=24;
    if(!value || typeof value!=='object' || typeof value.hours!=='number' || !Number.isFinite(value.hours))return false;
    if(value.fullDay===true && value.start!==value.end)return false;
    const total=duration(value.start,value.end,value.fullDay===true);
    return total!==null && Math.abs(Math.round(total/60*100)/100-value.hours)<.001;
  }
  let records={};
  try {const raw=JSON.parse(localStorage.getItem(key)||'{}');if(raw && typeof raw==='object' && !Array.isArray(raw))for(const [date,value] of Object.entries(raw)){if(validDay(date) && validRecord(value))records[date]=value;}}catch{}
  const hours=date=>Object.hasOwn(records,date)?typeof records[date]==='number'?records[date]:records[date].hours:null;
  const period=date=>Object.hasOwn(records,date)&&typeof records[date]==='object'?records[date]:null;
  function mood(value){
    if(value===null)return {id:'unknown',label:'сон не отмечен'};
    if(value>=7 && value<=9)return {id:'happy',label:'радостный'};
    if(value>=6)return {id:'calm',label:'спокойный'};
    if(value>=4)return {id:'tired',label:'уставший'};
    return {id:'angry',label:'сердитый'};
  }
  function face(id){return `<span class="sleep-face mood-${id}" aria-hidden="true"><i class="sleep-eye"></i><i class="sleep-eye"></i><i class="sleep-mouth"></i><i class="sleep-brows"></i></span>`;}
  function weekDates(){const first=new Date();first.setHours(12,0,0,0);first.setDate(first.getDate()-(first.getDay()+6)%7);return Array.from({length:7},(_,i)=>{const date=new Date(first);date.setDate(first.getDate()+i);return date;});}
  function render(){
    const dates=weekDates();const today=dayKey(new Date());const grid=document.querySelector('#week-grid');
    if(grid){
      document.querySelector('#week-range').textContent=`${dates[0].getDate()}–${dates[6].toLocaleDateString('ru-RU',{day:'numeric',month:'short'})}`;
      grid.innerHTML=dates.map((date,index)=>{const key=dayKey(date),value=hours(key),emotion=mood(value);return `<button type="button" class="week-day ${key===today?'is-today':''}" data-sleep-day="${key}" aria-label="${date.toLocaleDateString('ru-RU',{day:'numeric',month:'long'})}, ${value===null?'сон не отмечен':`${value} ч, ${emotion.label}`}" ${key===today?'aria-current="date"':''}><span class="week-name">${dayNames[index]}</span>${face(emotion.id)}<strong>${date.getDate()}</strong><span class="week-hours">${value===null?'—':`${value.toLocaleString('ru-RU')} ч`}</span></button>`;}).join('');
    }
    const content=document.querySelector('#sleep-stats-content');
    if(content){const values=dates.map(date=>hours(dayKey(date))).filter(value=>value!==null);content.innerHTML=values.length?`<div class="sleep-metrics"><div><span>Средний сон</span><strong>${(values.reduce((sum,value)=>sum+value,0)/values.length).toLocaleString('ru-RU',{maximumFractionDigits:1})}<small> ч</small></strong></div><div><span>Отмечено утр</span><strong>${values.length}<small> / 7</small></strong></div></div><p class="stats-explanation">Текущая неделя · данные введены вручную</p>`:'<div class="sleep-empty"><span aria-hidden="true">☾</span><h3>У каждого утра своя история</h3><p>Отметь, сколько спал — здесь появится статистика за текущую неделю</p></div>';
      content.insertAdjacentHTML('beforeend',`<div class="mood-legend">${[['happy','7–9 ч'],['calm','6–<7 или >9 ч'],['tired','4–<6 ч'],['angry','<4 ч']].map(([id,label])=>`<div>${face(id)}<span>${label}</span></div>`).join('')}</div><p class="stats-explanation">Условные эмоции по выбранной шкале, не оценка здоровья</p>`);
    }
  }
  const dialog=document.querySelector('#sleep-entry');
  function open(date=dayKey(new Date())){
    if(!validDay(date)){toast('Будущий день ещё не наступил. Отметь сон утром');return;}
    document.querySelector('#sleep-date').max=dayKey(new Date());document.querySelector('#sleep-date').value=date;
    document.querySelector('#sleep-error').textContent='';document.querySelectorAll('#sleep-form [aria-invalid]').forEach(control=>{control.removeAttribute('aria-invalid');control.removeAttribute('aria-describedby');});dialog.showModal();document.dispatchEvent(new CustomEvent('sleep-entry-opened',{detail:{date,hours:hours(date),period:period(date)}}));
  }
  document.querySelector('#sleep-close').addEventListener('click',()=>dialog.close());
  document.querySelector('#sleep-date').addEventListener('change',event=>{const date=event.target.value;document.dispatchEvent(new CustomEvent('sleep-entry-opened',{detail:{date,hours:hours(date),period:period(date)}}));});
  document.querySelector('#sleep-form').addEventListener('submit',event=>{
    event.preventDefault();const date=document.querySelector('#sleep-date').value;
    const start=document.querySelector('#sleep-start').value,end=document.querySelector('#sleep-end').value,fullDay=document.querySelector('#sleep-full-day').checked;
    const total=duration(start,end,fullDay);
    const error=!validDay(date)?'Выбери прошедшее или сегодняшнее утро':total===null?'Укажи время, когда лёг и когда встал':'';
    if(error){document.querySelector('#sleep-error').textContent=error;toast(error,'error');const control=document.querySelector(!validDay(date)?'#sleep-date':!start?'#sleep-start':'#sleep-end');control.setAttribute('aria-invalid','true');control.setAttribute('aria-describedby','sleep-error');control.focus();return;}
    const next={...records,[date]:{hours:Math.round(total/60*100)/100,start,end,fullDay:total===1440}};
    try{localStorage.setItem(key,JSON.stringify(next));}catch{const message='Не удалось сохранить отметку. Проверь доступное место в браузере';document.querySelector('#sleep-error').textContent=message;toast(message,'error');return;}
    records=next;dialog.close();render();document.dispatchEvent(new Event('sleep-updated'));toast('Отметка сна сохранена');
  });
  return {dayKey,hours,period,mood,face,render,open,weekDates,validDay,minutes,duration,validRecord};
})();
