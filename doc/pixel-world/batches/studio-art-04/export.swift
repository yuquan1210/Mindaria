import CoreGraphics
import Foundation
import ImageIO
import UniformTypeIdentifiers

// Source crop measured from top left. Keep original canvases and floor contact.
let directory = URL(fileURLWithPath: #filePath).deletingLastPathComponent()
let compare = CommandLine.arguments.contains("--original-cello")
let firstPass = compare || CommandLine.arguments.contains("--thin-edges")
let previous = firstPass || CommandLine.arguments.contains("--short-neck")
let sprites = [
    ("guitar-stand", "source", CGRect(x:425, y:156, width:402, height:945), 60,144,42,99),
    ("keyboard-piano", "source", CGRect(x:221, y:404, width:813, height:547), 168,112,124,83),
    ("floor-harp", "../music-practice/source", CGRect(x:154, y:127, width:694, height:1345), 88,136,previous ? (firstPass ? 54 : 52) : 58, previous ? 104 : 116),
    ("cello-stand", compare ? "../music-practice/source" : "source",
     compare ? CGRect(x:128, y:90, width:570, height:1685)
             : CGRect(x:49, y:117, width:718, height:1743), 64,144,previous ? 42 : 38,110)
]
for (id, folder, crop, width, height, w, h) in sprites {
    let input = directory.appendingPathComponent(folder + "/" + id + ".png")
    let source = CGImageSourceCreateWithURL(input as CFURL, nil)!
    let image = CGImageSourceCreateImageAtIndex(source, 0, nil)!.cropping(to: crop)!
    let canvas = CGContext(data:nil, width:width, height:height, bitsPerComponent:8,
        bytesPerRow:width*4, space:CGColorSpace(name:CGColorSpace.sRGB)!,
        bitmapInfo:CGImageAlphaInfo.premultipliedLast.rawValue)!
    canvas.interpolationQuality = .none
    if id == "cello-stand" && !previous {
        // Match the original shoulder at 34.4% of total height. Keep the
        // pegbox compact and extend the straight neck above the shoulders.
        func strip(_ top: Int, _ rows: Int, _ offset: Int, _ scaled: Int) {
            let slice = image.cropping(to: CGRect(x:0, y:top, width:image.width, height:rows))!
            canvas.draw(slice, in:CGRect(x:(width-w)/2, y:h-offset-scaled, width:w, height:scaled))
        }
        strip(0, 365, 0, 22)
        strip(365, 104, 22, 16)
        strip(469, 1274, 38, 72)
    } else {
        canvas.draw(image, in:CGRect(x:(width-w)/2, y:0, width:w, height:h))
    }
    // Reserve a single exterior ink pixel on thin silhouettes. Leave the
    // harp's open string field and the cello's already dark body untouched.
    if !firstPass && (id == "floor-harp" || id == "cello-stand") {
        let rgba = canvas.data!.assumingMemoryBound(to: UInt8.self)
        let original = Array(UnsafeBufferPointer(start: rgba, count: width*height*4))
        for y in 1..<(height-1) {
            if id == "cello-stand" && y >= height-h+(previous ? 30 : 38) { break }
            let row = (0..<width).filter { original[4*(y*width+$0)+3] >= 128 }
            guard let left = row.first, let right = row.last else { continue }
            for x in [left-1, right+1] {
                let i = 4*(y*width+x)
                rgba[i] = 44
                rgba[i+1] = 26
                rgba[i+2] = 25
                rgba[i+3] = 255
            }
        }
    }
    let output = URL(fileURLWithPath:"dashboard/assets/" + id + ".png")
    let dest = CGImageDestinationCreateWithURL(output as CFURL, UTType.png.identifier as CFString, 1, nil)!
    CGImageDestinationAddImage(dest, canvas.makeImage()!, nil)
    precondition(CGImageDestinationFinalize(dest))
}
