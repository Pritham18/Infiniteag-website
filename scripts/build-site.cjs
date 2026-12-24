/**
 * Run node scripts/build-site.cjs after editing assets/lowcountry or the plant catalog.
 * Generates the static pages and sitemap in place. Vercel serves the checked-in
 * HTML and the existing api/ functions without a framework or build dependency.
 */
'use strict';
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const root=path.resolve(__dirname,'..');
const base='https://www.infiniteagworld.com';
const locations=require('./locations.json');
const {createHash}=require('node:crypto');
function versioned(file){
 const hash=createHash('sha256').update(fs.readFileSync(path.join(root,file))).digest('hex');
 return file+'?v='+hash.slice(0,12);
}
const scripts=['js/shop-config','js/plant-data','js/cart-store','lowcountry/media','lowcountry/data','lowcountry/content','lowcountry/app'].map(name=>'/assets/'+name+'.js');
const fontInfo=fs.readdirSync(path.join(root,'assets/lowcountry/fonts'))
 .filter(file=>file.endsWith('-OFL.txt')).sort()
 .map(file=>fs.readFileSync(path.join(root,'assets/lowcountry/fonts',file),'utf8')).join('\n\n');
const context=vm.createContext({fontInfo});
for(const file of scripts){
 vm.runInContext(fs.readFileSync(path.join(root,file),'utf8'),context,{filename:file});
}
const {routes,esc,header,footerArea,pageContent,areas,local,services,products,price,original,mobileBar}=
 vm.runInContext('({routes,esc,header,footerArea,pageContent,areas,local,services,products,price,original,mobileBar})',context);

// The long service-area pages are rendered at build time.
for(const [slug,page] of Object.entries(locations))original[slug]=page.sections;
const descriptions={
 '':'Soil diagnostics, edible gardens, lawn care and indoor farming with plant scientist Dr. Bazgha Zia in Charleston, Bluffton and the South Carolina Lowcountry.',
 services:'Explore soil testing, edible garden design, indoor growing, crop selection, consultations and lawn care for homes and small farms in the South Carolina Lowcountry.',
 products:'Find growing software, sensors, biological controls and seasonal plants for your Lowcountry garden or farm.',
 about:'Meet Dr. Bazgha Zia, the plant scientist behind InfiniteAg, and learn how she assesses soil, light and water on a site visit.',
 work:'Explore six examples of how a plant scientist approaches soil, irrigation, lawn care, raised beds and indoor growing.',
 contact:'Request a visit from InfiniteAg in the South Carolina Lowcountry. Call or text (803) 903-7059 to discuss your project.',
 shop:'Browse herbs, shrubs, fruits and vegetables for local delivery in South Carolina. Plants are '+price+' each, subject to seasonal availability.',
 cart:'Review your plant selections and quantities.',
 checkout:'Request plant availability and local delivery information from InfiniteAg.',
 areas:'Find InfiniteAg lawn care, soil assessment and garden planning services in Charleston, Bluffton and nearby Lowcountry communities.',
 faq:'Find answers about consultations, small farms, raised beds, pricing and local plant delivery in South Carolina.',
 credits:'Photographs, sources and typeface licenses for the InfiniteAg website.'
};
for(const {id,lead} of services)descriptions['services/'+id]=lead;
for(const [id,,desc] of products)descriptions['products/'+id]=desc;
for(const [slug,,desc] of areas)descriptions['areas/'+slug]=desc;
for(const [topic,,,desc] of local)descriptions['areas/bluffton/'+topic]=desc;

const business={
 '@context':'https://schema.org','@type':'LocalBusiness',
 '@id':base+'/#business',name:'InfiniteAg',description:descriptions[''],url:base+'/',
 telephone:'+18039037059',image:base+'/assets/logo/og-image.png',
 logo:base+'/assets/logo/InfiniteAg_Logo_transparent.png',
 areaServed:areas.map(([,name])=>({'@type':'City',name,containedInPlace:{'@type':'State',name:'South Carolina'}})),
 hasOfferCatalog:{'@type':'OfferCatalog',name:'InfiniteAg Services',itemListElement:services.map(({name,id})=>({
  '@type':'Offer',itemOffered:{'@type':'Service',name,url:base+routes['services/'+id]}
 }))}
};

