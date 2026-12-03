// tinta.js — o "desenhista": material de desenho animado, sombra dura colorida e contorno a tinta.
// Não sabe nada sobre o assunto do filme. Três passos por quadro:
//   1. sombra: a cena vista pelo sol, guardando profundidade
//   2. cor + ficha do pixel (normal, peça, distância), no dobro do tamanho
//   3. tinta: onde muda a peça, a dobra ou a distância, passa um traço; depois entram vidros, riscos e brilhos
import * as THREE from '../vendor/three/three.module.js';

export const SOMBRA = 4096;
const RUIDO = /* glsl */`
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float h31(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
float vn2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float vn3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),
            mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fb2(vec2 p){return vn2(p)*.55+vn2(p*2.1+3.7)*.28+vn2(p*4.3+9.1)*.17;}
float fb3(vec3 p){return vn3(p)*.55+vn3(p*2.1+3.7)*.28+vn3(p*4.3+9.1)*.17;}
`;

// estampas: contas de cor no próprio material. Cada uma recebe a posição na peça (P), a normal (Nl) e devolve a cor.
const ESTAMPAS = {
  lisa: `vec3 estampa(vec3 P,vec3 Nl,vec2 uv){return uCor;}`,
  mapa: `vec3 estampa(vec3 P,vec3 Nl,vec2 uv){vec4 m=texture(uMapa,uv);return mix(uCor,m.rgb,m.a);}`,
  // madeira pintada: veio ao longo do eixo x, nós, risco fino e mancha larga
  madeira: `
  float nos(vec2 g,out float anel){ float campo=0.; anel=0.; float k=floor(g.x/4.); for(int c=-1;c<=1;c++){ float id=k+float(c); if(h21(vec2(id,uSem*1.7+.3))<.3) continue; vec2 o=vec2((id+.25+.5*h21(vec2(id,uSem)))*4.,(h21(vec2(uSem+2.,id*1.3))-.5)*1.5);
      vec2 d=(g-o)*vec2(.6,1.7); float r=length(d); campo+=exp(-r*r*3.)*2.6; anel=max(anel,smoothstep(.17,.13,r)*(.5+.5*step(.45,fract(r*22.)))); } return campo; }
  vec3 estampa(vec3 P,vec3 Nl,vec2 uv){
    vec3 q=P*uEsc+uSem*vec3(7.13,3.31,5.77);
    vec2 g=abs(Nl.y)>.6?q.xz:vec2(q.x+q.z,q.y*1.15+q.z*.04);
    float an; float n=nos(g,an); float onda=fb2(g*vec2(.4,1.2)+uSem)*1.6;
    float campo=g.y*uVeio+onda*uVeio*.5+n;
    float w=fwidth(campo); float f=abs(fract(campo)-.5); float esp=.05+.11*vn2(g*vec2(.9,2.3)+5.);
    float risco=smoothstep(esp+w,esp,f)*smoothstep(.22,.34,vn2(g*vec2(.55,3.1)+floor(campo)*3.1))*smoothstep(.7,.2,w);
    float c2=campo*3.3+vn2(g*vec2(1.3,5.))*1.4; float w2=fwidth(c2); float fino=smoothstep(.10+w2,.10,abs(fract(c2)-.5))*smoothstep(.45,.55,vn2(g*vec2(.8,5.)+floor(c2)*1.7))*smoothstep(.8,.3,w2);
    float mancha=smoothstep(.40,.52,fb2(g*vec2(.3,1.7)+11.));
    vec3 c=mix(uCor,uCor3,mancha*.6); c=mix(c,uCor2,fino*.28); c=mix(c,uCor2,risco*.55); c=mix(c,uCor2*.82,an*.75);
    return c*(.98+.04*vn2(g*vec2(1.,16.)));
  }`,
  // plástico com linhas de painel, desenhadas pela posição na peça
  paineis: `
  vec3 estampa(vec3 P,vec3 Nl,vec2 uv){ vec3 c=uCor; float l=0.; vec3 a=abs(P); float w=length(fwidth(P))*.9+.0022;
    #define LN(e) l=max(l,smoothstep(w,w*.4,abs(e)))
    if(P.y>.17){ LN(P.z-.28+a.x*.35); LN(P.z+.30-a.x*.2); if(P.z<.28-a.x*.35&&P.z>-.30+a.x*.2) LN(a.x-.2); }
    LN(P.y-.165-.04*P.z);
    if(P.y<.165+.04*P.z) c=mix(c,uCor2,.55);
    return mix(c,uCor3,l*.85); }`,
  // grama pintada: manchas em três verdes com borda de pincel
  grama: `
  vec3 estampa(vec3 P,vec3 Nl,vec2 uv){
    vec2 g=P.xz; float a=fb2(g*.35),b=fb2(g*1.3+7.),c=vn2(g*vec2(9.,5.));
    vec3 k=mix(uCor,uCor3,smoothstep(.44,.5,a+.14*(c-.5)));
    k=mix(k,uCor2,smoothstep(.60,.64,b+.16*(c-.5))*.65);
    float tufo=step(.83,vn2(g*vec2(5.,2.6)+20.))*step(.5,c); return mix(k,uCor2*.94,tufo*.5);
  }`,
  folha: `
  vec3 estampa(vec3 P,vec3 Nl,vec2 uv){
    float a=fb3(P*uEsc+uSem*5.); float b=vn3(P*uEsc*4.+uSem);
    vec3 k=mix(uCor,uCor3,smoothstep(.47,.53,a+.18*(b-.5)));
    return mix(k,uCor2,smoothstep(.6,.64,fb3(P*uEsc*1.8+13.+uSem)+.15*(b-.5))*.55);
  }`,
  // calçada de pedrinha com onda
  calcada: `
  vec3 estampa(vec3 P,vec3 Nl,vec2 uv){
    vec2 g=P.xz;
    float onda=fract((g.y+.55*sin(g.x*1.25))*.38); float w=.015;
    float f=smoothstep(.5-w,.5+w,onda)*(1.-smoothstep(1.-w,1.,onda))+smoothstep(w,0.,onda);
    vec2 pd=g*7.; float lin=floor(pd.y); pd.x+=.5*mod(lin,2.); vec2 ip=floor(pd); vec2 fp=fract(pd);
    float jt=min(min(fp.x,1.-fp.x),min(fp.y,1.-fp.y)); float fw=fwidth(pd.y);
    vec3 k=mix(uCor,uCor2,f); k*=.96+.07*h21(ip);
    float longe=smoothstep(.28,.05,fw);
    return mix(k,k*.86,smoothstep(.07,.03,jt)*longe);
  }`,
  laje: `
  vec3 estampa(vec3 P,vec3 Nl,vec2 uv){ vec2 g=P.xz*uEsc; vec2 f=abs(fract(g)-.5); float m=max(f.x,f.y); float w=fwidth(g.x)+fwidth(g.y);
    vec3 k=uCor*(.975+.045*h21(floor(g))); return mix(k,uCor2,smoothstep(.49-w,.495,m)); }`,
  fibra: `
  vec3 estampa(vec3 P,vec3 Nl,vec2 uv){ vec2 g=uv*uEsc; float l=step(.5,fract(g.x+g.y))*.5+step(.5,fract(g.x-g.y))*.5; return mix(uCor,uCor2,l*.5); }`,
};

