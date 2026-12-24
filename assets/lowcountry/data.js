'use strict';
const field = [
 {photo:'sprouts',title:'The science<br>of <i>growing.</i>',text:'Soil diagnostics, edible gardens and indoor farms, guided by plant scientist Dr. Bazgha Zia.',action:'Explore services',to:'services',label:'Seedling health',tag:'First leaves',note:'Is the stem long and thin? Check how much light reaches the leaves before adding fertilizer. A new seedling draws on energy stored in the seed.',source:'https://extension.umn.edu/planting-and-growing-guides/starting-seeds-indoors',focus:'71% 44%',link:'services/soil'},
 {photo:'tomatoes',title:'A garden<br>for your <i>table.</i>',text:'Tell us what you love to cook. We’ll map the light, plan your beds and choose varieties for your yard.',action:'Edible gardens',to:'services/gardens',label:'Ripening fruit',tag:'On the vine',note:'Look beyond the color of a tomato. The variety, sunlight and summer heat all matter when planning for a steady harvest. Mark where the sun reaches your beds through the day.',source:'https://hgic.clemson.edu/factsheet/tomato/',focus:'65% 48%',link:'services/gardens'},
 {photo:'indoor',title:'Grow food<br><i>indoors.</i>',text:'From a kitchen shelf to a small indoor farm, we plan the lighting, water and layout around your crop.',action:'Indoor farming',to:'services/indoor',label:'Root zone',tag:'Roots need air',note:'In a hydroponic system, roots need oxygen as well as water. A partly submerged net pot can leave space for air while the developing roots reach the nutrient solution.',source:'https://extension.umn.edu/how/small-scale-hydroponics',focus:'70% 44%',link:'services/indoor'}
];
const services=[
 {id:'soil',name:'Soil diagnostics',heading:'Start with the <i>soil.</i>',image:'soil',other:'sprouts',lead:'Find out why a patch of lawn stays thin, a bed holds water or your vegetables keep stalling.',ask:'What happens after it rains?',explain:'A garden bed can look dry on top while water sits around the roots. We compare the struggling area with a healthy patch, then look at drainage, compaction and the results of soil tests.',items:[['A closer look','Walk the site with us and point out where the problem begins and ends.'],['Soil and drainage','We check soil structure, pH, nutrient levels and how water moves through the ground.'],['A clear order of work','See which changes to make first and what to monitor before you spend more.']]},
 {id:'gardens',name:'Yard to table',heading:'A garden you can <i>eat from.</i>',image:'plot',other:'harvest',lead:'Turn a corner of your yard into a kitchen garden, from the first raised bed to a small working plot.',ask:'What do you reach for in the kitchen?',explain:'Start with a short list of food you actually enjoy. We pair those crops with your hours of sun, access to water and the time you want to spend in the garden each week.',items:[['Edible landscape design','Plan how herbs, fruiting shrubs and vegetables fit alongside the plants you already have.'],['Raised beds','Choose a spot, dimensions and soil mix that work with the way you use your yard.'],['A planting sequence','Know what goes in first, what comes next and when to leave room for another crop.']]},
 {id:'indoor',name:'Indoor farming',heading:'Grow food <i>indoors.</i>',image:'tower',other:'house',lead:'Create a growing space in a spare room, on a shelf or inside a small production facility.',ask:'How much room can you give a crop?',explain:'A tray of greens and a room of fruiting plants have different needs. We start by measuring the space and light, then plan the system around your crop, schedule and harvest goals.',items:[['Space and light','Check available height, outlets, natural light and access to water.'],['System layout','Compare containers, shelves and hydroponic options for the space.'],['Ongoing care','Plan a routine for lighting, watering, monitoring and harvesting.']]},
 {id:'varieties',name:'Plant selection',heading:'Find the right <i>variety.</i>',image:'fruit',other:'pots',lead:'Choose varieties for your soil, sun and season before you invest in a whole bed of plants.',ask:'Where will this plant grow?',explain:'A sunny fence line and a bed under a live oak can be just a few feet apart. We look at the light, soil and moisture in each spot before recommending what belongs there.',items:[['Site conditions','Identify planting zones by light, moisture and drainage.'],['A shortlist','Compare crops and ornamental plants against your goals and the room available.'],['Planting plan','Work out spacing, the order of planting and which seasonal alternatives to consider.']]},
 {id:'consultation',name:'Consultation',heading:'Walk your <i>space.</i>',image:'grower',other:'garden',lead:'Bring a question about your lawn, your home garden or a small farm. We’ll figure out what to look at first.',ask:'What would a better season look like?',explain:'A consultation starts with a conversation about your goals. During the site visit, we look at the conditions affecting your plants and talk through your options.',items:[['Your priorities','Tell us about the space, what you’ve tried and what you’d like to change.'],['A site visit','Walk through your growing area and look for the conditions that may be limiting it.'],['Your next step','Decide whether a one-time plan, further assessment or ongoing support fits your needs.']]},
 {id:'lawn',name:'Lawn & yard care',heading:'Get to know your <i>yard.</i>',image:'lawn',other:'weeds',lead:'Get help with patchy turf, persistent weeds, drainage trouble and seasonal lawn care.',ask:'Why does that patch keep coming back?',explain:'We compare the trouble spots with the rest of the lawn and check shade, compaction and irrigation coverage. A site visit helps narrow down the likely cause of the damage.',items:[['Yard diagnosis','Look at grass type, root health, traffic, weeds and how the yard drains.'],['A care routine','Plan mowing, edging, irrigation and feeding for your property.'],['Seasonal checks','Revisit turf health and adjust the plan as growing conditions change.']]}
];
const packages=[
 ['Essential lawn care','Scheduled mowing and edging, seasonal soil and turf checks, weed monitoring and care recommendations.'],
 ['Turf & soil management','Adds soil assessment, irrigation review, fertilization planning, weed management and checks for pests or disease.'],
 ['Landscape planning','Includes turf and soil care, plus plant selection, pollinator habitat and a plan for improving the landscape.'],
 ['Edible gardens & small farms','Adds edible landscape design, raised beds, seasonal crop plans, indoor growing options and harvest tracking.']
];
const areas=[
 ['charleston','Charleston','Live oaks can shade one part of a Charleston yard while the rest gets full afternoon sun. We check root competition, drainage and compacted ground before planning turf care or a new bed.'],
 ['mount-pleasant','Mount Pleasant','We look at how exposed your lawn is to coastal wind, where irrigation reaches and how your warm-season turf handles heat. Those differences shape a plan for each part of the yard.'],
 ['summerville','Summerville','On a larger lot, follow the water from the house to the edges of the lawn. We map dry areas, pooling water and light to find a place for raised beds or a small growing plot.'],
 ['bluffton','Bluffton','Fast-draining sand and low spots that hold water can occur on the same property. We check both before planning irrigation, edible beds or a care routine for your turf.'],
 ['hilton-head','Hilton Head Island','We assess coastal exposure, the shade under mature trees and the way water drains through sandy ground before recommending where to grow or how to care for the lawn.'],
 ['beaufort','Beaufort','We check how quickly the soil dries out, where water collects after a storm and how much sun reaches your grass and proposed planting beds.'],
 ['okatie','Okatie','Construction traffic can leave a yard compacted. We look at root growth, grading and water movement before recommending new planting or lawn repairs.'],
 ['sun-city-hilton-head','Sun City Hilton Head','We plan lawn care and easy-to-reach beds around the space you have, the amount of maintenance you want and any planting guidelines you share with us.']
];
const local=[
 ['edible-landscape-design','Edible landscape design','gardens','Map sunlight and choose spots for herbs, fruiting shrubs and vegetables alongside existing plantings.'],
 ['raised-garden-beds','Raised garden beds','gardens','Plan bed dimensions, paths, soil mix and water access, then choose a sequence of crops.'],
 ['soil-health-assessment','Soil health assessment','soil','Assess soil structure, pH, nutrients and how quickly water drains from your planting area.'],
 ['yard-diagnosis','Yard diagnosis','lawn','Trace patchy grass, weeds and standing water back to local growing conditions.']
];
const work=[
 ['Raised beds','garden','gardens','Where should the first bed go?','Walk the route from your kitchen to the water source. Mark the sunny stretches along that path, then plan beds you can reach from both sides.'],
 ['Soil improvement','soil','soil','Why does one bed drain slowly?','Compare a sample from the wet bed with soil nearby. Look at structure, compaction and runoff before deciding whether to amend the soil or change how the water moves.'],
 ['Indoor farms','tower','indoor','How much can fit in one room?','Start with the crop and work back to the number of trays, spacing between shelves, access to water and lighting. Keep room to inspect roots and harvest.'],
 ['Edible landscapes','harvest','gardens','What could replace an ornamental border?','Keep the structure of the planting and mark out pockets for herbs, fruiting shrubs and edible greens. Choose varieties around the light along the border.'],
 ['Lawn recovery','lawn','lawn','Why is the turf thin under a tree?','Look at how the shade changes through the day, where people walk and how far nearby roots extend. Compare this patch with the turf in the open.'],
 ['Yard diagnosis','water','lawn','Does irrigation reach the whole yard?','Map dry patches and places that stay wet, then compare that map with the sprinkler pattern. Check drainage before increasing watering time.']
];
const products=[
 ['software','Growing software','Keep soil tests, notes and planting plans together. We help you choose tools that keep a record of the changes you make from season to season.','rows',['Soil and crop records','Season planning','Digital assessment reports']],
 ['apps','Apps & sensors','Choose the tools that help with the jobs you do most. Set up a moisture monitor, map beds or build a calendar for planting and harvest.','water',['Moisture and temperature sensors','Irrigation scheduling','Plant and pest identification']],
 ['biological-controls','Biological controls','Identify what is affecting your plants before choosing a control. We help match beneficial insects and other biological options to the problem.','control',['Pest identification','Beneficial insects','Disease management']],
 ['plants','Seasonal plants','Choose herbs for a sunny step, fruit for a garden bed or a shrub for the yard. Explore the collection and ask about availability for local delivery.','shop-camellias',['Herbs and vegetables','Shrubs and fruits','Local delivery']]
];
const questions=[
 ['What happens on the first visit?','We walk the space with you, go over your goals, and look at soil, light, drainage and existing plants. For indoor projects, we also look at your layout and equipment.'],
 ['Do you work with small farms?','Yes. We help small growers plan crops, lay out growing systems, map soil conditions and choose ways to track harvests.'],
 ['Can you help with just one raised bed?','Yes. We can help select the spot, plan the bed dimensions and soil mix, and decide what to plant first.'],
 ['How does local plant delivery work?','Build a list in the plant shop and contact InfiniteAg to confirm seasonal availability, the delivery area, fees and timing.'],
 ['How do I find out what a visit costs?','Call or text (803) 903-7059 with your location, the size of your space and the help you need. We’ll discuss the scope before you book.']
];
const spaces=[
 ['Lawn or yard','lawn',[['Understand patchy grass or weeds','lawn'],['Investigate standing water or compacted soil','soil'],['Make room for food in the landscape','gardens']]],
 ['Garden or raised bed','plot',[['Plan my first bed','gardens'],['Find out why a crop is struggling','soil'],['Choose the right plants for this spot','varieties']]],
 ['Indoor space','tower',[['Lay out lights and growing equipment','indoor'],['Choose crops for the space I have','varieties'],['Review a setup I already use','consultation']]],
 ['Farm or shared plot','rows',[['Compare soil in different areas','soil'],['Plan crops and harvests','gardens'],['Work through a larger project together','consultation']]]
];

// Published paths stay stable for existing site links and bookmarks.
const routes = {
 '':'/', services:'/services/', products:'/products/', work:'/our-work/',
 about:'/about/', contact:'/contact/', shop:'/plant-shop/', cart:'/cart/',
 checkout:'/checkout/', areas:'/service-areas/', faq:'/faq/', credits:'/credits/'
};
for(const {id} of services) routes['services/'+id]='/services/'+id+'/';
for(const [id] of products) routes['products/'+id]='/products/'+id+'/';
for(const [slug] of areas) routes['areas/'+slug]='/lawn-care-'+slug+'-sc/';
for(const [topic] of local) routes['areas/bluffton/'+topic]='/'+topic+'-bluffton-sc/';

function hrefFor(route){
 const suffix=route.search(/[?#]/);
 if(suffix>=0)return hrefFor(route.slice(0,suffix))+route.slice(suffix);
 const [page,service,area]=route.split('/');
 if(page==='contact'&&service){
  return routes.contact+'?service='+encodeURIComponent(service)+(area?'&area='+encodeURIComponent(area):'');
 }
 if(!Object.hasOwn(routes,route))throw new Error('Unknown page '+route);
 return routes[route];
}
