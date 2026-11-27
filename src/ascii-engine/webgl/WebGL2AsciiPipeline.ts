import { CalibratedGlyphAtlasData } from '../atlas/CalibratedGlyphAtlas';

export type PaletteMode = 'truecolor' | 'tokyo_ghoul' | 'manga_ink' | 'gold_ash';

export interface ToneParams {
  exposure: number;
  gamma: number;
  blackPoint: number;
  saturation: number;
  contrast: number;
  edgeWeight: number;
  edgeThreshold: number;
  temporalDecay: number;
  paletteMode: PaletteMode;
}

export interface WebGL2HardwareInfo {
  renderer: string;
  vendor: string;
  maxTextureSize: number;
}

const FULLSCREEN_VERT = `#version 300 es
precision highp float;
const vec2 POS[3] = vec2[3](
  vec2(-1.0, -1.0),
  vec2( 3.0, -1.0),
  vec2(-1.0,  3.0)
);
out vec2 vUv;
void main() {
  vec2 p = POS[gl_VertexID];
  vUv = p * 0.5 + 0.5;
  gl_Position = vec4(p, 0.0, 1.0);
}
`;

// Pasada 1 unificada: soporta modo Dinámico (1 fuente) y modo Híbrido (capa estática cacheada + animada + cámara)
const CELL_PASS_FRAG = `#version 300 es
precision highp float;

uniform sampler2D uStaticTex;
uniform sampler2D uAnimTex;
uniform sampler2D uPrevCellTex;
uniform vec2 uGridSize;
uniform vec2 uCameraOffset;
uniform float uCameraZoom;
uniform float uTemporalDecay;
uniform float uHasPrev;
uniform float uHasAnim;
uniform float uExposure;
uniform float uGamma;
uniform float uBlackPoint;
uniform float uSaturation;
uniform float uEdgeThreshold;

in vec2 vUv;
out vec4 fragColor;

vec3 toneMap(vec3 raw) {
  float invB = 1.0 / max(0.1, 1.0 - uBlackPoint);
  vec3 c = clamp((raw - uBlackPoint) * invB, 0.0, 1.0);
  c = clamp(pow(c, vec3(uGamma)) * uExposure, 0.0, 1.0);
  float luma = dot(c, vec3(0.2126, 0.7152, 0.0722));
  return clamp(mix(vec3(luma), c, uSaturation), 0.0, 1.0);
}

vec3 sampleCombined(vec2 srcUv) {
  vec2 camUv = clamp((srcUv - 0.5) / uCameraZoom + 0.5 + uCameraOffset, 0.0, 1.0);
  vec3 sRgb = texture(uStaticTex, camUv).rgb;
  if (uHasAnim > 0.5) {
    vec4 a = texture(uAnimTex, clamp(srcUv, 0.0, 1.0));
    sRgb = clamp(sRgb * (1.0 - a.a * 0.82) + a.rgb, 0.0, 1.0);
  }
  return toneMap(sRgb);
}

float getPerceptual(vec3 c) {
  float luma = dot(c, vec3(0.2126, 0.7152, 0.0722));
  float maxC = max(c.r, max(c.g, c.b));
  return mix(luma, maxC, 0.72);
}

void main() {
  vec2 cellIdx = floor(vUv * uGridSize);
  vec2 cellUv = (cellIdx + 0.5) / uGridSize;
  vec2 srcCenter = vec2(cellUv.x, 1.0 - cellUv.y);
  vec2 stepUv = 0.55 / uGridSize;

  vec3 cC = sampleCombined(srcCenter);
  vec3 cL = sampleCombined(srcCenter - vec2(stepUv.x, 0.0));
  vec3 cR = sampleCombined(srcCenter + vec2(stepUv.x, 0.0));
  vec3 cU = sampleCombined(srcCenter - vec2(0.0, stepUv.y));
  vec3 cD = sampleCombined(srcCenter + vec2(0.0, stepUv.y));

  vec3 blended = (cC * 6.0 + cL + cR + cU + cD) * 0.1;
  float currD = getPerceptual(blended);

  vec3 finalRgb = blended;
  if (uHasPrev > 0.5) {
    vec4 prevData = texture(uPrevCellTex, cellUv);
    float diff = abs(currD - getPerceptual(prevData.rgb));
    float blend = mix(uTemporalDecay, 0.96, smoothstep(0.02, 0.10, diff));
    finalRgb = mix(prevData.rgb, blended, blend);
  }

  float gx = getPerceptual(cR) - getPerceptual(cL);
  float gy = getPerceptual(cD) - getPerceptual(cU);
  float edgeMag = clamp(length(vec2(gx, gy)) * 1.68, 0.0, 1.0);

  float encodedEdge = 0.0;
  if (edgeMag > uEdgeThreshold) {
    float angle = mod(atan(gx, -gy) + 3.14159265, 3.14159265);
    float dirIdx = 0.0;
    if (angle < 0.39 || angle >= 2.75) {
      dirIdx = 2.0; // '-'
    } else if (angle < 1.18) {
      dirIdx = 1.0; // '/'
    } else if (angle < 1.96) {
      dirIdx = 0.0; // '|'
    } else {
      dirIdx = 3.0; // '\\'
    }
    encodedEdge = (dirIdx + 1.0) * 0.2;
  }

  fragColor = vec4(finalRgb, encodedEdge);
}
`;

