export const deadCalmLakeVertexShader = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vWorldPos;

  void main() {
    vUv = uv;
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldPos = wp.xyz;
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

export const deadCalmLakeFragmentShader = /* glsl */ `
  uniform float uTime;
  uniform float uQuality; // 2.0 HIGH, 1.0 MEDIUM, 0.0 LOW
  uniform vec3 uSkyColor;
  uniform vec3 uHorizonColor;
  uniform vec3 uDeepWaterColor;
  varying vec2 vUv;
  varying vec3 vWorldPos;

  void main() {
    vec2 centered = (vUv - vec2(0.5, 0.45)) * vec2(2.2, 1.4);
    float dist = length(centered);

    // Concentric Elevenths Form: Dead Calm (Nagi) expanding water ripples
    float ripple1 = sin(dist * 34.0 - uTime * 2.1) * exp(-dist * 1.9);
    float ripple2 = sin((dist - 0.18) * 26.0 - uTime * 1.7) * exp(-dist * 2.2);
    float rippleSum = (ripple1 * 0.65 + ripple2 * 0.35) * (0.4 + 0.3 * uQuality);

    // Fresnel-like mirror gradient reflecting Mt. Fuji sky & lavender mist
    float reflectionFactor = clamp(0.32 + (1.0 - vUv.y) * 0.58 + rippleSum * 0.22, 0.0, 1.0);
    vec3 baseWater = mix(uDeepWaterColor, uHorizonColor, reflectionFactor * 0.72);
    baseWater = mix(baseWater, uSkyColor, smoothstep(0.55, 1.0, vUv.y) * 0.45);

    // Subtle sunlit shimmer & concentric crest highlights
    float crest = smoothstep(0.22, 0.62, rippleSum);
    vec3 crestColor = vec3(0.85, 0.96, 1.0) * crest * 0.55;

    float sparkle = pow(
      max(0.0, sin(vWorldPos.x * 3.1 + uTime * 1.4) * cos(vWorldPos.z * 2.7 - uTime * 1.1)),
      16.0
    ) * 0.45 * step(0.5, uQuality);

    // Ultra-wide gentle outer edge blend so foreground/horizon never show a hard seam
    float edgeFade = smoothstep(0.0, 0.05, vUv.x) * smoothstep(1.0, 0.95, vUv.x)
                   * smoothstep(0.0, 0.05, vUv.y) * smoothstep(1.0, 0.92, vUv.y);

    vec3 finalCol = baseWater + crestColor + vec3(1.0, 0.96, 0.88) * sparkle;
    gl_FragColor = vec4(finalCol, 0.88 * edgeFade);
  }
`;
