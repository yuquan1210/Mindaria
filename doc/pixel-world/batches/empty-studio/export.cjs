// Run from the repository root. Argument 1 is the original studio PNG at a22f9a6.
const sharp = require('sharp');
const {join} = require('node:path');
const source = name => sharp(join(__dirname, 'source', name + '.png'));
async function main() {
    const {data, info} = await sharp(process.argv[2]).raw().toBuffer({resolveWithObject: true});
    if (info.width !== 1024 || info.height !== 768 || info.channels !== 4) throw Error('Wrong baseline');
    const patch = await source('studio').resize(1024,768).raw().toBuffer();
    // Limit ImageGen changes to plaster. Carry the original trim across the old plant.
    for (let y = 34; y < 156; y++) {
        for (let x = 0; x < 1024; x++) {
            const shelf = x >= 38 && x < 212 && y >= 43 && y < 131;
            const trim = y >= 131 && ((x >= 43 && x < 101) || (x >= 176 && x < 206 && y < 145));
            const window = x >= 456 && x < 568 && y < 119;
            if (!shelf && !trim && !window) continue;
            const offset = (y * 1024 + x) * 4;
            const donor = (y * 1024 + 806 + x % 165) * 4;
            if (trim || y < 43) {
                data.copy(data, offset, donor, donor + 4);
            } else {
                // Sample clean interior plaster away from generated curtain edges.
                const sx = window ? 467 + Math.floor((x-456)*0.8) : x;
                const idx = (Math.min(y, 124)*1024 + sx)*4;
                for (let c=0; c<3; c++) {
                    data[offset+c] = Math.round(0.25*patch[idx+c] + 0.75*data[donor+c]);
                }
            }
        }
    }
    await sharp(data,{raw:info}).png().toFile('dashboard/assets/studio.png');
    const sprite = await source('wall-bookshelf').extract({left:252,top:196,width:1032,height:667})
        .resize(64, 41, {fit:'fill'}).raw().toBuffer();
    for (let i=3; i<sprite.length; i+=4) sprite[i] = sprite[i] >= 150 ? 255 : 0;
    await sharp(sprite,{raw:{width:64,height:41,channels:4}})
        .extend({top:3, bottom:0,left:0,right:0,background:'#00000000'}).png()
        .toFile('dashboard/assets/wall-bookshelf.png');
}
main().catch(error => {console.error(error); process.exitCode = 1;});