// Pasada 2: Renderizado puro por atlas de glifos calibrado con nitidez alta sobre negro #050508
const COMPOSITE_FRAG = `#version 300 es
precision highp float;

uniform sampler2D uCellTex;
uniform sampler2D uDensityAtlas;
uniform sampler2D uEdgeAtlas;
uniform vec2 uGridSize;
uniform float uCharCount;
uniform float uEdgeWeight;
uniform float uContrast;
uniform int uPaletteMode;

in vec2 vUv;
out vec4 fragColor;

float getPerceptualDensity(vec3 c) {
  float luma = dot(c, vec3(0.2126, 0.7152, 0.0722));
  float maxC = max(c.r, max(c.g, c.b));
  return mix(luma, maxC, 0.72);
}

float bayer4x4(vec2 cellPos) {
  int x = int(mod(cellPos.x, 4.0));
  int y = int(mod(cellPos.y, 4.0));
  int idx = y * 4 + x;
  float m[16] = float[16](
    0.0,  8.0,  2.0, 10.0,
   12.0,  4.0, 14.0,  6.0,
    3.0, 11.0,  1.0,  9.0,
   15.0,  7.0, 13.0,  5.0
  );
  return (m[idx] / 16.0) - 0.5;
}

vec3 applyPaletteMode(vec3 rgb, float density) {
  if (uPaletteMode == 1) {
    vec3 shadow = vec3(0.647, 0.114, 0.208); // #A51D35
    vec3 mid    = vec3(0.839, 0.157, 0.224);
    vec3 high   = vec3(0.910, 0.890, 0.871); // #E8E3DE
    vec3 tint = density < 0.45 ? mix(shadow, mid, density / 0.45) : mix(mid, high, (density - 0.45) / 0.55);
    return mix(tint, rgb, 0.35);
  } else if (uPaletteMode == 2) {
    float redBias = clamp((rgb.r - max(rgb.g, rgb.b)) * 2.2, 0.0, 1.0);
    vec3 ivory = vec3(0.91, 0.89, 0.87) * (0.48 + 0.52 * density);
    vec3 blood = vec3(0.84, 0.16, 0.22);
    return mix(ivory, blood, redBias);
  } else if (uPaletteMode == 3) {
    vec3 ash  = vec3(0.45, 0.35, 0.38);
    vec3 gold = vec3(0.722, 0.608, 0.349);
    vec3 bright = vec3(0.96, 0.90, 0.74);
    return density < 0.55 ? mix(ash, gold, density / 0.55) : mix(gold, bright, (density - 0.55) / 0.45);
  }
  float maxC = max(rgb.r, max(rgb.g, rgb.b));
  vec3 hue = rgb / max(0.001, maxC);
  float bright = clamp(pow(maxC, 0.72) * 1.18, 0.0, 1.0);
  vec3 vivid = hue * bright;
  return clamp(mix(rgb * 1.24, vivid, 0.66), 0.0, 1.0);
}

void main() {
  vec2 cellPos = floor(vUv * uGridSize);
  vec2 cellUv = (cellPos + 0.5) / uGridSize;
  vec2 localUv = fract(vUv * uGridSize);

  vec4 cellData = texture(uCellTex, cellUv);
  vec3 cellRgb = cellData.rgb;
  float edgeCode = cellData.a;
  float rawVal = getPerceptualDensity(cellRgb);

  // Fondo negro puro como la referencia floral (#050508)
  vec3 bg = vec3(0.020, 0.020, 0.031);
  if (rawVal < 0.032 && edgeCode < 0.1) {
    fragColor = vec4(bg, 1.0);
    return;
  }

  float density = clamp(pow(rawVal, 1.0 / max(0.5, uContrast)) * 1.06, 0.0, 1.0);
  float dithered = clamp(density + bayer4x4(cellPos) * 0.045, 0.0, 1.0);

  float atlasY = 1.0 - localUv.y;
  float localX = clamp(localUv.x * 0.92 + 0.04, 0.0, 1.0);

  float densIdx = floor(dithered * (uCharCount - 1.0) + 0.5);
  float glyphSample = texture(uDensityAtlas, vec2((densIdx + localX) / uCharCount, atlasY)).r;

  if (uEdgeWeight > 0.01 && edgeCode > 0.1) {
    float edgeIdx = clamp(floor(edgeCode * 5.0 - 0.5), 0.0, 3.0);
    float edgeSample = texture(uEdgeAtlas, vec2((edgeIdx + localX) / 4.0, atlasY)).r;
    glyphSample = mix(glyphSample, edgeSample, uEdgeWeight * 0.48);
  }

  // Realce de nitidez del glifo respecto a su celda negra
  float glyphMask = smoothstep(0.14, 0.80, glyphSample);
  vec3 charColor = applyPaletteMode(cellRgb, density);
  fragColor = vec4(mix(bg, charColor, glyphMask), 1.0);
}
`;

