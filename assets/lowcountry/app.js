'use strict';
const $=(s,p=document)=>p.querySelector(s), all=(s,p=document)=>[...p.querySelectorAll(s)];
const esc=(s='')=>String(s).replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
const num=i=>String(i).padStart(2,'0');
const art={
  arrow:'<path d="M3 12h17m-7.5-7.5L20 12l-7.5 7.5"/>',
  down:'<path d="M12 3v17m-7.5-7.5L12 20l7.5-7.5"/>',
  diagonal:'<path d="M5 19 19 5M5.5 5H19v13.5"/>',
  back:'<path d="M21 12H4m7.5-7.5L4 12l7.5 7.5"/>',
  plus:'<path d="M4 12h16m-8-8v16"/>',minus:'<path d="M4 12h16"/>',
  cross:'<path d="m5 5 14 14M19 5 5 19"/>',menu:'<path d="M2 8h20M2 16h20"/>',
  bag:'<path d="M4.5 7.5h15L21 21H3L4.5 7.5Zm4 .5V6a3.5 3.5 0 1 1 7 0v2"/>',
  drop:'<path d="m6 9 6 6 6-6"/>',
  search:'<circle cx="10" cy="10" r="7"/><path d="m15 15 6.5 6.5"/>',
  pin:'<path d="M19.7 10c0 5-7.7 12-7.7 12S4.3 15 4.3 10a7.7 7.7 0 1 1 15.4 0Z"/><circle cx="12" cy="10" r="2.7"/>',
  lens:'<path d="M3 8V3h5m8 0h5v5m0 8v5h-5M8 21H3v-5"/><circle cx="12" cy="12" r="4"/>',
  plant:'<path d="M12 22c0-8-1-12 6-17M12 13C11 5 16 2 22 2c0 8-4 12-10 11ZM2 8c9 0 10 5 10 10C6 18 2 15 2 8Zm10 10-6-6"/>',
  copy:'<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M16 5V3H3v13h2"/>',
  check:'<path d="m4 12 5 5L20 6"/>',
  phone:'<path d="m5 3 3 5-1.5 2a15 15 0 0 0 7.5 7.5l2-1.5 5 3c0 2-1.6 3-3.5 3C10 22 2 14 2 6.5 2 4.5 3 3 5 3Z"/>'
};
const icon=(name='arrow',size=22)=>`<svg class="i i-${name}" aria-hidden="true" viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">${art[name]}</svg>`;
const photo=(name,cl='',fast=false)=>`<img class="${cl}" alt="${esc(media[name].alt)}" src="/assets/lowcountry/media/${name}.webp" ${fast?'fetchpriority="high"':'loading="lazy"'} decoding="async">`;
const a=(path,text,cl='')=>`<a class="${cl}" href="${esc(hrefFor(path))}">${text}</a>`;
const btn=(path,text,cl='',glyph='diagonal')=>a(path,`${text} ${icon(glyph,18)}`,'btn '+cl);
const link=(path,text,glyph='arrow')=>a(path,`${text} ${icon(glyph,18)}`,'link');
const byId=id=>services.find(s=>s.id===id);
const place=id=>areas.find(s=>s[0]===id);
const item=id=>plants.find(p=>p.id===id);
const stamp=s=>`<span class="stamp">${s}</span>`;
const badge=s=>`<span class="badge">${icon('pin',15)}${s}</span>`;
const logo=a('',`<img src="/assets/logo/infiniteag-icon.webp" width="46" height="46" alt=""><span class="brand-text"><span class="brand-name">InfiniteAg</span><span class="brand-line">Smart Growing Systems</span></span>`,'brand');
const call='<a class="tel" href="tel:+18039037059">(803) 903-7059</a>';
const urlLink=(href,name)=>`<a href="${esc(href)}" rel="noreferrer noopener" target="_blank">${esc(name)} ${icon('diagonal',14)}</a>`;
const cover=(pic,name,headline,lead='',action='')=>`<section class="cover">${photo(pic,'bg',true)}<div class="wrap">${stamp(name)}<h1>${headline}</h1><p>${lead}</p>${action}</div></section>`;
const closeButton=`<button aria-label="Close" class="close round" data-do="close">${icon('cross',20)}</button>`;
const browser=typeof document!=='undefined';
const main=browser&&$('main'), topbar=browser&&$('header'), footer=browser&&$('footer'), modal=browser&&$('dialog');
const reduced=browser&&matchMedia('(prefers-reduced-motion: reduce)');
const cartStore=InfiniteAgCart;
const plants=InfiniteAgPlantCatalog.plants.map(p=>({...p,cat:p.categorySlug}));
const maxPlants=cartStore.MAX_QUANTITY;
const dollars=n=>'$'+(n*InfiniteAgShopConfig.plantPriceInCents/100).toFixed(2);
const price=dollars(1).replace(/\.00$/,'');
const count=()=>cartStore.getTotalUnits();
const cartItems=()=>cartStore.getEnrichedItems().map(({product})=>product);
const quantities=()=>Object.fromEntries(cartStore.getItems().map(({productId,quantity})=>[productId,quantity]));
let path=[],index=0,chapter=0,lastFocus,detailId='',qty=1,navTimer,noticeTimer;
const state={filter:'All',search:'',inquiry:{},delivery:{},cart:quantities()};
function header(){
 const groups=[['services','Services',services.map(s=>[s.id,s.name,s.image])],['products','Products',products.map(([k,n,,pic])=>[k,n,pic])]];
 return `<div class="navwrap wrap">${logo}<nav aria-label="Main navigation">
 ${groups.map(([id,name,group])=>`<div class="group"><a class="navitem" href="${hrefFor(id)}">${name}</a><button data-dropdown="${id}" aria-controls="drop-${id}" aria-label="Show ${name.toLowerCase()} menu" aria-expanded="false">${icon('drop',15)}</button>
 <div class="drop" id="drop-${id}" hidden>${group.map(([k,n,pic])=>a(id+'/'+k,photo(pic)+n+icon('diagonal',15))).join('')}${link(id,'All '+name.toLowerCase())}</div></div>`).join('')}
 ${a('work','Our work','navitem')}${a('about','About','navitem')}${a('shop','Plant shop','navitem')}</nav>
 <div class="right"><button data-do="bag" class="bag" aria-label="Open plant bag">${icon('bag',23)}<span class="count" hidden></span></button>
 ${btn('contact','Book a consultation','navbook')}<button data-do="menu" class="burger" aria-label="Open menu">${icon('menu',26)}</button></div></div>`;
}
function footerArea(){
 return `<div class="wrap"><div class="footgrid"><div>${logo}<p>Plant science for homes, businesses and small farms across the South Carolina Lowcountry.</p>${call}</div>
 <div><h3>Explore</h3>${a('services','Services')}${a('products','Products')}${a('shop','Plant shop')}${a('work','Our work')}</div>
 <div><h3>InfiniteAg</h3>${a('about','About Dr. Zia')}${a('areas','Service areas')}${a('faq','Common questions')}${a('contact','Contact us')}</div>
 <div class="foot-cta"><a href="/contact/">Book a<br><i>consultation.</i> ${icon('diagonal',32)}</a></div></div>
 <div class="baseline"><span>© 2026 InfiniteAg</span>${a('credits','Image credits')}<button data-do="up">Back to top ${icon('down',16)}</button></div></div>`;
}
function cta(){
 return `<section class="closing">${photo('house','bg')}<div class="wrap reveal"><h2>What would you<br>like to <i>grow?</i></h2>${btn('contact','Book a consultation','lime')}</div></section>`;
}
function areaLinks(){
 return `<div class="places">${areas.map(([id,name])=>a('areas/'+id,name+icon('diagonal',15))).join('')}</div>`;
}
function qList(rows=questions){
 return `<div class="questions">${rows.map(([q,answer])=>`<details><summary>${q}${icon('plus')}</summary><p>${answer}</p></details>`).join('')}</div>`
}
function faqBlock(rows=questions){
 return `<section class="wrap pad pair"><div>${stamp('Good to know')}<h2>Common <i>questions.</i></h2></div>${qList(rows)}</section>`;
}

