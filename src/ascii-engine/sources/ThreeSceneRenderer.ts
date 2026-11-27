import * as THREE from 'three';

/**
 * Renderizador 3D Offscreen Compartido basado en Three.js (licencia MIT).
 * Se instancia bajo demanda (1 único WebGLRenderer offscreen reutilizado) para esculpir
 * vehículos BMW reales (M4, M3 E46, M5), motos MotoGP, casco, Pochita 3D y bodegones
 * con iluminación de estudio de alto contraste lista para cuantización HD ASCII.
 */
class SharedThreeStudio {
  private renderer: THREE.WebGLRenderer | null = null;
  private scene = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(36, 16 / 9, 0.1, 100);
  private root = new THREE.Group();
  private initialized = false;

  private ensureReady(w: number, h: number): THREE.WebGLRenderer | null {
    if (typeof document === 'undefined') return null;
    if (!this.renderer) {
      try {
        this.renderer = new THREE.WebGLRenderer({
          antialias: true,
          alpha: false,
          powerPreference: 'high-performance',
          preserveDrawingBuffer: true,
        });
        this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
        this.renderer.toneMappingExposure = 1.32;
      } catch {
        return null;
      }
    }

    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / Math.max(1, h);
    this.camera.updateProjectionMatrix();

    if (!this.initialized) {
      this.scene.background = new THREE.Color(0x030306);
      this.scene.add(this.root);

      const ambient = new THREE.AmbientLight(0xffffff, 0.72);
      const keyLight = new THREE.DirectionalLight(0xfff1dc, 2.35);
      keyLight.position.set(4.5, 6.0, 5.2);

      const rimRed = new THREE.DirectionalLight(0xff3850, 1.9);
      rimRed.position.set(-5.0, 3.2, -4.0);

      const fillGold = new THREE.PointLight(0xe5bd70, 2.1, 25);
      fillGold.position.set(0, -1.5, 5.0);

      this.scene.add(ambient, keyLight, rimRed, fillGold);
      this.initialized = true;
    }

    return this.renderer;
  }

  private clearRoot(): void {
    while (this.root.children.length > 0) {
      const child = this.root.children.pop()!;
      child.traverse((obj) => {
        const mesh = obj as THREE.Mesh;
        if (mesh.geometry) mesh.geometry.dispose();
        if (mesh.material) {
          if (Array.isArray(mesh.material)) mesh.material.forEach((m) => m.dispose());
          else mesh.material.dispose();
        }
      });
    }
  }

  public paintToCanvas(
    targetCtx: CanvasRenderingContext2D,
    w: number,
    h: number,
    buildFn: (group: THREE.Group, camera: THREE.PerspectiveCamera) => void
  ): boolean {
    const renderer = this.ensureReady(w, h);
    if (!renderer) return false;

    this.clearRoot();
    this.camera.position.set(0, 1.2, 5.0);
    this.camera.lookAt(0, 0, 0);
    buildFn(this.root, this.camera);

    renderer.render(this.scene, this.camera);
    targetCtx.drawImage(renderer.domElement, 0, 0, w, h);
    return true;
  }

  public dispose(): void {
    this.clearRoot();
    if (this.renderer) {
      this.renderer.dispose();
      this.renderer = null;
    }
    this.initialized = false;
  }
}

const studio = new SharedThreeStudio();

