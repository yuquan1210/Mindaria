import CoreGraphics
import Foundation
import ImageIO
import UniformTypeIdentifiers

// Source rectangles use top-left coordinates. Export directly to 4x pixels.
let sprites = [
    ("wall-photo", "doc/pixel-world/batches/studio-art-03/source/wall-photo.png",
        CGRect(x:534,y:330,width:468,height:371), 56,44,54,42),
    ("desk-plant", "doc/pixel-world/batches/studio-art-03/source/desk-plant.png",
        CGRect(x:639,y:333,width:237,height:353), 32,44,29,42),
    ("thread-spool-tray", "dashboard/assets/source/thread-spool-tray-src.png",
        CGRect(x:248,y:162,width:1190,height:673), 44,24,40,24),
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
    let tray = id == "thread-spool-tray"
    canvas.draw(image, in: CGRect(x:left, y:tray ? 0 : 1, width:w, height:h))
    let rgba = canvas.data!.assumingMemoryBound(to: UInt8.self)
    for i in stride(from: 0, to: width*height*4, by: 4) {
        let alpha = Int(rgba[i+3])
        for c in 0..<3 {
            let value = Int(rgba[i+c])*255/max(1,alpha)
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
            if !tray && neighbors.contains(!solid(x,y)) {
                rgba[i] = 40
                rgba[i+1] = 23
                rgba[i+2] = 23
                rgba[i+3] = 255
            }
            // Separate the two blonde wood caps from the rose thread.
            // Snap the loose strand to a short S curve inside the original rim.
            if tray && (8...37).contains(x) && (3...20).contains(y) {
                var color: [UInt8] = [55,27,20]
                if (9...25).contains(x) && (y <= 6 || y >= 17) {
                    color = y == 6 || y == 20 ? [178,105,50] : [255,219,139]
                } else if (12...22).contains(x) && (7...16).contains(y) {
                    color = x < 15 ? [255,165,174] : y == 10 || y == 14 ? [198,46,80] : [255,91,130]
                } else if (23...36).contains(x) {
                    let line = [10,10,10,11,11,12,13,13,13,12,11,10,10,10][x-23]
                    if (line...line+2).contains(y) { color = [255,127,152] }
                }
                for c in 0..<3 { rgba[i+c] = color[c] }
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