function home(){
 const s=services[chapter];
 return `<section class="hero" aria-label="Growing in the Lowcountry" aria-roledescription="carousel">
  <div class="scenes">${field.map((f,i)=>`<div class="scene scene-${i} ${index===i?'current':''}" aria-hidden="${i!==index}">${photo(f.photo,'bg',i===index)}</div>`).join('')}</div>
  <div class="hero-inner wrap">
   <div class="headline">${badge('South Carolina Lowcountry')}<div id="hero-copy" aria-live="polite">${slideCopy()}</div></div>
   <button class="target" data-do="lens"><span class="pinpoint">${icon('plus',18)}</span><span class="line"></span><span id="observation">${field[index].label}</span></button>
   <div class="deck"><button class="explore" data-do="scroll"><span class="round">${icon('down',18)}</span>Scroll to explore</button>
    <div class="transport"><span id="counter">${num(index+1)}</span><div class="track">${field.map((f,i)=>`<button data-slide="${i}" aria-label="Show ${esc(f.label)}" aria-pressed="${i===index}"></button>`).join('')}</div><span>03</span>
    <button class="round" aria-label="Previous photograph" data-do="previous">${icon('back')}</button><button class="round" aria-label="Next photograph" data-do="next">${icon()}</button></div>
   </div>
  </div>
 </section>
 <section id="start" class="wrap home-services pad">
  <div class="section-line reveal"><div>${stamp('Our services')}<h2>What does your<br>space <i>need?</i></h2></div>
  <div><p>Tell us where you grow and what you’re trying to do. Two questions will point you to a service.</p><button class="link" data-do="finder">Help me choose ${icon('arrow',18)}</button></div></div>
  <div class="chooser reveal">
   <div class="chooser-photo">${photo(s.image,'bg')}<div class="plate">Fig. ${num(chapter+1)} &nbsp; / &nbsp; ${s.name}</div></div>
   <div class="serv-list">${services.map((d,i)=>`<article class="service ${i===chapter?'selected':''}"><button data-topic="${i}" aria-expanded="${i===chapter}" aria-controls="desc-${i}"><small>${num(i+1)}</small>${d.name}${icon('plus')}</button><div id="desc-${i}" class="serv-copy" ${i===chapter?'':'inert'}><div><p>${d.lead}</p>${link('services/'+d.id,'View service')}</div></div></article>`).join('')}</div>
  </div>
 </section>
 <section class="founder"><div class="wrap two pad"><div class="reveal">${stamp('Meet the scientist')}<h2>Dr. Bazgha <i>Zia.</i></h2>
 <p>Why are the tomatoes thriving on one side of your yard and struggling on the other? That’s the kind of question plant scientist Dr. Bazgha Zia brings to a site visit.</p>
 <p>She leads InfiniteAg, helping Lowcountry growers use what they learn about their soil, light and water to decide what to plant and where.</p>${btn('about','Meet Dr. Zia','outline')}</div>
 <figure class="portrait reveal">${photo('zia')}<figcaption>Dr. Bazgha Zia<span>Plant scientist, InfiniteAg</span></figcaption></figure></div></section>
 <section class="wrap pad shelf"><div class="row-head reveal"><div>${stamp('Plant shop')}<h2>From our <i>collection.</i></h2></div>${btn('shop','Shop all '+plants.length+' plants','outline')}</div>
 <div class="plantgrid reveal">${['rosemary','camellias','tomatoes','blueberries'].map(k=>plantCard(item(k))).join('')}</div></section>
 ${cta()}`
}
function slideCopy(){
 const s=field[index];
 return `<div><h1>${s.title}</h1><p>${s.text}</p><div class="actions">${btn(s.to,s.action,'lime','arrow')}${a('shop','Shop plants '+icon('diagonal',17),'secondary')}</div></div>`
}
function showSlide(n){
 const next=(n+3)%3;
 if(index===next)return;
 index=next;
 const hero=$('.hero');
 hero.dataset.index=index;
 all('.scene').forEach((el,i)=>{el.classList.toggle('current',i===index);el.setAttribute('aria-hidden',String(i!==index))});
 all('[data-slide]').forEach((el,i)=>el.setAttribute('aria-pressed',String(i===index)));
 $('#hero-copy').innerHTML=slideCopy();
 $('#observation').textContent=field[index].label;
 $('#counter').textContent=num(index+1);
 if(!reduced.matches)$('#hero-copy>div').animate([{opacity:0,transform:'translateY(16px)'},{opacity:1,transform:'none'}],{duration:530,easing:'cubic-bezier(.2,.8,.2,1)'});
}
function lens(){
 const s=field[index];
 showDialog(`<div class="lens-photo" style="--focus:${s.focus}">${photo(s.photo,'',true)}<div class="reticle"></div><span>${icon('lens',18)}<b>2.2×</b></span></div><div class="lens-copy">${stamp('Field note '+num(index+1))}<h2 id="dialog-title">${s.tag}</h2><p>${s.note}</p>${link(s.link,'Explore the service')}<small>${urlLink(s.source,'Further reading')}</small></div>`,'lens');
 const frame=$('.lens-photo');
 function zoom(e){
 const r=frame.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;
 frame.style.setProperty('--focus',Math.max(0,Math.min(100,x*100))+'% '+Math.max(0,Math.min(100,y*100))+'%');
 }
 frame.addEventListener('pointermove',zoom);frame.addEventListener('pointerdown',zoom);
 frame.addEventListener('pointerleave',()=>frame.style.setProperty('--focus',s.focus));
}
function setTopic(i){
 if(chapter===i){chapter=-1;const a=all('.service')[i];a.classList.remove('selected');$('button',a).setAttribute('aria-expanded','false');$('.serv-copy',a).inert=true;return}
 chapter=i;
 const s=services[i],el=$('.chooser-photo');
 el.insertAdjacentHTML('beforeend',photo(s.image,'bg in',true));
 const current=el.lastElementChild;
 $('.plate').textContent='Fig. '+num(i+1)+'  /  '+s.name;
 setTimeout(()=>{if(el.contains(current))for(const t of all('img',el))if(t.compareDocumentPosition(current)&4)t.remove()},800);
 all('.service').forEach((e,j)=>{
  e.classList.toggle('selected',i===j);
  $('button',e).setAttribute('aria-expanded',String(i===j));
  $('.serv-copy',e).inert=i!==j;
 });
}

