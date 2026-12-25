'use strict';
/* Каталог и согласованные тексты встроены ниже из app-context: черновик открывается и как файл. */
const ITEMS = [{"id": "stove", "name": "плита", "description": "Кухонная плита или её варочная поверхность"}, {"id": "oven", "name": "духовка", "description": "Духовой шкаф"}, {"id": "kettle", "name": "чайник", "description": "Чайник"}, {"id": "microwave", "name": "микроволновка", "description": "Микроволновая печь"}, {"id": "fridge", "name": "холодильник", "description": "Холодильник"}, {"id": "milk_package", "name": "упаковка молока", "description": "Упаковка молока"}, {"id": "tea", "name": "чай", "description": "Чай; вид упаковки пользователем не уточнён"}, {"id": "eggs", "name": "яйца", "description": "Яйца"}, {"id": "forks", "name": "вилки", "description": "Столовые вилки"}, {"id": "spoons", "name": "ложки", "description": "Столовые ложки"}, {"id": "knives", "name": "ножи", "description": "Кухонные или столовые ножи"}, {"id": "pot", "name": "кастрюля", "description": "Кастрюля"}, {"id": "dishwasher", "name": "посудомойка", "description": "Посудомоечная машина"}, {"id": "hood", "name": "вытяжка", "description": "Кухонная вытяжка"}, {"id": "towel", "name": "полотенце", "description": "Полотенце"}, {"id": "salt", "name": "соль", "description": "Соль; вид упаковки пользователем не уточнён"}, {"id": "plate", "name": "тарелка", "description": "Тарелка"}, {"id": "cup", "name": "чашка", "description": "Чашка"}, {"id": "pasta", "name": "макароны", "description": "Макароны; вид упаковки пользователем не уточнён"}, {"id": "pan", "name": "сковородка", "description": "Сковородка"}, {"id": "sink", "name": "раковина", "description": "Кухонная раковина"}, {"id": "bag", "name": "пакет", "description": "Пакет; разновидность пользователем не уточнена"}];
const TEXTS = {"kitchen_setup_title": "Что найдётся на твоей кухне?", "add_custom_item": "Добавить свой предмет", "custom_item_name": "Название предмета", "custom_item_reference_photo": "Сфотографировать предмет", "item_mission": "Сфотографируй: {предмет}. Заодно поздоровайся с кухней", "selfie_mission": "Теперь селфи с зубной щёткой во рту. Утренний образ готов", "item_not_recognized": "Не удалось распознать {предмет}. Попробуй ещё раз", "camera_unavailable": "Камера недоступна. Можно аварийно выключить будильник", "success": "Ты встал! Кровать попробует вернуть тебя — держись", "home_title": "Утро начинается с двух шагов", "home_benefit": "Две фотки и ты уже на ногах", "empty_alarms": "Пока нет будильников:( Пора это исправить", "create_alarm": "Добавить будильник"};

const $ = (selector) => document.querySelector(selector);
const escapeHTML = (value) => String(value).replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const dayNames = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];
const WEEK = 7 * 24 * 60 * 60 * 1000;
const STORAGE_KEY = 'alarm-browser-draft-v1';
let state = UX.readState(STORAGE_KEY, ITEMS);
let editorVersion = 0;
let editorBaseline='';
function editorDraft(){return JSON.stringify({time:$('#alarm-time').value,days:checked('days'),audio:typeof AlarmAudio==='undefined'?{}:AlarmAudio.selection()});}
function editorHasChanges(){return !$('#editor').hidden && editorBaseline!==editorDraft();}
async function requestCloseEditor(){
  if(editorHasChanges() && !await UX.confirmRemoval('Выйти без сохранения?','Будильник не изменится. Несохранённые время, дни, мелодия и выбор предметов будут потеряны','Выйти без сохранения','Продолжить настройку'))return false;
  closeEditor();return true;
}
window.addEventListener('beforeunload',event=>{if(editorHasChanges()){event.preventDefault();event.returnValue='';}});
let editingId = null;
let editorReturnScroll = 0;
let cameraMode = null;
try { const mode=localStorage.getItem('alarm-camera-setup-v1'); if(['real','demo'].includes(mode)) cameraMode=mode; } catch {}
function setCameraMode(mode) { cameraMode=mode; try { if(mode)localStorage.setItem('alarm-camera-setup-v1',mode);else localStorage.removeItem('alarm-camera-setup-v1'); } catch { toast('Выбор камеры не сохранён — браузер ограничивает хранилище','error'); } document.dispatchEvent(new Event('camera-setup-changed')); }
let cameraPreview = null;
function stopCameraPreview() { cameraPreview?.close(); cameraPreview=null; }
let customReference = null;
let session = null;
let pauseDeadline = 0;
let missionBlob = null;
let missionPreview = null;
let galleryURLs = [];
let toastTimer;
let databasePromise;

