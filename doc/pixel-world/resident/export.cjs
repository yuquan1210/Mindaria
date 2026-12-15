// From the repo root, with sharp 0.34.5 available on NODE_PATH.
const sharp = require('sharp');
const path = require('node:path');

async function pack() {
    const sheet = Buffer.alloc(1024 * 96 * 4);
    async function place(image, index) {
        // Copy RGBA rows directly to avoid premultiplication rounding on translucent edges.
        const {data, info} = await image.ensureAlpha().raw().toBuffer({resolveWithObject: true});
        const stride = info.width * 4;
        for (let y = 0; y < info.height; y++) {
            data.copy(sheet, (y * 1024 + index * 64) * 4, y * stride, (y + 1) * stride);
        }
    }
    await place(sharp(path.join(__dirname, 'front.png')), 0);
    // Separate the two rows, then register each pose by hair center and boot baseline.
    const tops = [[1, 1, 1, 1], [449, 450, 451, 450]];
    const centers = [[252, 656, 1085, 1518], [251, 666, 1097, 1521]];
    for (const [row, columns] of centers.entries()) {
        for (const [pose, center] of columns.entries()) {
            const frame = sharp(path.join(__dirname, 'turns.png'))
                .extract({left: center - 140, top: tops[row][pose], width: 280, height: 422})
                .resize(64, 96, {fit: 'fill'});
            await place(frame, 4 + row * 4 + pose);
            if (!row) await place(frame.flop(), 12 + pose);
        }
    }
    await sharp(sheet, {raw: {width: 1024, height: 96, channels: 4}})
        .png().toFile('dashboard/assets/resident.png');
}
pack();