function servicesPage(){
 return cover('garden','InfiniteAg services','Your growing <i>plan.</i>','From an unruly lawn to an indoor harvest, start with a site visit and a plan for the space you have.','<button class="btn lime" data-do="finder">Help me choose '+icon("arrow",18)+'</button>')+
 `<section class="wrap pad"><div class="section-line reveal"><div>${stamp('Ways we can help')}<h2>Find a <i>service.</i></h2></div>${link('contact','Ask Dr. Zia where to start')}</div>
 <div class="directory">${services.map((s,i)=>a('services/'+s.id,`<div class="crop">${photo(s.image)}<span class="round">${icon('diagonal')}</span></div><h3>${s.name}</h3><p>${s.lead}</p>`,'entry reveal')).join('')}</div></section>
 <div class="ink"><section class="wrap pad pair"><div>${stamp('Ongoing support')}<h2>Seasonal <i>care.</i></h2><p class="below">Choose how much help you’d like after the initial assessment.</p>${btn('contact/lawn','Discuss a care plan','outline')}</div>${qList(packages)}</section></div>
 ${faqBlock(questions.slice(0,3))}${cta()}`
}
function features(items){
 return `<div class="features">${items.map(([title,body],i)=>`<div><small>${num(i+1)}</small><div><h3>${title}</h3><p>${body}</p></div></div>`).join('')}</div>`
}
function servicePage(s){
 const next=services[(services.indexOf(s)+1)%services.length];
 return `<div class="fluid"><section class="wrap split overline"><div>${link('services','All services','back')}${stamp(s.name)}<h1>${s.heading}</h1><p class="lead">${s.lead}</p>${btn('contact/'+s.id,'Request a visit')}</div><div class="photo-box">${photo(s.image,'',true)}</div></section></div>
 <section class="wrap pad pair"><div><h2>${s.ask}</h2><p class="below">${s.explain}</p></div>${features(s.items)}</section>
 <div class="ink"><section class="wrap two pad"><div class="photo-box landscape reveal">${photo(s.other)}</div><div class="reveal">${stamp('Plan a visit')}<h2>In the <i>Lowcountry.</i></h2><p class="below">Based in South Carolina, InfiniteAg serves Charleston, Mount Pleasant, Summerville and nearby communities.</p><div class="actions">${btn('contact/'+s.id,'Book a consultation')}${link('areas','View areas')}</div></div></section></div>
 <div class="wrap next-up">${a('services/'+next.id,`<span class="number">Next service</span><h2>${next.name}</h2><span class="round">${icon()}</span>`)}</div>`
}
function productsPage(sel){
 const active=products.find(([k])=>k===sel);
 if(active)return productDetail(active);
 return cover('pots','Products','Tools for <i>growers.</i>','From a tray of herbs to sensors in the soil, choose what you need for the next stage of your project.',btn('shop','Visit the plant shop','lime'))+
 `<section class="wrap pad products">${products.map(([key,title,desc,pic],i)=>a('products/'+key,`<div class="product-photo">${photo(pic)}</div><div><span class="number">/ ${num(i+1)}</span><h2>${title}</h2><p>${desc}</p></div><span class="round">${icon('diagonal')}</span>`,'product-jump reveal')).join('')}</section>${cta()}`
}
function productDetail([id,name,desc,pic,uses]){
 const isPlants=id==='plants',next=products[(products.findIndex(p=>p[0]===id)+1)%products.length];
 return `<div class="fluid"><section class="wrap split overline"><div>${link('products','All products','back')}${stamp(isPlants?'Plant shop':'Selection & guidance')}<h1>${name}</h1><p class="lead">${desc}</p>
 <ul class="tags">${uses.map(t=>`<li>${t}</li>`).join('')}</ul>${btn(isPlants?'shop':'contact/'+id,isPlants?'Shop plants':'Ask about '+name.toLowerCase())}</div><div class="photo-box">${photo(pic,'',true)}</div></section></div>
 <div class="wrap next-up">${a('products/'+next[0],`<span class="number">Next product</span><h2>${next[1]}</h2><span class="round">${icon()}</span>`)}</div>`
}
function workPage(){
 return cover('beds','Our work','In the <i>field.</i>','Explore the questions we work on, from where to put the first garden bed to how to light a room of plants.')+
 `<section class="wrap pad"><div class="row-head"><div>${stamp('Six project examples')}<h2>Inside a <i>site visit.</i></h2></div><p class="caption">These examples use illustrative photographs to show the kinds of questions we explore on site.</p></div>
 <div class="gallery">${work.map(([title,pic,,ask],i)=>`<button data-work="${i}" class="shot reveal">${photo(pic)}<span class="round">${icon('plus')}</span><span class="shot-name"><small>${title}</small><strong>${ask}</strong></span></button>`).join('')}</div></section>${cta()}`
}
function showWork(which){
 const [title,pic,service,ask,desc]=work[which];
 showDialog(`<div class="modal-pic">${photo(pic,'',true)}</div><div class="lens-copy">${stamp(title+' · Example')}<h2 id="dialog-title">${ask}</h2><p>${desc}</p>${link('services/'+service,'Explore '+byId(service).name.toLowerCase())}<div class="switcher"><button data-work="${(which+5)%6}" class="round" aria-label="Previous example">${icon('back',18)}</button>${num(which+1)} / 06<button class="round" aria-label="Next example" data-work="${(which+1)%6}">${icon('arrow',18)}</button></div></div>`,'work')
}
function aboutPage(){
 return `<div class="fluid"><section class="wrap split overline about"><div>${stamp('About InfiniteAg')}<h1>Meet Dr.<br>Bazgha <i>Zia.</i></h1><p class="lead">A plant scientist working with gardeners and small growers in the South Carolina Lowcountry.</p>${btn('contact','Talk to Dr. Zia')}</div><div class="photo-box personal">${photo('zia','',true)}</div></section></div>
 <section class="wrap pad pair"><h2>A scientist’s <i>eye.</i></h2><div><p class="lead">Two gardens on the same street can have entirely different soil, light and drainage. Dr. Zia starts by finding out what’s happening in yours.</p><p>Her work at InfiniteAg brings soil testing, crop selection and growing system design to residential yards, indoor spaces and small farms. The goal is a plan you can follow, whether you want an herb bed near the back door or a room for growing greens.</p>${link('services','Explore our services')}</div></section>
 <div class="ink"><section class="wrap pad two"><div class="photo-box landscape reveal">${photo('planting')}</div><div class="reveal">${stamp('Our approach')}<h2>On <i>your site.</i></h2><p class="below">On a first visit we look for clues together. Show us the spot that dries first, the bed that never quite takes off or the space you want to put to use.</p>${btn('work','Explore our work','outline')}</div></section></div>${cta()}`
}

