// Kroki po promieniu przez pole dymu. Dwuwymiarowy wynik obliczeń dostaje głębię i drobną fakturę z szumu 3D.
export const OBJ = /* glsl */`
precision highp float; precision highp sampler3D;
in vec2 vUv; out vec4 o;
uniform sampler2D tGl, tA, tB; uniform sampler3D tSz; uniform mat4 ivp; uniform vec3 kam, bmin, bmax, ogien; uniform float czas, moc, kroki, gest, kolor, zz, zs, proz, fak; uniform vec2 LH;
float szum(vec3 p){ return texture(tSz, p).r; }
void main(){
  float gl = texture(tGl, vUv).r; vec4 k = ivp * vec4(vUv * 2. - 1., gl * 2. - 1., 1.); vec3 kon = k.xyz / k.w; vec3 d = kon - kam; float md = length(d); d /= md;
  vec3 a = (bmin - kam) / d, b = (bmax - kam) / d; vec3 mn = min(a, b), mx = max(a, b); float t0 = max(max(mn.x, mn.y), max(mn.z, 0.)), t1 = min(min(mx.x, mx.y), min(mx.z, md));
  if (t1 <= t0) { o = vec4(0., 0., 0., 1.); return; }
  float h = (t1 - t0) / kroki, j = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))); vec3 suma = vec3(0.); float T = 1.;
  for (float i = 0.; i < kroki; i++) {
    vec3 p = kam + d * (t0 + (i + j) * h); vec4 ob = max(max(texture(tA, (p.xy + vec2(.15, .12)) / LH), texture(tA, (p.xy - vec2(.15, .12)) / LH)), texture(tA, p.xy / LH)); if (ob.g + ob.b + texture(tB, p.xy / LH).b < .03) continue; vec3 s1 = vec3(p.x, p.y, p.z) * fak - vec3(0., czas * .035, 0.); float n1 = szum(s1), n2 = szum(s1 * 2.7 + vec3(0., -czas * .05, .3));
    vec2 q = p.xy + (vec2(n1, n2) - .5) * vec2(.34, .26); vec2 uv = q / LH; vec4 f = texture(tA, uv), g = texture(tB, uv);
    float gz = zs > 0. ? exp(-pow((p.z - zz) / zs, 2.)) : 1.; float dym = f.g * f.g * smoothstep(.12, .78, n1 * .62 + n2 * .5) * 1.7 * gest * gz * smoothstep(0., .7, p.x) * smoothstep(0., .9, LH.x - p.x) * smoothstep(0., .55, LH.y - p.y + step(bmin.y + 2.2, 0.) * 0.), para = g.b * .8 * gz; dym *= 1. - .93 * smoothstep(.02, .22, f.b);
    // płomień: strefa spalania z obliczeń, kształt języków z szybko unoszącego się szumu
    float fn = szum(vec3(p.x * 1.05, p.y * .5 - czas * 1.05, p.z * 1.05)) * .62 + szum(vec3(p.x * 2.9, p.y * 1.35 - czas * 2.3, p.z * 2.9 + .5)) * .5; float sz = .55 + clamp((p.y - 1.) * .5, 0., 1.) * 1.1 + moc * .5;
    float pl = f.b * f.b * exp(-pow((p.z - ogien.z) / sz, 2.)); pl = smoothstep(.40, 1.02, pl * 2.1 + fn * 1.25 - .55) * smoothstep(.03, .22, pl);
    float st = dym + para; if (st + pl < .002) continue;
    float nad = texture(tA, uv + vec2(.0, .06)).g, r2 = dot((p - ogien) * vec3(1., .8, .7), (p - ogien) * vec3(1., .8, .7));
    vec3 cien = mix(vec3(.80, .82, .86), vec3(.40, .36, .36), kolor); vec3 sw = cien * (.34 - .20 * nad * nad) + vec3(1., .36, .09) * moc * 1.05 / (1. + r2 * 1.7); vec3 al = mix(vec3(1.), vec3(.95), para / max(st, .001));
    float ab = exp(-st * h); vec3 zar = mix(vec3(1.7, .15, .008), vec3(2.9, .80, .09), smoothstep(.25, 1., pl));
    suma += T * ((1. - ab) * sw * al * mix(1., 1.5, para / max(st, .001)) + zar * pl * h * 5.); T *= ab * exp(-pl * h * 1.1); if (T < .01) break;
  }
  o = vec4(suma, mix(1., T, proz));
}`;
export const KON = /* glsl */`
precision highp float; in vec2 vUv; out vec4 o; uniform sampler2D tS, tV, tGl, tA, tM; uniform mat4 ivp; uniform vec3 kam; uniform vec2 LH, px; uniform float tryb, eks;
vec3 inf(float t){ const vec3 a=vec3(.00021894,.00165100,-.01948090),b=vec3(.10651342,.56395644,3.93271239),c=vec3(11.6024931,-3.97285397,-15.9423941),d=vec3(-41.7039961,17.4363989,44.3541452),e=vec3(77.1629357,-33.4023589,-81.8073093),f=vec3(-71.3194282,32.6260643,73.2095199),g=vec3(25.1311262,-12.2426690,-23.0703250); return a+t*(b+t*(c+t*(d+t*(e+t*(f+t*g))))); }
vec3 tl(float x){ vec3 a = vec3(.20,.02,.07), b = vec3(.62,.13,.22), c = vec3(.93,.66,.55), d = vec3(.80,.89,.94); return x < .4 ? mix(a, b, x / .4) : x < .75 ? mix(b, c, (x - .4) / .35) : mix(c, d, (x - .75) / .25); }
vec4 bik(sampler2D s, vec2 uv){ vec2 r = vec2(textureSize(s, 0)); uv = uv * r - .5; vec2 f = fract(uv); uv -= f; vec2 f2 = f * f, f3 = f2 * f, w0 = (1. - f) * (1. - f) * (1. - f) / 6., w1 = (4. - 6. * f2 + 3. * f3) / 6., w3 = f3 / 6., w2 = 1. - w0 - w1 - w3, g0 = w0 + w1, g1 = w2 + w3, h0 = w1 / g0 - .5, h1 = w3 / g1 + 1.5;
  return (texture(s, (uv + vec2(h0.x, h0.y) + .0) / r + 0.) * g0.x + texture(s, (uv + vec2(h1.x, h0.y)) / r) * g1.x) * g0.y + (texture(s, (uv + vec2(h0.x, h1.y)) / r) * g0.x + texture(s, (uv + vec2(h1.x, h1.y)) / r) * g1.x) * g1.y; }
vec3 aces(vec3 x){ x *= .72; return clamp((x * (2.51 * x + .03)) / (x * (2.43 * x + .59) + .14), 0., 1.); }
void main(){
  vec4 s = texture(tS, vUv), v = vec4(0.); for (int i = -1; i < 2; i++) for (int j = -1; j < 2; j++) v += texture(tV, vUv + vec2(i, j) * px) * (i == 0 && j == 0 ? .25 : (i == 0 || j == 0) ? .125 : .0625);
  vec3 c = s.rgb * v.a + v.rgb; c = pow(aces(c * eks), vec3(1. / 2.2)); float al = max(s.a, 1. - v.a * (1. - step(.001, 1. - s.a) * 0.)); al = max(s.a, max(1. - v.a, max(v.r, v.g)));
  if (tryb > .5 && tryb < 2.5) { float gl = texture(tGl, vUv).r; vec4 k = ivp * vec4(vUv * 2. - 1., gl * 2. - 1., 1.); vec3 kon = k.xyz / k.w, d = kon - kam; float t = -kam.z / d.z; vec3 p = kam + d * t; vec2 uv = p.xy / LH;
    if (t < 1. && uv.x > .0 && uv.x < 1. && uv.y > 0. && uv.y < 1. && texture(tM, uv).r >= .5) { c = vec3(.34, .07, .13); al = 1.; } else if (t < 1. && uv.x > .0 && uv.x < 1. && uv.y > 0. && uv.y < 1.) { vec4 f = bik(tA, uv); float x, l; vec3 kol; if (tryb < 1.5) { x = f.r * 1250.; kol = inf(clamp(x / 1000., 0., 1.) * .93 + .04); l = x / 100.; } else { x = f.a * 20.9; kol = tl(clamp(x / 20.9, 0., 1.)); l = x / 3.; }
      float w = fwidth(l), li = 1. - smoothstep(0., 1.3, abs(fract(l - .5) - .5) / max(w, .0001)); kol = mix(kol, vec3(1.), li * .42 * step(w, .6)); c = mix(c, kol, .93); al = 1.; } }
  o = vec4(c * mix(1., 1., al), al);
}`;
export const VS = 'out vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }';
