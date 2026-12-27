// Places on the masterplan. The numbers live in data/places.csv; the words live here, matched by id.
import { table, num } from './data.js';
// ink = colour of the number on the marker. The six colours were checked for colour-blind separation.
export const CATS = {
  launch: { name: 'Launch and landing', color: '#dd1177', ink: '#fff' },
  ops: { name: 'Range, tracking, defence', color: '#1478cc', ink: '#fff' },
  industry: { name: 'Industry and research', color: '#f28c1e', ink: '#14212b' },
  energy: { name: 'Propellant and power', color: '#17bf9b', ink: '#14212b' },
  people: { name: 'People and visitors', color: '#6a1fc0', ink: '#fff' },
  access: { name: 'Getting there', color: '#87461c', ink: '#fff' },
};
export const PHASES = ['Standing today', 'Commission', 'Cadence', 'Industry', 'Deep space'];
// Areas group nearby places. n = name, k = what is there, cat = main use, which sets the colour. pad = metres of colour around the places.
export const AREAS = [
  { id: 'lamba', n: 'Lamba Ness', k: 'Small-rocket pads', cat: 'launch', pad: 420, s: 'Three pads for small rockets, with the hangars beside them.', b: 'The spaceport as it exists today, completed. Only small rockets fly from here, because the nearest homes are about a kilometre away.' },
  { id: 'near', n: 'Nearshore launch', k: 'Medium-rocket pad', cat: 'launch', pad: 430, s: 'A pad for medium reusable rockets, and a deck where boosters land.', b: 'Two fixed platforms just off Lamba Ness. This is where an anchor launch company would work.' },
  { id: 'far', n: 'Far Deck', k: 'Super-heavy pads', cat: 'launch', pad: 800, s: 'Two platforms for super-heavy rockets, 8 km from the nearest home.', b: 'The largest rockets need the most distance, so they fly from far out at sea. This is the last and least certain step in the plan.' },
  { id: 'ridge', n: 'Saxa Vord ridge', k: 'Radar and defence', cat: 'ops', pad: 420, s: 'The RAF radar and a new centre for responsive launch.', b: 'The high ground looks out over the northern approaches. The RAF radar stays as it is.' },
  { id: 'harold', n: 'Haroldswick', k: 'Homes, training, visitors', cat: 'people', pad: 330, s: 'Homes, the training campus, visitors, crews and mission control.', b: 'Where most people live, learn and visit. Mission control and the ground station sit here too, well away from the pads.' },
  { id: 'nikka', n: 'Nikka Vord', k: 'Mining and habitat tests', cat: 'industry', pad: 380, s: 'Practice ground for mining and living on other worlds.', b: 'Old chromite workings on rock that came from the Earth\'s mantle. Robots practise mining here, next to a sealed habitat.' },
  { id: 'town', n: 'Baltasound', k: 'Homes and health', cat: 'people', pad: 420, s: 'The largest group of new homes, and a health centre.', b: 'The biggest change to the island. It should not start without the agreement of the people who live here.' },
  { id: 'harbour', n: 'Swinna Ness harbour', k: 'Harbour and fuel plant', cat: 'access', pad: 400, s: 'Where rocket stages arrive, with a pilot fuel plant.', b: 'Everything too large for Shetland\'s roads comes in here by sea.' },
  { id: 'airport', n: 'Airport park', k: 'Factories and runway', cat: 'industry', pad: 330, s: 'Satellite, rocket and materials work beside the runway.', b: 'Factories and test halls that can earn money even when nothing is launching.' },
  { id: 'energy', n: 'Offshore energy', k: 'Wind farms and rocket fuel', cat: 'energy', pad: 650, s: 'Wind farms and a platform that makes rocket fuel.', b: 'Floating turbines power a platform that turns seawater and air into rocket fuel, kilometres from any home.' },
  { id: 'tunnel', n: 'Tunnels to the south', k: 'Road link to Lerwick', cat: 'access', pad: 500, s: 'A fixed road link to Yell and on to Lerwick.', b: 'The islands want these tunnels whether or not a rocket ever flies.' },
];
export const areaById = Object.fromEntries(AREAS.map(a => [a.id, a]));
// s = one-line summary, t = full text, r = related reports. [[key]] cites an entry in sources.js.
const TEXT = {
  fredo: {
    s: 'The first pad, reserved for Rocket Factory Augsburg.',
    t: `<p>Fredo is the northernmost of three planned pads and is reserved for Rocket Factory Augsburg.[[wiki]] A first-stage test here in August 2024 ended in a fire that destroyed the stage and damaged the launch mount.[[wiki]] RFA's August 2026 window was called off, and its maiden flight has slipped into 2027.[[ads26]]</p><p>The nearest homes, at Skaw, are about a kilometre away. That is why this plan keeps Lamba Ness for small rockets and moves everything larger out to sea.</p>`, r: ['orbits', 'anchor'] },
  integ: {
    s: 'Where satellites meet rockets, 300 m from the pad.',
    t: `<p>SaxaVord's first integration hangar was completed in 2025, with a clean room inside.[[sxbro]] Rockets are assembled and tested here, and satellites are fitted, before the short roll to the pad.</p>`, r: ['manufacture'] },
  track: {
    s: 'Follows each vehicle from liftoff to over the horizon.',
    t: `<p>A range needs independent position data so that a flight can be ended if it strays. SaxaVord received its range control licence in April 2024.[[caarange]]</p>`, r: ['regulation'] },
  rrh: {
    s: 'The RAF radar head on the hill. It is not part of the spaceport.',
    t: `<p>The Remote Radar Head watches the northern approaches from the 285 m summit. This plan leaves it untouched and assumes a protected radar line of sight: no tall structure goes on the ridge.</p>`, r: ['defence'] },
  resort: {
    s: 'The former RAF domestic site, and the first place to house crews.',
    t: `<p>Unst had 644 residents at the 2022 census.[[unst]] When the RAF station wound down, the island lost a large share of its work, and Valsgarth's houses are what remains of that era. Reusing them is the fastest way to house a launch campaign.</p>`, r: ['community'] },
  eliz: {
    s: 'Second pad, open to several operators.',
    t: `<p>SaxaVord's Launch Pad 3 will be named after Queen Elizabeth, and its ground was being prepared in January 2026.[[sxbro]] A planned £60m of public and private money would complete all three pads.[[sax60]] A pad shared between operators needs standard connections for propellant, power and data, and that standard is worth more than the concrete.</p>`, r: ['anchor'] },
  calum: {
    s: 'Third pad, on the tip of Lamba Ness.',
    t: `<p>With three pads the spaceport can use its whole licence: up to 30 launches a year.[[caalic]] One vehicle can be on the pad while another is in processing and a third is being repaired.</p>`, r: ['orbits', 'regulation'] },
  hangar2: {
    s: 'A second integration hall so that two campaigns can overlap.',
    t: `<p>One hangar means one customer at a time. The second hall is part of the £60m investment plan announced in September 2026.[[sax60]]</p>`, r: ['manufacture'] },
  mission: {
    s: 'Launch and range control, 4 km from the nearest pad.',
    t: `<p>Consoles sit well outside the hazard area, so staff never evacuate. Glass on the west side opens to the visitor campus: people can watch a real count without being near a rocket.</p>`, r: ['regulation', 'tourism'] },
  ground: {
    s: 'Twelve dishes that see most polar satellite passes.',
    t: `<p>SaxaVord already runs two antennas at Baltasound that handle more than 1,300 satellite contacts a month.[[sxground]] This is the next step up.</p><p>A polar satellite crosses high latitudes on nearly every orbit, so a station at 60.8°N gets many more contacts a day than one in southern England. Downlink is sold by the minute. It earns money before the launch business does, whatever the weather.</p>`, r: ['orbits', 'defence'] },
  skaw: {
    s: 'The 1941 Chain Home station that shares this headland.',
    t: `<p>Skaw is a scheduled monument, one of about 17 Chain Home stations built in Scotland, and operational in 1941.[[skaw]] In 2021 Historic Environment Scotland refused consent for the spaceport, saying the damage would leave the station no longer of national importance.[[hes21]] It withdrew its objection in January 2022, after the plans were revised.[[hes22]]</p><p>The centre treats that history as an asset. In 1941 this headland was the leading edge of British technology. It is again.</p>`, r: ['community', 'tourism'] },
  campus: {
    s: 'Apprenticeships, degree placements and school residencies.',
    t: `<p>The campus is the pipeline for everything else on this map. It trains cryogenic technicians, composite laminators, range officers and welders, in partnership with UHI and the Scottish universities. Island pupils get first call on places.</p>`, r: ['community', 'supply'] },
  museum: {
    s: 'Visitor centre and viewing terraces over the north coast.',
    t: `<p>Terraces face north-east towards the launch corridor, behind a turf roof. On non-launch days it runs as a science centre. A study for the City of Brownsville put tourism from Starbase launches at $99m in 2025.[[starcounty]]</p>`, r: ['tourism'] },
  homes1: {
    s: '300 homes, built before the workforce arrives.',
    t: `<p>Housing comes first in the build order on purpose. Without it, a boom prices islanders out. A third of the homes are reserved for people already living in the North Isles, at local rents.</p>`, r: ['community', 'supply'] },
  airport: {
    s: 'The existing airstrip, reopened to scheduled flights and lengthened.',
    t: `<p>Unst already has an airstrip near Baltasound. A longer runway and instrument approach would let turboprop freighters bring satellites straight to the island, avoiding two ferries and a public road.</p>`, r: ['supply'] },
  harbour: {
    s: 'A deep quay for rocket stages, propellant barges and offshore modules.',
    t: `<p>A 7 m wide stage will not fit on a Shetland road. Everything large must arrive by sea. The quay lies behind Balta island, one of the most sheltered anchorages in the north.</p><p>It also lies inside the Fetlar to Haroldswick Marine Protected Area, so it needs full marine licensing and seabed survey before any design is fixed.</p>`, r: ['supply', 'community'] },
  methalox: {
    s: 'Turns wind, seawater and captured CO₂ into rocket fuel.',
    t: `<p>A 25 MW plant proves the chain at small scale: desalinate, split water, combine hydrogen with CO₂ to make methane, then chill both propellants. The same chemistry would refuel a rocket on Mars.</p>`, r: ['fuel'] },
  works: {
    s: 'Refurbishes returned boosters and assembles new stages.',
    t: `<p>Reuse only pays if a booster is inspected and flown again quickly. The works sits beside the airport and is linked to the harbour by a dedicated heavy-haul lane.</p>`, r: ['anchor', 'manufacture'] },
  pad4: {
    s: 'The anchor tenant\'s pad: medium, reusable, methane-fuelled.',
    t: `<p>This is the pad that changes the economics. It suits vehicles of the Neutron or Nova class and stands on a fixed platform 1.4 km off Lamba Ness, about 2.4 km from the nearest home at Skaw.</p>`, r: ['anchor', 'fuel', 'regulation'] },
  landing: {
    s: 'Boosters fly back and land here, not over homes.',
    t: `<p>The deck lets a booster return without crossing land. Landed stages move by barge to Swinna Ness and on to the vehicle works.</p>`, r: ['anchor'] },
  isru: {
    s: 'Practises asteroid and lunar mining in old chromite workings.',
    t: `<p>Unst is made of ocean floor and mantle rock pushed up onto land. Its serpentine holds about 13% water by weight, locked in the mineral. Water-rich asteroids carry similar minerals, so a robot that can mine, heat and dry this rock is rehearsing the real job.</p><p>The testbed stays inside ground already disturbed by 19th-century chromite quarrying.[[heogs]] The neighbouring Crussa Field and the Heogs SSSI is out of bounds.</p>`, r: ['mining'] },
  habitat: {
    s: 'Six people, sealed in, for up to a year.',
    t: `<p>Pressure shells, a buried shelter and a greenhouse sit on bare, stony ground that looks more like Mars than Scotland. Crews test air and water recycling, repairs, medicine and each other's patience.</p>`, r: ['habitats', 'fuel'] },
  sat: {
    s: 'Builds and tests small satellites next to the runway.',
    t: `<p>Glasgow already has a dense small-satellite cluster. This is its final assembly line and test hall, for customers who want to go from clean room to orbit without leaving the island.</p>`, r: ['manufacture'] },
  returns: {
    s: 'Receives crystals, wafers and medicines made in orbit.',
    t: `<p>Capsules come down at sea and are flown here within hours. Cold storage, clean rooms and customs clearance share one roof, because some protein crystals degrade within days.</p>`, r: ['manufacture', 'entry'] },
  defence: {
    s: 'Launch-on-demand and space surveillance for the MOD and allies.',
    t: `<p>Stored satellites and a standing launch slot allow a lost spacecraft to be replaced in days. Telescopes and radar here would also feed the National Space Operations Centre, which the 2026 strategy funds with £85m.[[strategy]]</p>`, r: ['defence'] },
  entry: {
    s: 'A plasma wind tunnel for heat shields.',
    t: `<p>An arc heater turns gas into plasma and blows it over heat-shield samples for minutes at a time. Suborbital flights from Lamba Ness then test the best ones for real. Few places could offer both on one island.</p>`, r: ['entry'] },
  hotel: {
    s: '120 rooms named for Shetland\'s midsummer twilight.',
    t: `<p>In June the sky barely darkens; in winter the aurora appears. The hotel fills launch weeks with visitors and the dark season with northern-lights and astronomy trips.</p>`, r: ['tourism'] },
  health: {
    s: 'A full island health centre that also runs bed-rest trials.',
    t: `<p>Remote medicine and space medicine are the same problem: few staff, long delays and no quick evacuation. Residents gain an extended clinic, and researchers gain a realistic setting.</p>`, r: ['community', 'habitats'] },
  homes2: {
    s: '1,000 homes, a new school and shops.',
    t: `<p>At this stage Unst would hold several times its present population. That is a choice for islanders to make, so this phase should not start without their agreement.</p>`, r: ['community'] },
  tunnel: {
    s: 'With the Yell Sound tunnel, a road all the way to Lerwick.',
    t: `<p>In June 2026 Shetland Islands Council backed fixed links to Yell and Unst.[[tunnels]] In September its consultants assumed Yell could open in 2034 and Unst in 2036.[[tuntime]] They put Yell at £525m and the pair at more than £1bn.[[tunnelcost]] Nobody has yet agreed to pay for building them. The islands want the tunnels whether or not a rocket ever flies.</p>`, r: ['supply', 'community'] },
  wind1: {
    s: '33 turbines that make fuel, so they never wait for the grid.',
    t: `<p>Shetland's Viking wind farm had 1.1 million MWh go unused in 2025, and was paid nearly £10m in constraint payments.[[viking]] A propellant plant is a customer that can take power at any hour and store it as liquid methane and oxygen.</p>`, r: ['fuel'] },
  prop: {
    s: 'Makes and stores thousands of tonnes of propellant, 4 km from any home.',
    t: `<p>The most dangerous thing at a spaceport is the tank farm. Putting production and storage on a fixed offshore platform removes that risk from the villages. Shetland's oil and gas workforce already knows how to run one.</p>`, r: ['fuel', 'community'] },
  farA: {
    s: 'Super-heavy launch from a platform 8 km from the nearest home.',
    t: `<p>A fully fuelled Starship V3 carries more than 5,000 tonnes of propellant.[[starshipv3]] Nothing of that size belongs near homes. Far Deck borrows the North Sea's fixed-platform engineering, with the vehicle arriving by barge or landing under its own power.</p>`, r: ['anchor', 'fuel', 'regulation'] },
  crew: {
    s: 'Training, quarantine and mission support for crews.',
    t: `<p>A neutral-buoyancy pool, a centrifuge and simulators, with quarantine quarters that look out over Haroldswick. Crews train here with the habitat analogue 2 km down the road.</p>`, r: ['habitats', 'orbits'] },
  farB: {
    s: 'A second heavy deck, so that tankers and cargo can fly together.',
    t: `<p>Missions to the Moon or Mars need several refuelling flights in quick succession. Two decks allow that rhythm and keep one working while the other is being repaired.</p>`, r: ['orbits', 'fuel'] },
  wind2: {
    s: '67 more turbines to fuel heavy launch.',
    t: `<p>Heavy launch is an energy business. One 5,000-tonne load takes about 30 GWh to make from wind, seawater and CO₂. Any surplus goes to homes, ferries and export.</p>`, r: ['fuel'] },
};
export const ROWS = await table('places');
// Row order in the spreadsheet is build order. Rows without text here, or text without a row, are reported by js/check.js.
export const FACILITIES = ROWS.filter(r => TEXT[r.id] && CATS[r.category] && areaById[r.area]).map((r, i) => ({
  id: r.id, num: i + 1, n: r.name, area: r.area, cat: r.category, phase: num(r.phase), from: num(r.opens), cost: num(r.cost_gbp_m), jobs: num(r.jobs),
  cap: num(r.launches_a_year) || undefined, size: r.rocket_size || undefined, homes: num(r.homes) || undefined, reg: /^y/i.test(r.needs_reform), x: num(r.east_m), z: num(r.south_m),
  basis: r.basis, review: r.review, comment: r.comment, ...TEXT[r.id],
}));
export const TEXT_IDS = Object.keys(TEXT);
export const byId = Object.fromEntries(FACILITIES.map(f => [f.id, f]));
for (const a of AREAS) a.items = FACILITIES.filter(f => f.area === a.id);

