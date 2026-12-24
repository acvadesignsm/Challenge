'use strict';

// Только поток камеры: выбора файла, URL и загрузки из галереи здесь нет
const LiveCamera = (() => {
  const dialog = document.querySelector('#camera-capture');
  const video = document.querySelector('#capture-video');
  const shutter = document.querySelector('#capture-shutter');
  const retry = document.querySelector('#capture-retry');
  const status = document.querySelector('#capture-status');
  let stream = null, pending = null, generation = 0, facing = 'environment', failed = false;
  function release() { generation++; stream?.getTracks().forEach(track=>track.stop()); stream=null; video.srcObject=null; shutter.disabled=true; }
  function finish(photo, error=false) {
    const task = pending; pending=null; release();
    if (dialog.open) dialog.close();
    if (task) error ? task.reject(new Error('Camera unavailable')) : task.resolve(photo);
  }
  async function start(initialStream=null) {
    release(); const attempt=generation; failed=false; retry.hidden=true;
    status.textContent='Разреши камеру, чтобы сделать новый снимок';
    try {
      if (!navigator.mediaDevices?.getUserMedia) throw new Error('Unsupported');
      const next = initialStream || await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:facing},width:{ideal:1280},height:{ideal:960}},audio:false});
      if (!pending || attempt!==generation) { next.getTracks().forEach(track=>track.stop()); return; }
      stream=next;
      next.getVideoTracks().forEach(track=>track.addEventListener('ended',()=>{
        if (!pending || stream!==next) return;
        failed=true; release(); retry.hidden=false; status.textContent='Камера отключилась. Повтори доступ к камере или вернись к заданиям';
      }));
      video.srcObject=stream; await video.play();
      if (!pending || attempt!==generation) return;
      status.textContent=facing==='user' ? 'Покажи зубную щётку во рту и нажми «Сделать снимок»' : 'Наведи камеру на предмет и нажми «Сделать снимок»';
      shutter.disabled=false;
    } catch {
      if (!pending || attempt!==generation) return;
      failed=true; release(); retry.hidden=false;
      status.textContent='Камера недоступна. Разреши доступ в браузере и повтори или закрой камеру для аварийного отключения';
    }
  }
  function capture(mode, initialStream=null) {
    if (pending) { initialStream?.getTracks().forEach(track=>track.stop()); return Promise.resolve(null); }
    facing=mode; failed=false; dialog.showModal();
    const promise=new Promise((resolve,reject)=>pending={resolve,reject}); start(initialStream); return promise;
  }
  shutter.addEventListener('click',()=>{
    if (!pending || shutter.disabled || !video.videoWidth || !video.videoHeight) return;
    shutter.disabled=true;
    const task=pending;
    const canvas=document.createElement('canvas');canvas.width=video.videoWidth;canvas.height=video.videoHeight;
    canvas.getContext('2d').drawImage(video,0,0);
    canvas.toBlob(blob=>{
      canvas.width=0;canvas.height=0;
      if (pending!==task) return;
      if (blob) finish(new File([blob],'camera-photo.jpg',{type:'image/jpeg',lastModified:Date.now()}));
      else { status.textContent='Не удалось сделать снимок. Попробуй ещё раз'; shutter.disabled=false; }
    },'image/jpeg',.9);
  });
  retry.addEventListener('click',()=>start());
  document.querySelector('#capture-close').addEventListener('click',()=>finish(null,failed));
  dialog.addEventListener('cancel',event=>{event.preventDefault();finish(null,failed);});
  document.addEventListener('visibilitychange',()=>{
    if (document.hidden && pending) { release(); failed=true; retry.hidden=false; status.textContent='Камера остановлена. Нажми «Повторить доступ к камере», чтобы продолжить'; }
  });
  function preview(mode,host,onError) {
    let feed=null,closed=false;
    const mini=document.createElement('video');mini.autoplay=true;mini.playsInline=true;mini.muted=true;
    mini.setAttribute('aria-label',mode==='user'?'Превью фронтальной камеры':'Превью камеры кухни');
    const label=host.querySelector('span');host.prepend(mini);
    function close(){closed=true;feed?.getTracks().forEach(track=>track.stop());feed=null;mini.srcObject=null;document.removeEventListener('visibilitychange',hide);}
    function fail(){if(closed)return;close();onError();}
    function hide(){if(document.hidden)fail();}
    document.addEventListener('visibilitychange',hide);
    (async()=>{
      try {
        if(!navigator.mediaDevices?.getUserMedia)throw new Error('Unsupported');
        const next=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:mode},width:{ideal:1280},height:{ideal:960}},audio:false});
        if(closed){next.getTracks().forEach(track=>track.stop());return;}
        feed=next;next.getVideoTracks().forEach(track=>track.addEventListener('ended',fail));
        mini.srcObject=next;await mini.play();
        if(!closed)label.textContent='Камера включена — разверни для снимка';
      }catch{fail();}
    })();
    return {close,takeStream(){const next=feed;feed=null;close();return next;}};
  }
  return {capture,preview};
})();
