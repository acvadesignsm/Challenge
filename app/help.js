'use strict';
const HelpContent=[
 {id:'alarm',title:'Будильник',icon:'alarm',tone:'peach',questions:[
 ['Как поставить будильник?','Нажми «Добавить будильник», выбери время на дуге или введи цифрами. На персонаже выбери повтор и мелодию, затем нажми галочку'],
 ['Как изменить повторение?','В настройке будильника нажми «Повтор» и отметь нужные дни. Сохрани изменения галочкой'],
 ['Как выключить или удалить будильник?','На главной выключи переключатель рядом со временем. Для удаления нажми «Удалить» и подтверди действие'],
 ['Почему будильник не сработал?','В этом браузерном черновике звонок работает, пока страница открыта на экране. Проверь день недели, включённый переключатель и громкость. При блокировке телефона и закрытом браузере звонок не гарантируется'],
 ['Можно отложить звонок?','Кнопки повтора через несколько минут пока нет. Утром идут два фотозадания, а при недоступной камере доступно аварийное отключение']
 ]},
 {id:'tasks',title:'Задания',icon:'tasks',tone:'lilac',questions:[
 ['Как проходят утренние задания?','Сначала сфотографируй случайный предмет из своей кухни, затем сделай селфи с зубной щёткой во рту. Нажми на превью, чтобы открыть камеру на весь экран. После снимка обработка начинается автоматически; распознавание в черновике имитируется'],
 ['Как добавить или убрать предмет?','Открой «Предметы на кухне» в быстрых действиях помощи. Отметь имеющиеся предметы или добавь свой с названием и фотообразцом. Список общий для всех будильников'],
 ['Можно поменять порядок или пропустить задание?','Сейчас порядок фиксирован: кухня, затем ванная. Пропуска нет. Аварийное отключение при недоступной камере не считается успешным днём'],
 ['Почему фото не подходит?','В черновике результат задаётся тестовым режимом. При отказе ты остаёшься на том же задании и можешь переснять. Настоящее локальное распознавание ещё не подключено'],
 ['Где хранятся фотографии?','Кухонный снимок используется только во время задания. Селфи хранится в этом браузере 7 дней, фотообразец своего предмета — до удаления предмета. Фото никуда не отправляются'],
 ['Где посмотреть селфи недели?','Открой «Селфи за неделю» в быстрых действиях ниже. В воскресенье при открытии приложения также появляется подборка недели, если есть снимки. Файлы старше 7 дней очищаются при работе приложения']
 ]},
 {id:'pet',title:'Питомец',icon:'pet',tone:'butter',questions:[
 ['Как получить солнечную капельку?','Заверши два утренних задания. Одна капелька выдаётся один раз за местный календарный день. Повторный проход не даёт дополнительную еду. В черновике проверка фото имитируется'],
 ['Когда можно кормить питомца?','В любое время, если есть капелька. Одно кормление тратит одну капельку и добавляет один шаг роста'],
 ['Как питомец взрослеет?','Малыш подрастает после 3 кормлений и становится взрослым после 14 кормлений суммарно. Имя, еда и прогресс сохраняются в этом браузере'],
 ['Что будет, если пропустить день?','Питомец не умирает и не теряет еду, украшения или рост. Серия дней начнётся заново, но накопленные награды останутся'],
 ['Как погладить и украсить друга?','Нажми на облачко, проведи по нему пальцем или используй «Погладить». В коллекции указаны условия каждой находки. Открытое украшение можно примерить и снять'],
 ['Что происходит после взрослой стадии?','Питомца можно кормить дальше. Новые находки открываются за суммарные успешные дни и кормления. Магазина и покупок нет'],
 ['Можно отключить движение?','Под коллекцией нажми «Остановить анимацию». Системный режим уменьшенного движения тоже учитывается']
 ]},
 {id:'music',title:'Музыка',icon:'music',tone:'blue',questions:[
 ['Как выбрать мелодию?','Открой настройку будильника и нажми «Мелодия» на персонаже. Выбери одну из трёх записей и сохрани будильник'],
 ['Можно поставить свою музыку?','В выборе мелодии нажми «Выбрать музыку» и укажи аудиофайл. В браузерном черновике свой файл доступен только в текущем сеансе: после обновления его нужно выбрать снова'],
 ['Как настроить громкость?','В выборе мелодии передвинь ползунок. Это громкость внутри приложения, общая громкость iPhone остаётся под твоим управлением'],
 ['Почему звук тихий во время заданий?','Во время фотозаданий мелодия играет на 20% выбранной громкости. Через 2 минуты выбранная громкость возвращается, если задания ещё не закончены'],
 ['Почему музыки не слышно?','Проверь системную громкость и ползунок мелодии. Если браузер блокирует звук, нажми «Включить звук» в задании. Для проверки используй кнопку «Проверить звук» ниже']
 ]},
 {id:'progress',title:'Мой прогресс',icon:'progress',tone:'mint',questions:[
 ['Где увидеть успешные дни и серию?','В разделе питомца показаны общее число награждённых дней и текущая серия. В черновике это завершённые проходы с имитацией проверки фото, а не измерение того, как быстро ты встал'],
 ['Откуда берутся эмоции в календаре?','Из твоих ручных записей сна: 7–9 ч — радостный, 6–<7 или >9 ч — спокойный, 4–<6 ч — уставший, меньше 4 ч — сердитый. Без записи эмоция не выбрана. Это условная шкала, не оценка здоровья'],
 ['Что означает статистика сна?','В разделе «Мой сон» показаны средняя длительность сна и количество заполненных утр за текущую неделю. Длительность вычисляется из введённых тобой времени отхода ко сну и подъёма'],
 ['За что открываются награды?','В коллекции питомца у каждого предмета есть условие: число успешных дней или кормлений. Штрафов за пропуски и реальных покупок нет'],
 ['Почему прогресс другой в другом браузере?','Настройки и прогресс хранятся локально. Между браузерами и устройствами синхронизации пока нет. Очистка данных сайта удалит локальный прогресс']
 ]},
 {id:'tech',title:'Технические вопросы',icon:'tech',tone:'pink',questions:[
 ['Какие разрешения нужны?','Только камера для фотозаданий и своих фотообразцов. Микрофон не нужен. При первом запуске можно выбрать деморежим, а позже изменить доступ через обучение'],
 ['Как работают уведомления?','Подтверждения и ошибки появляются внутри открытой страницы. Системные push-уведомления и надёжный звонок в фоне здесь пока не реализованы'],
 ['Камера открылась, но снимок не делается','Дождись готового кадра и нажми круглую кнопку снизу. При ошибке нажми «Перезапустить камеру». Если доступ закрыт, разреши камеру в настройках сайта Safari'],
 ['Что делать при сбое?','Попробуй повторить действие. После обновления восстанавливается текущее фотозадание, но несохранённый снимок нужно сделать заново. Если ошибка повторяется, напиши через блок ниже'],
 ['Где обучение и настройки доступа?','В быстрых действиях ниже есть «Пройти обучение», «Доступ к камере» и «Предметы на кухне»']
 ]}
];
(()=>{
 const help=document.querySelector('#view-help'),tools=document.querySelector('#help-tools');
 tools.append(document.querySelector('.pet-demo-controls')); 
 const hero=document.createElement('div');hero.className='help-hero';hero.innerHTML='<div class="help-cloud" aria-hidden="true"><i></i><i></i><span>?</span></div><p>Разберёмся вместе</p>';
 const search=document.createElement('div');search.className='help-search';search.innerHTML='<label class="sr-only" for="help-search-input">Поиск по вопросам</label><span class="search-icon" aria-hidden="true">'+UIIcons.render('search')+'</span><input id="help-search-input" name="help-search" type="search" placeholder="Например, камера…" autocomplete="off"><button id="help-search-clear" type="button" aria-label="Очистить поиск" hidden>'+UIIcons.render('close')+'</button>';
 const body=document.createElement('div');body.id='help-body';
 const intro=document.createElement('h2');intro.className='help-tools-heading';intro.textContent='Быстрые действия';
 help.querySelector('h1').after(hero,search,body);tools.before(intro);
 const support=document.createElement('section');support.className='help-support';support.innerHTML='<span class="support-icon">'+UIIcons.render('mail')+'</span><h2>Не нашёл ответ?</h2><p>Напиши нам — разберёмся, что случилось</p><div><a href="mailto:test@mail.bubu?subject=Вопрос%20о%20будильнике">Связаться с поддержкой</a><a href="mailto:test@mail.bubu?subject=Ошибка%20в%20будильнике">Сообщить об ошибке</a><a href="mailto:test@mail.bubu?subject=Идея%20для%20будильника">Предложить идею</a></div><small>Тестовый контакт: test@mail.bubu</small>';help.append(support);
 let category=null;const input=document.querySelector('#help-search-input');
 const matches=(question,answer,query)=>{const text=(question+' '+answer).toLocaleLowerCase('ru').replace(/ё/g,'е');return query.toLocaleLowerCase('ru').replace(/ё/g,'е').trim().split(/\s+/).every(word=>text.includes(word));};
 function questions(rows){return rows.map(([q,a])=>`<details class="faq-item"><summary>${escapeHTML(q)}<span aria-hidden="true">${UIIcons.render('plus')}</span></summary><p>${escapeHTML(a)}</p></details>`).join('');}
 function render(){const query=input.value.trim();document.querySelector('#help-search-clear').hidden=!query;
  if(query){const groups=HelpContent.map(group=>({...group,questions:group.questions.filter(([q,a])=>matches(q,a,query))})).filter(group=>group.questions.length);body.innerHTML=`<div class="help-results-title" role="status">${groups.length?'Результаты поиска':'Ничего не нашлось'}</div>`+(groups.length?groups.map(g=>`<section class="faq-group"><h2>${g.title}</h2>${questions(g.questions)}</section>`).join(''):'<p class="field-hint">Попробуй «камера», «еда» или «звук»</p>');return;}
  if(category){const group=HelpContent.find(g=>g.id===category);body.innerHTML=`<button type="button" class="text-button help-back">‹ Все категории</button><h2 class="help-category-title" tabindex="-1">${group.title}</h2>${questions(group.questions)}`;return;}
  body.innerHTML=`<div class="help-categories">${HelpContent.map(g=>`<button type="button" data-help-category="${g.id}" class="help-category tone-${g.tone}"><span class="category-icon">${UIIcons.render(g.icon)}</span><strong>${g.title}</strong><small>${g.questions.length} вопросов</small></button>`).join('')}</div>`;
 }
 input.addEventListener('input',render);document.querySelector('#help-search-clear').addEventListener('click',()=>{input.value='';category=null;render();input.focus();});
 body.addEventListener('click',event=>{const target=event.target.closest('[data-help-category]');if(target){category=target.dataset.helpCategory;render();body.querySelector('h2').focus({preventScroll:true});}if(event.target.closest('.help-back')){category=null;render();body.querySelector('button').focus({preventScroll:true});}});
 document.querySelector('#photos-open').textContent='Селфи за неделю';
 const quickIcons={'tour':'play','photos-open':'photo','schedule-sound-check':'alarm','demo-start':'play','pet-demo-start':'pet'};
 tools.querySelectorAll('button').forEach(button=>{const label=button.textContent.trim().replace(/\s*↗\s*$/, '');let icon=quickIcons[button.id]|| (label.includes('обучение')?'book':label.includes('камере')?'camera':label.includes('кухне')?'kitchen':null);if(icon)button.innerHTML=UIIcons.render(icon)+'<span>'+escapeHTML(label)+'</span>';});
 const quickButtons=[tools.querySelector('button'),document.querySelector('#tour'),document.querySelector('#photos-open'),...Array.from(tools.children).filter(e=>e.tagName==='BUTTON'&&/Доступ к камере|Предметы на кухне/.test(e.textContent)),document.querySelector('#schedule-sound-check')];tools.prepend(...quickButtons);
 render();
 // Подборка недели появляется в воскресенье; прежние фото и сроки хранения не меняются
 let weeklyOpened='';
 async function weeklySelfies(){if(new Date().getDay()!==0||document.hidden||document.querySelector('dialog[open]'))return;try{const week=SleepLog.dayKey(SleepLog.weekDates()[0]);if(weeklyOpened===week||localStorage.getItem('alarm-selfie-week-v1')===week)return;await purgeExpired();const rows=(await photoStore('getAll')).filter(row=>row.kind==='selfie'&&row.createdAt>=+SleepLog.weekDates()[0]-12*3600000);if(!rows.length)return;weeklyOpened=week;await openGallery();localStorage.setItem('alarm-selfie-week-v1',week);}catch{}}
 setTimeout(weeklySelfies,1200);setInterval(weeklySelfies,60000);document.addEventListener('visibilitychange',weeklySelfies);
})();