function areasPage(id,topic){
 const found=place(id),sub=found?.[0]==='bluffton'?local.find(t=>t[0]===topic):null;
 if(!found)return `${cover('glass','Service areas','Across the <i>Lowcountry.</i>','Find your community to explore lawn care, soil assessment and garden planning near you.')}<section class="wrap pad pair"><div><h2>Where we <i>visit.</i></h2><p class="below">For other locations, call ${call} to check availability.</p></div>${areaLinks()}</section>${cta()}`;
 const [slug,name,desc]=found;
 const garden=sub?byId(sub[2]):byId('lawn');
 return `${cover(sub?garden.image:'lawn',name+', South Carolina',(sub?sub[1]:'Lawn care')+' in <i>'+name+'.</i>',sub?sub[3]:desc,btn('contact/'+garden.id+'/'+slug,'Request a visit','lime'))}
 <section class="wrap pad pair"><div>${stamp('Local services')}<h2>${sub?garden.ask:'Plan for <i>your site.</i>'}</h2><p class="below">${sub?desc:'Choose a service or request a consultation to talk through the space with a plant scientist.'}</p>${link('areas','All service areas')}</div>
 <div class="places">${(slug==='bluffton'&&!sub?local.map(([k,t])=>[t,'areas/bluffton/'+k]):services.map(s=>[s.name,'services/'+s.id])).map(([t,k])=>a(k,t+icon('diagonal',18))).join('')}</div></section>${cta()}`;
}
const category=s=>s.charAt(0).toUpperCase()+s.slice(1);
const highlights=['tomatoes','rosemary','camellias','blueberries','mint','gardenias','strawberries','okra','chives','hot-peppers','hydrangeas','figs'];
const ordered=[...highlights.map(item).filter(Boolean),...plants.filter(p=>!highlights.includes(p.id))];
function plantCard(p){
 const n=state.cart[p.id]||0;
 return `<div class="plant" data-sku="${p.id}"><button class="plant-img" data-view="${p.id}" aria-label="View ${p.name}">${photo('shop-'+p.id)}</button>
 <div class="info"><div><small>${category(p.cat)}</small><h3><button data-view="${p.id}">${p.name}</button></h3></div><span>${price}</span></div>
 <button class="quick round" data-add="${p.id}" ${p.availability?"":"disabled"} aria-label="Add ${p.name} to bag">${n?String(n):icon('plus',20)}</button></div>`
}
function shopPage(){
 return `<div class="fluid"><section class="wrap shop overline">
 <div class="shophead"><div>${stamp('Local delivery · South Carolina')}<h1>Plant <i>shop.</i></h1></div><p>All plants are ${price} each. Availability varies by season. Photos show the variety or produce, and plant sizes may vary.</p></div>
 <div class="tools"><div class="filters">${['All','Herbs','Shrubs','Vegetables','Fruits'].map(k=>`<button data-filter="${k}" aria-pressed="${state.filter===k}">${k==='All'?'All':k}</button>`).join('')}</div>
 <label class="find">${icon('search',19)}<input placeholder="Search plants" aria-label="Search plants" type="search" value="${esc(state.search)}"></label></div>
 <div class="shop-meta"><span id="matches" role="status">${ordered.length} plants</span><button data-do="bag">View bag (<span class="bagnum">${count()}</span>) ${icon('arrow',17)}</button></div>
 <div id="results" class="plantgrid">${ordered.map(plantCard).join("")}</div></section></div>
 <div class="ink"><div class="wrap pad pair"><h2>Need help <i>choosing?</i></h2><div><p>Tell us about the light, soil and room you have to grow. We can help narrow down the choices.</p>${link('services/varieties','Plant selection')}</div></div></div>`
}
function filterShop(){
 const found=ordered.filter(p=>(state.filter==='All'||category(p.cat)===state.filter)&&(p.name+' '+p.cat+' '+p.id).toLowerCase().replace(/[^a-z]/g,'').includes(state.search.trim().toLowerCase().replace(/[^a-z]/g,'')));
 $('#results').innerHTML=found.length?found.map(plantCard).join(''):`<div class="empty"><h3>No matching plants.</h3><button class="link" data-do="reset">Show all plants ${icon()}</button></div>`;
 $('#matches').textContent=found.length+' plant'+(found.length!==1?'s':'');
 all('[data-filter]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.filter===state.filter)));
 updateBag();
}
function stepper(id,n,max=maxPlants){
 const name=id==='detail'?'selection':item(id).name;
 return `<div class="stepper"><button data-id="${id}" data-change="-1" aria-label="Decrease ${name} quantity" ${n<=1?'disabled':''}>${icon('minus',16)}</button><span aria-live="polite">${n}</span><button data-id="${id}" data-change="1" aria-label="Increase ${name} quantity" ${n>=max?'disabled':''}>${icon('plus',16)}</button></div>`;
}
function showPlant(id){
 detailId=id;qty=1; const p=item(id);
 showDialog(`<div class="modal-pic">${photo('shop-'+p.id,'',true)}</div><div class="lens-copy">${stamp(category(p.cat))}<h2 id="dialog-title">${p.name}</h2><p>${price} per plant · Local delivery</p><p class="muted">Seasonal availability and size are confirmed on request. Photo for identification.</p><div id="quantity"></div></div>`,'plant-view');
 renderQuantity();
}
function renderQuantity(){
 if(!item(detailId).availability){$('#quantity').innerHTML='<p>Currently unavailable</p>';return}
 const room=maxPlants-(state.cart[detailId]||0);
 $('#quantity').innerHTML=room?stepper('detail',qty,room)+`<button class="btn" data-do="adddetail">Add to bag · ${dollars(qty).replace(/\.00$/,'')} ${icon('bag',18)}</button>`:`<button class="btn" data-do="bag">${maxPlants} in bag · View bag ${icon()}</button>`
}
function notify(message){
 const s=$('#status');s.innerHTML=message;s.classList.add('on');clearTimeout(noticeTimer);
 noticeTimer=setTimeout(()=>{s.classList.remove('on');s.innerHTML=''},3400)
}
function updateBag(){
 const n=count();
 for(const b of all('.count,.bagnum')){b.textContent=n;b.hidden=!n&&b.matches('.count')}
 $('.bag').setAttribute('aria-label','Open plant bag, '+n+' items');
 all('[data-add]').forEach(b=>{
  const k=b.dataset.add,v=state.cart[k];
  if(b.disabled){b.innerHTML='–';b.setAttribute('aria-label',item(k).name+' unavailable');return}
  b.innerHTML=v?num(v):icon('plus',20);
  b.classList.toggle('filled',!!v);
  b.setAttribute('aria-label',v?item(k).name+', '+v+' in bag. Edit quantity':'Add '+item(k).name+' to bag')
 });
}
function adjust(id,n){
 if(!item(id))return;
 const current=state.cart[id]||0, next=Math.min(maxPlants,current+n);
 if(next<=0)cartStore.removeItem(id);
 else if(current)cartStore.setItemQuantity(id,next);
 else cartStore.addItem(id,next);
 state.cart=quantities();
 updateBag();
}
function itemsHTML(edit=true){
 return cartItems().map(p=>`<div class="item-row">${photo('shop-'+p.id)}
 <div><h3>${p.name}</h3>${edit?stepper(p.id,state.cart[p.id]):`<span>${state.cart[p.id]} × ${price}</span>`}</div>
 <div><b>${dollars(state.cart[p.id])}</b>${edit?`<button class="remove" data-remove="${p.id}" aria-label="Remove ${p.name}">Remove</button>`:''}</div></div>`).join('');
}
function summary(){
 return `<div class="subtotal"><span>Plant subtotal</span><span>${dollars(count())}</span></div><p class="fine">Delivery, tax and availability are confirmed separately.</p>`
}
function bagContent(){
 return `<h2 id="dialog-title">Plant <i>bag.</i> <sup>${count()}</sup></h2>${count()?`<div class="items">${itemsHTML()}</div><div class="draw-foot">${summary()}${btn('checkout','Review request','wide','arrow')}${a('shop','Continue shopping','return')}</div>`:`<div class="empty">${icon('bag',54)}<p>Your bag is empty.</p>${btn('shop','Explore plants')}</div>`}`
}
function bag(){
 showDialog(bagContent(),'drawer');
}
function refreshBag(){
 if(modal.open&&modal.classList.contains('drawer')){
  if(path[0]==='checkout')main.innerHTML=checkoutPage();
  if(path[0]==='cart')$('#cart').innerHTML=bagContent().replace('<h2 id="dialog-title">','<h1>').replace('</h2>','</h1>');
  const pos=$('.items')?.scrollTop||0;modal.innerHTML=closeButton+bagContent();if($('.items'))$('.items').scrollTop=pos}
 else if(path[0]==='cart')$('#cart').innerHTML=bagContent().replace('<h2 id="dialog-title">','<h1>').replace('</h2>','</h1>');
 else if(path[0]==='checkout')main.innerHTML=checkoutPage();
}

const optionList=[...services.map(s=>[s.id,s.name]),...products.slice(0,3).map(([k,t])=>[k,t]),['plants','Plant delivery']];
function fieldbox(k,label,options={}){
 const val=(options.delivery?state.delivery:state.inquiry)[k]||'';
 return `<label class="form-field ${options.full?'span':''}"><span>${label} ${options.optional?'<small>(optional)</small>':''}</span><input name="${k}" autocomplete="${options.complete||k}" type="${options.type||'text'}" value="${esc(val)}" maxlength="120" ${options.optional?'':'required'} ${options.type==='tel'?'pattern="[0-9 \\(\\)+.\\-]{7,26}" title="Enter a phone number"':''} ${options.zip?'inputmode="numeric" pattern="[0-9]{5}" title="Enter a five-digit ZIP code"':''}></label>`
}
function requestForm(order){
 const o={delivery:order},s=order?state.delivery:state.inquiry;
 const service=path[1]||s.topic;
 if(!order&&place(path[2]))s.city=place(path[2])[1];
 return `<form class="formgrid" id="request" method="post" action="/api/send-lead" data-mode="${order?'delivery':'inquiry'}">
 ${!order?`<label class="form-field span"><span>What can we help with?</span><select name="topic"><option value="">I’m not sure yet</option>${optionList.map(([value,name])=>`<option value="${value}" ${value===service?'selected':''}>${name}</option>`).join('')}</select></label>`:''}
 ${fieldbox('name','Full name',{...o,full:true})}${fieldbox('tel','Phone',{...o,type:'tel'})}${fieldbox('email','Email',{...o,type:'email'})}
 ${order?fieldbox('street','Street address',{...o,full:true,complete:'street-address'}):''}
 ${fieldbox('city',order?'City, SC':'City',{...o,full:!order,complete:'address-level2',optional:!order})}${order?fieldbox('zip','ZIP code',{...o,complete:'postal-code',zip:true}):''}
 <label class="form-field span"><span>${order?'Delivery notes':'Tell us about your space'} <small>(optional)</small></span><textarea name="message" rows="3" maxlength="650" placeholder="${order?'Apartment, gate or timing details':'What would you like to grow or change?'}">${esc(s.message)}</textarea></label>
 <button type="submit" class="btn span">Review ${order?'plant':'consultation'} request ${icon()}</button>
 <p class="fine span">${order?'You can review your request before sending it. No payment is taken.':'Review your details before sending. We’ll contact you to arrange a visit.'}</p></form>`
}
function contactPage(){
 return `<div class="fluid"><div class="wrap contact-top pad"><div>${stamp('Contact InfiniteAg')}<h1>Book a<br><i>consultation.</i></h1>
 <p class="lead">Tell us what you’re working on. The first step is a visit to see the space together.</p>
 <div class="byline">${photo('zia','',true)}<div>Dr. Bazgha Zia<small>Plant scientist</small></div></div><div class="contact-us"><div>Call or text</div>${call}<a href="sms:+18039037059" class="link">Text us ${icon('diagonal',17)}</a></div></div>
 <div class="panel">${requestForm(false)}</div></div></div>
 <div class="ink"><section class="wrap pair pad"><div>${stamp('Service areas')}<h2>Local <i>visits.</i></h2><p class="below">Serving the South Carolina Lowcountry. Call to ask about a nearby community.</p></div>${areaLinks()}</section></div>${faqBlock()}`
}
function checkoutPage(){
 if(!count())return `<section class="fluid"><div class="wrap pad"><h1>Plant request</h1><div class="empty"><p>Add plants to your bag to start a request.</p>${btn('shop','Shop plants')}</div></div></section>`;
 return `<div class="fluid"><div class="wrap overline checkout">${link('cart','Return to bag','back')}<h1>Plant <i>request.</i></h1><div class="contact-top"><div><h3>Local delivery</h3><p class="below">Add your delivery details to request availability. The shop will need to confirm your address and availability.</p>${requestForm(true)}</div><div class="panel"><h3>In your bag</h3>${itemsHTML(false)}${summary()}<button class="link" data-do="bag">Edit bag ${icon('bag',17)}</button></div></div></div></div>`
}
function review(form){
 const key=form.dataset.mode,order=key==='delivery';
 const s=Object.fromEntries([...new FormData(form)].map(([k,v])=>[k,v.trim()]));
 state[key]=s;
 const topic=optionList.find(([k])=>k===s.topic)?.[1];
 const lines=order?[
  'Could you check availability for local delivery?',
  cartItems().map(p=>state.cart[p.id]+' × '+p.name).join(', '),
  'Plant subtotal '+dollars(count())+' before fees and tax.',
  s.street+', '+s.city+', SC '+s.zip
 ]:['I’d like to request a consultation'+(topic?' about '+topic.toLowerCase():'')+'.'];
 const payload={
  name:s.name,phone:s.tel,email:s.email,city:s.city,
  service:order?'Plant availability and delivery':topic||'Consultation',
  message:[...lines,s.message].filter(Boolean).join('\n')
 };
 const message=['Hi InfiniteAg,',payload.message,s.name,s.tel,s.email,order?'':s.city].filter(Boolean).join('\n');
 showDialog(`<div class="review">${stamp('Review your request')}<h2 id="dialog-title">Ready to <i>send?</i></h2>
  <p class="review-text">${esc(message)}</p>
  <p class="fine">${order?'InfiniteAg will confirm availability, delivery and pricing. No payment is taken.':'InfiniteAg will contact you to arrange a visit.'}</p>
  <p role="alert" class="send-error"></p>
  <button class="btn wide" data-send>Send request ${icon('arrow',18)}</button>
  <button class="return" data-do="close">Edit details</button>
  <button class="return" data-do="copy">Copy request ${icon('copy',17)}</button></div>`,'reviewer');
 const send=$('[data-send]',modal);
 send.addEventListener('click',async()=>{
  if(send.disabled)return;
  const controller=new AbortController();
  const timeout=setTimeout(()=>controller.abort(),18000);
  const warning=$('.send-error',modal);
  const cancel=e=>e.preventDefault();
  modal.addEventListener('cancel',cancel);
  modal.dataset.sending='true';
  all('button',modal).forEach(b=>b.disabled=true);
  warning.textContent='';
  send.textContent='Sending…';
  try{
   const result=await fetch('/api/send-lead',{
    method:'POST',headers:{'Content-Type':'application/json'},
    body:JSON.stringify(payload),signal:controller.signal
   });
   if(!result.ok||!(await result.json()).success)throw new Error('Request not confirmed');
   state[key]={};
   form.reset();
   if(order){
    cartStore.clear();
    state.cart=quantities();
    updateBag();
    main.innerHTML=checkoutPage();
   }
   showDialog(`<div class="review">${stamp('InfiniteAg')}<h2 id="dialog-title">Request <i>sent.</i></h2>
    <p class="below">${order?'We’ll be in touch about availability, delivery and pricing. No payment has been taken.':'We’ll be in touch to discuss your space and arrange a visit.'}</p>
    <button data-do="close" class="btn wide">Done ${icon('check',20)}</button></div>`,'reviewer');
  }catch{
   warning.innerHTML=`We couldn’t confirm delivery. Try again or call ${call}.`;
   send.textContent='Try again';
  }finally{
   clearTimeout(timeout);
   modal.removeEventListener('cancel',cancel);
   delete modal.dataset.sending;
   all('button',modal).forEach(b=>b.disabled=false);
  }
 });
}

function creditsPage(){
 return `<section class="fluid"><div class="wrap pad credits"><h1>Image <i>credits.</i></h1><p>Photography illustrates the growing practices and plant varieties. Images are resized and encoded for the web. Each photograph keeps its original license.</p><div class="sources">${Object.entries(media).map(([key,m])=>`<div>${photo(key)}<div>${urlLink(m.link,m.alt)}<small>${esc(m.by)}</small></div><div>${m.license?urlLink(m.url,m.license):'InfiniteAg'}</div></div>`).join('')}</div><details><summary>Typefaces and licenses</summary><pre>${esc(typeof fontInfo==='undefined'?'DM Sans and Instrument Serif.':fontInfo)}</pre>${urlLink("/assets/lowcountry/fonts/DMSans-OFL.txt","DM Sans license")} · ${urlLink("/assets/lowcountry/fonts/Instrument-OFL.txt","Instrument Serif license")}</details></div></section>`
}

function showDialog(content,cls){
 if(!modal.open)lastFocus=document.activeElement;
 modal.className=cls;
 modal.innerHTML=closeButton+content;
 modal.setAttribute('aria-labelledby','dialog-title');
 if(!modal.open)modal.showModal();
 modal.scrollTop=0;
 $('.close',modal).focus({preventScroll:true});
}
function closeDialog(){
 if(modal.open&&!modal.dataset.sending)modal.close();
}
if(browser)modal.addEventListener('close',()=>{
 if(modal.open)return;
 modal.innerHTML='';
 if(lastFocus?.isConnected)lastFocus.focus({preventScroll:true});
});
function menu(){
 showDialog(`<div class="mobile-menu"><div id="dialog-title">${logo}</div>
 ${[['services','Services'],['products','Products'],['work','Our work'],['about','About'],['shop','Plant shop'],['areas','Service areas']].map(([url,name])=>a(url,name+icon('diagonal',20),'menu-link')).join('')}
 ${btn('contact','Book a consultation','lime wide')}${call}</div>`,'menu-sheet');
}
function dropdown(id){
 clearTimeout(navTimer);
 all('[data-dropdown]').forEach(b=>{
  const open=b.dataset.dropdown===id;
  b.setAttribute('aria-expanded',String(open));$('#'+b.getAttribute('aria-controls')).hidden=!open;
 });
}
function scrollUpdate(){
 topbar.classList.toggle('solid',scrollY>32);
 const opener=main.firstElementChild;
 if(!opener?.matches('.hero,.cover')||reduced.matches)return;
 const ratio=Math.max(0,Math.min(1,scrollY/opener.offsetHeight));
 opener.style.setProperty('--pan',Math.round(ratio*opener.offsetHeight*.145)+'px');
 opener.style.setProperty('--zoom',String(1+.048*ratio));
 opener.style.setProperty('--label',String(Math.max(0,1-ratio*3.5)));
}
function pageContent(route){
 path=route.split('/');
 const [root,sub,topic]=path;
 let title='',body='';
 switch(root){
  case 'services':{const s=byId(sub);body=s?servicePage(s):servicesPage();title=s?s.name:'Services';break}
  case 'products':body=productsPage(sub);title=products.find(p=>p[0]===sub)?.[1]||'Products';break;
  case 'about':body=aboutPage();title='About Dr. Zia';break;
  case 'work':body=workPage();title='Our work';break;
  case 'contact':body=contactPage();title='Book a consultation';break;
  case 'areas':body=areasPage(sub,topic);title=place(sub)?.[1]||'Service areas';break;
  case 'shop':body=shopPage();title='Plant shop';break;
  case 'cart':body=`<div class="fluid"><section id="cart" class="wrap pad">${bagContent().replace('<h2 id="dialog-title">','<h1>').replace('</h2>','</h1>')}</section></div>`;title='Plant bag';break;
  case 'checkout':body=checkoutPage();title='Plant request';break;
  case 'faq':body=`<div class="fluid">${faqBlock().replace('<h2>','<h1>').replace('</h2>','</h1>')}</div>${cta()}`;title='Common questions';break;
  case 'credits':body=creditsPage();title='Credits';break;
  default:index=0;chapter=0;body=home();title='Plant science in the Lowcountry';
 }
 return {title,body};
}
function startPage(){
 const route=document.body.dataset.route;
 path=route.split('/');
 const [root]=path;
 const params=new URLSearchParams(location.search);
 if(root==='contact'){
  const service=params.get('service'), town=place(params.get('area'));
  if(optionList.some(([id])=>id===service))$('#request [name="topic"]').value=service;
  if(town)$('#request [name="city"]').value=town[1];
 }
 if(root==='checkout'||root==='cart')main.innerHTML=pageContent(route).body;
 if(root==='shop'){
  const filter=params.get('category')||location.hash.slice(1);
  const found=InfiniteAgPlantCatalog.categories.find(c=>c.slug===filter);
  if(found){state.filter=found.label;filterShop()}
 }
 all('.navitem').forEach(el=>{if(el.pathname===routes[root])el.setAttribute('aria-current','page')});
 updateBag();
 scrollUpdate();
 if(!reduced.matches){
  if(root)main.animate([{opacity:.25},{opacity:1}],{duration:380,easing:'ease-out'});
  const observe=new IntersectionObserver(entries=>entries.forEach(e=>{
   if(e.isIntersecting){e.target.classList.add('seen');observe.unobserve(e.target)}
  }),{rootMargin:'0px 0px 1% 0px'});
  all('.reveal').forEach(el=>{if(el.getBoundingClientRect().top>innerHeight*.98){el.classList.add('pending');observe.observe(el)}});
 }
}
async function copyText(b){
 const t=$('.review-text');
 try{await navigator.clipboard.writeText(t.innerText)}
 catch{
 const range=document.createRange();range.selectNodeContents(t);const sel=getSelection();sel.removeAllRanges();sel.addRange(range);
 if(!document.execCommand('copy')){b.textContent='Select Copy to copy the highlighted text';return}
 sel.removeAllRanges();
 }
 b.innerHTML='Copied '+icon('check',19);
}
const actions={
 close:closeDialog,menu,bag,lens,copy:copyText,finder:()=>finder(),
 previous:()=>showSlide(index-1),next:()=>showSlide(index+1),
 up:()=>window.scrollTo({top:0,behavior:reduced.matches?'instant':'smooth'}),
 scroll:()=>$('#start').scrollIntoView({behavior:reduced.matches?'instant':'smooth'}),
 reset:()=>{state.filter='All';state.search='';$('.find input').value='';filterShop()},
 adddetail:()=>{adjust(detailId,qty);bag()}
};
if(browser){
document.addEventListener('click',e=>{
 const b=e.target.closest('button,a');
 if(!e.target.closest('.group'))dropdown();
 if(e.target===modal){
  const r=modal.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closeDialog();
 }
 if(!b)return;
 if(b.matches('a[href^="/"]')){
  if(e.ctrlKey||e.metaKey||e.shiftKey)return;
  dropdown();closeDialog();
  if(b.href===location.href){e.preventDefault();if(path[0]!=='shop')actions.up()}
  return;
 }
 const d=b.dataset;
 if(d.dropdown){dropdown(b.getAttribute('aria-expanded')==='true'?null:d.dropdown);return}
 if(d.do)actions[d.do](b);
 if(d.slide)showSlide(+d.slide);
 if(d.topic)setTopic(+d.topic);
 if(d.work)showWork(+d.work);
 if(d.place)finder(+d.place,d.goal);
 if(d.filter){state.filter=d.filter;filterShop()}
 if(d.view)showPlant(d.view);
 if(d.add){
  if(state.cart[d.add]){bag();return}
  adjust(d.add,1);notify(`${icon('check',17)} ${item(d.add).name} added <button data-do="bag">View bag ${icon('arrow',16)}</button>`)
 }
 if(d.change){
  if(d.id==='detail'){qty=Math.max(1,Math.min(maxPlants-(state.cart[detailId]||0),qty+Number(d.change)));renderQuantity()}
  else{adjust(d.id,Number(d.change));refreshBag()}
  const seek=`[data-id="${d.id}"][data-change="${d.change}"]`;
  const target=$(seek,modal.open?modal:main);
  if(target)(target.disabled?target.parentNode.querySelector('button:enabled'):target)?.focus({preventScroll:true})
 }
 if(d.remove){adjust(d.remove,-maxPlants);refreshBag();$('.remove, .close',modal.open?modal:main)?.focus({preventScroll:true})}
});
document.addEventListener('input',e=>{
 const t=e.target;
 if(t.matches('.find input')){state.search=t.value;filterShop()}
 if(t.form?.id==='request'){
  t.setCustomValidity('');
  state[t.form.dataset.mode][t.name]=t.value;
 }
});
document.addEventListener('submit',e=>{
 e.preventDefault();
 if(e.target.id==='request'){
 for(const input of all('input[required]',e.target)){
  if(!input.value.trim()||(input.type==='tel'&&!/^1?\d{10}$/.test(input.value.replace(/[^0-9]/g,'')))){input.setCustomValidity('Please enter a valid '+(input.type==='tel'?'10-digit US phone number':'value')+'.');input.reportValidity();return}
 }
 const email=e.target.elements.email;
 if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value)){email.setCustomValidity('Please enter a valid email address.');email.reportValidity();return}
 review(e.target)}
});
document.addEventListener('keydown',e=>{
 if(modal.open)return;
 if(e.key==='Escape'){
  const toggle=$('[data-dropdown][aria-expanded="true"]');
  if(toggle){dropdown();toggle.focus()}
 }
 if($('.hero')&&scrollY<innerHeight*.6&&!e.target.closest('input,select,textarea')){
  if(e.key==='ArrowRight')showSlide(index+1);
  if(e.key==='ArrowLeft')showSlide(index-1);
 }
});
let swipe;
document.addEventListener('touchstart',e=>{swipe=e.target.closest('.hero')&&!e.target.closest('a,button')?e.touches[0]:null},{passive:true});
document.addEventListener('touchend',e=>{
 if(!swipe||!$('.hero'))return;
 const t=e.changedTouches[0],dx=t.clientX-swipe.clientX,dy=t.clientY-swipe.clientY;
 if(Math.abs(dx)>55&&Math.abs(dx)>Math.abs(dy)*1.6)showSlide(index+(dx<0?1:-1));
 swipe=null;
},{passive:true});