const V_COMUM = /* glsl */`
in vec3 position; in vec3 normal; in vec2 uv;
uniform mat4 modelMatrix, modelViewMatrix, projectionMatrix, viewMatrix; uniform mat3 normalMatrix;
#ifdef USE_INSTANCING
in mat4 instanceMatrix;
#endif
`;
const V_COR = `precision highp float;${V_COMUM}
out vec3 vP,vNl,vNw,vNv,vW,vV; out vec2 vUv; out vec3 vI;
uniform vec4 uVento; uniform float uT;
void main(){ vec4 p=vec4(position,1.); vec3 n=normal; vI=vec3(0.);
#ifdef USE_INSTANCING
 p=instanceMatrix*p; n=mat3(instanceMatrix)*n; vI=instanceMatrix[3].xyz;
#endif
 vP=position; vNl=normal; vUv=uv;
 vec4 w=modelMatrix*p;
 if(uVento.x>0.){ float k=uVento.x*(.5+.5*sin(uT*uVento.y+w.x*.6+w.z*.4)); w.x+=k*position.y; }
 vW=w.xyz; vNw=normalize(mat3(modelMatrix)*n); vNv=normalize(mat3(viewMatrix)*vNw);
 vec4 v=viewMatrix*w; vV=v.xyz; gl_Position=projectionMatrix*v; }`;