business.priceRange='$$';
business.areaServed.push({'@type':'AdministrativeArea',name:'South Carolina Lowcountry'});
for(const [name,id] of [['Raised Garden Bed Consultation','raised-garden-beds'],['Edible Landscape Design','edible-landscape-design'],['Yard Diagnosis','yard-diagnosis']]){
 business.hasOfferCatalog.itemListElement.push({
  '@type':'Offer',itemOffered:{'@type':'Service',name,url:base+routes['areas/bluffton/'+id]}
 });
}
const links=[];
const files=new Map();
for(const [route,url] of Object.entries(routes)){
 const [section,area,topic]=route.split('/');
 const {body,title}=pageContent(route);
 let heading=title;
 if(section==='areas'&&area){
  heading=(topic?local.find(([slug])=>slug===topic)[1]:'Lawn care')+' in '+title+', SC';
 }
 const pageTitle=esc(heading+' · InfiniteAg');
 const guide=locations[url.split('/')[1]];
 const desc=esc(guide?.description||descriptions[route]);
 const canonical=base+url;
 const schema=guide?{...guide.service,url:canonical,provider:{...guide.service.provider,'@id':business['@id']}}:!route?business:null;
 const privatePage=['cart','checkout'].includes(section);
 if(!privatePage)links.push('  <url><loc>'+canonical+'</loc></url>');
 const background=/^<section class="(hero|cover)"/.test(body);
 const html=`<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#111e0e">
<title>${pageTitle}</title>
<meta name="description" content="${desc}">
${privatePage?'<meta name="robots" content="noindex,follow">':''}
<link rel="canonical" href="${canonical}">
<meta property="og:type" content="website">
<meta property="og:title" content="${pageTitle}">
<meta property="og:description" content="${desc}">
<meta property="og:url" content="${canonical}">
<meta property="og:image" content="${base}/assets/logo/og-image.png">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:image" content="${base}/assets/logo/og-image.png">
<link rel="icon" href="/assets/logo/InfiniteAg_Favicon_512px.png" type="image/png">
<link rel="preload" href="/assets/lowcountry/fonts/sans.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/assets/lowcountry/fonts/editorial.woff2" as="font" type="font/woff2" crossorigin>
${!route?'<link rel="preload" href="/assets/lowcountry/media/sprouts.webp" as="image" fetchpriority="high">':''}
<link rel="stylesheet" href="${versioned('/assets/lowcountry/style.css')}">
${schema?'<script type="application/ld+json">'+JSON.stringify(schema).replaceAll('<','\\u003c')+'</script>':''}
${scripts.map(src=>'<script defer src="'+versioned(src)+'"></script>').join('\n')}
<noscript><style>#request,.bag,.quick,.target,.transport,.burger{display:none!important}.nojs{margin:110px auto 24px;padding-inline:5vw}</style></noscript>
</head>
<body data-route="${route}">
<a class="skip" href="#content">Skip to content</a>
<header id="top"${background?'':' class="paper"'}>${header()}</header>
<noscript><p class="nojs">For consultations and plant requests, call <a href="tel:+18039037059">(803) 903-7059</a> or enable JavaScript.</p></noscript>
<main id="content" tabindex="-1">${body}</main>
<footer>${footerArea()}</footer>
${mobileBar(route)}
<dialog id="overlay"></dialog>
<div id="status" role="status" aria-live="polite"></div>
</body>
</html>
`;
 if(!desc||files.has(url)||(html.match(/<h1[\s>]/g)||[]).length!==1)throw Error('Check page '+url);
 for(const [,link] of html.matchAll(/href="(\/[^"?#]*)/g)){
  if(!link.startsWith('/assets/')&&!Object.values(routes).includes(link))throw Error('Broken link '+link+' on '+url);
 }
 for(const [,file] of html.matchAll(/src="(\/assets\/[^"]*)"/g)){
  if(!fs.existsSync(path.join(root,file.split("?")[0])))throw Error('Missing asset '+file);
 }
 files.set(url,html);
}
for(const [url,html] of files){
 const folder=path.join(root,url);
 fs.mkdirSync(folder,{recursive:true});
 fs.writeFileSync(path.join(folder,'index.html'),html);
}
fs.writeFileSync(path.join(root,'sitemap.xml'),`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${links.join('\n')}
</urlset>
`);
console.log('Built '+files.size+' pages and '+links.length+' sitemap entries.');
