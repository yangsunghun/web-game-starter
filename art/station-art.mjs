import { writeFileSync } from 'node:fs';
import { crc32, deflateSync } from 'node:zlib';

// Each drawing is a 16×16 tile. Rectangles use [x, y, width, height, color].
const colors = {
  ink: 0x070f15,
  shadow: 0x0e2028,
  water: 0x132932,
  seam: 0x24434c,
  metal: 0x37565b,
  edge: 0x53716e,
  rust: 0x905641,
  copper: 0xbb794d,
  honey: 0xe1ae61,
  cream: 0xffe2a4,
  glass: 0x2b7c78,
  mint: 0x84d5b2,
  white: 0xd4f1cb,
  wine: 0x632845,
  red: 0xc95771,
  pink: 0xff92a3,
};

const diver = (stride) => [
  [3, 3, 3, 9, 'rust'],
  [3, 4, 1, 6, 'honey'],
  [5, 2, 8, 8, 'ink'],
  [6, 1, 6, 1, 'ink'],
  [6, 2, 6, 1, 'cream'],
  [5, 3, 8, 5, 'honey'],
  [6, 8, 6, 1, 'copper'],
  [7, 4, 6, 3, 'ink'],
  [8, 4, 5, 2, 'glass'],
  [10, 4, 2, 1, 'white'],
  [5, 9, 7, 4, 'ink'],
  [6, 9, 5, 3, 'copper'],
  [7, 9, 3, 1, 'cream'],
  [11, 9, 3, 2, 'honey'],
  [13, 10, 2, 2, 'glass'],
  [14, 10, 1, 1, 'white'],
  [5, 12, 4, 3 - stride, 'ink'],
  [6, 13, 3, 2 - stride, 'metal'],
  [9, 12, 4, 2 + stride, 'ink'],
  [10, 13, 3, 1 + stride, 'metal'],
];

const hunter = (stride) => [
  [1, 3 + stride, 2, 2, 'pink'],
  [13, 3 + stride, 2, 2, 'pink'],
  [2, 5 + stride, 2, 3, 'red'],
  [12, 5 + stride, 2, 3, 'red'],
  [4, 4, 8, 8, 'ink'],
  [5, 3, 6, 8, 'wine'],
  [5, 4, 6, 2, 'red'],
  [4, 7, 8, 3, 'red'],
  [6, 7, 4, 2, 'ink'],
  [8, 7, 2, 1, 'cream'],
  [2, 10, 3, 2, 'wine'],
  [11, 10, 3, 2, 'wine'],
  [1, 12 - stride, 2, 2, 'red'],
  [13, 12 - stride, 2, 2, 'red'],
];

const patrol = (stride) => [
  [2, 5, 11, 6, 'ink'],
  [4, 4, 7, 1, 'copper'],
  [3, 5, 10, 4, 'copper'],
  [4, 5, 8, 1, 'honey'],
  [5, 6, 1, 2, 'cream'],
  [8, 6, 1, 2, 'cream'],
  [11, 6, 1, 2, 'cream'],
  [3, 9, 9, 1, 'rust'],
  [2, 10, 11, 3, 'ink'],
  [3, 10, 9, 2, 'metal'],
  [3 + stride, 11, 2, 1, 'edge'],
  [7 + stride, 11, 2, 1, 'edge'],
  [11 + stride, 11, 1, 1, 'edge'],
  [12, 3, 1, 3, 'metal'],
  [12, 2, 2, 1, 'honey'],
];

const floor = (shift) => [
  [0, 0, 16, 16, 'shadow'],
  [1, 1, 15, 15, 'water'],
  [2, 2, 2, 1, 'seam'],
  [12, 13, 2, 1, 'seam'],
  [12, 3, 1, 1, 'shadow'],
  [4 + shift, 9, 4, 1, 'shadow'],
  [8 - shift, 11, 1, 1, 'seam'],
];

