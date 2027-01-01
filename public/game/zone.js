// The realistic street: the 20 metres in front of the home. Surfaces (shader), trees and small things. The rest of the village is not touched.
// To make more of the village look like this, widen ZONE and add things to buildZone.
export const ZONE = { x0: -14, x1: 14, z0: -3.4, z1: 17.4 };
// pictures in tex/st: NAME_c colour, NAME_n bumps, NAME_a shade / roughness / height or paint. Made by tools/build-street.mjs
export const SURFACES = ['road', 'gravel', 'litter', 'plaster', 'peel', 'concrete', 'worn', 'brick', 'wood', 'rust', 'bark'];
export const ZONE_CARDS = ['neem', 'sprig', 'fallen'];
const S = Object.fromEntries(SURFACES.map((n, i) => [n, i + '.']));

// ---------- shader ----------
// TEX names in the order of kit.js: 1 plaster 2 paint 3 concrete 4 dirt 5 field 6 furrow 7 stubble 8 brick 9-11 cladding 12 check 13 groove 14 rust 15 clay 16 bark 17 wood 18 cloth
export const zonePars = LITE => `uniform sampler2DArray uStC;uniform sampler2DArray uStN;uniform sampler2DArray uStA;uniform sampler2D uWays;const float AG[8]=float[](.12,.24,.4,.54,.66,.76,.88,1.);
#define sC(u,l) texture(uStC,vec3((u).x,-(u).y,l)).rgb
#define sN(u,l) (texture(uStN,vec3((u).x,-(u).y,l)).xyz*2.-1.)
#define sA(u,l) texture(uStA,vec3((u).x,-(u).y,l)).rgb
float gB(vec2 u){return texture2D(uGrime,u).b;}
vec3 dry(vec3 c){return mix(vec3(dot(c,vec3(.3,.59,.11))),c,.62)*vec3(1.22,1.16,.82);}
vec2 turn(vec2 u){return vec2(.8*u.x-.6*u.y,.6*u.x+.8*u.y);}
float blob(vec2 p,vec2 c,vec2 r){vec2 d=(p-c)/r;return exp(-dot(d,d));}
// sets: col (finished colour), N (bumps: along, across, out), R roughness, O shade in the cracks. Gives back how much of it to use.
float street(int ly,vec2 uvm,vec3 paint,out vec3 col,out vec3 N,out float R,out float O){
  N=vec3(0.,0.,1.);R=.9;O=1.;col=paint;vec3 p=vWP,an=abs(vWN);
  float w=1.-smoothstep(${LITE ? '24.,36.' : '75.,110.'},distance(cameraPosition,p));if(ly==0||ly==12||ly==13||ly==18||ly>=5&&ly<=7||w<=0.)return 0.; // far away the plain look is enough
  bool up=an.y>.6;float age=AG[(vCode>>12)&7];
  vec2 u=an.y>.7?p.xz:an.x>an.z?p.zy:p.xy;vec2 mp=(p.xz-vec2(-696.,-516.))/vec2(1116.,1122.);float gy=p.y-texture2D(uLand,mp).r;
  float n1=gB(p.xz*.043),n2=gB(u*.17+.3),n3=gB(u*.63+.1);
  if(ly==4){ // ---- the ground: hard earth, two wheel tracks, loose grit at the edges, fallen leaves, damp places
    vec2 q=turn(u);vec3 a=sC(u*.43,${S.road}),b=sC(q*.29+.3,${S.road}),g=sC(q*.62,${S.gravel}),ha=sA(u*.43,${S.road}),hg=sA(q*.62,${S.gravel});
    vec2 ways=texture2D(uWays,mp).rg;float r=abs(p.x)<4.2&&p.z>-8.&&p.z<104.?abs(p.x-sin(p.z*.07)*.15):ways.r*4.,track=exp(-pow((r-.8+(n2-.5)*.16)/.25,2.))*(.55+.45*n3),edge=smoothstep(1.3,2.5,r+(n2-.5)*1.5);edge=mix(edge,.25+.7*n2,smoothstep(2.8,3.7,r));
    float mg=smoothstep(.32,.68,edge*.95+.28*(1.-track)*n3+(hg.b-.5)*.55-track*.3);
    vec3 e=mix(a,b,smoothstep(.38,.62,n1*.5+n2*.5+(ha.b-.5)*.25));col=mix(e,g*1.05,mg);
    col*=vec3(.92,.84,.73)*(.72+.42*n1+.3*(n2-.5));col=mix(col,vec3(dot(col,vec3(.3,.59,.11)))*vec3(1.1,1.,.86),.35*smoothstep(.4,.8,n2));col*=1.-.26*track;col*=1.+.16*(1.-track)*smoothstep(.5,.15,r);
    N=mix(${LITE ? `sN(u*.43,${S.road})` : `mix(sN(u*.43,${S.road}),sN(q*.29+.3,${S.road}),.35)`},sN(q*.62,${S.gravel}),mg)*vec3(1.5,1.5,1.);N.xy*=1.-.45*track;if(abs(p.x)<4.2)N.x+=track*(r-.8)*sign(p.x)*1.1;
    R=mix(mix(ha.g,hg.g,mg),.8,track*.4);O=mix(ha.r,hg.r,mg);
    float lf=ways.g*1.1+smoothstep(2.1,2.9,r)*.3*n1;lf=smoothstep(.52,.8,lf*(.55+.9*n3)+(n2-.5)*.5);
    if(lf>.01){vec3 al=sA(q*.9,${S.litter});lf*=smoothstep(.25,.5,al.b+lf*.45);col=mix(col,dry(sC(q*.9,${S.litter})),lf*.85);${LITE ? `` : `N=mix(N,sN(q*.9,${S.litter})*vec3(1.3,1.3,1.),lf);`}R=mix(R,.85,lf);O=mix(O,al.r,lf);}
    float wet=smoothstep(.3,.62,max(blob(p.xz,vec2(-2.7,5.5),vec2(.8,1.15))*1.25,blob(p.xz,vec2(2.35,7.2),vec2(.34,4.6))*.85)*(.6+.8*n3)+(.5-ha.b)*.25);wet=max(wet,.8*smoothstep(.80,.92,gB(p.xz*.031+.37)*.7+n3*.3));
    col*=1.-.52*wet;R=mix(R,.3+.25*ha.g,wet);N.xy*=1.-.5*wet;
    return w; }
  if(ly<=2){ // ---- painted walls: uneven plaster, cracks, paint that comes off, damp that climbs from the ground
    vec2 q=u*.47+vec2(age*3.7,0.);vec3 a=sC(u*.4,${S.plaster}),aa=sA(u*.4,${S.plaster}),c=sC(q,${S.peel}),ca=sA(q,${S.peel});
    float h=gy-.38,low=up?0.:smoothstep(.95,.02,h+(n2-.5)*.9),dm=age*(.62*smoothstep(.47,.72,gB(u*.071+age)*.55+n2*.45)+.95*low);
    float off=smoothstep(.55,.3,ca.b)*smoothstep(.1,.42,dm);off=max(off,smoothstep(.70,.82,dm*.85+(aa.b-.5)*.35+(n3-.5)*.35));
    vec3 pa=mix(a,c,.35+.4*age)*paint;pa*=1.+(n1-.5)*.22*age;pa*=mix(1.,.55+.45*ca.r,smoothstep(.05,.4,dm)); // the cracks are darker
    vec3 raw=vec3(.46,.40,.325)*(a.g*1.35)*clamp(.42+1.1*dot(paint,vec3(.3,.59,.11)),.45,1.);col=mix(pa,raw,off);
    float tide=(up?0.:1.)*age*smoothstep(.0,.12,.42+.5*n2-h),line=(up?0.:1.)*age*exp(-pow((.44+.5*n2-h)/.045,2.));col*=1.-.36*tide*(.6+.6*n3);col=mix(col,vec3(.72,.69,.62)*clamp(.2+1.3*dot(paint,vec3(.3,.59,.11)),.2,1.),line*.22);
    N=sN(u*.4,${S.plaster})*vec3(1.1,1.1,1.)+vec3(sN(q,${S.peel}).xy*(.6+2.2*min(1.,dm*1.5)),0.);N.xy+=off*(1.-off)*1.2*(vec2(n3,n2)-.5);
    R=mix(clamp(.55+.45*aa.g,0.,1.),.95,off)-.18*tide;O=mix(1.,ca.r,.4+.6*min(1.,dm))*mix(1.,aa.r,.25);return w; }
  if(ly==3){ // ---- cement: old stains, hair cracks, dust and oil on top
    vec3 a=sC(u*.33,${S.worn}),aa=sA(u*.33,${S.worn}),b=sC(turn(u)*.41,${S.concrete}),ba=sA(turn(u)*.41,${S.concrete});float m=smoothstep(.36,.64,n2*.6+n1*.4);
    col=mix(a,b,m)*paint*(.84+.34*n2);N=${LITE ? `sN(turn(u)*.41,${S.concrete})` : `mix(sN(u*.33,${S.worn}),sN(turn(u)*.41,${S.concrete}),m)`}*vec3(2.2,2.2,1.);R=mix(aa.g,ba.g,m);O=mix(aa.r,ba.r,m);
    if(up&&vWN.y<0.){col*=.9;}else if(up){float dust=smoothstep(.42,.78,n2*.55+gB(u*.31+.6)*.45);col=mix(col,sC(u*.5,${S.road})*.92,dust*.5);R=mix(R,.95,dust*.5);
      float oil=smoothstep(.35,.7,blob(p.xz,vec2(-5.6,9.35),vec2(.34,.3))*(.7+.6*n3)+.12);float wet=smoothstep(.3,.6,blob(p.xz,vec2(-4.3,5.55),vec2(1.5,.55))*(.55+.9*n3));col*=(1.-.6*oil)*(1.-.45*wet);R=mix(R,.28,max(oil*.7,wet*.8));
      float lf=smoothstep(.55,.85,texture2D(uWays,mp).g*(.5+.9*n3)+(n2-.5)*.4);if(lf>.01){vec3 al=sA(u*.9,${S.litter});lf*=smoothstep(.3,.55,al.b+lf*.3);col=mix(col,dry(sC(u*.9,${S.litter})),lf);${LITE ? `` : `N=mix(N,sN(u*.9,${S.litter}),lf);`}O=mix(O,al.r,lf);} }
    else {float run=smoothstep(.45,.8,gB(vec2(u.x*.55,u.y*.07))*.7+n3*.3);col*=1.-.3*run;float low=smoothstep(.4,.0,gy+(n2-.5)*.4);col=mix(col,sC(u*.5,${S.road})*.8,low*.55);}
    return w; }
  if(ly==8){vec2 q=u*.62;vec3 a=sA(q,${S.brick});col=sC(q,${S.brick})*paint*(.75+.5*n2);N=sN(q,${S.brick})*vec3(1.4,1.4,1.);R=a.g;O=a.r;return w;}
  if(ly==17){ // ---- doors and frames: paint worn down to the wood
    vec2 q=vec2(u.y,u.x)*vec2(.8,1.5);vec3 a=sA(q,${S.wood});float wr=smoothstep(.45,.15,a.b)*smoothstep(.42,.74,n2*.45+n3*.45+.3*smoothstep(1.3,.2,gy));col=mix(sC(q,${S.wood})*paint*.95,vec3(.16,.115,.085)*(.5+sC(q,${S.wood}).g),wr*.75);col*=.8+.4*n3;N=sN(q,${S.wood})*vec3(2.,2.,1.);N.xy=N.yx;R=mix(.5+.2*n3,.9,wr);O=a.r;return w; }
  if(ly==15||ly>=9&&ly<=11){ // ---- roof tiles and stone cladding keep their picture, but get old: black streaks, dust, uneven shine
    vec3 old=texture(uMapA,vec3(uvm,float(ly-1))).rgb,a=sA(u*.33,${S.worn}),c=sC(u*.33,${S.worn});float st=smoothstep(.42,.8,n2*.5+gB(vec2(u.x*.6,u.y*.13))*.5)*age;col=old*paint*mix(vec3(1.),vec3(.42,.40,.36),st*.75)*(.78+.45*n3);col=mix(col,col*c*1.5,.45);R=.6+.35*a.g;O=a.r;N=texture(uNrmA,vec3(uvm,float(ly-1))).xyz*2.-1.;return ly==15?w*.9:w;}
  if(ly==14){vec3 a=sA(u*.5,${S.rust});col=sC(u*.5,${S.rust})*paint;N=sN(u*.5,${S.rust})*vec3(1.5,1.5,1.);R=a.g;O=a.r;return w;}
  if(ly==16){vec2 q=u*vec2(1.5,.55);vec3 a=sA(q,${S.bark});col=sC(q,${S.bark})*paint*(.7+.6*a.r);N=sN(q,${S.bark})*vec3(1.6,1.6,1.);R=.95;O=a.r;return w;}
  return 0.; }`;
