// Render the original vector masters at 4× with hard pixel edges.
const fs = require("node:fs");
const { Resvg } = require("@resvg/resvg-js");
for (const [id, {canvas: [w, h]}] of Object.entries(require("./scale-contract.json"))) {
    if (process.argv.length > 2 && !process.argv.slice(2).includes(id)) continue;
    const svg = fs.readFileSync(`${__dirname}/source/${id}.svg`);
    const image = new Resvg(svg, {shapeRendering: 1}).render();
    if (image.width !== w * 4 || image.height !== h * 4) throw Error(id);
    fs.writeFileSync(`dashboard/assets/${id}.png`, image.asPng());
}
