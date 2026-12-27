# SaxaVord 2050

An interactive concept for a national spaceport on Unst, Shetland. It asks what SaxaVord could become by 2050 if one penny in every pound of UK public spending went to space.

Made for the PennyForSpace project. This is a concept, not a SaxaVord Spaceport proposal, and no company named in it has endorsed it.

## What is in it

- **2D site plan** that opens first: 11 areas coloured by use, a colour key that highlights similar places, nature reserves, indicative hazard areas and an A3 print layout
- **3D model** of Unst built from real elevation data. Choose any of the 36 places on the plan to fly there. It has day, midsummer dusk and winter night, a walk mode and rocket launches
- **Guided tour** of 13 stops, from 2026 to 2050, with auto-play and read-aloud
- **16 reports** on fuel, habitats, aerocapture, manufacturing in orbit, mining, orbits, supply, staffing, regulation, funding, community, defence, tourism and risk
- **Growth model** with controls for the year, the share of public spending, private matching and regulation
- **Review page** (`review.html`) that lists every figure, assumption and claim with its source
- **Calculators** for methane fuel, aerocapture, launch heading, funding and staffing

## Run it

There is no build step. Serve the folder with any web server:

```bash
python3 -m http.server 8000
```

Then open `http://localhost:8000`. Opening `index.html` directly from disk will not work, because browsers block modules on `file://`.

## Publish it

In the repository, open Settings, then Pages. Choose "Deploy from a branch", then `main` and `/ (root)`. All paths are relative, so it also works on a custom domain.

## Review it and change it

Open `review.html` to see every figure, assumption and claim in one place, with its source and a link for comments. The two spreadsheets in `data/` have `review` and `comment` columns for recording what the group agrees.

After an edit, this finds broken rows, missing sources and tour stops set too early, and prints the headline results. It needs [Node.js](https://nodejs.org) 22 or later.

```bash
node tools/check.mjs
```

You can also edit the spreadsheets on GitHub. The site updates a few minutes after you save, and `review.html` shows any errors at the top.

In `data/places.csv`, row order is build order. Keep each `id` as it is, because the text and the 3D shape are matched to it. Adding a new place also needs text in `js/facilities.js` and a shape in `js/builders.js`.


| To change | Edit |
|---|---|
| Costs, jobs, opening years, positions, build order | `data/places.csv` |
| Funding and launch assumptions | `data/assumptions.csv` |
| Descriptions of places, areas and their colours | `js/facilities.js` |
| Reports | `js/reports.js` |
| References | `js/sources.js` |
| How the growth model works | `js/model.js` |
| Tour stops | `js/tour.js` |
| 3D shapes | `js/builders.js`, `js/rockets.js` |
| Which sources count as checked | `js/check.js` |
| Colours and layout | `css/style.css` |

Positions are in metres east (`x`) and south (`z`) of 60.80° N, 0.80° W. You can link straight to a page with, for example, `#report-fuel`, `#area-airport`, `#cat-launch`, `#place-pad4`, `#model` or `#tour`.

`tools/bake_terrain.py` made the files in `data/` and the ground images. You only need it to rebuild the landscape.

## How far to trust it

- **Real:** terrain, coastline, roads, buildings, lochs and nature reserves.
- **Published facts:** numbered references in the reports. Each was compared with the page it links to in December 2026, except two campaign figures behind a paywall: £12bn a year for one per cent, and 0.14% spent today. The third entry of each line in `js/sources.js` records this. Leave it out when you add a source, and put `'checked'` once you have compared every sentence that cites it. Look again before quoting one in public.
- **Calculated:** fuel, orbit, heating and shielding figures, from standard equations.
- **Our estimates:** every new facility, cost, date, job count and hazard circle.

## Credits

- Map data © OpenStreetMap contributors, available under the Open Database Licence, through the Overture Maps Foundation
- Elevation: Terrain Tiles on AWS, from Mapzen and its data providers
- 3D engine: [three.js](https://threejs.org), MIT licence, in `vendor/`
- Typefaces: Familjen Grotesk and Source Sans 3, SIL Open Font License
