uniform float uTime;
uniform float uBeatEnergy;
uniform vec3 uColor;

varying vec2 vUv;

void main() {
  vec2 uv = vUv;
  
  // Pulse effect based on beat energy
  float pulse = sin(uTime * 10.0 + uBeatEnergy * 5.0) * 0.5 + 0.5;
  float energyPulse = uBeatEnergy * 2.0;
  
  // Combine pulses
  float finalPulse = mix(pulse, energyPulse, 0.5);
  
  // Color with beat reaction
  vec3 color = uColor * (1.0 + finalPulse * 0.5);
  
  gl_FragColor = vec4(color, 1.0);
}