for(const g of all('.group')){
 g.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'){clearTimeout(navTimer);navTimer=setTimeout(()=>dropdown($('button',g).dataset.dropdown),170)}});
 g.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse'){clearTimeout(navTimer);navTimer=setTimeout(()=>dropdown(),200)}});
 g.addEventListener('focusout',e=>{if(!g.contains(e.relatedTarget))dropdown()});
}
// Keep fragment links from the previous services and products pages useful.
function legacyLink(){
 const anchor=location.hash.slice(1);
 const oldServices={'soil-diagnostics':'soil','yard-to-table':'gardens','indoor-farming':'indoor','best-suited-variety-selection':'varieties','consultation':'consultation','lawn-care':'lawn','lawn-yard-care':'lawn'};
 const route=document.body.dataset.route;
 if(route==='services'&&Object.hasOwn(oldServices,anchor))location.replace(hrefFor('services/'+oldServices[anchor]));
 if(route==='products'){
  if(products.some(([id])=>id===anchor))location.replace(hrefFor('products/'+anchor));
  if(InfiniteAgPlantCatalog.categories.some(c=>c.slug===anchor))location.replace(routes.shop+'?category='+anchor);
 }
}
legacyLink();
window.addEventListener('hashchange',legacyLink);
// Re-read saved quantities after browser Back restores a cached document.
window.addEventListener('pageshow',e=>{
 if(!e.persisted)return;
 try{
  const current=JSON.parse(localStorage.getItem(InfiniteAgShopConfig.cartStorageKey)||'[]');
  if(JSON.stringify(current)!==JSON.stringify(cartStore.getItems()))location.reload();
 }catch{}
});