const fragCor = (est) => `precision highp float; precision highp sampler2DShadow;
layout(location=0) out vec4 oCor; layout(location=1) out vec4 oFicha;
in vec3 vP,vNl,vNw,vNv,vW,vV; in vec2 vUv; in vec3 vI;
uniform vec3 uCor,uCor2,uCor3,uSol,uSombra,uNevoa,uCam,uRealce,uPasso; uniform float uEsc,uSem,uBrilho,uMetal,uForca,uId,uAuto,uVivo,uNevoaD,uT,uTom,uTraco,uTemSombra,uVeio,uCamada;
uniform sampler2D uMapa; uniform sampler2DShadow uSh; uniform mat4 uShM; uniform vec4 uDap;
uniform vec4 uVento;
${RUIDO}
${ESTAMPAS[est]}
float luzSol(vec3 w,vec3 n){
  vec4 s=uShM*vec4(w+n*.012*uPasso.x,1.); vec3 q=s.xyz/s.w*.5+.5; if(q.x<0.||q.x>1.||q.y<0.||q.y>1.||q.z>1.) return 1.;
  float k=0.; float p=1./${SOMBRA}.; for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++) k+=texture(uSh,vec3(q.xy+vec2(x,y)*p,q.z-.0006)); return smoothstep(.3,.7,k/9.);
}
void main(){
  vec3 N=normalize(vNw); vec3 Nv=normalize(vNv); if(!gl_FrontFacing){N=-N;Nv=-Nv;}
  vec3 V=normalize(uCam-vW); vec3 b=estampa(vP,normalize(vNl),vUv);
  float nl=dot(N,uSol);
  float lsol=uTemSombra>.5?luzSol(vW,N):1.;
  // sombra de folhagem na área marcada (mancha com borda de pincel)
  if(uDap.w>0.){ float m=fb2(vW.xz*uDap.z+uDap.xy)+.10*(vn2(vW.xz*9.)-.5); lsol=min(lsol,1.-smoothstep(uDap.w,uDap.w+.012,m)); }
  // três tons
  float t1=smoothstep(.02,.05,nl), t2=smoothstep(.42,.46,nl);
  vec3 esc=b*mix(vec3(.50,.45,.62),vec3(.62,.58,.70),uTom), med=b*vec3(.84,.81,.88);
  vec3 c=mix(esc,mix(med,b*1.04,t2),t1);
  // luz de céu no lado escuro
  c+=b*vec3(.05,.06,.11)*max(0.,N.y)*(1.-t1);
  // sombra projetada: a cor da sombra domina o chão e só tinge as peças
  vec3 sh=mix(esc,uSombra*(.55+.6*dot(b,vec3(.33))),uForca); c=mix(sh,c,max(lsol,1.-t1*1.));
  // metal e plástico brilhante: faixas de reflexo desenhadas
  if(uMetal>0.){ vec3 R=reflect(-V,N); float y=R.y+.10*sin(R.x*3.+R.z*2.); float az=atan(R.x,R.z);
    float f=smoothstep(-.06,-.03,y)*(1.-smoothstep(.16,.19,y)); float f2=smoothstep(.42,.45,y)*(1.-smoothstep(.86,.88,y)); float f3=smoothstep(.25,.29,sin(az*2.+1.1));
    vec3 m=c*.72; m=mix(m,b*.35,f*.8); m=mix(m,mix(b,vec3(1.),.62),f2*f3*.95); m+=b*.16*smoothstep(-.4,-.45,y); float lo=R.y+.10*sin(az*3.3+.8)+.05*sin(az*7.1); float f4=smoothstep(-.42,-.45,lo)*(1.-smoothstep(-.80,-.83,lo)); m=mix(m,mix(b,vec3(.80,.83,.90),.5),f4*.85); float f5=smoothstep(.93,.95,sin(az*2.+2.3))*step(R.y,-.02); m=mix(m,vec3(.96,.97,1.),f5*.8*(1.-.5*f4)); c=mix(c,m,uMetal); }
  if(uBrilho>0.){ vec3 H=normalize(V+uSol); float s=pow(max(dot(N,H),0.),mix(18.,160.,uBrilho)); float br=smoothstep(.45,.5,s)*lsol*t1; c=mix(c,uRealce,br*(.35+.6*uBrilho));
    float bo=pow(1.-max(dot(N,V),0.),3.); c+=uRealce*smoothstep(.42,.5,bo)*.16*uBrilho; }
  c=mix(c,b*(1.+uVivo),uAuto);
  if(uCamada==1.) c=vec3(.80,.80,.84)*(.45+.35*max(0.,nl)+.2*(N.y*.5+.5)); else if(uCamada==2.) c=b;
  float d=length(uCam-vW); c=mix(c,uNevoa,clamp((d-uNevoaD)/(uNevoaD*3.2),0.,.62));
  oCor=vec4(c,1.); oFicha=vec4(Nv.xy,uId+uTraco*.0,-vV.z);
  oFicha.z=uTraco>0.?uId:-uId;
}`;

