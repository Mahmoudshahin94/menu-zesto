import Vision
import CoreImage
import AppKit
// Lifts the main subject out of a photo with macOS Vision (macOS 14+) and saves it as a transparent PNG
// cropped to the subject. Used by scripts/import-cups.mjs.
// usage: swift scripts/cutout.swift <in.jpg|png> <out.png>
let inURL = URL(fileURLWithPath: CommandLine.arguments[1])
let outURL = URL(fileURLWithPath: CommandLine.arguments[2])
guard let ci = CIImage(contentsOf: inURL) else { print("cannot read"); exit(1) }
let req = VNGenerateForegroundInstanceMaskRequest()
let handler = VNImageRequestHandler(ciImage: ci)
do {
  try handler.perform([req])
  guard let obs = req.results?.first else { print("no subject"); exit(2) }
  let buf = try obs.generateMaskedImage(ofInstances: obs.allInstances, from: handler, croppedToInstancesExtent: true)
  let out = CIImage(cvPixelBuffer: buf)
  let ctx = CIContext()
  try ctx.writePNGRepresentation(of: out, to: outURL, format: .RGBA8, colorSpace: CGColorSpace(name: CGColorSpace.sRGB)!)
  print("ok", Int(out.extent.width), Int(out.extent.height), "instances", obs.allInstances.count)
} catch { print("error", error); exit(3) }
