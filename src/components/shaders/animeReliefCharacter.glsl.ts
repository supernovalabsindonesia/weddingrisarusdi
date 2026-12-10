export const animeReliefVertexShader = /* glsl */ `
  uniform sampler2D uDepthMap;
  uniform float uTime;
  uniform float uReliefDepth;
  varying vec2 vUv;
  varying vec3 vViewPos;

  void main() {
    vUv = uv;
    float depth = texture2D(uDepthMap, uv).r;

    vec3 pos = position;
    // Extrude silhouette into real 3D bas-relief volume along +Z
    pos.z += depth * uReliefDepth;

    // Gentle anime cloth / haori flutter & breathing weighted toward torso/shoulders
    float breathe = sin(uTime * 1.45) * 0.028 * smoothstep(0.15, 0.8, uv.y);
    float hemFlutter = sin(uTime * 2.1 + pos.x * 1.9 + uv.y * 4.5) * 0.032 * smoothstep(0.7, 0.05, uv.y) * depth;
    pos.z += breathe + hemFlutter;
    pos.y += sin(uTime * 1.35) * 0.035;

    vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
    vViewPos = -mvPos.xyz;
    gl_Position = projectionMatrix * mvPos;
  }
`;

export const animeReliefFragmentShader = /* glsl */ `
  uniform sampler2D uMap;
  uniform sampler2D uDepthMap;
  uniform vec3 uLeftRimColor;
  uniform vec3 uRightRimColor;
  uniform float uRimStrength;
  varying vec2 vUv;
  varying vec3 vViewPos;

  void main() {
    vec4 tex = texture2D(uMap, vUv);
    if (tex.a < 0.03) discard;

    // 4-tap Sobel gradient on depth map to compute crisp 3D surface normals
    float stepUv = 0.0035;
    float dL = texture2D(uDepthMap, vUv - vec2(stepUv, 0.0)).r;
    float dR = texture2D(uDepthMap, vUv + vec2(stepUv, 0.0)).r;
    float dD = texture2D(uDepthMap, vUv - vec2(0.0, stepUv)).r;
    float dU = texture2D(uDepthMap, vUv + vec2(0.0, stepUv)).r;

    vec3 normal = normalize(vec3((dL - dR) * 3.2, (dD - dU) * 3.2, 1.0));
    vec3 viewDir = normalize(vViewPos);

    // Ufotable Cel-Shaded Dual Rim-Lighting + Top Lantern Key Highlight
    float fresnel = pow(1.0 - max(0.0, dot(normal, viewDir)), 2.1);
    float leftMask = smoothstep(0.62, 0.25, vUv.x);
    float rightMask = smoothstep(0.38, 0.75, vUv.x);

    vec3 rimCol = (uLeftRimColor * leftMask + uRightRimColor * rightMask) * fresnel * uRimStrength;
    float keyLight = max(0.0, dot(normal, normalize(vec3(0.1, 0.65, 0.75))));
    vec3 shaded = tex.rgb * (0.94 + 0.14 * smoothstep(0.35, 0.75, keyLight)) + rimCol;

    gl_FragColor = vec4(shaded, tex.a);
  }
`;
