import CoreGraphics
import Foundation
import ImageIO
import UniformTypeIdentifiers

// Top-left source crops, 4x canvas and bottom-centered visible rectangle.
let sprites = [
    ("pour-over-coffee", CGRect(x:275,y:342,width:709,height:609), 128,112, 96,82),
    ("desk-timer", CGRect(x:223,y:85,width:894,height:1058), 32,28, 27,28),
    ("desk-notebook", CGRect(x:56,y:126,width:1400,height:823), 40,28, 40,24),
    ("reading-footstool", CGRect(x:72,y:141,width:1391,height:823), 60,44, 60,39)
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
    canvas.draw(image, in: CGRect(x: (width-w)/2, y: 0, width: w, height: h))
    let rgba = canvas.data!.assumingMemoryBound(to: UInt8.self)
    for i in stride(from: 0, to: width*height*4, by: 4) {
        // Remove soft glows. Tone the new accents down toward the room palette.
        let alpha = Int(rgba[i+3])
        let rgb = (0..<3).map { min(255, Int(rgba[i+$0])*255/max(1,alpha)) }
        let gray = rgb.reduce(0,+)/3
        let mix = id == "pour-over-coffee" ? 0 : 25
        for c in 0..<3 {
            rgba[i+c] = alpha < 160 ? 0 : UInt8((rgb[c]*(100-mix)+gray*mix)/100)
        }
        rgba[i+3] = alpha < 160 ? 0 : 255
    }
    let dest = CGImageDestinationCreateWithURL(output as CFURL, UTType.png.identifier as CFString, 1, nil)!
    CGImageDestinationAddImage(dest, canvas.makeImage()!, nil)
    precondition(CGImageDestinationFinalize(dest))
}
