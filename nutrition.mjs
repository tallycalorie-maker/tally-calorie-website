export const foods = [
 {id:'dal',name:'Lentils (dal)',portion:'1 cup',cal:230,p:18,c:40,f:1,veg:true,group:'Pulses',allergens:'Recipe dependent'},
 {id:'roti',name:'Roti / naan',portion:'1 piece',cal:120,p:3,c:18,f:4,veg:true,group:'Grains',allergens:'Wheat; recipe may contain dairy'},
 {id:'idli',name:'Idli',portion:'2 pieces',cal:120,p:4,c:24,f:1,veg:true,group:'Grains',allergens:'Recipe dependent'},
 {id:'paneer',name:'Paneer',portion:'1 serving',cal:265,p:14,c:6,f:21,veg:true,group:'Dairy',allergens:'Milk'},
 {id:'tofu',name:'Tofu',portion:'1 serving',cal:180,p:20,c:4,f:11,veg:true,group:'Soy',allergens:'Soy'},
 {id:'rice',name:'Rice',portion:'1 cup',cal:205,p:4,c:45,f:0,veg:true,group:'Grains',allergens:'Recipe dependent'},
 {id:'yogurt',name:'Yogurt',portion:'1 cup',cal:130,p:12,c:9,f:4,veg:true,group:'Dairy',allergens:'Milk'},
 {id:'banana',name:'Banana',portion:'1 medium',cal:105,p:1,c:27,f:0,veg:true,group:'Fruit',allergens:'Individual sensitivities vary'},
 {id:'egg',name:'Egg',portion:'1 large',cal:78,p:6,c:1,f:5,veg:false,group:'Eggs',allergens:'Egg'},
 {id:'chicken',name:'Chicken',portion:'1 breast',cal:280,p:53,c:0,f:6,veg:false,group:'Meat',allergens:'Recipe dependent'},
 {id:'salmon',name:'Salmon',portion:'1 fillet',cal:280,p:39,c:0,f:13,veg:false,group:'Fish',allergens:'Fish'},
 {id:'broccoli',name:'Broccoli',portion:'1 cup',cal:55,p:4,c:11,f:1,veg:true,group:'Vegetables',allergens:'Recipe dependent'}
];
export const mealTemplates=[
 {name:'Dal & rice comfort bowl',ids:['dal','rice'],note:'A familiar pulse-and-grain pairing.'},
 {name:'Tofu & rice plate',ids:['tofu','rice','broccoli'],note:'Plant protein with grains and greens.'},
 {name:'Paneer & roti',ids:['paneer','roti'],note:'Dairy protein meets an everyday staple.'},
 {name:'Yogurt & banana',ids:['yogurt','banana'],note:'A simple snack with fruit and dairy.'},
 {name:'Eggs & rice',ids:['egg','egg','rice'],note:'An egg-based option for your meal.'},
 {name:'Chicken & rice',ids:['chicken','rice'],note:'A protein-focused non-vegetarian option.'},
 {name:'Salmon & greens',ids:['salmon','broccoli'],note:'Fish paired with vegetables.'}
];
export function totals(items){return items.reduce((s,x)=>({cal:s.cal+x.cal,p:s.p+x.p,c:s.c+x.c,f:s.f+x.f}),{cal:0,p:0,c:0,f:0});}
export function filterFoods(diet='all'){return foods.filter(f=>diet==='all'||(diet==='veg'?f.veg:!f.veg));}
export function suggestions(diet,budget){if(!Number.isFinite(budget)||budget<=0)return [];return mealTemplates.map(m=>{const items=m.ids.map(id=>foods.find(f=>f.id===id));return {...m,items,...totals(items),veg:items.every(f=>f.veg)};}).filter(m=>m.cal<=budget&&(diet==='all'||(diet==='veg'?m.veg:!m.veg))).sort((a,b)=>b.cal-a.cal).slice(0,3);}
export function calorieEstimate({age,height,weight,sex,activity,goal,eligible}){
 if(!eligible)return {error:'This general calculator is for adults who are not pregnant or breastfeeding. For a medical condition or a history of disordered eating, set a target with a qualified professional.'};
 if(!Number.isFinite(age)||age<18||age>100||!Number.isFinite(height)||height<120||height>230||!Number.isFinite(weight)||weight<35||weight>250)return {error:'Enter an age from 18–100 years, height from 120–230 cm, and weight from 35–250 kg. Outside these ranges, ask a professional for an individual estimate.'};
 if(!['male','female'].includes(sex)||![1.2,1.375,1.55,1.725].includes(activity)||!['maintain','lose','gain'].includes(goal))return {error:'Please check all selections.'};
 const resting=10*weight+6.25*height-5*age+(sex==='male'?5:-161), maintenance=resting*activity,bmi=weight/(height/100)**2;
 if(goal==='lose'&&bmi<18.5)return {error:'A calorie deficit is not suggested at this height and weight. Choose maintenance and discuss an individual target with a qualified professional.'};
 const target=maintenance*(goal==='lose'?.9:goal==='gain'?1.1:1);
 if(target<(sex==='female'?1200:1500))return {error:'This estimate falls into a range that needs individual professional guidance. We have not set a calorie target.'};
 return {resting:Math.round(resting),maintenance:Math.round(maintenance),target:Math.round(target/10)*10,goal,bmi};
}