const hatch = (open) => [
  [2, 1, 12, 14, 'ink'],
  [1, 3, 14, 10, 'ink'],
  [3, 2, 10, 12, 'metal'],
  [2, 4, 12, 8, 'metal'],
  [4, 3, 8, 10, open ? 'water' : 'copper'],
  [3, 5, 10, 6, open ? 'water' : 'copper'],
  [4, 5, 8, 6, 'ink'],
  [5, 4, 6, 8, open ? 'glass' : 'rust'],
  [5, 7, 6, 1, 'ink'],
  [7, 7, 2, 2, open ? 'white' : 'cream'],
  [5, 2, 1, 1, 'cream'],
  [10, 2, 1, 1, 'cream'],
  [2, 8, 1, 1, 'edge'],
  [13, 8, 1, 1, 'edge'],
  [6, 13, 4, 1, open ? 'mint' : 'red'],
];

const frames = [
  diver(0),
  diver(1),
  hunter(0),
  hunter(1),
  patrol(0),
  patrol(1),
  [
    [3, 3, 10, 10, 'ink'],
    [4, 2, 8, 12, 'ink'],
    [4, 4, 8, 8, 'glass'],
    [5, 3, 6, 2, 'mint'],
    [5, 6, 6, 4, 'ink'],
    [6, 7, 4, 2, 'white'],
    [5, 11, 6, 1, 'mint'],
    [5, 12, 1, 2, 'honey'],
    [10, 12, 1, 2, 'honey'],
  ],
  floor(0),
  floor(2),
  [
    [0, 0, 16, 16, 'ink'],
    [1, 1, 14, 13, 'metal'],
    [1, 1, 14, 2, 'edge'],
    [2, 4, 12, 8, 'seam'],
    [3, 5, 10, 6, 'water'],
    [3, 6, 10, 1, 'metal'],
    [3, 9, 10, 1, 'metal'],
    [2, 2, 1, 1, 'cream'],
    [13, 2, 1, 1, 'cream'],
    [2, 12, 1, 1, 'edge'],
    [13, 12, 1, 1, 'edge'],
    [5, 13, 6, 1, 'rust'],
  ],
  hatch(false),
  hatch(true),
  [
    ...floor(2),
    [3, 3, 10, 10, 'ink'],
    [4, 4, 8, 8, 'metal'],
    [5, 5, 6, 1, 'ink'],
    [5, 7, 6, 1, 'ink'],
    [5, 9, 6, 1, 'ink'],
    [4, 4, 1, 1, 'edge'],
    [11, 11, 1, 1, 'edge'],
  ],
];

const size = 16;
const width = size * frames.length;
const rowBytes = width * 4 + 1;
const pixels = Buffer.alloc(rowBytes * size);
frames.forEach((frame, index) => {
  for (const [left, top, rectWidth, rectHeight, color] of frame) {
    for (let y = top; y < top + rectHeight; y += 1) {
      for (let x = left; x < left + rectWidth; x += 1) {
        const offset = y * rowBytes + 1 + (index * size + x) * 4;
        pixels.writeUInt32BE(colors[color] * 256 + 255, offset);
      }
    }
  }
});

function pngChunk(type, data) {
  const payload = Buffer.concat([Buffer.from(type), data]);
  const length = Buffer.alloc(4);
  const checksum = Buffer.alloc(4);
  length.writeUInt32BE(data.length);
  checksum.writeUInt32BE(crc32(payload));
  return Buffer.concat([length, payload, checksum]);
}

const header = Buffer.alloc(13);
header.writeUInt32BE(width, 0);
header.writeUInt32BE(size, 4);
header[8] = 8;
header[9] = 6;
writeFileSync(
  new URL('../src/assets/station.png', import.meta.url),
  Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    pngChunk('IHDR', header),
    pngChunk('IDAT', deflateSync(pixels)),
    pngChunk('IEND', Buffer.alloc(0)),
  ]),
);
