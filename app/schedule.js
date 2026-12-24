'use strict';

// Только открытая страница: это не системный будильник iOS
const AlarmSchedule=(()=>{
  function due(alarms,from,to){
    if(!Number.isFinite(from)||!Number.isFinite(to)||to<=from)return [];
    const start=Math.max(from,to-60000),today=new Date(to),result=[];
    for(const alarm of alarms){
      if(!alarm.enabled||!alarm.items?.length||!/^([01]\d|2[0-3]):[0-5]\d$/.test(alarm.time)||!Array.isArray(alarm.days))continue;
      for(const offset of [-1,0]){
        const at=new Date(today);at.setDate(at.getDate()+offset);const [h,m]=alarm.time.split(':').map(Number);at.setHours(h,m,0,0);
        if(+at>start && +at<=to && alarm.days.includes((at.getDay()+6)%7))result.push({alarm,at:+at,key:`${alarm.id}:${at.getFullYear()}-${at.getMonth()+1}-${at.getDate()}`});
      }
    }
    return result.sort((a,b)=>a.at-b.at);
  }
  return {due};
})();
if(typeof document!=='undefined')(()=>{
  const key='alarm-fired-v1';let fired=new Set(),last=Date.now()-1000;
  try{const values=JSON.parse(localStorage.getItem(key)||'[]');if(Array.isArray(values))fired=new Set(values.filter(v=>typeof v==='string').slice(-100));}catch{}
  function tick(){
    const now=Date.now();
    if(document.hidden||session||!$('#editor').hidden||document.querySelector('dialog[open]'))return;
    const entry=AlarmSchedule.due(state.alarms,last,now).find(entry=>!fired.has(entry.key));last=now;
    if(!entry)return;
    startMorning(entry.alarm,{scheduled:true});fired.add(entry.key);
    try{localStorage.setItem(key,JSON.stringify([...fired].slice(-100)));}catch{}
  }
  setInterval(tick,500);document.addEventListener('visibilitychange',tick);
  $('#schedule-sound-check').addEventListener('click',()=>{if(!$('#music-audio').paused){$('#music-play').click();return;}AlarmAudio.configure(state.audio);AlarmAudio.arm();$('#music-play').click();toast('Прослушивание включено. При сворачивании браузера звонок не гарантируется');});
})();
