# SaxaVord 2050

An interactive concept for a national spaceport on Unst, Shetland. It asks what SaxaVord could become by 2050 if one penny in every pound of UK public spending went to space.

Made for the PennyForSpace project. This is a concept, not a SaxaVord Spaceport proposal, and no company named in it has endorsed it.

## What is in it

- **3D model** of Unst built from real elevation data, with 36 places, day, midsummer dusk and winter night, a walk mode and rocket launches
- **2D site plan** drawn as a nautical chart, with nature reserves, indicative hazard areas and an A3 print layout
- **Guided tour** of 13 stops, from 2026 to 2050, with auto-play and read-aloud
- **16 reports** on fuel, habitats, aerocapture, manufacturing in orbit, mining, orbits, supply, staffing, regulation, funding, community, defence, tourism and risk
- **Growth model** with controls for the year, the share of public spending, private matching and regulation
- **Calculators** for methane fuel, aerocapture, launch heading, funding and staffing

## Run it

There is no build step. Serve the folder with any web server:

```bash
python3 -m http.server 8000
```

Then open `http://localhost:8000`. Opening `index.html` directly from disk will not work, because browsers block modules on `file://`.

## Publish it

In the repository, open Settings, then Pages. Choose "Deploy from a branch", then `main` and `/ (root)`. All paths are relative, so it also works on a custom domain.

## Change it

| To change | Edit |
|---|---|
| Places, costs, jobs, opening years, positions | `js/facilities.js` |
| Reports | `js/reports.js` |
| References | `js/sources.js` |
| Funding and launch assumptions | `js/model.js` |
| Tour stops | `js/tour.js` |
| 3D shapes | `js/builders.js`, `js/rockets.js` |
| Colours and layout | `css/style.css` |

Positions are in metres east (`x`) and south (`z`) of 60.80° N, 0.80° W. You can link straight to a page with, for example, `#report-fuel`, `#place-pad4`, `#plan` or `#tour`.

`tools/bake_terrain.py` made the files in `data/` and the ground images. You only need it to rebuild the landscape.

## How far to trust it

- **Real:** terrain, coastline, roads, buildings, lochs and nature reserves.
- **Published facts:** numbered references in the reports. Facts from SaxaVord, GOV.UK, the CAA and Shetland News were checked against the original pages in December 2026. Most of the others were seen only as search extracts. Check the original before quoting one in public.
- **Calculated:** fuel, orbit, heating and shielding figures, from standard equations.
- **Our estimates:** every new facility, cost, date, job count and hazard circle.

## Credits

- Map data © OpenStreetMap contributors, available under the Open Database Licence, through the Overture Maps Foundation
- Elevation: Terrain Tiles on AWS, from Mapzen and its data providers
- 3D engine: [three.js](https://threejs.org), MIT licence, in `vendor/`
- Typefaces: Familjen Grotesk and Source Sans 3, SIL Open Font License
