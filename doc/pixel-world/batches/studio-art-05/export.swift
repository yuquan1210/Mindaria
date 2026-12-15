import CoreGraphics
import Foundation
import ImageIO
import UniformTypeIdentifiers

// Source crop measured from top left. Keep original canvases and floor contact.
let directory = URL(fileURLWithPath: #filePath).deletingLastPathComponent()
let sprites = [
    ("sketching-easel", CGRect(x:377, y:300, width:501, height:690), 112,152,76,105),
    ("watercolor-set", CGRect(x:242, y:283, width:737, height:733), 128,128,80,80),
    ("sewing-station", CGRect(x:329, y:235, width:575, height:783), 116,160,64,87),
    ("knitting-basket", CGRect(x:228, y:284, width:751, height:714), 100,96,48,53),
    ("chess-table", CGRect(x:318, y:309, width:618, height:681), 124,136,84,93),
    ("laptop-dock", CGRect(x:282, y:386, width:675, height:566), 120,100,82,69),
    ("baking-station", CGRect(x:209, y:317, width:810, height:597), 152,112,92,68),
]
for (id, crop, width, height, w, h) in sprites {
    let input = directory.appendingPathComponent("source/" + id + ".png")
    let source = CGImageSourceCreateWithURL(input as CFURL, nil)!
    let image = CGImageSourceCreateImageAtIndex(source, 0, nil)!.cropping(to: crop)!
    let canvas = CGContext(data:nil, width:width, height:height, bitsPerComponent:8,
        bytesPerRow:width*4, space:CGColorSpace(name:CGColorSpace.sRGB)!,
        bitmapInfo:CGImageAlphaInfo.premultipliedLast.rawValue)!
    canvas.interpolationQuality = id == "knitting-basket" ? .high : .none
    if id == "knitting-basket" {
        // Keep the needles and yarn at their original aspect, deepen the basket.
        let top = image.cropping(to:CGRect(x:0, y:0, width:751, height:395))!
        let base = image.cropping(to:CGRect(x:0, y:395, width:751, height:319))!
        let left = (width-w)/2
        let topHeight = Int((Double(w)*395/751).rounded())
        canvas.draw(top, in:CGRect(x:left, y:h-topHeight, width:w, height:topHeight))
        canvas.draw(base, in:CGRect(x:left, y:0, width:w, height:h-topHeight))
        // Preserve an ink rim around the yarn without filling needle gaps.
        let pixels = canvas.data!.assumingMemoryBound(to: UInt8.self)
        for y in (height-h)..<height {
            let row = (0..<width).filter { pixels[4*(y*width+$0)+3] >= 128 }
            guard let left = row.first, let right = row.last else { continue }
            // Group the tiny stitches in the hanging swatch and brighten the rim.
            for x in left...right {
                let i = 4*(y*width+x)
                if (75...89).contains(y) && (41...53).contains(x) {
                    let teal = (y-75)%8 < 5 ? [109,151,150] : [80,116,120]
                    for c in 0..<3 { pixels[i+c] = UInt8(teal[c]) }
                } else if (69...73).contains(y) && pixels[i] > 140 && pixels[i+1] > 90 {
                    pixels[i] = 250
                    pixels[i+1] = 193
                    pixels[i+2] = 123
                }
            }
            for x in [left, right] {
                let i = 4*(y*width+x)
                pixels[i] = 46
                pixels[i+1] = 27
                pixels[i+2] = 31
                pixels[i+3] = 255
            }
        }
    } else {
        canvas.draw(image, in:CGRect(x:(width-w)/2, y:0, width:w, height:h))
    }
    let output = URL(fileURLWithPath:"dashboard/assets/" + id + ".png")
    let dest = CGImageDestinationCreateWithURL(output as CFURL, UTType.png.identifier as CFString, 1, nil)!
    CGImageDestinationAddImage(dest, canvas.makeImage()!, nil)
    precondition(CGImageDestinationFinalize(dest))
}
