/* Whipp offline dashboard prototype v0.2.1. No network or household access. */
const recipes = [
 ["Roasted tomato pasta",25,["Pasta","Cherry tomatoes","Olive oil","Basil"],["Roast tomatoes until soft.","Cook pasta and toss with tomatoes and basil."]],
 ["Lemon chicken traybake",40,["Chicken","Potatoes","Lemon","Green beans"],["Arrange chicken and potatoes on a tray.","Roast until chicken is fully cooked; serve with beans."]],
 ["Mushroom risotto",35,["Rice","Mushrooms","Stock","Parmesan"],["Fry mushrooms.","Add rice and stock gradually; finish with Parmesan."]],
 ["Bean and vegetable chilli",30,["Beans","Tomatoes","Peppers","Rice"],["Simmer beans, tomatoes and peppers.","Serve with cooked rice."]],
 ["Salmon and greens",25,["Salmon","Broccoli","Potatoes"],["Cook potatoes and greens.","Bake salmon until fully cooked."]],
 ["Vegetable flatbreads",20,["Flatbreads","Peppers","Hummus"],["Roast peppers.","Warm flatbreads and fill with hummus and peppers."]],
 ["Sunday vegetable roast",45,["Carrots","Potatoes","Cauliflower"],["Chop vegetables.","Roast until tender."]]
];
const days = ["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday","Sunday"];
function monday(date = new Date()) {
 const d = new Date(date); d.setHours(12,0,0,0); d.setDate(d.getDate() - (d.getDay()+6)%7); return d;
}
function dateAt(start,i) { const d=new Date(start); d.setDate(d.getDate()+i); return d; }
function dateKey(d) { return [d.getFullYear(),d.getMonth()+1,d.getDate()].join("-"); }
const defaults={theme:"auto",layout:"auto",title:"What's cooking?",show_header:true,show_navigation:true,show_duration:true,highlight_today:true,compact_days:2,accent:"green",transparent:false};
const choices={theme:["auto","light","dark"],layout:["auto","weekly","compact","list"],accent:["green","blue","amber","rose"],compact_days:[1,2,3,4]};
const escapeText=value=>String(value).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function normalized(config={}){
 const result={...config};
 for(const [key,value] of Object.entries(defaults)){
  const v=config[key];
  result[key]=v===undefined?value:choices[key]?choices[key].includes(v)?v:value:typeof v===typeof value?v:value;
 }
 return result;
}
class WhippMealCard extends HTMLElement {
 constructor(){ super(); this.attachShadow({mode:"open"}); this.offset=0; this.selected=null; this.config={...defaults}; }
 setConfig(config){
  if(!["auto","light","dark"].includes(config.theme??"auto")) throw new Error("Invalid theme");
  if(!choices.layout.includes(config.layout??"auto")) throw new Error("Invalid layout");
  this.config=normalized(config); this.render();
 }
 set hass(value){ this._hass=value; const dark=Boolean(value?.themes?.darkMode); if(dark!==this.haDark){this.haDark=dark;this.render();} }
 connectedCallback(){ this.render(); }
 getCardSize(){return 5;}
 static getConfigElement(){return document.createElement("whipp-meal-card-editor");}
 static getStubConfig(){return {theme:"auto",layout:"auto"};}
 render(){
  if(!this.shadowRoot)return;
  const focused=this.shadowRoot.activeElement?.dataset?.focus;
  const start=dateAt(monday(),this.offset*7), today=dateKey(new Date());
  const index=days.findIndex((_,i)=>dateKey(dateAt(start,i))===today);
  const fmt=d=>d.toLocaleDateString("en-GB",{day:"numeric",month:"short"});
  const recipeAt=i=>{const weekShift=Math.floor(i/7);return recipes[((i+this.offset+weekShift)%7+7)%7];};
  const compactStart=index<0?0:index;
  const count=this.config.layout==="compact"?this.config.compact_days:2;
  const compactIndexes=Array.from({length:count},(_,i)=>compactStart+i);
  const allIndexes=Array.from(new Set([...days.map((_,i)=>i),...compactIndexes]));
  const detail=this.selected===null?null:recipeAt(this.selected);
  const theme=this.config.theme==="auto"?(this.haDark===undefined?"auto":this.haDark?"dark":"light"):this.config.theme;
  this.shadowRoot.innerHTML=`<style>
 :host{display:block;container-type:inline-size;font-family:var(--primary-font-family,system-ui,sans-serif)}
 *{box-sizing:border-box} .shell{--bg:#faf8f3;--ink:#26382b;--muted:#607064;--line:#dedfd5;--tile:#fff;--accent:#dbeacb;background:var(--bg);color:var(--ink);border:1px solid var(--line);border-radius:20px;padding:18px}
 .dark{--bg:#17231d;--ink:#eef2e9;--muted:#b4c3b5;--line:#38483d;--tile:#233128;--accent:#38563b}
 @media(prefers-color-scheme:dark){.auto{--bg:#17231d;--ink:#eef2e9;--muted:#b4c3b5;--line:#38483d;--tile:#233128;--accent:#38563b}}
 h2,h3,p{margin:0} header{display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap} .eyebrow,.meta{font-size:12px;color:var(--muted)} h2{font-size:25px}
 nav{display:flex;gap:6px;align-items:center;justify-content:space-between;margin:16px 0} button{font:inherit;color:inherit;background:var(--tile);border:1px solid var(--line);border-radius:12px;padding:9px;cursor:pointer;min-height:44px} button:focus-visible{outline:3px solid #86a95a;outline-offset:2px}
 .week{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:8px} .meal{text-align:left;display:flex;flex-direction:column;gap:8px;min-height:145px;overflow-wrap:anywhere} .today{background:var(--accent)} .name{font-weight:650} .day{font-size:12px;color:var(--muted)} .tag{font-size:11px;color:var(--muted)} .detail{background:var(--tile);border:1px solid var(--line);border-radius:14px;padding:15px;margin-top:12px} .detail ul,.detail ol{padding-left:22px;margin:8px 0} .detail h3{margin:10px 0} .footer{margin-top:12px;font-size:12px;color:var(--muted)}
 .compact .week{grid-template-columns:repeat(2,minmax(0,1fr))}.compact.one .week{grid-template-columns:1fr}.list .week{grid-template-columns:1fr}.list .meal{min-height:0;display:grid;grid-template-columns:minmax(85px,1fr) 2fr;align-items:center}.list .tag{grid-column:2}.carry{display:none}.compact .carry:not(.extra){display:flex}.transparent{background:transparent;border-color:transparent}.blue .today{box-shadow:inset 0 0 0 2px #5295dd}.amber .today{box-shadow:inset 0 0 0 2px #d79933}.rose .today{box-shadow:inset 0 0 0 2px #d77991}.compact .meal{min-height:92px}.compact .extra{display:none}.compact .detail{max-height:240px;overflow:auto}
 @container(max-width:650px){.weekly .week,.adaptive .week{grid-template-columns:repeat(2,minmax(0,1fr))}.meal{min-height:96px}}
 @container(max-width:490px){.adaptive .extra{display:none}.adaptive .carry:not(.extra){display:flex}.adaptive.one .week{grid-template-columns:1fr}.adaptive .meal{min-height:100px}.shell{padding:12px}.detail{max-height:230px;overflow:auto}}
 </style><section class="shell ${theme} ${this.config.layout==="auto"?"adaptive":this.config.layout} ${this.config.accent} ${this.config.transparent?"transparent":""} ${count===1?"one":""}">
 ${this.config.show_header?`<header><div><p class="eyebrow">WHIPP · MEAL PLANNER</p><h2>${escapeText(this.config.title)}</h2></div><span class="meta">Offline demo</span></header>`:""}
 ${this.config.show_navigation?`<nav aria-label="Week navigation"><button data-action="prev" data-focus="prev" aria-label="Previous week">‹</button><button data-action="reset" data-focus="reset">${fmt(start)} – ${fmt(dateAt(start,6))}</button><button data-action="next" data-focus="next" aria-label="Next week">›</button></nav>`:""}
 <div class="week">${allIndexes.map(i=>{const r=recipeAt(i),d=dateAt(start,i);const isToday=dateKey(d)===today;const isTomorrow=dateKey(d)===dateKey(dateAt(new Date(),1));return `<button class="meal ${isToday&&this.config.highlight_today?"today":""} ${compactIndexes.includes(i)?"":"extra"} ${i>=7?"carry":""}" data-meal="${i}" data-focus="meal${i}" aria-expanded="${this.selected===i}"><span class="day">${isToday?"TONIGHT":isTomorrow?"TOMORROW":days[i%7]} · ${fmt(d)}</span><span class="name">${r[0]}</span><span class="tag">${this.config.show_duration?r[1]+" min · ":""}View recipe</span></button>`;}).join("")}</div>
 ${detail?`<section class="detail" aria-label="Recipe details"><header><h3>${detail[0]}</h3><button data-action="close" data-focus="close" aria-label="Close recipe">×</button></header><p class="meta">${this.config.show_duration?detail[1]+" minutes · ":""}Illustrative recipe</p><h3>Ingredients</h3><ul>${detail[2].map(x=>"<li>"+x+"</li>").join("")}</ul><h3>Instructions</h3><ol>${detail[3].map(x=>"<li>"+x+"</li>").join("")}</ol></section>`:""}
 <p class="footer">Sample meals only · Not connected to Whipp</p></section>`;
  this.shadowRoot.querySelectorAll("button").forEach(b=>b.addEventListener("click",()=>{
   const a=b.dataset.action; if(a==="prev")this.offset--;else if(a==="next")this.offset++;else if(a==="reset")this.offset=0;
   if(a)this.selected=null;else this.selected=this.selected===Number(b.dataset.meal)?null:Number(b.dataset.meal);
   this.render(); if(a==="close"&&focused?.startsWith("meal"))this.shadowRoot.querySelector('[data-focus="'+focused+'"]')?.focus();
  }));
  if(focused)this.shadowRoot.querySelector('[data-focus="'+focused+'"]')?.focus();
 }
}

