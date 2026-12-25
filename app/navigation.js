'use strict';

// Реальные разделы приложения, без повторных копий карточек и обработчиков
(() => {
  const main=document.querySelector('#main-content');
  document.querySelector('.topbar').hidden=true;
  const createView=(id,title)=>{
    const view=document.createElement('section');view.className='app-view';view.id=`view-${id}`;view.dataset.view=id;
    view.setAttribute('aria-labelledby',`view-title-${id}`);
    const heading=document.createElement('h1');heading.id=`view-title-${id}`;heading.tabIndex=-1;heading.textContent=title;view.append(heading);main.append(view);return view;
  };
  const home=createView('alarms','Будильники');
  home.append(document.querySelector('.alarm-panel'),document.querySelector('.saved-section'));
  const demo=document.createElement('aside');demo.className='demo-entry';
  demo.innerHTML='<div><strong>Проверить утро без ожидания</strong><p>Деморежим: два задания без камеры, звук настоящий</p></div><button id="demo-start" class="secondary" type="button">Попробовать демо</button>';
  const scheduleNote=document.createElement('aside');scheduleNote.className='schedule-note';scheduleNote.innerHTML='<strong>Проверка звонка в браузере</strong><p>По времени звонит, пока эта страница открыта на экране. Блокировка телефона и закрытый браузер пока не поддерживаются</p><button id="schedule-sound-check" class="text-button" type="button">Проверить звук</button>';
  const plan=createView('plan','Сон и подъёмы');plan.append(document.querySelector('.calendar-card'));
  const stats=document.createElement('section');stats.className='sleep-stats';stats.setAttribute('aria-labelledby','sleep-stats-title');
  stats.innerHTML='<div class="section-heading"><h2 id="sleep-stats-title">Как прошла неделя</h2><button id="sleep-add" type="button" class="text-button">Отметить сон ＋</button></div><div id="sleep-stats-content"></div><p class="stats-note">Только твои отметки — телефон пока не измеряет сон</p>';
  plan.append(stats);
  document.querySelector('#melody-content').append(document.querySelector('.music-card'));
  const pet=createView('pet','Питомец');pet.append(document.querySelector('.pet-card'));
  const help=createView('help','Чем помочь?');
  const helpTools=document.createElement('div');helpTools.id='help-tools';helpTools.className='help-tools';help.append(helpTools);
  helpTools.append(document.querySelector('#tour'),document.querySelector('#photos-open'),scheduleNote,demo);
  document.querySelector('.routine-card').remove();document.querySelector('.prototype-note').remove();
  const guide=document.createElement('button');guide.type='button';guide.className='secondary';guide.textContent='Пройти обучение';guide.addEventListener('click',()=>openOnboarding());helpTools.prepend(guide);
  document.querySelector('.intro').remove();document.querySelector('.dashboard').remove();main.querySelector('footer').remove();
  const nav=document.createElement('nav');nav.className='bottom-nav';nav.setAttribute('aria-label','Разделы приложения');
  const routes=['alarms','plan','pet','help'];
  const tabs=[['plan','Мой сон','M4 5h16v16H4ZM8 3v4m8-4v4M4 10h16M8 14h2m4 0h2m-8 3h2'],['alarms','Будильники','M6 3 3 6m15-3 3 3M5 19l-2 2m16-2 2 2M12 8v5l3 2M21 13a9 9 0 1 1-18 0 9 9 0 0 1 18 0'],['pet','Питомец','M6 18c-6 0-5-8 0-8-1-6 7-8 10-3 6-1 9 7 4 10-2 5-10 5-14 1M9 12v1m6-1v1']];
  const helpLink=document.createElement('a');helpLink.className='help-shortcut';helpLink.href='#help';helpLink.setAttribute('aria-label','Открыть помощь');helpLink.innerHTML=UIIcons.render('help');document.querySelector('.shell').prepend(helpLink);
  nav.innerHTML=tabs.map(([id,label,path])=>`<a href="#${id}" data-view-target="${id}" aria-controls="view-${id}">${UIIcons.render(({plan:'calendar',alarms:'alarm',pet:'pet'})[id])}<span>${label}</span></a>`).join('');document.body.append(nav);
  function showView(id, focus=true, updateURL=true) {
    if(updateURL && location.hash!==`#${id}`)history.pushState(null,'',`#${id}`);
    document.querySelectorAll('.app-view').forEach(view=>view.hidden=view.dataset.view!==id);
    nav.querySelectorAll('[data-view-target]').forEach(button=>{if(button.dataset.viewTarget===id)button.setAttribute('aria-current','page');else button.removeAttribute('aria-current');});
    AlarmAudio.stopPreview();window.scrollTo(0,0);
    if (focus) {const title=id==='pet'?document.querySelector('#pet-title'):document.querySelector(`#view-title-${id}`);title.setAttribute('tabindex','-1');title.focus({preventScroll:true});}
    if (id === 'plan') SleepLog.render();
    document.dispatchEvent(new CustomEvent('view-changed',{detail:{id}}));
  }
  nav.addEventListener('click',async event=>{
    const link=event.target.closest('[data-view-target]');if(!link || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button!==0)return;
    event.preventDefault();if(!document.querySelector('#editor').hidden && !await requestCloseEditor())return;showView(link.dataset.viewTarget);
  });
  // Keep keyboard-focused controls above the floating navigation
  document.addEventListener('focusin',event=>{const target=event.target;if(!(target instanceof HTMLElement)||target.closest('dialog,.bottom-nav')||!target.matches('button,a,input,select,summary'))return;requestAnimationFrame(()=>{if(!target.isConnected||(!target.matches(':focus-visible')&&!target.matches('input,select,textarea')))return;const rect=target.getBoundingClientRect(),navTop=nav.getBoundingClientRect().top;if(rect.bottom>navTop-16)target.scrollIntoView({block:'center',behavior:'auto'});});});
  let routing=false;
  async function routeFromURL(){
    if(routing || location.hash==='#main-content' || location.hash==='#editor')return;
    routing=true;
    try{
      if(location.hash==='#alarm'){if(document.querySelector('#editor').hidden)openEditor();showView('alarms',false,false);return;}
      const targetHash=location.hash;const id=routes.includes(targetHash.slice(1))?targetHash.slice(1):'alarms';
      if(!document.querySelector('#editor').hidden){
        history.replaceState(null,'','#alarm');
        if(!await requestCloseEditor())return;
        history.replaceState(null,'',targetHash||location.pathname+location.search);
      }
      showView(id,true,false);
    }finally{routing=false;}
  }
  window.addEventListener('hashchange',routeFromURL);
  document.querySelector('#help-open').addEventListener('click',()=>openOnboarding());
  document.querySelector('#sleep-add').addEventListener('click',()=>SleepLog.open());
  document.querySelector('#demo-start').addEventListener('click',()=>startMorning());
  document.querySelector('.brand').addEventListener('click',event=>{event.preventDefault();showView('alarms');});
  document.addEventListener('alarm-editor-opened',()=>showView('alarms',false,false));
  const permissionCard=document.querySelector('.permission-card');
  document.querySelector('#onboarding-permissions').append(permissionCard);
  permissionCard.querySelector('strong').textContent='Камера для двух утренних снимков';
  permissionCard.querySelector('p').textContent='Включи камеру для двух утренних снимков. Фото остаются на устройстве, микрофон не нужен';
  const cameraSettings=document.createElement('button');cameraSettings.type='button';cameraSettings.className='secondary';cameraSettings.textContent='Доступ к камере';cameraSettings.addEventListener('click',()=>openOnboarding());helpTools.append(cameraSettings);
  document.addEventListener('camera-setup-requested',()=>openOnboarding());
  document.addEventListener('camera-setup-changed',()=>{if(dialog.open)renderStep();});
  const steps=[
    ['Начнём с камеры','Выбери живую камеру для фотозаданий или деморежим, чтобы сначала посмотреть приложение без снимков'],
    ['Подготовь кухню','Отметь предметы, которые есть дома. Если нужного нет в списке, добавь свой с фотообразцом'],
    ['Два снимка — и ты на ногах','Сфотографируй предмет на кухне и сделай селфи со щёткой в ванной. На задания даются 2 тихие минуты, затем громкость вернётся'],
    ['Твоё утро готово','Две фотки и ты уже на ногах. Добавь будильник, выбери время и повтор. Звонок работает только при открытой странице']
  ];
  let step=0;const dialog=document.querySelector('#onboarding');
  function renderStep(){permissionCard.hidden=step!==0;document.querySelector('#onboarding-kitchen').hidden=step!==1;document.querySelector('#onboarding-next').disabled=(step===0&&!cameraMode)||(step===1&&!state.kitchenItems.length);document.querySelector('#onboarding-progress').textContent=`${step+1} из ${steps.length}`;document.querySelector('#onboarding-title').textContent=steps[step][0];document.querySelector('#onboarding-copy').textContent=steps[step][1]+(step===3?' Сон отмечается вручную: 7–9 ч — радостный, 6–<7 или >9 ч — спокойный, 4–<6 ч — уставший, меньше 4 ч — сердитый':'');document.querySelector('#onboarding-back').disabled=step===0;document.querySelector('#onboarding-next').textContent=step===steps.length-1?'Понятно':'Дальше';}
  function markSeen(){try{localStorage.setItem('alarm-onboarding-v1','seen');}catch{}}
  function openOnboarding(){step=0;renderStep();if(!dialog.open)dialog.showModal();}
  function closeOnboarding(){dialog.close();markSeen();}
  document.querySelector('#onboarding-kitchen').addEventListener('click',()=>KitchenSetup.open());
  document.addEventListener('kitchen-updated',()=>{if(dialog.open)renderStep();});
  const kitchenSettings=document.createElement('button');kitchenSettings.type='button';kitchenSettings.className='secondary';kitchenSettings.textContent='Предметы на кухне';kitchenSettings.addEventListener('click',()=>KitchenSetup.open());helpTools.append(kitchenSettings);
  document.querySelector('#onboarding-next').addEventListener('click',()=>{if(step===steps.length-1)closeOnboarding();else{step++;renderStep();}});
  document.querySelector('#onboarding-back').addEventListener('click',()=>{step=Math.max(0,step-1);renderStep();});
  document.querySelector('#onboarding-close').addEventListener('click',closeOnboarding);
  dialog.addEventListener('cancel',markSeen);
  document.querySelector('#onboarding-demo').addEventListener('click',()=>{setCameraMode('demo');document.querySelector('#permission-status').textContent='Деморежим без камеры выбран';closeOnboarding();startMorning();});
  SleepLog.render();
  const initialView=routes.includes(location.hash.slice(1))?location.hash.slice(1):'alarms';
  showView(initialView,false,false);
  let seen=false;try{seen=localStorage.getItem('alarm-onboarding-v1')==='seen';}catch{}
  if(!restoreMorning() && (!seen || !cameraMode) && document.querySelector('#editor').hidden)openOnboarding();
})();