/** Construye modelos reales diferenciados de BMW (M4 Competition / M3 E46 / M5) */
export function renderBmw3DModel(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  variant: 'm4' | 'm3_e46' | 'm5',
  time: number,
  headlightGlow = 1.0
): boolean {
  return studio.paintToCanvas(ctx, w, h, (root, camera) => {
    const yaw = variant === 'm5' ? -0.22 + Math.sin(time * 0.25) * 0.04 : -0.16 + Math.sin(time * 0.3) * 0.05;
    camera.position.set(variant === 'm5' ? 3.05 : 2.85, 1.32, variant === 'm5' ? 4.1 : 3.7);
    camera.lookAt(0, 0.42, 0);

    const car = new THREE.Group();
    car.rotation.y = yaw;
    root.add(car);

    const paintColor = variant === 'm4' ? 0x9c1228 : variant === 'm3_e46' ? 0xd0d6e0 : 0xa81b35;
    const bodyMat = new THREE.MeshStandardMaterial({
      color: paintColor,
      metalness: 0.68,
      roughness: 0.28,
    });
    const trimMat = new THREE.MeshStandardMaterial({ color: 0xd9d2c7, metalness: 0.85, roughness: 0.22 });
    const darkMat = new THREE.MeshStandardMaterial({ color: 0x15131a, metalness: 0.4, roughness: 0.55 });
    const glassMat = new THREE.MeshStandardMaterial({ color: 0x262936, metalness: 0.9, roughness: 0.12 });
    const drlMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(1.0 * headlightGlow, 0.96 * headlightGlow, 0.88 * headlightGlow),
    });
    const redGlowMat = new THREE.MeshBasicMaterial({ color: 0xff2b44 });

    const length = variant === 'm5' ? 4.35 : variant === 'm4' ? 4.1 : 3.85;
    const width = variant === 'm4' ? 1.82 : variant === 'm5' ? 1.84 : 1.72;

    // 1. Carrocería inferior esculpida
    const lowerBody = new THREE.Mesh(new THREE.BoxGeometry(width, 0.46, length), bodyMat);
    lowerBody.position.set(0, 0.46, 0);
    car.add(lowerBody);

    // Pasos de rueda ensanchados reales (blisters / flared fenders)
    const wheelOffsets: [number, number][] = [
      [-width * 0.48, length * 0.31],
      [width * 0.48, length * 0.31],
      [-width * 0.48, -length * 0.31],
      [width * 0.48, -length * 0.31],
    ];
    wheelOffsets.forEach(([wx, wz]) => {
      const arch = new THREE.Mesh(
        new THREE.CylinderGeometry(0.41, 0.41, 0.24, 24, 1, false, 0, Math.PI),
        bodyMat
      );
      arch.rotation.z = Math.PI * 0.5;
      arch.rotation.y = Math.PI * 0.5;
      arch.position.set(wx > 0 ? wx - 0.04 : wx + 0.04, 0.36, wz);
      car.add(arch);

      // Neumático ancho
      const tire = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, 0.25, 24), darkMat);
      tire.rotation.z = Math.PI * 0.5;
      tire.position.set(wx, 0.35, wz);
      car.add(tire);

      // Llanta multirradio metálica luminosa + disco/pinza roja
      const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.265, 18), trimMat);
      rim.rotation.z = Math.PI * 0.5;
      rim.position.set(wx, 0.35, wz);
      car.add(rim);

      const caliper = new THREE.Mesh(new THREE.BoxGeometry(0.275, 0.12, 0.1), redGlowMat);
      caliper.position.set(wx, 0.36, wz + 0.06);
      car.add(caliper);
    });

    // 2. Capó largo con inclinación deportiva y Power Dome
    const hood = new THREE.Mesh(new THREE.BoxGeometry(width * 0.94, 0.14, length * 0.36), bodyMat);
    hood.position.set(0, 0.72, length * 0.27);
    hood.rotation.x = 0.07;
    car.add(hood);

    const powerDome = new THREE.Mesh(new THREE.BoxGeometry(width * 0.42, 0.06, length * 0.24), bodyMat);
    powerDome.position.set(0, 0.78, length * 0.24);
    powerDome.rotation.x = 0.07;
    car.add(powerDome);

    // 3. Cabina coupé/sedán + parabrisas tendido + pilares + retrovisores M
    const cabinLen = variant === 'm5' ? length * 0.44 : length * 0.35;
    const cabin = new THREE.Mesh(new THREE.BoxGeometry(width * 0.82, 0.42, cabinLen), glassMat);
    cabin.position.set(0, 0.94, variant === 'm5' ? -0.15 : -0.25);
    car.add(cabin);

    const roof = new THREE.Mesh(new THREE.BoxGeometry(width * 0.78, 0.06, cabinLen * 0.78), bodyMat);
    roof.position.set(0, 1.15, variant === 'm5' ? -0.15 : -0.25);
    car.add(roof);

    // Parabrisas inclinado frontal
    const windshield = new THREE.Mesh(new THREE.BoxGeometry(width * 0.8, 0.44, 0.08), glassMat);
    windshield.position.set(0, 0.92, length * 0.08);
    windshield.rotation.x = -0.92;
    car.add(windshield);

    // Retrovisores M aerodinámicos
    [-width * 0.5, width * 0.5].forEach((mx) => {
      const mirror = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.09, 0.14), bodyMat);
      mirror.position.set(mx, 0.79, length * 0.08);
      car.add(mirror);
    });

    // 4. FRONTAL BMW INCONFUNDIBLE: Doble riñón + Faros propios del modelo
    const frontZ = length * 0.5 + 0.015;
    if (variant === 'm4') {
      // BMW M4 Competition: Doble riñón vertical monumental sin marco con láminas horizontales M
      [-0.17, 0.17].forEach((kx) => {
        const kidneyBg = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.42, 0.04), darkMat);
        kidneyBg.position.set(kx, 0.46, frontZ);
        car.add(kidneyBg);

        const frame = new THREE.Mesh(new THREE.BoxGeometry(0.31, 0.45, 0.025), trimMat);
        frame.position.set(kx, 0.46, frontZ - 0.01);
        car.add(frame);

        for (let slat = -2; slat <= 2; slat++) {
          const bar = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.024, 0.05), trimMat);
          bar.position.set(kx, 0.46 + slat * 0.072, frontZ + 0.01);
          car.add(bar);
        }
      });

      // Faros LED inclinados estilo M4 con doble firma angular brillante
      [-0.62, 0.62].forEach((hx) => {
        const housing = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.13, 0.05), darkMat);
        housing.position.set(hx, 0.58, frontZ - 0.01);
        car.add(housing);

        [-0.09, 0.09].forEach((sub) => {
          const drl = new THREE.Mesh(new THREE.TorusGeometry(0.058, 0.018, 8, 16, Math.PI * 1.15), drlMat);
          drl.rotation.z = Math.PI * 0.92;
          drl.position.set(hx + sub, 0.57, frontZ + 0.022);
          car.add(drl);
        });
      });

      // Splitter delantero prominente y alerón M trasero
      const splitter = new THREE.Mesh(new THREE.BoxGeometry(width * 1.02, 0.05, 0.16), trimMat);
      splitter.position.set(0, 0.21, frontZ + 0.04);
      car.add(splitter);
    } else if (variant === 'm3_e46') {
      // BMW M3 E46: Doble riñón horizontal clásico cromado + 4 anillos completos Angel Eyes
      [-0.17, 0.17].forEach((kx) => {
        const kFrame = new THREE.Mesh(new THREE.BoxGeometry(0.29, 0.17, 0.04), trimMat);
        kFrame.position.set(kx, 0.54, frontZ);
        car.add(kFrame);
        const kCore = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.13, 0.05), darkMat);
        kCore.position.set(kx, 0.54, frontZ + 0.005);
        car.add(kCore);
      });

      [-0.58, 0.58].forEach((hx) => {
        const housing = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.15, 0.04), darkMat);
        housing.position.set(hx, 0.54, frontZ);
        car.add(housing);
        [-0.085, 0.085].forEach((sub) => {
          const ring = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.016, 10, 20), drlMat);
          ring.position.set(hx + sub, 0.54, frontZ + 0.025);
          car.add(ring);
        });
      });
    } else {
      // BMW M5: Doble riñón ancho conectado + firmas luminosas doble L
      [-0.19, 0.19].forEach((kx) => {
        const kFrame = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.2, 0.04), trimMat);
        kFrame.position.set(kx, 0.52, frontZ);
        car.add(kFrame);
      });

      [-0.64, 0.64].forEach((hx) => {
        const side = Math.sign(hx);
        [-0.09, 0.09].forEach((sub) => {
          const hBar = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.025, 0.04), drlMat);
          hBar.position.set(hx + sub, 0.54, frontZ + 0.02);
          const vBar = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.09, 0.04), drlMat);
          vBar.position.set(hx + sub + side * 0.045, 0.57, frontZ + 0.02);
          car.add(hBar, vBar);
        });
      });
    }

    // Pilotos traseros visibles en ángulo 3/4 lateral y alerón sutil
    const rearLip = new THREE.Mesh(new THREE.BoxGeometry(width * 0.88, 0.05, 0.12), trimMat);
    rearLip.position.set(0, 0.72, -length * 0.48);
    car.add(rearLip);
  });
}

