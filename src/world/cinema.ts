import * as T from 'three';
import { V, vec } from '../math';
import { Stage, View } from './stage';

const vertexShader = `
varying vec2 vUV;
void main(){vUV=uv; gl_Position=vec4(position.xy,0.,1.);}
`;
const fragmentShader = `
uniform sampler2D image;
uniform sampler2D depth;
uniform float time;
uniform float grain;
uniform float closeZ;
uniform float farZ;
uniform vec2 pixel;
uniform float dim;
uniform float focus;
uniform float blur;
varying vec2 vUV;
float hash(vec2 p){
 vec3 v=fract(p.xyx*vec3(.1031,.103,.0973)); v+=dot(v,v.yzx+33.33);return fract((v.x+v.y)*v.z);
}
float distanceAt(vec2 uv){float z=texture2D(depth,uv).r;return (closeZ*farZ)/(farZ-z*(farZ-closeZ));}
vec3 exposed(vec3 col){
 col=1.08*max(vec3(0.),col);
 vec3 a=pow(col,vec3(.49));
 // Soft shoulder, slight blue lift in the deepest ink.
 a=mix(a,vec3(.82)+.18*(1.-exp(-max(a-.82,0.)*4.6)),smoothstep(.76,1.,a));
 a=a*vec3(1.015,1.,.98)+vec3(.012,.024,.044)*(1.-a);
 return a;
}
void main(){
 vec2 uv=vUV;
 float d=distanceAt(uv);
 vec2 center=uv-.5;
 float circle=dot(center,center);
 vec3 c=texture2D(image,uv).rgb;
 // A small depth-aware contact shadow and fine edge ink.
 float occ=0.,edge=0.;
 float scale=clamp(.17/max(d,.01),.003,.045);
 float coc=smoothstep(.04,1.,abs(1.-focus/max(.1,d)))*blur;
 vec2 v=vec2(1.,0.);
 vec2 aspect=vec2(pixel.x/pixel.y,1.);
 vec3 glow=vec3(0.);
 vec3 softened=vec3(0.);
 for(int i=1;i<=12;i++){
   float rad=sqrt(float(i)/12.);
   v=mat2(-.737,.675,-.675,-.737)*v;
   vec2 offset=aspect*rad*v;
   vec2 dp=uv+offset*scale;
   float dz=(d-distanceAt(dp))/(.009+d*.015);
   occ+=smoothstep(.13,1.7,dz)*(1.-smoothstep(2.4,6.6,dz));
   if(i<=4)edge+=smoothstep(.02,.24,(distanceAt(uv+pixel*v*1.35)-d)/max(.2,d));
   vec3 col=texture2D(image,uv+offset*rad*.027).rgb;
   glow+=max(vec3(0.),col-.7);
   if(blur>.01)softened+=texture2D(image,uv+offset*coc*.009).rgb;
 }
 c=mix(c,softened/12.,min(1.,coc*2.));
 c*=(1.-min(.47,occ*.072))*(1.-min(.32,edge*.14));
 c+=glow*vec3(.024,.018,.015);
 c=exposed(c);
 float noise=hash(gl_FragCoord.xy+floor(time*18.));
 float tooth=hash(floor(gl_FragCoord.xy*.63));
 float luma=dot(c,vec3(.28,.62,.1));
 c=mix(vec3(luma),c,1.09);
 c*=1.-circle*(.54+dim*.5);
 c+=vec3(((noise-.5)*.064+(tooth-.5)*.03)*grain*(1.-luma*.44));
 c=mix(c,vec3(.04,.067,.095),dim);
 gl_FragColor=vec4(c,1.);
}`;
export class Cinema {
  gl: T.WebGLRenderer;
  cam = new T.PerspectiveCamera(61, 1, 0.045, 540);
  reflectCam = new T.PerspectiveCamera();
  screen = new T.Scene();
  ortho = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  display: T.WebGLRenderTarget;
  pass: T.ShaderMaterial;
  stage?: Stage;
  width = 0;
  height = 0;
  quality = 1;
  grain = 1;
  rendered = 0;
  lastMirror = -9;
  shadowTime = -9;
  calls = 0;
  constructor(public canvas: HTMLCanvasElement) {
    this.gl = new T.WebGLRenderer({
      canvas,
      antialias: false,
      powerPreference: 'high-performance',
      alpha: false,
      stencil: false,
    });
    this.gl.shadowMap.enabled = true;
    this.gl.shadowMap.type = T.PCFShadowMap;
    this.gl.shadowMap.autoUpdate = false;
    this.gl.autoClear = true;
    this.cam.rotation.order = 'YXZ';
    const target = (this.display = new T.WebGLRenderTarget(1, 1, {
      type: this.gl.extensions.has('EXT_color_buffer_float') ? T.HalfFloatType : T.UnsignedByteType,
      depthTexture: new T.DepthTexture(1, 1, T.UnsignedIntType),
      samples: Math.min(4, this.gl.capabilities.maxSamples),
    }));
    this.pass = new T.ShaderMaterial({
      vertexShader,
      fragmentShader,
      depthTest: false,
      depthWrite: false,
      uniforms: {
        image: { value: target.texture },
        depth: { value: target.depthTexture },
        grain: { value: 1 },
        time: { value: 0 },
        pixel: { value: new T.Vector2() },
        closeZ: { value: this.cam.near },
        farZ: { value: this.cam.far },
        dim: { value: 0 },
        focus: { value: 1 },
        blur: { value: 0 },
      },
    });
    this.screen.add(new T.Mesh(new T.PlaneGeometry(2, 2), this.pass));
    this.resize();
    window.addEventListener('resize', () => this.resize());
  }
  resize() {
    const w = (this.width = innerWidth),
      h = (this.height = innerHeight);
    if (!w || !h) return;
    const px = Math.min(
      this.quality === 0 ? 0.85 : this.quality === 1 ? 1.38 : 2,
      devicePixelRatio,
      Math.sqrt((this.quality === 0 ? 1250000 : this.quality === 1 ? 3400000 : 7500000) / (w * h)),
    );
    this.gl.setSize(Math.ceil(w * px), Math.ceil(h * px), false);
    this.cam.aspect = w / h;
    this.cam.updateProjectionMatrix();
    this.display.samples = this.quality ? Math.min(4, this.gl.capabilities.maxSamples) : 0;
    this.display.setSize(this.canvas.width, this.canvas.height);
    this.pass.uniforms.pixel.value.set(1 / this.canvas.width, 1 / this.canvas.height);
    this.lastMirror = -9;
  }
  set(s: Stage) {
    this.stage?.dispose();
    this.stage = s;
    this.lastMirror = this.shadowTime = -9;
    this.place(s.spawn);
  }
  place(v: View) {
    const cam = this.cam;
    cam.position.copy(vec(v.from));
    cam.lookAt(vec(v.to));
    this.fov(v.fov ?? 62);
    this.pass.uniforms.focus.value = cam.position.distanceTo(vec(v.to));
  }
  fov(v: number) {
    if (v !== this.cam.fov) {
      this.cam.fov = v;
      this.cam.updateProjectionMatrix();
    }
  }
  reflection(s: Stage) {
    const m = s.mirror!,
      cam = this.cam,
      mirror = this.reflectCam;
    if (cam.position.y < m.level) return;
    const f = cam.getWorldDirection(V());
    f.y *= -1;
    mirror.copy(cam);
    mirror.position.y = 2 * m.level - cam.position.y;
    mirror.up.set(0, -1, 0).applyQuaternion(cam.quaternion);
    mirror.up.y *= -1;
    mirror.up.multiplyScalar(-1);
    mirror.lookAt(mirror.position.clone().add(f));
    mirror.updateMatrixWorld();
    m.matrix.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1);
    m.matrix.multiply(mirror.projectionMatrix).multiply(mirror.matrixWorldInverse);
    // Oblique near plane keeps the submerged foundations out of the reflection.
    const pl = new T.Plane(V(0, 1, 0), -m.level + 0.012).applyMatrix4(mirror.matrixWorldInverse);
    const cp = new T.Vector4(pl.normal.x, pl.normal.y, pl.normal.z, pl.constant);
    const proj = mirror.projectionMatrix.elements;
    const q = new T.Vector4(
      (Math.sign(cp.x) + proj[8]) / proj[0],
      (Math.sign(cp.y) + proj[9]) / proj[5],
      -1,
      (1 + proj[10]) / proj[14],
    );
    cp.multiplyScalar(2 / cp.dot(q));
    proj[2] = cp.x;
    proj[6] = cp.y;
    proj[10] = cp.z + 1;
    proj[14] = cp.w;
    m.mesh.visible = false;
    this.gl.setRenderTarget(m.map);
    this.gl.render(s.scene, mirror);
    m.mesh.visible = true;
  }
  draw(t: number, dim = 0, blur = 0) {
    const s = this.stage;
    if (!s) return;
    s.observer.copy(this.cam.position);
    const gl = this.gl;
    if (t - this.shadowTime > 1 / (this.quality === 0 ? 7 : 22) || this.rendered < 2) {
      gl.shadowMap.needsUpdate = true;
      this.shadowTime = t;
    }
    if (s.mirror && (t - this.lastMirror > 1 / (this.quality === 0 ? 9 : 30) || this.rendered < 2)) {
      this.reflection(s);
      this.lastMirror = t;
    }
    gl.setRenderTarget(this.display);
    gl.render(s.scene, this.cam);
    this.calls = gl.info.render.calls;
    const u = this.pass.uniforms;
    u.time.value = t;
    u.grain.value = this.grain;
    u.dim.value = dim;
    u.blur.value = blur;
    gl.setRenderTarget(null);
    gl.render(this.screen, this.ortho);
    this.rendered++;
  }
}
