export const waterRibbonVertexShader = /* glsl */ `
  uniform float uTime;
  uniform float uPhase;
  varying vec2 vUv;
  varying float vWave;

  void main() {
    vUv = uv;
    vec3 pos = position;
    float wave = sin(uv.x * 14.0 - uTime * 3.4 + uPhase) * 0.14;
    float flutter = cos(uv.x * 9.0 + uTime * 2.2 + uPhase) * 0.08;
    pos += normal * wave;
    pos.y += flutter;
    vWave = wave;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

export const waterRibbonFragmentShader = /* glsl */ `
  uniform sampler2D uTexture;
  uniform float uTime;
  uniform float uSpeed;
  uniform float uOpacity;
  uniform vec3 uCoreColor;
  uniform vec3 uFoamColor;
  varying vec2 vUv;
  varying float vWave;

  void main() {
    vec2 scrolledUv = vec2(fract(vUv.x - uTime * uSpeed), vUv.y);
    vec4 tex = texture2D(uTexture, scrolledUv);

    // Smooth ribbon edge & head/tail feathering
    float edgeMask = smoothstep(0.0, 0.22, vUv.y) * smoothstep(1.0, 0.78, vUv.y);
    float tailMask = smoothstep(0.0, 0.1, vUv.x) * smoothstep(1.0, 0.9, vUv.x);

    // Boost white foam into HDR (> 1.0) so Selective Bloom glows beautifully
    float luminance = dot(tex.rgb, vec3(0.299, 0.587, 0.114));
    vec3 col = mix(uCoreColor * tex.rgb, uFoamColor * 1.65, smoothstep(0.58, 0.92, luminance));
    col += uFoamColor * max(0.0, vWave) * 1.8;

    float alpha = tex.a * edgeMask * tailMask * uOpacity;
    if (alpha < 0.02) discard;

    gl_FragColor = vec4(col, alpha);
  }
`;
