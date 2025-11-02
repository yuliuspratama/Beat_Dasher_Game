attribute float lane;

varying vec2 vUv;
varying float vLane;

void main() {
  vUv = uv;
  vLane = lane;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