// Native visual editor, independent of external frontend libraries.
class WhippMealCardEditor extends HTMLElement {
 constructor(){
  super();
  this.attachShadow({mode:"open"});
  this.shadowRoot.innerHTML=`<style>
   :host{display:block;color:var(--primary-text-color,inherit);font-family:var(--primary-font-family,system-ui,sans-serif)}
   .fields{display:grid;gap:18px;padding:12px 0}
   [hidden]{display:none!important} label{display:grid;gap:7px;font-size:14px;font-weight:500}
   select,input[type=text]{box-sizing:border-box;width:100%;min-height:48px;padding:10px 12px;font:inherit;color:var(--primary-text-color,#222);background:var(--card-background-color,#fff);border:1px solid var(--divider-color,#999);border-radius:8px}
   select:focus-visible,input:focus-visible{outline:2px solid var(--primary-color,#03a9f4);outline-offset:2px}
   small{font-size:12px;font-weight:400;color:var(--secondary-text-color,inherit);line-height:1.5}
   .toggle{display:flex;align-items:center;gap:10px}.toggle input{width:20px;height:20px;accent-color:var(--primary-color,#03a9f4)} .note{font-size:13px;color:var(--secondary-text-color,inherit);padding:12px;border:1px solid var(--divider-color,#999);border-radius:8px;margin:0}
   </style><div class="fields">
   <label>Appearance<select name="theme"><option value="auto">Automatic — Home Assistant theme</option><option value="light">Light</option><option value="dark">Dark</option></select><small>Choose the colour scheme for this card.</small></label>
   <label>Layout<select name="layout"><option value="auto">Automatic — responsive</option><option value="weekly">Weekly meal planner</option><option value="compact">Compact — upcoming meals</option><option value="list">List — vertical weekly planner</option></select><small>Choose a weekly view or a compact display for smaller panels.</small></label>
   <label>Card title<input type="text" name="title" maxlength="100"><small>Change the heading displayed on the card.</small></label>
   <label data-compact-only hidden>Compact days<select name="compact_days"><option value="1">1 day</option><option value="2">2 days</option><option value="3">3 days</option><option value="4">4 days</option></select><small>Applies only to Compact layout. Automatic uses two upcoming days on narrow screens.</small></label>
   <label>Highlight accent<select name="accent"><option value="green">Green (default)</option><option value="blue">Blue outline</option><option value="amber">Amber outline</option><option value="rose">Rose outline</option></select></label>
   <label class="toggle"><input type="checkbox" name="show_header">Show header</label>
   <label class="toggle"><input type="checkbox" name="show_navigation">Show week navigation</label>
   <label class="toggle"><input type="checkbox" name="show_duration">Show cooking duration</label>
   <label class="toggle"><input type="checkbox" name="highlight_today">Highlight today's meal</label>
   <label class="toggle"><input type="checkbox" name="transparent">Transparent card background</label>
   <p class="note">Offline preview: sample meals only. No Whipp account connection is required.</p></div>`;
  for(const field of this.shadowRoot.querySelectorAll("select,input")){
   field.addEventListener("change",()=>this.updateField(field.name,field.type==="checkbox"?field.checked:field.name==="compact_days"?Number(field.value):field.value));
  }
 }
 setConfig(config){
  this._config={...config};
  for(const field of this.shadowRoot.querySelectorAll("select,input")){
   const v=normalized(this._config)[field.name];
   if(field.type==="checkbox")field.checked=v;else field.value=String(v);
  }
  this.syncVisibility();
 }
 syncVisibility(){
  const isCompact=normalized(this._config).layout==="compact";
  for(const group of this.shadowRoot.querySelectorAll("[data-compact-only]"))group.hidden=!isCompact;
 }
 set hass(value){this._hass=value;}
 updateField(key,value){
  if(!this._config||!Object.prototype.hasOwnProperty.call(defaults,key))return;
  if(choices[key]&&!choices[key].includes(value))return;
  if(typeof value!==typeof defaults[key]||value===normalized(this._config)[key])return;
  this._config={...this._config,[key]:value};
  this.syncVisibility();
  this.dispatchEvent(new CustomEvent("config-changed",{detail:{config:{...this._config}},bubbles:true,composed:true}));
 }
}
if(!customElements.get("whipp-meal-card-editor"))customElements.define("whipp-meal-card-editor",WhippMealCardEditor);

if(!customElements.get("whipp-meal-card"))customElements.define("whipp-meal-card",WhippMealCard);
window.customCards=window.customCards||[];
if(!window.customCards.some(c=>c.type==="whipp-meal-card"))window.customCards.push({type:"whipp-meal-card",name:"Whipp Meal Planner",description:"Offline sample meal planner"});