// used right after the old colour has been worked out
export const zoneColor = `vec3 zc,zn;float zr,zo;float zw=street(ly,mu,vColor.rgb,zc,zn,zr,zo);diffuseColor.rgb=mix(diffuseColor.rgb*vColor.rgb,zc,zw);
#ifdef PHONE
if(ly==4)diffuseColor.rgb*=vec3(.80,.755,.68);else if(ly==3)diffuseColor.rgb*=.86;else if(ly==1||ly==2)diffuseColor.rgb*=.93; // phones: the large pale surfaces fill most of an upright screen
#endif
`;
export const zoneNormal = `if(zw>0.){ vec3 a=abs(vWN); bool f=a.y>.7; vec3 T=f||a.z>=a.x?vec3(1.,0.,0.):vec3(0.,0.,1.),B=f?vec3(0.,0.,1.):vec3(0.,1.,0.); vec3 g=normalize(vNormal)*faceDirection; normal=normalize(mix(normal,normalize(g*zn.z+(viewMatrix*vec4(T*zn.x+B*zn.y,0.)).xyz),zw)); }`;
export const zoneShade = `{ float o=mix(1.,zo,zw); reflectedLight.indirectDiffuse*=o; reflectedLight.indirectSpecular*=o*o; reflectedLight.directDiffuse*=mix(1.,o,.4); }`;

