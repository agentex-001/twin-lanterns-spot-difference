// The three scenes of Twin Lanterns. Each difference is a circle in
// scene-local coordinates (one picture is 596 x 552) plus the words the
// game says when the player finds it. scene.js draws the twin picture
// by asking, for each id, whether this is the changed copy.

export const PANEL_W = 596;
export const PANEL_H = 552;

export const LEVELS = [
  {
    id: 'harbor',
    name: '1 · Harbor Dawn',
    title: 'Harbor Dawn',
    blurb: 'Fishing boats, a lighthouse, and one cat who supervises both pictures.',
    differences: [
      { id: 'sun-halo',    x: 92,  y: 84,  r: 52, label: 'the sun lost its halo' },
      { id: 'flag',        x: 512, y: 118, r: 34, label: 'the lighthouse flag changed colour' },
      { id: 'window',      x: 158, y: 264, r: 30, label: 'a cottage window went dark' },
      { id: 'birds',       x: 338, y: 92,  r: 44, label: 'one bird left the flock' },
      { id: 'sail',        x: 176, y: 408, r: 46, label: 'the big sail lost its stripe' },
      { id: 'lantern',     x: 74,  y: 466, r: 34, label: 'the dock lantern is unlit' },
      { id: 'cat',         x: 458, y: 508, r: 40, label: 'the cat lost its white patch' },
    ],
  },
  {
    id: 'market',
    name: '2 · Market Noon',
    title: 'Market Noon',
    blurb: 'Fruit stalls, bunting, and a clock that cannot agree with itself.',
    differences: [
      { id: 'awning',   x: 101, y: 256, r: 54, label: 'the first awning changed colour' },
      { id: 'balloon',  x: 486, y: 96,  r: 44, label: 'a balloon floated away' },
      { id: 'fruit',    x: 290, y: 326, r: 46, label: 'the oranges turned into lemons' },
      { id: 'bunting',  x: 300, y: 150, r: 48, label: 'one bunting flag changed colour' },
      { id: 'clock',    x: 520, y: 232, r: 40, label: 'the tower clock tells another time' },
      { id: 'dog',      x: 96,  y: 492, r: 42, label: 'the dog lost its spot' },
      { id: 'fountain', x: 452, y: 392, r: 54, label: 'the fountain jet shrank' },
    ],
  },
  {
    id: 'observatory',
    name: '3 · Observatory Night',
    title: 'Observatory Night',
    blurb: 'A telescope, a patient owl, and stars that quietly rearrange.',
    differences: [
      { id: 'moon',      x: 96,  y: 88,  r: 52, label: 'the moon gained a crater' },
      { id: 'constell',  x: 322, y: 104, r: 52, label: 'a star left the constellation' },
      { id: 'telescope', x: 448, y: 240, r: 56, label: 'the telescope tilted' },
      { id: 'cabin',     x: 150, y: 386, r: 40, label: 'the cabin window went dark' },
      { id: 'owl',       x: 524, y: 356, r: 40, label: 'the owl closed its eyes' },
      { id: 'pathlight', x: 262, y: 486, r: 36, label: 'a path lantern is unlit' },
      { id: 'comet',     x: 486, y: 78,  r: 48, label: 'the comet vanished' },
    ],
  },
];

export function levelById(id) {
  return LEVELS.find((l) => l.id === id) || LEVELS[0];
}
