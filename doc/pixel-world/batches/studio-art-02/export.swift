import CoreGraphics
import Foundation
import ImageIO
import UniformTypeIdentifiers

// Top-left source crops, 4x canvas and bottom-centered visible rectangle.
// Batch 04 reuses only the player crop and its existing sleeve removal.
let playerOnly = CommandLine.arguments.contains("--compact-player")
let sprites = [
    ("laundry-basket", CGRect(x:299,y:301,width:637,height:708), 96,108, 50,56),
    ("photography-kit", CGRect(x:198,y:335,width:766,height:603), 120,96, 44,38),
    ("record-player", CGRect(x:288,y:260,width:524,height:730), 148,160, playerOnly ? 56 : 62, playerOnly ? 79 : 87),
    ("bedtime-table", CGRect(x:360,y:236,width:506,height:845), 96,160, 58,97),
    ("kitchen-prep-cart", CGRect(x:313,y:337,width:628,height:658), 140,148, 58,90)
]
let directory = URL(fileURLWithPath: #filePath).deletingLastPathComponent()
for (id, crop, width, height, w, h) in sprites where !playerOnly || id == "record-player" {
    let input = directory.appendingPathComponent("source/\(id).png")
    let output = URL(fileURLWithPath: "dashboard/assets/\(id).png")
    let source = CGImageSourceCreateWithURL(input as CFURL, nil)!
    let image = CGImageSourceCreateImageAtIndex(source, 0, nil)!.cropping(to: crop)!
    let canvas = CGContext(data: nil, width: width, height: height, bitsPerComponent: 8,
        bytesPerRow: width * 4, space: CGColorSpace(name: CGColorSpace.sRGB)!,
        bitmapInfo: CGImageAlphaInfo.premultipliedLast.rawValue)!
    canvas.interpolationQuality = .none
    let left = (width-w)/2
    if id == "photography-kit" {
        // At 14 CSS pixels the strap and prints compete with the lens.
        // Sample the body and reuse clear wood from the left edge of the stool.
        func sample(_ rect: CGRect, _ dest: CGRect) {
            canvas.draw(image.cropping(to: rect)!, in: dest)
        }
        for x in [left+3, left+w-11] {
            sample(CGRect(x:200,y:477,width:43,height:84), CGRect(x:x,y:1,width:8,height:6))
        }
        sample(CGRect(x:210,y:385,width:170,height:92), CGRect(x:left,y:6,width:w,height:7))
        sample(CGRect(x:178,y:0,width:501,height:385), CGRect(x:left+5,y:12,width:w-10,height:h-11))
    } else if id == "kitchen-prep-cart" {
        // Preserve the board and bowl proportions. Only lengthen the uprights.
        func strip(_ top: Int, _ rows: Int, _ bottom: Int, _ scaled: Int) {
            let part = image.cropping(to: CGRect(x: 0, y: top, width: image.width, height: rows))!
            canvas.draw(part, in: CGRect(x: left, y: bottom, width: w, height: scaled))
        }
        strip(0, 360, 51, 40)
        strip(361, 1, 36, 15)
        // Exclude the bowl rim from the repeated row between the rails.
        canvas.clear(CGRect(x: left+15, y: 36, width: w-30, height: 15))
        strip(360, 298, 1, 35)
    } else {
        canvas.draw(image, in: CGRect(x: left, y: 1, width: w, height: h))
    }
    let rgba = canvas.data!.assumingMemoryBound(to: UInt8.self)
    if id == "record-player" {
        // Sample the unobstructed left side for the stand behind the sleeve.
        for y in (height-h-1+54*h/87)..<height {
            for x in (left+w/2)..<(left+w) {
                let source = (y*width + 2*left+w-1-x)*4
                for c in 0..<4 { rgba[(y*width+x)*4+c] = rgba[source+c] }
            }
        }
    }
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
            if neighbors.contains(!solid(x,y)) {
                rgba[i] = 40
                rgba[i+1] = 23
                rgba[i+2] = 23
                rgba[i+3] = 255
            } else if id == "photography-kit" && solid(x,y) {
                // Snap the concentric lens highlights to a single silver rim.
                // The original rings are subpixel on a narrow DPR 1 display.
                let radius = (x-60)*(x-60) + (y-74)*(y-74)
                if radius <= 121 {
                    let glint = (56...59).contains(x) && (70...73).contains(y)
                    let color: [UInt8] = glint ? [255,250,223] :
                        radius < 34 ? [32,38,60] :
                        radius < 94 ? [255,235,188] : [40,23,23]
                    for c in 0..<3 { rgba[i+c] = color[c] }
                }
            }
        }
    }
    let dest = CGImageDestinationCreateWithURL(output as CFURL, UTType.png.identifier as CFString, 1, nil)!
    CGImageDestinationAddImage(dest, canvas.makeImage()!, nil)
    precondition(CGImageDestinationFinalize(dest))
}
