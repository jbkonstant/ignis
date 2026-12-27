// Jeden płomień dyfuzyjny z odbiciem. Świecenie sumowane w głąb osiowosymetrycznej powłoki, bez tekstur.
const FS = `precision highp float; uniform vec2 R, C; uniform float t, S, wiatr;
float h(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
// fale zamiast szumu z tablicą skrótów: na części kart graficznych skrót dawał uskok w płomieniu
float n(vec2 p){ return .5 + .5 * (sin(p.x * 2.1 + p.y * 1.7) * .5 + sin(p.x * 3.7 - p.y * 2.3 + 1.3) * .3 + sin(p.x * 6.1 + p.y * 3.1 + 4.) * .2); }
vec4 ogien(vec2 p){
  if (p.y < 0. || p.y > 1.12 || abs(p.x) > .55) return vec4(0.);
  float y = p.y, k = y * y;
  float x = p.x - (n(vec2(y * 1.7 - t * .9, 3.)) - .5) * .24 * k - (n(vec2(y * 4.2 - t * 1.9, 9.)) - .5) * .07 * k * y - wiatr * k;
  float kon = 1. + (n(vec2(t * .8, 21.)) - .5) * .07, u = y / kon; if (u >= 1.) return vec4(0.);
  float w = .30 * pow(u + .008, .58) * pow(1. - u, .92) * (1. + .10 * sin(u * 9. - t * 2.6) * u);
  if (abs(x) > w * 1.15 + .02) return vec4(0.);
  float zolty = 0., nieb = 0., gora = smoothstep(.10, .46, u);
  for (int i = 0; i < 20; i++) { float z = (float(i) + .5) / 20. * w * 1.15, r = sqrt(x * x + z * z) / (w + .0001);
    float pow1 = exp(-pow((r - .74) / .20, 2.)), pel = 1. - smoothstep(.35, 1.04, r);
    zolty += mix(pow1 * .55, pel * 1.25 + pow1 * .35, gora) * w; nieb += exp(-pow((r - .93) / .075, 2.)) * w; }
  zolty *= smoothstep(.0, .20, u) * (1. - smoothstep(.72, 1., u) * .55) * .95; nieb *= exp(-u * 10.5) * 1.05;
  float a = 1. - exp(-zolty * 5.5), jas = smoothstep(.13, .36, zolty);
  vec3 c = mix(vec3(.93, .23, .035), vec3(1., .56, .13), smoothstep(.05, .75, a)); c = mix(c, vec3(1., .93, .66), jas * smoothstep(.12, .42, u) * (1. - smoothstep(.60, .97, u) * .9));
  return vec4(c * a + vec3(.12, .26, .95) * nieb * 2.2 * (1. - a * .6), a);
}
void main(){ vec2 p = (gl_FragCoord.xy - C) / S; vec3 c; vec4 o;
  if (p.y >= 0.) o = ogien(p);
  else { float d = -p.y, f = (n(vec2(p.x * 5., d * 26. - t * .35)) - .5) * d * .16; vec4 s = vec4(0.); for (int i = -2; i <= 2; i++) s += ogien(vec2(p.x + f + float(i) * d * .035, d * 1.25)); o = s * .2 * .40 * exp(-d * 3.4); }
  float drga = .94 + .12 * n(vec2(t * 2.1, 5.)); vec2 g = p - vec2(0., .42);
  vec3 b = vec3(.118, .024, .052) + vec3(.56, .10, .075) * drga * (exp(-dot(g, g) * 2.1) * .52 + exp(-dot(g, g) * 9.) * .30);
  if (p.y < 0.) { b = mix(b * .62, vec3(.085, .016, .036), smoothstep(0., .55, -p.y)); b += vec3(.85, .24, .10) * drga * exp(-abs(p.x) * 2.6 + p.y * 9.) * .30; }
  b += vec3(1., .50, .24) * exp(-abs(p.y) * S * .9) * exp(-abs(p.x) * 1.55) * .55;
  c = b * (1. - o.a) + o.rgb; c += (h(gl_FragCoord.xy + fract(t)) - .5) / 160.; gl_FragColor = vec4(c, 1.); }`;
export function ogien(e) {
  const c = document.createElement('canvas'), gl = c.getContext('webgl', { antialias: false, alpha: false }); if (!gl) return;
  const sh = (typ, s) => { const x = gl.createShader(typ); gl.shaderSource(x, s); gl.compileShader(x); return x; }, p = gl.createProgram();
  gl.attachShader(p, sh(gl.VERTEX_SHADER, 'attribute vec2 a; void main(){ gl_Position = vec4(a, 0., 1.); }')); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) return;
  gl.useProgram(p); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const a = gl.getAttribLocation(p, 'a'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
  const U = Object.fromEntries(['R', 'C', 't', 'S', 'wiatr'].map((k) => [k, gl.getUniformLocation(p, k)])), spokoj = matchMedia('(prefers-reduced-motion: reduce)');
  let t = 11.3, cel = 0, wi = 0, id = 0, prev = 0, wid = true;
  const rysuj = () => { const d = Math.min(1.25, devicePixelRatio || 1), W = Math.round(e.clientWidth * d), H = Math.round(e.clientHeight * d), wask = e.clientWidth < 820; if (!W) return;
    if (c.width !== W || c.height !== H) { c.width = W; c.height = H; gl.viewport(0, 0, W, H); }
    gl.uniform2f(U.R, W, H); gl.uniform2f(U.C, W * (wask ? .62 : .72), H * (wask ? .15 : .24)); gl.uniform1f(U.S, H * (wask ? .33 : .64)); gl.uniform1f(U.t, t); gl.uniform1f(U.wiatr, wi); gl.drawArrays(gl.TRIANGLES, 0, 3); };
  // shortcut: ok. 30 klatek na sekundę wystarcza płomieniowi i oszczędza baterię
  const krok = (x) => { id = 0; if (x - prev > 30) { const dt = Math.min(.1, (x - prev) / 1000); prev = x; t += dt; wi += (cel - wi) * Math.min(1, dt * 2.2); rysuj(); } plan(); };
  const plan = () => { if (!id && wid && !spokoj.matches) id = requestAnimationFrame(krok); };
  e.append(c); new ResizeObserver(rysuj).observe(e); new IntersectionObserver(([x]) => { wid = x.isIntersecting; plan(); }).observe(e); spokoj.addEventListener('change', plan);
  // płomień lekko odchyla się od kursora
  e.parentElement.addEventListener('pointermove', (z) => { const dx = (e.clientWidth * .72 - z.clientX) / e.clientWidth; cel = Math.sign(dx) * Math.exp(-Math.abs(dx) * 5) * .16; });
  rysuj();
}
