// Paddington Central in local metres. The hoarding turns at the plaza
// steps, then follows the path between Kaplan and the diagnostic centre.
const hoarding=[
  [454.9,-80.1],[448.4,-41.1],[443,-36.9],[441.32,-20.05],[447.5,-18.92],
  [446.25,-6.7],[452.78,14.41],[442.12,16.95],[456.9,23.96],[460.6,28.54],
  [463.3,34.8],[465.1,40.44],[514.2,61.66],[523.4,11.9],[526.9,5.78],[532,4.3]
];
const divider=[[545.14,-4.3],[545.8,-53.7],[550.7,-64.4]];
const mountVernon=[[515,-69.4],[493,-66.1],[482,-68.2],[471,-76.9]];
const irvine=[[560,-61.3],[567.6,-55.9],[572.6,-46.26],[580.7,-24.1],[588.4,-10.2]];
const clinic=[[590,-3.72],[551,-2.42],[534.78,3.9]];

export const works=[...hoarding,...divider,...mountVernon];
export const compound=[...divider,...irvine,...clinic];

// Follow the hoarding to the gap between the last two planters beside
// the college. Keep the complete works and compound outlines for scenery.
// The bevel at the stair return clears the pointed end of the fence.
const [tipX,tipZ]=hoarding[7];
export const siteFront=[...irvine.slice().reverse(),divider.at(-1),...mountVernon,
  ...hoarding.slice(0,4),[445.5,-19.3],[445.5,-10.5],hoarding[5],hoarding[6],
  [tipX,tipZ-.04],[tipX,tipZ+.04],...hoarding.slice(8,12),[496.4,53.97]];
