'use strict';

const UX = (() => {
  let pendingRemoval = null;
  const element = selector => document.querySelector(selector);
  function readState(key, items) {
    let value;
    let repaired = false;
    try {
      const raw = localStorage.getItem(key);
      value = raw === null ? {} : JSON.parse(raw);
      if (!value || typeof value !== 'object' || Array.isArray(value)) { value = {}; repaired = true; }
    } catch { value = {}; repaired = true; }
    const rawCustom = Array.isArray(value.custom) ? value.custom : [];
    const custom = rawCustom.filter(item => item && typeof item.id === 'string' && typeof item.name === 'string' && item.name.trim() && typeof item.referenceId === 'string').map(item => ({...item, name:item.name.trim().slice(0,60)}));
    const ids = new Set([...items, ...custom].map(item => item.id));
    const rawAlarms = Array.isArray(value.alarms) ? value.alarms : [];
    const alarms = rawAlarms.filter(alarm => alarm && typeof alarm.id === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(alarm.time) && Array.isArray(alarm.days) && Array.isArray(alarm.items)).map(alarm => {
      const days = [...new Set(alarm.days.filter(day => Number.isInteger(day) && day >= 0 && day <= 6))].sort((a,b)=>a-b);
      const selected = [...new Set(alarm.items.filter(id=>ids.has(id)))];
      return {...alarm, days, items:selected, enabled:Boolean(alarm.enabled && days.length && selected.length), demo:Boolean(alarm.demo)};
    });
    repaired ||= custom.length !== rawCustom.length || alarms.length !== rawAlarms.length || (value.alarms !== undefined && !Array.isArray(value.alarms)) || (value.custom !== undefined && !Array.isArray(value.custom));
    if (repaired) {
      element('#storage-warning').hidden = false;
      element('#storage-warning').textContent = 'Часть сохранённых настроек не удалось прочитать. Проверь будильники перед сохранением — исходные данные пока не перезаписаны';
    }
    const kitchenItems=[...new Set((Array.isArray(value.kitchenItems)?value.kitchenItems:alarms.flatMap(alarm=>alarm.items)).filter(id=>ids.has(id)))];
    return {alarms, custom, kitchenItems, pet:value.pet, audio:value.audio && typeof value.audio === 'object' && !Array.isArray(value.audio) ? value.audio : {}};
  }
  function clearEditorError() {
    element('#editor-error').textContent = '';
    document.querySelectorAll('.field-error').forEach(node=>node.remove());
    document.querySelectorAll('#alarm-form [aria-invalid],#repeat-settings [aria-invalid],#kitchen-setup [aria-invalid]').forEach(control=>{
      control.removeAttribute('aria-invalid');
      const ids = (control.getAttribute('aria-describedby') || '').split(/\s+/).filter(id=>id && id !== 'editor-error' && !id.startsWith('field-error-'));
      if (ids.length) control.setAttribute('aria-describedby',ids.join(' ')); else control.removeAttribute('aria-describedby');
    });
  }
  function editorError(message, selector) {
    clearEditorError();
    const error = element('#editor-error');
    error.textContent = message;
    const control = selector ? element(selector) : null;
    if (control) {
      control.setAttribute('aria-invalid','true');
      const inline=document.createElement('p');inline.className='field-error';inline.id=`field-error-${control.id}`;inline.textContent=message;
      if(control.matches('fieldset'))control.append(inline);else control.after(inline);
      control.setAttribute('aria-describedby',`${control.getAttribute('aria-describedby') || ''} ${inline.id}`.trim());
    }
    toast(message,'error');
    if (control) {
      if (!control.matches('input,button,select')) control.setAttribute('tabindex','-1');
      control.focus({preventScroll:true});
      control.scrollIntoView({block:'center',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});
    }
  }
  async function photoProblem(file) {
    if (!file || file.size === 0) return 'Снимок пустой. Сделай новый снимок';
    if (file.type === 'image/svg+xml' || /\.svg$/i.test(file.name) || (!file.type.startsWith('image/') && !/\.(jpe?g|png|webp|heic|heif|avif)$/i.test(file.name))) return 'Не удалось получить фотографию. Сделай снимок ещё раз';
    if (file.size > 15 * 1024 * 1024) return 'Фото больше 15 МБ. Сделай новый снимок';
    const decoded = await new Promise(resolve=>{
      const url = URL.createObjectURL(file);
      const image = new Image();
      let completed = false;
      const finish = result => {
        if (completed) return;
        completed = true;
        clearTimeout(timeout);
        URL.revokeObjectURL(url);
        resolve(result);
      };
      const timeout = setTimeout(()=>finish(false),5000);
      image.onload = ()=>finish(image.naturalWidth > 0 && image.naturalHeight > 0);
      image.onerror = ()=>finish(false);
      image.src = url;
    });
    return decoded ? '' : 'Не удалось открыть фото. Сделай новый снимок';
  }
  function confirmRemoval(title, description, confirmLabel='Удалить', cancelLabel='Оставить') {
    if (pendingRemoval) return Promise.resolve(false);
    element('#confirm-removal [value=delete]').textContent=confirmLabel;
    element('#confirm-removal [value=cancel]').textContent=cancelLabel;
    element('#removal-title').textContent = title;
    element('#removal-description').textContent = description;
    const dialog = element('#confirm-removal');
    dialog.returnValue = 'cancel';
    return new Promise(resolve=>{pendingRemoval=resolve; dialog.showModal();});
  }
  element('#confirm-removal').addEventListener('close',()=>{
    const resolve = pendingRemoval;
    pendingRemoval = null;
    resolve?.(element('#confirm-removal').returnValue === 'delete');
  });
  return {readState, clearEditorError, editorError, photoProblem, confirmRemoval};
})();
