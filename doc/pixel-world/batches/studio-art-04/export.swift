import CoreGraphics
import Foundation
import ImageIO
import UniformTypeIdentifiers

// Original alpha >= 96 crop. Sample directly into the existing 4x canvas.
let directory = URL(fileURLWithPath: #filePath).deletingLastPathComponent()
let input = directory.appendingPathComponent("source/guitar-stand.png")
let source = CGImageSourceCreateWithURL(input as CFURL, nil)!
let image = CGImageSourceCreateImageAtIndex(source, 0, nil)!
    .cropping(to: CGRect(x:425, y:156, width:402, height:945))!
let canvas = CGContext(data:nil, width:60, height:144, bitsPerComponent:8,
    bytesPerRow:240, space:CGColorSpace(name:CGColorSpace.sRGB)!,
    bitmapInfo:CGImageAlphaInfo.premultipliedLast.rawValue)!
canvas.interpolationQuality = .none
canvas.draw(image, in:CGRect(x:9, y:0, width:42, height:99))
let output = URL(fileURLWithPath:"dashboard/assets/guitar-stand.png")
let dest = CGImageDestinationCreateWithURL(output as CFURL, UTType.png.identifier as CFString, 1, nil)!
CGImageDestinationAddImage(dest, canvas.makeImage()!, nil)
precondition(CGImageDestinationFinalize(dest))