/** D06 · Casco Integral MotoGP en 3D con visera metálica reflejante */
export function renderHelmet3DModel(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  time: number
): boolean {
  return studio.paintToCanvas(ctx, w, h, (root, camera) => {
    camera.position.set(0.75, 0.45, 3.6);
    camera.lookAt(0, 0.02, 0);

    const helm = new THREE.Group();
    helm.rotation.y = -0.35 + Math.sin(time * 0.5) * 0.08;
    root.add(helm);

    const shellMat = new THREE.MeshStandardMaterial({ color: 0xc21b33, metalness: 0.52, roughness: 0.26 });
    const stripeMat = new THREE.MeshStandardMaterial({ color: 0xede6dc, metalness: 0.35, roughness: 0.3 });
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xd4b26a, metalness: 0.85, roughness: 0.2 });
    const visorMat = new THREE.MeshPhysicalMaterial({
      color: 0x2a1420,
      metalness: 0.92,
      roughness: 0.08,
      clearcoat: 1.0,
    });

    // Calota principal esférica ligeramente alargada
    const dome = new THREE.Mesh(new THREE.SphereGeometry(1.0, 32, 24), shellMat);
    dome.scale.set(0.95, 0.98, 1.15);
    helm.add(dome);

    // Mentonera aerodinámica frontal
    const chin = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.78, 0.52, 24, 1, false, -0.9, 1.8), shellMat);
    chin.position.set(0, -0.45, 0.42);
    helm.add(chin);

    // Franjas de competición blanco marfil y dorado
    const crest = new THREE.Mesh(new THREE.TorusGeometry(1.01, 0.075, 10, 32, Math.PI), stripeMat);
    crest.rotation.y = Math.PI * 0.5;
    crest.scale.set(1.12, 1.0, 1.0);
    helm.add(crest);

    // Spoiler trasero aerodinámico MotoGP
    const spoiler = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.16, 0.56), goldMat);
    spoiler.position.set(0, 0.42, -1.02);
    spoiler.rotation.x = 0.28;
    helm.add(spoiler);

    // Visera curva frontal con reflejo animado de pista
    const visor = new THREE.Mesh(
      new THREE.CylinderGeometry(0.96, 0.94, 0.54, 28, 1, false, -1.05, 2.1),
      visorMat
    );
    visor.position.set(0, 0.06, 0.25);
    helm.add(visor);

    // Brillo dorado animado sobre la visera
    const streak = new THREE.Mesh(
      new THREE.BoxGeometry(0.14, 0.46, 0.04),
      new THREE.MeshBasicMaterial({ color: 0xf7df9a })
    );
    const sx = Math.sin(time * 1.4) * 0.55;
    streak.position.set(sx, 0.06, 1.2);
    streak.rotation.y = sx * 0.7;
    streak.rotation.z = 0.25;
    helm.add(streak);
  });
}

