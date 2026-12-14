import CoreGraphics
import Foundation
import ImageIO
import UniformTypeIdentifiers

// Source rectangles use top-left coordinates. Export directly to 4x pixels.
let sprites = [
    ("reading-footstool", "doc/pixel-world/batches/studio-art-01/source/reading-footstool.png",
        CGRect(x:72,y:141,width:1391,height:823), 60,44,46,29),
    ("wall-photo", "doc/pixel-world/batches/studio-art-03/source/wall-photo.png",
        CGRect(x:534,y:330,width:468,height:371), 56,44,46,36),
    ("desk-plant", "doc/pixel-world/batches/studio-art-03/source/desk-plant.png",
        CGRect(x:639,y:333,width:237,height:353), 32,44,29,42),
    ("thread-spool-tray", "doc/pixel-world/batches/studio-art-03/source/thread-spool-tray.png",
        CGRect(x:60,y:97,width:1439,height:843), 44,24,34,22),
    ("wall-map", "doc/pixel-world/option-a-prop-pilot/source/wall-map-v1.png",
        CGRect(x:266,y:253,width:843,height:652), 48,40,46,36),
    ("wall-calendar", "doc/pixel-world/batches/studio-art-03/source/wall-calendar.png",
        CGRect(x:580,y:311,width:376,height:419), 44,52,42,47)
]
for (id, path, crop, width, height, w, h) in sprites {
    if CommandLine.arguments.count > 1 && !CommandLine.arguments.contains(id) { continue }
    let input = URL(fileURLWithPath: path)
    let output = URL(fileURLWithPath: "dashboard/assets/\(id).png")
    let source = CGImageSourceCreateWithURL(input as CFURL, nil)!
    let image = CGImageSourceCreateImageAtIndex(source, 0, nil)!.cropping(to: crop)!
    let canvas = CGContext(data: nil, width: width, height: height, bitsPerComponent: 8,
        bytesPerRow: width * 4, space: CGColorSpace(name: CGColorSpace.sRGB)!,
        bitmapInfo: CGImageAlphaInfo.premultipliedLast.rawValue)!
    canvas.interpolationQuality = .none
    let left = (width-w)/2
    canvas.draw(image, in: CGRect(x:left, y:id == "thread-spool-tray" ? 0 : 1, width:w, height:h))
    let rgba = canvas.data!.assumingMemoryBound(to: UInt8.self)
    for i in stride(from: 0, to: width*height*4, by: 4) {
        let alpha = Int(rgba[i+3])
        let rgb = (0..<3).map { min(255, Int(rgba[i+$0])*255/max(1,alpha)) }
        if id == "reading-footstool" {
            // Keep Batch 01's muted palette and blue cushion contrast.
            let gray = rgb.reduce(0,+)/3
            for c in 0..<3 {
                let value = (rgb[c]*3+gray)/4
                let tone = rgb[2] > rgb[0] ? 145 + (value-145)*13/10 : value
                rgba[i+c] = alpha < 160 ? 0 : UInt8(clamping: tone)
            }
            rgba[i+3] = alpha < 160 ? 0 : 255
            continue
        }
        for c in 0..<3 {
            let value = rgb[c]
            rgba[i+c] = alpha < 160 ? 0 : UInt8(clamping: 140 + (value-140)*11/10)
        }
        rgba[i+3] = alpha < 160 ? 0 : 255
    }
    // Reserve one export pixel around the source for a continuous ink edge.
    // The desk's strokes are typically two export pixels wide. A single
    // sampled pixel often disappears at Dashboard zoom.
    let data = Array(UnsafeBufferPointer(start: rgba, count: width * height * 4))
    func solid(_ x: Int, _ y: Int) -> Bool {
        x >= 0 && x < width && y >= 0 && y < height && data[(y*width+x)*4+3] == 255
    }
    for y in 0..<height {
        for x in 0..<width {
            let i = (y*width+x)*4
            let neighbors = [solid(x-1,y), solid(x+1,y), solid(x,y-1), solid(x,y+1)]
            if neighbors.contains(!solid(x,y)) {
                rgba[i] = 40
                rgba[i+1] = 23
                rgba[i+2] = 23
                rgba[i+3] = 255
            }
            if id == "wall-calendar" && (6...37).contains(x) && (22...45).contains(y) {
                // Four columns of dates survive the low-density display.
                let dot = (2...5).contains((x-6)%8) && (1...4).contains((y-22)%6)
                let color: [UInt8] = !dot ? [255,239,209] :
                    x >= 30 ? [195,73,49] : [108,69,53]
                for c in 0..<3 { rgba[i+c] = color[c] }
            }
        }
    }
    let dest = CGImageDestinationCreateWithURL(output as CFURL, UTType.png.identifier as CFString, 1, nil)!
    CGImageDestinationAddImage(dest, canvas.makeImage()!, nil)
    precondition(CGImageDestinationFinalize(dest))
}
