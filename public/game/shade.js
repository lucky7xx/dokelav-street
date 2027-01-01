// Realistic shading on top of three.js: baked sky light, dirt, damp streaks and wind.
import * as THREE from 'three';
export const U = { uLight: { value: null }, uLight2: { value: null }, uGrime: { value: null }, uTime: { value: 0 }, uLand: { value: null }, uBounce: { value: new THREE.Color('#8a6a4a') } };
{ const c = THREE.ShaderChunk, a = 'color = AgXOutsetMatrix * color;', phone = globalThis.LITE, deep = phone ? '1.38' : '1.17', rich = phone ? '1.34' : '1.24'; // phones: deeper shade and richer colour, because they have no fine shade data and are used in bright places
  c.tonemapping_pars_fragment = c.tonemapping_pars_fragment.replace(a, 'color=pow(max(color,vec3(0.)),vec3(' + deep + ')); color=mix(vec3(dot(color,vec3(.2126,.7152,.0722))),color,' + rich + ');' + (phone ? ' color=clamp(color,0.,1.); color=mix(color,color*color*(3.-2.*color),.3)+.03*(1.-color);' : '') + '\n' + a); } // a little more punch, like a phone camera
export function setLand(land) { // how high the ground is, so that every wall knows its own foot
  const X = 372, Z = 374, d = new Float32Array(X * Z); for (let z = 0; z < Z; z++) for (let x = 0; x < X; x++) d[z * X + x] = land(-696 + (x + .5) * 3, -516 + (z + .5) * 3); const h = new Uint16Array(X * Z); for (let i = 0; i < h.length; i++) h[i] = THREE.DataUtils.toHalfFloat(d[i]); const t = new THREE.DataTexture(h, X, Z, THREE.RedFormat, THREE.HalfFloatType); t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; U.uLand.value = t; }
