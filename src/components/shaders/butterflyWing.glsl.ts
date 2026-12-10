export const butterflyWingVertexShader = /* glsl */ `
  attribute vec4 aOrbit;   // radius, angle0, angularSpeed, yBase
  attribute vec4 aSpread;  // xSpread, zSpread, bobAmp, bobFreq
  attribute vec4 aAnim;    // phase, speed, hueShift, scale

  uniform float uTime;
  uniform float uMode; // 0.0 = vortex, 1.0 = meadow

  varying vec2 vUv;
  varying float vHueShift;

  vec3 rotateEulerXYZ(vec3 v, float rx, float ry, float rz) {
    float cx = cos(rx), sx = sin(rx);
    float cy = cos(ry), sy = sin(ry);
    float cz = cos(rz), sz = sin(rz);

    // X rotation
    vec3 a = vec3(v.x, v.y * cx - v.z * sx, v.y * sx + v.z * cx);
    // Y rotation
    vec3 b = vec3(a.x * cy + a.z * sy, a.y, -a.x * sy + a.z * cy);
    // Z rotation
    return vec3(b.x * cz - b.y * sz, b.x * sz + b.y * cz, b.z);
  }

  void main() {
    vUv = uv;
    vHueShift = aAnim.z;

    vec3 pos = position;
    float dist = abs(pos.x);
    float flapAngle = 1.08 * sin(uTime * aAnim.y + aAnim.x);

    if (dist > 0.001) {
      pos.x = pos.x * cos(flapAngle);
      pos.y = pos.y + dist * sin(flapAngle) * 0.85;
    }

    pos *= aAnim.w;

    float ang = aOrbit.y + uTime * aOrbit.z;
    vec3 center;
    float rx;
    float ry;
    float rz;

    if (uMode < 0.5) {
      center = vec3(
        cos(ang) * aOrbit.x,
        aOrbit.w + sin(uTime * aSpread.w + aOrbit.y) * aSpread.z,
        sin(ang) * aOrbit.x * 1.28
      );
      rx = 0.35;
      ry = -ang + 1.5707963;
      rz = sin(uTime * 2.0 + aAnim.x) * 0.2;
    } else {
      float laneShift = 1.8 + mod(floor(aAnim.x * 100.0), 4.0) * 0.6;
      center = vec3(
        aSpread.x + cos(ang) * laneShift,
        aOrbit.w + sin(uTime * aSpread.w + aAnim.x) * aSpread.z,
        aSpread.y + sin(ang * 0.8) * 2.4
      );
      rx = 0.45;
      ry = ang;
      rz = cos(uTime * 1.8 + aAnim.x) * 0.18;
    }

    vec3 localPos = rotateEulerXYZ(pos, rx, ry, rz) + center;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(localPos, 1.0);
  }
`;

export const butterflyWingFragmentShader = /* glsl */ `
  uniform sampler2D uTexture;
  uniform float uGlowBoost;
  varying vec2 vUv;
  varying float vHueShift;

  void main() {
    vec4 tex = texture2D(uTexture, vUv);
    if (tex.a < 0.08) discard;

    vec3 mintTint = vec3(0.68, 0.94, 0.84);
    vec3 wisteriaTint = vec3(0.88, 0.76, 1.0);
    vec3 tint = mix(wisteriaTint, mintTint, vHueShift);

    vec3 finalColor = tex.rgb * tint * uGlowBoost;
    gl_FragColor = vec4(finalColor, tex.a * 0.94);
  }
`;
