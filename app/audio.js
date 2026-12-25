'use strict';

// Только три записи, предоставленные пользователем; звук не синтезируется
const AlarmAudio = (() => {
  const tracks = [
    {id:'loud',title:'Очень громкий будильник',src:'audio/alarm-loud.mp3'},
    {id:'phone',title:'Просыпайся мой хозяин — это я, твой телефон',src:'audio/wake-up-phone.mp3'},
    {id:'reveille',title:'Рота подъём!',src:'audio/reveille.mp3'}
  ];
  const preview = document.querySelector('#music-audio');
  const alarm = document.querySelector('#alarm-audio');
  const saved = state.audio || {};
  let selected = tracks.some(track=>track.id === saved.trackId) ? saved.trackId : tracks[0].id;
  let volume = typeof saved.volume === 'number' && Number.isFinite(saved.volume) ? Math.min(1,Math.max(0,saved.volume)) : .5;
  const customTracks = new Map();
  let shouldRing = false;
  let isQuiet = false;
  let ringGeneration = 0;
  let previewGeneration = 0;
  let previewRequested = false;

  function track() { return customTracks.get(selected) || tracks.find(track=>track.id === selected) || tracks[0]; }
  function selection() { return {trackId:track().id,volume,customName:customTracks.has(selected)?track().title:undefined}; }
  function configure(settings = {}) {
    stopPreview();
    const available=tracks.some(track=>track.id===settings.trackId) || customTracks.has(settings.trackId);
    selected=available?settings.trackId:tracks[0].id;
    volume=typeof settings.volume==='number' && Number.isFinite(settings.volume)?Math.max(0,Math.min(1,settings.volume)):.5;
    renderSelection();
    document.querySelector('#music-status').textContent=settings.customName && !available ? 'Свой файл недоступен после перезагрузки. Выбери его снова или сохрани другую мелодию' : 'Мелодия и громкость сохранятся вместе с будильником';
  }
  function renderSelection() {
    document.querySelector('#music-name').textContent = track().title;
    document.querySelectorAll('input[name="alarm-track"]').forEach(input=>input.checked=input.value===selected);
    document.querySelector('#music-volume').value = String(Math.round(volume*100));
    document.querySelector('#music-volume').setAttribute('aria-valuetext',`${Math.round(volume*100)}%`);
    document.querySelector('#music-volume-value').textContent = `${Math.round(volume*100)}%`;
    preview.volume = volume;
    alarm.volume = volume * (isQuiet ? .2 : 1);
  }
  function stopPreview() {
    previewRequested = false;
    previewGeneration++;
    preview.pause();
    if (Number.isFinite(preview.duration)) preview.currentTime = 0;
    syncPreviewButton();
  }
  function syncPreviewButton() {
    const button = document.querySelector('#music-play');
    const playing = !preview.paused;
    const check=document.querySelector('#schedule-sound-check');if(check){const label=playing||previewRequested?'Остановить проверку':'Проверить звук';if(typeof UIIcons!=='undefined')check.innerHTML=UIIcons.render('alarm')+'<span>'+label+'</span>';else check.textContent=label;}
    if(typeof UIIcons!=='undefined')button.innerHTML=UIIcons.render(playing||previewRequested?'pause':'play');else button.textContent = playing || previewRequested ? 'Ⅱ' : '▶';
    button.setAttribute('aria-label', playing || previewRequested ? 'Остановить прослушивание' : 'Послушать выбранную музыку');
  }
  function message(text,retry=false) {
    document.querySelector('#alarm-sound-status').textContent = text;
    document.querySelector('#resume-alarm-audio').hidden = !retry;
  }
  async function ring({quiet=false} = {}) {
    isQuiet = quiet;
    stopPreview();
    const generation = ++ringGeneration;
    shouldRing = true;
    alarm.pause();
    if (alarm.getAttribute('src') !== track().src) alarm.src = track().src;
    if (Number.isFinite(alarm.duration)) alarm.currentTime = 0;
    alarm.loop = true;
    alarm.volume = volume * (isQuiet ? .2 : 1);
    message('Включаем мелодию…');
    try {
      await alarm.play();
      if (!shouldRing || generation !== ringGeneration) {
        if (!shouldRing) alarm.pause();
        return;
      }
      message(isQuiet ? 'Мелодия играет тише во время заданий' : `Играет: ${track().title}`);
    } catch (error) {
      if (shouldRing && generation === ringGeneration) {
        message(error.name === 'NotAllowedError' ? 'Браузер не включил мелодию. Нажми «Включить звук»' : 'Не удалось воспроизвести мелодию. Попробуй включить звук ещё раз',true);
      }
    }
  }
  function quiet() {
    isQuiet = true;
    alarm.volume = volume * .2;
    message('Мелодия играет тише во время заданий');
  }
  function restore() {
    isQuiet = false;
    alarm.volume = volume;
    message('Выбранная громкость восстановлена');
    if (shouldRing && alarm.paused) retry();
  }
  async function retry() {
    if (!shouldRing) return;
    alarm.volume = volume * (isQuiet ? .2 : 1);
    try { await alarm.play(); if (!shouldRing) alarm.pause(); else message(isQuiet ? 'Мелодия играет тише во время заданий' : `Играет: ${track().title}`); }
    catch { if (shouldRing) message('Нажми «Включить звук», чтобы продолжить воспроизведение',true); }
  }
  function stop() {
    isQuiet = false;
    shouldRing = false;
    ringGeneration++;
    alarm.pause();
    if (Number.isFinite(alarm.duration)) alarm.currentTime = 0;
    message('Мелодия выключена');
  }

  document.querySelector('#track-options').innerHTML = tracks.map((item,index)=>`<label class="track-option"><input type="radio" name="alarm-track" value="${item.id}"><span class="track-index" aria-hidden="true">0${index+1}</span><span class="track-title">${escapeHTML(item.title)}</span><span class="track-check" aria-hidden="true">✓</span></label>`).join('');
  document.querySelector('#track-options').addEventListener('change',event=>{
    if (event.target.name !== 'alarm-track') return;
    selected = event.target.value;
    stopPreview(); renderSelection();
    document.querySelector('#music-status').textContent = 'Мелодия выбрана. Сохрани будильник, чтобы применить';
  });
  document.querySelector('#music-volume').addEventListener('input',event=>{
    volume = Number(event.target.value)/100;
    renderSelection();
    document.querySelector('#music-status').textContent=volume===0?'Громкость 0% — демобудильник будет без звука':'Громкость изменена. Сохрани будильник, чтобы применить';
  });
  document.querySelector('#music-choose').addEventListener('click',()=>{
    document.querySelector('#music-file').value = '';
    document.querySelector('#music-file').click();
  });
  document.querySelector('#music-file').addEventListener('change',event=>{
    const file = event.target.files[0];
    if (!file) return;
    if (!file.size || (!file.type.startsWith('audio/') && !/\.(mp3|wav|m4a|aac|ogg|flac)$/i.test(file.name))) { toast('Выбери непустой аудиофайл'); return; }
    stopPreview();
    const custom = {id:makeId('custom-audio-'),title:file.name,src:URL.createObjectURL(file)};
    customTracks.set(custom.id,custom); selected=custom.id;
    renderSelection();
    document.querySelector('#music-status').textContent = 'Свой файл выбран для этого сеанса. После перезагрузки выбери его снова';
  });
  async function togglePreview() {
    if (previewRequested || !preview.paused) { stopPreview(); return; }
    const generation = ++previewGeneration;
    previewRequested = true;
    syncPreviewButton();
    if (preview.getAttribute('src') !== track().src) preview.src = track().src;
    preview.volume = volume;
    try {
      await preview.play();
      if (generation !== previewGeneration) { if (!previewRequested) preview.pause(); return; }
      previewRequested = false;
      syncPreviewButton();
    } catch {
      if (generation === previewGeneration) {
        previewRequested = false;
        syncPreviewButton();
        document.querySelector('#music-status').textContent = 'Не удалось открыть аудио. Выбери другую мелодию';
      }
    }
  }
  document.querySelector('#music-play').addEventListener('click',togglePreview);

  preview.addEventListener('ended',()=>{previewRequested=false;syncPreviewButton();});
  preview.addEventListener('pause',syncPreviewButton);
  preview.addEventListener('play',syncPreviewButton);
  preview.addEventListener('error',()=>{
    previewRequested=false;
    syncPreviewButton();
    document.querySelector('#music-status').textContent = 'Не удалось открыть аудио. Выбери другую мелодию';
  });
  alarm.addEventListener('error',()=>{if(shouldRing)message('Не удалось открыть мелодию. Можно продолжить задания или выбрать другую запись после закрытия демо',true);});
  document.querySelector('#resume-alarm-audio').addEventListener('click',()=>{if(shouldRing)retry();});
  renderSelection();
  async function arm(){
    if(shouldRing)return false;
    const generation=ringGeneration;alarm.src=track().src;alarm.volume=0;
    try{await alarm.play();if(!shouldRing && ringGeneration===generation){alarm.pause();alarm.currentTime=0;alarm.volume=volume;}return true;}
    catch{return false;}
  }
  return {ring,quiet,restore,stop,stopPreview,selection,configure,arm};
})();
