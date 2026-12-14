import CoreGraphics
import Foundation
import ImageIO
import UniformTypeIdentifiers

// Top-left source crops, 4x canvas and bottom-centered visible rectangle.
let sprites = [
    ("laundry-basket", CGRect(x:299,y:301,width:637,height:708), 96,108, 50,56),
    ("photography-kit", CGRect(x:198,y:335,width:766,height:603), 120,96, 62,49),
    ("record-player", CGRect(x:288,y:260,width:684,height:739), 148,160, 82,89),
    ("bedtime-table", CGRect(x:360,y:236,width:506,height:845), 96,160, 58,97),
    ("kitchen-prep-cart", CGRect(x:313,y:337,width:628,height:658), 140,148, 92,96)
]
let directory = URL(fileURLWithPath: #filePath).deletingLastPathComponent()
for (id, crop, width, height, w, h) in sprites {
    let input = directory.appendingPathComponent("source/\(id).png")
    let output = URL(fileURLWithPath: "dashboard/assets/\(id).png")
    let source = CGImageSourceCreateWithURL(input as CFURL, nil)!
    let image = CGImageSourceCreateImageAtIndex(source, 0, nil)!.cropping(to: crop)!
    let canvas = CGContext(data: nil, width: width, height: height, bitsPerComponent: 8,
        bytesPerRow: width * 4, space: CGColorSpace(name: CGColorSpace.sRGB)!,
        bitmapInfo: CGImageAlphaInfo.premultipliedLast.rawValue)!
    canvas.interpolationQuality = .none
    canvas.draw(image, in: CGRect(x: (width-w)/2, y: 1, width: w, height: h))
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
            if neighbors.contains(!solid(x,y)) {
                rgba[i] = 40
                rgba[i+1] = 23
                rgba[i+2] = 23
                rgba[i+3] = 255
            } else if id == "photography-kit" && solid(x,y) {
                // Snap the concentric lens highlights to a single silver rim.
                // The original rings are subpixel on a narrow DPR 1 display.
                let radius = (x-64)*(x-64) + (y-68)*(y-68)
                if radius <= 100 {
                    let glint = (60...63).contains(x) && (64...67).contains(y)
                    let color: [UInt8] = glint ? [255,250,223] :
                        radius < 36 ? [32,38,60] :
                        radius < 81 ? [238,216,176] : [40,23,23]
                    for c in 0..<3 { rgba[i+c] = color[c] }
                }
            }
        }
    }
    let dest = CGImageDestinationCreateWithURL(output as CFURL, UTType.png.identifier as CFString, 1, nil)!
    CGImageDestinationAddImage(dest, canvas.makeImage()!, nil)
    precondition(CGImageDestinationFinalize(dest))
}
