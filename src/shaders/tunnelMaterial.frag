uniform float uTime;
uniform float uBeatEnergy;
uniform vec3 uLaneColors[4];

varying vec2 vUv;
varying float vLane;

void main() {
  vec2 uv = vUv;
  
  // Create moving stripes pattern
  float stripe = sin((uv.y - uTime * 0.5) * 10.0) * 0.5 + 0.5;
  
  // Beat-reactive brightness
  float brightness = 0.3 + uBeatEnergy * 0.7;
  
  // Get lane color based on vLane
  int laneIndex = int(floor(vLane));
  vec3 laneColor = uLaneColors[clamp(laneIndex, 0, 3)];
  
  // Combine pattern with color
  vec3 color = laneColor * brightness * (0.5 + stripe * 0.5);
  
  gl_FragColor = vec4(color, 1.0);
}
