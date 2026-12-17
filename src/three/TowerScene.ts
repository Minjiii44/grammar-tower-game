import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { CartoonAvatar, AvatarCustomization } from './CartoonAvatar';
import { CompetitorBot } from '../types/game';
import {
  createMagmaTextures,
  createStoneBlockTextures,
  createVolcanicCliffTextures
} from './proceduralMaterials';

export interface TowerSceneConfig {
  container: HTMLDivElement;
  avatarCustomization: AvatarCustomization;
  onLavaProximityChange?: (proximity: number) => void;
}

export class TowerScene {
  private container: HTMLDivElement;
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private pmrem: THREE.PMREMGenerator;

  public isSoftwareGl: boolean = false;
  private animFrameId: number = 0;
  private lastTime: number = 0;
  private elapsedTime: number = 0;

  // Main Entities
  public playerAvatar: CartoonAvatar;
  public competitorAvatars: Map<string, CartoonAvatar> = new Map();
  private competitorTowers: Map<string, THREE.Group> = new Map();
  private competitorBlockCounts: Map<string, number> = new Map();

  // Player Tower
  public playerTowerGroup: THREE.Group;
  private playerBlocks: THREE.Group[] = [];

  // Environment, Sky & Lava
  private skyDome: THREE.Mesh;
  private lavaPlane: THREE.Mesh;
  private lavaBasePositions: Float32Array;
  private magmaColorMap: THREE.Texture;
  private magmaEmissiveMap: THREE.Texture;
  private lavaGlowLight: THREE.PointLight;
  private keyLight: THREE.DirectionalLight;
  private emberParticles: THREE.InstancedMesh;
  private emberCount: number = 72;
  private emberData: { pos: THREE.Vector3; speed: number; rotSpeed: number; swayPhase: number }[] = [];

  // Pre-allocated simulation scratch objects (zero GC per frame)
  private readonly emberDummy = new THREE.Object3D();
  private readonly desiredCamPos = new THREE.Vector3();

  // Lava physics
  public lavaHeight: number = -4;
  public playerHeightMeters: number = 2;

  // Camera tracking & shake
  private cameraTarget = new THREE.Vector3(0, 4, 0);
  private cameraOffset = new THREE.Vector3(0, 6.2, 14.2);
  private trauma: number = 0;
  public isTitleScreen: boolean = true;
  private titleOrbitAngle: number = 0;

  // Audio callback
  private onLavaProximityChange?: (proximity: number) => void;

  // Shared Geometries, Materials & Procedural Textures for clean disposal
  private disposableTextures: THREE.Texture[] = [];
  private disposableGeometries: THREE.BufferGeometry[] = [];
  private disposableMaterials: THREE.Material[] = [];

  private blockBodyGeo: THREE.BoxGeometry;
  private blockDeckGeo: THREE.BoxGeometry;
  private blockEdgeTrimGeo: THREE.BoxGeometry;
  private cornerGirderGeo: THREE.BoxGeometry;
  private bracketGeo: THREE.BoxGeometry;

  private playerBlockMats: THREE.MeshStandardMaterial[];
  private botBlockMat: THREE.MeshStandardMaterial;
  private deckSlabMat: THREE.MeshStandardMaterial;
  private structuralSteelMat: THREE.MeshStandardMaterial;
  private milestoneBrassMat: THREE.MeshStandardMaterial;
  private milestoneBeaconMat: THREE.MeshStandardMaterial;