let scrollFrame=false;
window.addEventListener('scroll',()=>{if(scrollFrame)return;scrollFrame=true;requestAnimationFrame(()=>{scrollFrame=false;scrollUpdate()})},{passive:true});
startPage();
}

function finder(idx=-1,goal){
 const space=spaces[idx];
 if(!space){
  showDialog(`<div class="picker">${stamp('Service finder · 1 / 2')}<h2 id="dialog-title">Where are you <i>growing?</i></h2><div class="options">${spaces.map(([title,pic],i)=>`<button data-place="${i}">${photo(pic,'',true)}<span>${title}${icon('diagonal',17)}</span></button>`).join('')}</div></div>`,'finder');
 }else if(!goal){
  showDialog(`<div class="picker">${stamp('Service finder · 2 / 2')}<h2 id="dialog-title">What’s your <i>goal?</i></h2><div class="places">${space[2].map(([text,id])=>`<button data-place="${idx}" data-goal="${id}">${text} ${icon('arrow')}</button>`).join('')}</div><button class="link" data-do="finder">${icon('back',17)} Change space</button></div>`,'finder')
 }else{
  const s=byId(goal),question=space[2].find(([,k])=>k===goal)[0];
  showDialog(`<div class="modal-pic">${photo(s.image,'',true)}</div><div class="lens-copy">${stamp('Suggested service')}<h2 id="dialog-title">${s.name}</h2><p>${s.lead}</p><p class="muted">${space[0]} · ${question}</p><div class="rec">${btn('services/'+s.id,'View service')}${link('contact/'+s.id,'Ask about a visit')}</div><button class="return" data-do="finder">Start over</button></div>`,'work finder-result')
 }
}
