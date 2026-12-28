# Campus terrain

The simulator uses the Environment Agency’s [1 metre LiDAR Composite Digital Terrain Model](https://environment.data.gov.uk/dataset/13787b9a-26a4-4775-8523-806d13af58fc). The playable ground is a smoothed 5 metre grid, with the Quadrangle at approximately 50.30 m above Ordnance Datum. Positive X goes east and positive Z goes south.

The mesh and the player use the same triangles. Roads, paint, paving and kerbs are split along those triangles. Ordinary buildings use a level foundation and an extended wall base. Detailed landmarks ease from local ground to a common upper-floor height. Trees, seats, vehicles and shadow positions follow the same change in height.

## Interpreting the heights

The survey is a snapshot. Construction since the survey, narrow steps and the ground under buildings can differ from the model. The bake filters isolated spikes, limits sharp changes between samples and bridges narrow railway cuttings at street level. Local meshes still define steps, entrances, underpasses, decks and the Crown Place drive. The Mount Vernon terrace is removed from the survey before applying the modelled retaining wall. The script also lists the level areas and their transitions.

For landmarks, continue building in the original local coordinates. The final scene pass applies the survey correction once. Use the public walking surface for moving objects and world coordinates for anything parked during play.

## Rebuilding the grid

The generated grid is included in the browser and offline builds. Playing needs no external elevation service. To refresh the data, use Python with NumPy, Pillow, SciPy and pyproj, plus the Node version used by the tests. From the project root, run

```sh
curl -fL 'https://environment.data.gov.uk/geoservices/datasets/13787b9a-26a4-4775-8523-806d13af58fc/wcs?service=WCS&version=2.0.1&request=GetCoverage&coverageId=13787b9a-26a4-4775-8523-806d13af58fc__Lidar_Composite_Elevation_DTM_1m&subset=E(335000,336800)&subset=N(389400,391200)&format=image/tiff' -o /tmp/liverpool-dtm.tif
python3 tools/bake-relief.py /tmp/liverpool-dtm.tif
node --import ./tests/import-map.js --test tests/relief.test.js
python3 tools/offline.py
```

The input must be the 1,800 × 1,800 north-first British National Grid tile from eastings 335000–336800 and northings 389400–391200. The script stores the correction to the existing Ashton Street and Grove Street grades in signed centimetres. Rebake after changing those profiles or the terrace outline. The source resolution and storage precision do not imply centimetre accuracy in the scene.

Contains Environment Agency information © Environment Agency 2022. Contains public sector information licensed under the [Open Government Licence v3.0](https://www.nationalarchives.gov.uk/doc/open-government-licence/version/3/).
