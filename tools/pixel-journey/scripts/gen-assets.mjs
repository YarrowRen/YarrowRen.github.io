import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { Raster, palette } from './raster.mjs';
import { paint } from './landscapes.mjs';
import { candidates, connectors, items, npcs, segments, umbrella, world, yarrow } from './route.mjs';
import { drawUmbrella, drawYarrow } from './people.mjs';
import { drawCandidate, drawNpc } from './anime-people.mjs';

const base = resolve(process.argv[2] ?? '.cache/pixel-journey-source');
const json = (path, value) => writeFile(path, JSON.stringify(value, null, 2) + '\n');
const directory = async (path) => {
  const target = resolve(base, path);
  await mkdir(target, { recursive: true });
  return target;
};

const glyphs = {
  d: 'ink', s: 'slate', c: 'cobalt', a: 'azure', w: 'white', p: 'paper',
  r: 'red', v: 'wine', h: 'coral', k: 'plum', b: 'ochre', y: 'gold',
  g: 'cream', t: 'teal', m: 'mint', i: 'ice', l: 'linen', n: 'sand', o: 'amber',
};
const motifs = [
  ['.......yy.......','......y..y......','......g..y......','.......gy.......','......ddyd......',
    '.....dcccdd.....','....dccaaaad....','....dcadgcad....','....dcaggcad....','....dcadgcad....','....dcaacccd....',
    '....dcattccd....','....dcctccd.....','....dccccdd.....','.....ddddd......','................'],
  ['.....b..b.......','....bybbyb......','....blbbyb......','...blllynkb.....',
    '...blwllnkk.....','..bllldlnkb.....','.bllllllnb......','.bnylllnkb......',
    '.bbnnnbkkbt.....','..bbbbbktmt.....','......b.tmmik...','........ttmmt...',
    '.........ttmit..','..........ttmmt.','...........ttmit','............tttt'],
  ['................','................','................','......bbyb......','.....boyogb.....','..bb.byvpob.bb..',
    '.bogybyoyobbygb.','.bohobbybbobhob.','.boymbnynboyomb.','..bbynnnnnbbyb..','..byylllllyybb..','...byyllyybob...',
    '....bbbbbbob....','.....bbbbbb.....','................','................'],
  ['................','................','................','..dddddddddddd..','.dwiiwwwwwwiid.','.dwiccccccaiid.',
    '.dwiiawwaiiiid.','.dwiiaaccaiiid.','..dwiiiiiiidd...','..dwwwiiiiid....','...dwwidiid.....','...dwaacciid....',
    '....dwwiidd.....','.....ddddd......','................','................'],
  ['................','....vvvvvvvv....','...vrrhrhhrvd...','..vrgrrryrrvd...','..vrhgggyrhvd...','..vrygwgyrhvd...',
    '..vrhgwgyrhvd...','..vrrgwgyrhvd...','..vrhggryhrvd...','..vryrrrhrrvd...','..vrrrrhryrvd...','..vvvvvvvvvvd...',
    '..dplplplplld...','...dddddddddd...','................','................'],
];

const atlas = new Raster(items.frameWidth * motifs.length, items.frameHeight);
for (const [i, rows] of motifs.entries()) atlas.stamp(i * items.frameWidth, 0, rows, glyphs);
const itemDir = await directory('items');
await writeFile(resolve(itemDir, items.sprite), await atlas.encode());
await json(resolve(itemDir, 'items.json'), items);
const yarrowDir = await directory('characters/yarrow');
await json(resolve(yarrowDir, 'character.json'), yarrow);
await writeFile(resolve(yarrowDir, yarrow.sprite), await drawYarrow(yarrow).encode());
const gearDir = await directory('gear');
await json(resolve(gearDir, 'umbrella.json'), umbrella);
await writeFile(resolve(gearDir, umbrella.sprite), await drawUmbrella(umbrella).encode());
for (const config of npcs) {
  const folder = await directory('npcs/' + config.id);
  await json(resolve(folder, 'npc.json'), config);
  await writeFile(resolve(folder, config.sprite), await drawNpc(config).encode());
}
// This directory is outside the production character registry.
for (const config of candidates) {
  const folder = await directory('candidates/' + config.id);
  await json(resolve(folder, 'character.json'), config);
  await writeFile(resolve(folder, config.sprite), await drawCandidate(config).encode());
}
const layerOutputs = new Set();
for (const [pieces, type, file] of [[segments, 'segments', 'segment.json'], [connectors, 'connectors', 'connector.json']]) {
  for (const piece of pieces) {
    const target = await directory(type + '/' + piece.id);
    for (const [id, raster] of Object.entries(paint(piece, world.virtualHeight))) {
      const output = resolve(target, piece.layers[id]);
      if (layerOutputs.has(output)) continue;
      await mkdir(dirname(output), { recursive: true });
      await writeFile(output, await raster.encode());
      layerOutputs.add(output);
    }
    await json(resolve(target, file), piece);
    process.stdout.write(piece.id + ' ' + piece.width + '×' + world.virtualHeight + '\n');
  }
}
await json(resolve(base, 'world.json'), world);
process.stdout.write((layerOutputs.size + npcs.length + candidates.length + 3) + ' deterministic RGBA PNGs, ' + Object.keys(palette).length + ' mother colors. Errors: 0\n');
