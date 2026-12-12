import * as T from 'three';
import { H, seeded, TAU, V, vec, XYZ } from '../math';

export type Root = T.Object3D;
export type Pigment = string | number | T.Color;
export type Paint = Pigment | T.Material;
export type Brush = CanvasRenderingContext2D;
export const ink = '#19252d',
  ivory = '#ffebc4',
  vermilion = '#c43e29',
  brass = '#d39a52',
  wood = '#81432a';
export const tint = (c: Pigment, f: number) => new T.Color(c).multiplyScalar(f);
export const group = (p: Root, x = 0, y = 0, z = 0, ry = 0) => {
  const g = new T.Group();
  g.position.set(x, y, z);
  g.rotation.y = ry;
  p.add(g);
  return g;
};
export function loose<T extends Root>(o: T): T {
  o.userData.move = true;
  return o;
}
export function print(
  c: Brush,
  s: string,
  x: number,
  y: number,
  size: number,
  color = ink,
  family = 'Barlow Condensed',
  weight = 800,
  align: CanvasTextAlign = 'center',
) {
  c.fillStyle = color;
  c.textAlign = align;
  c.textBaseline = 'middle';
  c.font = weight + ' ' + size + 'px "' + family + '"';
  c.fillText(s, x, y);
}
export function line(c: Brush, x1: number, y1: number, x2: number, y2: number, color: string, w = 1) {
  c.strokeStyle = color;
  c.lineWidth = w;
  c.beginPath();
  c.moveTo(x1, y1);
  c.lineTo(x2, y2);
  c.stroke();
}
export function patina(c: Brush, w: number, h: number, n = 2600) {
  const r = seeded(87);
  for (let i = 0; i < n; i++) {
    c.fillStyle = i % 3 ? 'rgba(26,12,16,0.07)' : 'rgba(252,237,197,0.11)';
    c.fillRect(r(0, w), r(0, h), r(0.3, 4), r(0.4, 2));
  }
}
export function swallow(c: Brush, x: number, y: number, r: number, color: string) {
  c.save();
  c.translate(x, y);
  c.scale(r / 100, r / 100);
  c.fillStyle = color;
  c.beginPath();
  c.moveTo(-100, -45);
  c.quadraticCurveTo(-40, -39, -9, -18);
  c.lineTo(5, -16);
  c.quadraticCurveTo(32, -55, 79, -78);
  c.quadraticCurveTo(65, -45, 42, -19);
  c.lineTo(21, -3);
  c.quadraticCurveTo(34, -5, 40, 4);
  c.lineTo(64, 10);
  c.lineTo(38, 13);
  c.quadraticCurveTo(18, 30, -25, 19);
  c.lineTo(-67, 53);
  c.lineTo(-50, 18);
  c.lineTo(-95, 11);
  c.lineTo(-38, 6);
  c.quadraticCurveTo(-80, -9, -100, -45);
  c.fill();
  c.restore();
}
export function geometry(positions: number[], indices?: number[], colors?: number[]) {
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
  if (indices) g.setIndex(indices);
  if (colors) g.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
  g.computeVertexNormals();
  return g;
}
export class Atelier {
  private geo = new Map<string, T.BufferGeometry>();
  private mats = new Map<string, T.Material>();
  private textures = new Map<string, T.CanvasTexture>();
  private lit = new T.MeshLambertMaterial({ vertexColors: true });
  private flat = new T.MeshBasicMaterial({ vertexColors: true });
  private unique = 0;
  constructor() {
    // A little dry pigment breaks up large walls without visibly tiling a bitmap.
    this.lit.onBeforeCompile = (sh) => {
      sh.vertexShader =
        'varying vec3 paperP;\n' +
        sh.vertexShader.replace(
          '#include <project_vertex>',
          `
        paperP=(modelMatrix*vec4(transformed,1.)).xyz;
        #include <project_vertex>`,
        );
      sh.fragmentShader =
        `varying vec3 paperP;
      float fleck(vec3 v){v=fract(v*vec3(.1031,.103,.0973));v+=dot(v,v.zyx+33.33);return fract((v.x+v.y)*v.z);}
      float wash(vec3 p){
        vec3 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
        return mix(mix(mix(fleck(i),fleck(i+vec3(1,0,0)),f.x),
         mix(fleck(i+vec3(0,1,0)),fleck(i+vec3(1,1,0)),f.x),f.y),
         mix(mix(fleck(i+vec3(0,0,1)),fleck(i+vec3(1,0,1)),f.x),
         mix(fleck(i+vec3(0,1,1)),fleck(i+1.),f.x),f.y),f.z);
      }
      ` +
        sh.fragmentShader.replace(
          '#include <color_fragment>',
          `
      #include <color_fragment>
      vec3 p=paperP;
      float a=wash(p*vec3(1.7,.8,1.7));
      float b=wash(p*vec3(6.,21.,6.)+a);
      diffuseColor.rgb*=.888+.125*a+.096*b;
      `,
        );
    };
  }
  private useGeo(key: string, create: () => T.BufferGeometry) {
    if (!this.geo.has(key)) this.geo.set(key, create());
    return this.geo.get(key)!;
  }
  material(p: Paint, basic = false): T.Material {
    if (p instanceof T.Material) return p;
    const c = p instanceof T.Color ? p : new T.Color(p);
    const key = (basic ? 'u' : 'l') + c.getHexString();
    if (!this.mats.has(key)) {
      const m = basic ? new T.MeshBasicMaterial({ color: c }) : new T.MeshLambertMaterial({ color: c });
      m.userData.pigment = basic ? 'u' : 'l';
      this.mats.set(key, m);
    }
    return this.mats.get(key)!;
  }
  light(c: Pigment) {
    return this.material(c, true);
  }
  glass(c: Pigment, opacity = 0.25) {
    const key = 'g' + new T.Color(c).getHexString() + opacity;
    if (!this.mats.has(key))
      this.mats.set(
        key,
        new T.MeshBasicMaterial({ color: c, transparent: true, opacity, depthWrite: false, side: T.DoubleSide }),
      );
    return this.mats.get(key)!;
  }
  mesh(p: Root, geo: T.BufferGeometry, paint: Paint, x = 0, y = 0, z = 0) {
    const mat = this.material(paint);
    const m = new T.Mesh(geo, mat);
    m.position.set(x, y, z);
    m.castShadow = m.receiveShadow = mat.userData.pigment !== 'u' && !mat.transparent;
    p.add(m);
    return m;
  }
  box(p: Root, x: number, y: number, z: number, w: number, h: number, d: number, c: Paint, ry = 0) {
    const m = this.mesh(
      p,
      this.useGeo('b', () => new T.BoxGeometry()),
      c,
      x,
      y,
      z,
    );
    m.scale.set(w, h, d);
    m.rotation.y = ry;
    return m;
  }
  plane(p: Root, x: number, y: number, z: number, w: number, h: number, c: Paint, ry = 0, rx = 0) {
    const m = this.mesh(
      p,
      this.useGeo('p', () => new T.PlaneGeometry()),
      c,
      x,
      y,
      z,
    );
    m.scale.set(w, h, 1);
    m.rotation.set(rx, ry, 0, 'YXZ');
    m.castShadow = false;
    return m;
  }
  cyl(p: Root, x: number, y: number, z: number, r: number, h: number, c: Paint, n = 16, bottom = r) {
    const f = bottom / (r || 1);
    const m = this.mesh(
      p,
      this.useGeo('c' + n + ',' + f, () => new T.CylinderGeometry(r ? 1 : 0, f, 1, n)),
      c,
      x,
      y,
      z,
    );
    m.scale.set(r || 1, h, r || 1);
    return m;
  }
  ball(p: Root, x: number, y: number, z: number, w: number, h: number, d: number, c: Paint, n = 1) {
    const m = this.mesh(
      p,
      this.useGeo('i' + n, () => new T.IcosahedronGeometry(1, n)),
      c,
      x,
      y,
      z,
    );
    m.scale.set(w, h, d);
    return m;
  }
  oval(p: Root, x: number, y: number, z: number, w: number, h: number, d: number, c: Paint, n = 16) {
    const m = this.mesh(
      p,
      this.useGeo('s' + n, () => new T.SphereGeometry(1, n, Math.ceil(n * 0.7))),
      c,
      x,
      y,
      z,
    );
    m.scale.set(w, h, d);
    return m;
  }
  ring(p: Root, x: number, y: number, z: number, r: number, t: number, c: Paint, rx = 0, ry = 0, n = 24) {
    const f = t / r;
    const m = this.mesh(
      p,
      this.useGeo('r' + n + ',' + f, () => new T.TorusGeometry(1, f, 6, n)),
      c,
      x,
      y,
      z,
    );
    m.scale.setScalar(r);
    m.rotation.set(rx, ry, 0, 'YXZ');
    return m;
  }
  beam(p: Root, a: XYZ, b: XYZ, r: number, c: Paint, end = r, n = 8) {
    const av = vec(a),
      bv = vec(b),
      mid = av.clone().lerp(bv, 0.5);
    const m = this.cyl(p, mid.x, mid.y, mid.z, end, av.distanceTo(bv), c, n, r);
    m.quaternion.setFromUnitVectors(V(0, 1, 0), bv.sub(av).normalize());
    return m;
  }
  bar(p: Root, a: XYZ, b: XYZ, w: number, d: number, c: Paint) {
    const av = vec(a),
      bv = vec(b),
      mid = av.clone().lerp(bv, 0.5);
    const m = this.box(p, mid.x, mid.y, mid.z, w, av.distanceTo(bv), d, c);
    m.quaternion.setFromUnitVectors(V(0, 1, 0), bv.sub(av).normalize());
    return m;
  }
  wire(p: Root, pts: XYZ[], r: number, c: Paint, n = 18, edges = 6) {
    return this.mesh(p, new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(vec)), n, r, edges), c);
  }
  // Polygon on the XY plane, front faces the viewer on +Z.
  cut(p: Root, pts: [number, number][], z: number, depth: number, c: Paint) {
    const shape = new T.Shape(pts.map((a) => new T.Vector2(...a)));
    const g = depth ? new T.ExtrudeGeometry(shape, { depth, bevelEnabled: false }) : new T.ShapeGeometry(shape);
    return this.mesh(p, g, c, 0, 0, z);
  }
  // Horizontal oval cross-sections [height, x radius, z radius, x shift, z shift].
  loft(p: Root, rings: [number, number, number, number?, number?][], c: Paint, n = 16) {
    const v: number[] = [],
      ix: number[] = [];
    for (const [i, [y, w, d, x = 0, z = 0]] of rings.entries()) {
      for (let j = 0; j < n; j++) {
        const a = (TAU * j) / n;
        v.push(x + w * Math.sin(a), y, z + d * Math.cos(a));
        const l = i * n + j,
          k = i * n + ((j + 1) % n);
        if (i) ix.push(l - n, k - n, l, k - n, k, l);
        if (j >= 2) {
          if (!i) ix.push(0, j, j - 1);
          if (i === rings.length - 1) ix.push(i * n, l - 1, l);
        }
      }
    }
    return this.mesh(p, geometry(v, ix), c);
  }
  texture(id: string, w: number, h: number, draw: (ctx: Brush, w: number, h: number) => void) {
    const key = id || 'one' + this.unique++;
    if (!this.textures.has(key)) {
      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d')!;
      draw(ctx, w, h);
      const tex = new T.CanvasTexture(canvas);
      tex.colorSpace = T.SRGBColorSpace;
      tex.anisotropy = 4;
      this.textures.set(key, tex);
    }
    return this.textures.get(key)!;
  }
  graphic(
    id: string,
    w: number,
    h: number,
    draw: (ctx: Brush, w: number, h: number) => void,
    lit = true,
    alpha = false,
  ) {
    const k = id ? 'd' + id + lit + alpha : '';
    if (k && this.mats.has(k)) return this.mats.get(k)!;
    const pars = { map: this.texture(id, w, h, draw), alphaTest: alpha ? 0.35 : 0 };
    const m = lit ? new T.MeshLambertMaterial(pars) : new T.MeshBasicMaterial(pars);
    if (k) this.mats.set(k, m);
    return m;
  }
  label(
    p: Root,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    txt: string,
    bg = ivory,
    fg = ink,
    ry = 0,
    lit = true,
    border = true,
  ) {
    const width = Math.min(1536, Math.max(256, Math.round(w * 248)));
    const mat = this.graphic(
      'sign' + [txt, bg, fg, border, w / h].join('-'),
      width,
      Math.round((width * h) / w),
      (c, W, L) => {
        if (bg) {
          c.fillStyle = bg;
          c.fillRect(0, 0, W, L);
        }
        if (border) {
          c.strokeStyle = fg;
          c.lineWidth = L * 0.025;
          c.strokeRect(L * 0.075, L * 0.075, W - L * 0.15, L * 0.85);
        }
        c.font = '800 100px "Barlow Condensed"';
        const size = Math.min(L * (border ? 0.74 : 0.95), (100 * (W - L * 0.35)) / c.measureText(txt).width);
        print(c, txt, W / 2, L * 0.47, size, fg);
        if (bg) patina(c, W, L, 1024);
      },
      lit,
      !bg,
    );
    return this.plane(p, x, y, z, w, h, mat, ry);
  }
  private radial(soft: boolean) {
    return this.texture('blob' + soft, 128, 128, (c) => {
      const g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
      g.addColorStop(0, '#fff');
      g.addColorStop(soft ? 0.23 : 0.53, soft ? 'rgba(255,255,255,.36)' : 'rgba(255,255,255,.7)');
      g.addColorStop(soft ? 0.54 : 0.8, soft ? 'rgba(255,255,255,.09)' : 'rgba(255,255,255,.22)');
      g.addColorStop(1, 'rgba(255,255,255,0)');
      c.fillStyle = g;
      c.fillRect(0, 0, 128, 128);
    });
  }
  stain(p: Root, x: number, y: number, z: number, w: number, d: number, a = 0.46, c: Paint = 0x140e1b) {
    const k = 'st' + c + a;
    if (!this.mats.has(k))
      this.mats.set(
        k,
        new T.MeshBasicMaterial({
          color: c as Pigment,
          map: this.radial(false),
          opacity: a,
          depthWrite: false,
          transparent: true,
        }),
      );
    return this.plane(p, x, y + 0.006, z, w, d, this.mats.get(k)!, 0, -H);
  }
  halo(p: Root, x: number, y: number, z: number, r: number, col: Pigment, a = 0.4) {
    const k = 'hl' + col + a;
    if (!this.mats.has(k))
      this.mats.set(
        k,
        new T.SpriteMaterial({
          map: this.radial(true),
          color: col,
          blending: T.AdditiveBlending,
          transparent: true,
          opacity: a,
          depthWrite: false,
          fog: false,
        }),
      );
    const s = new T.Sprite(this.mats.get(k) as T.SpriteMaterial);
    p.add(s);
    s.position.set(x, y, z);
    s.scale.setScalar(r);
    return s;
  }
  bulb(p: Root, x: number, y: number, z: number, c: Pigment, i: number, r: number) {
    const bulb = new T.PointLight(c, i, r, 2);
    bulb.position.set(x, y, z);
    p.add(bulb);
    return bulb;
  }
  // Static pieces share two draw calls per articulated group, including per-vertex tints.
  batch(root: Root) {
    root.updateWorldMatrix(true, true);
    const inv = root.matrixWorld.clone().invert();
    const sets: { [k: string]: T.Mesh[] } = { l: [], u: [] };
    const collect = (obj: Root) => {
      if (obj.userData.move) {
        this.batch(obj);
        return;
      }
      if (obj instanceof T.Mesh && obj.material.userData?.pigment && !obj.userData.single) {
        sets[obj.material.userData.pigment].push(obj);
      }
      obj.children.forEach(collect);
    };
    root.children.forEach(collect);
    for (const [key, meshes] of Object.entries(sets)) {
      if (!meshes.length) continue;
      let nv = 0,
        ni = 0;
      for (const m of meshes) {
        const g = m.geometry;
        nv += g.attributes.position.count;
        ni += g.index ? g.index.count : g.attributes.position.count;
      }
      const pos = new Float32Array(nv * 3),
        nor = new Float32Array(nv * 3),
        colors = new Float32Array(nv * 3);
      const indices = nv > 65534 ? new Uint32Array(ni) : new Uint16Array(ni);
      const mat4 = new T.Matrix4(),
        mat3 = new T.Matrix3(),
        v = V();
      let vi = 0,
        ii = 0;
      for (const m of meshes) {
        mat4.multiplyMatrices(inv, m.matrixWorld);
        mat3.getNormalMatrix(mat4);
        const { position, normal, color } = m.geometry.attributes,
          ix = m.geometry.index;
        const col = (m.material as T.MeshLambertMaterial).color;
        const flip = mat4.determinant() < 0;
        for (let i = 0; i < (ix?.count ?? position.count); i++) {
          const j = flip ? i - (i % 3) + (2 - (i % 3)) : i;
          indices[ii++] = vi + (ix ? ix.getX(j) : j);
        }
        for (let i = 0; i < position.count; i++, vi++) {
          v.fromBufferAttribute(position, i)
            .applyMatrix4(mat4)
            .toArray(pos, vi * 3);
          v.fromBufferAttribute(normal, i)
            .applyNormalMatrix(mat3)
            .toArray(nor, vi * 3);
          if (color) {
            colors[vi * 3] = col.r * color.getX(i);
            colors[vi * 3 + 1] = col.g * color.getY(i);
            colors[vi * 3 + 2] = col.b * color.getZ(i);
          } else col.toArray(colors, vi * 3);
        }
        m.removeFromParent();
      }
      const g = new T.BufferGeometry();
      g.setAttribute('position', new T.BufferAttribute(pos, 3));
      g.setAttribute('normal', new T.BufferAttribute(nor, 3));
      g.setAttribute('color', new T.BufferAttribute(colors, 3));
      g.setIndex(new T.BufferAttribute(indices, 1));
      const out = new T.Mesh(g, key === 'l' ? this.lit : this.flat);
      out.castShadow = out.receiveShadow = key === 'l' && !root.userData.noShadow;
      root.add(out);
    }
  }
  dispose(scene: Root) {
    const materials = new Set<T.Material>(this.mats.values()),
      geos = new Set<T.BufferGeometry>(this.geo.values());
    scene.traverse((m) => {
      if (m instanceof T.Mesh || m instanceof T.Points || m instanceof T.Sprite || m instanceof T.Line) {
        if (!(m instanceof T.Sprite)) geos.add(m.geometry);
        if (Array.isArray(m.material)) m.material.forEach((a) => materials.add(a));
        else materials.add(m.material);
      }
      if (m instanceof T.Light) m.dispose();
    });
    this.textures.forEach((t) => t.dispose());
    geos.forEach((g) => g.dispose());
    materials.forEach((m) => m.dispose());
  }
}
