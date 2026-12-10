export const windSwayVertexShader = /* glsl */ `
  uniform float uTime;
  uniform float uAmplitude;
  uniform float uAnchorBottom; // 1.0 = anchored at bottom (flowers), 0.0 = anchored at top (hanging wisteria)
  varying vec2 vUv;

  void main() {
    vUv = uv;
    vec3 pos = position;

    #ifdef USE_INSTANCING
      float phase = instanceMatrix[3].x * 0.45 + instanceMatrix[3].z * 0.35;
    #else
      float phase = pos.x * 0.8 + pos.y * 0.5;
    #endif

    float weight = uAnchorBottom > 0.5 ? uv.y : (1.0 - uv.y);
    float swayX = sin(uTime * 1.45 + phase + pos.x * 0.4) * uAmplitude * weight;
    float swayZ = cos(uTime * 1.15 + phase * 0.8) * (uAmplitude * 0.45) * weight;

    pos.x += swayX;
    pos.z += swayZ;

    #ifdef USE_INSTANCING
      vec4 mvPosition = modelViewMatrix * instanceMatrix * vec4(pos, 1.0);
    #else
      vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    #endif

    gl_Position = projectionMatrix * mvPosition;
  }
`;

export const windSwayFragmentShader = /* glsl */ `
  uniform sampler2D uTexture;
  uniform float uOpacity;
  uniform vec3 uTint;
  varying vec2 vUv;

  void main() {
    vec4 tex = texture2D(uTexture, vUv);
    if (tex.a < 0.04) discard;
    gl_FragColor = vec4(tex.rgb * uTint, tex.a * uOpacity);
  }
`;
