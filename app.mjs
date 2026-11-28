import {calorieEstimate,suggestions,filterFoods,totals} from './nutrition.mjs';
const $ = id => document.getElementById(id);
const escapeHTML = value => String(value).replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const number = n => new Intl.NumberFormat('en-IN').format(n);
let diet='all',proteinDiet='all',diary=[],nextEntry=1,currentMeals=[],toastTimer;
function selectButton(group,key,value){group.querySelectorAll('button').forEach(button=>{const selected=button.dataset[key]===value;button.classList.toggle('selected',selected);button.setAttribute('aria-pressed',String(selected));});}
function toast(message){$('toast').textContent=message;$('toast').classList.add('visible');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').classList.remove('visible'),2600);}

$('menu').addEventListener('click',()=>{const open=$('menu').getAttribute('aria-expanded')!=='true';$('menu').setAttribute('aria-expanded',String(open));$('menu').setAttribute('aria-label',open?'Close menu':'Open menu');$('navLinks').classList.toggle('open',open);});
$('navLinks').addEventListener('click',event=>{if(event.target.closest('a')){$('navLinks').classList.remove('open');$('menu').setAttribute('aria-expanded','false');$('menu').setAttribute('aria-label','Open menu');}});
document.addEventListener('keydown',event=>{if(event.key==='Escape'){$('navLinks').classList.remove('open');$('menu').setAttribute('aria-expanded','false');$('menu').setAttribute('aria-label','Open menu');}});

$('calorieForm').addEventListener('submit',event=>{
 event.preventDefault();
 const result=calorieEstimate({age:Number($('age').value),height:Number($('height').value),weight:Number($('weight').value),sex:$('sex').value,activity:Number($('activity').value),goal:$('goal').value,eligible:$('eligible').checked});
 if(result.error){$('calcResult').innerHTML='<span class="eyebrow">LET’S CHECK YOUR STARTING POINT</span><h3>A little care<br>comes first.</h3><p class="calc-error"></p><p>Please review your details and eligibility before calculating.</p>';$('calcResult').querySelector('.calc-error').textContent=result.error;return;}
 const labels={maintain:'Estimated maintenance',lose:'A modest deficit scenario',gain:'A modest surplus scenario'};
 $('calcResult').innerHTML=`<span class="eyebrow">YOUR ESTIMATED DAILY TARGET</span><div class="result-number">${number(result.target)}</div><span class="result-unit">kcal / day</span><h3 class="result-label">${labels[result.goal]}</h3><p>A starting estimate to help you understand your daily energy needs.</p><div class="result-skeleton"><span>Resting energy</span><b>${number(result.resting)} kcal</b></div><div class="result-skeleton"><span>Daily maintenance</span><b>${number(result.maintenance)} kcal</b></div><button type="button" class="button dark" id="useTarget">Explore meals around this target <span>↗</span></button><p class="estimate-note">An estimate, not a prescription. Activity, body composition and health can change your needs. Optional ±10% scenarios do not predict weight change.</p>`;
 $('useTarget').addEventListener('click',()=>{const mealBudget=Math.max(200,Math.min(800,Math.round(result.target*.3/25)*25));$('budget').value=String(mealBudget);renderMeals();$('meals').scrollIntoView({behavior:motionPaused?'instant':'smooth',block:'start'});toast(`Meal budget set to ${mealBudget} kcal — you can adjust it.`);});
});
function renderMeals(){
 const budget=Number($('budget').value);$('budgetValue').textContent=`${budget} kcal`;currentMeals=suggestions(diet,budget);
 if(!currentMeals.length){$('mealGrid').innerHTML='<div class="empty-meals"><h3>A little more room?</h3><p>No sample combinations fit this budget and preference. Increase the meal budget or try another filter.</p></div>';return;}
 $('mealGrid').innerHTML=currentMeals.map((meal,index)=>{
  const counted=new Map();meal.items.forEach(f=>{const old=counted.get(f.id);counted.set(f.id,{food:f,count:(old?.count||0)+1});});
  const portions=[...counted.values()].map(({food,count})=>`${count>1?count+' × ':''}${food.portion} ${food.name.toLowerCase()}`).join(' · ');
  const allergens=[...new Set(meal.items.map(f=>f.allergens))].join('; ');
  return `<article class="meal-card"><div class="meal-card-top"><span><i class="diet-dot ${meal.veg?'':'nonveg'}"></i>${meal.veg?'VEGETARIAN':'NON-VEGETARIAN'}</span><strong>${meal.cal} <small>kcal</small></strong></div><h3>${escapeHTML(meal.name)}</h3><p>${escapeHTML(meal.note)}</p><div class="meal-portions">${escapeHTML(portions)}</div><div class="meal-macros"><span><b>${meal.p}g</b> protein</span><span><b>${meal.c}g</b> carbs</span><span><b>${meal.f}g</b> fat</span></div><button class="button" data-add="${index}">Add to sample diary <span>+</span></button><details><summary>Ingredients &amp; allergen notes</summary><p>${escapeHTML(allergens)}. Check the actual recipe and packaging; this is not an allergy-safe recommendation.</p></details></article>`;
 }).join('');
}
$('dietFilter').addEventListener('click',event=>{const button=event.target.closest('[data-diet]');if(!button)return;diet=button.dataset.diet;selectButton($('dietFilter'),'diet',diet);renderMeals();});
$('budget').addEventListener('input',renderMeals);
$('mealGrid').addEventListener('click',event=>{const button=event.target.closest('[data-add]');if(!button)return;const meal=currentMeals[Number(button.dataset.add)];if(!meal)return;diary.push({...meal,entryId:nextEntry++});renderDiary();toast(`${meal.name} added to your sample diary.`);});
function renderDiary(){const sum=totals(diary);$('diaryCal').textContent=number(sum.cal);$('diaryP').textContent=`${sum.p}g`;$('diaryC').textContent=`${sum.c}g`;$('diaryF').textContent=`${sum.f}g`;$('clearDiary').disabled=diary.length===0;$('diaryList').innerHTML=diary.length?diary.map(meal=>`<div class="diary-row"><div>${escapeHTML(meal.name)}<small>${meal.cal} kcal · ${meal.p}g protein</small></div><button data-remove="${meal.entryId}" aria-label="Remove ${escapeHTML(meal.name)}">×</button></div>`).join(''):'<p class="diary-empty">Your next choice starts above. Add a meal to see it here.</p>';}
$('clearDiary').addEventListener('click',()=>{diary=[];renderDiary();toast('Sample diary cleared.');});
$('diaryList').addEventListener('click',event=>{const button=event.target.closest('[data-remove]');if(!button)return;diary=diary.filter(x=>x.entryId!==Number(button.dataset.remove));renderDiary();toast('Meal removed from the sample diary.');});

const nutrientExamples={macro:[{name:'Protein',value:'52g',width:52,color:'#d38b38'},{name:'Carbohydrates',value:'139g',width:70,color:'#66836a'},{name:'Fat',value:'41g',width:63,color:'#aa8090'}],micro:[{name:'Calcium',value:'420mg',width:42,color:'#d38b38'},{name:'Iron',value:'8mg',width:58,color:'#66836a'},{name:'Vitamin C',value:'54mg',width:68,color:'#cbaa5e'},{name:'Vitamin D',value:'Unknown',width:0,color:'#aa8090'}]};
function renderNutrients(type){if(!Object.hasOwn(nutrientExamples,type))return;$('nutrientDisplay').innerHTML=nutrientExamples[type].map(x=>x.value==='Unknown'?`<div class="unknown-line"><span>${x.name}</span><span>Unknown · food data unavailable</span></div>`:`<div class="nutrient-row"><div class="nutrient-label"><span>${x.name}</span><b>${x.value}</b></div><div class="nutrient-bar"><i></i></div></div>`).join('')+`<p class="nutrient-explainer">Illustrative app view. Bar lengths demonstrate the interface; they are not personalised nutrient recommendations. ${type==='micro'?'Unknown is kept distinct from zero.':'Your daily log brings protein, carbs and fat together.'}</p>`;$('nutrientDisplay').querySelectorAll('.nutrient-bar').forEach((bar,index)=>{const entry=nutrientExamples[type].filter(x=>x.value!=='Unknown')[index];bar.style.setProperty('--w',`${entry.width}%`);bar.style.setProperty('--c',entry.color);});}
$('nutrientTabs').addEventListener('click',event=>{const button=event.target.closest('[data-nutrient]');if(!button)return;selectButton($('nutrientTabs'),'nutrient',button.dataset.nutrient);renderNutrients(button.dataset.nutrient);});
const week=[1820,2010,1940,2110,1880,2060,1960],month=[1820,2010,1940,2110,1880,2060,1960,1990,1850,2200,2090,1930,2040,1980,2100,1910,1850,2050,2140,1920,2010,1970,2120,1890,2060,1950,2100,1880,2020,2000];
function renderHistory(range){const values=range==='month'?month:week;$('historyTitle').textContent=range==='month'?'Your month, in perspective.':'A week of awareness.';$('historyBars').classList.toggle('month',range==='month');$('historyBars').innerHTML=values.map((value,index)=>{const label=range==='week'?['M','T','W','T','F','S','S'][index]:([0,4,9,14,19,24,29].includes(index)?String(index+1):'');const day=range==='week'?['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'][index]:`Day ${index+1}`;return `<div class="history-bar-wrap"><div class="history-bar" tabindex="0" role="img" aria-label="${day}: ${value} kcal, illustrative" data-value="${value} kcal"></div><span aria-hidden="true">${label||'&nbsp;'}</span></div>`;}).join('');$('historyBars').querySelectorAll('.history-bar').forEach((bar,index)=>bar.style.setProperty('--h',`${values[index]/2500*85}%`));$('historyAverage').textContent=`Average · ${number(Math.round(values.reduce((a,b)=>a+b,0)/values.length))} kcal/day`;}
$('historyTabs').addEventListener('click',event=>{const button=event.target.closest('[data-range]');if(!button)return;selectButton($('historyTabs'),'range',button.dataset.range);renderHistory(button.dataset.range);});
function renderProtein(){const entries=filterFoods(proteinDiet).filter(f=>f.p>=6).sort((a,b)=>$('proteinSort').value==='calorie'?a.cal-b.cal:b.p-a.p);$('proteinRows').innerHTML=entries.map(f=>`<tr><td><i class="diet-dot ${f.veg?'':'nonveg'}" aria-hidden="true"></i>${escapeHTML(f.name)}</td><td>${escapeHTML(f.portion)}</td><td>${f.p}g</td><td>${f.cal} kcal</td></tr>`).join('');}
$('proteinFilter').addEventListener('click',event=>{const button=event.target.closest('[data-protein]');if(!button)return;proteinDiet=button.dataset.protein;selectButton($('proteinFilter'),'protein',proteinDiet);renderProtein();});
$('proteinSort').addEventListener('change',renderProtein);
$('waitlistForm').addEventListener('submit',event=>{
 event.preventDefault();
 if(!$('waitlistForm').reportValidity())return;
 const email=$('waitlistEmail').value.trim();
 if(email.length>254||/[\r\n]/.test(email)){$('waitlistStatus').textContent='Enter a valid email address.';return;}
 if(!$('waitlistConsent').checked){$('waitlistStatus').textContent='Please confirm you want to receive one launch update.';return;}
 const subject=encodeURIComponent('Tally Calorie launch update request');
 const body=encodeURIComponent(`Please add ${email} to the Tally Calorie Android launch update list. I understand that I can ask to be removed at any time.`);
 $('waitlistStatus').textContent='Your email app should open with your request. Tap Send to join; you are not added until the message reaches us.';
 window.location.href=`mailto:tallycalorie@gmail.com?subject=${subject}&body=${body}`;
});

const reducedMotion=window.matchMedia('(prefers-reduced-motion: reduce)');
let motionPaused=reducedMotion.matches,scheduled=false;
function updateMotion(){document.documentElement.classList.toggle('motion-paused',motionPaused);$('motionToggle').textContent=motionPaused?'Motion paused':'Pause motion';$('motionToggle').setAttribute('aria-pressed',String(motionPaused));$('motionToggle').disabled=reducedMotion.matches;$('motionToggle').title=reducedMotion.matches?'Reduced motion is enabled in your device settings.':'';updateScroll();}
$('motionToggle').addEventListener('click',()=>{motionPaused=!motionPaused;updateMotion();});
reducedMotion.addEventListener('change',event=>{motionPaused=event.matches;updateMotion();});
function updateScroll(){scheduled=false;const height=document.documentElement.scrollHeight-window.innerHeight;const progress=height>0?Math.min(1,window.scrollY/height):0;document.documentElement.style.setProperty('--scroll',String(progress));if(!motionPaused){const offset=Math.min(window.scrollY,750);document.documentElement.style.setProperty('--hero-y',`${offset*.075}px`);document.documentElement.style.setProperty('--hero-r',`${offset*.025}deg`);}}
window.addEventListener('scroll',()=>{if(!scheduled){scheduled=true;requestAnimationFrame(updateScroll);}},{passive:true});
window.addEventListener('resize',updateScroll);
if('IntersectionObserver' in window){document.documentElement.classList.add('enhanced');const observer=new IntersectionObserver(entries=>{for(const entry of entries){if(entry.isIntersecting){entry.target.classList.add('visible');observer.unobserve(entry.target);}}},{threshold:.08});document.querySelectorAll('.reveal').forEach(element=>observer.observe(element));}
renderMeals();renderDiary();renderNutrients('macro');renderHistory('week');renderProtein();updateMotion();
