'use strict';
// Правила питомца без DOM: миграция, награды, рост и коллекция
const PetRules=(()=>{
  const stages=[{name:'Малыш',threshold:0,next:3},{name:'Подросший',threshold:3,next:14},{name:'Взрослый',threshold:14,next:null}];
  const collection=[
    {id:'flower',name:'Цветок рассвета',type:'wear',icon:'✿',days:1,hint:'1 успешный день'},
    {id:'bow',name:'Персиковый бантик',type:'wear',icon:'⋈',feeds:3,hint:'3 кормления'},
    {id:'glasses',name:'Солнечные очки',type:'wear',icon:'⌐',days:5,hint:'5 успешных дней'},
    {id:'headphones',name:'Наушники',type:'wear',icon:'♫',days:7,hint:'7 успешных дней'},
    {id:'hat',name:'Панама облаков',type:'wear',icon:'♧',feeds:14,hint:'Взрослая стадия'},
    {id:'stars',name:'Звёздная пыль',type:'effect',icon:'✦',days:3,hint:'3 успешных дня'},
    {id:'rays',name:'Солнечные лучи',type:'effect',icon:'☀',feeds:1,hint:'1 кормление'},
    {id:'sunrise',name:'Вечный рассвет',type:'sky',icon:'☼',days:7,hint:'7 успешных дней'},
    {id:'aurora',name:'Северное сияние',type:'sky',icon:'≈',feeds:14,hint:'Взрослая стадия'}
  ];
  const count=value=>Number.isSafeInteger(value)&&value>=0?value:0;
  function validDay(day){if(typeof day!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(day))return false;const d=new Date(day+'T12:00:00');return !Number.isNaN(+d)&&dayKey(d)===day;}
  function dayKey(date=new Date()){return `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')}`;}
  function name(value){return typeof value==='string'?Array.from(value.trim().replace(/\s+/g,' ')).slice(0,24).join(''):'';}
  function unlocked(pet){return collection.filter(item=>(item.days!==undefined?pet.rewardedDays.length>=item.days:pet.feedings>=item.feeds)).map(item=>item.id);}
  function normalize(value={}){
    const raw=value&&typeof value==='object'?value:{};
    const pet={food:count(raw.food),feedings:count(raw.feedings),rewardedDays:[...new Set((Array.isArray(raw.rewardedDays)?raw.rewardedDays:[]).filter(validDay))].sort(),name:name(raw.name)||'Солнышко',equipped:{wear:'none',effect:'none',sky:'auto'},motion:raw.motion!==false&&raw.motion!=='paused'};
    pet.unlocked=unlocked(pet);
    for(const type of ['wear','effect','sky']){const id=raw.equipped?.[type];if(collection.some(item=>item.id===id&&item.type===type)&&pet.unlocked.includes(id))pet.equipped[type]=id;}
    return pet;
  }
  function stage(pet){return pet.feedings>=14?2:pet.feedings>=3?1:0;}
  function reward(pet,day=dayKey()){
    if(!validDay(day)||pet.rewardedDays.includes(day))return {pet,added:false};
    return {pet:normalize({...pet,food:pet.food+1,rewardedDays:[...pet.rewardedDays,day]}),added:true};
  }
  function feed(pet){return pet.food?normalize({...pet,food:pet.food-1,feedings:pet.feedings+1}):pet;}
  function equip(pet,id){const item=collection.find(item=>item.id===id);if(!item||!unlocked(pet).includes(id))return pet;return normalize({...pet,equipped:{...pet.equipped,[item.type]:pet.equipped[item.type]===id?({wear:'none',effect:'none',sky:'auto'})[item.type]:id}});}
  function streak(pet,today=dayKey()){
    const days=new Set(pet.rewardedDays),date=new Date(today+'T12:00:00');if(!days.has(dayKey(date)))date.setDate(date.getDate()-1);
    let total=0;while(days.has(dayKey(date))){total++;date.setDate(date.getDate()-1);}return total;
  }
  function timeOfDay(date=new Date()){const h=date.getHours();return h>=5&&h<11?'morning':h>=11&&h<17?'day':h>=17&&h<22?'evening':'night';}
  return {stages,collection,normalize,stage,reward,feed,equip,streak,dayKey,name,unlocked,timeOfDay};
})();
