'use strict';

// Только этап и служебные поля в пределах текущей вкладки, без снимков
const MissionRecovery = (() => {
  const key = 'alarm-active-mission-v1';
  const stages = ['ringing','item','selfie'];
  function clear() { try { sessionStorage.removeItem(key); return true; } catch { return false; } }
  function save(session, deadline, mode) {
    if (!session || !stages.includes(session.stage)) return clear();
    const record = {version:1,scheduled:session.scheduled===true,liveCamera:session.liveCamera===true,id:session.id,stage:session.stage,itemId:session.item.id,alarmId:session.alarmId || null,deadline,cameraError:Boolean(session.cameraError),fallbackUsed:Boolean(session.fallbackUsed),mode};
    try { sessionStorage.setItem(key,JSON.stringify(record)); return true; } catch { return false; }
  }
  function decode(raw, items, now = Date.now()) {
    const record=JSON.parse(raw);
    if (!record || record.version!==1 || !stages.includes(record.stage) || typeof record.id!=='string' || !/^[a-zA-Z0-9-]{1,100}$/.test(record.id)) return null;
    const item=items.find(item=>item.id===record.itemId);
    if (!item || !Number.isSafeInteger(record.deadline) || record.deadline<0 || record.deadline>now+120000 || (record.stage!=='ringing' && record.deadline===0)) return null;
    return {
      session:{scheduled:record.scheduled===true,liveCamera:record.liveCamera===true,id:record.id,stage:record.stage,item,isDemoPhoto:false,cameraError:record.cameraError===true,fallbackUsed:record.fallbackUsed===true,alarmId:typeof record.alarmId==='string'?record.alarmId:undefined,audioResumed:record.stage!=='ringing' && record.deadline<=now},
      deadline:record.deadline,mode:['accept','reject','unavailable'].includes(record.mode)?record.mode:'accept'
    };
  }
  function load(items) {
    try {
      const raw=sessionStorage.getItem(key);
      if (!raw) return null;
      const value=decode(raw,items);
      if (!value) clear();
      return value;
    } catch { clear(); return null; }
  }
  return {save,load,clear,decode};
})();
