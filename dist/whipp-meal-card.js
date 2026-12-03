/* Whipp offline dashboard prototype v0.5.0. No Whipp network or household access. Optional explicit HA to-do export. */
const recipes = [
 ["Roasted tomato pasta",25,["Pasta","Cherry tomatoes","Olive oil","Basil"],["Roast tomatoes until soft.","Cook pasta and toss with tomatoes and basil."]],
 ["Lemon chicken traybake",40,["Chicken","Potatoes","Lemon","Green beans"],["Arrange chicken and potatoes on a tray.","Roast until chicken is fully cooked; serve with beans."]],
 ["Mushroom risotto",35,["Rice","Mushrooms","Stock","Parmesan"],["Fry mushrooms.","Add rice and stock gradually; finish with Parmesan."]],
 ["Bean and vegetable chilli",30,["Beans","Tomatoes","Peppers","Rice"],["Simmer beans, tomatoes and peppers.","Serve with cooked rice."]],
 ["Salmon and greens",25,["Salmon","Broccoli","Potatoes"],["Cook potatoes and greens.","Bake salmon until fully cooked."]],
 ["Vegetable flatbreads",20,["Flatbreads","Peppers","Hummus"],["Roast peppers.","Warm flatbreads and fill with hummus and peppers."]],
 ["Sunday vegetable roast",45,["Carrots","Potatoes","Cauliflower"],["Chop vegetables.","Roast until tender."]]
];
// Illustrative quantities for two servings; not Whipp recipe data.
const quantities=[
 [[180,"g"],[250,"g"],[15,"ml"],[10,"g"]],
 [[300,"g"],[400,"g"],[1,"whole"],[150,"g"]],
 [[180,"g"],[250,"g"],[600,"ml"],[40,"g"]],
 [[400,"g"],[400,"g"],[2,"whole"],[150,"g"]],
 [[300,"g"],[200,"g"],[350,"g"]],
 [[2,"whole"],[2,"whole"],[100,"g"]],
 [[250,"g"],[400,"g"],[300,"g"]]
];
const recipeIds=["tomato-pasta","lemon-chicken","mushroom-risotto","bean-chilli","salmon","flatbreads","vegetable-roast"];
const foodIcons=["🍝","🍋","🍄","🫘","🐟","🫓","🥕"];
const days = ["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday","Sunday"];
function monday(date = new Date()) {
 const d = new Date(date); d.setHours(12,0,0,0); d.setDate(d.getDate() - (d.getDay()+6)%7); return d;
}
function dateAt(start,i) { const d=new Date(start); d.setDate(d.getDate()+i); return d; }
function dateKey(d) { return [d.getFullYear(),d.getMonth()+1,d.getDate()].join("-"); }
const defaults={theme:"auto",layout:"auto",title:"What's cooking?",show_header:true,show_navigation:true,show_duration:true,highlight_today:true,compact_days:2,accent:"green",transparent:false,palette:"original",background_color:"#17231d",tile_color:"#233128",text_color:"#eef2e9",secondary_color:"#b4c3b5",border_color:"#38483d",highlight_color:"#38563b",highlight_text_color:"#eef2e9",density:"normal",font_size:"normal",show_dates:true,ingredient_checklist:true,recipe_view:"card",default_servings:2,show_shopping:false,image_mode:"none",corner_radius:20,show_borders:true,cooking_mode:true,compact_recipe_tabs:false,todo_entity:""};
const choices={theme:["auto","light","dark"],layout:["auto","weekly","compact","list","featured"],palette:["original","home_assistant","slate","warm","custom"],density:["tight","normal","relaxed"],font_size:["small","normal","large"],accent:["green","blue","amber","rose"],compact_days:[1,2,3,4],recipe_view:["card","inline","popup"],default_servings:[1,2,3,4,5,6,7,8],image_mode:["none","illustration","local"],corner_radius:[0,8,12,16,20,24,32]};
const colorVars={background_color:"--bg",tile_color:"--tile",text_color:"--ink",secondary_color:"--muted",border_color:"--line",highlight_color:"--accent",highlight_text_color:"--highlight-ink"};
const validColor=value=>typeof value==="string"&&/^#[0-9a-fA-F]{6}$/.test(value);
const escapeText=value=>String(value).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function normalized(config={}){
 const result={...config};
 for(const [key,value] of Object.entries(defaults)){
  const v=config[key];
  result[key]=v===undefined?value:choices[key]?choices[key].includes(v)?v:value:key in colorVars?validColor(v)?v:value:typeof v===typeof value?v:value;
 }
 return result;
}
class WhippMealCard extends HTMLElement {
 constructor(){ super(); this.attachShadow({mode:"open"}); this.offset=0; this.selected=null; this.checked=new Set(); this.servings=2; this.cookStep=null; this.recipeTab="ingredients"; this.exportBusy=false; this.exportStatus=""; this.shopping=false; this.shoppingChecked=new Set(); this.config={...defaults}; }
 setConfig(config){
  if(!["auto","light","dark"].includes(config.theme??"auto")) throw new Error("Invalid theme");
  if(!choices.layout.includes(config.layout??"auto")) throw new Error("Invalid layout");
  const next=normalized(config); if(next.todo_entity!==this.config.todo_entity)this.exportStatus=""; if(!next.cooking_mode)this.cookStep=null; if(this.config.default_servings!==next.default_servings)this.servings=next.default_servings; this.config=next; this.render();
 }
 set hass(value){ this._hass=value; const dark=Boolean(value?.themes?.darkMode); const ready=this.todoReady(); if(dark!==this.haDark||ready!==this.haTodoReady){this.haDark=dark;this.haTodoReady=ready;this.render();} }
 todoReady(){const id=this.config.todo_entity;const state=this._hass?.states?.[id];return /^todo\.[a-z0-9_]+$/.test(id)&&Boolean(state)&&state.state!=="unavailable"&&state.state!=="unknown"&&typeof this._hass?.callWS==="function";}
 async exportShopping(items){
  if(this.exportBusy||!this.todoReady()||!this.config.show_shopping||!this.shopping)return;
  const id=this.config.todo_entity,hass=this._hass;
  if(!items.length){this.exportStatus="No unchecked items to export.";this.render();return;}
  if(!window.confirm("Add "+items.length+" sample shopping items to "+id+"? Existing items will not be removed."))return;
  this.exportBusy=true;this.exportStatus="Checking existing items…";this.render();
  let added=0,skipped=0;
  try{
   const response=await hass.callWS({type:"call_service",domain:"todo",service:"get_items",target:{entity_id:id},service_data:{status:"needs_action"},return_response:true});
   const existing=response?.response?.[id]?.items;
   if(!Array.isArray(existing))throw Error("Unexpected list response");
   const names=new Set(existing.map(item=>String(item.summary).trim().toLowerCase()));
   for(const item of items){
    if(this.config.todo_entity!==id||!this.config.show_shopping)throw Error("Configuration changed");
    const key=item.trim().toLowerCase();
    if(names.has(key)){skipped++;continue;}
    await hass.callWS({type:"call_service",domain:"todo",service:"add_item",target:{entity_id:id},service_data:{item}});
    names.add(key);added++;
   }
   this.exportStatus="Added "+added+" item(s); skipped "+skipped+" matching open item(s).";
  }catch{this.exportStatus="Export stopped after "+added+" confirmed additions. Check the target list; retry checks existing open items first.";}
  finally{this.exportBusy=false;this.render();}
 }
 connectedCallback(){ this.render(); }
 getCardSize(){return 5;}
 static getConfigElement(){return document.createElement("whipp-meal-card-editor");}
 static getStubConfig(){return {theme:"auto",layout:"auto",recipe_view:"card"};}
 render(){
  if(!this.shadowRoot)return;
  const focused=this.shadowRoot.activeElement?.dataset?.focus;
  const start=dateAt(monday(),this.offset*7), today=dateKey(new Date());
  const index=days.findIndex((_,i)=>dateKey(dateAt(start,i))===today);
  const fmt=d=>d.toLocaleDateString("en-GB",{day:"numeric",month:"short"});
  const recipeIndex=i=>((i+this.offset+Math.floor(i/7))%7+7)%7;
  const recipeAt=i=>recipes[recipeIndex(i)];
  const compactStart=index<0?0:index;
  const count=this.config.layout==="compact"?this.config.compact_days:2;
  const compactIndexes=Array.from({length:count},(_,i)=>compactStart+i);
  const allIndexes=Array.from(new Set([...days.map((_,i)=>i),...compactIndexes]));
  const detail=this.selected===null?null:recipeAt(this.selected);
  const featuredIndex=index<0?0:index;
  const config=this.config;
  const takeover=Boolean(detail)&&config.recipe_view==="card";
  const cooking=Boolean(detail)&&config.cooking_mode&&this.cookStep!==null;
  const amount=(n,unit,servings)=>Number((n*servings/2).toFixed(2))+(unit==="whole"?"":" "+unit);
  const ingredientText=(recipe,j,servings)=>amount(...quantities[recipe][j],servings)+" "+recipes[recipe][2][j];
  const grocery=new Map();
  for(let i=0;i<7;i++){const k=recipeIndex(i);recipes[k][2].forEach((name,j)=>{const [n,unit]=quantities[k][j],key=name+"|"+unit;grocery.set(key,{name,unit,n:(grocery.get(key)?.n??0)+n});});}
  const artwork=i=>{const k=recipeIndex(i);if(config.image_mode==="none")return "";const fallback='<span class="food-icon" aria-hidden="true">'+foodIcons[k]+'</span>';return '<span class="art art-'+k+'">'+fallback+(config.image_mode==="local"?'<img data-food-photo loading="lazy" alt="" src="/local/whipp-recipes/'+recipeIds[k]+'.jpg">':"")+'</span>';};
  const groceryRows=Array.from(grocery.entries()).sort((a,b)=>a[1].name.localeCompare(b[1].name));
  const exportItems=groceryRows.filter(([key])=>!this.shoppingChecked.has(key)).map(([key,v])=>amount(v.n,v.unit,config.default_servings)+" "+v.name);
  const exportHtml=config.todo_entity?'<div class="tools"><button data-action="export-shopping" data-focus="export-shopping" '+(!this.todoReady()||this.exportBusy||!exportItems.length?"disabled":"")+'>'+(this.exportBusy?"Exporting…":"Add unchecked sample items to HA list")+'</button><p class="meta">'+escapeText(config.todo_entity)+(this.todoReady()?"":" · List unavailable")+'</p><p class="meta" role="status">'+escapeText(this.exportStatus)+'</p></div>':"";
  const shoppingHtml=this.shopping?'<section class="detail shopping" aria-label="Weekly shopping list"><header><h3>Weekly shopping list</h3><button data-action="shopping" data-focus="shopping-close" aria-label="Close shopping list">×</button></header><p class="meta">Seven sample meals · '+config.default_servings+' servings per meal · This week only</p><ul class="ingredients">'+Array.from(grocery.entries()).sort((a,b)=>a[1].name.localeCompare(b[1].name)).map(([key,v],j)=>'<li><label class="ingredient"><input type="checkbox" data-shopping="'+j+'" '+(this.shoppingChecked.has(key)?"checked":"")+'><span>'+amount(v.n,v.unit,config.default_servings)+' '+escapeText(v.name)+'</span></label></li>').join("")+'</ul><button data-action="clear-shopping" data-focus="clear-shopping">Clear checks</button>'+exportHtml+'</section>':"";
  const groceryKeys=Array.from(grocery.entries()).sort((a,b)=>a[1].name.localeCompare(b[1].name)).map(([key])=>key);
  const customStyle=(this.config.palette==="custom"?Object.entries(colorVars).map(([key,css])=>css+":"+this.config[key]).join(";")+";":"")+"--radius:"+config.corner_radius+"px;--border-width:"+(config.show_borders?1:0)+"px";
  const theme=this.config.theme==="auto"?(this.haDark===undefined?"auto":this.haDark?"dark":"light"):this.config.theme;
  this.shadowRoot.innerHTML=`<style>
 :host{display:block;container-type:inline-size;font-family:var(--primary-font-family,system-ui,sans-serif)}
 *{box-sizing:border-box} .shell{--bg:#faf8f3;--ink:#26382b;--muted:#607064;--line:#dedfd5;--tile:#fff;--accent:#dbeacb;background:var(--bg);color:var(--ink);border:1px solid var(--line);border-radius:20px;padding:18px}
 .dark{--bg:#17231d;--ink:#eef2e9;--muted:#b4c3b5;--line:#38483d;--tile:#233128;--accent:#38563b}
 @media(prefers-color-scheme:dark){.auto{--bg:#17231d;--ink:#eef2e9;--muted:#b4c3b5;--line:#38483d;--tile:#233128;--accent:#38563b}}
  .shell{--highlight-ink:var(--ink);--space:18px;--gap:8px;--heading-size:25px;--body-size:14px;--meta-size:12px;padding:var(--space);font-size:var(--body-size)}
 .shell.home_assistant{--bg:var(--ha-card-background,var(--card-background-color,#faf8f3));--tile:var(--secondary-background-color,#eee);--ink:var(--primary-text-color,#26382b);--muted:var(--secondary-text-color,#607064);--line:var(--divider-color,#dedfd5);--accent:var(--primary-color,#527c55);--highlight-ink:var(--text-primary-color,#fff)}
 .shell.slate{--bg:#edf1f5;--tile:#fff;--ink:#243449;--muted:#56677b;--line:#cbd5e1;--accent:#c5d9ef}
 .shell.slate.dark{--bg:#151e2b;--tile:#223047;--ink:#edf4ff;--muted:#b4c4d9;--line:#42516b;--accent:#304b70}
 .shell.warm{--bg:#f9f2e8;--tile:#fffaf3;--ink:#47382d;--muted:#795d4b;--line:#e2d1bd;--accent:#f0d4b5}
 .shell.warm.dark{--bg:#2c211d;--tile:#392c26;--ink:#fff0e4;--muted:#d9bdab;--line:#5e483b;--accent:#674536}
 @media(prefers-color-scheme:dark){.shell.slate.auto{--bg:#151e2b;--tile:#223047;--ink:#edf4ff;--muted:#b4c4d9;--line:#42516b;--accent:#304b70}.shell.warm.auto{--bg:#2c211d;--tile:#392c26;--ink:#fff0e4;--muted:#d9bdab;--line:#5e483b;--accent:#674536}}
 .shell.tight{--space:10px;--gap:5px}.shell.relaxed{--space:24px;--gap:14px}
 .shell.small{--body-size:12px;--heading-size:21px;--meta-size:11px}.shell.large{--body-size:17px;--heading-size:30px;--meta-size:14px}
 .shell h2{font-size:var(--heading-size)}.shell .eyebrow,.shell .meta,.shell .day,.shell .tag,.shell .footer{font-size:var(--meta-size)}
 .shell .week{gap:var(--gap)}.shell .today,.shell .today .day,.shell .today .tag{color:var(--highlight-ink)}
 .shell.featured .week{grid-template-columns:repeat(3,minmax(0,1fr))}.shell.featured .featured-meal{grid-column:1/-1;grid-row:1;min-height:150px;display:flex;justify-content:center;padding:22px}.featured .featured-meal .name{font-size:calc(var(--body-size)*1.65)}.featured .featured-meal .day{font-weight:700}
 @container(max-width:490px){.shell.featured .week{grid-template-columns:repeat(2,minmax(0,1fr))}.shell.featured .featured-meal{min-height:110px;padding:14px}}
 .ingredients{list-style:none;padding-left:0!important}.ingredient{display:flex;align-items:center;gap:10px;min-height:36px}.ingredient input{width:20px;height:20px;accent-color:#789e62}.ingredient:has(input:checked) span{text-decoration:line-through;opacity:.65}
  .shell{border-radius:var(--radius,20px);border-width:var(--border-width,1px)}
 .shell button,.shell .detail{border-width:var(--border-width,1px);border-radius:min(var(--radius,20px),14px)}
 .art{display:flex;position:relative;overflow:hidden;align-items:center;justify-content:center;width:100%;min-height:68px;border-radius:8px;background:linear-gradient(140deg,#d3b894,#779368);flex-shrink:0}
 .art-1,.art-5{background:linear-gradient(140deg,#e8c876,#b38354)}.art-2,.art-6{background:linear-gradient(140deg,#c7ba9c,#74694e)}.art-3{background:linear-gradient(140deg,#c47a62,#74483f)}.art-4{background:linear-gradient(140deg,#e8ae9a,#6a9c8c)}
 .food-icon{font-size:32px;line-height:1.3}.art img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
 .featured .featured-meal .art{min-height:140px}.featured .featured-meal .food-icon{font-size:56px}.list .meal .art{display:none}
 .servings,.tools{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin:10px 0}.servings button{min-width:44px}.tools button{width:100%}
 .shell dialog.detail{background:var(--bg);color:var(--ink);border:var(--border-width,1px) solid var(--line);border-radius:var(--radius);width:min(760px,calc(100vw - 24px));max-width:calc(100vw - 24px);height:auto;max-height:calc(100dvh - 24px);margin:auto;padding:20px;overflow:auto}
 .shell dialog::backdrop{background:#0009}.shell dialog .art{min-height:130px}
 @media(max-width:600px){.shell dialog.detail{width:100%;max-width:100%;height:100%;max-height:100%;border-radius:0;margin:0;padding:14px}}
 .shopping .ingredient{min-height:44px}
 .shell [hidden]{display:none!important}
 .shell .detail.takeover{margin:0;padding:0;border:0;border-radius:0;background:transparent;max-height:none;overflow:visible}
 .shell .takeover .recipe-top{display:grid;gap:10px;justify-items:start;margin-bottom:14px}
 .shell .takeover .recipe-back{display:inline-flex;align-items:center;gap:8px;min-height:44px;padding:9px 14px}
 .shell .takeover .recipe-title{font-size:var(--heading-size);line-height:1.25;margin:0;overflow-wrap:anywhere}
 .shell .takeover .recipe-body{display:grid;grid-template-columns:minmax(0,1fr);gap:12px}
 .shell .takeover .recipe-body>div{min-width:0}
 .shell .takeover .art{min-height:120px;margin-bottom:12px}
 .shell .takeover .ingredient{min-height:44px}
 .shell .takeover ol{line-height:1.6}
 .recipe-tabs{display:none}.cook-panel{display:grid;gap:14px;padding:12px 0}.cook-panel h3{font-size:var(--heading-size);margin:0}.cook-text{font-size:clamp(18px,5cqi,30px);line-height:1.45;min-height:92px;overflow-wrap:anywhere}.cook-progress{height:8px;width:100%;accent-color:var(--ink)}.cook-nav{display:grid;grid-template-columns:1fr 1fr;gap:10px}.cook-nav button,.cook-start{min-height:48px}.cook-start{width:100%;margin:8px 0}.cook-panel button:disabled,.tools button:disabled{opacity:.5;cursor:default}.shell .takeover .cook-panel{overflow:visible}
 @container(max-width:490px){.shell .takeover.tabs .recipe-tabs{display:flex;gap:8px;margin:10px 0}.recipe-tabs button{flex:1}.recipe-tabs button[aria-pressed=true]{background:var(--accent);color:var(--highlight-ink)}.shell .takeover.tabs .recipe-body[data-tab=ingredients] .instructions-pane,.shell .takeover.tabs .recipe-body[data-tab=instructions] .ingredients-pane{display:none}.shell .takeover .recipe-top{gap:6px;margin-bottom:8px}.shell .takeover .art{min-height:85px}.shell .takeover .servings{margin:6px 0}}
 @container(min-width:700px){.shell .takeover .recipe-body{grid-template-columns:minmax(0,1fr) minmax(0,1.15fr);gap:24px}.shell .takeover .art{min-height:160px}}

 h2,h3,p{margin:0} header{display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap} .eyebrow,.meta{font-size:12px;color:var(--muted)} h2{font-size:25px}
 nav{display:flex;gap:6px;align-items:center;justify-content:space-between;margin:16px 0} button{font:inherit;color:inherit;background:var(--tile);border:1px solid var(--line);border-radius:12px;padding:9px;cursor:pointer;min-height:44px} button:focus-visible{outline:3px solid #86a95a;outline-offset:2px}
 .week{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:8px} .meal{text-align:left;display:flex;flex-direction:column;gap:8px;min-height:145px;overflow-wrap:anywhere} .today{background:var(--accent)} .name{font-weight:650} .day{font-size:12px;color:var(--muted)} .tag{font-size:11px;color:var(--muted)} .detail{background:var(--tile);border:1px solid var(--line);border-radius:14px;padding:15px;margin-top:12px} .detail ul,.detail ol{padding-left:22px;margin:8px 0} .detail h3{margin:10px 0} .footer{margin-top:12px;font-size:12px;color:var(--muted)}
 .compact .week{grid-template-columns:repeat(2,minmax(0,1fr))}.compact.one .week{grid-template-columns:1fr}.list .week{grid-template-columns:1fr}.list .meal{min-height:0;display:grid;grid-template-columns:minmax(85px,1fr) 2fr;align-items:center}.list .tag{grid-column:2}.carry{display:none}.compact .carry:not(.extra){display:flex}.transparent{background:transparent;border-color:transparent}.blue .today{box-shadow:inset 0 0 0 2px #5295dd}.amber .today{box-shadow:inset 0 0 0 2px #d79933}.rose .today{box-shadow:inset 0 0 0 2px #d77991}.compact .meal{min-height:92px}.compact .extra{display:none}.compact .detail{max-height:240px;overflow:auto}
 @container(max-width:650px){.weekly .week,.adaptive .week{grid-template-columns:repeat(2,minmax(0,1fr))}.meal{min-height:96px}}
 @container(max-width:490px){.adaptive .extra{display:none}.adaptive .carry:not(.extra){display:flex}.adaptive.one .week{grid-template-columns:1fr}.adaptive .meal{min-height:100px}.shell{padding:12px}.detail{max-height:230px;overflow:auto}}
 </style><section class="shell ${theme} ${this.config.layout==="auto"?"adaptive":this.config.layout} ${this.config.accent} ${this.config.transparent?"transparent":""} ${count===1?"one":""} ${this.config.palette} ${this.config.density} ${this.config.font_size}" style="${customStyle}">
 <div class="planner" ${takeover?"hidden":""}>
 ${this.config.show_header?`<header><div><p class="eyebrow">WHIPP · MEAL PLANNER</p><h2>${escapeText(this.config.title)}</h2></div><span class="meta">Offline demo</span></header>`:""}
 ${this.config.show_navigation?`<nav aria-label="Week navigation"><button data-action="prev" data-focus="prev" aria-label="Previous week">‹</button><button data-action="reset" data-focus="reset">${fmt(start)} – ${fmt(dateAt(start,6))}</button><button data-action="next" data-focus="next" aria-label="Next week">›</button></nav>`:""}
 ${config.show_shopping?`<div class="tools"><button data-action="shopping" data-focus="shopping" aria-expanded="${this.shopping}">Weekly shopping list</button></div>`:""}
 <div class="week">${allIndexes.map(i=>{const r=recipeAt(i),d=dateAt(start,i);const isToday=dateKey(d)===today;const isTomorrow=dateKey(d)===dateKey(dateAt(new Date(),1));return `<button class="meal ${isToday&&this.config.highlight_today?"today":""} ${compactIndexes.includes(i)?"":"extra"} ${i>=7?"carry":""} ${i===featuredIndex?"featured-meal":""}" data-meal="${i}" data-focus="meal${i}" aria-expanded="${this.selected===i}"><span class="day">${isToday?"TONIGHT":isTomorrow?"TOMORROW":days[i%7]}${this.config.show_dates?" · "+fmt(d):""}</span>${artwork(i)}<span class="name">${r[0]}</span><span class="tag">${this.config.show_duration?r[1]+" min · ":""}View recipe</span></button>`;}).join("")}</div>
 </div>
 ${detail?(()=>{
 const popup=config.recipe_view==="popup",tag=popup?"dialog":"section",k=recipeIndex(this.selected);
 return `<${tag} class="detail ${takeover?"takeover":""} ${config.compact_recipe_tabs?"tabs":""}" aria-label="Recipe details">${takeover?`<header class="recipe-top"><button class="recipe-back" data-action="close" data-focus="close" aria-label="Back to meal planner">← Back to meals</button><p class="eyebrow">${days[this.selected%7]} · ${fmt(dateAt(start,this.selected))}</p><h2 class="recipe-title">${detail[0]}</h2></header>`:`<header><h3>${detail[0]}</h3><button data-action="close" data-focus="close" aria-label="Close recipe">×</button></header>`}${cooking?"":artwork(this.selected)}<p class="meta">${config.show_duration?detail[1]+" minutes · ":""}Illustrative recipe</p>${cooking?`<div class="cook-panel"><p class="meta">Step ${this.cookStep+1} of ${detail[3].length}</p><progress class="cook-progress" value="${this.cookStep+1}" max="${detail[3].length}" aria-label="Cooking progress"></progress><p class="cook-text" aria-live="polite">${detail[3][this.cookStep]}</p><div class="cook-nav"><button data-action="cook-prev" data-focus="cook-prev" ${this.cookStep===0?"disabled":""}>← Previous</button><button data-action="cook-next" data-focus="cook-next">${this.cookStep===detail[3].length-1?"Finish":"Next →"}</button></div><button data-action="cook-exit" data-focus="cook-exit">Back to recipe</button></div>`:`<div class="servings"><button data-action="servings-minus" data-focus="servings-minus" aria-label="Decrease servings" ${this.servings<=1?"disabled":""}>−</button><strong aria-live="polite">${this.servings} serving${this.servings===1?"":"s"}</strong><button data-action="servings-plus" data-focus="servings-plus" aria-label="Increase servings" ${this.servings>=8?"disabled":""}>+</button></div>${config.cooking_mode?`<button class="cook-start" data-action="cook-start" data-focus="cook-start">Start cooking</button>`:""}${config.compact_recipe_tabs&&takeover?`<div class="recipe-tabs" aria-label="Recipe sections"><button data-action="tab-ingredients" data-focus="tab-ingredients" aria-pressed="${this.recipeTab==="ingredients"}">Ingredients</button><button data-action="tab-instructions" data-focus="tab-instructions" aria-pressed="${this.recipeTab==="instructions"}">Instructions</button></div>`:""}<div class="recipe-body" data-tab="${this.recipeTab}"><div class="ingredients-pane"><h3>Ingredients</h3><ul class="${config.ingredient_checklist?"ingredients":""}">${detail[2].map((x,j)=>config.ingredient_checklist?`<li><label class="ingredient"><input type="checkbox" data-ingredient="${j}" ${this.checked.has(j)?"checked":""}><span>${ingredientText(k,j,this.servings)}</span></label></li>`:"<li>"+ingredientText(k,j,this.servings)+"</li>").join("")}</ul></div><div class="instructions-pane"><h3>Instructions</h3><ol>${detail[3].map(x=>"<li>"+x+"</li>").join("")}</ol></div></div>`}</${tag}>`;
 })():""}
 ${config.show_shopping&&!takeover?shoppingHtml:""}
 <p class="footer">Sample meals only · Not connected to Whipp</p></section>`;
  for(const img of this.shadowRoot.querySelectorAll("[data-food-photo]")){img.addEventListener("error",()=>img.remove());if(img.complete&&!img.naturalWidth)img.remove();}
  const dialog=this.shadowRoot.querySelector("dialog.detail");
  if(dialog&&this.isConnected){dialog.addEventListener("cancel",e=>{e.preventDefault();const i=this.selected;this.selected=null;this.cookStep=null;this.recipeTab="ingredients";this.checked.clear();this.render();this.shadowRoot.querySelector('[data-meal="'+i+'"]')?.focus();});dialog.showModal();}
  this.shadowRoot.querySelectorAll("[data-shopping]").forEach(el=>el.addEventListener("change",()=>{const key=groceryKeys[Number(el.dataset.shopping)];if(el.checked)this.shoppingChecked.add(key);else this.shoppingChecked.delete(key);}));
  this.shadowRoot.querySelectorAll("[data-ingredient]").forEach(el=>el.addEventListener("change",()=>{const j=Number(el.dataset.ingredient);if(el.checked)this.checked.add(j);else this.checked.delete(j);}));
  this.shadowRoot.querySelectorAll("button").forEach(b=>b.addEventListener("click",()=>{
   const a=b.dataset.action;
   if(a==="export-shopping"){void this.exportShopping(exportItems);return;}
   if(a==="cook-start"&&detail){this.cookStep=0;this.render();this.shadowRoot.querySelector('[data-action="cook-next"]')?.focus();return;}
   if(a==="cook-next"&&cooking){if(this.cookStep+1>=detail[3].length){this.cookStep=null;this.render();this.shadowRoot.querySelector('[data-action="cook-start"]')?.focus();}else{this.cookStep++;this.render();}return;}
   if(a==="cook-prev"&&cooking){this.cookStep=Math.max(0,this.cookStep-1);this.render();if(this.cookStep===0)this.shadowRoot.querySelector('[data-action="cook-next"]')?.focus();return;}
   if(a==="cook-exit"){this.cookStep=null;this.render();this.shadowRoot.querySelector('[data-action="cook-start"]')?.focus();return;}
   if(a==="tab-ingredients"||a==="tab-instructions"){this.recipeTab=a.slice(4);this.render();return;}
   if(a==="servings-minus"||a==="servings-plus"){this.servings=Math.max(1,Math.min(8,this.servings+(a==="servings-plus"?1:-1)));this.render();return;}
   if(a==="shopping"){this.shopping=!this.shopping;this.render();return;}
   if(a==="clear-shopping"){this.shoppingChecked.clear();this.render();return;}
   const previous=this.selected;
   if(a==="prev"||a==="next"||a==="reset"){this.exportStatus="";this.offset=a==="reset"?0:this.offset+(a==="next"?1:-1);this.shoppingChecked.clear();this.shopping=false;}
   if(a||previous!==Number(b.dataset.meal)){this.checked.clear();this.cookStep=null;this.recipeTab="ingredients";this.servings=config.default_servings;}
   if(a)this.selected=null;else this.selected=previous===Number(b.dataset.meal)?null:Number(b.dataset.meal);
   this.render();
   if(a==="close")this.shadowRoot.querySelector('[data-meal="'+previous+'"]')?.focus();
   else if(this.selected!==null&&(config.recipe_view==="popup"||config.recipe_view==="card"))this.shadowRoot.querySelector('[data-action="close"]')?.focus();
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
   .colour-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;border:1px solid var(--divider-color,#999);padding:12px;border-radius:8px}.colour input{width:100%;height:40px;border:1px solid var(--divider-color,#999);background:transparent;border-radius:6px;padding:3px}.colour-grid small{grid-column:1/-1}.toggle{display:flex;align-items:center;gap:10px}.toggle input{width:20px;height:20px;accent-color:var(--primary-color,#03a9f4)} .note{font-size:13px;color:var(--secondary-text-color,inherit);padding:12px;border:1px solid var(--divider-color,#999);border-radius:8px;margin:0}
   </style><div class="fields">
   <label>Appearance<select name="theme"><option value="auto">Automatic — Home Assistant theme</option><option value="light">Light</option><option value="dark">Dark</option></select><small>Choose the colour scheme for this card.</small></label>
   <label>Colour palette<select name="palette"><option value="original">Original green</option><option value="home_assistant">Home Assistant theme colours</option><option value="slate">Slate blue</option><option value="warm">Warm neutral</option><option value="custom">Custom colours</option></select><small>Choose a full colour scheme, or customise every colour.</small></label>
   <div data-custom-only hidden class="colour-grid"><label class="colour">Card background<input type="color" name="background_color"></label><label class="colour">Meal tiles / controls<input type="color" name="tile_color"></label><label class="colour">Main text<input type="color" name="text_color"></label><label class="colour">Secondary text<input type="color" name="secondary_color"></label><label class="colour">Borders<input type="color" name="border_color"></label><label class="colour">Highlighted meal background<input type="color" name="highlight_color"></label><label class="colour">Highlighted meal text<input type="color" name="highlight_text_color"></label><small>Custom colours override light/dark palettes. Choose readable contrasting colours.</small></div>
   <label class="toggle"><input type="checkbox" name="highlight_today">Highlight today's meal</label>
   <label>Highlight accent<select name="accent"><option value="green">Green (default)</option><option value="blue">Blue outline</option><option value="amber">Amber outline</option><option value="rose">Rose outline</option></select></label>
   <label>Layout<select name="layout"><option value="auto">Automatic — responsive</option><option value="weekly">Weekly meal planner</option><option value="compact">Compact — upcoming meals</option><option value="list">List — vertical weekly planner</option><option value="featured">Featured meal and week</option></select><small>Choose a weekly view or a compact display for smaller panels.</small></label>
   <label data-compact-only hidden>Compact days<select name="compact_days"><option value="1">1 day</option><option value="2">2 days</option><option value="3">3 days</option><option value="4">4 days</option></select><small>Applies only to Compact layout. Automatic uses two upcoming days on narrow screens.</small></label>
   <label>Card title<input type="text" name="title" maxlength="100"><small>Change the heading displayed on the card.</small></label>
   <label>Recipe display<select name="recipe_view"><option value="card">Replace meal planner (in-card)</option><option value="inline">Inline recipe details</option><option value="popup">Full-screen on mobile / popup on desktop</option></select><small>Replace opens the recipe in the same card, with a Back to meals button.</small></label>
   <label data-card-recipe-only class="toggle" hidden><input type="checkbox" name="compact_recipe_tabs">Tabs for ingredients / instructions on small cards</label>
   <label class="toggle"><input type="checkbox" name="cooking_mode">Enable step-by-step cooking mode</label>
   <label>Recipe imagery<select name="image_mode"><option value="none">None</option><option value="illustration">Illustrative food icons</option><option value="local">Local recipe photos</option></select><small>Local photos are optional; missing files fall back to icons.</small></label>
   <label>Default servings<select name="default_servings">${[1,2,3,4,5,6,7,8].map(n=>`<option value="${n}">${n}</option>`).join("")}</select><small>Used for recipe quantities and weekly shopping list.</small></label>
   <label>Corner radius<select name="corner_radius">${[0,8,12,16,20,24,32].map(n=>`<option value="${n}">${n} px</option>`).join("")}</select></label>
   <label>Text size<select name="font_size"><option value="small">Small</option><option value="normal">Normal</option><option value="large">Large</option></select></label>
   <label>Spacing<select name="density"><option value="tight">Tight</option><option value="normal">Normal</option><option value="relaxed">Relaxed</option></select></label>
   <label class="toggle"><input type="checkbox" name="show_borders">Show borders</label>
   <label class="toggle"><input type="checkbox" name="show_shopping">Show weekly shopping list</label>
   <label data-shopping-only hidden>Home Assistant to-do list (optional)<input type="text" name="todo_entity" placeholder="todo.shopping_list" list="todo-options" spellcheck="false"><datalist id="todo-options"></datalist><small>Only exports unchecked sample ingredients after confirmation. Leave blank to disable.</small></label>
   <label class="toggle"><input type="checkbox" name="show_header">Show header</label>
   <label class="toggle"><input type="checkbox" name="show_navigation">Show week navigation</label>
   <label class="toggle"><input type="checkbox" name="show_dates">Show dates</label>
   <label class="toggle"><input type="checkbox" name="ingredient_checklist">Interactive ingredients checklist</label>
   <label class="toggle"><input type="checkbox" name="show_duration">Show cooking duration</label>
   <label class="toggle"><input type="checkbox" name="transparent">Transparent card background</label>
   <p class="note">Offline preview: sample meals only. No Whipp account connection is required.</p></div>`;
  for(const field of this.shadowRoot.querySelectorAll("select,input")){
   field.addEventListener("change",()=>this.updateField(field.name,field.type==="checkbox"?field.checked:typeof defaults[field.name]==="number"?Number(field.value):field.value));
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
  for(const group of this.shadowRoot.querySelectorAll("[data-custom-only]"))group.hidden=normalized(this._config).palette!=="custom";
  for(const group of this.shadowRoot.querySelectorAll("[data-card-recipe-only]"))group.hidden=normalized(this._config).recipe_view!=="card";
  for(const group of this.shadowRoot.querySelectorAll("[data-shopping-only]"))group.hidden=!normalized(this._config).show_shopping;
 }
 set hass(value){this._hass=value;const list=this.shadowRoot.querySelector("#todo-options");if(list){const ids=Object.keys(value?.states??{}).filter(id=>/^todo\.[a-z0-9_]+$/.test(id)).sort();if(ids.join("|")!==this._todoIds){this._todoIds=ids.join("|");list.replaceChildren(...ids.map(id=>{const option=document.createElement("option");option.value=id;return option;}));}}}
 updateField(key,value){
  if(!this._config||!Object.prototype.hasOwnProperty.call(defaults,key))return;
  if(choices[key]&&!choices[key].includes(value))return;
  if(key in colorVars&&!validColor(value))return;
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