export function setLight(img, X = 324, Y = 35, Z = 440, C = 5, to = 'uLight') { // 440 x 35 x 324 probes packed in one picture
  const c = document.createElement('canvas'); c.width = img.width; c.height = img.height; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(img, 0, 0); const s = x.getImageData(0, 0, c.width, c.height).data, d = new Uint8Array(X * Y * Z * 4), W = c.width;
  for (let z = 0; z < Z; z++) for (let y = 0; y < Y; y++) for (let i = 0; i < X; i++) { const p = ((y / C | 0) * Z + z) * W + y % C * X + i, a = p * 4, b = (p + C * X) * 4, o = ((z * Y + y) * X + i) * 4; d[o] = s[a]; d[o + 1] = s[a + 1]; d[o + 2] = s[a + 2]; d[o + 3] = s[b]; }
  const t = new THREE.Data3DTexture(d, X, Y, Z); t.format = THREE.RGBAFormat; t.minFilter = t.magFilter = THREE.LinearFilter; t.unpackAlignment = 1; t.needsUpdate = true; U[to].value = t;
}
export function patch(m, { grime = 0, leaf = 0, car = 0, soil = 0 } = {}) { // grime: how dirty, or the name of a shader variable that says it
  const G = k => typeof grime === 'string' ? `${k.toFixed(3)}*${grime}` : (k * grime).toFixed(2), G1 = typeof grime === 'string' ? `min(1.,1.4*${grime})` : Math.min(1, grime * 1.4).toFixed(2), only = typeof grime === 'string' ? `if(${grime}>0.)` : '';
  if (leaf) m.alphaToCoverage = true; // soft leaf edges
  m.onBeforeCompile = s => { Object.assign(s.uniforms, U, { uEnv: { value: car ? 1 : m.envMapIntensity } }); // how much of the sky this material shows: Three.js now has only one value for the whole scene
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP;varying vec3 vWN;uniform float uTime;').replace('#include <begin_vertex>', '#include <begin_vertex>\n' + (leaf ? 'float sw=uv.y*.035;transformed.x+=sin(uTime*1.7+position.x*1.3+position.z)*sw;transformed.z+=cos(uTime*1.3+position.z*1.7)*sw;' : ''))
      .replace('#include <project_vertex>', '#include <project_vertex>\nvWP=(modelMatrix*vec4(transformed,1.)).xyz;vWN=normalize(mat3(modelMatrix)*objectNormal);');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP;varying vec3 vWN;uniform mediump sampler3D uLight;uniform mediump sampler3D uLight2;uniform sampler2D uGrime;uniform sampler2D uLand;uniform float uEnv;uniform vec3 uBounce;')
      .replace('#include <color_fragment>', '#include <color_fragment>\n' + (grime ? `${only}{ vec3 an=abs(vWN); vec3 big=texture2D(uGrime,vWP.xz*.021+vWP.y*.013).rgb; diffuseColor.rgb*=1.07-.2*big.g;
        float gy=vWP.y-texture2D(uLand,(vWP.xz-vec2(-696.,-516.))/vec2(1116.,1122.)).r;
        if(an.y<.6){ float h=an.x>an.z?vWP.z:vWP.x; vec3 g=texture2D(uGrime,vec2(h*.17,vWP.y*.155)).rgb,g2=texture2D(uGrime,vec2(h*.061+.37,vWP.y*.071+.13)).rgb; float st=mix(g.r,g2.r,.45)*(.45+.55*smoothstep(1.,4.,gy))*(.55+.9*g2.b); diffuseColor.rgb*=mix(vec3(1.),vec3(.36,.33,.29),st*${G(.62)});
          diffuseColor.rgb*=mix(1.,.72+.28*smoothstep(.0,.3,gy),${G1}); float d=smoothstep(.85,.0,gy+(g.b-.5)*1.5+(g2.b-.5)*1.2); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.40,.30,.205)*(.75+.5*big.b),d*${G(.62)}); }
        else if(gy>1.){ vec3 g=texture2D(uGrime,vWP.xz*.11).rgb; diffuseColor.rgb*=mix(vec3(1.),vec3(.4,.38,.34),g.g*${G(.6)}); } }` : ''))
      .replace('#include <lights_fragment_maps>', `vec3 irr0=irradiance;
#include <lights_fragment_maps>
        { vec3 wn=normalize((vec4(normal,0.)*viewMatrix).xyz); vec3 q=(vWP+wn*.38-vec3(-112.,-2.5,-94.))/vec3(162.,17.5,220.); float vis=1.; vec4 v=vec4(.74,.5,.58,.5); vec3 q2=(vWP+wn*.6-vec3(-210.,-3.,-232.))/vec3(280.,28.,540.);
          if(${globalThis.LITE ? 'false&&' : ''}q.x>0.&&q.x<1.&&q.z>0.&&q.z<1.&&q.y<1.)v=texture(uLight,vec3(q.x,max(q.y,.02),q.z)); else if(q2.x>0.&&q2.x<1.&&q2.z>0.&&q2.z<1.&&q2.y<1.) v=texture(uLight2,vec3(q2.x,max(q2.y,.02),q2.z)); { vis=clamp(v.x+dot(v.yzw*2.-1.,wn),.1,1.15); vis*=vis*.35+.72; }
          #if defined( USE_ENVMAP ) && defined( STANDARD )
          vec3 ibl=irradiance-irr0; irradiance=irr0+mix(ibl,vec3(dot(ibl,vec3(.3,.59,.11))),.45)*vis*vec3(2.,1.92,1.76)*uEnv; ${car ? '' : 'radiance*=vis*uEnv;'}
          #endif
          irradiance+=uBounce*1.7*(1.-.5*vis)*(.55-.45*wn.y)*(.35+.65*vis); }`)
      .replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\n' + (leaf ? 'normal=normalize(vNormal);' : ''));
    if (leaf) s.fragmentShader = s.fragmentShader // far leaves keep their body, no plastic shine, and the sun glows through leaves that stand against it
      .replace('#include <map_fragment>', '#include <map_fragment>\n{ vec2 sz=vec2(textureSize(map,0)),gx=dFdx(vMapUv*sz),gy=dFdy(vMapUv*sz); float lod=max(0.,.5*log2(max(dot(gx,gx),dot(gy,gy))+1e-6)); diffuseColor.a*=1.+lod*.22; }')
      .replace('#include <alphatest_fragment>', 'float aw=max(fwidth(diffuseColor.a),.0001); diffuseColor.a=clamp((diffuseColor.a-.42)/aw+.5,0.,1.); if(diffuseColor.a<.03)discard;')
      .replace('#include <opaque_fragment>', 'gl_FragColor=vec4(outgoingLight,diffuseColor.a);')
      .replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\nmaterial.specularColor*=.15; material.specularColorBlended*=.15; material.specularF90=.06;')
      .replace('#include <lights_fragment_begin>', '#include <lights_fragment_begin>\n#if NUM_DIR_LIGHTS > 0\n{ float thru=pow(max(0.,dot(geometryViewDir,-directLight.direction)),3.); reflectedLight.directDiffuse+=directLight.color*RECIPROCAL_PI*diffuseColor.rgb*vec3(1.05,1.08,.55)*(thru*1.1+.15); }\n#endif');
    if (soil) s.fragmentShader = s.fragmentShader.replace('#include <map_fragment>', `{ vec4 a=texture2D(map,vMapUv),b=texture2D(map,vMapUv.yx*.41+.31); vec3 n=texture2D(uGrime,vWP.xz*.043).rgb,w=texture2D(uGrime,vWP.xz*.0119+.2).rgb; vec3 c=mix(a.rgb,b.rgb,smoothstep(.40,.60,n.b)); float l=dot(c,vec3(.3,.59,.11)); c=mix(c,vec3(l)*vec3(1.09,1.,.87),.35*smoothstep(.35,.75,w.b)); c=mix(vec3(l),c,1.12); c*=1.+(l-.62)*.9; c*=.80+.42*mix(n.b,w.b,.6); c*=1.-.16*w.g*n.b; diffuseColor.rgb*=c; }`); // the ground is never the same twice
  }; m.customProgramCacheKey = () => `st${grime}_${leaf}_${car}_${soil}`; return m;
}
