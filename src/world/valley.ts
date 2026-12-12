import * as T from 'three';
import { clamp, H, PI, Rng, seeded, TAU, V, vec, XYZ } from '../math';
import { Atelier, geometry, group, Root, tint } from './atelier';
import { Stage } from './stage';

const noise = `
float hash(vec2 p){vec3 a=fract(p.xyx*vec3(.1031,.103,.0973));a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
float value(vec2 p){
 vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
 return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
}
float terrain(vec2 p){
 float h=.53*value(p);p=mat2(1.7,-1.2,1.2,1.7)*p+5.4;
 h+=.25*value(p); p=mat2(1.7,-1.2,1.2,1.7)*p+1.6;
 h+=.14*value(p); h+=.08*value(p*2.35);return h;
}`;

export function sky(s: Stage) {
  const k = s.palette;
  const sunSize = s.id === 'dream' ? 0.147 : k.night ? 0.027 : s.id === 'cover' ? 0.059 : 0.052;
  const m = new T.ShaderMaterial({
    uniforms: {
      high: { value: new T.Color(k.high) },
      low: { value: new T.Color(k.low) },
      cloud: { value: new T.Color(k.cloud) },
      sun: { value: new T.Color(k.sun) },
      dir: { value: vec(k.sunDir).normalize() },
      radius: { value: sunSize },
      time: { value: 0 },
      night: { value: k.night ? 1 : 0 },
    },
    side: T.BackSide,
    depthWrite: false,
    vertexShader: `varying vec3 ray;
    void main(){ray=position;vec4 p=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);gl_Position=p.xyww;}`,
    fragmentShader: `varying vec3 ray;
    uniform vec3 high,low,cloud,sun,dir;
    uniform float radius,time,night;
    ${noise}
    void main(){
      vec3 v=normalize(ray);float y=max(.001,v.y);
      float r=length(dir-v); float h=pow(smoothstep(-.028,.38,y),.59);
      vec3 c=pow(mix(sqrt(low),sqrt(high),h),vec3(2.));
      c+=sun*exp(-r*7.7)*mix(.37,.065,night);
      if(night>.0){
        vec2 st=v.xz/(v.y+1.)*417.;
        float f=hash(floor(st));
        float a=smoothstep(.991,1.,f)*smoothstep(.07,.35,y);
        c+=sun*.75*a*(1.-smoothstep(.03,.24,length(fract(st)-.5)))*(.77+.22*sin(f*2200.+time*1.6));
      }
      float disc=1.-smoothstep(radius-.0008,radius+.0008,r);
      c=mix(c,sun*(night>.0?1.18:1.55),disc);
      vec2 p=v.xz/(y+.095)*vec2(.58,1.6);
      p.x+=time*.007;
      float f=terrain(p);
      float b=terrain(p*vec2(2.4,8.)+.37);
      float l=f+b*.096;
      float a=smoothstep(.57,.61,l)*smoothstep(.015,.085,y);
      vec3 cl=mix(cloud,low,smoothstep(.58,.8,l)*.45);
      c=mix(c,cl,a*(night>.0?.4:.84));
      c+=cloud*.1*smoothstep(.59,.62,b)*(1.-h);
      c+=sun*exp(-max(0.,r-radius)*13.)*(night>.0?.063:.2);
      gl_FragColor=vec4(c,1.);
    }`,
  });
  const mesh = new T.Mesh(new T.SphereGeometry(1, 40, 28), m);
  mesh.frustumCulled = false;
  mesh.renderOrder = -200;
  s.scene.add(mesh);
  s.tick((t) => (m.uniforms.time.value = t));
}

