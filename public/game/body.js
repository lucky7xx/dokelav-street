// Skin, hair and eyes. Added on top of the village shading (shade.js) for people who are near.
import * as THREE from 'three';
import { patch, U } from './shade.js';

// pores and fine lines, as a height picture that repeats: many small pits of different size
let pore; function pores() { if (pore) return pore; const n = 256, h = new Float32Array(n * n).fill(1); let s = 31; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 2600; i++) { const x = r() * n, y = r() * n, R = 1.2 + r() * r() * 2.6, d = .25 + r() * .6, e = .7 + r() * .6; for (let j = -4; j <= 4; j++) for (let k = -4; k <= 4; k++) { const q = Math.hypot(k * e, j / e) / R; if (q < 1) { const o = ((y + j + n | 0) % n) * n + (x + k + n | 0) % n; h[o] = Math.min(h[o], 1 - d * (1 - q * q)); } } }
  const d = new Uint8Array(n * n * 4); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const i = y * n + x, w = .5 + .5 * Math.sin((x + 9 * Math.sin(y * .0491)) * .2945) * Math.sin(y * .1227 + 1.3), v = h[i] * (.94 + .06 * w) - r() * .05; d[i * 4] = d[i * 4 + 1] = d[i * 4 + 2] = Math.max(0, v) * 255; d[i * 4 + 3] = 255; }
  pore = new THREE.DataTexture(d, n, n); pore.wrapS = pore.wrapT = THREE.RepeatWrapping; pore.magFilter = THREE.LinearFilter; pore.minFilter = THREE.LinearMipmapLinearFilter; pore.generateMipmaps = true; pore.anisotropy = 4; pore.needsUpdate = true; return pore; }

const SUN = code => `#include <lights_fragment_begin>\n#if NUM_DIR_LIGHTS > 0\n{ vec3 L=directLight.direction,S=directLight.color; ${code} }\n#endif`;
const KIND = {
  skin: s => { s.uniforms.uPore = { value: pores() };
    return s.fragmentShader.replace('uniform vec3 uBounce;', `uniform vec3 uBounce;uniform sampler2D uPore;
      vec3 bump(vec3 n,float h,float k){vec3 x=dFdx(vViewPosition),y=dFdy(vViewPosition),a=cross(y,n),b=cross(n,x);float d=dot(x,a);vec3 g=sign(d)*(dFdx(h)*a+dFdy(h)*b);return normalize(abs(d)*n+k*g);}`)
      // blood and sun are never even: a little redder here, a little paler there
      .replace('#include <color_fragment>', `#include <color_fragment>\nfloat pr=texture2D(uPore,vMapUv*uPoreN).r,pf=1.-smoothstep(1.2,5.,length(vViewPosition)); { vec3 a=texture2D(uGrime,vMapUv*2.3).rgb,b=texture2D(uGrime,vMapUv.yx*9.1+.4).rgb; float m=a.b*.6+b.b*.4; diffuseColor.rgb*=mix(vec3(.93,.885,.86),vec3(1.05,1.045,1.05),smoothstep(.25,.75,m)); diffuseColor.rgb*=mix(1.,.91+.11*pr,pf); diffuseColor.rgb=mix(vec3(dot(diffuseColor.rgb,vec3(.3,.59,.11))),diffuseColor.rgb,.80); }`.replace('uPoreN', '46.'))
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=clamp(roughness+.08-.07*smoothstep(.3,.9,texture2D(uGrime,vMapUv*5.).b)+(1.-pr)*.12*pf,.32,1.);')
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nnormal=bump(normal,pr,.00018*pf);')
      .replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\nmaterial.specularColor*=.72;material.specularColorBlended*=.72;')
      // light goes into skin and comes out redder a little further on: a soft warm edge where light turns into shade
      .replace('#include <lights_fragment_begin>', SUN('float n=dot(geometryNormal,L),w=clamp((n+.38)/1.38,0.,1.);reflectedLight.directDiffuse+=S*RECIPROCAL_PI*diffuseColor.rgb*max(w*w-max(n,0.),0.)*vec3(.62,.24,.13); float e=pow(1.-max(dot(geometryNormal,geometryViewDir),0.),3.);reflectedLight.directSpecular+=S*e*max(n,0.)*.018;'))
      .replace('#include <aomap_fragment>', '#include <aomap_fragment>\nreflectedLight.indirectDiffuse*=vec3(1.02,.985,.96);'); },
  hair: s => s.fragmentShader
      .replace('#include <color_fragment>', '#include <color_fragment>\nfloat st=diffuseColor.r/max(.02,vColor.r); diffuseColor.rgb*=vec3(.50,.44,.41);')
      .replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\nmaterial.specularColor*=.22;material.specularColorBlended*=.22;')
      // hair shines in bands across the strands, not in a round spot: one pale band and a second one in the colour of the hair
      .replace('#include <lights_fragment_begin>', SUN(`vec3 dn=(viewMatrix*vec4(0.,-1.,0.,0.)).xyz,T=normalize(dn-geometryNormal*dot(dn,geometryNormal)+geometryNormal*(.34*(st-.7))),H=normalize(L+geometryViewDir);float a=dot(T,H),b=dot(normalize(T+geometryNormal*.16),H),f=max(dot(geometryNormal,L)*.7+.3,0.);
        reflectedLight.directSpecular+=S*f*((.35+st)*(vec3(.0105,.0100,.0096)*pow(max(1.-a*a,0.),140.)+(diffuseColor.rgb*.8+.0015)*pow(max(1.-b*b,0.),26.)*.34));`))
      .replace('#include <aomap_fragment>', '#include <aomap_fragment>\nreflectedLight.indirectDiffuse=reflectedLight.indirectDiffuse*1.3+diffuseColor.rgb*.05+.0012;'),
  eye: s => s.fragmentShader
      // the white of the eye is not white; the upper lid throws a shadow on it
      .replace('#include <color_fragment>', '#include <color_fragment>\n{ float l=dot(diffuseColor.rgb,vec3(.3,.59,.11)),w=smoothstep(.25,.6,l); diffuseColor.rgb=mix(diffuseColor.rgb*1.05,diffuseColor.rgb*vec3(.78,.70,.66),w); }')
      .replace('#include <aomap_fragment>', '#include <aomap_fragment>\n{ float u=(vec4(normal,0.)*viewMatrix).y,o=mix(1.,.34,smoothstep(-.05,.62,u))*mix(1.,.62,smoothstep(.55,.95,1.-max(dot(normal,normalize(vViewPosition)),0.))); reflectedLight.directDiffuse*=o; reflectedLight.indirectDiffuse*=o; reflectedLight.indirectSpecular*=.75; }')
      // the wet shine: a small sharp picture of the sun
      .replace('#include <lights_fragment_begin>', SUN('vec3 H=normalize(L+geometryViewDir);reflectedLight.directSpecular+=S*.9*smoothstep(.9972,.9990,dot(geometryNormal,H));')),
};
export function flesh(m, kind) { patch(m); const first = m.onBeforeCompile, key = m.customProgramCacheKey(); m.onBeforeCompile = (s, r) => { first(s, r); s.fragmentShader = KIND[kind](s); }; m.customProgramCacheKey = () => key + kind; return m; }