// Outline of each area in metres: rounded shapes around its places. Used by both the 2D plan and the 3D model.
export const FARMS = { wind1: { n: 33, cols: 8, gap: 1050 }, wind2: { n: 67, cols: 10, gap: 1150 } };
export const turbines = id => { const { n, cols, gap } = FARMS[id]; return Array.from({ length: n }, (_, i) => [(i % cols - cols / 2) * gap + (Math.floor(i / cols) % 2) * gap / 2, (Math.floor(i / cols) - n / cols / 2) * gap]); };
function hull(p) { // Andrew's monotone chain
  p = [...p].sort((a, b) => a[0] - b[0] || a[1] - b[1]); if (p.length < 3) return p;
  const half = q => { const h = []; for (const c of q) { while (h.length > 1 && (h.at(-1)[0] - h.at(-2)[0]) * (c[1] - h.at(-2)[1]) - (h.at(-1)[1] - h.at(-2)[1]) * (c[0] - h.at(-2)[0]) <= 0) h.pop(); h.push(c); } h.pop(); return h; };
  return [...half(p), ...half(p.reverse())];
}
for (const a of AREAS) {
  if (!a.items.length) continue;
  const own = f => FARMS[f.id] ? turbines(f.id).map(([x, z]) => [f.x + x, f.z + z]) : [[f.x, f.z]];
  a.shapes = a.id === 'energy' ? a.items.map(f => ({ ids: [f.id], pts: hull(own(f)) })) : [{ ids: a.items.map(f => f.id), pts: hull(a.items.flatMap(own)) }];
  const all = a.shapes.flatMap(s => s.pts), xs = all.map(p => p[0]), zs = all.map(p => p[1]);
  a.box = [Math.min(...xs) - a.pad, Math.min(...zs) - a.pad, Math.max(...xs) + a.pad, Math.max(...zs) + a.pad];
  const main = a.id === 'energy' ? byId.wind1 : null; a.x = main ? main.x : (a.box[0] + a.box[2]) / 2; a.z = main ? main.z : (a.box[1] + a.box[3]) / 2;
  a.label = a.box; if (main) { const p = a.shapes.find(s => s.ids[0] === 'wind1').pts, X = p.map(q => q[0]), Z = p.map(q => q[1]); a.label = [Math.min(...X) - a.pad, Math.min(...Z) - a.pad, Math.max(...X) + a.pad, Math.max(...Z) + a.pad]; } // name the nearest wind farm, not the whole spread
}