  constructor(config: TowerSceneConfig) {
    this.container = config.container;
    this.onLavaProximityChange = config.onLavaProximityChange;

    // 1. Detect software WebGL (only affects rendering cost flags, never geometry/layout)
    this.isSoftwareGl = (() => {
      const gl = document.createElement('canvas').getContext('webgl2');
      if (!gl) return true;
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
      const gpu = String(gl.getParameter(param));
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    })();

    // 2. Setup Renderer
    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl,
      powerPreference: 'high-performance'
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.12;
    this.renderer.setPixelRatio(this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = !this.isSoftwareGl;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const width = this.container.clientWidth || window.innerWidth;
    const height = this.container.clientHeight || window.innerHeight;
    this.renderer.setSize(width, height);
    this.container.appendChild(this.renderer.domElement);

    const maxAniso = this.isSoftwareGl
      ? 1
      : Math.min(8, this.renderer.capabilities.getMaxAnisotropy());

    // 3. Scene, Atmospheric Fog & Volcanic Twilight Sky Dome
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x0b0e16);
    this.scene.fog = new THREE.FogExp2(0x161218, 0.0072);

    this.camera = new THREE.PerspectiveCamera(56, width / height, 0.1, 450);
    this.camera.position.set(0, 10, 24);

    this.skyDome = this.createVolcanicSkyDome();
    this.scene.add(this.skyDome);

    // 4. RoomEnvironment for crisp stone & brushed steel PBR reflections
    this.pmrem = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = this.pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

    // 5. Three-point & Magma Upward Lighting
    const hemiLight = new THREE.HemisphereLight(0x9ab4d4, 0x451a0a, 0.92);
    this.scene.add(hemiLight);

    this.keyLight = new THREE.DirectionalLight(0xffe8c8, 1.55);
    this.keyLight.position.set(16, 32, 22);
    this.keyLight.castShadow = !this.isSoftwareGl;
    this.keyLight.shadow.mapSize.width = 1024;
    this.keyLight.shadow.mapSize.height = 1024;
    this.keyLight.shadow.camera.near = 0.5;
    this.keyLight.shadow.camera.far = 120;
    const d = 26;
    this.keyLight.shadow.camera.left = -d;
    this.keyLight.shadow.camera.right = d;
    this.keyLight.shadow.camera.top = d;
    this.keyLight.shadow.camera.bottom = -d;
    this.keyLight.shadow.bias = -0.0005;
    this.scene.add(this.keyLight);

    const rimLight = new THREE.DirectionalLight(0x6d93c4, 0.62);
    rimLight.position.set(-18, 22, -16);
    this.scene.add(rimLight);

    // Molten lava upward bounce light
    this.lavaGlowLight = new THREE.PointLight(0xff5916, 3.6, 56, 1.15);
    this.lavaGlowLight.position.set(0, 0, 0);
    this.scene.add(this.lavaGlowLight);

    // 6. Pre-allocate Architectural Stone & Steel Tower Geometries and PBR Materials
    this.blockBodyGeo = new THREE.BoxGeometry(4.12, 1.52, 4.12);
    this.blockDeckGeo = new THREE.BoxGeometry(4.48, 0.28, 4.48);
    this.blockEdgeTrimGeo = new THREE.BoxGeometry(4.58, 0.085, 4.58);
    this.cornerGirderGeo = new THREE.BoxGeometry(0.24, 1.52, 0.24);
    this.bracketGeo = new THREE.BoxGeometry(0.36, 0.22, 0.36);
    this.disposableGeometries.push(
      this.blockBodyGeo,
      this.blockDeckGeo,
      this.blockEdgeTrimGeo,
      this.cornerGirderGeo,
      this.bracketGeo
    );

    const stoneShades: [string, string][] = [
      ['#454b56', '#76808f'], // Alpine Slate Ashlar
      ['#554d46', '#8a7e72'], // Weathered Granite
      ['#393e47', '#666e7b'], // Dark Ironstone
      ['#4e4742', '#7f7265']  // Basalt Sandstone
    ];

    this.playerBlockMats = stoneShades.map(([base, vein]) => {
      const { map, bumpMap } = createStoneBlockTextures(base, vein, maxAniso);
      this.disposableTextures.push(map, bumpMap);
      const mat = new THREE.MeshStandardMaterial({
        map,
        bumpMap,
        bumpScale: 0.08,
        roughness: 0.86,
        metalness: 0.05
      });
      this.disposableMaterials.push(mat);
      return mat;
    });

    const botStone = createStoneBlockTextures('#2b2f38', '#4d5565', maxAniso);
    this.disposableTextures.push(botStone.map, botStone.bumpMap);
    this.botBlockMat = new THREE.MeshStandardMaterial({
      map: botStone.map,
      bumpMap: botStone.bumpMap,
      bumpScale: 0.07,
      roughness: 0.88,
      metalness: 0.06
    });

    this.deckSlabMat = new THREE.MeshStandardMaterial({
      color: 0x626770,
      roughness: 0.65,
      metalness: 0.22
    });

    this.structuralSteelMat = new THREE.MeshStandardMaterial({
      color: 0x262b33,
      roughness: 0.36,
      metalness: 0.78
    });

    this.milestoneBrassMat = new THREE.MeshStandardMaterial({
      color: 0xc98a2e,
      roughness: 0.24,
      metalness: 0.86
    });

    this.milestoneBeaconMat = new THREE.MeshStandardMaterial({
      color: 0xffb347,
      emissive: new THREE.Color(0xff7b1c),
      emissiveIntensity: 1.2,
      roughness: 0.3,
      metalness: 0.2
    });

    this.disposableMaterials.push(
      this.botBlockMat,
      this.deckSlabMat,
      this.structuralSteelMat,
      this.milestoneBrassMat,
      this.milestoneBeaconMat
    );

    // 7. Detailed Realistic Mountaineer Avatar
    this.playerAvatar = new CartoonAvatar(config.avatarCustomization);
    this.playerAvatar.setPosition(0, 1.8, 0);
    this.scene.add(this.playerAvatar.group);

    // 8. Player Tower Group & Base Tier
    this.playerTowerGroup = new THREE.Group();
    this.playerTowerGroup.position.set(0, 0, 0);
    this.scene.add(this.playerTowerGroup);
    this.addPlayerBlock(0);

    // 9. Cracked-Crust Molten Magma Caldera Floor
    const magma = createMagmaTextures(maxAniso);
    this.magmaColorMap = magma.map;
    this.magmaEmissiveMap = magma.emissiveMap;
    this.disposableTextures.push(this.magmaColorMap, this.magmaEmissiveMap);

    const lavaGeo = new THREE.PlaneGeometry(220, 220, 36, 36);
    lavaGeo.rotateX(-Math.PI / 2);
    this.lavaBasePositions = new Float32Array(lavaGeo.attributes.position.array);
    this.disposableGeometries.push(lavaGeo);

    const lavaMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(0x522118),
      map: this.magmaColorMap,
      emissiveMap: this.magmaEmissiveMap,
      emissive: new THREE.Color(0xff520a),
      emissiveIntensity: 1.95,
      roughness: 0.62,
      metalness: 0.14
    });
    this.disposableMaterials.push(lavaMat);

    this.lavaPlane = new THREE.Mesh(lavaGeo, lavaMat);
    this.lavaPlane.position.y = this.lavaHeight;
    this.lavaPlane.receiveShadow = true;
    this.scene.add(this.lavaPlane);

    // 10. Jagged Volcanic Caldera Cliffs, 100m Summit Beacon & Atmospheric Ash
    this.buildVolcanicArena(maxAniso);
    this.buildSummitBeacon();

    // 11. Rising Incandescent Ember Sparks
    this.emberParticles = this.createEmberParticles();
    this.scene.add(this.emberParticles);

    // 12. Pre-warm shaders
    if (!this.isSoftwareGl) {
      this.renderer.compile(this.scene, this.camera);
    }

    // 13. Window Resize Listener
    window.addEventListener('resize', this.onWindowResize);

    // 14. Render initial frame immediately and start loop
    this.lastTime = performance.now();
    this.updateSimulation(0.016);
    this.renderer.render(this.scene, this.camera);
    this.tick();
  }

  private createVolcanicSkyDome(): THREE.Mesh {
    const geo = new THREE.SphereGeometry(280, 24, 16);
    const mat = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: {
        uZenith: { value: new THREE.Color(0x0d1528) },
        uMid: { value: new THREE.Color(0x281b28) },
        uHorizon: { value: new THREE.Color(0x7c2a12) }
      },
      vertexShader: `
        varying vec3 vWorldPos;
        void main() {
          vec4 worldPos = modelMatrix * vec4(position, 1.0);
          vWorldPos = worldPos.xyz;
          gl_Position = projectionMatrix * viewMatrix * worldPos;
        }
      `,
      fragmentShader: `
        uniform vec3 uZenith;
        uniform vec3 uMid;
        uniform vec3 uHorizon;
        varying vec3 vWorldPos;
        void main() {
          float h = clamp(normalize(vWorldPos).y, -0.25, 1.0);
          vec3 col = mix(uHorizon, uMid, smoothstep(-0.1, 0.24, h));
          col = mix(col, uZenith, smoothstep(0.20, 0.85, h));
          gl_FragColor = vec4(col, 1.0);
        }
      `
    });
    this.disposableGeometries.push(geo);
    this.disposableMaterials.push(mat);
    return new THREE.Mesh(geo, mat);
  }

  private buildVolcanicArena(maxAniso: number) {
    const arenaGroup = new THREE.Group();

    const cliffTex = createVolcanicCliffTextures(maxAniso);
    this.disposableTextures.push(cliffTex.map, cliffTex.bumpMap);

    const cliffMat = new THREE.MeshStandardMaterial({
      map: cliffTex.map,
      bumpMap: cliffTex.bumpMap,
      bumpScale: 0.22,
      roughness: 0.92,
      metalness: 0.04
    });

    const farRidgeMat = new THREE.MeshStandardMaterial({
      color: 0x1a151d,
      roughness: 0.95,
      metalness: 0.02
    });
    this.disposableMaterials.push(cliffMat, farRidgeMat);

    // Helper to create faceted geological cliff formations by displacing vertices deterministically
    const createCliffGeometry = (topR: number, botR: number, h: number, seed: number) => {
      const geo = new THREE.CylinderGeometry(topR, botR, h, 10, 7);
      const pos = geo.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        const vx = pos.getX(i);
        const vy = pos.getY(i);
        const vz = pos.getZ(i);
        const radial = Math.hypot(vx, vz);
        if (radial > 0.1) {
          const n =
            Math.sin(vx * 0.36 + seed) * Math.cos(vy * 0.16 + seed * 1.7) * 0.30 +
            Math.sin(vz * 0.50 - seed * 0.9) * 0.18;
          const scale = 1 + n;
          pos.setX(i, vx * scale);
          pos.setZ(i, vz * scale);
        }
      }
      geo.computeVertexNormals();
      this.disposableGeometries.push(geo);
      return geo;
    };

    // Inner Caldera Basalt Crags (20 wide, staggered rock spires framing the canyon)
    for (let i = 0; i < 20; i++) {
      const angle = (i / 20) * Math.PI * 2 + (i % 2) * 0.08;
      const radius = 34 + (i % 3) * 4.5;
      const height = 28 + (i % 5) * 11;
      const cragGeo = createCliffGeometry(
        3.2 + (i % 2) * 1.6,
        9.2 + (i % 3) * 2.4,
        height,
        i * 3.17
      );
      const crag = new THREE.Mesh(cragGeo, cliffMat);
      crag.position.set(
        Math.cos(angle) * radius,
        height / 2 - 14,
        Math.sin(angle) * radius
      );
      crag.rotation.y = angle + i * 0.7;
      crag.rotation.z = ((i % 3) - 1) * 0.04;
      crag.castShadow = !this.isSoftwareGl;
      crag.receiveShadow = !this.isSoftwareGl;
      arenaGroup.add(crag);
    }

    // Outer Caldera Mountain Peaks (dramatic silhouettes framing the twilight sky)
    for (let j = 0; j < 18; j++) {
      const angle = (j / 18) * Math.PI * 2 + 0.16;
      const radius = 64 + (j % 3) * 9;
      const height = 82 + (j % 4) * 20;
      const peakGeo = createCliffGeometry(2.2, 17 + (j % 3) * 3.5, height, j * 5.4);
      const peak = new THREE.Mesh(peakGeo, farRidgeMat);
      peak.position.set(
        Math.cos(angle) * radius,
        height / 2 - 16,
        Math.sin(angle) * radius
      );
      peak.rotation.y = j * 1.1;
      arenaGroup.add(peak);
    }

    // Translucent volcanic ash & mist layers at high altitude
    const ashCanvas = document.createElement('canvas');
    ashCanvas.width = 256;
    ashCanvas.height = 256;
    const actx = ashCanvas.getContext('2d')!;
    const grad = actx.createRadialGradient(128, 128, 12, 128, 128, 128);
    grad.addColorStop(0, 'rgba(215, 195, 185, 0.24)');
    grad.addColorStop(0.55, 'rgba(130, 115, 120, 0.10)');
    grad.addColorStop(1, 'rgba(40, 35, 45, 0)');
    actx.fillStyle = grad;
    actx.fillRect(0, 0, 256, 256);

    const ashTex = new THREE.CanvasTexture(ashCanvas);
    ashTex.colorSpace = THREE.SRGBColorSpace;
    this.disposableTextures.push(ashTex);

    const mistGeo = new THREE.PlaneGeometry(34, 16);
    const mistMat = new THREE.MeshBasicMaterial({
      map: ashTex,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      opacity: 0.42
    });
    this.disposableGeometries.push(mistGeo);
    this.disposableMaterials.push(mistMat);

    for (let m = 0; m < 16; m++) {
      const a = (m / 16) * Math.PI * 2;
      const r = 42 + (m % 2) * 8;
      const mist = new THREE.Mesh(mistGeo, mistMat);
      mist.position.set(Math.cos(a) * r, 36 + (m % 4) * 14, Math.sin(a) * r);
      mist.lookAt(0, mist.position.y, 0);
      arenaGroup.add(mist);
    }

    this.scene.add(arenaGroup);
  }

  /**
   * 100m Summit Steel Beacon Ring suspended at world Y = 90 (50 tiers = 100m).
   */
  private buildSummitBeacon() {
    const summitGroup = new THREE.Group();
    summitGroup.position.set(0, 90.2, 0);

    const ringGeo = new THREE.TorusGeometry(3.4, 0.14, 10, 32);
    ringGeo.rotateX(Math.PI / 2);
    const spireGeo = new THREE.ConeGeometry(0.22, 1.4, 8);
    this.disposableGeometries.push(ringGeo, spireGeo);

    const ring = new THREE.Mesh(ringGeo, this.milestoneBrassMat);
    summitGroup.add(ring);

    for (let i = 0; i < 4; i++) {
      const angle = (i / 4) * Math.PI * 2 + Math.PI / 4;
      const post = new THREE.Mesh(spireGeo, this.milestoneBeaconMat);
      post.position.set(Math.cos(angle) * 3.4, 0.75, Math.sin(angle) * 3.4);
      summitGroup.add(post);
    }

    this.scene.add(summitGroup);
  }

  private createEmberParticles(): THREE.InstancedMesh {
    const geo = new THREE.OctahedronGeometry(0.14, 0);
    const mat = new THREE.MeshBasicMaterial({ color: 0xff9f2e });
    this.disposableGeometries.push(geo);
    this.disposableMaterials.push(mat);

    const mesh = new THREE.InstancedMesh(geo, mat, this.emberCount);
    mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);

    for (let i = 0; i < this.emberCount; i++) {
      const x = (Math.random() - 0.5) * 38;
      const y = Math.random() * 42;
      const z = (Math.random() - 0.5) * 38;
      this.emberDummy.position.set(x, y, z);
      this.emberDummy.scale.setScalar(0.5 + Math.random() * 0.85);
      this.emberDummy.updateMatrix();
      mesh.setMatrixAt(i, this.emberDummy.matrix);

      this.emberData.push({
        pos: new THREE.Vector3(x, y, z),
        speed: 1.6 + Math.random() * 2.6,
        rotSpeed: 1.2 + Math.random() * 3.2,
        swayPhase: Math.random() * Math.PI * 2
      });
    }
    mesh.instanceMatrix.needsUpdate = true;
    return mesh;
  }

  /**
   * Builds a high-detail architectural Stone & Steel Expedition Tower Tier.
   */
  private createArchitecturalBlockGroup(heightIndex: number, isPlayer: boolean): THREE.Group {
    const tier = new THREE.Group();
    const yPos = heightIndex * 1.8;
    tier.position.set(0, yPos, 0);

    const bodyMat = isPlayer
      ? this.playerBlockMats[heightIndex % this.playerBlockMats.length]
      : this.botBlockMat;

    const body = new THREE.Mesh(this.blockBodyGeo, bodyMat);
    body.position.y = 0.76;
    body.castShadow = !this.isSoftwareGl;
    body.receiveShadow = !this.isSoftwareGl;
    tier.add(body);

    const isMilestone = heightIndex > 0 && heightIndex % 5 === 0;

    // Cantilevered upper stone/steel deck slab
    const deck = new THREE.Mesh(
      this.blockDeckGeo,
      isMilestone ? this.milestoneBrassMat : this.deckSlabMat
    );
    deck.position.y = 1.66;
    deck.castShadow = !this.isSoftwareGl;
    deck.receiveShadow = !this.isSoftwareGl;
    tier.add(deck);

    // Metallic bevel trim lip around the deck
    const edgeTrim = new THREE.Mesh(
      this.blockEdgeTrimGeo,
      isMilestone ? this.milestoneBeaconMat : this.structuralSteelMat
    );
    edgeTrim.position.y = 1.74;
    tier.add(edgeTrim);

    // Structural steel corner girders & bolted corner brackets on player tiers
    if (isPlayer) {
      const girderMat = isMilestone ? this.milestoneBrassMat : this.structuralSteelMat;
      const offsets = [
        [-2.02, -2.02],
        [2.02, -2.02],
        [-2.02, 2.02],
        [2.02, 2.02]
      ];
      offsets.forEach(([cx, cz]) => {
        const girder = new THREE.Mesh(this.cornerGirderGeo, girderMat);
        girder.position.set(cx, 0.76, cz);
        tier.add(girder);

        const bracket = new THREE.Mesh(
          this.bracketGeo,
          isMilestone ? this.milestoneBeaconMat : this.structuralSteelMat
        );
        bracket.position.set(cx, 1.46, cz);
        tier.add(bracket);
      });
    }

    return tier;
  }

  /**
   * Spawns competitor AI expedition climber bots
   */
  public initCompetitors(bots: CompetitorBot[]) {
    this.competitorAvatars.forEach((avatar) => {
      this.scene.remove(avatar.group);
      avatar.dispose();
    });
    this.competitorAvatars.clear();

    this.competitorTowers.forEach((tower) => {
      this.scene.remove(tower);
    });
    this.competitorTowers.clear();
    this.competitorBlockCounts.clear();

    const positions = [
      { x: -6.8, z: 2 },
      { x: 6.8, z: 2 },
      { x: -13.2, z: 4 },
      { x: 13.2, z: 4 }
    ];

    bots.forEach((bot, idx) => {
      const pos = positions[idx % positions.length];
      const towerGroup = new THREE.Group();
      towerGroup.position.set(pos.x, 0, pos.z);
      this.scene.add(towerGroup);
      this.competitorTowers.set(bot.id, towerGroup);
      this.competitorBlockCounts.set(bot.id, 0);

      const botAvatar = new CartoonAvatar({
        skinColor: bot.avatarColor,
        shirtColor: bot.shirtColor,
        hatType: bot.hatType
      });
      botAvatar.setPosition(pos.x, 1.8, pos.z);
      this.scene.add(botAvatar.group);
      this.competitorAvatars.set(bot.id, botAvatar);

      this.addBotBlock(bot.id, 0);
    });
  }

  /**
   * Stacks blocks cleanly up to targetHeightMeters without gaps.
   */
  public syncPlayerHeight(targetHeightMeters: number) {
    const neededBlocks = Math.max(1, Math.floor(targetHeightMeters / 2));
    while (this.playerBlocks.length < neededBlocks) {
      this.addPlayerBlock(this.playerBlocks.length);
    }
    this.playerHeightMeters = targetHeightMeters;
  }

  public addPlayerBlock(heightIndex: number) {
    const blockGroup = this.createArchitecturalBlockGroup(heightIndex, true);
    this.playerTowerGroup.add(blockGroup);
    this.playerBlocks.push(blockGroup);
    this.playerHeightMeters = (heightIndex + 1) * 2;

    if (this.playerAvatar) {
      this.playerAvatar.setPosition(0, (heightIndex + 1) * 1.8, 0);
      if (heightIndex > 0) {
        this.playerAvatar.triggerJump();
      }
    }

    this.trauma = Math.min(this.trauma + 0.28, 1.0);
  }

  public syncBotHeight(botId: string, targetHeightMeters: number) {
    const current = this.competitorBlockCounts.get(botId) || 0;
    const needed = Math.max(1, Math.floor(targetHeightMeters / 2));
    for (let idx = current; idx < needed; idx++) {
      this.addBotBlock(botId, idx);
    }
  }

  public addBotBlock(botId: string, heightIndex: number) {
    const tower = this.competitorTowers.get(botId);
    if (!tower) return;

    const blockGroup = this.createArchitecturalBlockGroup(heightIndex, false);
    tower.add(blockGroup);
    this.competitorBlockCounts.set(botId, heightIndex + 1);

    const avatar = this.competitorAvatars.get(botId);
    if (avatar) {
      avatar.setPosition(tower.position.x, (heightIndex + 1) * 1.8, tower.position.z);
      if (heightIndex > 0) {
        avatar.triggerJump();
      }
    }
  }

  public setLavaHeight(height: number) {
    this.lavaHeight = height;
    this.lavaPlane.position.y = this.lavaHeight;
    this.lavaGlowLight.position.y = this.lavaHeight + 2.4;

    const distanceToFeet = this.playerHeightMeters - this.lavaHeight;
    const proximity = Math.max(0, Math.min(1 - distanceToFeet / 12, 1));
    if (this.onLavaProximityChange) {
      this.onLavaProximityChange(proximity);
    }
  }

  public resetScene() {
    while (this.playerBlocks.length > 1) {
      const b = this.playerBlocks.pop()!;
      this.playerTowerGroup.remove(b);
    }
    this.playerHeightMeters = 2;
    this.lavaHeight = -4;
    this.lavaPlane.position.y = -4;
    this.lavaGlowLight.position.y = -1.6;
    this.playerAvatar.isFalling = false;
    this.playerAvatar.isCheering = false;
    this.playerAvatar.group.rotation.set(0, 0, 0);
    this.playerAvatar.setPosition(0, 1.8, 0);
    this.cameraTarget.set(0, 4, 0);

    // Clear competitor towers when returning to title
    this.competitorAvatars.forEach((avatar) => {
      this.scene.remove(avatar.group);
      avatar.dispose();
    });
    this.competitorAvatars.clear();
    this.competitorTowers.forEach((tower) => {
      this.scene.remove(tower);
    });
    this.competitorTowers.clear();
    this.competitorBlockCounts.clear();
  }

  public updateAvatarCustomization(cust: AvatarCustomization) {
    const currentY = this.playerAvatar.group.position.y;
    this.scene.remove(this.playerAvatar.group);
    this.playerAvatar.dispose();
    this.playerAvatar = new CartoonAvatar(cust);
    this.playerAvatar.setPosition(0, currentY, 0);
    this.scene.add(this.playerAvatar.group);
  }

  private onWindowResize = () => {
    if (!this.container) return;
    const w = this.container.clientWidth;
    const h = this.container.clientHeight;
    if (w <= 0 || h <= 0) return;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
    this.renderer.render(this.scene, this.camera);
  };

  private tick = () => {
    const now = performance.now();
    const rawDt = (now - this.lastTime) / 1000;
    this.lastTime = now;
    const dt = Math.min(rawDt, 0.05);

    this.updateSimulation(dt);
    this.renderer.render(this.scene, this.camera);

    if (this.isSoftwareGl) {
      this.afterDraw(this.tick);
    } else {
      this.animFrameId = requestAnimationFrame(this.tick);
    }
  };

  private afterDraw(cb: () => void) {
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (state === gl.UNSIGNALED) {
        this.animFrameId = window.setTimeout(poll, 5);
      } else {
        if (sync) gl.deleteSync(sync);
        this.animFrameId = window.setTimeout(cb, 60);
      }
    };
    this.animFrameId = window.setTimeout(poll, 5);
  }

  private updateSimulation(dt: number) {
    this.elapsedTime += dt;
    this.playerAvatar.update(dt);
    this.competitorAvatars.forEach((avatar) => avatar.update(dt));

    // Slow magma flow & subtle flicker
    this.magmaColorMap.offset.x = (this.elapsedTime * 0.014) % 1;
    this.magmaColorMap.offset.y = (this.elapsedTime * 0.009) % 1;
    this.magmaEmissiveMap.offset.copy(this.magmaColorMap.offset);
    this.lavaGlowLight.intensity = 3.4 + Math.sin(this.elapsedTime * 4.5) * 0.35;

    if (!this.isSoftwareGl) {
      const posAttr = this.lavaPlane.geometry.attributes.position as THREE.BufferAttribute;
      const arr = posAttr.array as Float32Array;
      for (let i = 0; i < arr.length; i += 3) {
        const bx = this.lavaBasePositions[i];
        const bz = this.lavaBasePositions[i + 2];
        arr[i + 1] =
          this.lavaBasePositions[i + 1] +
          Math.sin(bx * 0.14 + this.elapsedTime * 1.4) * 0.24 +
          Math.cos(bz * 0.16 + this.elapsedTime * 1.1) * 0.20;
      }
      posAttr.needsUpdate = true;
    }

    // Rising ember sparks (zero GC via pre-allocated emberDummy)
    for (let i = 0; i < this.emberCount; i++) {
      const e = this.emberData[i];
      e.pos.y += e.speed * dt;
      e.pos.x += Math.sin(this.elapsedTime * 1.6 + e.swayPhase) * 0.4 * dt;
      if (e.pos.y > this.lavaHeight + 38) {
        e.pos.y = this.lavaHeight + 0.5;
        e.pos.x = (Math.random() - 0.5) * 38;
        e.pos.z = (Math.random() - 0.5) * 38;
      }
      this.emberDummy.position.copy(e.pos);
      this.emberDummy.rotation.x += e.rotSpeed * dt;
      this.emberDummy.rotation.y += e.rotSpeed * dt * 0.7;
      this.emberDummy.scale.setScalar(0.75);
      this.emberDummy.updateMatrix();
      this.emberParticles.setMatrixAt(i, this.emberDummy.matrix);
    }
    this.emberParticles.instanceMatrix.needsUpdate = true;

    if (this.isTitleScreen) {
      this.titleOrbitAngle += dt * 0.55;
      const sway = Math.sin(this.titleOrbitAngle) * 0.45;
      const isDesktop = (this.container?.clientWidth || window.innerWidth) >= 768;
      const radius = isDesktop ? 10.8 : 13.4;
      const targetX = isDesktop ? 2.3 : 0;
      const targetY = isDesktop ? 2.8 : 2.3;

      this.camera.position.x = targetX + Math.sin(sway) * radius;
      this.camera.position.z = Math.cos(sway) * radius;
      this.camera.position.y = 4.9 + Math.sin(this.titleOrbitAngle * 0.7) * 0.4;
      this.camera.lookAt(targetX, targetY, 0);
    } else {
      const targetY = this.playerAvatar.group.position.y + 2.5;
      this.cameraTarget.y = THREE.MathUtils.damp(this.cameraTarget.y, targetY, 4, dt);
      this.cameraTarget.x = THREE.MathUtils.damp(this.cameraTarget.x, 0, 4, dt);
      this.cameraTarget.z = THREE.MathUtils.damp(this.cameraTarget.z, 0, 4, dt);

      this.desiredCamPos.set(
        this.cameraTarget.x + this.cameraOffset.x,
        this.cameraTarget.y + this.cameraOffset.y,
        this.cameraTarget.z + this.cameraOffset.z
      );

      if (this.trauma > 0) {
        this.trauma = Math.max(0, this.trauma - dt * 1.5);
        const shake = this.trauma * this.trauma;
        this.desiredCamPos.x += (Math.random() - 0.5) * shake * 0.75;
        this.desiredCamPos.y += (Math.random() - 0.5) * shake * 0.75;
      }

      this.camera.position.x = THREE.MathUtils.damp(this.camera.position.x, this.desiredCamPos.x, 5, dt);
      this.camera.position.y = THREE.MathUtils.damp(this.camera.position.y, this.desiredCamPos.y, 5, dt);
      this.camera.position.z = THREE.MathUtils.damp(this.camera.position.z, this.desiredCamPos.z, 5, dt);

      this.camera.lookAt(this.cameraTarget.x, this.cameraTarget.y, this.cameraTarget.z);

      this.keyLight.position.y = this.playerAvatar.group.position.y + 25;
      this.keyLight.target.position.y = this.playerAvatar.group.position.y;
      this.keyLight.target.updateMatrixWorld();
    }
  }

  public dispose() {
    window.removeEventListener('resize', this.onWindowResize);
    if (this.animFrameId) {
      cancelAnimationFrame(this.animFrameId);
      clearTimeout(this.animFrameId);
    }

    this.playerAvatar.dispose();
    this.competitorAvatars.forEach((avatar) => avatar.dispose());
    this.competitorAvatars.clear();

    this.disposableTextures.forEach((t) => t.dispose());
    this.disposableTextures = [];

    this.disposableGeometries.forEach((g) => g.dispose());
    this.disposableGeometries = [];

    this.disposableMaterials.forEach((m) => m.dispose());
    this.disposableMaterials = [];

    this.pmrem.dispose();
    this.renderer.dispose();
    if (this.container && this.renderer.domElement.parentNode === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
  }
}