/** D13 & D20 · Motocicleta MotoGP 3D inclinada en curva (1 ó 2 motos) */
export function renderMotogpBikes3D(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  bikeCount: 1 | 2,
  time: number
): boolean {
  return studio.paintToCanvas(ctx, w, h, (root, camera) => {
    camera.position.set(bikeCount === 2 ? 0.6 : 1.15, 1.1, bikeCount === 2 ? 4.8 : 4.1);
    camera.lookAt(0, 0.2, 0);

    const buildBike = (accentHex: number, leanRad: number): THREE.Group => {
      const g = new THREE.Group();
      const fairingMat = new THREE.MeshStandardMaterial({ color: accentHex, metalness: 0.6, roughness: 0.25 });
      const whiteMat = new THREE.MeshStandardMaterial({ color: 0xeee8df, metalness: 0.3, roughness: 0.35 });
      const tireMat = new THREE.MeshStandardMaterial({ color: 0x16141a, roughness: 0.75 });
      const forkMat = new THREE.MeshStandardMaterial({ color: 0xd9b56c, metalness: 0.88, roughness: 0.2 });
      const screenMat = new THREE.MeshStandardMaterial({ color: 0x3b4458, metalness: 0.9, roughness: 0.1 });

      const bikePivot = new THREE.Group();
      bikePivot.rotation.z = leanRad;
      g.add(bikePivot);

      // Ruedas delantera y trasera anchas slick
      [0.88, -0.88].forEach((zPos, idx) => {
        const tire = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.11, 14, 28), tireMat);
        tire.rotation.y = Math.PI * 0.5;
        tire.position.set(0, 0.42, zPos);
        bikePivot.add(tire);

        const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.14, 16), idx === 0 ? forkMat : whiteMat);
        rim.rotation.z = Math.PI * 0.5;
        rim.position.set(0, 0.42, zPos);
        bikePivot.add(rim);
      });

      // Carenado aerodinámico + depósito + colín elevado + winglets frontales
      const nose = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.85, 16), fairingMat);
      nose.rotation.x = Math.PI * 0.5;
      nose.scale.set(0.95, 1.0, 0.92);
      nose.position.set(0, 0.76, 0.72);
      bikePivot.add(nose);

      // Alerones frontales winglets característicos de MotoGP
      const wing = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.04, 0.18), whiteMat);
      wing.position.set(0, 0.76, 0.86);
      bikePivot.add(wing);

      // Cúpula elevada
      const windScreen = new THREE.Mesh(new THREE.SphereGeometry(0.22, 16, 12), screenMat);
      windScreen.scale.set(0.9, 0.8, 1.4);
      windScreen.position.set(0, 0.96, 0.58);
      bikePivot.add(windScreen);

      // Horquilla invertida dorada
      const fork = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.72, 10), forkMat);
      fork.position.set(0, 0.64, 0.75);
      fork.rotation.x = -0.4;
      bikePivot.add(fork);

      // Chasis / depósito / colín
      const tank = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.36, 0.95), whiteMat);
      tank.position.set(0, 0.82, 0.05);
      bikePivot.add(tank);

      const tail = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.18, 0.72), fairingMat);
      tail.position.set(0, 0.9, -0.78);
      tail.rotation.x = -0.25;
      bikePivot.add(tail);

      // Piloto agachado (mono + joroba aerodinámica + casco)
      const riderTorso = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.32, 0.75), fairingMat);
      riderTorso.position.set(0.08, 1.12, -0.05);
      riderTorso.rotation.x = 0.25;
      bikePivot.add(riderTorso);

      const helmet = new THREE.Mesh(new THREE.SphereGeometry(0.18, 16, 12), whiteMat);
      helmet.position.set(0.1, 1.24, 0.36);
      bikePivot.add(helmet);

      return g;
    };

    if (bikeCount === 1) {
      const b1 = buildBike(0xc91b34, -0.52 + Math.sin(time * 1.2) * 0.04);
      b1.rotation.y = 0.62;
      b1.position.set(0, -0.2, 0);
      root.add(b1);
    } else {
      const b1 = buildBike(0xc91b34, -0.48);
      b1.rotation.y = 0.55;
      b1.position.set(-0.85, -0.15, 0.35);

      const b2 = buildBike(0xd4b26a, -0.45);
      b2.rotation.y = 0.55;
      b2.position.set(0.95, -0.05, -0.45);

      // Pista iluminada y piano carmesí/marfil del circuito bajo las motos
      const trackMat = new THREE.MeshStandardMaterial({ color: 0x22202a, roughness: 0.65, metalness: 0.25 });
      const tarmac = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.06, 5.2), trackMat);
      tarmac.position.set(0, -0.25, 0);
      tarmac.rotation.y = 0.55;

      const curbMatRed = new THREE.MeshBasicMaterial({ color: 0xc9253b });
      const curbMatWhite = new THREE.MeshBasicMaterial({ color: 0xe8e3de });
      for (let c = -4; c <= 4; c++) {
        const curb = new THREE.Mesh(
          new THREE.BoxGeometry(0.45, 0.09, 0.55),
          Math.abs(c) % 2 === 0 ? curbMatRed : curbMatWhite
        );
        curb.position.set(c * 0.42 - 1.2, -0.22, c * 0.55 + 1.45);
        curb.rotation.y = 0.55;
        root.add(curb);
      }

      root.add(tarmac, b1, b2);
    }
  });
}