const V_PROF = `precision highp float;${V_COMUM} void main(){ vec4 p=vec4(position,1.);
#ifdef USE_INSTANCING
 p=instanceMatrix*p;
#endif
 gl_Position=projectionMatrix*viewMatrix*modelMatrix*p; }`;
const V_TELA = `precision highp float; in vec3 position; in vec2 uv; out vec2 vUv; void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}`;

let proximoId = 1;
export const comum = {
  uCamada: { value: 0 }, // 0 pronto · 1 massa cinza · 2 cor chapada · 3 luz e sombra sem tinta (para mostrar como se faz)
  uSol: { value: new THREE.Vector3(0.5, 0.8, 0.35).normalize() }, uSombra: { value: new THREE.Color() }, uNevoa: { value: new THREE.Color() },
  uCam: { value: new THREE.Vector3() }, uNevoaD: { value: 30 }, uT: { value: 0 }, uSh: { value: null }, uShM: { value: new THREE.Matrix4() }, uPasso: { value: new THREE.Vector3(1, 1, 1) },
};
const cor = (h) => { const c = new THREE.Color(); c.setStyle(h, THREE.LinearSRGBColorSpace); return c; }; // a cor da ficha é a cor da tela
comum.uSombra.value.copy(cor('#3f4aa6')); comum.uNevoa.value.copy(cor('#cfe4f7'));
export { cor };

// o = {cor, cor2, cor3, estampa, esc, sem, brilho 0-1, metal 0-1, forca (quanto a sombra colorida domina), auto (cor viva, sem luz), traco, mapa}
export function pincel(o = {}) {
  const est = o.mapa ? 'mapa' : (o.estampa || 'lisa');
  const m = new THREE.RawShaderMaterial({
    glslVersion: THREE.GLSL3, defines: o.instancias ? { USE_INSTANCING: '' } : {}, vertexShader: V_COR, fragmentShader: fragCor(est), side: o.dupla ? THREE.DoubleSide : THREE.FrontSide,
    uniforms: {
      ...comum, uCor: { value: cor(o.cor || '#ffffff') }, uCor2: { value: cor(o.cor2 || o.cor || '#ffffff') }, uCor3: { value: cor(o.cor3 || o.cor || '#ffffff') },
      uRealce: { value: cor(o.realce || '#ffffff') }, uEsc: { value: o.esc ?? 1 }, uSem: { value: o.sem ?? 0 }, uBrilho: { value: o.brilho ?? 0 }, uMetal: { value: o.metal ?? 0 },
      uForca: { value: o.forca ?? 0.35 }, uId: { value: proximoId++ }, uAuto: { value: o.auto ?? 0 }, uVivo: { value: o.vivo ?? 0 }, uTom: { value: o.tom ?? 0.35 }, uTraco: { value: o.traco ?? 1 },
      uMapa: { value: o.mapa || null }, uDap: { value: new THREE.Vector4(...(o.folhagem || [0, 0, 1, 0])) }, uVento: { value: new THREE.Vector4(...(o.vento || [0, 0, 0, 0])) }, uTemSombra: { value: o.semSombra ? 0 : 1 }, uVeio: { value: o.veio ?? 2.6 },
    },
  });
  m.userData.pincel = true; return m;
}
// cada peça com contorno próprio precisa de um número próprio: clona o pincel barato
export function outraPeca(m) { const n = m.clone(); for (const k in comum) n.uniforms[k] = comum[k]; n.uniforms.uMapa = m.uniforms.uMapa; n.uniforms.uId = { value: proximoId++ }; n.userData.pincel = true; return n; }

