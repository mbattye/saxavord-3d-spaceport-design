// Field reports. [[key]] cites js/sources.js. {{widget}} mounts a calculator from js/widgets.js.
export const REPORTS = [
{ id: 'overview', g: 'Start here', n: 'The case in five minutes', s: 'What this is, what it assumes and what it would take.', b: `
<p class="lead">SaxaVord is the UK's only licensed vertical spaceport.[[sax60]] It has never launched a rocket. This plan asks what could stand here by 2050 if Britain decided to be serious about space.</p>
<h3>Where things stand</h3>
<ul>
<li>The licence allows up to 30 launches a year.[[caalic]] Rocket Factory Augsburg's first flight has slipped into 2027.[[ads26]]</li>
<li>In September 2026 the government said it would invest £30m, subject to due diligence. With £30m of private money it would finish all three pads, mission control and a second hangar.[[sax60]]</li>
<li>The government's 2026 strategy wants SaxaVord to become Europe's leading site for polar and Sun-synchronous launches.[[strategy]]</li>
<li>Orbex, the home-grown contender, ceased operations in February 2026.[[orbex]]</li>
</ul>
<h3>What the plan proposes</h3>
<ul>
<li><b>Small rockets on land, bigger ones at sea.</b> Lamba Ness has homes about a kilometre away. Medium vehicles go 1.4 km offshore; super-heavy goes 8 km from the nearest house.</li>
<li><b>Fuel from wind.</b> Shetland's Viking wind farm threw away 1.1 million MWh in 2025.[[viking]] A spaceport can be the customer it lacks.</li>
<li><b>Homes before hangars.</b> Unst has 644 people.[[unst]] Housing leads the build order.</li>
<li><b>An anchor tenant.</b> One medium, reusable rocket company is worth more than five small ones.</li>
</ul>
<h3>What the penny changes</h3>
<p>Move the funding slider and the island changes. At today's 0.14% share, the money covers the pads, a ground station and a modest campus by 2050. At 1%, everything on the map is open by 2045.</p>
{{growth}}
<h3>How to read the numbers</h3>
<p>Numbers with a reference come from a published source. Numbers from the calculators are worked out from physics you can check. Costs, dates, job counts and layouts for the new facilities are our concept estimates: a starting point for argument, not a forecast.</p>` },

{ id: 'fuel', g: 'Science and engineering', n: 'Making rocket fuel from wind', s: 'Methane and oxygen from seawater, air and electricity.', b: `
<p class="lead">Most new reusable rockets burn liquid methane with liquid oxygen, known as methalox. Both can be made on Unst from water, CO₂ and wind. On Mars the same process would use local ice and air.</p>
<h3>The process</h3>
<ol class="steps">
<li><b>Desalinate.</b> Reverse osmosis turns seawater into pure water. This uses very little of the energy.</li>
<li><b>Split water.</b> Electrolysis: 2H₂O → 2H₂ + O₂. This takes about 50 kWh per kilogram of hydrogen and is nearly the whole energy bill.</li>
<li><b>Get CO₂.</b> From distilleries, ship deliveries or captured from air. Each kilogram of methane needs 2.74 kg.</li>
<li><b>Make methane.</b> The Sabatier reaction: CO₂ + 4H₂ → CH₄ + 2H₂O, over a nickel catalyst at 300–400°C. It gives off heat, and half the water comes back to be split again.</li>
<li><b>Chill.</b> Methane liquefies at −162°C and oxygen at −183°C. Chilling them further makes them denser, so tanks hold more.</li>
</ol>
<h3>A useful coincidence</h3>
<p>Making 1 kg of methane this way releases 4 kg of oxygen. A methalox engine burns about 3.6 kg of oxygen with it. So the plant makes all its own oxidiser, with a little left for breathing air and fish farms, and needs no separate air-separation unit for oxygen. It still needs nitrogen for purging.</p>
{{methalox}}
<h3>What it means for the island</h3>
<p>Shetland's Viking wind farm had 1.1 million MWh go unused in 2025, more than a quarter of all the onshore wind energy Scotland wasted.[[viking]] By our sums, that alone would make the propellant for about 36 super-heavy launches, or 360 medium ones. The energy is already being thrown away.</p>
<p>Far Deck's full schedule needs more than that, so the plan's own wind farm must open first.</p>
<h3>The catch</h3>
<p>Fossil methane is much cheaper today. Statkraft has kept its Shetland hydrogen projects going but stopped developing new ones elsewhere.[[statkraft]] Green propellant makes sense here only if the power is cheap surplus wind, or if customers pay extra for low-carbon launch. The pilot plant exists to find out.</p>` },

{ id: 'habitats', g: 'Science and engineering', n: 'Habitats for the Moon and Mars', s: 'Pressure, radiation, air and water, tested in the wind of Unst.', b: `
<p class="lead">A habitat is a pressure vessel first and a building second. Most of the design follows from that.</p>
<h3>Pressure</h3>
<p>Sea-level air pushes outward on every square metre with the weight of about ten tonnes. You cannot hold that down with soil: balancing it would take around 35 m of regolith on the Moon or 15 m on Mars. So the shell must work in tension, like a balloon. That favours cylinders, domes and inflatable fabric structures with a rigid core.</p>
<h3>Radiation</h3>
<p>Two to three metres of regolith is a sensible target against cosmic rays and solar storms. It can be bagged, sintered with microwaves or bound into blocks. The habitat field has one buried module so that crews can practise building the cover with robots.</p>
<h3>Air and water</h3>
<p>One person needs about 0.84 kg of oxygen a day and breathes out about 1 kg of CO₂. The Sabatier reactor that makes rocket fuel also turns that CO₂ back into water, so life support and propellant share parts, spares and technicians.</p>
<h3>Materials to test</h3>
<ul>
<li><b>Basalt fibre and geopolymer</b> from local rock, needing little or no water</li>
<li><b>Woven Vectran or Kevlar</b> restraint layers for inflatables</li>
<li><b>Polyethylene</b> and water walls, which stop particles better than metal because they are rich in hydrogen</li>
<li><b>Dust-tolerant seals</b>, tried in salt spray and grit</li>
</ul>
<h3>Why Unst</h3>
<p>It offers real isolation, a real supply delay, wind that punishes poor seals and a stony, almost bare landscape. The same modules have a market on Earth as polar stations, offshore refuges and disaster shelters.</p>` },

{ id: 'entry', g: 'Science and engineering', n: 'Aerocapture and heat shields', s: 'Using an atmosphere as a brake, and surviving it.', b: `
<p class="lead">A spacecraft arriving at Mars is going too fast to stay. It can burn fuel to slow down, or make one careful pass through the upper atmosphere. That pass is aerocapture. It has never been done at another planet.</p>
<h3>How it works</h3>
<ol class="steps">
<li>The vehicle enters a corridor only tens of kilometres deep. Too high and it skips away; too low and it lands or burns.</li>
<li>It steers by rolling, pointing its lift up or down to correct for an atmosphere that is never quite as forecast.</li>
<li>It leaves with just the right speed to stay in orbit, sheds the hot shell, and makes a small burn to lift its low point clear of the air.</li>
</ol>
{{aero}}
<h3>Shield materials</h3>
<table class="stack"><thead><tr><th>Material</th><th>Rough limit</th><th>Best for</th></tr></thead><tbody>
<tr><td>Flexible woven silicon carbide on an inflatable</td><td>up to about 50 W/cm²</td><td>Large, light shields at Mars</td></tr>
<tr><td>Reusable ceramic tiles, ceramic composites</td><td>up to about 100 W/cm²</td><td>Boosters, returning factories</td></tr>
<tr><td>Cork and silicone ablators</td><td>up to about 200 W/cm²</td><td>Cheap capsules from low orbit</td></tr>
<tr><td>Phenolic-impregnated carbon</td><td>up to about 1,000 W/cm²</td><td>Return from the Moon or Mars</td></tr>
<tr><td>Dense 3D-woven carbon</td><td>above that</td><td>Venus, giant planets</td></tr>
</tbody></table>
<p class="note">Limits are rounded bands for orientation. Real choices also depend on pressure, shear and total heat.</p>
<h3>The business</h3>
<p>Every company that makes things in orbit has to bring them home. Space Forge, in Cardiff, is developing Pridwen, a reusable heat shield that folds out for the trip home.[[forge2]] A plasma tunnel and a suborbital range on the same island would let a team test a sample, fly it and inspect it within weeks.</p>` },

{ id: 'manufacture', g: 'Science and engineering', n: 'Making things in orbit', s: 'Semiconductors, medicines and fibre that need weightlessness.', b: `
<p class="lead">In orbit, hot fluid does not rise and heavy particles do not sink. Crystals grow slowly and evenly. For a few very valuable materials, that is worth a rocket flight.</p>
<h3>What is worth making</h3>
<ul>
<li><b>Semiconductor seed crystals.</b> Space Forge's ForgeStar-1 generated plasma at 1,000°C in orbit in December 2025.[[forge]] Seeds are brought home and grown on into wafers on the ground, so a small mass goes a long way.</li>
<li><b>Medicines.</b> Protein crystals grown in orbit can be larger and more uniform. That helps to map drug targets, and can turn an infusion into an injection.</li>
<li><b>Tissue.</b> Cells can form three-dimensional structures without a scaffold. Retina and heart tissue are early candidates.</li>
<li><b>Fluoride glass fibre.</b> ZBLAN fibre forms fewer tiny crystals in weightlessness, which could mean far lower signal loss.</li>
</ul>
<h3>The value test</h3>
<p>If launch and return cost £10,000 a kilogram, a product must be worth well above that to be made in orbit. Bulk steel never will be. Seed crystals and active drug ingredients can be. As reusable launch pushes that cost down, the list grows.</p>
<h3>What Unst adds</h3>
<p>The slow part is often on the ground: waiting for a ride, then waiting for the capsule. A frequent launch slot, a sea recovery zone, an airstrip and a customs-cleared clean room within a few kilometres could cut a year's cycle to a couple of months.</p>
<h3>What industry needs</h3>
<p>A clear route for re-entry licences, medicine regulators willing to inspect a factory they cannot visit, and tax rules that treat goods made in orbit by a UK company as made in the UK.</p>` },

{ id: 'mining', g: 'Science and engineering', n: 'Mining the Moon and asteroids', s: 'Why a piece of ancient seabed is the right place to practise.', b: `
<p class="lead">The first thing worth mining in space is water. Split it and you have rocket fuel that did not have to be lifted from Earth.</p>
<h3>Unst has the right rock</h3>
<p>Eastern Unst is an ophiolite: ocean crust and mantle thrust up onto land. On the Heogs and Nikka Vord you can walk across the boundary between crust and mantle.[[heogs]] Where seawater soaked in, the rock turned to serpentine, Mg₃Si₂O₅(OH)₄, which is 13% water by weight.</p>
<p>Many carbon-rich asteroids contain serpentine-like minerals that formed the same way. Heating them to about 600–700°C drives the water off as steam.</p>
<h3>What the testbed does</h3>
<ol class="steps">
<li>Robots excavate loose serpentinite with tools that must not push against the ground, because an asteroid has almost no gravity.</li>
<li>A solar-style furnace bakes the rock in a vacuum chamber and collects water in a cold trap.</li>
<li>Electrolysis splits the water. The dry residue is pressed into bricks for the habitat field.</li>
<li>Magnets pull out magnetite and chromite, practising how metals would be sorted.</li>
</ol>
<h3>Commercial path</h3>
<p>Nobody will sell asteroid platinum in the 2030s. The realistic order is: sell the robots to mines on Earth, sell the water extraction kit to lunar programmes, then sell propellant in orbit. The campaign's petition asked for most of the new money to go on developing space resources.[[petition]]</p>
<h3>Limits</h3>
<p>The work stays inside old quarry ground. Crussa Field, the Heogs and the Keen of Hamar are protected for plants found almost nowhere else, and they are as valuable to science as anything the robots will do.</p>` },

{ id: 'orbits', g: 'Science and engineering', n: 'What you can reach from 60.8° north', s: 'Good for polar orbits, poor for the equator.', b: `
<p class="lead">Where you launch from decides which orbits come cheaply. From Unst, the open sea to the north leads straight into the orbits used by most Earth-observation satellites.</p>
{{orbit}}
<h3>Strengths</h3>
<ul>
<li><b>An open sky.</b> SaxaVord offers direct, unrestricted headings from 330° to 030°, with no populated areas in the way.[[sxlaunch]]</li>
<li><b>Sun-synchronous orbit.</b> Satellites pass each place at the same local time every day. The heading is north-north-west, over water.</li>
<li><b>Polar orbit.</b> Full coverage of the Earth, for weather, ships, ice and defence.</li>
<li><b>High-inclination constellations</b> that serve northern Europe and the Arctic.</li>
</ul>
<h3>Weaknesses</h3>
<ul>
<li>No orbit with an inclination below 60.8° is possible without an expensive turn in space. That rules out direct flights to the ISS orbit at 51.6°.</li>
<li>The Earth's spin gives only 227 m/s here, against 408 m/s at Cape Canaveral. For polar orbits this hardly matters. For the Moon it does.</li>
<li>Geostationary satellites are better launched from near the equator.</li>
</ul>
<p>That is an honest limit on the grandest version of this plan. Super-heavy flights from Far Deck carry less than they would from Florida or Louisiana. They make sense for polar depots, large polar constellations and point-to-point cargo, and as a sovereign route that needs nobody else's permission.</p>` },

{ id: 'anchor', g: 'Industry and money', n: 'Landing an anchor launch company', s: 'Who to approach, in what order, and what to offer.', b: `
<p class="lead">Our recommendation: go after Rocket Lab first, Stoke Space second. Treat SpaceX and Blue Origin as customers for range services, not as builders.</p>
<table class="stack"><thead><tr><th>Company</th><th>Where it is now</th><th>Fit with Unst</th></tr></thead><tbody>
<tr><td><b>Rocket Lab</b> Neutron</td><td>First flight moved to 2027 after problems making its carbon-composite tanks.[[neutron]] Bought Munich's Mynaric in April 2026.[[mynaric]]</td><td>Strongest. It has a German arm set up to offer Electron and Neutron launches to Europe,[[rlde]] and we found no announced European pad.</td></tr>
<tr><td><b>Stoke Space</b> Nova</td><td>First launch from Cape Canaveral planned for 2027.[[stokewiki]] Recently raised $1bn.[[stokemoney]]</td><td>Good. Full reuse suits a remote site with few staff. Too busy to look abroad before about 2029.</td></tr>
<tr><td><b>RFA, HyImpulse, Skyrora</b></td><td>RFA has Pad Fredo.[[wiki]] HyImpulse signed in 2023[[hyimpulse]] and has since agreed to fly its SR75 suborbital rocket from here.[[sxhy]] Skyrora holds a suborbital licence.[[skyrora]]</td><td>Already here. They prove the range works, and one may grow into the anchor.</td></tr>
<tr><td><b>Blue Origin</b> New Glenn</td><td>Flies from Cape Canaveral.</td><td>Too large for any pad before Far Deck. Worth talking to about lunar systems and engines.</td></tr>
<tr><td><b>SpaceX</b> Starship</td><td>Committed $100bn to Louisiana in August 2026, with a first launch planned for 2029.[[louisiana2]]</td><td>Unlikely to build a third Starbase soon. A possible Far Deck user in the 2040s.</td></tr>
</tbody></table>
<p class="note">Naming a company here does not mean it has been approached or has agreed to anything.</p>
<h3>What each side gets</h3>
<p>The company gets a European address for customers who must launch from allied soil, a pad paid for by someone else, and empty airspace to the north. Britain gets steady launches, a skilled payroll and suppliers who follow.</p>
<h3>The offer</h3>
<ol class="steps">
<li><b>A pad ready to plug into.</b> Public money builds the platform, tanks and power. The company brings the rocket and pays per launch.</li>
<li><b>Guaranteed first customers.</b> Government commits to ten launches over five years for defence, weather and research satellites.</li>
<li><b>One licence desk, with deadlines.</b> A decision within six months for a vehicle that has already flown elsewhere.</li>
<li><b>Local strings attached.</b> Apprenticeships, open days and a community fund written into the lease.</li>
</ol>
<h3>The American question</h3>
<p>A 2020 agreement lets US rockets fly from UK spaceports as long as US technology is protected.[[tsa]] It is not blanket approval: every export still needs permission from the US authorities.[[tsa]] A new UK-US treaty on launch and re-entry licensing is being drawn up.[[strategy]] A launch site should therefore come first. Building US rockets in Britain is a harder question, and that conversation should start now.</p>` },

{ id: 'penny', g: 'Industry and money', n: 'What a penny buys', s: 'From 0.14% to 1% of public spending.', b: `
<p class="lead">Penny for Space asks for one penny in every pound of government spending to go to space.[[penny]] Today it is about 0.14 of a penny.[[relaunch]]</p>
<h3>In pounds</h3>
<p>The campaign puts one per cent at £12bn a year,[[hague]] and this model uses that figure. It is on the cautious side: the OBR expects total public spending of £1,449bn in 2026-27,[[obr]] and one per cent of that would be about £14.5bn. For comparison, the government's 2026 strategy commits £7.8bn in total up to 2030.[[tnw]]</p>
{{growth}}
<h3>How the model works</h3>
<ol class="steps">
<li>The share rises in a straight line from 2027 and reaches your chosen level in 2035.</li>
<li>Unst keeps today's level of support, about £7.5m a year, and gains 5% of all <em>new</em> space money. The other 95% goes on satellites, science, defence, ESA and sites elsewhere.</li>
<li>Private money matches public money. The current SaxaVord package is matched one to one.[[sax60]] You can raise the ratio.</li>
<li>The total unlocks facilities in a fixed order, housing and transport before heavy industry. Each also has an earliest realistic opening year.</li>
</ol>
<h3>Return on the money</h3>
<p>The UK space industry earned £18.6bn in 2022/23, with 55,550 direct jobs and a further 81,400 in the supply chain.[[size]] That is about 1.5 supplier jobs for each direct one, and it is the ratio used here for jobs beyond Unst.</p>
<h3>What it does not show</h3>
<p>Prices are held at 2026 levels. The model ignores running costs, cost overruns and the chance that a launch company fails. Big projects often cost much more than their first estimate, so treat the dates as best cases.</p>
<p>At the full penny, more money reaches Unst by 2050 than the places on the map cost to build. The rest is not allocated here. It is the margin for running costs and overruns.</p>` },

{ id: 'supply', g: 'Industry and money', n: 'Supplying and staffing the site', s: 'How rockets, fuel, food and people reach the top of Britain.', b: `
<p class="lead">Today everything reaches Unst by an overnight ship to Lerwick, roughly 80 km of road and two ferries. A spaceport launching twice a week cannot run on that.</p>
<h3>Four supply lines</h3>
<ul>
<li><b>Sea.</b> Stages, modules and steel come direct to Swinna Ness from Glasgow, Teesside, Bremen or Nigg. Barges run between the harbour, the propellant island and the offshore pads.</li>
<li><b>Air.</b> Satellites, crews and urgent spares fly to Unst Airport from Glasgow, Edinburgh and Munich.</li>
<li><b>Road.</b> Food, staff and general goods use the tunnels once they open. The council's consultants assume a tunnel to Yell by 2034 and one to Unst by 2036.[[tuntime]]</li>
<li><b>Wire and pipe.</b> Power comes ashore from the wind farm. Propellant never travels by public road.</li>
</ul>
<h3>Until the tunnels open</h3>
<p>Launch days are already a strain: before the planned first launch, the council reminded people to book Unst ferries in advance.[[shet]] The stopgap is a dedicated freight vessel, night sailings and launch-day visitor caps, so that islanders can always reach a hospital appointment.</p>
<h3>Who does the work</h3>
{{staff}}
<ul>
<li><b>Oil and gas.</b> Offshore crews know cryogenics, permits to work and helicopter rotas. As fields close, their skills carry straight over. Shetland yards already land and break up whole North Sea platforms.[[dales]]</li>
<li><b>Fishing and aquaculture.</b> Boat skippers become recovery crews.</li>
<li><b>The forces.</b> Range safety, radar and logistics.</li>
<li><b>School leavers.</b> The campus takes 60 apprentices a year, with places held for the North Isles.</li>
</ul>
<h3>Two ways to live</h3>
<p>About half the workforce would settle, in new homes. The rest would work two weeks on, two weeks off, from Lerwick, Aberdeen or Glasgow, as the oil industry does. That keeps Unst from having to absorb several thousand newcomers at once.</p>
<h3>Weather</h3>
<p>Unst is one of the windiest inhabited places in Britain. Rockets are assembled lying down, indoors, and raised only hours before launch. Schedules assume that a third of winter launch days will be lost.</p>` },

{ id: 'lessons', g: 'Industry and money', n: 'Lessons from Texas, Florida and Louisiana', s: 'What to copy and what to avoid.', b: `
<h3>Starbase, Texas: speed, and its price</h3>
<p>County officials credit SpaceX with more than $13bn for the local economy between 2024 and 2026, and more than 24,000 jobs supported.[[startax]] About 70% of its more than 4,000 workers are from the area.[[starjobs]] The figures come from the company and the county, and critics question the tax breaks.[[startax]]</p>
<p><b>Copy:</b> build the factory next to the pad, test often, hire locally. <b>Avoid:</b> letting one company become the council. Starbase is now its own city, and beach closures remain a sore point with neighbours.</p>
<h3>Cape Canaveral, Florida: shared ground</h3>
<p>Florida's Space Coast launched a record 109 orbital rockets in 2025.[[florida2]] The previous record was 93.[[florida]] Old pads are leased to new companies, and a state agency helps to pay for the work.</p>
<p><b>Copy:</b> a public body owns the range and leases pads to rivals. <b>Avoid:</b> assuming it is quick. This took 75 years and a Moon programme.</p>
<h3>Starbase, Louisiana: scale</h3>
<p>Announced in August 2026: $100bn, about 125,000 acres,[[louisiana3]] five launch complexes with two pads each, and its own methane and power plants. First launch is planned for 2029.[[louisiana2]] The state's own agency expects operations to start in 2030.[[louisiana4]] Residents worry about losing access to land and the Gulf, and about hunting and fishing.[[louisiana3]]</p>
<p><b>Copy:</b> plan fuel, power, housing and port as one project. <b>Avoid:</b> laws that take away local people's right to complain.</p>
<h3>What Unst cannot copy</h3>
<p>Land. All of Unst is about 30,000 acres, a quarter of the Louisiana site. That is why this plan goes offshore, and why its ceiling is over a hundred launches a year, not thousands.</p>` },

{ id: 'regulation', g: 'Public interest', n: 'Rules that help rockets fly', s: 'What has been fixed, and what still needs to be.', b: `
<p class="lead">Two of the problems people still raise about UK launch law have been dealt with. The next ones are about speed and scale.</p>
<h3>Already done</h3>
<ul>
<li><b>Unlimited liability.</b> The Space Industry (Indemnities) Act 2025 requires every operator licence to state a limit.[[indemnity]] The RFA and Skyrora licences set it at £10.5m.[[indemnity2]]</li>
<li><b>US rockets.</b> The Technology Safeguards Agreement, signed in 2020, lets US companies operate from UK spaceports.[[tsa]]</li>
</ul>
<h3>Five reforms this plan needs</h3>
<ol class="steps">
<li><b>Lift the launch cap by evidence.</b> Raise the 30-a-year limit in steps, as measured noise and wildlife results allow.</li>
<li><b>License vehicles once.</b> The government is already looking at simpler licences for repeat missions.[[strategy]] Go further: a rocket approved in the US or EU should get a short UK review, not a full repeat.</li>
<li><b>Write rules for offshore pads.</b> No clear route exists for a launch platform outside a land spaceport. Pad 4 and Far Deck depend on it.</li>
<li><b>Join up consents.</b> One application to cover the CAA, marine licensing, planning and heritage.</li>
<li><b>Make re-entry routine.</b> Returning capsules need booked sea and air slots, as ships and aircraft have.</li>
</ol>
<p>Switch off "Reformed rules" below the map to see what happens without these. The money keeps coming, but launches stop at 30 a year and nothing is built offshore.</p>
<h3>What must not be loosened</h3>
<p>Flight-termination rules, independent accident investigation and the summer closure for nesting birds. Public trust is what allows everything else.</p>` },

{ id: 'community', g: 'Public interest', n: 'Island and environment', s: 'What Unst gains, risks and gets to decide.', b: `
<p class="lead">Unst had 644 residents in 2022.[[unst]] SaxaVord says it employed over 85 staff in 2025.[[sxbro]] This plan could bring more than three thousand jobs. Done badly, that would swamp the place it claims to help.</p>
<h3>Commitments built into the design</h3>
<ul>
<li><b>The birds get their season.</b> No launches from mid-May to the end of June, as already agreed.[[window]] The model keeps this in every scenario.</li>
<li><b>Large rockets stay away from homes.</b> The larger the vehicle, the further offshore.</li>
<li><b>Protected ground stays protected.</b> Nothing is built in Hermaness, the Keen of Hamar or Crussa Field.</li>
<li><b>Homes come first,</b> with a third held for local people at local rents.</li>
<li><b>Old industry sites are used before new ground:</b> the RAF village, the airstrip and the quarries.</li>
</ul>
<h3>A share for the islands</h3>
<p>Shetland did this once before. In the 1970s it negotiated payments from the oil industry that still fund its care homes and leisure centres. The same idea fits here: a fee per launch, paid into a community fund that islanders control.</p>
<h3>Honest problems</h3>
<ul>
<li>Launch noise carries across water. Heavy rockets may be heard across the whole of the North Isles.</li>
<li>The harbour and seabed cables would affect a Marine Protected Area.</li>
<li>Soot and water vapour high in the atmosphere are poorly understood. Methane burns cleaner than kerosene, but not perfectly.</li>
<li>Debris falls in the Norwegian Sea, where Norway, Iceland and Faroe all have interests.</li>
</ul>
<h3>Who decides</h3>
<p>We suggest an island vote before Phase 3, when the new town and industrial sites begin. If the answer is no, the plan stops at Phase 2: a busy, modest spaceport with a few hundred jobs. That would still be a success.</p>` },

{ id: 'defence', g: 'Public interest', n: 'Defence and resilience', s: 'Why sovereign launch matters to people who dislike rockets.', b: `
<p class="lead">Britain's forces depend heavily on other countries' satellites, one of the Penny for Space campaign's main arguments.[[penny]]</p>
<h3>What Unst can offer</h3>
<ul>
<li><b>Replacement in days.</b> A satellite in storage and a rocket on standby make it less tempting to attack the ones in orbit.</li>
<li><b>Arctic coverage.</b> Polar orbits watch the waters between Greenland, Iceland and the UK on every pass.</li>
<li><b>A view of space.</b> Radar and telescopes at high latitude see most polar traffic.</li>
</ul>
<h3>Who pays</h3>
<p>The 2026 strategy joins civil and military space spending under one plan.[[tnw]] Its £85m for the National Space Operations Centre[[strategy]] shows the direction. A standing launch contract from the MOD would be the surest way to give an anchor company a reason to come.</p>
<h3>Keeping the lines clear</h3>
<p>Defence brings money and secrecy. The responsive space centre sits on the hill by the existing RAF site, away from the visitor campus, and defence launches are announced as such. A site that hides what it does will lose the island's support.</p>` },

{ id: 'tourism', g: 'Public interest', n: 'Visitors and education', s: 'A reason to come, on the days when nothing launches.', b: `
<p class="lead">Rockets are late, and weather makes them later. A visitor economy has to work on the days when nothing flies.</p>
<h3>A two-day visit</h3>
<ul>
<li><b>Day one:</b> the launch gallery, a look into mission control, and the 1941 radar station at Skaw.</li>
<li><b>Day two:</b> a drive on the crust-mantle boundary, a tour of the habitat field, and puffins at Hermaness in season.</li>
<li><b>Night:</b> the simmer dim in June, or the aurora from October to March.</li>
</ul>
<h3>Education</h3>
<ul>
<li><b>Primary:</b> pupils across the UK name and follow a small satellite built on the campus.</li>
<li><b>Secondary:</b> week-long residencies in which a class runs a sounding-rocket launch, from safety case to data.</li>
<li><b>College:</b> two-year technician apprenticeships in cryogenics, composites and range work.</li>
<li><b>University:</b> a year on site, with experiments flown on suborbital rockets.</li>
</ul>
<h3>Space tourism itself</h3>
<p>Suborbital passenger flights are possible from here, but we have left them out. They would need a very different safety case, and they are not what the island needs first. Training stays and habitat weekends are easier, safer and open to far more people.</p>
<h3>Launch days</h3>
<p>SaxaVord already offers its limited viewing passes to Unst residents first, and streams launches online for everyone else.[[sxview]] This plan keeps that order.</p>
<h3>Numbers</h3>
<p>At 40,000 visitors a year, Unst would see about 60 for each current resident. Visitor caps, coaches from the ferry and timed tickets are part of the plan from the start.</p>` },

{ id: 'risks', g: 'Public interest', n: 'What could go wrong', s: 'The strongest arguments against this plan.', b: `
<table class="stack"><thead><tr><th>Risk</th><th>Why it is real</th><th>What the plan does</th></tr></thead><tbody>
<tr><td>Nobody comes</td><td>Orbex failed,[[orbex]] and launch dates at SaxaVord keep slipping.[[ads26]]</td><td>Ground station, returns lab and test centre earn money without a single launch.</td></tr>
<tr><td>Cheap US launch wins</td><td>Large reusable rockets undercut everyone on price.</td><td>Compete on sovereignty, polar access and speed, never on price per kilogram.</td></tr>
<tr><td>Weather</td><td>Wind, fog and salt.</td><td>Indoor assembly, enclosed pads and a schedule with slack.</td></tr>
<tr><td>A serious accident</td><td>A stage burned on the pad in 2024.[[wiki]]</td><td>Distance, sea platforms, evacuation drills and independent inquiry.</td></tr>
<tr><td>Politics</td><td>Funding is set every few years. Rockets take ten.</td><td>Build in phases that are each worth having alone.</td></tr>
<tr><td>Offshore cost</td><td>No one operates a fixed offshore pad for super-heavy rockets.</td><td>Prove the idea with Pad 4 before committing to Far Deck.</td></tr>
<tr><td>Islanders say no</td><td>It is their home.</td><td>A vote before Phase 3, and a plan that works if it stops there.</td></tr>
</tbody></table>` },
];
export const reportById = Object.fromEntries(REPORTS.map(r => [r.id, r]));