export function lake(s: Stage, level: number) {
  const k = s.palette;
  const map = new T.WebGLRenderTarget(864, 492, { depthBuffer: true });
  const matrix = new T.Matrix4();
  const mat = new T.ShaderMaterial({
    uniforms: {
      projection: { value: matrix },
      reflection: { value: map.texture },
      clock: { value: 0 },
      deep: { value: new T.Color(k.water) },
      horizon: { value: new T.Color(k.fog) },
      sunlight: { value: new T.Color(k.sun) },
      dir: { value: vec(k.sunDir).normalize() },
      still: { value: s.id === 'dream' ? 0.36 : 1 },
    },
    vertexShader: `uniform mat4 projection;varying vec4 project;varying vec3 world;
    void main(){vec4 pt=modelMatrix*vec4(position,1.);world=pt.xyz;project=projection*pt;
    gl_Position=projectionMatrix*viewMatrix*pt;}`,
    fragmentShader: `
    varying vec3 world;varying vec4 project;uniform sampler2D reflection;uniform float clock,still;
    uniform vec3 deep,sunlight,dir,horizon;
    ${noise}
    void main(){
      vec3 eye=normalize(world-cameraPosition);
      vec2 p=world.xz;float d=length(world-cameraPosition);
      float t=clock*.65;
      vec2 s=vec2(p.x*.9,p.y*5.2);
      float q=value(s*.43+vec2(.42*t,-t))*.64+value(s+vec2(-.28*t,1.4*t))*.36;
      float b=value(s*.18-vec2(t*.3,t*.51));
      float ripple=(q+b*.22-.61)*still;
      vec2 uv=project.xy/project.w+vec2(ripple*.018,ripple*.08);
      vec3 refl=texture2D(reflection,clamp(uv,.002,.998)).rgb;
      float fr=.38+pow(1.-abs(eye.y),3.)*.52;
      vec3 c=mix(deep*(.88+q*.5),refl,fr*.87);
      float delta=length(normalize(eye.xz)-normalize(dir.xz));
      float streak=exp(-delta*delta*92.);
      float spark=smoothstep(.69,.75,q+.04*b);
      float field=exp(-d*.006);
      c+=sunlight*streak*(spark*1.32+.09)*field;
      c+=sunlight*.18*smoothstep(.78,.84,q)*field;
      c=mix(c,horizon,smoothstep(35.,160.,d)*.6);
      gl_FragColor=vec4(c,1.);
    }`,
  });
  const mesh = new T.Mesh(new T.PlaneGeometry(800, 800), mat);
  mesh.rotation.x = -H;
  mesh.position.y = level;
  s.scene.add(mesh);
  s.mirror = { mesh, map, matrix, level };
  s.tick((t) => (mat.uniforms.clock.value = t));
}