// Leaves of the new trees: the whole crown leans in slow gusts, every twig has its own swing, and light shines through.
export const zoneWind = `{ int cd=vCode&31; if(cd==8||cd==9){ float gust=.35+.65*(.5+.5*sin(uTime*.37+position.x*.11+position.z*.17))*(.6+.4*sin(uTime*.93+position.z*.3)),h=max(0.,uv.y)*.06,ph=position.x*2.1+position.z*1.7; float lean=cd==8?gust*.045:0.; transformed.x+=lean*sin(uTime*.8+position.z*.15)+gust*h*sin(uTime*2.1+ph); transformed.z+=lean*.6*cos(uTime*.7+position.x*.2)+gust*h*.8*cos(uTime*1.7+ph*1.3); transformed.y-=gust*h*.5*sin(uTime*2.6+ph*.7); } }`;
export const zoneThrough = `{ int cd=vCode&31; if(cd==8||cd==9){ float back=max(0.,dot(-geometryNormal,directLight.direction)),see=pow(max(0.,dot(geometryViewDir,-directLight.direction)),4.); reflectedLight.directDiffuse+=directLight.color*RECIPROCAL_PI*diffuseColor.rgb*vec3(1.1,1.12,.42)*(back*.26+see*.75); } }`;

// ---------- trees and things ----------
export function buildZone(k, { LITE, rng, HOME, lev }) {
  const col = k.col.length, r0 = k.r, r = k.r = rng(4021), T = 6.283, pick = a => a[Math.floor(r() * a.length)];
  // a smooth, slightly bent branch, thinner at the end
  const limb = (P, R0, R1, seg) => { const n = P.length - 1, at = t => { const f = Math.min(n - 1e-6, t * n), i = Math.floor(f), h = f - i, g = d => P[Math.max(0, Math.min(n, i + d))]; return [0, 1, 2].map(q => { const [a, b, c, d] = [g(-1)[q], g(0)[q], g(1)[q], g(2)[q]]; return .5 * (2 * b + (c - a) * h + (2 * a - 5 * b + 4 * c - d) * h * h + (3 * b - a - 3 * c + d) * h * h * h); }); };
    k.grid('bark', LITE ? Math.min(6, seg) : seg, Math.ceil(n * (LITE ? 2 : 3)), (u, v) => { const p = at(v), q = at(Math.min(1, v + .02)), o = at(Math.max(0, v - .02)), d = q.map((x, i) => x - o[i]), l = Math.hypot(...d), t = d.map(x => x / l), h = Math.abs(t[1]) > .8 ? [1, 0, 0] : [0, 1, 0]; let a = [t[1] * h[2] - t[2] * h[1], t[2] * h[0] - t[0] * h[2], t[0] * h[1] - t[1] * h[0]]; const m = Math.hypot(...a); a = a.map(x => x / m); const b = [t[1] * a[2] - t[2] * a[1], t[2] * a[0] - t[0] * a[2], t[0] * a[1] - t[1] * a[0]], A = -u * T, root = P[0][1] < .2 ? Math.exp(-v * n * 2.2) : 0, R = (R0 + (R1 - R0) * v ** .8) * (1 + root * (.75 + .3 * Math.sin(A * 3 + P[0][2]))) * (1 + .06 * Math.sin(A * 2 + v * 9)), c = Math.cos(A) * R, s = Math.sin(A) * R; return [0, 1, 2].map(i => p[i] + a[i] * c + b[i] * s); }); return at; };
  const norm = v => { const l = Math.hypot(...v) || 1; return v.map(x => x / l); };
  // one spray of leaves from p, growing along d and hanging down a little
  const spray = (m, p, d, L, C) => { const A = r() * T, up = norm([d[0], d[1] - .25, d[2]]), h = [Math.cos(A), (r() - .5) * .6, Math.sin(A)], u = norm([up[1] * h[2] - up[2] * h[1], up[2] * h[0] - up[0] * h[2], up[0] * h[1] - up[1] * h[0]]), b = .72 + r() * .5, c = C * b; k.card(k.part(m), p, u.map(x => x * L * .5), up.map(x => x * L), norm([d[0] * .8, .55 + d[1] * .5, d[2] * .8]), [c * (1 + (r() - .5) * .16), c, c * (.92 + r() * .1)]); };
  const neem = (x, z, h, R, lean = 0) => { const a0 = r() * T, top = [x + lean, h * .46, z + (r() - .5) * .3], trunk = limb([[x, -.25, z], [x + .03, h * .15, z], [x + lean * .5 + .06, h * .32, z + .05], top], .055 + h * .016, .045 + h * .009, 12), ends = [];
    const n = 5; for (let i = 0; i < n; i++) { const a = a0 + i * T / n + (r() - .5) * .5, e = .55 + r() * .5, L = R * (.85 + r() * .35), s = trunk(.78 + .22 * i / n), m = [s[0] + Math.cos(a) * L * .45, s[1] + h * .17 * e + .15, s[2] + Math.sin(a) * L * .45], q = [s[0] + Math.cos(a + .2) * L * .9, s[1] + h * (.2 + .24 * e), s[2] + Math.sin(a + .2) * L * .9]; limb([s, m, q], .03 + h * .006, .016, 7); ends.push([q, a], [m, a + 1.2]);
      for (let j = 0; j < 3; j++) { const b = a + (j - 1) * .85 + (r() - .5) * .4, f = .5 + .16 * j, o = [0, 1, 2].map(w => m[w] + (q[w] - m[w]) * f), t = [o[0] + Math.cos(b) * R * .42, o[1] + h * (.07 + r() * .1), o[2] + Math.sin(b) * R * .42]; limb([o, [(o[0] + t[0]) / 2, (o[1] + t[1]) / 2 + .05, (o[2] + t[2]) / 2], t], .015, .006, 4); ends.push([t, b]); } }
    const c = [top[0], h * .76, top[2]]; ends.push([[top[0], h * .9, top[2]], a0]);
    for (const [e, a] of ends) for (let i = 0, N = LITE ? 8 : 17; i < N; i++) { const b = a + (r() - .5) * 4.4, v = -.5 + r() * 1.35, q = Math.sqrt(1 - Math.min(.98, v * v * .7)), d = norm([Math.cos(b) * q, v, Math.sin(b) * q]), g = r() * .32, p = [e[0] + d[0] * g, e[1] + d[1] * g * .8, e[2] + d[2] * g], out = norm([p[0] - c[0], (p[1] - c[1]) * 1.1, p[2] - c[2]]), far = Math.min(1, Math.hypot(p[0] - c[0], p[1] - c[1], p[2] - c[2]) / R); spray('leafNeem', p, norm([d[0] + out[0] * .7, d[1] * .8 + out[1] * .5, d[2] + out[2] * .7]), (LITE ? .82 : .66) * (.8 + r() * .5), .55 + .5 * far + .12 * out[1]); } };
  const bush = (x, y, z, R, h, n, m = 'leafSprig') => { for (let i = 0; i < (LITE ? n * 1.1 : n * 2.6); i++) { const a = r() * T, e = r(), d = norm([Math.cos(a) * (.35 + e), .9 - e * .5, Math.sin(a) * (.35 + e)]), g = r() * .85; spray(m, [x + Math.cos(a) * R * e * .85, y + h * g * (1 - e * .4), z + Math.sin(a) * R * e * .7], d, (LITE ? .4 : .3) * (.75 + r() * .5), .55 + .5 * g + .3 * e); } };
  const fallen = (x, z, w, n, y = .05) => { for (let i = 0; i < (LITE ? n * .6 : n); i++) { const a = r() * T, L = .34 + r() * .3, q = [x + (r() + r() - 1) * w[0], y + i * .0006, z + (r() + r() - 1) * w[1]]; k.card(k.part('fallen'), [q[0] - Math.sin(a) * L * .5, q[1], q[2] - Math.cos(a) * L * .5], [Math.cos(a) * L * .5, 0, -Math.sin(a) * L * .5], [Math.sin(a) * L, .004, Math.cos(a) * L], [0, 1, 0], [.9, .9, .9]); } };

  // ---- west: the trees in front of the next house, the creeper at the door of the home, leaves on the platform
  k.group('Home street - trees', false, HOME);
  for (const [z, h, R, l] of [[9.9, 6, 1.35, .15], [11.6, 6.9, 1.6, -.1], [13.2, 5.7, 1.75, .2], [15.2, 4.6, 1.5, 0]]) neem(-4 - R * .2, z, h, R, l);
  bush(-4.1, .32, 11.2, .55, .9, 26); bush(-4, .32, 12.4, .7, 1.15, 34); bush(-4.2, .32, 13.9, .5, .8, 22); k.leaves('flowerPink', -4, 1.05, 12.5, .7, .5, 1.1, 50, .07);
  bush(-5.9, 2.35, 7.6, .55, .8, 46); bush(-5.72, 1.75, 7.9, .3, .6, 14);
  fallen(-4.6, 12.3, [1.5, 3.6], 26, .335); fallen(-5.3, 7, [1, 1.3], 5, .335);
  k.group('Home street - leaves on the road', true); fallen(-2.3, 12.4, [1.5, 4.2], 22, .045); fallen(1.9, 8, [.8, 7], 8, .045); fallen(-3.4, 1, [.9, 1.8], 7, .03);
  k.group('Home street - garden plot', false, lev(-5, 1.5)); neem(-5.9, .3, 4.1, 1.25, .1); bush(-4.9, .0, .5, .6, 1., 34);

  // ---- east: a cot, water pots, slippers, a pipe and the wires of the pink house (plinth 0.45 high, wall at x = 6.5)
  k.group('Home street - things on the east side', false, lev(-3.2, 9.4)); { const F = k.side(1, 6.5), y = .45, B = (m, a, b, c, d, e, f) => F.b(m, a, b, c, d, e, f);
    // khatlo: wooden frame, woven ropes
    { const a = 3.05, b = 4.85, o = .28, q = 1.0, h = y + .42; for (const s of [a, b]) for (const e of [o, q]) k.lathe('woodOrange', 6.5 - e, y, s, [[.03, 0], [.035, .12], [.026, .16], [.036, .3], [.03, .5]], 8); for (const e of [o, q]) k.tube('woodOrange', F.P(a, h, e), F.P(b, h, e), .026, 7); for (const s of [a, b]) k.tube('woodOrange', F.P(s, h, o), F.P(s, h, q), .026, 7);
      const n = LITE ? 7 : 15, m = LITE ? 4 : 8; for (let i = 1; i < n; i++) { const s = a + (b - a) * i / n; k.tube('rope', F.P(s, h + .01, o), F.P(s, h - .035, (o + q) / 2), .007, 3); k.tube('rope', F.P(s, h - .035, (o + q) / 2), F.P(s, h + .01, q), .007, 3); } for (let i = 1; i < m; i++) { const e = o + (q - o) * i / m; k.tube('rope', F.P(a, h + .01, e), F.P((a + b) / 2, h - .03, e), .007, 3); k.tube('rope', F.P((a + b) / 2, h - .03, e), F.P(b, h + .01, e), .007, 3); }
      k.grid('quilt', LITE ? 6 : 14, LITE ? 4 : 8, (u, v) => F.P(4.15 + .62 * u, h + .055 + .02 * Math.sin(u * 9) * Math.sin(v * 7) - .03 * Math.cos(v * 6.28), o - .03 + (q - o + .1) * v)); }
    // matla: two clay water pots and a steel glass on a small cement stand
    B('conc', -.05, .95, y, y + .5, .05, .5); for (const [s, R] of [[.2, .17], [.68, .19]]) { k.lathe('matla', 6.5 - .27, y + .5, s, [[.06, 0], [R * .85, .06], [R, .17], [R * .86, .28], [R * .42, .34], [R * .4, .37], [R * .52, .4]], 16); k.lathe('steel', 6.5 - .27, y + .9, s, [[R * .56, 0], [R * .5, .02], [0, .03]], 12); } k.lathe('steel', 6.5 - .42, y + .5, .44, [[.03, 0], [.037, .1], [.03, .1]], 10);
    // slippers left at the doors
    for (const [s, o, a] of [[1.85, .38, .2], [1.98, .42, -.1], [6.15, .35, .1], [6.3, .3, .35], [7.4, .5, -.3]]) k.at(6.5 - o, s, a + 1.57, () => { k.ball(s > 6 ? 'black' : 'maroon', 0, y + .012, 0, .045, .013, .12, 8, 5); k.tube('rope', [-.035, y + .02, .01], [0, y + .05, .05], .006, 3); k.tube('rope', [.035, y + .02, .01], [0, y + .05, .05], .006, 3); });
    // broom against the wall, a bucket, a blue drum
    k.tube('straw', F.P(5.5, y, .22), F.P(5.44, y + .95, .05), .03, 6, .012); k.lathe('bluePlastic', 6.5 - .32, y, 9.05, [[.0, 0], [.2, 0], [.235, .1], [.235, .36], [.25, .38], [.235, .4], [.235, .68], [.2, .76], [.0, .77]], 16); k.lathe('redTrim', 6.5 - .7, y, 8.72, [[0, .01], [.1, 0], [.14, .24], [.15, .25]], 12);
    // pipe with a tap, grey conduit and a tangle of cables along the wall
    k.tube('pale', F.P(7, y, .05), F.P(7, 3.45, .05), .028, 7); k.tube('pale', F.P(7, y + .55, .05), F.P(7, y + .55, .16), .018, 6); k.tube('steel', F.P(7, y + .55, .16), F.P(7, y + .48, .17), .014, 5); for (const h of [1.3, 2.3, 3.1]) B('steel', 6.95, 7.05, h, h + .02, 0, .085);
    B('cream', 5.5, 5.72, 1.75, 2.02, 0, .1); B('black', 5.54, 5.68, 1.8, 1.97, .1, .106); k.tube('pale', F.P(5.61, 2.02, .04), F.P(5.61, 3.45, .04), .012, 5); k.tube('pale', F.P(1, 2.47, .03), F.P(1, 3, .03), .012, 5);
    for (let i = 0; i < 4; i++) { let p = null; for (let j = 0; j <= 22; j++) { const t = j / 22, s = -2.8 + 12 * t, q = F.P(s, 3.33 - i * .035 - .055 * Math.abs(Math.sin(t * 12.6 + i * .2)) * (1 + .3 * i), .035 + i * .012); if (p) k.tube('wire', p, q, .007 + (i % 2) * .003, 3); p = q; } }
    { const c = F.P(2.95, 3.05, .07); let p = null; for (let j = 0; j <= (LITE ? 18 : 40); j++) { const a = j * (LITE ? .9 : .5), R = .11 + .012 * Math.sin(a * 1.7), q = [c[0] - .01 * Math.sin(a), c[1] + Math.sin(a) * R, c[2] + Math.cos(a) * R]; if (p) k.tube('wire', p, q, .006, 3); p = q; } } // spare cable in a loop
    // washing on a line between the post and the wall
    k.wire(F.P(6.62, 2.55, 2.45), F.P(9.3, 2.5, .08), .1, .006, 10); k.grid('sheetPrint', LITE ? 12 : 34, LITE ? 4 : 9, (u, v) => { const s = 7.3 + .85 * u, t = (s - 6.62) / 2.68, o = 2.45 - 2.37 * t, top = 2.55 - .05 * t - .4 * t * (1 - t); const f = .25 + .75 * v; return F.P(s + .02 * Math.sin(u * 31) * v, top - .03 * Math.sin(u * 3.14 * 3) ** 2 - .86 * v - .025 * Math.sin(u * 7 + 1) * v, o + f * (.045 * Math.sin(u * 17 + v * .9) + .022 * Math.sin(u * 39 + 2))); });
    for (const q of [.78, .9]) k.grid('kurta', LITE ? 12 : 34, 1, (u, v) => { const s = 7.3 + .85 * u, t = (s - 6.62) / 2.68, o = 2.45 - 2.37 * t, top = 2.55 - .05 * t - .4 * t * (1 - t), w = q + .035 * v, f = .25 + .75 * w; return F.P(s + .02 * Math.sin(u * 31) * w, top - .03 * Math.sin(u * 3.14 * 3) ** 2 - .86 * w - .025 * Math.sin(u * 7 + 1) * w, o + .006 + f * (.045 * Math.sin(u * 17 + w * .9) + .022 * Math.sin(u * 39 + 2))); }); k.grid('kurta', LITE ? 9 : 22, LITE ? 4 : 8, (u, v) => { const s = 8.3 + .45 * u, t = (s - 6.62) / 2.68, o = 2.45 - 2.37 * t, top = 2.55 - .05 * t - .4 * t * (1 - t); const f = .2 + .8 * v; return F.P(s + (u - .5) * .1 * v, top - .78 * v - .04 * Math.sin(u * 3.14), o + f * (.04 * Math.sin(u * 13 + 1) + .018 * Math.sin(u * 27))); }); for (const s of [7.32, 7.7, 8.12, 8.34, 8.72]) { const t = (s - 6.62) / 2.68; F.b('bluePlastic', s - .008, s + .008, 2.5 - .05 * t - .4 * t * (1 - t), 2.575 - .05 * t - .4 * t * (1 - t), 2.45 - 2.37 * t - .012, 2.45 - 2.37 * t + .012); } }
  k.group('Home street - things by the brown house', false, lev(9.5, 17.3)); { const F = k.side(1, 7.6), y = .35; // bricks and sand left from building, a bicycle tyre, gas bottle place
    for (let j = 0; j < 4; j++) for (let i = 0; i < 6 - j; i++) for (let q = 0; q < 2; q++) { if (r() < .08) continue; const s = 14.95 + i * .235 + j * .06 + (r() - .5) * .02, o = .42 + q * .12 + (r() - .5) * .015; F.b('brickOne', s, s + .22, y + .001 + j * .078, y + .074 + j * .078, o, o + .108); }
    k.grid('sand', 18, 6, (u, v) => { const a = -u * T, e = 1 - v, g = e * (1 + .16 * Math.sin(a * 3) + .07 * Math.sin(a * 7)); return F.P(15.9 + Math.cos(a) * g * .8, -.03 + .33 * (1 - e * e) ** 1.2, 2.05 + Math.sin(a) * g * .55); }); F.ring('rubber', 14.55, y + .33, .1, .31, .022, 0, T, LITE ? 12 : 24);
    for (let i = 0; i < 3; i++) { let p = null; for (let j = 0; j <= 12; j++) { const t = j / 12, q = F.P(9.6 + 7.4 * t, 3.12 - i * .04 - .06 * Math.abs(Math.sin(t * 9.4)), .03 + i * .012); if (p) k.tube('wire', p, q, .008, 3); p = q; } } }

  // ---- west: things at the home and its neighbour
  k.group('Home street - things on the west side', false, HOME); { const F = k.side(-1, 6.7), y = .32;
    // tulsi kyaro: the small painted plinth with the holy basil
    { const x = -4.35, z = 3.1; k.box('hWhite', x - .24, x + .24, y, y + .12, z - .24, z + .24); k.box('ochreTrim', x - .18, x + .18, y + .12, y + .62, z - .18, z + .18); k.box('hWhite', x - .23, x + .23, y + .62, y + .7, z - .23, z + .23); k.box('maroon', x + .18, x + .19, y + .25, y + .5, z - .08, z + .08); k.box('dirt', x - .15, x + .15, y + .7, y + .715, z - .15, z + .15); for (let i = 0; i < (LITE ? 8 : 18); i++) { const a = r() * T, d = norm([Math.cos(a) * .5, 1, Math.sin(a) * .5]); spray('leafSprig', [x + Math.cos(a) * .04, y + .68, z + Math.sin(a) * .04], d, .3 + r() * .2, .85); } }
    // tap with a bucket; the wet place on the platform and road is in the shader
    k.tube('steel', [-6.66, 1.1, 5.62], [-6.48, 1.1, 5.62], .014, 6); k.tube('steel', [-6.48, 1.1, 5.62], [-6.47, 1.02, 5.62], .016, 6); k.tube('pale', [-6.66, .45, 5.62], [-6.66, 1.3, 5.62], .018, 6);
    k.lathe('bluePlastic', -5.35, y, 6.25, [[0, .01], [.11, 0], [.15, .26], [.16, .27], [.145, .27], [.1, .03]], 14); k.lathe('steel', -5.05, y, 6.5, [[0, .01], [.07, 0], [.1, .05], [.095, .05]], 12);
    // service wires from the pole to the two houses
    k.wire([-3.5, 6.5, 15.6], [-6.3, 6.9, 8.25], .35, .011, 10); k.wire([-3.5, 6.35, 15.7], [-6.25, 6.3, 15.2], .1, .011, 6); k.wire([-3.5, 6.6, 15.5], [5.4, 3.3, 9.3], .55, .01, 14); k.wire([-3.5, 6.45, 15.6], [6.3, 3.3, 9.6], .5, .009, 14);
    { let p = null; for (let j = 0; j <= 10; j++) { const t = j / 10, q = [-6.28 - .02, 3.32 - .05 * Math.abs(Math.sin(t * 9.4)), 8.4 + 7 * t]; if (p) k.tube('wire', p, q, .009, 3); p = q; } } }
  k.trees.push([-4.3, 0, 9.9], [-4.3, 0, 11.6], [-4.3, 0, 13.2], [-4.3, 0, 15.2], [-5.9, 0, .3]); k.r = r0; k.col.length = col; // none of this is in the way: you can walk past everything
  const lift = lev(-3.2, 9.4); k.drape = false; k.lift = lift; k.solid(5.45, 6.25, .3, 1, 3, 4.9); k.solid(5.9, 6.5, .3, 1.5, -.1, 1); k.lift = HOME; k.solid(-4.6, -4.1, .2, 1.3, 2.85, 3.35);
}
// paints and plants that only this street uses
export const ZONE_MATS = L => ({ leafNeem: L('neem', '#9a9c86'), leafNeemDry: L('neem', '#b39c6c'), leafNeemFar: L('neem', '#8c9677'), leafSprig: L('sprig', '#76866c'), fallen: L('fallen', '#a89a86'), rope: { color: '#b39a6c', tex: null, rough: .95, metal: 0 }, quilt: { color: '#6b4a3e', tex: null, rough: .95, metal: 0, grime: .1 }, matla: { color: '#a8664a', tex: null, rough: .9, metal: 0, grime: .2 }, bluePlastic: { color: '#1f5f9c', tex: null, rough: .45, metal: 0 }, sheetPrint: { color: '#8f4a3c', tex: null, rough: .95, metal: 0, grime: 0 }, kurta: { color: '#d9d7d0', tex: null, rough: .95, metal: 0, grime: 0 }, brickOne: { color: '#9c4f38', tex: 'concrete', rough: .9, metal: 0, grime: .2 }, sand: { color: '#cdb48c', tex: 'dirt', rough: 1, metal: 0 }, ochreTrim: { color: '#c98a2f', tex: 'paint', rough: .85, metal: 0, grime: .3 } });