export const BRILHO = 1; // camada dos transparentes (vidro, disco girando, setas de vento)

export class Desenhista {
  constructor(tela, L, A, ss = 2) {
    this.L = L; this.A = A; this.ss = ss;
    const r = this.r = new THREE.WebGLRenderer({ canvas: tela, antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
    r.setPixelRatio(1); r.setSize(L, A, false); r.autoClear = false; r.outputColorSpace = THREE.LinearSRGBColorSpace; r.toneMapping = THREE.NoToneMapping;
    const W = L * ss, H = A * ss, dt = new THREE.DepthTexture(W, H, THREE.UnsignedIntType);
    this.g = new THREE.WebGLRenderTarget(W, H, { count: 2, depthTexture: dt, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, type: THREE.HalfFloatType });
    this.b = new THREE.WebGLRenderTarget(W, H, { depthTexture: dt, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, type: THREE.UnsignedByteType });
    const sd = new THREE.DepthTexture(SOMBRA, SOMBRA, THREE.UnsignedIntType); sd.compareFunction = THREE.LessEqualCompare; sd.minFilter = sd.magFilter = THREE.LinearFilter;
    this.s = new THREE.WebGLRenderTarget(SOMBRA, SOMBRA, { depthTexture: sd }); comum.uSh.value = sd;
    this.sol = new THREE.OrthographicCamera(-5, 5, 5, -5, 0.1, 80);
    this.prof = new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: V_PROF, fragmentShader: 'precision highp float; out vec4 o; void main(){o=vec4(1.);}', side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: 1.5, polygonOffsetUnits: 2, colorWrite: false });
    this.plano = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); this.plano.frustumCulled = false; this.cp = new THREE.Scene(); this.cp.add(this.plano); this.cc = new THREE.Camera();
    this.mt = new THREE.RawShaderMaterial({
      glslVersion: THREE.GLSL3, depthTest: false, depthWrite: false, vertexShader: V_TELA, uniforms: { uC: { value: this.g.textures[0] }, uF: { value: this.g.textures[1] }, uPx: { value: new THREE.Vector2(1 / W, 1 / H) }, uGr: { value: 1.35 * ss }, uT: { value: 0 }, uTinta: { value: cor('#1a1222') }, uLonge: { value: 16 }, uCamada: comum.uCamada },
      fragmentShader: `precision highp float; in vec2 vUv; out vec4 o; uniform sampler2D uC,uF; uniform vec2 uPx; uniform float uGr,uT,uLonge,uCamada; uniform vec3 uTinta;
      ${RUIDO}
      vec4 F(vec2 d){return texture(uF,vUv+d*uPx);}
      vec3 nn(vec4 f){return vec3(f.xy,sqrt(max(0.,1.-dot(f.xy,f.xy))));}
      void main(){ vec4 c=F(vec2(0.)); vec3 k=texture(uC,vUv).rgb; float perto=c.w<=0.?1e4:c.w; float e=0.,dob=0.; float mind=perto;
        float g=uGr*mix(1.,.5,smoothstep(uLonge*.4,uLonge*1.4,perto)); g*=.8+.45*vn2(vUv*vec2(34.,60.));
        for(int i=0;i<8;i++){ float a=float(i)*.785398; vec2 d=vec2(cos(a),sin(a))*g*.5; vec4 f=F(d); float z=f.w<=0.?1e4:f.w; mind=min(mind,z);
          bool mudo=(f.z<0.&&c.z<0.); if(abs(abs(f.z)-abs(c.z))>.25&&!mudo) e=1.;
          else if(!mudo&&abs(z-perto)>.035*min(z,perto)+.004) e=1.;
          else if(!mudo) dob=max(dob,smoothstep(.22,.5,1.-dot(nn(f),nn(c)))); }
        float some=1.-smoothstep(uLonge*.7,uLonge*3.2,mind)*.72;
        vec3 t=mix(uTinta,k*.35,.28); k=mix(k,t,max(e*some,dob*.78*some)*step(uCamada,.5));
        o=vec4(k,1.); }`,
    });
    this.mf = new THREE.RawShaderMaterial({
      glslVersion: THREE.GLSL3, depthTest: false, depthWrite: false, vertexShader: V_TELA, uniforms: { uB: { value: this.b.texture }, uPx: { value: new THREE.Vector2(1 / W, 1 / H) }, uBorrao: { value: new THREE.Vector2() } },
      fragmentShader: `precision highp float; in vec2 vUv; out vec4 o; uniform sampler2D uB; uniform vec2 uPx,uBorrao; void main(){ vec3 s=vec3(0.);
        if(dot(uBorrao,uBorrao)>1e-8){ for(int i=0;i<24;i++){ s+=texture(uB,vUv+uBorrao*((float(i)+.5)/24.-.5)).rgb; } s/=24.; }
        else { for(int y=0;y<2;y++)for(int x=0;x<2;x++) s+=texture(uB,vUv+(vec2(x,y)-.5)*uPx).rgb; s*=.25; }
        float l=dot(s,vec3(.3,.59,.11)); s=mix(vec3(l),s,1.06); vec2 q=vUv-.5; s*=1.-.10*smoothstep(.25,.62,dot(q,q)); o=vec4(s,1.); }`,
    });
  }
  tela(m, alvo) { this.plano.material = m; this.r.setRenderTarget(alvo); this.r.render(this.cp, this.cc); }
  // foco = {c: ponto, r: raio} região onde a sombra é nítida
  desenha(cena, cam, t, foco, borrao) {
    const r = this.r; comum.uT.value = t; cam.updateMatrixWorld(); comum.uCam.value.setFromMatrixPosition(cam.matrixWorld);
    cena.updateMatrixWorld();
    const s = this.sol, R = foco.r; s.left = s.bottom = -R; s.right = s.top = R; s.near = 0.1; s.far = 60 + R * 4; s.updateProjectionMatrix();
    s.position.copy(foco.c).addScaledVector(comum.uSol.value, 30 + R); s.up.set(0, 0, 1); s.lookAt(foco.c); s.updateMatrixWorld();
    comum.uShM.value.multiplyMatrices(s.projectionMatrix, s.matrixWorldInverse); comum.uPasso.value.x = R / 3;
    const semS = []; cena.traverse(o => { if (o.isMesh && o.visible && (o.userData.semSombra || o.layers.mask !== 1)) { semS.push(o); o.visible = false; } });
    cena.overrideMaterial = this.prof; r.setRenderTarget(this.s); r.clear(); r.render(cena, s); cena.overrideMaterial = null; semS.forEach(o => (o.visible = true));
    r.setRenderTarget(this.g); r.setClearColor(0x000000, 0); r.clear(); cam.layers.set(0); r.render(cena, cam);
    this.mt.uniforms.uT.value = t; this.tela(this.mt, this.b);
    r.setRenderTarget(this.b); cam.layers.set(BRILHO); r.render(cena, cam); cam.layers.set(0);
    this.mf.uniforms.uBorrao.value.set(borrao ? borrao[0] : 0, borrao ? borrao[1] : 0); r.setRenderTarget(null); this.tela(this.mf, null);
  }
}
