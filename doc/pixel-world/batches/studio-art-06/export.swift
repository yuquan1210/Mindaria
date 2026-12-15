import CoreGraphics
import Foundation
import ImageIO
import UniformTypeIdentifiers

// Source crop measured from top left. Keep original canvases and floor contact.
let directory = URL(fileURLWithPath: #filePath).deletingLastPathComponent()
let sprites = [
    ("bookshelf", CGRect(x:235, y:166, width:692, height:1009), 104,152),
    ("plant-stand", CGRect(x:177, y:102, width:741, height:1186), 84,136),
    ("seedling-tray", CGRect(x:254, y:306, width:745, height:630), 108,92),
    ("cleaning-caddy", CGRect(x:305, y:311, width:644, height:688), 80,84),
    ("hiking-kit", CGRect(x:213, y:259, width:833, height:764), 128,116),
    ("stretching-mat", CGRect(x:228, y:414, width:798, height:463), 168,96),
    ("meditation-cushion", CGRect(x:233, y:442, width:772, height:472), 124,76),
    ("desk", CGRect(x:235, y:124, width:885, height:897), 136,140),
    ("reading-chair", CGRect(x:289, y:238, width:674, height:782), 88,100),
]
let sizes = ["seedling-tray":(68,58), "cleaning-caddy":(52,56), "hiking-kit":(70,64),
             "stretching-mat":(128,74), "meditation-cushion":(76,46)]
let original = CommandLine.arguments.contains("--original")
for (id, crop, width, height) in sprites {
    guard original || sizes[id] != nil else { continue }
    let scale = min(CGFloat(width)/crop.width, CGFloat(height)/crop.height)
    let (w,h) = original ? (Int((crop.width*scale).rounded()), Int((crop.height*scale).rounded())) : sizes[id]!
    let input = directory.appendingPathComponent("source/" + id + ".png")
    let source = CGImageSourceCreateWithURL(input as CFURL, nil)!
    let image = CGImageSourceCreateImageAtIndex(source, 0, nil)!.cropping(to: crop)!
    let canvas = CGContext(data:nil, width:width, height:height, bitsPerComponent:8,
        bytesPerRow:width*4, space:CGColorSpace(name:CGColorSpace.sRGB)!,
        bitmapInfo:CGImageAlphaInfo.premultipliedLast.rawValue)!
    canvas.interpolationQuality = original || id == "stretching-mat" ? .none : .high
    canvas.draw(image, in:CGRect(x:(width-w)/2, y:0, width:w, height:h))
    // Group small highlights in the final 4× raster, retaining the source silhouette.
    if !original && (id == "hiking-kit" || id == "cleaning-caddy") {
        let pixels = canvas.data!.assumingMemoryBound(to: UInt8.self)
        func band(_ xs: ClosedRange<Int>, _ ys: ClosedRange<Int>, _ rgb: [UInt8]) {
            for y in ys {
                for x in xs {
                    let i = 4*(width*y+x)
                    if pixels[i+3] > 245 {
                        for c in 0..<3 { pixels[i+c] = rgb[c] }
                    }
                }
            }
        }
        if id == "hiking-kit" {
            // Open collars, two lace bands and rounded toes above the dark soles.
            for x in [73,89] {
                band(x-4...x+4, 88...91, [62,39,36])
                band(x-3...x+3, 92...92, [74,45,40])
                band(x-5...x+5, 94...102, [126,73,48])
                for y in [95,99] { band(x-3...x+3, y...y+1, [232,183,118]) }
                band(x-4...x+4, 103...104, [201,139,85])
                band(x-5...x+5, 105...108, [174,108,66])
                band(x-6...x+6, 109...110, [118,70,49])
            }
        } else {
            // Separate the turquoise spray bottle from the smaller refill.
            band(29...40, 42...45, [239,159,70])
            band(32...38, 46...47, [229,132,52])
            band(33...37, 50...51, [97,174,175])
            band(32...37, 55...56, [128,210,206])
            band(30...39, 57...62, [83,172,178])
            band(31...32, 57...61, [171,226,211])
            band(46...53, 52...54, [145,119,102])
            band(44...54, 57...61, [189,183,148])
        }
    }
    let folder = original ? CommandLine.arguments.last! : "dashboard/assets"
    let output = URL(fileURLWithPath:folder).appendingPathComponent(id + ".png")
    let dest = CGImageDestinationCreateWithURL(output as CFURL, UTType.png.identifier as CFString, 1, nil)!
    CGImageDestinationAddImage(dest, canvas.makeImage()!, nil)
    precondition(CGImageDestinationFinalize(dest))
}
