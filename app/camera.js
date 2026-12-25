'use strict';

// Один живой video для маленького превью и съёмки, без выбора файла из галереи
const LiveCamera=(()=>{
  const dialog=document.querySelector('#camera-capture'),video=document.querySelector('#capture-video');
  const shutter=document.querySelector('#capture-shutter'),retry=document.querySelector('#capture-retry'),status=document.querySelector('#capture-status');
  let stream=null,pending=null,generation=0,facing='environment',failed=false;
  const stop=feed=>feed?.getTracks().forEach(track=>track.stop());
  function park(){if(video.parentElement!==dialog)dialog.insertBefore(video,shutter);}
  function release(){generation++;stop(stream);stream=null;video.srcObject=null;shutter.disabled=true;shutter.textContent='Сделать снимок';shutter.removeAttribute('aria-busy');}
  function finish(photo,error=false){const task=pending;pending=null;release();if(dialog.open)dialog.close();if(task)error?task.reject(new Error('Camera unavailable')):task.resolve(photo);}
  async function frame(current){
    const deadline=Date.now()+8000;
    while(current()){
      if(video.readyState>=2 && video.videoWidth>0 && video.videoHeight>0)return true;
      if(Date.now()>=deadline)throw new Error('Frame unavailable');
      await new Promise(resolve=>setTimeout(resolve,50));
    }
    return false;
  }
  async function start(incoming=null){
    // При разворачивании не отсоединяем готовый поток от того же video
    if(incoming && video.srcObject===incoming){generation++;stream=incoming;shutter.disabled=true;}
    else release();
    const attempt=generation;failed=false;retry.hidden=true;status.textContent='Включаем камеру, ждём первый кадр…';
    try{
      if(!navigator.mediaDevices?.getUserMedia)throw new Error('Unsupported');
      const next=incoming||await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:facing},width:{ideal:1280},height:{ideal:960}},audio:false});
      if(!pending || attempt!==generation){stop(next);return;}
      stream=next;next.getVideoTracks().forEach(track=>track.addEventListener('ended',()=>{
        if(!pending || stream!==next)return;
        failed=true;release();retry.hidden=false;status.textContent='Камера отключилась. Нажми «Перезапустить камеру» или вернись к заданиям';
      }));
      if(video.srcObject!==next)video.srcObject=next;
      video.muted=true;video.playsInline=true;await video.play();
      if(!await frame(()=>Boolean(pending)&&attempt===generation))return;
      status.textContent=facing==='user'?'Покажи зубную щётку во рту и нажми «Сделать снимок»':'Наведи камеру на предмет и нажми «Сделать снимок»';shutter.disabled=false;
    }catch{
      if(!pending || attempt!==generation)return;
      failed=true;release();retry.hidden=false;status.textContent='Не удалось получить кадр камеры. Нажми «Перезапустить камеру» или закрой её для аварийного отключения';
    }
  }
  function capture(mode,incoming=null){
    if(pending){stop(incoming);return Promise.resolve(null);}
    facing=mode;failed=false;park();dialog.showModal();
    const result=new Promise((resolve,reject)=>pending={resolve,reject});start(incoming);return result;
  }
  function dataURLBlob(canvas){
    const url=canvas.toDataURL('image/jpeg',.88),parts=url.split(',');
    if(!/^data:image\//.test(parts[0])||!parts[1])throw new Error('Image unavailable');
    const bytes=Uint8Array.from(atob(parts[1]),char=>char.charCodeAt(0));
    return new Blob([bytes],{type:parts[0].slice(5).split(';')[0]});
  }
  function encode(canvas){
    return new Promise((resolve,reject)=>{
      let complete=false;
      const done=blob=>{if(complete)return;complete=true;clearTimeout(timer);blob&&blob.size?resolve(blob):reject(new Error('Image unavailable'));};
      const fallback=()=>{if(complete)return;try{done(dataURLBlob(canvas));}catch{done(null);}};
      const timer=setTimeout(fallback,8000);
      try{if(typeof canvas.toBlob==='function')canvas.toBlob(blob=>blob?.size?done(blob):fallback(),'image/jpeg',.88);else fallback();}catch{fallback();}
    });
  }
  shutter.addEventListener('click',async()=>{
    if(!pending||shutter.disabled)return;
    const task=pending,attempt=generation;let canvas;
    shutter.disabled=true;shutter.textContent='Сохраняем снимок…';shutter.setAttribute('aria-busy','true');
    try{
      if(!await frame(()=>pending===task&&generation===attempt))return;
      const scale=Math.min(1,1280/Math.max(video.videoWidth,video.videoHeight));
      canvas=document.createElement('canvas');canvas.width=Math.max(1,Math.round(video.videoWidth*scale));canvas.height=Math.max(1,Math.round(video.videoHeight*scale));
      const context=canvas.getContext('2d');if(!context)throw new Error('Canvas unavailable');context.drawImage(video,0,0,canvas.width,canvas.height);
      const blob=await encode(canvas);
      if(pending!==task||attempt!==generation)return;
      finish(new File([blob],'camera-photo.jpg',{type:blob.type||'image/jpeg',lastModified:Date.now()}));
    }catch{
      if(pending!==task||attempt!==generation)return;
      status.textContent='Снимок не сохранился. Нажми «Сделать снимок» ещё раз или перезапусти камеру';retry.hidden=false;shutter.disabled=false;
    }finally{
      if(canvas){canvas.width=0;canvas.height=0;}
      if(pending===task){shutter.textContent='Сделать снимок';shutter.removeAttribute('aria-busy');}
    }
  });
  retry.addEventListener('click',()=>start());
  document.querySelector('#capture-close').addEventListener('click',()=>finish(null,failed));
  dialog.addEventListener('cancel',event=>{event.preventDefault();finish(null,failed);});
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&pending){failed=true;release();retry.hidden=false;status.textContent='Камера остановлена. Нажми «Перезапустить камеру», чтобы продолжить';}});
  function preview(mode,host,onError){
    let feed=null,closed=false;
    video.autoplay=true;video.playsInline=true;video.muted=true;
    const label=host.querySelector('span');host.prepend(video);
    function close(transferred=false){if(closed)return;closed=true;stop(feed);feed=null;if(!transferred){video.srcObject=null;park();}document.removeEventListener('visibilitychange',hide);}
    function fail(){if(closed)return;close();onError();}
    function hide(){if(document.hidden)fail();}
    document.addEventListener('visibilitychange',hide);
    (async()=>{try{
      if(!navigator.mediaDevices?.getUserMedia)throw new Error('Unsupported');
      const next=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:mode},width:{ideal:1280},height:{ideal:960}},audio:false});
      if(closed){stop(next);return;}feed=next;next.getVideoTracks().forEach(track=>track.addEventListener('ended',fail));
      video.srcObject=next;await video.play();
      if(await frame(()=>!closed))label.textContent='Нажми на превью, чтобы открыть камеру';
    }catch{fail();}})();
    return {close,takeStream(){const next=feed;feed=null;close(true);return next;}};
  }
  return {capture,preview};
})();
