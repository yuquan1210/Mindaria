import CoreGraphics
import Foundation
import ImageIO
import UniformTypeIdentifiers

// Top-left source crops, 4x canvas and bottom-centered visible rectangle.
let sprites = [
    ("pour-over-coffee", CGRect(x:275,y:342,width:709,height:609), 128,112, 74,58),
    ("tea", CGRect(x:286,y:260,width:776,height:576), 76,56, 73,54),
    ("desk-timer", CGRect(x:223,y:85,width:894,height:1058), 32,28, 28,26),
    ("desk-notebook", CGRect(x:56,y:126,width:1400,height:823), 40,28, 38,24),
    ("reading-footstool", CGRect(x:72,y:141,width:1391,height:823), 60,44, 58,37)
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
        // Remove soft glows. Tone the new accents down toward the room palette.
        let alpha = Int(rgba[i+3])
        let rgb = (0..<3).map { min(255, Int(rgba[i+$0])*255/max(1,alpha)) }
        let gray = rgb.reduce(0,+)/3
        let mix = ["pour-over-coffee", "tea"].contains(id) ? 0 : 25
        for c in 0..<3 {
            rgba[i+c] = alpha < 160 ? 0 : UInt8((rgb[c]*(100-mix)+gray*mix)/100)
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
    func gold(_ x: Int, _ y: Int) -> Bool {
        guard solid(x,y) else { return false }
        let i = (y*width+x)*4
        return Int(data[i+1]) - Int(data[i+2]) > 60
    }
    for y in 0..<height {
        for x in 0..<width {
            let i = (y*width+x)*4
            let neighbors = [solid(x-1,y), solid(x+1,y), solid(x,y-1), solid(x,y+1)]
            let inside = solid(x,y)
            let edge = neighbors.contains(!inside)
            // On the 32×28 timer, widen the sampled hand toward the ivory
            // side by one pixel. Keep the dial rim and red sector separate.
            let hand = id == "desk-timer" && (13...19).contains(x) &&
                (10...16).contains(y) && data[i+4] < 100
            if edge || hand {
                rgba[i] = 40
                rgba[i+1] = 23
                rgba[i+2] = 23
                rgba[i+3] = 255
            } else if inside && id == "tea" {
                // Keep pale ceramic highlights while separating the wood,
                // terracotta and cup contours at small display sizes.
                for c in 0..<3 {
                    let value = 140 + (Int(data[i+c])-140)*11/10
                    rgba[i+c] = UInt8(clamping: value)
                }
            } else if inside && id == "desk-notebook" && (gold(x,y) || gold(x-1,y)) {
                // Keep at least two samples across the elastic at its narrow end.
                rgba[i] = 238
                rgba[i+1] = 173
                rgba[i+2] = 66
            } else if inside && id == "reading-footstool" && data[i+2] > data[i] {
                // Separate the piping, button seams and blue upholstery.
                for c in 0..<3 {
                    let value = 145 + (Int(data[i+c])-145)*13/10
                    rgba[i+c] = UInt8(clamping: value)
                }
            }
        }
    }
    let dest = CGImageDestinationCreateWithURL(output as CFURL, UTType.png.identifier as CFString, 1, nil)!
    CGImageDestinationAddImage(dest, canvas.makeImage()!, nil)
    precondition(CGImageDestinationFinalize(dest))
}
