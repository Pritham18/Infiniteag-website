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
const cover=(pic,name,headline,lead='',action='')=>`<section class="cover">${photo(pic,'bg',true)}<div class="wrap">${pageTrail()}${stamp(name)}<h1>${headline}</h1><p>${lead}</p>${action}</div></section>`;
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
 const groups=[['services','Services',services.map(s=>[s.id,s.name,s.image])],['products','Products',products.map(([k,n,,pic])=>[k,k==='software'?'Soil & crop dashboard':n,pic])]];
 return `<div class="navwrap wrap">${logo}<nav aria-label="Main navigation">
 ${groups.map(([id,name,group])=>`<div class="group"><a class="navitem" href="${hrefFor(id)}">${name}</a><button data-dropdown="${id}" aria-controls="drop-${id}" aria-label="Show ${name.toLowerCase()} menu" aria-expanded="false">${icon('drop',15)}</button>
 <div class="drop" id="drop-${id}" hidden>${group.map(([k,n,pic])=>a(id+'/'+k,photo(pic)+menuLabel(k,n)+icon('diagonal',15))).join('')}${quickLinks(id)}${link(id,'All '+name.toLowerCase())}</div></div>`).join('')}
 ${a('work','Our work','navitem')}${a('about','About','navitem')}${a('shop','Plant shop','navitem')}${a('contact','Contact','navitem nav-contact')}</nav>
 <div class="right"><a class="navtel" aria-label="Call InfiniteAg at (803) 903-7059" href="tel:+18039037059">${icon('phone',19)}<span>(803) 903-7059</span></a><button data-do="bag" class="bag" aria-label="Open plant bag">${icon('bag',23)}<span class="count" hidden></span></button>
 ${btn('contact','Book a consultation','navbook')}<button data-do="menu" class="burger" aria-label="Open menu">${icon('menu',26)}</button></div></div>`;
}
function quickLinks(id){
 if(id==='services')return `<div class="shortcuts">${a('services#packages','Care packages')}${a('services#problems','Common problems')}</div>`;
 return `<div class="shortcuts">${InfiniteAgPlantCatalog.categories.map(c=>a('shop?category='+c.slug,c.label)).join('')}</div>`;
}
function crumbs(items){
 return `<div class="bread" aria-label="Breadcrumb">${a('','Home')}${items.map(([k,t],i)=>`<span aria-hidden="true">/</span>${i===items.length-1?`<span aria-current="page">${esc(t)}</span>`:a(k,esc(t))}`).join('')}</div>`
}
function footerArea(){
 return `<div class="wrap"><div class="footgrid"><div>${logo}<p>Smart Growing Solutions for Homes, Businesses &amp; Communities<br><br>Serving Charleston, Mount Pleasant, Summerville &amp; the SC Lowcountry</p>${call}</div>
 <div><h3>Explore</h3>${a('services','Services')}${a('products','Products')}${a('shop','Plant shop')}${a('work','Our work')}${a('#how-it-works','How it works')}</div>
 <div><h3>InfiniteAg</h3>${a('about#plant-scientist','About Dr. Zia')}${a('areas','Service areas')}${a('faq','Common questions')}${a('contact','Contact us')}${a('cart','Your cart')}</div>
 <div class="foot-cta">${a('contact','Book a<br><i>consultation.</i> '+icon('diagonal',32))}</div></div>
 <div class="foot-rows">
 <div>${a('services','Services') }${services.map(s=>a('services/'+s.id,s.name)).join('')}${a('services#packages','Packages')}</div>
 <div>${a('products','Products')}${a('products/software','Soil & crop dashboard')}${a('products/apps','Apps & sensors')}${a('products/plants','Seasonal & year-round plants')}${a('products/biological-controls','Biological controls')}</div>
 <div>${a('areas','Service areas')}${areas.map(([id,name])=>a('areas/'+id,name)).join('')}</div>
 <div class="legal-note"><button data-notice="privacy">Privacy Policy</button><button data-notice="terms">Terms of Service</button></div></div>
 <div class="baseline"><span>© 2026 InfiniteAg. All rights reserved.</span>${a('credits','Image credits')}<button data-do="up">Back to top ${icon('down',16)}</button></div></div>`;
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
 ${homeIntro()}<section id="services-preview" class="wrap home-services pad">
  <div class="section-line reveal"><div>${stamp(original.home[3].title)}<h2>What does your<br>space <i>need?</i></h2></div>
  <div><p>Tell us where you grow and what you’re trying to do. Two questions will point you to a service.</p><button class="link" data-do="finder">Help me choose ${icon('arrow',18)}</button></div></div>
  <div class="chooser reveal">
   <div class="chooser-photo">${photo(s.image,'bg')}<div class="plate">Fig. ${num(chapter+1)} &nbsp; / &nbsp; ${s.name}</div></div>
   <div class="serv-list">${services.map((d,i)=>`<article class="service ${i===chapter?'selected':''}"><button data-topic="${i}" aria-expanded="${i===chapter}" aria-controls="desc-${i}"><small>${num(i+1)}</small>${d.name}${icon('plus')}</button><div id="desc-${i}" class="serv-copy" ${i===chapter?'':'inert'}><div><p>${homeLead(d)}</p>${link('services/'+d.id,'View service')}</div></div></article>`).join('')}</div>
  </div>
 </section>
 ${founderSection()}${productShelf()}${whySection()}${processSection()}
 <section class="wrap pad shelf"><div class="row-head reveal"><div>${stamp('Plant shop')}<h2>From our <i>collection.</i></h2></div>${btn('shop','Shop all '+plants.length+' plants','outline')}</div>
 <div class="plantgrid reveal">${['rosemary','camellias','tomatoes','blueberries'].map(k=>plantCard(item(k))).join('')}</div></section>
 ${oldClose(original.home[6])}`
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

function words(t){return esc(t).replace(/ (?=[.,!?])/g,'').replaceAll('(803) 903-7059',call)}
function copy(ps){return ps.map(p=>`<p>${words(p)}</p>`).join('')}
function listOf(ls){return ls?.length?`<ul class="ticks">${ls.map(x=>`<li>${icon('check',16)} <span>${words(x)}</span></li>`).join('')}</ul>`:''}
function accent(t,last=2){
 const parts=t.split(' '),n=parts.length===1?0:Math.max(1,parts.length-last);
 return (n?esc(parts.slice(0,n).join(' '))+' ':'')+'<i>'+esc(parts.slice(n).join(' '))+'</i>';
}
function heading(s,level=2,cl=''){
 return `${s.tag?stamp(esc(s.tag)):''}<h${level} class="story-title ${cl}">${accent(s.title)}</h${level}>`
}
function folds(items,opt={}){
 return `<div class="questions ${opt.cl||''}">${items.map((s,i)=>`<details ${opt.name?'name="'+opt.name+'"':''} ${opt.open===i?'open':''}><summary>${opt.num?`<small>${num(i+1)}</small>`:''}<span>${s.tag?`<small>${esc(s.tag)} </small>`:''}${esc(s.title)}</span>${icon('plus',21)}</summary><div class="fold-copy">${copy(s.ps)}${listOf(s.ls)}${opt.after?opt.after(i,s):''}</div></details>`).join('')}</div>`;
}
function homeIntro(){
 const s=original.home[0];
 return `<section id="start" class="wrap pad manifesto reveal"><div>${heading(s)}</div><div>${copy(s.ps)}<div class="actions">${link('#how-it-works','How it works','down')}${link('products','Explore products')}</div></div><div class="scope">${s.strips[1]}</div></section>`;
}
function serviceOriginal(d,group=original.home[3]){return group.items[{soil:2,gardens:1,indoor:0,varieties:3,consultation:4}[d.id]]}
function homeLead(d){
 const s=serviceOriginal(d);
 return s?(s.title.toLowerCase()===d.name.toLowerCase()?'':'<strong>'+esc(s.title)+'</strong> · ')+words(s.ps[0]):d.lead
}
function founderSection(){
 const s=original.home[1];
 return `<section class="founder"><div class="wrap two pad"><div class="reveal">${heading(s)}${copy(s.ps)}${btn('about#plant-scientist','Meet Dr. Zia','outline')}</div>
 <figure class="portrait reveal">${photo('zia')}<figcaption>Dr. Bazgha Zia<span>Plant scientist, InfiniteAg</span></figcaption></figure></div></section>`;
}
function productShelf(){
 const s=original.home[2],dest=['software','apps','plants','biological-controls'];
 return `<section class="wrap pad home-tools"><div class="row-head reveal"><div>${heading(s)}</div>${link('products','All products')}</div>
 <div class="toolset reveal">${s.items.map((item,i)=>a('products/'+dest[i],`<div><span class="folio">${num(i+1)}</span><div><h3>${words(item.title)}</h3>${copy(item.ps)}</div><span class="round">${icon('diagonal',19)}</span></div>`)).join('')}</div>
 <div class="peek reveal">${photo('water','bg')}<div>${stamp('Interactive preview')}<h2>Inside the <i>garden.</i></h2><div class="actions">${btn('products/apps','Apps & sensors','lime')}${a('products/software','Soil & crop dashboard '+icon('diagonal',17),'secondary')}</div></div><div class="peeknum"><span>Soil temperature</span><strong>74<i>°F</i></strong><small>Sample reading · Raised bed</small></div></div></section>`
}
function whySection(){
 const s=original.home[4];
 return `<div class="ink"><section class="wrap pad pair"><div class="still reveal">${heading(s)}${link('about','About InfiniteAg')}</div>${folds(s.items,{num:true,open:0,name:'why'})}</section></div>`
}
const processPhotos=['garden','soil','pots','beds','harvest'];
function processSection(){
 const s=original.home[5];
 return `<section id="how-it-works" class="wrap pad field-guide"><div class="section-line reveal"><div>${heading(s)}</div>${copy(s.ps)}</div>
 <div class="two"><figure class="guide-photo">${photo(processPhotos[0],'bg')}<figcaption class="plate">Step 01 &nbsp; / &nbsp; 05</figcaption></figure><div>${folds(s.items,{num:true,name:'process',cl:'process',open:0})}${link('contact','Book a consultation')}</div></div></section>`
}
function oldClose(s,route='contact',label='Book a consultation'){
 return `<section class="closing restore-close">${photo('house','bg')}<div class="wrap reveal">${heading(s)}${copy(s.ps)}${btn(route,label,'lime')}</div></section>`
}
function servicesPage(){
 const [h,group,problems,tiers]=original.services;
 const symptoms=['lawn','lawn','soil','gardens','varieties','gardens'];
 return cover('garden',h.tag,accent(h.title),words(h.ps[0]),`<div class="actions"><button class="btn lime" data-do="finder">Help me choose ${icon('arrow',18)}</button>${a('services#packages','Service packages '+icon('down',17),'secondary')}</div>`)+
 `<section class="wrap pad"><div class="section-line reveal"><div>${heading(group)}</div><div>${link('services#problems','Find a problem','down')}</div></div>
 <div class="directory">${services.map((s,i)=>{const src=serviceOriginal(s,group);return a('services/'+s.id,`<div class="crop">${photo(s.image)}<span class="round">${icon('diagonal')}</span></div><h3>${src?.title||s.name}</h3>${i===5?"<span class='also'>Additional service</span>":""}<p>${words(src?.ps[0]||s.lead)}</p>`,'entry reveal')}).join('')}</div></section>
 <div class="ink"><section id="problems" class="wrap pad pair"><div class="still">${heading(problems)}${copy(problems.ps)}</div>${folds(problems.items,{num:true,open:0,name:'symptoms',after:i=>link('services/'+symptoms[i],byId(symptoms[i]).name)})}</section></div>
 <section id="packages" class="wrap pad pair"><div class="still">${heading(tiers)}${copy(tiers.ps)}<div class="window">${photo('lawn')}</div></div>${folds(tiers.items,{open:0,cl:'packages',after:(i,s)=>btn('contact/package-'+(i+1),s.action,'outline')})}</section>
 <div class="ink">${faqBlock(questions.slice(0,3))}</div>${cta()}`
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
const productIndex={software:1,apps:2,plants:3,'biological-controls':4};
function productsPage(sel){
 const active=products.find(([k])=>k===sel);
 if(active)return productDetail(active);
 const [h]=original.products;
 return cover('pots',esc(h.tag),accent(h.title),words(h.ps[0]),`<div class="actions">${btn('products/apps','Try the sensor preview','lime') }${a('products/software','Soil & crop dashboard '+icon('diagonal',18),'secondary')}</div>`)+
 `<section class="wrap pad products">${products.map(([key,title,desc,pic],i)=>{const s=original.products[productIndex[key]];return a('products/'+key,`<div class="product-photo">${photo(pic)}</div><div><span class="number">/ ${num(i+1)} &nbsp; ${esc(s.tag)}</span><h2>${accent(s.title)}</h2>${copy(s.ps)}<span class="product-more">${['Explore the dashboard','See all six app features','Explore biological controls','Browse the plant catalog'][i]} ${icon('arrow',17)}</span></div><span class="round">${icon('diagonal')}</span>`,'product-jump reveal')}).join('')}</section>${oldClose(original.products[5])}`
}
function productDetail([id,name,desc,pic,uses]){
 const s=original.products[productIndex[id]],isPlants=id==='plants';
 const next=products[(products.findIndex(p=>p[0]===id)+1)%products.length];
 const more=`<div class="wrap next-up">${a('products/'+next[0],`<span class="number">Next product</span><h2>${next[1]}</h2><span class="round">${icon()}</span>`)}</div>`;
 if(id==='apps'||id==='software')return techPage(id,s,desc)+more;
 return `<div class="fluid"><section class="wrap split overline product-story"><div>${link('products','All products','back')}${heading(s,1)}<p class="lead">${words(s.ps[0])}</p>
 <ul class="tags">${uses.map(t=>`<li>${t}</li>`).join('')}</ul>${btn(isPlants?'shop':'contact/'+id,isPlants?'Shop plants':'Ask about controls')}</div><div class="photo-box">${photo(pic,'',true)}</div></section></div>
 ${isPlants?categoryShelf():`<section class="wrap pad pair"><div>${stamp('Plant health')}<h2>What’s affecting <i>your plants?</i></h2><p class="below">${desc}</p></div>${features(s.items.map(v=>[esc(v.title),words(v.ps[0])]))}</section>`}${more}`;
}
function categoryShelf(){
 return `<section class="wrap pad growers"><div class="row-head"><h2>Plant <i>catalog.</i></h2>${link('shop','Shop all 33 plants')}</div>
 <div class="filters" aria-label="Plant categories">${InfiniteAgPlantCatalog.categories.map((c,i)=>`<button data-group="${c.slug}" aria-pressed="${i===0}">${c.label}</button>`).join('')}</div>
 ${InfiniteAgPlantCatalog.categories.map((c,i)=>`<div data-set="${c.slug}" ${i?'hidden':''}><div class="plantgrid">${plants.filter(p=>p.cat===c.slug).map(plantCard).join('')}</div>${link('shop?category='+c.slug,'Shop '+c.label.toLowerCase())}</div>`).join('')}</section>`
}
function techPage(id,s,desc){
 const apps=id==='apps', other=apps?'software':'apps';
 const head=`<div class="fluid"><section class="wrap split overline instrument"><div>${link('products','All products','back')}${stamp(apps?'Apps & sensors':'Growing software')}<h1>${apps?'Apps That Keep Your Growing Plan <i>on Track</i>':'Growing Management <i>Software</i>'}</h1><p class="lead">${words(s.ps[0])}</p><div class="actions">${btn('products/'+id+'#features',apps?'Explore six features':'Explore the dashboard','','down')}${link('contact/'+id,'Ask Dr. Zia')}</div></div>
 <div class="instrument-scene" id="demo">${photo(apps?'water':'rows','bg',true)}<div class="scene-tag">${icon('plant',18)}<span>${apps?'In-ground sensor':'Field record'} &nbsp; / &nbsp; Sample data</span></div><div id="instrument-body">${apps?meter():recordCard()}</div></div></section></div>`;
 const body=apps?appFeatures(s):records(s);
 return head+body+`<section class="wrap pair pad tech-foot"><div>${stamp('Selection & setup')}<h2>For <i>your space.</i></h2></div><div>${copy(apps?[s.items.at(-1).ps[1]]:[desc])}<div class="actions">${btn('contact/'+id,'Ask about setup')}${link('products/'+other,apps?'Soil & crop dashboard':'Apps & sensors')}</div></div></section>`;
}
function appFeatures(s){
 const rows=s.items.map(x=>({...x,ps:x.ps.slice(0,1)}));
 return `<div id="features" class="ink"><section class="wrap pad"><div class="section-line"><div>${stamp('Apps')}<h2>Between <i>visits.</i></h2></div><p>Choose a feature to see how it could work in a garden. These examples use sample data.</p></div>
 <div class="two app-feat"><div class="idea" aria-live="polite">${appIdea(0)}</div>${folds(rows,{open:0,name:'use-case',num:true,cl:'app-list'})}</div></section></div>`;
}
function records(s){
 return `<div class="ink" id="features"><section class="wrap pad"><div class="section-line"><div>${stamp('Software')}<h2 class="story-title">${accent(s.items[0].title,1)}</h2></div>${copy(s.items[0].ps)}</div><div class="record-area">${recordTable()}</div>
 <div class="section-line season"><div>${stamp('Growing calendar')}<h2 class="story-title">${accent(s.items[1].title,1)}</h2></div>${copy(s.items[1].ps)}</div><div id="crop-track">${seasonTrack()}</div></section></div>`
}

function example(i){return original['our-work'][1].items[[4,1,3,2,0,5][i]]}
function workPage(){
 const [h,project,reviews]=original['our-work'],invite=reviews.items[0];
 return cover('beds',h.tag,accent(h.title),words(h.ps[0]),'<div class="work-label">Illustrative examples · Client photos coming soon</div>')+
 `<section class="wrap pad"><div class="row-head">${headingInBox(project)}<p class="caption">These six examples use illustrative photographs. Select an example to see what we look for on site.</p></div>
 <div class="gallery">${work.map(([title,pic,,ask],i)=>`<button data-work="${i}" class="shot reveal">${photo(pic)}<span class="round">${icon('plus')}</span><span class="shot-name"><small>${esc(example(i).title)}</small><strong>${ask}</strong></span></button>`).join('')}</div>
 <div class="after-work">${copy([example(5).ps[1]])}${link('contact?service=project','Share a project')}</div></section>
 <div class="ink"><section class="wrap pad pair"><div>${heading(reviews)}${copy(reviews.ps)}</div><div><h3>${esc(invite.title)}</h3>${copy(invite.ps)}${btn('contact?service=project','Contact InfiniteAg')}</div></section></div>`
}
function headingInBox(s){return '<div>'+heading(s)+'</div>'}
function showWork(which){
 const [title,pic,service,ask,desc]=work[which],s=example(which);
 showDialog(`<div class="modal-pic">${photo(pic,'',true)}</div><div class="lens-copy">${stamp(esc(s.title)+' · Example')}<h2 id="dialog-title">${ask}</h2>${copy([s.ps[0],desc])}${link('services/'+service,'Explore '+byId(service).name.toLowerCase())}<div class="switcher"><button data-work="${(which+5)%6}" class="round" aria-label="Previous example">${icon('back',18)}</button>${num(which+1)} / 06<button class="round" aria-label="Next example" data-work="${(which+1)%6}">${icon('arrow',18)}</button></div></div>`,'work')
}
function aboutPage(){
 const [mission,s,close]=original.about;
 return `<div class="fluid"><section class="wrap split overline about"><div>${pageTrail()}${heading(mission,1)}<p class="lead">${words(mission.ps[0])}</p>${btn('about#plant-scientist','Meet Dr. Zia','','down')}</div><div class="photo-box personal">${photo('zia','',true)}</div></section></div>
 <section id="plant-scientist" class="wrap pad pair"><div class="still">${heading(s)}<p>Plant Scientist</p>${listOf(s.ls)}</div><div class="profile">${copy(s.ps)}${link('services','Explore our services')}</div></section>
 <div class="ink"><section class="wrap pad two"><div class="photo-box landscape reveal">${photo('planting')}</div><div class="reveal">${stamp('Our approach')}<h2>On <i>your site.</i></h2><p class="below">On a first visit we look for clues together. Show us the spot that dries first, the bed that never quite takes off or the space you want to put to use.</p>${btn('work','Explore our work','outline')}</div></section></div>${oldClose(close)}`
}
function topicLinks(){
 return `<div class="places">${local.map(([key,t])=>a('areas/bluffton/'+key,t+icon('diagonal',18))).join('')}</div>`
}
function localChapter(s,i,pic,dest,action){
 if(!s.items.length)return `<div class="midband"><section class="wrap"><div>${heading(s)}${copy(s.ps)}</div>${btn(dest,action,'lime')}</section></div>`;
 const left=`<div class="still">${heading(s)}${i===0?`<div class="window">${photo(pic)}</div>`:copy(s.ps)}${listOf(s.ls)}</div>`;
 const right=`<div>${i===0?copy(s.ps):''}${folds(s.items,{open:i===0?undefined:0,num:true,name:'location-'+i})}</div>`;
 return `<div class="local-block ${i===1?'ink':''}"><section class="wrap pair pad">${left}${right}</section></div>`
}
function areasPage(id,topic){
 const found=place(id),sub=found?.[0]==='bluffton'?local.find(t=>t[0]===topic):null;
 if(!found)return `${cover('glass','Service areas','Across the <i>Lowcountry.</i>','Find your community to explore lawn care, soil assessment and garden planning near you.')}<section class="wrap pad pair"><div><h2>Where we <i>visit.</i></h2><p class="below">For other locations, call ${call} to check availability.</p></div>${areaLinks()}</section><div class="ink"><section class="wrap pad pair"><div>${stamp('Bluffton')}<h2>In your <i>garden.</i></h2></div>${topicLinks()}</section></div>${cta()}`;
 const [city,name,desc]=found,route=path.join('/'),slug=routes[route].split('/')[1],sections=original[slug];
 const h=sections[0],faq=sections.at(-3),quote=sections.at(-2),related=sections.at(-1),dest=route+'#quote-form';
 const pic={'yard-diagnosis':'weeds','edible-landscape-design':'harvest','raised-garden-beds':'beds','soil-health-assessment':'soil'}[topic]||'lawn';
 const label={'yard-diagnosis':'Request a Diagnosis','edible-landscape-design':'Request a Garden Design Consultation','raised-garden-beds':'Request a Raised Bed Consultation','soil-health-assessment':'Request a Soil Assessment'}[topic]||h.action;
 let j=0;
 return `${cover(pic,esc(h.tag),accent(h.title,name.split(' ').length+1),words(h.ps[0]),`<div class="actions local-actions">${btn(dest,esc(h.action),'lime')}<a href="tel:+18039037059" class="secondary">Call or Text (803) 903-7059 ${icon('phone',16)}</a></div>`)}
 <div class="wrap local-top">${crumbs([['areas','Service areas'],...(sub?[['areas/bluffton','Bluffton']]:[]),[route,sub?sub[1]:name]])}${link(route+'#faq','Local questions','down')}</div>
 ${sections.slice(1,-3).map(s=>localChapter(s,s.items.length?j++:0,sub?byId(sub[2]).other:'soil',dest,label)).join('')}
 <div class="local-questions"><section class="wrap pad pair" id="faq"><div>${heading(faq)}${link(dest,h.action,'down')}</div>${folds(faq.items,{open:0,cl:'local-faq'})}</section></div>
 <div class="ink"><section id="quote-form" class="wrap pad contact-top"><div>${heading(quote)}${copy(quote.ps.slice(0,-2))}<div class="contact-us">${copy([quote.ps.at(-2)])}<a href="sms:+18039037059" class="link">Text us ${icon('diagonal',16)}</a></div></div><div class="panel">${requestForm(false,quote,city,topic||'lawn')}</div></section></div>
 <section class="wrap pad nearby"><div class="section-line">${headingInBox(related)}<p>${sub?sub[3]:desc}</p></div><div class="related">${related.targets.map(([dest,t,desc])=>`<a href="${esc(dest)}"><h3>${esc(t.replace(' →',''))} ${icon('diagonal',19)}</h3><p>${words(desc)}</p></a>`).join('')}</div>
 ${city==='bluffton'?`<div class="extra-links">${local.map(([k,t])=>k!==topic?link('areas/bluffton/'+k,t):'').join('')}</div>`:''}
 <div class="extra-links">${city==='charleston'?link('areas/mount-pleasant','Mount Pleasant, SC')+link('areas/summerville','Summerville, SC'):''}${link('areas','All service areas')}${link('services','All services')}${link(dest,h.action,'arrow')}</div></section>`;
}

const category=s=>s.charAt(0).toUpperCase()+s.slice(1);
const highlights=['tomatoes','rosemary','camellias','blueberries','mint','gardenias','strawberries','okra','chives','hot-peppers','hydrangeas','figs'];
const ordered=[...highlights.map(item).filter(Boolean),...plants.filter(p=>!highlights.includes(p.id))];
function plantCard(p){
 const n=state.cart[p.id]||0;
 return `<div class="plant" data-sku="${p.id}"><button class="plant-img" data-view="${p.id}" aria-label="View ${p.name}">${photo('shop-'+p.id)}</button>
 <div class="info"><div><small>${category(p.cat)}</small><h3><button data-view="${p.id}">${p.name}</button></h3></div><span>${price}</span></div>
 <button class="quick round" data-add="${p.id}" ${p.availability?"":"disabled"} aria-label="Add ${p.name} to bag">${n?String(n):icon('plus',20)}</button>${path[0]==='shop'?quickAmount(p):''}</div>`
}
function shopPage(){
 return `<div class="fluid"><section class="wrap shop overline">${pageTrail()}
 <div class="shophead"><div>${stamp('Local delivery · South Carolina')}<h1>Plant <i>shop.</i></h1></div><div class="shop-original">${stamp('Order Plants')}${copy(original['plant-shop'][0].ps)}<p class="fine">Local delivery only. ${original['plant-shop'][1].ps.at(-1)}</p></div></div>
 <div class="tools"><div class="filters">${['All','Herbs','Shrubs','Vegetables','Fruits'].map(k=>`<button data-filter="${k}" aria-pressed="${state.filter===k}">${k==='All'?'All':k}</button>`).join('')}</div>
 <label class="find">${icon('search',19)}<input placeholder="Search plants" aria-label="Search plants" type="search" value="${esc(state.search)}"></label></div>
 <div class="shop-meta"><div><span id="matches" role="status">${ordered.length} plants</span></div><button data-bulk aria-pressed="${!!state.bulk}">${state.bulk?"Hide quantities":"Choose quantities"}</button><button data-do="bag">View bag (<span class="bagnum">${count()}</span>) ${icon('arrow',17)}</button></div>
 <h2 class="read-only">Plant Catalog</h2><div id="results" class="plantgrid ${state.bulk?'bulk':''}">${ordered.map(plantCard).join("")}</div></section></div>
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
 return `<div class="stepper"><button data-id="${id}" data-change="-1" aria-label="Decrease ${name} quantity" ${n<=1?'disabled':''}>${icon('minus',16)}</button><input aria-label="${esc(name)} quantity" data-count="${id}" inputmode="numeric" type="number" min="1" max="${max}" value="${n}"><button data-id="${id}" data-change="1" aria-label="Increase ${name} quantity" ${n>=max?'disabled':''}>${icon('plus',16)}</button></div>`;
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
 syncAmounts();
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
 return cartItems().map(p=>`<div class="item-row" data-line="${p.id}">${photo('shop-'+p.id)}
 <div><h3>${p.name}</h3>${edit?stepper(p.id,state.cart[p.id]):`<span>${state.cart[p.id]} × ${price}</span>`}</div>
 <div><b>${dollars(state.cart[p.id])}</b>${edit?`<button class="remove" data-remove="${p.id}" aria-label="Remove ${p.name}">Remove</button>`:''}</div></div>`).join('');
}
function summary(){
 return `<div class="subtotal"><span>Plant subtotal</span><span>${dollars(count())}</span></div><p class="fine">Delivery, tax and availability are confirmed separately.</p>`
}
function bagContent(){
 return `<h2 id="dialog-title">Plant <i>bag.</i> <sup>${count()}</sup></h2>${count()?`<div class="items">${itemsHTML()}</div><div class="draw-foot">${summary()}${btn('checkout','Review request','wide','arrow')}${a('shop','Continue shopping','return')}</div>`:`<div class="empty">${icon('bag',54)}<p>Your cart is empty.</p><p>${original.cart[1].ps[0]}</p>${btn('shop','Explore plants')}</div>`}`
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

const optionList=[
 ...original.contact[1].options.map((title,i)=>[['','lawn','soil','yard-diagnosis','edible-landscape-design','raised-garden-beds','indoor','assessment','custom'][i],title]),
 ['gardens','Yard to Table'],['varieties','Best-Suited Variety Selection'],['consultation','Consultation'],
 ...products.slice(0,3).map(([k,t])=>[k,t]),['plants','Plant delivery'],
 ...original.services[3].items.map((s,i)=>['package-'+(i+1),s.title]),['project','Share a completed project']
];
function optionsFor(q){
 const options=new Map(optionList);
 for(const t of q.options){
  let key=optionList.find(([,s])=>s===t)?.[0];
  if(key==null)key=t.startsWith('Lawn Care')?'lawn':t.startsWith('Raised Garden')?'raised-garden-beds':t.startsWith('Soil Health')?'soil':t;
  options.set(key,t)
 }
 return [...options];
}
function fieldbox(k,label,opts={}){
 const val=(opts.delivery?state.delivery:state.inquiry)[k]??opts.initial??'';
 return `<label class="form-field ${opts.full?'span':''}"><span>${label} ${opts.optional?'<small>(optional)</small>':''}</span><input name="${k}" autocomplete="${opts.complete||k}" type="${opts.type||'text'}" value="${esc(val)}" maxlength="${opts.limit||120}" ${opts.optional?'':'required'} ${opts.type==='tel'?'inputmode="tel" title="Enter a phone number"':''} ${opts.zip?'inputmode="numeric" pattern="[0-9]{5}" title="Enter a five-digit ZIP code"':''}></label>`
}
function messageBox(k,label,hint,s){
 return `<label class="form-field span"><span>${label} <small>(optional)</small></span><textarea name="${k}" rows="3" maxlength="1000" placeholder="${esc(hint)}">${esc(s[k])}</textarea></label>`
}
function requestForm(order,q=original.contact[1],city='',topic=''){
 const o={delivery:order},s=order?state.delivery:state.inquiry;
 const service=topic==='soil-health-assessment'?'soil':topic||s.topic||'';
 const list=optionsFor(q);
 return `<form class="formgrid" id="request" method="post" action="/api/send-lead" data-mode="${order?'delivery':'inquiry'}">
 ${order?`<h3 class="span capform">Contact Information</h3>${fieldbox('firstName','First Name',{...o,complete:'given-name'})}${fieldbox('lastName','Last Name',{...o,complete:'family-name'})}`:`<label class="form-field span"><span>What can we help with?</span><select name="topic">${list.map(([value,name])=>`<option value="${esc(value)}" ${value===service?'selected':''}>${esc(name)}</option>`).join('')}</select></label>${fieldbox('name','Full name',{full:true})}`}
 ${fieldbox('tel','Phone Number',{...o,type:'tel'})}${fieldbox('email','Email Address',{...o,type:'email'})}
 ${order?`<h3 class="span capform">Delivery Address</h3>${fieldbox('street','Street Address',{...o,full:true,complete:'address-line1'})}${fieldbox('unit','Apartment, Suite, or Unit',{...o,full:true,optional:true,complete:'address-line2'})}`:''}
 ${fieldbox('city','City',{...o,full:true,complete:'address-level2',optional:!order&&!city,initial:city?place(city)[1]+', SC':''})}
 ${order?fieldbox('state','State',{...o,complete:'address-level1',initial:'SC',limit:2})+fieldbox('zip','ZIP Code',{...o,complete:'postal-code',zip:true,limit:5})+messageBox('deliveryInstructions','Delivery Instructions','Gate, access or timing details',s)+messageBox('orderNotes','Order Notes','Anything else about your plants?',s):messageBox('message','Tell us about your space',q.message,s)}
 ${!order?`<p class="fine span">${words(q.ps.at(-1))}</p>`:''}
 <button type="submit" class="btn span">${order?'Review plant request':esc(q.submit)} ${icon('arrow',18)}</button>
 <p class="fine span request-note">${order?'Review your request before sending. We’ll confirm delivery and pricing. No payment is taken.':'You can review and edit your details before sending.'}</p></form>`
}
function askBlock(level=2){
 const s=original.contact[3];
 return `<section class="wrap pair pad" id="faq"><div class="still">${heading(s,level)}${copy(s.ps)}${link('contact#quote-form','Request a property scan')}</div>${folds(s.items,{cl:'general-faq',open:0})}</section>
 <div class="ink"><section class="wrap pair pad"><div>${stamp('Visiting & ordering')}<h2 class="story-title">More <i>questions.</i></h2></div>${qList()}</section></div>`
}
function allQuestions(){return `<div class="fluid">${askBlock(1)}</div>${cta()}`}
function contactPage(){
 const [h,q,s]=original.contact;
 return `<div class="fluid"><section id="quote-form" class="wrap contact-top pad"><div>${pageTrail()}${heading(h,1)}${copy(h.ps)}
 <div class="byline">${photo('zia','',true)}<div>Dr. Bazgha Zia<small>Plant scientist</small></div></div>
 <div class="intro-scan">${heading(q)}${copy(q.ps.slice(0,2))}</div>
 <div class="contact-us">${copy([q.ps[2]])}<a href="sms:+18039037059" class="link">Text us ${icon('diagonal',17)}</a></div></div>
 <div class="panel">${requestForm(false)}</div></section></div>
 <div class="ink"><section id="service-areas" class="wrap pair pad"><div>${heading(s)}${copy(s.ps.slice(0,1))}${link('areas','Service area directory')}</div><div>${folds(areas.slice(0,3).map(([,name],i)=>({title:name,ps:[s.ps[i+1]]})),{open:0,after:i=>link('areas/'+areas[i][0],'Explore '+areas[i][1])})}<p class="below">${words(s.ps.at(-1))}</p><div class="extra-links">${areas.slice(3).map(([k,t])=>link('areas/'+k,t)).join('')}</div></div></section></div>
 ${askBlock()}`;
}
function checkoutPage(){
 const s=original.checkout[1];
 const trail=crumbs([['shop','Plant Shop'],['cart','Cart'],['checkout','Checkout']]);
 if(!count())return `<section class="fluid"><div class="wrap pad">${trail}<h1>Checkout</h1><div class="empty"><h2>Your cart is empty</h2><p>${s.ps[0]}</p><p>Local delivery only.</p>${btn('shop','Shop Plants')}</div></div></section>`;
 return `<div class="fluid"><div class="wrap overline checkout">${trail}<h1>Plant <i>request.</i></h1><div class="contact-top"><div><h3>Local delivery only.</h3><p class="below">Add your delivery details to request availability. The shop will need to confirm your address and availability.</p>${requestForm(true)}</div><div class="panel"><h3>Order Summary</h3>${itemsHTML(false)}${summary()}<dl class="taxes"><div><dt>Delivery fee</dt><dd>To be confirmed</dd></div><div><dt>Sales tax</dt><dd>Calculated when secure payment is added</dd></div></dl><p class="fine">${s.ps[1]}</p><button class="link" data-do="bag">Edit bag ${icon('bag',17)}</button><div class="payment"><strong>Online Payment Coming Soon</strong><p class="fine">${s.ps[2]}</p></div></div></div></div></div>`
}
function review(form){
 const key=form.dataset.mode, order=key==='delivery';
 const s=Object.fromEntries([...new FormData(form)].map(([k,v])=>[k,v.trim()]));
 state[key]=s;
 if(order&&!count()){main.innerHTML=checkoutPage();return}
 const service=order?'Plant availability and delivery':form.elements.topic.selectedOptions[0].textContent;
 const name=order?[s.firstName,s.lastName].join(' '):s.name;
 const details=order?[
  'Could you check availability for local delivery?',
  ...cartItems().map(p=>state.cart[p.id]+' × '+p.name+' · '+dollars(state.cart[p.id])),
  'Plant subtotal · '+dollars(count())+' before delivery and tax.',
  [s.street,s.unit,s.city,s.state+' '+s.zip].filter(Boolean).join(', '),
  s.deliveryInstructions&&'Delivery instructions — '+s.deliveryInstructions,
  s.orderNotes&&'Order notes — '+s.orderNotes
 ]:[s.message];
 const source='https://www.infiniteagworld.com'+routes[path.join('/')];
 const payload={
  name,phone:s.tel,email:s.email,city:s.city,service,
  message:[...details,'Page · '+source].filter(Boolean).join('\n')
 };
 const message=[service,name,s.tel,s.email,order?'':s.city,...details].filter(Boolean).join('\n');
 showDialog(`<div class="review">${stamp('InfiniteAg')}<h2 id="dialog-title">Review your <i>request.</i></h2>
  <div class="review-text">${esc(message)}</div>
  <p class="fine">${order?'InfiniteAg will confirm availability, delivery and pricing. No payment is taken.':'InfiniteAg will contact you about your request.'}</p>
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
    const before=JSON.stringify(state.cart);
    cartStore.refresh();
    if(before===JSON.stringify(quantities()))cartStore.clear();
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
 return `<section class="fluid"><div class="wrap pad credits"><h1>Image <i>credits.</i></h1><p>Photography illustrates the growing practices and plant varieties. Images are resized and encoded for the web. Each photograph keeps its original license.</p><div class="sources">${Object.entries(media).map(([key,m])=>`<div>${photo(key)}<div>${urlLink(m.link,m.alt)}<small>${esc(m.by)}</small></div><div>${m.license?urlLink(m.url,m.license):'InfiniteAg'}</div></div>`).join('')}</div><details><summary>Typefaces and licenses</summary><pre>${esc(typeof fontInfo==="undefined"?"DM Sans, Instrument Serif and Playfair Display":fontInfo)}</pre></details></div></section>`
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
 ${[['services','Services'],['products','Products'],['work','Our work'],['about','About'],['shop','Plant shop'],['areas','Service areas'],['products/apps','Apps & sensors'],['products/software','Soil & crop dashboard'],['contact','Contact']].map(([url,name])=>a(url,name+icon('diagonal',20),'menu-link')).join('')}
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
 const dock=$('.dock');
 if(dock) dock.hidden=scrollY<Math.min(innerHeight*.58,440)||!!(modal.open||document.activeElement?.closest('form'))||footer.getBoundingClientRect().top<innerHeight||($('#quote-form')?.getBoundingClientRect().top < innerHeight && $('#quote-form')?.getBoundingClientRect().bottom>0);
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
  case 'cart':body=`<div class="fluid"><div class="wrap crumbcart">${crumbs([["shop","Plant Shop"],["cart","Your Cart"]])}${stamp("Cart Contents")}<p>Local delivery only.</p></div><section id="cart" class="wrap pad">${bagContent().replace('<h2 id="dialog-title">','<h1>').replace('</h2>','</h1>')}</section></div>`;title='Plant bag';break;
  case 'checkout':body=checkoutPage();title='Plant request';break;
  case 'faq':body=allQuestions();title='Common questions';break;
  case 'credits':body=creditsPage();title='Credits';break;
  default:index=0;chapter=0;body=home();title='Plant science in the Lowcountry';
 }
 return {title,body};
}
function mobileBar(route){
 const slug=routes[route].split('/')[1], label=route?original[slug]?.at(-2)?.mobile:'Book Consultation';
 if(!label)return '';
 return `<div class="dock" role="group" aria-label="Quick contact options" hidden><a href="tel:+18039037059">${icon('phone',17)}Call Now</a>${a(route?route+'#quote-form':'contact',esc(label)+icon('diagonal',16))}</div>`;
}

function startPage(){
 const route=document.body.dataset.route;
 path=route.split('/');
 const [root]=path;
 const params=new URLSearchParams(location.search);
 if(root==='contact'){
  const service=params.get('service'), town=place(params.get('area'));
  const form=$('#request');
  if(optionList.some(([id])=>id===service)){
   const option=all('option',form).find(o=>o.value===service);
   option.defaultSelected=true;
   form.elements.topic.value=service;
  }
  if(town)form.elements.city.defaultValue=town[1]+', SC';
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

function syncBagFromStorage(){
 cartStore.refresh();
 const latest=quantities();
 if(JSON.stringify(state.cart)===JSON.stringify(latest))return;
 state.cart=latest;
 if(modal.open&&modal.classList.contains('reviewer')&&path[0]==='checkout'&&!modal.dataset.sending)closeDialog();
 if(modal.open&&modal.classList.contains('plant-view')){
  qty=Math.max(1,Math.min(qty,maxPlants-(latest[detailId]||0)));
  renderQuantity();
 }
 updateBag();
 refreshBag();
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
  if(b.href===location.href){
   e.preventDefault();
   const section=document.getElementById(b.hash.slice(1));
   if(section)section.scrollIntoView({behavior:reduced.matches?'instant':'smooth'});
   else if(path[0]!=='shop')actions.up();
  }
  return;
 }
 const d=b.dataset;
 if(d.dropdown){dropdown(b.getAttribute('aria-expanded')==='true'?null:d.dropdown);return}
 if(d.do&&Object.hasOwn(actions,d.do))actions[d.do](b);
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
// Keep a restored browser tab and other tabs in sync with the saved plant bag.
window.addEventListener('storage',event=>{
 if(!event.key||event.key===InfiniteAgShopConfig.cartStorageKey)syncBagFromStorage();
});
window.addEventListener('pageshow',event=>{if(event.persisted)syncBagFromStorage()});
let scrollFrame=false;
window.addEventListener('scroll',()=>{if(scrollFrame)return;scrollFrame=true;requestAnimationFrame(()=>{scrollFrame=false;scrollUpdate()})},{passive:true});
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
// Illustrative records only. No external sensor or client data is used.
const beds=[
 {name:'Raised bed',crop:'Tomatoes',pic:'shop-tomatoes',water:[31,30,29,28,28,29,37,44,47,48,48,47,45,44,43,42,41,40,39,38,37,37,36,36,36],temp:[70,69,68,67,67,66,67,69,72,74,76,78,79,82,84,84,82,81,79,78,77,77,76,75,74],alert:'Within the sample range',note:'Moisture rose after the morning irrigation cycle.',ph:[5.9,6.3,6.4],om:[2.1,2.6,2.9],visits:[['Uneven drainage','Compare soil in the two ends of the bed.'],['Dry edge along the path','Check the last drip emitter.'],['Moisture more even across the bed','Recheck the far edge after the next irrigation cycle.']],times:[2,3,6,8],span:['Mar 12','Jun 04 – Aug 17']},
 {name:'Herb bed',crop:'Rosemary',pic:'shop-rosemary',water:[33,33,32,32,32,31,30,29,28,26,25,24,23,22,21,21,20,19,19,18,18,17,17,16,16],temp:[69,68,67,66,64,63,64,65,67,69,72,74,77,78,80,82,82,80,78,76,74,73,72,72,71],alert:'Dry soil alert',note:'Moisture fell below the sample threshold of 20%.',ph:[6.1,6.2,6.4],om:[2.4,2.5,2.5],visits:[['Fast drainage','Record moisture at the same time each day.'],['Dry spot beside the path','Inspect the line closest to the path.'],['Moisture below the alert level','Check soil by hand and inspect the sensor position.']],times:[3,4,6,10],span:['Apr 03','Jun 10 – Oct 15']},
 {name:'Berry bed',crop:'Blueberries',pic:'shop-blueberries',water:[30,30,29,29,28,28,28,28,27,26,26,25,25,28,35,42,52,61,65,66,65,64,62,61,59],temp:[68,67,66,65,64,63,64,66,68,70,72,73,74,74,73,71,70,69,68,68,67,67,67,66,66],alert:'Wet soil alert',note:'Moisture rose above 50% after the afternoon rain.',ph:[5.3,5.1,5.0],om:[2.9,3.1,3.4],visits:[['Low spot near the fence','Map how runoff enters the bed.'],['Water collects along the edge','Inspect after the next shower.'],['High reading after rain','Check drainage before the next watering cycle.']],times:[1,2,5,7],span:['Feb 09','May 18 – Jul 10']}
];
let activeBed=0,reading='temp',showAt=24,visit=2;
const visitDates=['Feb 12','Apr 08','Jun 05'];
function bedSwitch(){
 return `<div class="bed-switch" role="group" aria-label="Select sample bed">${beds.map((b,i)=>`<button data-bed="${i}" aria-pressed="${i===activeBed}">${b.name}</button>`).join('')}</div>`
}
function hour(i){return i===24?'12 am':(i%12||12)+(i<12?' am':' pm')}
function trend(){
 const b=beds[activeBed],vals=b[reading],u=reading==='temp'?'°F':'%',lo=Math.min(...vals)-2,hi=Math.max(...vals)+2;
 const y=n=>(105-(n-lo)*96/(hi-lo)).toFixed(1);
 const x=i=>10+15*i;
 const line=vals.map((n,i)=>(i?'L':'M')+x(i)+' '+y(n)).join(' ');
 return `<div class="graph"><div class="graph-meta"><span>24 hours</span><output id="point">${hour(showAt)} · ${vals[showAt]}${u}</output></div>
 <svg viewBox="0 0 380 118" aria-hidden="true"><defs><linearGradient id="fade" x2="0" y2="1"><stop stop-color="#d6f880" stop-opacity=".45"/><stop offset="1" stop-color="#d6f880" stop-opacity="0"/></linearGradient></defs>
 ${[12,56,100].map(y=>`<path d="M10 ${y}H370" stroke="#fff" opacity=".18" stroke-dasharray="3 4"/>`).join('')}
 <path d="${line}V114 H10Z" fill="url(#fade)"/><path class="drawline" d="${line}" stroke="#dbfc93" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" fill="none" pathLength="1"/>
 <g id="cursor" transform="translate(${x(showAt)} ${y(vals[showAt])})"><circle r="10" fill="#e2ff97" opacity=".28"/><circle r="5" fill="#edffbf" stroke="#182314" stroke-width="1.5"/></g></svg>
 <input type="range" aria-label="Read sample soil ${reading==='temp'?'temperature':'moisture'} by hour" min="0" max="24" value="${showAt}" aria-valuetext="${hour(showAt)}, ${vals[showAt]}${u}">
 <div class="axis">${[0,6,12,18,24].map(i=>`<span>${hour(i)}</span>`).join('')}</div></div>`
}
function meter(){
 const b=beds[activeBed];
 return `<div class="meter">${bedSwitch()}<div class="metrics" role="group" aria-label="Choose a measurement">${[['temp','Soil temperature','°F'],['water','Soil moisture','%']].map(([id,name,unit])=>`<button data-metric="${id}" aria-pressed="${id===reading}"><span>${name}</span><strong>${b[id].at(-1)}<em>${unit}</em></strong></button>`).join('')}</div>
 ${trend()}<div class="alert ${activeBed?'warn':''}" aria-live="polite"><div></div><div><b>${b.alert}</b><span>${b.note}</span></div></div></div>`
}
function movePoint(el){
 showAt=+el.value;
 const vals=beds[activeBed][reading],u=reading==='temp'?'°F':'%',lo=Math.min(...vals)-2,hi=Math.max(...vals)+2;
 $('#cursor').setAttribute('transform','translate('+(10+showAt*15)+' '+(105-(vals[showAt]-lo)*96/(hi-lo))+')');
 $('#point').textContent=hour(showAt)+' · '+vals[showAt]+u;
 el.setAttribute('aria-valuetext',$('#point').textContent)
}
function recordCard(){
 const b=beds[activeBed];
 return `<div class="meter report-card">${bedSwitch()}<div class="crop-label">${photo(b.pic)}<div><span>Crop &nbsp; / &nbsp; ${visitDates[visit]}</span><strong>${b.crop}</strong></div></div><div class="read-pair"><div><span>Soil pH</span><b>${b.ph[visit].toFixed(1)}</b></div><div><span>Organic matter</span><b>${b.om[visit].toFixed(1)}<em>%</em></b></div></div>
 <div class="report-status"><div><small>Field note</small><span>${b.visits[visit][0]}</span></div><button class="round" data-report aria-label="Read example report">${icon('diagonal',20)}</button></div></div>`
}
function recordTable(){
 const b=beds[activeBed];
 return `<div class="ledger"><div class="ledger-head">${bedSwitch()}<span>Sample data &nbsp; · &nbsp; Three visits</span></div><div class="ledger-inner">
 <div><div class="table-line legend"><span>Assessment</span><span>Soil pH</span><span>Organic matter</span></div>${visitDates.map((d,i)=>`<button class="table-line" data-visit="${i}" aria-pressed="${visit===i}"><span>${d}</span><span>${b.ph[i].toFixed(1)}</span><span>${b.om[i].toFixed(1)}%</span>${icon('arrow',18)}</button>`).join('')}</div>
 <div class="note-entry" aria-live="polite">${stamp(b.crop+' · '+visitDates[visit])}<h3>${b.visits[visit][0]}</h3><p>${b.visits[visit][1]}</p><button class="link" data-report>Read sample report ${icon('diagonal',16)}</button></div></div></div>`
}
function seasonTrack(){
 return `<div class="calendar"><div class="month-row"><span>Sample plan</span>${Array.from('JFMAMJJASOND').map(m=>`<span>${m}</span>`).join('')}</div>
 ${beds.map((b,i)=>`<button class="crop-row" data-bed="${i}" aria-pressed="${activeBed===i}"><span>${b.crop}</span><b style="grid-column:${b.times[0]+2} / span ${b.times[2]-b.times[0]}"></b><i style="grid-column:${b.times[2]+1} / span ${b.times[3]-b.times[2]+1}"></i></button>`).join('')}
 <div class="harvest-key"><strong>${beds[activeBed].name} · ${beds[activeBed].crop}</strong><span>Plant &nbsp; ${beds[activeBed].span[0]}</span><span>Harvest &nbsp; ${beds[activeBed].span[1]}</span></div></div>`
}
function readReport(){
 const b=beds[activeBed];
 const lines=[b.name+' · '+b.crop+' · '+visitDates[visit],'Soil pH '+b.ph[visit].toFixed(1)+'  /  Organic matter '+b.om[visit].toFixed(1)+'%','Assessment\n'+b.visits[visit][0],'Recommendation\n'+b.visits[visit][1],'Planting '+b.span[0]+'\nExpected harvest '+b.span[1]];
 showDialog(`<div class="review">${stamp('Sample data · For illustration')}<h2 id="dialog-title">Soil & crop <i>report.</i></h2><div class="review-text">${esc(lines.join('\n\n'))}</div><button class="btn" data-do="copy">Copy report ${icon('copy',18)}</button></div>`,'reviewer')
}
function appIdea(i){
 const [pic,tag,mainText,label]=[
 ['soil','Raised bed · 12 am','74°F / 36%','Soil temperature & moisture'],
 ['water','Rain recorded · 0.45 in','Watering paused','Next irrigation cycle skipped'],
 ['tomatoes','Tomatoes · Planted Mar 12','Jun 04 – Aug 17','Expected harvest window'],
 ['control','Camera view · Leaf detail','Review photo','Check the underside of the leaf for signs of pests.'],
 ['beds','Garden map · 3 zones','Bed 02 / Herbs','Drip line B · Rosemary'],
 ['grower','Soil report · Jun 05','Visit 03','Test results, assessment and next steps']
 ][i];
 return `${photo(pic,'bg')}<div class="idea-tag">${stamp('Sample data · '+num(i+1)+' / 06')}</div>${i===3?'<div class="focus-view"></div>':i===4?'<div class="plot-map"><span>01</span><span>02</span><span>03</span></div>':''}<div class="idea-paper"><small>${tag}</small><strong>${mainText}</strong><span>${label}</span>
 ${i===5?link('products/software#features','View report history'):i===0?link('products/apps#demo','Try the sensor'):i===2?link('products/software#crop-track','See the calendar'):''}</div>`
}

if(browser){
document.addEventListener('toggle',e=>{
 const el=e.target;
 if(!el.matches('details[open]'))return;
 if(el.closest('.process')){
  const n=all('.process details').indexOf(el),fig=$('.guide-photo');
  if(fig&&n>=0){fig.innerHTML=photo(processPhotos[n],'bg',true)+`<figcaption class="plate">Step ${num(n+1)} &nbsp; / &nbsp; 05</figcaption>`;if(!reduced.matches)$('img',fig).animate([{opacity:.4,transform:'scale(1.045)'},{opacity:1,transform:'none'}],{duration:580})}
 }
 if(el.closest('.app-list')){
  const i=all('.app-list details').indexOf(el);
  if(i>=0){$('.idea').innerHTML=appIdea(i);if(!reduced.matches)$('.idea-paper').animate([{opacity:.3,transform:'translateY(9px)'},{opacity:1,transform:'none'}],{duration:460})}
 }
},true);
document.addEventListener('input',e=>{
 const t=e.target;if(t.matches('.graph input'))movePoint(t);
 if(t.matches('[data-count]') && t.dataset.count!=='detail' && t.value!=='')syncQuantity(t);
 if(t.matches('[data-count="detail"]')){
  qty=Math.min(+t.max,Math.max(1,Math.round(+t.value)||1));
  const b=$('[data-do="adddetail"]');
  if(b)b.innerHTML='Add to bag · '+dollars(qty).replace(/\.00$/,'')+' '+icon('bag',18);
  all('#quantity [data-change]').forEach(btn=>btn.disabled=btn.dataset.change==='1'?qty>=+t.max:qty===1);
 }
});
document.addEventListener('change',e=>{
 const t=e.target;
 if(!t.matches('[data-count]'))return;
 const key=t.dataset.count,n=Math.min(+t.max,Math.max(1,Math.round(+t.value)||1));
 t.value=n;
 if(key==='detail'){qty=n;return}
 syncQuantity(t);
});
document.addEventListener('keydown',e=>{if(e.target.matches('[data-count]')&&e.key==='Enter'){e.preventDefault();e.target.blur()}});
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;
 const d=b.dataset;
 if(d.group){
  all('[data-group]').forEach(t=>t.setAttribute('aria-pressed',String(t===b)));
  all('[data-set]').forEach(t=>t.hidden=t.dataset.set!==d.group)
 }
 if(d.report!==undefined)readReport();
 if(d.bed!==undefined||d.metric||d.visit!==undefined){
  let scope=b.closest('#instrument-body,.record-area,#crop-track'),seek=d.metric?'metric':d.visit!==undefined?'visit':'bed';
  if(d.bed!==undefined){activeBed=+d.bed;visit=2}
  if(d.metric)reading=d.metric;
  if(d.visit!==undefined)visit=+d.visit;
  showAt=24;
  const software=path[1]==='software';
  $('#instrument-body').innerHTML=software?recordCard():meter();
  if(software){$('.record-area').innerHTML=recordTable();$('#crop-track').innerHTML=seasonTrack()}
  $('button[data-'+seek+'="'+d[seek]+'"]',scope)?.focus({preventScroll:true});
 }
});
document.addEventListener('focusin',scrollUpdate);
document.addEventListener('focusout',()=>requestAnimationFrame(scrollUpdate));
}

function pageTrail(){
 const root=path[0],title={services:'Services',products:'Products',work:'Our Work',contact:'Contact',about:'About',shop:'Plant Shop',areas:'Service areas'}[root];
 if(!title||path[1])return '';
 return crumbs([...(root==='shop'?[['products','Products']]:[]),[root,title]])
}
function syncQuantity(t){
 const key=t.dataset.count,n=Math.min(maxPlants,Math.max(1,Math.round(+t.value)||1));
 if(!item(key))return;
 if(state.cart[key]!==n)adjust(key,n-(state.cart[key]||0));
 all('[data-line="'+key+'"]').forEach(row=>{
  const input=$('input',row);
  if(input&&t!==input)input.value=n;
  if(!input)$('span',row).textContent=n+' × '+price;
  $('b',row).textContent=dollars(n);
  all('[data-change]',row).forEach(b=>b.disabled=b.dataset.change==='1'?n===maxPlants:n===1)
 });
 all('.subtotal span:last-child').forEach(v=>v.textContent=dollars(count()));
 all('.drawer sup,#cart sup').forEach(v=>v.textContent=count());
}
function quickAmount(p){
 return `<div class="easy" data-easy="${p.id}"><div class="stepper"><button data-jump="-1" aria-label="Decrease ${p.name}" disabled>${icon('minus',15)}</button><input data-amount="${p.id}" aria-label="Number of ${p.name} to add" inputmode="numeric" type="number" min="1" max="${maxPlants}" value="1"><button data-jump="1" aria-label="Increase ${p.name}">${icon('plus',15)}</button></div><button data-commit="${p.id}" aria-label="Add selected quantity of ${p.name}">Add ${icon('bag',16)}</button></div>`
}
function updateAmount(row,finish=true){
 const id=row.dataset.easy,room=maxPlants-(state.cart[id]||0),num=$('input',row),n=Math.max(1,Math.min(room,Math.round(+num.value)||1));
 num.max=Math.max(1,room);
 num.disabled=!room;
 if(finish)num.value=n;
 $('[data-jump="-1"]',row).disabled=n<=1;
 $('[data-jump="1"]',row).disabled=n>=room;
 const add=$('[data-commit]',row);
 add.disabled=!item(id).availability;
 add.innerHTML=room?'Add '+icon('bag',15):'In bag';
 add.setAttribute('aria-label',room?'Add '+n+' '+item(id).name+' to bag':'Edit '+item(id).name+' in bag')
}
function syncAmounts(){all('[data-easy]').forEach(row=>updateAmount(row))}
if(browser){
document.addEventListener('input',e=>{if(e.target.hasAttribute('data-amount'))updateAmount(e.target.closest('.easy'),false)});
document.addEventListener('change',e=>{if(e.target.hasAttribute('data-amount'))updateAmount(e.target.closest('.easy'))});
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;
 const d=b.dataset;
 if(d.bulk!==undefined){state.bulk=!state.bulk;$('#results').classList.toggle('bulk',state.bulk);b.setAttribute('aria-pressed',String(state.bulk));b.textContent=state.bulk?'Hide quantities':'Choose quantities'}
 if(d.jump){const row=b.closest('.easy'),t=$('input',row);t.value=Number(t.value)+Number(d.jump);updateAmount(row)}
 if(d.commit){
  const id=d.commit,room=maxPlants-(state.cart[id]||0);
  if(!room){bag();return}
  const row=b.closest('.easy'),t=$('input',row);updateAmount(row);
  const n=Number(t.value);t.value=1;adjust(id,n);
  notify(`${icon('check',17)} ${n} × ${item(id).name} added <button data-do="bag">View bag ${icon('arrow',16)}</button>`)
 }
});
}

function menuLabel(k,n){
 const hint={indoor:'Turn your indoor space into an indoor farm.',gardens:'Sustainable food production from your own space.',software:'Growing management software',apps:'Soil moisture, temperature & alerts',varieties:'Best-Suited Variety Selection'}[k];
 return hint?`<span>${n}<small class="legacy-hint">${hint}</small></span>`:n
}
if(browser){
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-notice]');if(!b)return;
 const privacy=b.dataset.notice==='privacy';
 showDialog(`<div class="review">${stamp('InfiniteAg')}<h2 id="dialog-title">${b.textContent}</h2>${privacy?copy([original.contact[1].ps.at(-1)]):''}<p class="below">The full ${privacy?'privacy policy':'terms of service'} ${privacy?'is':'are'} unavailable online. Please contact us with any questions.</p>${link('contact','Contact InfiniteAg')}</div>`,'reviewer')
});

startPage();
}
