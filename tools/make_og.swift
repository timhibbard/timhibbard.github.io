// Renders a 1200x630 link preview: the app icon, its name and one line. Not published (_config.yml).
// swift make_og.swift <icon.png> <title> <line> <hex accent> <out.png>
import AppKit

let a = CommandLine.arguments
guard a.count == 6, let icon = NSImage(contentsOfFile: a[1]) else { fatalError("usage") }
let (title, line, out) = (a[2], a[3], a[5])
let hex = UInt32(a[4], radix: 16)!
let accent = NSColor(red: CGFloat(hex >> 16 & 0xff) / 255, green: CGFloat(hex >> 8 & 0xff) / 255, blue: CGFloat(hex & 0xff) / 255, alpha: 1)

let w = 1200, h = 630
let rep = NSBitmapImageRep(bitmapDataPlanes: nil, pixelsWide: w, pixelsHigh: h, bitsPerSample: 8, samplesPerPixel: 4,
                           hasAlpha: true, isPlanar: false, colorSpaceName: .deviceRGB, bytesPerRow: 0, bitsPerPixel: 0)!
NSGraphicsContext.saveGraphicsState()
NSGraphicsContext.current = NSGraphicsContext(bitmapImageRep: rep)
NSColor(red: 0.96, green: 0.97, blue: 0.98, alpha: 1).setFill()
NSRect(x: 0, y: 0, width: w, height: h).fill()
accent.setFill()
NSRect(x: 0, y: 0, width: w, height: 18).fill()

let side: CGFloat = 300, iconRect = NSRect(x: 90, y: (CGFloat(h) - side) / 2 + 9, width: side, height: side)
NSGraphicsContext.current?.saveGraphicsState()
NSBezierPath(roundedRect: iconRect, xRadius: side * 0.225, yRadius: side * 0.225).addClip()
icon.draw(in: iconRect)
NSGraphicsContext.current?.restoreGraphicsState()

func rounded(_ size: CGFloat, _ weight: NSFont.Weight) -> NSFont {
    let base = NSFont.systemFont(ofSize: size, weight: weight)
    return base.fontDescriptor.withDesign(.rounded).flatMap { NSFont(descriptor: $0, size: size) } ?? base
}
let textX: CGFloat = 450, textW = CGFloat(w) - textX - 70
let para = NSMutableParagraphStyle(); para.lineBreakMode = .byWordWrapping
(title as NSString).draw(in: NSRect(x: textX, y: 330, width: textW, height: 130),
    withAttributes: [.font: rounded(92, .heavy), .foregroundColor: NSColor(red: 0.11, green: 0.14, blue: 0.19, alpha: 1)])
(line as NSString).draw(in: NSRect(x: textX, y: 170, width: textW, height: 150),
    withAttributes: [.font: NSFont.systemFont(ofSize: 40, weight: .medium), .foregroundColor: NSColor(red: 0.36, green: 0.4, blue: 0.46, alpha: 1), .paragraphStyle: para])
("busgood.com" as NSString).draw(at: NSPoint(x: textX, y: 100),
    withAttributes: [.font: NSFont.systemFont(ofSize: 30, weight: .semibold), .foregroundColor: accent])
NSGraphicsContext.restoreGraphicsState()
try! rep.representation(using: .png, properties: [:])!.write(to: URL(fileURLWithPath: out))