/** D08 · Chainsaw Man: Pochita en 3D con sierra frontal, asa superior y colita enchufe */
export function renderPochita3DModel(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  time: number
): boolean {
  return studio.paintToCanvas(ctx, w, h, (root, camera) => {
    camera.position.set(1.15, 0.62, 3.6);
    camera.lookAt(0, 0.05, 0);

    const breathe = 1 + Math.sin(time * 2.8) * 0.035;
    const pochita = new THREE.Group();
    pochita.rotation.y = -0.35 + Math.sin(time * 0.9) * 0.08;
    pochita.scale.setScalar(breathe);
    root.add(pochita);

    const orangeMat = new THREE.MeshStandardMaterial({ color: 0xf06529, roughness: 0.38, metalness: 0.12 });
    const darkMat = new THREE.MeshStandardMaterial({ color: 0x1e1a22, roughness: 0.4, metalness: 0.35 });
    const steelMat = new THREE.MeshStandardMaterial({ color: 0xeae5df, roughness: 0.18, metalness: 0.9 });
    const eyeWhite = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xe6be6a, metalness: 0.75, roughness: 0.25 });

    // Cuerpo redondeado adorable
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.85, 28, 22), orangeMat);
    body.scale.set(0.92, 0.88, 1.25);
    pochita.add(body);

    // 4 patitas cortas
    [
      [-0.42, -0.62, 0.5],
      [0.42, -0.62, 0.5],
      [-0.42, -0.62, -0.5],
      [0.42, -0.62, -0.5],
    ].forEach(([lx, ly, lz]) => {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.14, 0.42, 12), orangeMat);
      leg.position.set(lx, ly, lz);
      pochita.add(leg);
    });

    // Hoja de motosierra plateada frontal + dientes blancos
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.34, 1.1), steelMat);
    blade.position.set(0, 0.08, 1.22);
    pochita.add(blade);
    const bladeTip = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.1, 16), steelMat);
    bladeTip.rotation.z = Math.PI * 0.5;
    bladeTip.position.set(0, 0.08, 1.76);
    pochita.add(bladeTip);

    // Dientes de la cadena en la sierra
    for (let t = 0; t < 6; t++) {
      const tooth = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.07, 0.07), goldMat);
      tooth.position.set(0, 0.27, 0.88 + t * 0.17);
      pochita.add(tooth);
    }

    // Asa superior negra inconfundible
    const handleTop = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.12, 0.95), darkMat);
    handleTop.position.set(0, 1.05, -0.02);
    const handlePostF = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.36, 0.12), darkMat);
    handlePostF.position.set(0, 0.88, 0.4);
    const handlePostB = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.36, 0.12), darkMat);
    handlePostB.position.set(0, 0.88, -0.44);
    pochita.add(handleTop, handlePostF, handlePostB);

    // Ojos expresivos grandes en ambos lados del rostro
    [-0.58, 0.58].forEach((ex) => {
      const iris = new THREE.Mesh(new THREE.SphereGeometry(0.17, 16, 12), darkMat);
      iris.position.set(ex, 0.24, 0.55);
      const glint = new THREE.Mesh(new THREE.SphereGeometry(0.065, 10, 8), eyeWhite);
      glint.position.set(ex + Math.sign(ex) * 0.08, 0.29, 0.66);
      pochita.add(iris, glint);
    });

    // Colita negra con enchufe naranja al final meneándose
    const wag = Math.sin(time * 4.2) * 0.22;
    const tail = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.55, 10), darkMat);
    tail.position.set(wag, 0.18, -1.18);
    tail.rotation.x = Math.PI * 0.35;
    const plug = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.24, 4), orangeMat);
    plug.position.set(wag * 1.4, 0.32, -1.42);
    plug.rotation.x = -Math.PI * 0.3;
    pochita.add(tail, plug);
  });
}