export function mountains(s: Stage, level: number) {
  const r = seeded(161);
  const k = s.palette;
  const baseColor = new T.Color(k.water),
    sunColor = new T.Color(k.low),
    fogColor = new T.Color(k.fog);
  // A set of crumpled wedges, like a mountainscape cut by hand from several sheets.
  for (let layer = 0; layer < 4; layer++) {
    const radius = [305, 224, 153, 95][layer],
      n = [291, 234, 189, 136][layer];
    const v: number[] = [],
      colors: number[] = [];
    const rows: T.Vector3[][] = [];
    const phase = r(0, 7);
    function height(t: number) {
      return (
        (0.55 +
          0.17 * Math.sin(6 * t + phase) +
          0.17 * Math.cos(11 * t - phase) +
          0.06 * Math.sin(29 * t) +
          0.06 * Math.sin(38 * t + phase)) *
        (0.91 + 0.25 * Math.sin(t * 5 + layer * 1.3))
      );
    }
    for (let i = 0; i < n; i++) {
      const t = (i / n) * TAU;
      const d = (1.03 + 0.048 * Math.cos(5 * t + 0.1 * phase) + r(-0.02, 0.02)) * radius;
      const h = 4 + (height(t) + r(-0.05, 0.05)) * radius * [0.421, 0.348, 0.282, 0.206][layer];
      const row = [];
      for (let j = 0; j <= 5; j++) {
        const a = t + (j > 0 ? r(-0.013, 0.013) : 0);
        const dist = d * (1 - j * 0.041 + r(-0.06, 0.06));
        row.push(
          V(
            Math.sin(a) * dist,
            level + (j === 5 ? -6 : h * (1 - j * 0.22) + (j > 0 ? r(-0.028, 0.028) * radius : 0)),
            -Math.cos(a) * dist,
          ),
        );
      }
      rows.push(row);
    }
    const col = baseColor.clone().lerp(fogColor, [0.39, 0.24, 0.091, 0.028][layer]);
    function tri(a: T.Vector3, b: T.Vector3, c: T.Vector3) {
      const normal = b.clone().sub(a).cross(c.clone().sub(a)).normalize();
      const incline = normal.x * 0.68 + normal.y * 0.68;
      const h = (a.y + b.y + c.y) / 3 - level;
      const snow = layer === 0 && h / radius > 0.274 + r(-0.03, 0.03);
      const lit = Math.max(0, incline);
      const m = col
        .clone()
        .lerp(sunColor, snow ? 0.54 + lit * 0.23 : lit * (layer > 1 ? 0.033 : 0.076))
        .multiplyScalar(r(0.94, 1.04));
      for (const q of [a, b, c]) {
        v.push(q.x, q.y, q.z);
        const f = clamp(1 - (q.y - level) / (0.15 * radius), 0, 1);
        const c0 = m.clone().lerp(fogColor, 0.36 * f);
        colors.push(c0.r, c0.g, c0.b);
      }
    }
    for (let i = 0; i < n; i++)
      for (let j = 0; j < 5; j++) {
        const a = rows[i],
          b = rows[(i + 1) % n];
        tri(a[j], a[j + 1], b[j]);
        tri(b[j], a[j + 1], b[j + 1]);
      }
    const mesh = new T.Mesh(
      geometry(v, undefined, colors),
      new T.MeshBasicMaterial({ side: T.DoubleSide, vertexColors: true, fog: false }),
    );
    s.far.add(mesh);
  }
}
export function cypress(a: Atelier, g: Root, x: number, y: number, z: number, h: number, r: Rng, col = '#294438') {
  const p = group(g, x, y, z);
  p.scale.setScalar(h);
  p.rotation.z = r(-0.065, 0.065);
  a.cyl(p, 0, 0.2, 0, 0.015, 0.4, 0x443028, 6, 0.026);
  for (let i = 0; i < 5; i++) {
    const rad = 0.091 - i * 0.008;
    a.ball(
      p,
      r(-0.018, 0.018),
      0.31 + 0.114 * i,
      r(-0.016, 0.016),
      rad,
      0.206,
      rad,
      tint(col, 0.72 + 0.091 * i + r(0, 0.1)),
      0,
    );
  }
  a.cyl(p, 0, 0.89, 0, 0.003, 0.29, tint(col, 1.32), 7, 0.052);
}
export function pine(a: Atelier, g: Root, x: number, y: number, z: number, h: number, r: Rng, col = '#1d3d34') {
  const p = group(g, x, y, z);
  p.scale.setScalar(h);
  p.rotation.z = r(-0.07, 0.07);
  a.cyl(p, 0, 0.48, 0, 0.009, 0.95, 0x342c28, 7, 0.024);
  for (let i = 0; i < 8; i++) {
    const rad = 0.178 - i * 0.017,
      base = 0.19 + i * 0.09;
    a.cyl(p, 0, base + 0.113, 0, 0.001, 0.23, tint(col, 0.63 + i * 0.068), 7, rad * 0.85).rotation.y = i;
    for (let j = 0; j < 6; j++) {
      const ang = i + (j * TAU) / 6 + r(-0.3, 0.3),
        l = rad * r(0.58, 0.94);
      const b = a.ball(
        p,
        l * Math.sin(ang),
        base + r(0.01, 0.06),
        l * Math.cos(ang),
        rad * 0.36,
        rad * 0.79,
        rad * 0.37,
        tint(col, r(0.7, 1.16) + i * 0.04),
        0,
      );
      b.rotation.set(-0.83, ang, r(-0.25, 0.25), 'YXZ');
    }
  }
}
export function tree(
  a: Atelier,
  g: Root,
  x: number,
  y: number,
  z: number,
  h: number,
  r: Rng,
  col: number | string = '#737334',
  bloom = false,
) {
  const p = group(g, x, y, z);
  p.scale.setScalar(h);
  a.beam(p, [0, 0, 0], [0.02, 0.56, 0], 0.056, 0x4e3430, 0.023);
  for (let i = 0; i < 8; i++) {
    const ang = 2.4 * i;
    const rad = r(0.12, 0.34),
      X = rad * Math.cos(ang),
      Z = rad * Math.sin(ang),
      Y = 0.95 - rad + r(-0.08, 0.12);
    a.beam(p, [0, r(0.22, 0.51), 0], [X, Y, Z], 0.026, 0x543b32, 0.013);
    for (let j = 0; j < 6; j++) {
      const b = a.ball(
        p,
        X + r(-0.114, 0.114),
        Y + r(-0.12, 0.13),
        Z + r(-0.13, 0.14),
        r(0.09, 0.2),
        r(0.085, 0.18),
        r(0.1, 0.22),
        tint(bloom && r() > 0.39 ? '#edb398' : col, r(0.68, 1.17) + (Y - 0.8)),
        j % 2,
      );
      b.rotation.y = r(0, 7);
      b.rotation.z = r(-0.3, 0.3);
    }
  }
}
export function flock(s: Stage, x: number, y: number, z: number, count = 12, scale = 1) {
  const g = group(s.scene, x, y, z);
  g.scale.setScalar(scale);
  const r = seeded(173),
    v: number[] = [],
    attrs: number[] = [];
  for (let i = 0; i < count; i++) {
    const X = r(-6, 6),
      Y = r(-1.65, 1.65),
      Z = r(-3, 3),
      phase = r(0, 6);
    for (const k of [-1, 1])
      for (const [dx, dy, dz, w] of [
        [-0.19, 0, 0, 0],
        [0, 0.06, 0.24, 0.4],
        [0.056, -0.03, 0, 0],
        [-0.12, 0.028, 0.064, 0.1],
        [0.12, 0.04, 0.48, 1],
        [0, 0.06, 0.24, 0.4],
        [-0.12, 0.028, 0.064, 0.1],
        [0.03, -0.01, 0, 0],
        [0.12, 0.04, 0.48, 1],
        [0.03, 0, 0, 0],
        [0.185, 0.01, 0.063, 0],
        [0.1, 0, 0, 0],
      ]) {
        v.push(X + dx, Y + dy, Z + dz * k);
        attrs.push(w, phase);
      }
  }
  const geo = geometry(v);
  geo.setAttribute('flap', new T.Float32BufferAttribute(attrs, 2));
  const mat = new T.ShaderMaterial({
    uniforms: { t: { value: 0 }, col: { value: new T.Color(s.palette.night ? 0xa9bbc0 : 0x283740) } },
    side: T.DoubleSide,
    vertexShader: `attribute vec2 flap;uniform float t;void main(){
    vec3 p=position;p.y+=flap.x*.26*sin(t*9.+flap.y)+.65*sin(t*1.1+flap.y);
    p.x+=1.2*cos(t*.7+flap.y);gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
    fragmentShader: `uniform vec3 col;void main(){gl_FragColor=vec4(col,1.);}`,
  });
  g.add(new T.Mesh(geo, mat));
  s.tick((t) => {
    mat.uniforms.t.value = t;
    g.position.x = x + scale * Math.sin(t * 0.165) * 12;
    g.position.z = z + scale * (Math.cos(t * 0.165) - 1) * 6;
    g.rotation.y = PI - t * 0.165;
  });
}
export function chimneySmoke(s: Stage, p: Root, x: number, y: number, z: number, scale: number, dark = false) {
  const r = seeded(1508);
  const smoke = new T.BufferGeometry(),
    pts = [],
    delays = [];
  for (let i = 0; i < 45; i++) {
    pts.push(r(-1, 1), r(-1, 1), r(-1, 1));
    delays.push(i / 45);
  }
  smoke.setAttribute('position', new T.Float32BufferAttribute(pts, 3));
  smoke.setAttribute('delay', new T.Float32BufferAttribute(delays, 1));
  const mat = new T.ShaderMaterial({
    uniforms: { t: { value: 0 }, scale: { value: scale }, col: { value: new T.Color(dark ? 0x2d2330 : 0xffe6ce) } },
    transparent: true,
    depthWrite: false,
    vertexShader: `uniform float t,scale;attribute float delay;varying float alpha;
    void main(){
      float f=fract(delay+t*.069);vec3 p=position*(.085+f*1.5);
      p+=vec3(-f*f*9.,f*5.,sin(6.*f)*.38);
      vec4 mv=modelViewMatrix*vec4(p*scale,1.);
      gl_Position=projectionMatrix*mv;
      gl_PointSize=(.6+f*4.)*scale*780./max(.1,-mv.z);
      alpha=(1.-f)*.33;
    }`,
    fragmentShader: `uniform vec3 col;varying float alpha;void main(){float v=1.-smoothstep(.04,.49,length(gl_PointCoord-.5));gl_FragColor=vec4(col,v*alpha);}`,
  });
  const points = new T.Points(smoke, mat);
  points.position.set(x, y, z);
  points.frustumCulled = false;
  p.add(points);
  s.tick((t) => (mat.uniforms.t.value = t));
}
export function motes(s: Stage, p: Root, x: number, y: number, z: number, size: XYZ, n = 85, color = 0xffda8c) {
  const r = seeded(388);
  const data = [];
  for (let i = 0; i < n; i++) data.push(r(-size[0], size[0]), r(-size[1], size[1]), r(-size[2], size[2]));
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(data, 3));
  const mat = new T.PointsMaterial({
    color,
    size: 0.019,
    transparent: true,
    opacity: 0.55,
    depthWrite: false,
    blending: T.AdditiveBlending,
  });
  const m = new T.Points(g, mat);
  p.add(m);
  s.tick((t) => {
    m.rotation.y = t * 0.025;
    m.position.set(x + 0.26 * Math.cos(t * 0.21), y + 0.14 * Math.sin(t * 0.38), z);
  });
}