export class WebGL2AsciiPipeline {
  private gl: WebGL2RenderingContext;
  private canvas: HTMLCanvasElement;
  private atlas: CalibratedGlyphAtlasData;

  private cellProgram: WebGLProgram;
  private compositeProgram: WebGLProgram;
  private vao: WebGLVertexArrayObject;

  private staticTex: WebGLTexture | null = null;
  private staticW = 0;
  private staticH = 0;
  private uploadedStaticSignature = '';

  private animTex: WebGLTexture | null = null;
  private animW = 0;
  private animH = 0;

  private densityAtlasTex: WebGLTexture;
  private edgeAtlasTex: WebGLTexture;

  private cellTex: [WebGLTexture | null, WebGLTexture | null] = [null, null];
  private cellFbo: [WebGLFramebuffer | null, WebGLFramebuffer | null] = [null, null];
  private gridCols = 0;
  private gridRows = 0;
  private pingIndex = 0;
  private hasPrevFrame = false;

  private hardwareInfo: WebGL2HardwareInfo;
  private contextLost = false;

  private cellUniforms: Record<string, WebGLUniformLocation | null>;
  private compUniforms: Record<string, WebGLUniformLocation | null>;

  private constructor(
    canvas: HTMLCanvasElement,
    gl: WebGL2RenderingContext,
    atlas: CalibratedGlyphAtlasData
  ) {
    this.canvas = canvas;
    this.gl = gl;
    this.atlas = atlas;

    const debugInfo = gl.getExtension('WEBGL_debug_renderer_info');
    this.hardwareInfo = {
      renderer: debugInfo ? String(gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL)) : 'WebGL2 GPU',
      vendor: debugInfo ? String(gl.getParameter(debugInfo.UNMASKED_VENDOR_WEBGL)) : 'WebGL2',
      maxTextureSize: Number(gl.getParameter(gl.MAX_TEXTURE_SIZE)) || 4096,
    };

