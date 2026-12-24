const VERTEX = "attribute vec2 p; void main(){ gl_Position = vec4(p, 0., 1.); }";

export function createShader(canvas: HTMLCanvasElement, fragment: string) {
  const gl = canvas.getContext("webgl", { antialias: false, powerPreference: "low-power" });
  if (!gl) return null;

  const program = gl.createProgram();
  for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, fragment]] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const position = gl.getAttribLocation(program, "p");
  gl.enableVertexAttribArray(position);
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);

  const locations = new Map<string, WebGLUniformLocation | null>();
  const locate = (name: string) => {
    if (!locations.has(name)) locations.set(name, gl.getUniformLocation(program, name));
    return locations.get(name)!;
  };

  return {
    gl,
    set: (name: string, x: number, y?: number) =>
      y === undefined ? gl.uniform1f(locate(name), x) : gl.uniform2f(locate(name), x, y),
    setTexture: (name: string, unit: number) => gl.uniform1i(locate(name), unit),
    resize: (width: number, height: number) => {
      canvas.width = Math.round(width);
      canvas.height = Math.round(height);
      gl.viewport(0, 0, canvas.width, canvas.height);
    },
    draw: () => gl.drawArrays(gl.TRIANGLES, 0, 3),
  };
}