function toast(message, kind = 'success') {
  const box = $('#toast');
  box.textContent = String(message).replace(/\.\s*$/, '');
  box.dataset.kind = kind;
  box.setAttribute('role',kind === 'error' ? 'alert' : 'status');
  box.setAttribute('aria-live',kind === 'error' ? 'assertive' : 'polite');
  const close = document.createElement('button');
  close.type = 'button'; close.textContent = '×'; close.setAttribute('aria-label','Закрыть уведомление');
  const hide = () => { if (box.matches(':popover-open')) box.hidePopover(); box.hidden = true; };
  close.addEventListener('click',hide); box.append(close);
  box.hidden = false;
  if (box.showPopover && !box.matches(':popover-open')) box.showPopover();
  clearTimeout(toastTimer);
  toastTimer = setTimeout(hide, kind === 'error' ? 10000 : 6000);
}
function persist() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); return true; }
  catch { toast('Не удалось сохранить данные в браузере. Проверь доступное место'); return false; }
}
function database() {
  if (!databasePromise) databasePromise = new Promise((resolve, reject) => {
    const request = indexedDB.open('alarm-browser-draft-photos', 1);
    request.onupgradeneeded = () => request.result.createObjectStore('photos', { keyPath: 'id' });
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
  return databasePromise;
}
async function photoStore(action, value) {
  const db = await database();
  return new Promise((resolve, reject) => {
    const tx = db.transaction('photos', action === 'getAll' ? 'readonly' : 'readwrite');
    const store = tx.objectStore('photos');
    const request = action === 'getAll' ? store.getAll() : store[action](value);
    tx.oncomplete = () => resolve(request.result);
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error || new Error('Storage unavailable'));
  });
}
async function purgeExpired() {
  const rows = await photoStore('getAll');
  const expired = rows.filter(row => row.kind === 'selfie' && row.expiresAt <= Date.now());
  await Promise.all(expired.map(row => photoStore('delete', row.id)));
}
function catalog() { return [...ITEMS, ...state.custom]; }
function makeId(prefix) { return prefix + (globalThis.crypto?.randomUUID?.() || Date.now().toString(36) + Math.random().toString(36).slice(2)); }
function formatDays(days) { return days.length === 7 ? 'Каждый день' : days.map(day => dayNames[day]).join(' · '); }
function nextOccurrence(alarm) {
  const [hours, minutes] = alarm.time.split(':').map(Number);
  const now = new Date();
  for (let offset = 0; offset < 8; offset++) {
    const candidate = new Date(now);
    candidate.setDate(now.getDate() + offset);
    candidate.setHours(hours, minutes, 0, 0);
    if (alarm.days.includes((candidate.getDay() + 6) % 7) && candidate > now) return candidate.getTime();
  }
  return Infinity;
}
function renderHome() {
  document.dispatchEvent(new Event('alarms-updated'));
  $('#alarm-count').textContent = String(state.alarms.length).padStart(2, '0');
  $('#alarm-list').innerHTML = state.alarms.length ? state.alarms.map(alarm => `<article class="alarm-row ${alarm.enabled ? '' : 'off'}"><span class="row-time">${escapeHTML(alarm.time)}</span><div class="row-detail"><span class="alarm-repeat">${escapeHTML(formatDays(alarm.days))}</span><span class="alarm-context">${alarm.items.length} ${new Intl.PluralRules('ru').select(alarm.items.length)==='one'?'предмет':new Intl.PluralRules('ru').select(alarm.items.length)==='few'?'предмета':'предметов'} · ${alarm.demo ? 'демо без камеры' : 'живая камера'}</span></div><button class="text-button" data-edit="${escapeHTML(alarm.id)}" aria-label="Изменить будильник ${escapeHTML(alarm.time)}">Изменить</button><button class="toggle" role="switch" aria-checked="${alarm.enabled}" aria-label="Будильник ${escapeHTML(alarm.time)}" data-toggle="${escapeHTML(alarm.id)}"></button><button class="text-button test-alarm" data-test="${escapeHTML(alarm.id)}">Запустить демо</button><button class="text-button" data-delete="${escapeHTML(alarm.id)}" aria-label="Удалить будильник ${escapeHTML(alarm.time)}">Удалить</button></article>`).join('') : `<div class="empty-state">${escapeHTML(TEXTS.empty_alarms)}</div>`;
}
function renderItems(selected = []) {
  $('#item-picker').innerHTML = catalog().map(item => `<label class="item-chip"><input type="checkbox" name="items" value="${escapeHTML(item.id)}" ${selected.includes(item.id) ? 'checked' : ''}><span>${escapeHTML(item.name)}</span></label>`).join('');
  document.querySelectorAll('.custom-row').forEach(row => row.remove());
  for (const item of state.custom) {
    const row = document.createElement('div');
    row.className = 'custom-row';
    row.innerHTML = `<span>Свой предмет: ${escapeHTML(item.name)}</span><button type="button" data-delete-item="${escapeHTML(item.id)}">Удалить с фотообразцом</button>`;
    $('.custom-item').append(row);
  }
}
function openEditor(id = null) {
  if (!cameraMode) { document.dispatchEvent(new Event('camera-setup-requested')); return; }
  if(!state.kitchenItems.length){document.dispatchEvent(new CustomEvent('kitchen-setup-requested',{detail:{alarmId:id}}));return;}
  editorVersion++;
  UX.clearEditorError();
  editingId = id;
  const alarm = state.alarms.find(alarm => alarm.id === id);
  if (typeof AlarmAudio !== 'undefined') AlarmAudio.configure(alarm?.audio || state.audio);
  $('#editor-title').textContent = alarm ? 'Настройка будильника' : 'Новый будильник';
  $('#alarm-time').value = alarm?.time || '07:30';
  $('#day-picker').innerHTML = dayNames.map((day,index) => `<label><input type="checkbox" name="days" value="${index}" ${(alarm?.days || [0,1,2,3,4]).includes(index) ? 'checked' : ''}><span>${day}</span></label>`).join('');
  $('#editor-error').textContent = '';
  editorReturnScroll = window.scrollY;
  $('.shell').hidden = true;
  $('#editor').hidden = false;
  editorBaseline=editorDraft();
  document.querySelector('.skip-link').href='#editor';
  document.body.classList.add('editing');
  if (location.hash !== '#alarm') history.pushState({view:'alarm'}, '', '#alarm');
  window.scrollTo(0, 0);
  $('#editor-title').focus({preventScroll:true});
  document.dispatchEvent(new Event('alarm-editor-opened'));
}
function closeEditor(fromHistory = false) {
  AlarmAudio.stopPreview();
  if ($('#editor').hidden) return;
  editorVersion++;
  $('#editor').hidden = true;
  $('.shell').hidden = false;
  document.querySelector('.skip-link').href='#main-content';
  document.body.classList.remove('editing');
  if (!fromHistory && location.hash === '#alarm') {
    history.replaceState(null, '', location.pathname + location.search);
  }
  window.scrollTo(0, editorReturnScroll);
  $('#add-alarm').focus({preventScroll:true});
}
async function requestCamera() {
  setCameraMode(null);
  if (!navigator.mediaDevices?.getUserMedia) {
    $('#permission-status').textContent = 'Камера здесь недоступна. Для неё открой localhost или HTTPS. Можно пройти демо без камеры';
    return;
  }
  let stream;
  $('#request-camera').disabled=true;$('#demo-camera').disabled=true;
  try {
    stream = await navigator.mediaDevices.getUserMedia({video: true, audio: false});
    setCameraMode('real');
    $('#permission-status').textContent = 'Камера доступна. Фото остаются в браузере';
  } catch {
    $('#permission-status').textContent = 'Доступ к камере не получен. Разреши его в настройках браузера или выбери демо';
  } finally { stream?.getTracks().forEach(track => track.stop());$('#request-camera').disabled=false;$('#demo-camera').disabled=false; }
}
function checked(name) { return [...document.querySelectorAll(`input[name="${name}"]:checked`)].map(input => input.value); }
async function saveCustomItem() {
  const button = $('#custom-add');
  if (button.disabled) return;
  const name = $('#custom-name').value.trim();
  const file = customReference;
  if (!name || !file) { UX.editorError('Для своего предмета нужны название и фотообразец', !name ? '#custom-name' : '#custom-capture'); return; }
  if (catalog().some(item => item.name.toLocaleLowerCase('ru') === name.toLocaleLowerCase('ru'))) { UX.editorError('Такой предмет уже есть в списке. Отметь его для задания', '#custom-name'); return; }
  const version = editorVersion;
  button.disabled = true;
  button.setAttribute('aria-busy','true');
  let referenceId;
  try {
    const problem = await UX.photoProblem(file);
    if (version !== editorVersion) return;
    if (problem) { UX.editorError(problem, '#custom-capture'); return; }
    const id = makeId('custom-');
    referenceId = 'ref:' + id;
    await photoStore('put', {id:referenceId, kind:'reference', blob:file});
    if (version !== editorVersion) { await photoStore('delete', referenceId); return; }
    const previous = [...state.custom];
    state.custom.push({id, name:name.slice(0,60), description:'Сравнить с сохранённым фотообразцом пользователя', referenceId});
    if (!persist()) { state.custom = previous; await photoStore('delete', referenceId); UX.editorError('Не удалось сохранить предмет. Проверь доступное место', '#custom-capture'); return; }
    renderItems([...checked('items'), id]);
    $('#custom-name').value = '';
    customReference = null;
    $('#custom-photo-status').textContent = 'Предмет добавлен с фотообразцом';
    UX.clearEditorError();
  } catch { if (version === editorVersion) UX.editorError('Не удалось сохранить фотообразец. Попробуй ещё раз', '#custom-capture'); }
  finally { button.disabled = false; button.removeAttribute('aria-busy'); }
}
function saveAlarm(event) {
  event.preventDefault();
  const days = checked('days').map(Number);
  const items = [...state.kitchenItems];
  const time = $('#alarm-time').value;
  UX.clearEditorError();
  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) { UX.editorError('Выбери время подъёма', '#alarm-time'); return; }
  if (!days.length) { $('#repeat-settings').showModal();UX.editorError('Выбери хотя бы один день недели', '#editor-days'); return; }
  if (!items.length) { document.dispatchEvent(new Event('kitchen-setup-requested'));return; }
  if (!cameraMode) { document.dispatchEvent(new Event('camera-setup-requested')); return; }
  const alarm = {id:editingId || makeId('alarm-'), time, days, items, enabled:true, demo:cameraMode === 'demo',audio:AlarmAudio.selection()};
  const previous = [...state.alarms];
  const index = state.alarms.findIndex(row => row.id === alarm.id);
  if (index >= 0) state.alarms[index] = alarm; else state.alarms.push(alarm);
  const previousAudio=state.audio;state.audio=alarm.audio;
  if (!persist()) { state.alarms = previous; state.audio=previousAudio; return; }
  AlarmAudio.arm();
  closeEditor();
  renderHome();
  toast(index >= 0 ? 'Будильник успешно обновлён' : 'Будильник успешно добавлен');
}
async function removeCustomItem(id) {
  const item = state.custom.find(item=>item.id === id);
  if (!item || !await UX.confirmRemoval('Удалить свой предмет?', 'Фотообразец удалится без восстановления, предмет исчезнет из заданий будильников')) return;
  const selected = checked('items').filter(value => value !== id);
  const previousCustom = state.custom;
  const previousAlarms = state.alarms;
  const previousKitchen=state.kitchenItems;
  state.kitchenItems=state.kitchenItems.filter(value=>value!==id);
  state.custom = state.custom.filter(item => item.id !== id);
  state.alarms = state.alarms.map(alarm=>{
    const items = alarm.items.filter(item=>item !== id);
    return {...alarm, items, enabled:alarm.enabled && items.length > 0};
  });
  if (!persist()) { state.custom = previousCustom; state.alarms = previousAlarms; state.kitchenItems=previousKitchen; return; }
  try {
    await photoStore('delete', item.referenceId);
    renderItems(selected);
    renderHome();
  } catch {
    state.custom = previousCustom; state.alarms = previousAlarms; state.kitchenItems=previousKitchen; persist();
    UX.editorError('Не удалось удалить фотообразец. Попробуй ещё раз', '#custom-capture');
  }
}
function startMorning(alarm = null, {scheduled=false} = {}) {
  AlarmAudio.configure(alarm?.audio || state.audio);
  const choices = alarm ? catalog().filter(item => alarm.items.includes(item.id)) : ITEMS;
  if (!choices.length) { toast('Сначала выбери предметы в настройках'); return; }
  if (alarm && !alarm.enabled) { toast('Сначала включи будильник'); return; }
  const item = choices[Math.floor(Math.random() * choices.length)];
  session = {scheduled,id:makeId('mission-'),stage:'ringing', item, isDemoPhoto:false, cameraError:false, fallbackUsed:false, alarmId:alarm?.id, liveCamera:Boolean(alarm && !alarm.demo)};
  $('#recovery-note').hidden = true;
  $('#recognition-mode').value = 'accept';
  $('#camera-failure').disabled = false;
  $('#demo-controls').open = false;
  clearMissionPhoto();
  pauseDeadline = 0;
  renderMission();
  $('#morning').showModal();
  AlarmAudio.ring();
}
function clearMissionPhoto() {
  missionBlob = null;
  if (missionPreview) URL.revokeObjectURL(missionPreview);
  missionPreview = null;
  
}
function renderMission() {
  if (!session) return;
  stopCameraPreview();
  checkpointMission();
  renderMissionContent();
  const host=$('#mission-camera-preview');
  if(host) cameraPreview=LiveCamera.preview(session.stage==='selfie'?'user':'environment',host,()=>{ if(!session)return; session.cameraError=true; renderMission(); toast(TEXTS.camera_unavailable,'error'); });
  const heading = $('#mission-content').querySelector('h2, .big-number');
  if (heading) { heading.setAttribute('tabindex','-1'); heading.focus({preventScroll:true}); }
}
function renderMissionContent() {
  const area = $('#mission-content');
  if (!session) return;
  const stage = session.stage;
  $('#exit-morning').setAttribute('aria-label',session.scheduled?'Остановить браузерный будильник':'Закрыть демо');
  $('#morning-title').textContent=session.scheduled?'Утренние задания':'Утренние задания · демо';
  $('#morning > .demo-strip').textContent=session.scheduled?'Браузерный звонок по расписанию · проверка фото имитируется':'Звук настоящий · срабатывание по расписанию и проверка ИИ пока имитируются';
  $('#demo-controls').hidden = stage === 'done' || stage === 'emergency' || session.cameraError;
  $('#timer-row').hidden = !['item','selfie'].includes(stage) || session.cameraError;
  if (session.cameraError) {
    area.innerHTML = `<section class="camera-error"><h2>Камера недоступна</h2><p class="mission-copy">${escapeHTML(TEXTS.camera_unavailable)}</p></section><button class="primary" data-mission="emergency">Аварийно выключить будильник</button>`;
    return;
  }
  if (stage === 'ringing') {
    area.innerHTML = `<div class="mission-hero"><small>${session.scheduled?'ПОРА ВСТАВАТЬ':'ДЕМОЗВОНОК'}</small><div class="big-number">Пора!</div><small>ПЕРВЫЙ ШАГ — ВСТАТЬ</small></div><p class="mission-copy">Сегодня на кухне ждёт: <strong>${escapeHTML(session.item.name)}</strong>. Затем — селфи со щёткой в ванной</p><button class="primary" data-mission="begin">Встал, иду на кухню <span aria-hidden="true">↗</span></button>`;
    return;
  }
  if (stage === 'done' || stage === 'emergency') {
    const emergency = stage === 'emergency';
    area.innerHTML = `<div class="mission-hero"><small>${emergency ? 'АВАРИЙНОЕ ОТКЛЮЧЕНИЕ' : 'ДВА ШАГА ПОЗАДИ'}</small><div class="big-number">${emergency ? 'Стоп' : 'Готово'}</div></div><h2>${emergency ? 'Будильник выключен' : escapeHTML(TEXTS.success)}</h2><p class="mission-copy">${emergency ? 'Задания не завершены. Этот проход не считается успешным подъёмом' : session.isDemoPhoto ? 'Пройдено с тестовым снимком. Настоящее селфи не сохранялось' : 'Селфи сохранено на неделю только в этом браузере'}${session.fallbackUsed && !emergency ? '. Проверка была недоступна: фото приняты без распознавания' : ''}</p>${!emergency ? `<p class="pet-reward-status" role="status">${escapeHTML(session.petRewardMessage || '')}</p>` : ''}<p class="field-hint">Срабатывание при закрытом приложении и качество распознавания проверим в установленной версии для iPhone</p><button class="primary" data-mission="close">Вернуться к будильникам <span aria-hidden="true">↗</span></button>`;
    return;
  }
  const isItem = stage === 'item';
  area.innerHTML = `<div class="mission-hero"><small>ЗАДАНИЕ ${isItem ? '01' : '02'} / 02</small><h2>${isItem ? escapeHTML(session.item.name) : 'Селфи со щёткой'}</h2><small>${isItem ? 'НА КУХНЕ' : 'В ВАННОЙ'}</small></div><p class="mission-copy">${escapeHTML(isItem ? TEXTS.item_mission.replace('{предмет}', session.item.name) : TEXTS.selfie_mission)}</p>${missionPreview ? `<img width="640" height="480" class="mission-preview" src="${missionPreview}" alt="Снимок для текущего задания">` : session.isDemoPhoto ? '<div class="empty-state">Тестовый снимок · без камеры и личных фото</div>' : ''}${!missionPreview && !session.isDemoPhoto && session.liveCamera ? '<button id="mission-camera-preview" type="button" class="mission-camera-mini" data-mission="capture" aria-label="Открыть камеру на весь экран"><span>Включаем камеру…</span></button>' : ''}<p id="mission-feedback" class="error" role="alert" tabindex="-1"></p><div class="mission-actions">${cameraMode==='real' ? (session.liveCamera && !missionPreview && !session.isDemoPhoto ? '' : `<button class="primary" data-mission="capture">${missionPreview || session.isDemoPhoto ? 'Переснять' : 'Сфотографировать'}</button>`) : '<p class="field-hint">Деморежим без камеры — используй тестовый снимок</p>'}<button class="secondary" data-mission="demo-photo">Использовать тестовый снимок — демо</button>${session.saveError && (missionPreview || session.isDemoPhoto) ? '<button class="primary" data-mission="submit">Повторить сохранение</button>' : ''}</div>`;
  updateTimer();
}
function updateTimer() {
  if (!session || !['item','selfie'].includes(session.stage)) return;
  const left = Math.max(0, Math.ceil((pauseDeadline - Date.now()) / 1000));
  $('#timer').textContent = `${String(Math.floor(left/60)).padStart(2,'0')}:${String(left%60).padStart(2,'0')}`;
  const ringText = left > 0 ? 'Мелодия играет тише' : 'Выбранная громкость восстановлена';
  if (left === 0 && !session.audioResumed) { session.audioResumed = true; checkpointMission(); AlarmAudio.restore(); }
  if ($('#ring-state').textContent !== ringText) $('#ring-state').textContent = ringText;
}
function missionBusy(busy) {
  document.querySelectorAll('#mission-content [data-mission]').forEach(button=>button.disabled=busy);
  const button = $('#mission-content [data-mission="submit"]');
  if (button) { button.textContent = busy ? 'Сохраняем селфи…' : 'Повторить сохранение'; button.setAttribute('aria-busy',String(busy)); }
  $('#mission-content').setAttribute('aria-busy',String(busy));
  if (busy) $('#mission-feedback').textContent = 'Сохраняем селфи…';
  $('#camera-failure').disabled = busy;
}
async function submitMission() {
  if (!session || session.submitting || !['item','selfie'].includes(session.stage) || (!missionBlob && !session.isDemoPhoto)) return;
  const active = session;
  const mode = $('#recognition-mode').value;
  if (mode === 'reject') {
    const message = active.stage === 'item' ? TEXTS.item_not_recognized.replace('{предмет}', active.item.name) : 'Не удалось распознать селфи с зубной щёткой во рту. Попробуй ещё раз';
    clearMissionPhoto();
    active.isDemoPhoto = false;
    renderMission();
    $('#mission-feedback').textContent = message; toast(message,'error');
    return;
  }
  if (mode === 'unavailable') active.fallbackUsed = true;
  if (active.stage === 'item') {
    clearMissionPhoto();
    active.isDemoPhoto = false;
    active.stage = 'selfie';
    
    renderMission();
    return;
  }
  active.submitting = true;
  active.saveError = false;
  missionBusy(true);
  const photo = missionBlob;
  let savedId;
  try {
    if (photo) {
      await purgeExpired();
      if (session !== active) return;
      savedId = 'selfie-' + active.id;
      await photoStore('put', {id:savedId, kind:'selfie', blob:photo, createdAt:Date.now(), expiresAt:Date.now()+WEEK});
    }
    if (session !== active || active.cameraError || active.stage !== 'selfie') {
      if (savedId) await photoStore('delete', savedId);
      return;
    }
    active.stage = 'done';
    AlarmAudio.stop();
    document.dispatchEvent(new CustomEvent('alarm-completed', {detail:{session:active}}));
    pauseDeadline = 0;
    clearMissionPhoto();
    renderMission();
  } catch {
    if (session === active && active.stage === 'selfie') {
      active.saveError = true;
      renderMission();
      $('#mission-feedback').textContent = 'Не удалось сохранить селфи. Освободи место в браузере и попробуй снова';
      toast($('#mission-feedback').textContent,'error');
    }
  } finally {
    active.submitting = false;
    if (session === active) missionBusy(false);
  }
}
function closeMorning() {
  stopCameraPreview();
  MissionRecovery.clear();
  AlarmAudio.stop();
  $('#morning').close();
  session = null;
  pauseDeadline = 0;
  clearMissionPhoto();
}
async function openGallery() {
  $('#gallery-list').innerHTML = '<p class="field-hint">Открываем снимки…</p>';
  $('#gallery').showModal();
  await renderGallery();
}
async function renderGallery() {
  galleryURLs.forEach(url => URL.revokeObjectURL(url));
  galleryURLs = [];
  try {
    await purgeExpired();
    const rows = (await photoStore('getAll')).filter(row => row.kind === 'selfie').sort((a,b) => b.createdAt-a.createdAt);
    if (!$('#gallery').open) return;
    $('#gallery-list').innerHTML = rows.length ? rows.map(row => {
      const url = URL.createObjectURL(row.blob);
      galleryURLs.push(url);
      return `<article class="gallery-entry"><img width="640" height="480" loading="lazy" src="${url}" alt="Утреннее селфи"><p>${new Date(row.createdAt).toLocaleString('ru-RU')} · удаление ${new Date(row.expiresAt).toLocaleString('ru-RU')}</p><button class="text-button" data-delete-photo="${escapeHTML(row.id)}">Удалить сейчас</button></article>`;
    }).join('') : '<div class="empty-state">Здесь появятся настоящие селфи после прохождения заданий. Тестовые снимки не сохраняются</div>';
  } catch { $('#gallery-list').innerHTML = '<p class="error">Хранилище фотографий недоступно в этом браузере</p>'; }
}

