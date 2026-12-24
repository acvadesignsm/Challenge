'use strict';

// Весь прогресс этого каркаса демонстрационный и хранится только в браузере
const PET_STAGES = [
  {name:'Малыш', threshold:0, next:3},
  {name:'Подросший', threshold:3, next:7},
  {name:'Взрослый', threshold:7, next:null}
];
const storedPet = state.pet && typeof state.pet === 'object' ? state.pet : {};
state.pet = {
  food: Number.isSafeInteger(storedPet.food) && storedPet.food >= 0 ? storedPet.food : 0,
  feedings: Number.isSafeInteger(storedPet.feedings) && storedPet.feedings >= 0 ? storedPet.feedings : 0,
  rewardedDays: Array.isArray(storedPet.rewardedDays) ? [...new Set(storedPet.rewardedDays.filter(day => typeof day === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(day)))] : []
};
let petJoyTimer;
let petFeedTimer;
let petPreview = null;

function petLocalDay() {
  const date = new Date();
  return `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')}`;
}
function petStageIndex(pet = state.pet) {
  return pet.feedings >= 7 ? 2 : pet.feedings >= 3 ? 1 : 0;
}
function renderPet(message) {
  const pet = petPreview || state.pet;
  const index = petStageIndex(pet);
  const stage = PET_STAGES[index];
  const card = document.querySelector('.pet-card');
  card.dataset.stage = String(index);
  document.querySelectorAll('[data-pet-step]').forEach(step=>{
    const current=Number(step.dataset.petStep)===index;
    step.classList.toggle('is-current',current);
    step.classList.toggle('is-grown',Number(step.dataset.petStep)<index);
    if(current)step.setAttribute('aria-current','step');else step.removeAttribute('aria-current');
  });
  document.querySelector('#pet-mood').textContent=document.querySelector('.pet-creature').classList.contains('is-happy')?'Радуется':'Спокоен';
  document.querySelector('#pet-stage').textContent = stage.name + (petPreview ? ' · демо' : '');
  document.querySelector('#pet-food').textContent = String(pet.food);
  document.querySelector('#pet-feed').disabled = pet.food < 1;
  const progress = document.querySelector('#pet-growth');
  progress.max = stage.next || 7;
  progress.value = Math.min(pet.feedings, progress.max);
  progress.setAttribute('aria-valuetext', stage.next ? `${pet.feedings} из ${stage.next} кормлений, ${stage.name}` : 'Взрослый питомец');
  document.querySelector('#pet-growth-label').textContent = stage.next ? `Кормлений: ${pet.feedings} из ${stage.next}` : 'Вырос! Можно кормить дальше';
  document.querySelector('#pet-demo-exit').hidden = !petPreview;
  document.querySelector('#pet-demo-start').textContent = petPreview ? 'Начать демо заново' : 'Попробовать кормление';
  document.querySelector('#pet-demo-note').textContent = petPreview ? 'Демопитомец · 7 тестовых порций. Корми кнопкой выше: рост после 3 и 7 кормлений. Прогресс не сохраняется' : 'Посмотри кормление и рост на тестовом питомце — твой прогресс сохранится';
  document.querySelector('#pet-message').textContent = message || (petPreview ? (pet.food ? 'Демо готово! Нажми «Покормить · 1 порция»' : 'Демо завершено — питомец вырос! Можно начать заново или вернуться к своему') : (pet.food ? 'Порции можно копить и тратить в любое время' : state.pet.rewardedDays.includes(petLocalDay()) ? 'Порция за сегодня уже получена — новая завтра' : 'Еда появится после первого успешного дня'));
}
function rejoicePet() {
  const creature = document.querySelector('.pet-creature');
  clearTimeout(petJoyTimer);
  creature.classList.remove('is-happy');
  // Перезапуск анимации также при повторном успешном проходе
  void creature.offsetWidth;
  creature.classList.add('is-happy');
  document.querySelector('#pet-mood').textContent='Радуется';
  petJoyTimer = setTimeout(()=>{creature.classList.remove('is-happy');document.querySelector('#pet-mood').textContent='Спокоен';},3000);
}
function rewardPetForDay() {
  const day = petLocalDay();
  if (state.pet.rewardedDays.includes(day)) {
    rejoicePet();
    const message = 'Питомец радуется! Порция за сегодня уже получена';
    renderPet(message);
    return message;
  }
  const previous = state.pet;
  state.pet = {...previous, food:previous.food+1, rewardedDays:[...previous.rewardedDays,day]};
  if (!persist()) {
    state.pet = previous;
    const message = 'Не удалось сохранить порцию — проверь доступное место в браузере';
    renderPet(message);
    return message;
  }
  rejoicePet();
  const message = 'Питомец радуется! +1 порция за сегодняшний демоподъём';
  renderPet(message);
  return message;
}
document.addEventListener('alarm-completed', event => {
  event.detail.session.petRewardMessage = rewardPetForDay();
});
document.querySelector('#pet-feed').addEventListener('click',()=>{
  if (petPreview) {
    if (!petPreview.food) return;
    const before = petStageIndex(petPreview);
    petPreview.food--; petPreview.feedings++;
    animateFeeding(); rejoicePet();
    renderPet(petStageIndex(petPreview)!==before ? `Демо: новая стадия — ${PET_STAGES[petStageIndex(petPreview)].name.toLowerCase()}` : 'Демо: ням! Корм и крошки — всё как у твоего питомца');
    return;
  }
  if (state.pet.food < 1) { renderPet('Сейчас еды нет — новая порция за следующий успешный день'); return; }
  const before = petStageIndex();
  const previous = state.pet;
  state.pet = {...previous, food:previous.food-1, feedings:previous.feedings+1};
  if (!persist()) { state.pet = previous; renderPet('Кормление не сохранено, порция не потрачена'); return; }
  animateFeeding();
  const grown = petStageIndex() !== before;
  rejoicePet();
  renderPet(grown ? `Спасибо за еду! Новая стадия: ${PET_STAGES[petStageIndex()].name.toLowerCase()}` : 'Ням! Питомец сыт и доволен');
});
document.addEventListener('visibilitychange',()=>{if(!document.hidden)renderPet();});
renderPet();