    this.cellProgram = this.createProgram(FULLSCREEN_VERT, CELL_PASS_FRAG);
    this.compositeProgram = this.createProgram(FULLSCREEN_VERT, COMPOSITE_FRAG);

    const vao = gl.createVertexArray();
    if (!vao) throw new Error('No se pudo crear VAO WebGL2');
    this.vao = vao;

    this.densityAtlasTex = this.uploadStaticAtlas(atlas.densityCanvas);
    this.edgeAtlasTex = this.uploadStaticAtlas(atlas.edgeCanvas);

    this.cellUniforms = {
      uStaticTex: gl.getUniformLocation(this.cellProgram, 'uStaticTex'),
      uAnimTex: gl.getUniformLocation(this.cellProgram, 'uAnimTex'),
      uPrevCellTex: gl.getUniformLocation(this.cellProgram, 'uPrevCellTex'),
      uGridSize: gl.getUniformLocation(this.cellProgram, 'uGridSize'),
      uCameraOffset: gl.getUniformLocation(this.cellProgram, 'uCameraOffset'),
      uCameraZoom: gl.getUniformLocation(this.cellProgram, 'uCameraZoom'),
      uTemporalDecay: gl.getUniformLocation(this.cellProgram, 'uTemporalDecay'),
      uHasPrev: gl.getUniformLocation(this.cellProgram, 'uHasPrev'),
      uHasAnim: gl.getUniformLocation(this.cellProgram, 'uHasAnim'),
      uExposure: gl.getUniformLocation(this.cellProgram, 'uExposure'),
      uGamma: gl.getUniformLocation(this.cellProgram, 'uGamma'),
      uBlackPoint: gl.getUniformLocation(this.cellProgram, 'uBlackPoint'),
      uSaturation: gl.getUniformLocation(this.cellProgram, 'uSaturation'),
      uEdgeThreshold: gl.getUniformLocation(this.cellProgram, 'uEdgeThreshold'),
    };

    this.compUniforms = {
      uCellTex: gl.getUniformLocation(this.compositeProgram, 'uCellTex'),
      uDensityAtlas: gl.getUniformLocation(this.compositeProgram, 'uDensityAtlas'),
      uEdgeAtlas: gl.getUniformLocation(this.compositeProgram, 'uEdgeAtlas'),
      uGridSize: gl.getUniformLocation(this.compositeProgram, 'uGridSize'),
      uCharCount: gl.getUniformLocation(this.compositeProgram, 'uCharCount'),
      uEdgeWeight: gl.getUniformLocation(this.compositeProgram, 'uEdgeWeight'),
      uContrast: gl.getUniformLocation(this.compositeProgram, 'uContrast'),
      uPaletteMode: gl.getUniformLocation(this.compositeProgram, 'uPaletteMode'),
    };

