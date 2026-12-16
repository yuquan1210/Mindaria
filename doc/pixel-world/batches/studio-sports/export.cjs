// Original vector masters in export-pixel coordinates. Snap coverage to the pixel grid.
const fs = require("node:fs");
const { Resvg } = require("@resvg/resvg-js");
const { PNG } = require("pngjs");
for (const [id, {canvas: [w,h]}] of Object.entries(require("./scale-contract.json"))) {
    if (process.argv.length > 2 && !process.argv.slice(2).includes(id)) continue;
    const svg = fs.readFileSync(`${__dirname}/source/${id}.svg`);
    const image = new Resvg(svg, {shapeRendering: 1}).render();
    if (image.width !== w*4 || image.height !== h*4) throw Error(id);
    const png = new PNG({width:image.width,height:image.height});
    png.data = image.pixels;
    fs.writeFileSync(`dashboard/assets/${id}.png`, PNG.sync.write(png));
}
