'use strict';

// Общая кухня готовится один раз, ежедневная настройка остаётся на герое
const KitchenSetup=(()=>{
  const dialog=document.querySelector('#kitchen-setup');
  let afterSave=null,initial='';
  const draft=()=>JSON.stringify({items:checked('items'),name:$('#custom-name').value,photo:Boolean(customReference)});
  function open(options={}){
    if(dialog.open)return;
    editorVersion++;afterSave=options.onSave||null;renderItems(state.kitchenItems);
    $('#custom-name').value='';customReference=null;$('#custom-photo-status').textContent='Фотообразец останется до удаления предмета';
    UX.clearEditorError();initial=draft();dialog.showModal();
  }
  async function close(){
    if(initial!==draft() && !await UX.confirmRemoval('Закрыть без сохранения?','Выбор предметов не изменится. Уже добавленные свои предметы останутся в списке','Закрыть без сохранения','Продолжить выбор'))return;
    editorVersion++;dialog.close();afterSave=null;
  }
  $('#kitchen-close').addEventListener('click',close);
  dialog.addEventListener('cancel',event=>{event.preventDefault();close();});
  $('#kitchen-save').addEventListener('click',()=>{
    const items=checked('items');
    if(!items.length){UX.editorError('Отметь хотя бы один предмет на кухне','#editor-items');return;}
    if($('#custom-name').value.trim() || customReference){UX.editorError('Добавь свой предмет кнопкой ниже или очисти незавершённое название','#custom-add');return;}
    const previous=state.kitchenItems,alarms=state.alarms;
    state.kitchenItems=items;state.alarms=state.alarms.map(alarm=>({...alarm,items:[...items]}));
    if(!persist()){state.kitchenItems=previous;state.alarms=alarms;return;}
    editorVersion++;dialog.close();UX.clearEditorError();renderHome();toast('Предметы на кухне сохранены');
    document.dispatchEvent(new Event('kitchen-updated'));const done=afterSave;afterSave=null;done?.();
  });
  document.addEventListener('kitchen-setup-requested',event=>open({onSave:()=>openEditor(event.detail?.alarmId||null)}));
  return {open};
})();

(()=>{
  const repeat=$('#repeat-settings'),melody=$('#melody-settings');
  function sync(){const days=checked('days').map(Number);$('#repeat-summary').textContent=days.length===7?'Каждый день':days.length===5&&days.every((d,i)=>d===i)?'Пн — Пт':days.length?formatDays(days):'Выбери дни';}
  $('#editor-repeat').addEventListener('click',()=>repeat.showModal());
  $('#editor-sound').addEventListener('click',()=>melody.showModal());
  melody.addEventListener('close',()=>AlarmAudio.stopPreview());
  $('#day-picker').addEventListener('change',sync);document.addEventListener('alarm-editor-opened',sync);
})();