$('#add-alarm').addEventListener('click', () => openEditor());
$('#tour').addEventListener('click', () => startMorning());
$('#alarm-form').addEventListener('submit', saveAlarm);
$('#request-camera').addEventListener('click', requestCamera);
$('#demo-camera').addEventListener('click', () => { setCameraMode('demo'); toast('Деморежим включён — камера не нужна'); $('#permission-status').textContent = 'Демо без камеры. Разрешение только имитируется; в приложении для iPhone без камеры включить будильник нельзя'; });
$('#custom-add').addEventListener('click', saveCustomItem);
document.querySelectorAll('[data-close]').forEach(button => button.addEventListener('click', () => button.dataset.close === 'editor' ? requestCloseEditor() : $('#' + button.dataset.close).close()));
document.addEventListener('click', event => { const button = event.target.closest('[data-delete-item]'); if (button) removeCustomItem(button.dataset.deleteItem); });
$('#alarm-list').addEventListener('click', async event => {
  const button = event.target.closest('button');
  if (!button) return;
  if (button.dataset.edit) openEditor(button.dataset.edit);
  if (button.dataset.test) startMorning(state.alarms.find(alarm => alarm.id === button.dataset.test));
  if (button.dataset.delete && await UX.confirmRemoval('Удалить будильник?', 'Расписание удалится без восстановления. Прогресс питомца останется')) {
    const previous = state.alarms;
    state.alarms = state.alarms.filter(alarm => alarm.id !== button.dataset.delete);
    if (!persist()) state.alarms = previous;
    renderHome();
  }
  if (button.dataset.toggle) {
    const alarm = state.alarms.find(alarm => alarm.id === button.dataset.toggle);
    if (!alarm.enabled) openEditor(alarm.id);
    else { alarm.enabled = false; if (!persist()) alarm.enabled = true; renderHome(); }
  }
});
$('#mission-content').addEventListener('click', event => {
  const action = event.target.closest('[data-mission]')?.dataset.mission;
  if (!action || !session || session.submitting) return;
  if (action === 'begin') { AlarmAudio.quiet(); session.audioResumed = false; session.stage = 'item'; pauseDeadline = Date.now()+120000;  renderMission(); }
  if (action === 'capture') captureMission();
  if (action === 'demo-photo') { clearMissionPhoto(); session.isDemoPhoto = true; session.saveError = false; renderMission(); submitMission(); }
  if (action === 'submit') submitMission();
  if (action === 'emergency') { AlarmAudio.stop(); clearMissionPhoto(); session.stage = 'emergency'; session.cameraError = false; pauseDeadline = 0; renderMission(); }
  if (action === 'close') { closeMorning(); location.hash='#alarms'; }
});
async function captureMission() {
  if(cameraMode!=='real'){toast('Живая камера не включена. Доступ можно настроить в разделе «Помощь»');return;}
  if (!session || session.submitting) return;
  const active = session, stage = active.stage;
  try {
    const previewStream=cameraPreview?.takeStream(); stopCameraPreview();
    const photo = await LiveCamera.capture(stage === 'selfie' ? 'user' : 'environment',previewStream);
    if (!photo && session===active) { renderMission(); return; }
    if (!photo || session !== active || active.stage !== stage || active.submitting) return;
    clearMissionPhoto(); missionBlob = photo; missionPreview = URL.createObjectURL(photo);
    active.isDemoPhoto = false; active.saveError = false; renderMission();
    await submitMission();
  } catch {
    if (session !== active) return;
    active.cameraError = true; clearMissionPhoto(); renderMission();
    toast('Камера недоступна. Можно аварийно выключить будильник','error');
  }
}
$('#custom-capture').addEventListener('click',async()=>{
  if(cameraMode!=='real'){toast('Для своего фотообразца разреши камеру в разделе «Помощь»','error');return;}
  const version = editorVersion;
  try {
    const photo = await LiveCamera.capture('environment');
    if (photo && version === editorVersion) { customReference = photo; $('#custom-photo-status').textContent = 'Снимок готов. Нажми «Добавить предмет»'; }
  } catch { UX.editorError('Камера недоступна. Разреши доступ и повтори съёмку','#custom-capture'); }
});
$('#camera-failure').addEventListener('click', () => { if (session && !session.submitting) { session.cameraError = true; clearMissionPhoto(); renderMission(); } });
$('#fast-timer').addEventListener('click', () => { if (session && ['item','selfie'].includes(session.stage)) { pauseDeadline = Date.now(); updateTimer(); } else toast('Сначала начни выполнять задания'); });
$('#exit-morning').addEventListener('click', closeMorning);
$('#morning').addEventListener('cancel', () => { stopCameraPreview(); MissionRecovery.clear(); AlarmAudio.stop(); session = null; pauseDeadline = 0; clearMissionPhoto(); });
$('#photos-open').addEventListener('click', openGallery);
$('#gallery-list').addEventListener('click', async event => {
  const id = event.target.closest('[data-delete-photo]')?.dataset.deletePhoto;
  if (id && await UX.confirmRemoval('Удалить селфи?', 'Снимок удалится из этого браузера без восстановления')) { try { await photoStore('delete', id); await renderGallery(); } catch { toast('Не удалось удалить снимок. Попробуй ещё раз'); } }
});
$('#gallery').addEventListener('close', () => { galleryURLs.forEach(url => URL.revokeObjectURL(url)); galleryURLs = []; });
document.addEventListener('visibilitychange', () => { if (!document.hidden) { purgeExpired().catch(() => {}); updateTimer(); renderHome(); } });
setInterval(updateTimer, 500);
setInterval(() => purgeExpired().catch(() => {}), 60000);
purgeExpired().catch(() => {});
renderHome();