function animateFeeding() {
  const scene = document.querySelector('.pet-scene');
  scene.classList.remove('is-feeding'); void scene.offsetWidth; scene.classList.add('is-feeding');
  const crumbs = document.querySelector('.pet-crumbs');
  crumbs.replaceChildren();
  for (let i=0;i<9;i++) {
    const crumb = document.createElement('i');
    crumb.style.setProperty('--dx',`${(i-4)*15}px`);
    crumb.style.setProperty('--dy',`${-30-(i%3)*16}px`);
    crumb.style.setProperty('--delay',`${i*.035}s`);
    crumbs.append(crumb);
  }
  clearTimeout(petFeedTimer);
  petFeedTimer=setTimeout(()=>scene.classList.remove('is-feeding'),2800);
}

document.querySelector('#pet-demo-start').addEventListener('click',()=>{
  petPreview = {food:7,feedings:0}; renderPet();
  document.querySelector('#pet-feed').focus({preventScroll:true});
  document.querySelector('.pet-scene').scrollIntoView({block:'center',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});
});
document.querySelector('#pet-demo-exit').addEventListener('click',()=>{
  petPreview = null; renderPet();
  document.querySelector('#pet-demo-start').focus({preventScroll:true});
});

// Ручная остановка фонового движения дополнительно к системному reduced-motion
const petMotionButton=document.querySelector('#pet-motion');
petMotionButton.addEventListener('click',()=>{
  const paused=document.querySelector('.pet-card').dataset.motion!=='paused';
  petMotionButton.textContent=paused?'Включить анимацию':'Остановить анимацию';
  document.querySelector('.pet-card').dataset.motion=paused?'paused':'playing';
});