/** D03 · Death Note: Manzana roja 3D sobre el cuaderno abierto */
export function renderDeathNoteApple3D(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  time: number
): boolean {
  return studio.paintToCanvas(ctx, w, h, (root, camera) => {
    camera.position.set(0, 1.25, 3.8);
    camera.lookAt(0, 0.1, 0);

    const desk = new THREE.Group();
    root.add(desk);

    const coverMat = new THREE.MeshStandardMaterial({ color: 0x221d28, roughness: 0.48, metalness: 0.28 });
    const spineMat = new THREE.MeshStandardMaterial({ color: 0x8f8899, roughness: 0.42, metalness: 0.35 });
    const pageEdgeMat = new THREE.MeshStandardMaterial({ color: 0xbfb5a6, roughness: 0.72 });
    const appleMat = new THREE.MeshPhysicalMaterial({
      color: 0xc2192b,
      roughness: 0.2,
      metalness: 0.06,
      clearcoat: 0.9,
      clearcoatRoughness: 0.16,
    });
    const stemMat = new THREE.MeshStandardMaterial({ color: 0xc4a15d, roughness: 0.48 });

    // Cuaderno Death Note oscuro encuadernado en cuero (sin mancha blanca plana)
    const book = new THREE.Mesh(new THREE.BoxGeometry(3.25, 0.22, 2.25), coverMat);
    book.position.set(0, -0.58, 0);
    book.rotation.y = 0.24;

    // Canto fino de páginas color marfil apagado visible solo en el borde del libro
    const pageEdge = new THREE.Mesh(new THREE.BoxGeometry(3.12, 0.12, 2.12), pageEdgeMat);
    pageEdge.position.set(0.04, -0.58, 0.03);
    pageEdge.rotation.y = 0.24;

    // Tapa superior oscura con nervadura sutil del lomo y marco grabado
    const topCover = new THREE.Mesh(new THREE.BoxGeometry(3.26, 0.045, 2.26), coverMat);
    topCover.position.set(0, -0.47, 0);
    topCover.rotation.y = 0.24;

    const spineTrim = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.055, 2.24), spineMat);
    spineTrim.position.set(-1.38, -0.46, 0.32);
    spineTrim.rotation.y = 0.24;

    // Pluma dorada estilizada descansando en diagonal junto a la manzana
    const quill = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.045, 1.55, 8), stemMat);
    quill.position.set(0.95, -0.41, 0.38);
    quill.rotation.z = Math.PI * 0.48;
    quill.rotation.y = -0.35;

    desk.add(book, pageEdge, topCover, spineTrim, quill);

    // Manzana 3D torneada (`LatheGeometry`) con rotación suave
    const points: THREE.Vector2[] = [];
    for (let i = 0; i <= 20; i++) {
      const t = (i / 20) * Math.PI;
      const rad = Math.sin(t) * (0.72 + 0.12 * Math.cos(t * 2));
      const y = -Math.cos(t) * 0.65 - 0.12 * Math.cos(t * 2);
      points.push(new THREE.Vector2(Math.max(0.01, rad), y));
    }
    const appleGeo = new THREE.LatheGeometry(points, 32);
    const appleGroup = new THREE.Group();
    appleGroup.position.set(0, 0.28, 0.15);
    appleGroup.rotation.y = time * 0.45;
    appleGroup.rotation.z = 0.08;

    const appleMesh = new THREE.Mesh(appleGeo, appleMat);
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.045, 0.42, 8), stemMat);
    stem.position.set(0.02, 0.62, 0);
    stem.rotation.z = -0.25;
    const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.18, 12, 8), new THREE.MeshStandardMaterial({ color: 0x3b8f48 }));
    leaf.scale.set(1.4, 0.25, 0.65);
    leaf.position.set(0.22, 0.68, 0);
    leaf.rotation.z = 0.3;

    appleGroup.add(appleMesh, stem, leaf);
    desk.add(appleGroup);
  });
}

export function disposeThreeStudio(): void {
  studio.dispose();
}