let recoveryWarningShown = false;
function checkpointMission() {
  const saved = MissionRecovery.save(session,pauseDeadline,$('#recognition-mode').value);
  if (!saved && !recoveryWarningShown) {
    recoveryWarningShown = true;
    toast('Браузер не разрешил сохранить этап. После обновления страницы продолжить не получится','error');
  }
}
function restoreMorning() {
  const saved = MissionRecovery.load(catalog());
  if (!saved) return false;
  if (!$('#editor').hidden) closeEditor(true);
  if (location.hash === '#alarm') history.replaceState(null,'',location.pathname+location.search);
  session = saved.session; pauseDeadline = saved.deadline;
  AlarmAudio.configure(state.alarms.find(alarm=>alarm.id===session.alarmId)?.audio || state.audio);
  clearMissionPhoto();
  $('#recognition-mode').value = saved.mode;
  $('#camera-failure').disabled = false;
  $('#demo-controls').open = false;
  $('#recovery-note').textContent = session.stage === 'ringing' ? 'Демозвонок восстановлен после обновления страницы' : 'Задание восстановлено после обновления. Сделай снимок заново — предыдущий снимок не сохранялся';
  $('#recovery-note').hidden = false;
  // До рендера таймера выставляем режим, чтобы он не запускал повторную мелодию
  session.audioResumed = session.stage !== 'ringing' && pauseDeadline <= Date.now();
  renderMission(); $('#morning').showModal();
  AlarmAudio.ring({quiet:session.stage !== 'ringing' && pauseDeadline > Date.now()});
  return true;
}
$('#recognition-mode').addEventListener('change',checkpointMission);
