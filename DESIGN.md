# Liverpool Simulator • City-centre campus

The camera follows a student in a navy varsity jacket with an ochre backpack. A 62° field of view keeps the spire visible from the start. Daylight, a warm brick palette, slate roofs and clipped green foliage carry through from the reference photographs. The title uses Barlow Condensed in ivory and #ffcc43.

## Geography and detail

The centre of the local coordinate system is 53.4064862, −2.96705525. One unit is a metre, with east along positive X and south along positive Z. The [university campus map](https://www.liverpool.ac.uk/media/livacuk/maps/campus-map.pdf) guided coverage of the north, central and south districts. Building outlines, roads and paths use [OpenStreetMap](https://www.openstreetmap.org/copyright). The playable polygon spans about 740 m east to west and 1.2 km north to south. Within it, 81 of the 165 mapped building footprints have custom models. This count includes residences, neighbouring landmarks, individual wings and the garden pavilion. The remaining footprints use shared architectural rules. A further 398 simpler footprints provide a grey backdrop.

The [Victoria Building](https://www.openstreetmap.org/way/264213447) is the principal model. Height, clock placement, roof pitches and fenestration are visual estimates. The clock shows a fixed time. The streets use a level base, with individual walkable changes in height at entrances. Exploration is outdoors. The wider Brownlow Hill arch has an opening about 8.2 m wide. This is a design choice for the game. It has not been measured on site.

The layout follows the city-centre campus. Some mapped buildings serve several departments. Some entrances, current refurbishment details, garden planting, nameplates and street furniture are inferred. The boundary is for gameplay and does not represent legal ownership or public access rights.

## University Square and the Guild

The [Guild Walk satellite view](https://www.google.com/maps/@53.40531,-2.96559,44m/data=!3m1!1e3) and [Guild terrace photograph](https://www.liverpoolguild.org/pageassets/welcome/faqs/WW_minisite_Landing_banners6_-_FAQ-1.jpg) guided the planting islands, curved deck edges, stairs and pavement tables. The supplied street view guided the green banner, lighting and yellow furniture. Distances are estimates. In the model the bottom tread ends 4.31 m from the brick façade and the planting starts at 8.43 m. The 10.25 m lower run and 11.35 m upper run meet on a level semicircle 0.64 m above the pavement. The upper landing meets the entrance at 1.28 m.

The [satellite view of the square](https://www.google.com/maps/@53.40585,-2.96582,116m/data=!3m1!1e3), [Esri World Imagery](https://www.arcgis.com/apps/mapviewer/index.html?basemap=satellite&center=-2.96582,53.40585&level=19) and the supplied street views guided the [layout](University%20Square%20Overhead.jpg). The three curved steps follow a radius of about 31 m. Each riser reaches 13.5 cm at its highest point and tapers to meet the level route from the crossing. The curved concrete seat backs follow the flower bed, with a separate low wall beyond the line of trees. In `src/landmarks/university-square.js` the player follows the same triangles that form the paving and treads.

At [Union Brew](https://www.google.com/maps/@53.40552,-2.96623,79m/data=!3m1!1e3), the office wing turns about 23.5° from Mount Pleasant. The model leaves about 3.5 m of paving between the café screens and the kerb, with the bus shelter farther along towards Guild Reception. These dimensions are estimates from the imagery and photographs.

The Reilly Building faces the open paved square. The supplied photographs guided the bowed brick bays, the recessed upper portico, the right-hand crest and the separate frontage on Mount Pleasant. The [Historic England listing](https://historicengland.org.uk/listing/the-list/list-entry/1068368) helped identify the two brick columns, the Gilmour Hall inscription and the six round windows on the Bedford Street elevation. The dimensions, banner artwork, shop graphics and details on unphotographed walls are estimates.

The curved wall, doorway recesses and timber projection share their footprint with the minimap and collision system. Raised landings, stair treads and the ramp have individual walking surfaces. The plinths, columns and rails also have collision boundaries. The main frontage uses `src/landmarks/guild.js` and `src/landmarks/guild-art.js`.

## Quadrangle lawn

Photographs from opposite sides of the Quadrangle show three curved steps along both arcs of the lawn. The steps taper into the two paved approaches. The model uses an estimated 12 cm rise and 40 cm tread, placing the lawn, circular walk and seats 36 cm above the court.

In `src/quad-lawn.js`, the player and grass blades use the same triangles as the visible surfaces. Movement checks covered walking and running in both directions at 14 points around the lawn, both approaches to the seats, and landing jumps on the middle rear step and the grass.

## Quadrangle buildings and Brownlow Hill shops

The supplied September 2021 night views guided the bay windows, gated arch, ironwork, curved planters and paving in the daytime model. The university’s [sculpture trail](https://www.liverpool.ac.uk/victoria-gallery-and-museum/whats-on/tours/campus-art-tours/sculpture-trail/) places Phillip King’s *Red Between* between the Johnston and George Holt buildings. The angles and dimensions of the sculpture in `src/landmarks/quad-court.js` are visual estimates.

The October 2025 street views guided the Foundation Building’s recessed glazing, stone panels, shop windows, cashpoint and raised hedges. The university’s [venue directory](https://www.liverpool.ac.uk/about/our-campus/facilities/food-and-drink/venues/) helped identify Greggs, Subway and Costa. The red sign near Costa is partly obscured, so the model uses generic “mini mart” lettering. A gap in the hedge opposite Victoria Arch gives players direct access to the pavement.

Walking checks in the offline build covered both directions through Victoria Arch and Ashton Arch, along 62 metres of shop frontage and up and down the steps at the west end of Foundation. Separate checks confirmed that the sculpture and hedge block movement.

## Mount Pleasant

The supplied street views guided the relative heights and setbacks from Brownlow Hill to the Hart access road. The footprint follows the windows under the projecting Foundation floors and turns into the café courtyard on the opposite side. The signs and glass graphics are drawn in `src/landmarks/pleasant-art.js`. A single cube map captured at startup reflects the modelled buildings as the viewing angle changes. It is a fixed viewpoint, so reflected distances are approximate.

The terrain, paving and movement code share the recess outlines in `src/landmarks/mount-pleasant.js`. The Career Studio landing sits 0.335 m below the pavement. The Guild Shop is 0.59 m lower, served by five steps and a separate ramp. The eight steps at the Foundation service court descend 1.26 m. These dimensions were estimated from the views. The roadway uses the campus base level throughout.

The offline build was checked by running the road from the junction, walking the café frontage, approaching Hart, and testing the Guild Shop stairs and ramp in both directions. The entrance tests also covered the straight and curved approaches at Career Studio and the lower Foundation stairs.

## Alsop Building and Central Teaching Hub

The [umbrella walk](Alsop%20Umbrellas.jpg) follows the Student Services windows. Three rows of 25 umbrellas hang from cables between timber supports. Each canopy spans about 1.37 m across the tips, estimated from the photographs. In `src/landmarks/umbrella-walk.js`, two instanced meshes draw the double-sided fabric and the black frames. The ribs follow the eight panel seams, with braces meeting the shaft above the hooked handle.

The supplied corner photograph guided the [Alsop Building](Alsop%20Building.jpg). Its cream upper storey wraps around the corner of Brownlow Hill and University Square. The projecting window band has vertical blinds, high opening lights and a second row of glazing below. The [AccessAble photographs](https://www.accessable.co.uk/university-of-liverpool/access-guides/alsop-building) show the sheltered entrance, black door frames, patterned windows and wall plaque. The model keeps the Student Services and Career Studio graphics from the reference period. The university [announced the Career Studio move in 2023](https://news.liverpool.ac.uk/2023/09/27/career-studio-and-global-opportunities-on-the-move/).

The [bridge](Alsop%20Bridge.jpg) crosses the [mapped footway](https://www.openstreetmap.org/way/857870951) between University Square and the Augustus John. A [2018 report](https://thetab.com/2018/10/15/the-uni-has-a-brand-new-careers-studio-liverpool-51099) places the original Career Studio under this bridge. The [AccessAble approach survey](https://www.accessable.co.uk/university-of-liverpool/access-guides/alsop-building) records four 14 cm steps and a ramp with handrails on both sides. The [refurbishment photographs](https://www.frankrogers.co.uk/casestudies/university-of-liverpool-the-augustus-pub) guided the pub frontage and terrace. The span, ramp length and courtyard layout are estimates.

In `src/landmarks/alsop-passage.js`, the paving triangles also set the walking height. The ground drops 56 cm into the courtyard and returns to street level towards Peach Street. Walking and running tests covered the stairs and ramp in both directions and the route from the **Alsop Bridge** map stop to Peach Street.

The [Central Teaching Hub](Central%20Teaching%20Hub.jpg) faces the pedestrian court south of Crown Place. Its two upper halls project to different depths. The larger hall has a raked underside. The [university sculpture trail](https://www.liverpool.ac.uk/victoria-gallery-and-museum/whats-on/tours/campus-art-tours/sculpture-trail/) and its [close-up of Frederick Bushe’s Abstract Frieze](https://www.liverpool.ac.uk/media/livacuk/victoriagalleryandmuseum/websiteimagesdontdelete/Walk,2.jpg) informed the relief on either side of the doorway. The modelled panels break into smaller pieces as they approach the entrance. The lawns, paving, planting, benches, lamps and perforated sculpture follow the supplied views. The [AccessAble guide](https://www.accessable.co.uk/university-of-liverpool/access-guides/central-teaching-hub) and [campus tour photograph](https://www.liverpool.ac.uk/media/livacuk/study/self-guidedtour/tour-09-central-teaching.jpg) helped place the laboratory entrance and planted wall.

The [west approach](Teaching%20Hub%20Living%20Wall.jpg) opposite Chadwick has one [laboratory entrance](Teaching%20Hub%20Laboratory%20Entrance.jpg). The living wall covers the south face of the brick wing and the glass lobby occupies the first bay of the Labs. The [overhead view](Teaching%20Hub%20West%20Overhead.jpg) shows how the wings meet. References include [Google Maps satellite imagery](https://www.google.com/maps/@53.40505,-2.96358,20z/data=!3m1!1e3), the [university tour photograph](https://www.liverpool.ac.uk/media/livacuk/study/self-guidedtour/tour-09-central-teaching.jpg), the supplied front view and [AccessAble’s laboratory side entrance description](https://www.accessable.co.uk/university-of-liverpool/access-guides/central-teaching-hub). Glazing divisions, planting and dimensions are approximate.

The models use the mapped corners and [Esri World Imagery](https://www.arcgis.com/home/item.html?id=10df2279f9684e4a9f6a7f08febac2a9) for orientation. Dimensions, individual relief shapes, roof equipment and less visible elevations are visual estimates. The simulator draws the window graphics, textures and signs locally. Both ground outlines are shared by the map and collision system, so the player can walk beneath the upper storeys.

The offline build was tested by walking and running to both main entrances, crossing under the overhangs, and taking the Hub side ramp in both directions. The map searches for **Alsop** and **CTH** were checked in Chrome. The half-metre connectivity test reached all destinations from the Quadrangle.

## Chatham Street from the Hub to Oxford Street

The [campus map](https://www.liverpool.ac.uk/media/livacuk/maps/campus-map.pdf) identifies the buildings. The local coordinates in `src/landmarks/chatham-plan.js` follow the [track centreline](https://www.openstreetmap.org/way/857746266) south, measured from the intersection of the Hub and Chadwick entrance paths. I compared the [Physics aerial view](https://indico.ph.liv.ac.uk/event/2385/attachments/5179/7283/image.png) and [Esri World Imagery](https://www.arcgis.com/home/item.html?id=50c23e4987a44de4ab163e1baeab4a46) with the footprints and tree points. The [track photo](https://www.liverpool.ac.uk/media/livacuk/facilities-management/ulcco/IMG_3786.JPG) shows two amber lanes with grey margins, a white divider and transverse markings. The [Hub approach](https://www.liverpool.ac.uk/tulip-assets/events-images/66211ba06d916.png) shows the benches and planted edge beside the paved footway.

The [Bikiosk outline](https://www.openstreetmap.org/way/1422149746) sets the footprint of the low workshop. The [Guild cycling guide](https://www.liverpoolguild.org/opportunities/sustainability/take-action/sustainable-travel-and-transport/) helped identify its use. The 3 m roof height, timber finish, counter and workshop fittings are estimates. The [Chadwick footbridge](https://www.openstreetmap.org/way/1022827856) crosses a separate lowered court. The [canopy supplier](https://www.aandslandscape.co.uk/project/university-of-liverpool-three-entrance-canopies/) provides entrance photographs and specifies 4.7 m and 2.8 m spans with a 1.2 m projection. The [entrance guide](https://www.accessable.co.uk/university-of-liverpool/access-guides/chadwick-lecture-theatres) distinguishes the approaches.

The [Stephenson Institute](https://www.liverpool.ac.uk/renewable-energy/) photograph informed the recessed orange portal and freestanding sign. The [student support photograph](https://www.liverpool.ac.uk/media/livacuk/schoolofphysicalsciences/images/student%2Csupport%2C3-550x514.jpg) shows the blue rails and the brick plinth beside the School of Physical Sciences. The [tower view](https://sites.google.com/site/riskthinkover/directions) and [Chadwick photograph](https://www.geograph.org.uk/photo/2903369) show how the tower rises above the lower wing. Across the walk, the [Materials Innovation Factory photograph](https://times-higher-education.shorthandstories.com/industry-partnerships-are-key-to-research-that-tackles-climate-breakdown/assets/78kO5mV6wl/materials-innovation-factory-exterior-2_web-856x571.jpg) shows a glass entrance between copper-coloured walls.

The [Oliver Lodge passage](https://www.openstreetmap.org/way/24727521) separates two ground-floor collision outlines. The [access guide](https://www.accessable.co.uk/university-of-liverpool/access-guides/the-oliver-lodge-building) locates the Physics entrance. The model descends 0.86 m over 17 m, stays level for 15 m, then rises over 17 m. The grade, upper floors, plant equipment, posters, sign artwork and individual planting and seating positions are visual estimates. The [Oxford Street crossing](https://www.openstreetmap.org/way/1213884709) sits west of the walking line. The enclosed link over the road is separate from the pedestrian passage.

In Chrome, the offline build passed 15 walking checks in both directions, including the two pavements, both lanes, the bridge, the student support ramp, the passage and the marked road crossing. I also checked the camera at 11 map destinations along the route.

## Metropolitan Cathedral and Lutyens Crypt

The [Brownlow Hill staircase](Cathedral%20Steps.jpg) follows the T-shaped layout described by [Historic England](https://historicengland.org.uk/listing/the-list/list-entry/1070607). The [street photograph](https://commons.wikimedia.org/wiki/File:Liverpool_Metropolitan_Cathedral_from_Brownlow_Hill_%281%29.JPG) guided the metal rails, bollards, lamps and coloured glass. The [crypt photographs](https://commons.wikimedia.org/wiki/Category:Liverpool_Metropolitan_Cathedral_crypt) show the arched openings, raised doorways and pyramid roofs.

The [mapped perimeter](https://www.openstreetmap.org/way/44722328) and [Esri aerial imagery](https://www.arcgis.com/home/item.html?id=10df2279f9684e4a9f6a7f08febac2a9) guided the [piazza](Cathedral%20Piazza.jpg). The [north entrance photograph](https://commons.wikimedia.org/wiki/File:Liverpool_Metropolitan_Cathedral,_Mount_Pleasant,_Liverpool_%28NHLE_Code_1070607%29_%28April_2024%29_%28North_Entrance%29.jpg) shows the mosaic, canopy, timber cross and circular glass enclosure visible from the [roof terrace](Cathedral%20Terrace.jpg). The model focuses on this approach. The tread counts, heights and decorative patterns are visual estimates. The Hope Street elevation is simplified and the interiors are closed.

Each tread supplies its own walking surface. The player can cross beneath the upper flight at street level or climb from either side to the central landing. The offline build was tested by walking and running in both directions, including the steps to the outdoor altar.

## Mathematical Sciences Building

The two supplied photos guided the [University Place elevation](Maths%20Building.jpg). The upper floor spans the cycle store and footway. The dark fins, inset windows and patterned panels repeat across 30 bays. The [gateway](Maths%20Gateway.jpg) lines up with the 17th division. The screen uses thick steel shapes and slender braces inspired by John McCarthy’s 1961 work, documented in the university’s [sculpture trail](https://www.liverpool.ac.uk/victoria-gallery-and-museum/whats-on/tours/campus-art-tours/sculpture-trail/). The sign, plaque, veined stone and concrete panels are drawn locally in `maths-art.js`.

The [mapped footprint](https://www.openstreetmap.org/way/42729264), [inner block](https://www.openstreetmap.org/way/1242798802) and [Esri aerial imagery](https://www.arcgis.com/home/item.html?id=10df2279f9684e4a9f6a7f08febac2a9) guided the layout. The [AccessAble guide and photos](https://www.accessable.co.uk/university-of-liverpool/access-guides/mathematical-science-building-206) show the [covered approach](Maths%20Courtyard.jpg) and the five steps and ramp at the [rear entrance](Maths%20Peach%20Street.jpg). [Stephen Richards’ photograph](https://www.geograph.org.uk/photo/2903394) informed the taller block on Peach Street. Dimensions, screen motifs, planting and rooftop details are visual estimates. The exterior route ends at the glass doors. Use **CTH** to visit the Central Teaching Hub separately.

The offline build was checked by walking and running the courtyard, the five 16 cm risers and the ramp in both directions. The gate stops the player at the cycle store. The half-metre connectivity check reached all 128 map destinations from the Quadrangle.

## Ashton Street from Brownlow Hill

The four supplied street views guided the [museum corner](Museum%20Corner.jpg), the [crossing and banners](Ashton%20Street%20Entrance.jpg) and the [electrical engineering frontage](EEE%20Brownlow%20Hill.jpg). The university’s [visitor guide](https://vgm.liverpool.ac.uk/your-visit/accessibility/accessibility-information/) informed the [gallery entrance](Victoria%20Gallery.jpg) and Waterhouse Café signage. The gallery is an exterior model with two glazed doorways, five poster bays and a short view through the glass. The roofline, recess depths and sign spacing are visual estimates. The posters and window illustrations are drawn in code.

The crossing leads between the three exhibition signs and the [scooter parking](Green%20Scooters.jpg). All 53 parked scooters share one model and use the same green paint as the bicycle frames. Each position sets the wheel placement, contact shadow and collision outline. The street has no pedestrian characters. In tests the player crossed the road, rounded the octagonal turret, reached both gallery entrances, passed between the planting beds and followed the full length of the scooter row.

## Electrical Engineering and Electronics, Block A

The two street elevations have white ceramic bands, red window frames, outward-opening panes and a recessed ground floor. The rail and glazed parapet meet the existing approach at the corner. The further wing steps down along Brownlow Hill.

The [Ashton Street approach](EEE%20Entrance.jpg) has five 19 cm risers based on the [AccessAble entrance survey](https://www.accessable.co.uk/university-of-liverpool/access-guides/electrical-engineering-block-a). The survey photos, supplied street views and [Esri World Imagery](https://www.arcgis.com/home/item.html?id=10df2279f9684e4a9f6a7f08febac2a9) informed the projecting landing and left-hand turn of the ramp. The model uses an estimated 6.8 m of level paving between the doors and steps. The precise ramp curve, print graphics and finishes are interpretations. No reference photographs or aerial tiles are embedded in the game.

The mesh and walking surface in `src/landmarks/eee.js` share the same riser dimensions and ramp centre line. Movement tests covered all three stair lanes in both directions, the curved ramp, collisions against the rails and glass, and a jump from the 95 cm landing. The entrance remains exterior-only.

## Harold Cohen Library

The [central block](Harold%20Cohen%20Front.jpg) has seven tall windows and a solid limestone parapet. A curved iron balcony and a simplified version of Eric Kennington’s [*Learning*](https://www.liverpool.ac.uk/victoria-gallery-and-museum/whats-on/tours/campus-art-tours/sculpture-trail/) frame the middle window. Only the [projecting wings](Harold%20Cohen%20Wing.jpg) have bands of glazing beneath shallow curved metal roofs. The central parapet height of 14.42 m and the wing cornice height of 10.82 m are estimates from the photographs. The less visible north wing repeats the south wing’s glazing and signage.

The [Ashton Street steps](Harold%20Cohen%20Library.jpg) follow the curve in the supplied photograph. The [AccessAble main entrance survey](https://www.accessable.co.uk/university-of-liverpool/access-guides/harold-cohen-library) gives four 17 cm risers and locates the ramp on the left. The landing depth, stair curvature and railing positions are visual estimates. The lowest tread now projects about 5 m from the wall at the centre. The player can use all three stair lanes and the ramp to reach the glazed entrance.

## Photographs used as visual references

- [University museums](https://uolmuseums.volunteermakers.org/gallery/) and [University photograph](https://www.liverpool.ac.uk/media/livacuk/computingservices/blog/Quad-option-2.jpg) informed the spire pattern, dormers, brick bands and garden ring.
- [Alumni view](https://alumni.liv.ac.uk/media/livacuk/alumni-giving/images/CampusImage.jpg) informed the window groupings and lawn.
- [Reverse view](https://upload.wikimedia.org/wikipedia/commons/3/32/Quadrangle%2C_University_of_Liverpool_%282%29.jpg) and [Harrison Hughes](https://upload.wikimedia.org/wikipedia/commons/d/d8/Harrison_Hughes_Building_2018.jpg) informed the opposing façades.
- [University exterior view](https://online.liverpool.ac.uk/tachyon/sites/8/2022/09/Hero-image656425.jpg) informed the street side.

## First build review

The first spawn view clipped the tower. Moving the start back, raising pitch and widening the lens restored the silhouette. Increased contrast on the clock hands. Tested the local HTML in headless Chrome at 1280×800 and 1600×900, including menu, walking, running, wall collision, reset and resume. The final 1600×900 spawn check reported 43 calls, 114073 triangles, WebGL error 0 and a median of 6.2 ms over five synchronised frames. This short test is machine-specific.

## Brownlow Hill and Ashton Street expansion

The [Google map on the university directions page](https://www.liverpool.ac.uk/about/visit-us/maps/) was used for orientation. World coordinates come from the local OpenStreetMap data. [Way 1217583979](https://www.openstreetmap.org/way/1217583979) is the pedestrian passage through the Victoria Building. The game splits the collision footprint to let the player and camera pass beneath the arch. The arch through George Holt on Ashton Street is estimated from photographs. Both passages are highlighted on the minimap.

- [Brownlow Hill arch](https://qcnw-liverpool.nhs.uk/uploads/pages/26/images/image-20240216120729-2.jpeg) and [street entrance](https://upload.wikimedia.org/wikipedia/commons/b/bb/Victoria_Building%2C_University_of_Liverpool_2019.jpg) informed the turret, brick vault, piers, fencing and doorway. The interior of the vault and the lighting are inferred.
- [Foundation Building](https://upload.wikimedia.org/wikipedia/commons/4/4c/Foundation_Building%2C_University_of_Liverpool.jpg) and [western façade](https://docbrown.info/docspics/lakes/liverpool/P7208853.jpg) informed glazing and cladding. Tesco Express, Subway, Costa and Greggs are placed by mapped tenant locations. Exact frontage dimensions, signs, window displays and street furniture are interpretations.
- [Ashton and George Holt](https://intranet.csc.liv.ac.uk/~clare/projects/ashton2.jpg) informed the arch, pediment and façade. [Active Learning Laboratory](https://news.liverpool.ac.uk/2011/03/01/universitys-active-learning-lab-lights-up-for-daffodil-appeal/) informed the engineering wing. Walker and lab dimensions and daytime finishes are estimated.
- [Harold Cohen Library](https://www.liverpool.ac.uk/media/livacuk/study/self-guidedtour/tour-07-harold-cohen.jpg) and [entrance](https://www.urban-construct.co.uk/wp-content/uploads/2020/07/cohen-4.jpg) informed stonework, the terrace and glazing. [Electrical Engineering](https://upload.wikimedia.org/wikipedia/commons/9/97/Electrical_Engineering_%26_Electronics_Building%2C_University_of_Liverpool_2.jpg) informed the banded windows and white tile.
- Daylight shadows for the campus are cached. The moving character uses a separate contact shadow. Render resolution scales down during sustained slow frames. The HUD stays at native resolution.

## Checks for the second build

In Chrome the character traversed both arches in both directions and stopped at the shop wall. A second Space press in midair did not trigger another jump. Peak height was 1.07 m with a return to ground after about 0.73 s. The offline build passed 24 viewpoint checks without a WebGL error.

Two 1600 × 900 headless Chrome runs per build in the order original, updated, updated, original. Each sample used the toolkit's 30-frame GPU-synchronised benchmark. These are local measurements, not a guaranteed frame rate.

| Build | Quadrangle median frame times | Street median frame times | Time to enabled Play button |
| --- | --- | --- | --- |
| Original | 5.2 and 4.9 ms | 2.8 and 2.5 ms | 399 and 189 ms |
| Updated | 4.9 and 3.3 ms | 2.5 and 2.7 ms | 537 and 424 ms |

## City-centre expansion

The third build retains the Quad and Victoria Building. It adds glazing set back into the engineering entrances, transoms, door pulls, vestibules, masonry returns, lighting and entry signs. The street frontage has raised planted beds, seats, window displays and a cashpoint. The Brownlow Hill passage, Ashton arch and Mathematics undercroft are traversable. Doors in teaching buildings are scenery.

### Visual references by district

The images below guided the modelling. The building surfaces, glazing, signs and greenery are generated in code. Where only a front view was available, sides and rear elevations were inferred from the footprint and nearby architecture.

- On the western side, the [Veterinary School](https://alumni.liv.ac.uk/media/livacuk/alumni-giving/vet-school-city-centre-news.jpg), [Hartley Building](https://d3rcx32iafnn0o.cloudfront.net/Pictures/1024x536/3/4/4/1949344_hartleybuilding_28609.jpg) and [residences](https://www.liverpool.ac.uk/media/livacuk/accommodation/13234471_1703106309971328_229689688_o.jpg) show the mix of old and modern materials. Some older elevations may have changed during refurbishment.
- North campus includes Waterhouse, Brodie, the Digital Innovation Facility, Foresight, Sherrington, the hospital and research buildings. The [dental hospital entrance](https://www.uhliverpool.nhs.uk/application/files/thumbnails/file_manager_detail/6616/7518/0628/DentalFront_entrance.jpg), [Jane Herdman](https://commons.wikimedia.org/wiki/File:Jane_Herdman_Building_2018_01.jpg) and [Whelan](https://www.liverpool.ac.uk/victoria-gallery-and-museum/blog/2022/heritage-open-days/) informed materials and openings. The Bio Innovation Hub uses the [Accelerator building](https://www.cctech.eu/site/assets/files/1049/liverpool_accelerator_building.440x440.jpg.webp?v=1if2ua) as a visual approximation.
- For Paddington Village, the [Spine](https://upload.wikimedia.org/wikipedia/commons/7/78/The_Spine%2C_Liverpool_2.jpg) has a generated Voronoi pattern over mirrored glass. [Kaplan](https://www.kaplanpathways.com/uploads/sites/4/2023/02/student-accommodation-kaplan-living-liverpool-Li7953.jpg) informed the vertical glazing. The [Crown Place entrance](https://www.liverpool.ac.uk/media/livacuk/accommodation/Crown%2CPlace%2CEntrance.jpg) sits among folded panels and dark stair towers.
- The [Guild](https://upload.wikimedia.org/wikipedia/commons/0/01/Reilly_Building_corner.jpg), [502 Teaching Hub](https://www.liverpool.ac.uk/media/livacuk/facilities-management/ulcco/502%2COutside-1127x400.jpg), [Sports Centre](https://confest-2026.github.io/assets/images/SportCentre.jpg), [Central Teaching Hub](https://www.liverpool.ac.uk/media/livacuk/study/self-guidedtour/tour-09-central-teaching.jpg) and [Architecture extension concept](https://www.liverpool.ac.uk/media/livacuk/architecture/news-2324/New%2CBuild.jpg) guided central campus.
- The science blocks draw on [Mathematics](https://upload.wikimedia.org/wikipedia/commons/3/3d/Department_of_Mathematical_Sciences_building%2C_University_of_Liverpool.jpg), [the physics tower](https://warwick.ac.uk/fac/arts/scapvc/arthistory/research/projects/basil_spence/images/liverpooluniphysics/July_007_1024px.jpg), [Grove Street](https://www.geograph.org.uk/photo/2903337) and [the Veterinary Practice](https://www.liverpool.ac.uk/media/livacuk/redbrick/Vets%2CPractice%2CExterior%2C1%2C%282%29%2C%281%29.jpg). Hart, IT Services, the Stephenson Institute, Surface Science and the physics lecture theatre façades are more interpretive.
- Abercromby Square has a [domed pavilion](https://tulip-assets.liverpool.ac.uk/EVENT/images/8/7/22387.png), iron railings and [Georgian terraces](https://www.liverpool.ac.uk/media/livacuk/schoolofthearts/images/Abercromby%2CSquare%2Centrance.jpg). Nearby models include [Roxby](https://aesop-planning.eu/images/Head%20of%20Schools/Liverpool/Roxby%20Tower.jpg), [Eleanor Rathbone](https://www.liverpool.ac.uk/media/livacuk/computingservices/blog/Eleanor-Rathbone-building.jpg), [Chatham](https://virtual-tour.liverpool.ac.uk/wp-content/uploads/2020/08/Chatham-Building.jpg) and [Melville Grove](https://liverpool.ac.uk/media/livacuk/accommodation/Melville%2CGrove%2COutside.jpg).
- The [Yoko Ono Lennon Centre](https://brickability.co.uk/uploads/images/_636x414_fit_center-center_none/Yoko-Ono-Centre-12-of-49.jpg), [Management School](https://www.austinsmithlord.com/wp-content/uploads/2018/01/913207_N34.jpg), [School of Law and Social Justice](https://tulip-assets.liverpool.ac.uk/EVENT/images/6/8/19368.png) and [Vine Court](https://www.mbhplc.co.uk/wp-content/uploads/2024/06/Fab_ProClad_Vine-Court-Uni-of-Liverpool_Liverpool_2023_Beccy-1_web-edited-scaled.jpg) informed the southern street elevations. Some curved corners sit slightly inside their mapped collision boundaries.

### Navigation and performance

Walking speed changed from 2.4 to 3.45 m/s and running from 6.6 to 8.1 m/s. The walking cycle advances with distance, using about 1.86 m per full cycle. The jump is ballistic. The map uses the same local coordinates as the terrain and the collision grid. The highlighted routes, directory entries and fast travel positions are game aids.

New building geometry is batched by building or district and materials share textures. The trees use instances with simpler geometry in the distance. Detailed grass follows the camera. Shadows refresh after the camera moves between blocks. The renderer can reduce its resolution during sustained slow frames while the interface stays sharp.

### Checks for the city-centre build

The local HTML was tested in desktop Chrome. All 28 numbered map destinations rendered with a full third-person view and no WebGL errors. All 121 named arrivals passed position and camera checks. A flood fill on a half-metre grid with clearance samples reached each map point from the Quadrangle. This checks ground-level connectivity at sampled points. It cannot rule out every possible snag on scenery.

The Guild tests crossed 34 metres of the open square and followed the steps to Reilly, the Mount Pleasant corner door, all three reception door pairs and the Guild Shop. The shop ramp and top opening were tested separately. The character stopped at the railings and curved brickwork in the approach tests. The three Guild map views were checked by searching for each destination and pressing Enter.

The character traversed the Brownlow Hill arch in both directions on seven parallel lines between 3.12 m left and right of centre. The route through Ashton worked both ways and the Mathematics passage allowed a complete crossing. One simulated second covered 3.45 m walking or 8.1 m running. The jump reached 1.07 m and returned to the ground after a second midair key press. The eastern perimeter stopped movement while running and jumping.

In one headless Chrome run at 1440 × 900, the Play button became available after 1.4 seconds. Median GPU-synchronised times over 15 frames were 6.8 ms at the Quadrangle, 2.7 ms on Brownlow Hill, 2.7 ms in the garden, 3.8 ms near Foresight and 3.1 ms outside the Central Teaching Hub. These short measurements are specific to this computer.
