import AppKit

func rgb(_ value: Int, _ alpha: CGFloat = 1) -> NSColor {
    return NSColor(srgbRed: CGFloat((value >> 16) & 255) / 255, green: CGFloat((value >> 8) & 255) / 255, blue: CGFloat(value & 255) / 255, alpha: alpha)
}

func tile(_ x: CGFloat, _ y: CGFloat, _ w: CGFloat, _ h: CGFloat, _ color: Int, _ corner: CGFloat = 0) {
    rgb(color).setFill()
    NSBezierPath(roundedRect: NSRect(x:x,y:y,width:w,height:h),xRadius:corner,yRadius:corner).fill()
}
func poly(_ pts: [(CGFloat,CGFloat)], _ color: Int) {
    let path=NSBezierPath()
    for (index,v) in pts.enumerated(){
        let p=NSPoint(x:v.0,y:v.1)
        if index==0 {path.move(to:p)} else {path.line(to:p)}
    }
    path.close()
    rgb(color).setFill()
    path.fill()
}
func bar(_ a: (CGFloat,CGFloat), _ b: (CGFloat,CGFloat), _ width: CGFloat, _ color: Int) {
    let path=NSBezierPath()
    path.move(to:NSPoint(x:a.0,y:a.1))
    path.line(to:NSPoint(x:b.0,y:b.1))
    path.lineWidth=width
    rgb(color).setStroke()
    path.stroke()
}
func draw(){
    let dark=0x102630, cream=0xffe6aa
    let shape=NSBezierPath(roundedRect:NSRect(x:87,y:87,width:850,height:850),xRadius:191,yRadius:191)
    NSGraphicsContext.saveGraphicsState()
    let shadow=NSShadow()
    shadow.shadowOffset=NSSize(width:0,height:-13)
    shadow.shadowBlurRadius=24
    shadow.shadowColor=rgb(0x000000,0.31)
    shadow.set()
    rgb(dark).setFill();shape.fill()
    NSGraphicsContext.restoreGraphicsState()
    shape.addClip()
    NSGradient(starting:rgb(0xfbbc70),ending:rgb(0x14546e))!.draw(in:shape,angle:90)
    rgb(cream).setFill();NSBezierPath(ovalIn:NSRect(x:129,y:499,width:268,height:268)).fill()
    poly([(40,39),(40,352),(181,504),(254,439),(396,593),(639,241),(761,695),(997,373),(997,39)],0x45707b)
    poly([(40,39),(40,182),(290,436),(517,257),(680,392),(772,341),(995,541),(995,39)],0x1e4955)
    poly([(40,39),(40,181),(194,262),(289,206),(503,132),(824,186),(995,318),(995,39)],dark)
    bar((0,495),(1024,944),26,dark)
    bar((0,548),(1024,997),9,dark)
    bar((365,537),(538,743),39,dark)
    bar((618,552),(535,721),38,dark)
    bar((383,658),(670,784),55,dark)
    for (x,y) in [(418,674),(612,760)] {
        rgb(0xefaa53).setFill();NSBezierPath(ovalIn:NSRect(x:x-13,y:y-13,width:26,height:26)).fill()
    }
    tile(223,192,578,372,dark,71)
    tile(213,215,598,342,0xd5351d,57)
    tile(239,235,547,312,0xf04520,44)
    tile(229,335,568,165,cream,24)
    for k in 0..<3 {
        let x=CGFloat(253+180*k)
        tile(x,351,157,133,dark,11)
        poly([(x+5,356),(x+111,480),(x+146,480),(x+41,356)],0x254652)
    }
    tile(195,534,634,47,dark,23)
    tile(233,522,560,12,cream)
    tile(251,251,522,10,0x84261a)
    for x in [249,574]{tile(CGFloat(x),292,201,14,cream,6)}
    rgb(cream).setFill();NSBezierPath(ovalIn:NSRect(x:461,y:246,width:102,height:102)).fill()
    poly([(471,318),(507,304),(543,329),(531,299),(556,289),(523,288),(492,263),(497,289),(476,293),(496,297)],dark)
    rgb(0xffffff,0.28).setStroke();shape.lineWidth=6;shape.stroke()
}
let directory=URL(fileURLWithPath:CommandLine.arguments[1],isDirectory:true)
for size in [16,32,128,256,512] {
    for dpi in [1,2] {
        let dim=size*dpi
        let image=NSBitmapImageRep(bitmapDataPlanes:nil,pixelsWide:dim,pixelsHigh:dim,bitsPerSample:8,samplesPerPixel:4,hasAlpha:true,isPlanar:false,colorSpaceName:.deviceRGB,bytesPerRow:0,bitsPerPixel:0)!
        let context=NSGraphicsContext(bitmapImageRep:image)!
        NSGraphicsContext.saveGraphicsState()
        NSGraphicsContext.current=context
        let scale=CGFloat(dim)/1024
        context.cgContext.scaleBy(x:scale,y:scale)
        draw()
        NSGraphicsContext.restoreGraphicsState()
        let suffix=dpi==1 ? "" : "@2x"
        try image.representation(using:.png,properties:[:])!.write(to:directory.appendingPathComponent("icon_\(size)x\(size)\(suffix).png"))
    }
}