    this.canvas.addEventListener('webglcontextlost', this.handleContextLost, false);
    this.canvas.addEventListener('webglcontextrestored', this.handleContextRestored, false);
  }

  public static tryCreate(
    canvas: HTMLCanvasElement,
    atlas: CalibratedGlyphAtlasData,
    preserveDrawingBuffer = true
  ): WebGL2AsciiPipeline | null {
    try {
      const gl = canvas.getContext('webgl2', {
        alpha: false,
        antialias: false,
        depth: false,
        stencil: false,
        powerPreference: 'high-performance',
        preserveDrawingBuffer,
        desynchronized: !preserveDrawingBuffer,
      });
      if (!gl) return null;
      return new WebGL2AsciiPipeline(canvas, gl, atlas);
    } catch {
      return null;
    }
  }

  public isContextLost(): boolean {
    return this.contextLost || this.gl.isContextLost();
  }

  public getHardwareInfo(): WebGL2HardwareInfo {
    return this.hardwareInfo;
  }

  public resetTemporalMemory(): void {
    this.hasPrevFrame = false;
    this.uploadedStaticSignature = '';
  }

  private handleContextLost = (e: Event) => {
    e.preventDefault();
    this.contextLost = true;
  };

  private handleContextRestored = () => {
    this.contextLost = false;
    this.resetTemporalMemory();
  };

  private compileShader(type: number, source: string): WebGLShader {
    const gl = this.gl;
    const shader = gl.createShader(type);
    if (!shader) throw new Error('Error creando shader WebGL2');
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    return shader;
  }

  private createProgram(vertSrc: string, fragSrc: string): WebGLProgram {
    const gl = this.gl;
    const vs = this.compileShader(gl.VERTEX_SHADER, vertSrc);
    const fs = this.compileShader(gl.FRAGMENT_SHADER, fragSrc);
    const prog = gl.createProgram();
    if (!prog) throw new Error('Error creando programa WebGL2');

    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);

    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      const log = gl.getProgramInfoLog(prog) || '';
      const vsLog = gl.getShaderInfoLog(vs) || '';
      const fsLog = gl.getShaderInfoLog(fs) || '';
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      gl.deleteProgram(prog);
      throw new Error(`WebGL2 link error: ${log} | VS: ${vsLog} | FS: ${fsLog}`);
    }

    gl.deleteShader(vs);
    gl.deleteShader(fs);
    return prog;
  }

  private uploadStaticAtlas(canvas: HTMLCanvasElement): WebGLTexture {
    const gl = this.gl;
    const tex = gl.createTexture();
    if (!tex) throw new Error('Error creando textura de atlas');

    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, canvas.width, canvas.height);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, gl.RGBA, gl.UNSIGNED_BYTE, canvas);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return tex;
  }

  private ensureRgbaTexture(
    slot: 'static' | 'anim',
    w: number,
    h: number
  ): WebGLTexture | null {
    const gl = this.gl;
    const currTex = slot === 'static' ? this.staticTex : this.animTex;
    const currW = slot === 'static' ? this.staticW : this.animW;
    const currH = slot === 'static' ? this.staticH : this.animH;

    if (currTex && currW === w && currH === h) return currTex;
    if (currTex) gl.deleteTexture(currTex);

    const tex = gl.createTexture();
    if (!tex) return null;
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, w, h);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

    if (slot === 'static') {
      this.staticTex = tex;
      this.staticW = w;
      this.staticH = h;
      this.uploadedStaticSignature = '';
    } else {
      this.animTex = tex;
      this.animW = w;
      this.animH = h;
    }
    return tex;
  }

  private ensureCellBuffers(cols: number, rows: number): void {
    if (this.gridCols === cols && this.gridRows === rows && this.cellFbo[0] && this.cellFbo[1]) {
      return;
    }
    const gl = this.gl;

    for (let i = 0; i < 2; i++) {
      if (this.cellFbo[i]) gl.deleteFramebuffer(this.cellFbo[i]);
      if (this.cellTex[i]) gl.deleteTexture(this.cellTex[i]);

      const tex = gl.createTexture();
      const fbo = gl.createFramebuffer();
      if (!tex || !fbo) continue;

      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, cols, rows);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

      gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);

      this.cellTex[i] = tex;
      this.cellFbo[i] = fbo;
    }

    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    this.gridCols = cols;
    this.gridRows = rows;
    this.hasPrevFrame = false;
  }

  private runCompositePass(cols: number, rows: number, cellTex: WebGLTexture, tone: ToneParams): void {
    const gl = this.gl;
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, this.canvas.width, this.canvas.height);
    gl.useProgram(this.compositeProgram);

    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, cellTex);
    gl.uniform1i(this.compUniforms.uCellTex, 0);

    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, this.densityAtlasTex);
    gl.uniform1i(this.compUniforms.uDensityAtlas, 1);

    gl.activeTexture(gl.TEXTURE2);
    gl.bindTexture(gl.TEXTURE_2D, this.edgeAtlasTex);
    gl.uniform1i(this.compUniforms.uEdgeAtlas, 2);

    const paletteIdx =
      tone.paletteMode === 'tokyo_ghoul'
        ? 1
        : tone.paletteMode === 'manga_ink'
        ? 2
        : tone.paletteMode === 'gold_ash'
        ? 3
        : 0;

    gl.uniform2f(this.compUniforms.uGridSize, cols, rows);
    gl.uniform1f(this.compUniforms.uCharCount, this.atlas.ramp.length);
    gl.uniform1f(this.compUniforms.uEdgeWeight, tone.edgeWeight);
    gl.uniform1f(this.compUniforms.uContrast, tone.contrast);
    gl.uniform1i(this.compUniforms.uPaletteMode, paletteIdx);

    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  /** Modo 1: Renderizado Dinámico Completo (sube toda la escena cada frame) */
  public renderDynamic(
    sourceCanvas: HTMLCanvasElement,
    cols: number,
    rows: number,
    tone: ToneParams
  ): { drawCalls: number; uploadKB: number } {
    return this.renderHybridInternal(
      sourceCanvas,
      `dyn-${Date.now()}-${Math.random()}`,
      null,
      { x: 0, y: 0, zoom: 1 },
      cols,
      rows,
      tone,
      true
    );
  }

  /** Modo 2 (Híbrido): Capa Estática subida UNA vez + solo capa animada ligera por frame */
  public renderHybrid(
    staticCanvas: HTMLCanvasElement,
    staticSignature: string,
    animCanvas: HTMLCanvasElement | null,
    camera: { x: number; y: number; zoom: number },
    cols: number,
    rows: number,
    tone: ToneParams
  ): { drawCalls: number; uploadKB: number } {
    return this.renderHybridInternal(
      staticCanvas,
      staticSignature,
      animCanvas,
      camera,
      cols,
      rows,
      tone,
      false
    );
  }

  private renderHybridInternal(
    staticCanvas: HTMLCanvasElement,
    staticSignature: string,
    animCanvas: HTMLCanvasElement | null,
    camera: { x: number; y: number; zoom: number },
    cols: number,
    rows: number,
    tone: ToneParams,
    forceStaticUpload: boolean
  ): { drawCalls: number; uploadKB: number } {
    if (this.isContextLost()) return { drawCalls: 0, uploadKB: 0 };

    const gl = this.gl;
    const sTex = this.ensureRgbaTexture('static', staticCanvas.width, staticCanvas.height);
    const aTex = animCanvas
      ? this.ensureRgbaTexture('anim', animCanvas.width, animCanvas.height)
      : this.ensureRgbaTexture('anim', 8, 8);
    this.ensureCellBuffers(cols, rows);
    if (!sTex || !aTex || !this.cellFbo[0] || !this.cellFbo[1]) {
      return { drawCalls: 0, uploadKB: 0 };
    }

    let uploadKB = 0;

    if (forceStaticUpload || this.uploadedStaticSignature !== staticSignature) {
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, sTex);
      gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, gl.RGBA, gl.UNSIGNED_BYTE, staticCanvas);
      this.uploadedStaticSignature = forceStaticUpload ? '' : staticSignature;
      uploadKB += Math.round((staticCanvas.width * staticCanvas.height * 4) / 1024);
    }

    if (animCanvas) {
      gl.activeTexture(gl.TEXTURE2);
      gl.bindTexture(gl.TEXTURE_2D, aTex);
      gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, gl.RGBA, gl.UNSIGNED_BYTE, animCanvas);
      uploadKB += Math.round((animCanvas.width * animCanvas.height * 4) / 1024);
    }

    const writeIdx = this.pingIndex;
    const readIdx = 1 - this.pingIndex;

    gl.bindVertexArray(this.vao);
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.cellFbo[writeIdx]);
    gl.viewport(0, 0, cols, rows);
    gl.useProgram(this.cellProgram);

    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, sTex);
    gl.uniform1i(this.cellUniforms.uStaticTex, 0);

    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, this.cellTex[readIdx]);
    gl.uniform1i(this.cellUniforms.uPrevCellTex, 1);

    gl.activeTexture(gl.TEXTURE2);
    gl.bindTexture(gl.TEXTURE_2D, aTex);
    gl.uniform1i(this.cellUniforms.uAnimTex, 2);

    gl.uniform2f(this.cellUniforms.uGridSize, cols, rows);
    gl.uniform2f(this.cellUniforms.uCameraOffset, camera.x, camera.y);
    gl.uniform1f(this.cellUniforms.uCameraZoom, Math.max(0.95, camera.zoom));
    gl.uniform1f(this.cellUniforms.uTemporalDecay, tone.temporalDecay);
    gl.uniform1f(this.cellUniforms.uHasPrev, this.hasPrevFrame ? 1.0 : 0.0);
    gl.uniform1f(this.cellUniforms.uHasAnim, animCanvas ? 1.0 : 0.0);
    gl.uniform1f(this.cellUniforms.uExposure, tone.exposure);
    gl.uniform1f(this.cellUniforms.uGamma, tone.gamma);
    gl.uniform1f(this.cellUniforms.uBlackPoint, tone.blackPoint);
    gl.uniform1f(this.cellUniforms.uSaturation, tone.saturation);
    gl.uniform1f(this.cellUniforms.uEdgeThreshold, tone.edgeThreshold);

    gl.drawArrays(gl.TRIANGLES, 0, 3);

    this.runCompositePass(cols, rows, this.cellTex[writeIdx]!, tone);

    this.pingIndex = readIdx;
    this.hasPrevFrame = true;
    return { drawCalls: 2, uploadKB };
  }

  /** Modo 3 (Precalculado): 1 único Draw Call leyendo secuencia compacta de celdas RGBA8 */
  public renderPrecomputed(
    cellBytes: Uint8Array,
    cols: number,
    rows: number,
    tone: ToneParams
  ): { drawCalls: number; uploadKB: number } {
    if (this.isContextLost()) return { drawCalls: 0, uploadKB: 0 };

    const gl = this.gl;
    this.ensureCellBuffers(cols, rows);
    const tex = this.cellTex[0];
    if (!tex) return { drawCalls: 0, uploadKB: 0 };

    gl.bindVertexArray(this.vao);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, cols, rows, gl.RGBA, gl.UNSIGNED_BYTE, cellBytes);

    this.runCompositePass(cols, rows, tex, tone);
    return {
      drawCalls: 1,
      uploadKB: Math.round(cellBytes.byteLength / 1024),
    };
  }

  public dispose(): void {
    const gl = this.gl;
    this.canvas.removeEventListener('webglcontextlost', this.handleContextLost);
    this.canvas.removeEventListener('webglcontextrestored', this.handleContextRestored);

    if (this.staticTex) gl.deleteTexture(this.staticTex);
    if (this.animTex) gl.deleteTexture(this.animTex);
    if (this.densityAtlasTex) gl.deleteTexture(this.densityAtlasTex);
    if (this.edgeAtlasTex) gl.deleteTexture(this.edgeAtlasTex);
    for (let i = 0; i < 2; i++) {
      if (this.cellFbo[i]) gl.deleteFramebuffer(this.cellFbo[i]);
      if (this.cellTex[i]) gl.deleteTexture(this.cellTex[i]);
    }
    gl.deleteVertexArray(this.vao);
    gl.deleteProgram(this.cellProgram);
    gl.deleteProgram(this.compositeProgram);
  }
}
