import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { CartoonAvatar, AvatarCustomization } from './CartoonAvatar';
import { CompetitorBot } from '../types/game';

export interface TowerSceneConfig {
  container: HTMLDivElement;
  avatarCustomization: AvatarCustomization;
  onLavaProximityChange?: (proximity: number) => void;
}

const CARTOON_PALETTE = [
  0xff595e, // Coral Red
  0xff924c, // Sunny Orange
  0xffca3a, // Golden Yellow
  0x8ac926, // Fresh Lime
  0x1982c4, // Sky Blue
  0x6a4c93  // Grape Violet
];

export class TowerScene {
  private container: HTMLDivElement;
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private pmrem: THREE.PMREMGenerator;

  public isSoftwareGl: boolean = false;
  private animFrameId: number = 0;
  private lastTime: number = 0;

  // Main Entities
  public playerAvatar: CartoonAvatar;
  public competitorAvatars: Map<string, CartoonAvatar> = new Map();
  private competitorTowers: Map<string, THREE.Group> = new Map();
  private competitorBlockCounts: Map<string, number> = new Map();

  // Player Tower
  public playerTowerGroup: THREE.Group;
  private playerBlocks: THREE.Group[] = [];

  // Lava & Arena
  private lavaPlane: THREE.Mesh;
  private lavaGlowLight: THREE.PointLight;
  private keyLight: THREE.DirectionalLight;
  private emberParticles: THREE.InstancedMesh;
  private emberCount: number = 60;
  private emberData: { pos: THREE.Vector3; speed: number; rotSpeed: number }[] = [];

  // Lava physics
  public lavaHeight: number = -4;
  public playerHeightMeters: number = 2;

  // Camera tracking & shake
  private cameraTarget = new THREE.Vector3(0, 4, 0);
  private cameraOffset = new THREE.Vector3(0, 6, 14);
  private trauma: number = 0;
  public isTitleScreen: boolean = true;
  private titleOrbitAngle: number = 0;

  // Audio callback
  private onLavaProximityChange?: (proximity: number) => void;

  // Shared Geometries & Materials (reusable, zero GC)
  private blockBodyGeo: THREE.BoxGeometry;
  private blockRimGeo: THREE.BoxGeometry;
  private cornerPillarGeo: THREE.CylinderGeometry;
  private playerBlockMats: THREE.MeshStandardMaterial[];
  private rimMat: THREE.MeshStandardMaterial;
  private goldRimMat: THREE.MeshStandardMaterial;
  private botBlockMat: THREE.MeshStandardMaterial;

  constructor(config: TowerSceneConfig) {
    this.container = config.container;
    this.onLavaProximityChange = config.onLavaProximityChange;

    // 1. Detect software WebGL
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
    this.renderer.toneMappingExposure = 1.15;
    this.renderer.setPixelRatio(this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = !this.isSoftwareGl;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const width = this.container.clientWidth || window.innerWidth;
    const height = this.container.clientHeight || window.innerHeight;
    this.renderer.setSize(width, height);
    this.container.appendChild(this.renderer.domElement);

    // 3. Scene & Camera
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x1a1330); // Stylized twilight violet sky
    this.scene.fog = new THREE.FogExp2(0x1a1330, 0.011);

    this.camera = new THREE.PerspectiveCamera(58, width / height, 0.1, 400);
    this.camera.position.set(0, 10, 24);

    // 4. RoomEnvironment for Studio PBR Reflections
    this.pmrem = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = this.pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

    // 5. Lighting
    const hemiLight = new THREE.HemisphereLight(0x93c5fd, 0x451a03, 0.85);
    this.scene.add(hemiLight);

    this.keyLight = new THREE.DirectionalLight(0xfff1d6, 1.35);
    this.keyLight.position.set(15, 30, 20);
    this.keyLight.castShadow = !this.isSoftwareGl;
    this.keyLight.shadow.mapSize.width = 1024;
    this.keyLight.shadow.mapSize.height = 1024;
    this.keyLight.shadow.camera.near = 0.5;
    this.keyLight.shadow.camera.far = 120;
    const d = 25;
    this.keyLight.shadow.camera.left = -d;
    this.keyLight.shadow.camera.right = d;
    this.keyLight.shadow.camera.top = d;
    this.keyLight.shadow.camera.bottom = -d;
    this.keyLight.shadow.bias = -0.0005;
    this.scene.add(this.keyLight);

    // Molten lava upward glow light
    this.lavaGlowLight = new THREE.PointLight(0xff5511, 2.8, 45, 1.2);
    this.lavaGlowLight.position.set(0, 0, 0);
    this.scene.add(this.lavaGlowLight);

    // 6. Pre-allocate Shared Stylized Cartoon Tower Block Geometries & Materials
    this.blockBodyGeo = new THREE.BoxGeometry(4.1, 1.54, 4.1);
    this.blockRimGeo = new THREE.BoxGeometry(4.42, 0.28, 4.42);
    this.cornerPillarGeo = new THREE.CylinderGeometry(0.24, 0.24, 1.54, 10);

    this.playerBlockMats = CARTOON_PALETTE.map(
      (hex) =>
        new THREE.MeshStandardMaterial({
          color: hex,
          roughness: 0.45,
          metalness: 0.05
        })
    );

    this.rimMat = new THREE.MeshStandardMaterial({
      color: 0xfef3c7, // Warm cream cartoon stone lip
      roughness: 0.55,
      metalness: 0.04
    });

    this.goldRimMat = new THREE.MeshStandardMaterial({
      color: 0xfbbf24, // Milestone golden lip every 10m!
      roughness: 0.3,
      metalness: 0.45
    });

    this.botBlockMat = new THREE.MeshStandardMaterial({
      color: 0x3b82f6,
      roughness: 0.5,
      metalness: 0.05
    });

    // 7. Player Cartoon Avatar
    this.playerAvatar = new CartoonAvatar(config.avatarCustomization);
    this.playerAvatar.setPosition(0, 1.8, 0);
    this.scene.add(this.playerAvatar.group);

    // 8. Player Tower Group & Initial Base
    this.playerTowerGroup = new THREE.Group();
    this.playerTowerGroup.position.set(0, 0, 0);
    this.scene.add(this.playerTowerGroup);

    // Add base foundation tier
    this.addPlayerBlock(0);

    // 9. Molten Lava Lake
    this.lavaPlane = this.createLavaPlane();
    this.lavaPlane.position.y = this.lavaHeight;
    this.scene.add(this.lavaPlane);

    // 10. Stylized Volcanic Arena & Fluffy Sky Rings
    this.buildCartoonArena();

    // 11. Rising Fire & Ember Particles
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

  private createLavaPlane(): THREE.Mesh {
    const geo = new THREE.PlaneGeometry(160, 160, 28, 28);
    geo.rotateX(-Math.PI / 2);

    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d')!;

    const grad = ctx.createLinearGradient(0, 0, 512, 512);
    grad.addColorStop(0, '#ff4500');
    grad.addColorStop(0.35, '#ff8800');
    grad.addColorStop(0.7, '#d92600');
    grad.addColorStop(1, '#ffbb00');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 512);

    // Stylized bubble rings in magma
    for (let i = 0; i < 36; i++) {
      const x = Math.random() * 512;
      const y = Math.random() * 512;
      const r = 12 + Math.random() * 28;
      ctx.fillStyle = i % 2 === 0 ? 'rgba(255, 220, 80, 0.35)' : '#5c0e00';
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(6, 6);

    const mat = new THREE.MeshStandardMaterial({
      map: tex,
      emissive: new THREE.Color(0xff4400),
      emissiveIntensity: 0.85,
      roughness: 0.7,
      metalness: 0.15
    });

    const mesh = new THREE.Mesh(geo, mat);
    mesh.receiveShadow = true;
    return mesh;
  }

  private buildCartoonArena() {
    const arenaGroup = new THREE.Group();

    const pillarMat = new THREE.MeshStandardMaterial({
      color: 0x2c2246,
      roughness: 0.85,
      metalness: 0.05
    });

    for (let i = 0; i < 14; i++) {
      const angle = (i / 14) * Math.PI * 2;
      const radius = 28 + (i % 3) * 4;
      const height = 42 + (i % 4) * 9;
      const pillarGeo = new THREE.CylinderGeometry(2.4, 3.8, height, 8);
      const pillar = new THREE.Mesh(pillarGeo, pillarMat);
      pillar.position.set(
        Math.cos(angle) * radius,
        height / 2 - 12,
        Math.sin(angle) * radius
      );
      pillar.castShadow = !this.isSoftwareGl;
      pillar.receiveShadow = !this.isSoftwareGl;
      arenaGroup.add(pillar);
    }

    const cloudMat = new THREE.MeshStandardMaterial({
      color: 0xc4b5fd,
      transparent: true,
      opacity: 0.25,
      roughness: 0.9
    });
    for (let c = 0; c < 8; c++) {
      const ringGeo = new THREE.TorusGeometry(35 + c * 3, 2.8, 8, 24);
      ringGeo.rotateX(Math.PI / 2);
      const cloud = new THREE.Mesh(ringGeo, cloudMat);
      cloud.position.y = 40 + c * 15;
      arenaGroup.add(cloud);
    }

    this.scene.add(arenaGroup);
  }

  private createEmberParticles(): THREE.InstancedMesh {
    const geo = new THREE.DodecahedronGeometry(0.18);
    const mat = new THREE.MeshBasicMaterial({ color: 0xffb703 });

    const mesh = new THREE.InstancedMesh(geo, mat, this.emberCount);
    mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);

    const dummy = new THREE.Object3D();
    for (let i = 0; i < this.emberCount; i++) {
      const x = (Math.random() - 0.5) * 35;
      const y = Math.random() * 40;
      const z = (Math.random() - 0.5) * 35;
      dummy.position.set(x, y, z);
      dummy.scale.setScalar(0.6 + Math.random() * 0.8);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);

      this.emberData.push({
        pos: new THREE.Vector3(x, y, z),
        speed: 1.5 + Math.random() * 2.5,
        rotSpeed: 1 + Math.random() * 3
      });
    }
    mesh.instanceMatrix.needsUpdate = true;
    return mesh;
  }

  /**
   * Builds a stylized cartoon tower tier (colorful body + rounded corner columns + trim lip)
   */
  private createCartoonBlockGroup(heightIndex: number, isPlayer: boolean): THREE.Group {
    const tier = new THREE.Group();
    const yPos = heightIndex * 1.8;
    tier.position.set(0, yPos, 0);

    const bodyMat = isPlayer
      ? this.playerBlockMats[heightIndex % this.playerBlockMats.length]
      : this.botBlockMat;

    const body = new THREE.Mesh(this.blockBodyGeo, bodyMat);
    body.position.y = 0.77;
    body.castShadow = !this.isSoftwareGl;
    body.receiveShadow = !this.isSoftwareGl;
    tier.add(body);

    const isMilestone = heightIndex > 0 && heightIndex % 5 === 0;
    const rim = new THREE.Mesh(this.blockRimGeo, isMilestone ? this.goldRimMat : this.rimMat);
    rim.position.y = 1.66;
    rim.castShadow = !this.isSoftwareGl;
    rim.receiveShadow = !this.isSoftwareGl;
    tier.add(rim);

    // Stylized rounded corner posts on player blocks for cartoon silhouette
    if (isPlayer) {
      const cornerMat = isMilestone ? this.goldRimMat : this.rimMat;
      const offsets = [
        [-2.02, -2.02],
        [2.02, -2.02],
        [-2.02, 2.02],
        [2.02, 2.02]
      ];
      offsets.forEach(([cx, cz]) => {
        const post = new THREE.Mesh(this.cornerPillarGeo, cornerMat);
        post.position.set(cx, 0.77, cz);
        tier.add(post);
      });
    }

    return tier;
  }

  /**
   * Spawns competitor AI cartoon climber bots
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
    const blockGroup = this.createCartoonBlockGroup(heightIndex, true);
    this.playerTowerGroup.add(blockGroup);
    this.playerBlocks.push(blockGroup);
    this.playerHeightMeters = (heightIndex + 1) * 2;

    if (this.playerAvatar) {
      this.playerAvatar.setPosition(0, (heightIndex + 1) * 1.8, 0);
      if (heightIndex > 0) {
        this.playerAvatar.triggerJump();
      }
    }

    this.trauma = Math.min(this.trauma + 0.3, 1.0);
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

    const blockGroup = this.createCartoonBlockGroup(heightIndex, false);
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
    this.lavaGlowLight.position.y = this.lavaHeight + 2;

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
    this.playerAvatar.update(dt);
    this.competitorAvatars.forEach((avatar) => avatar.update(dt));

    const dummy = new THREE.Object3D();
    for (let i = 0; i < this.emberCount; i++) {
      const e = this.emberData[i];
      e.pos.y += e.speed * dt;
      if (e.pos.y > this.lavaHeight + 35) {
        e.pos.y = this.lavaHeight + 0.5;
        e.pos.x = (Math.random() - 0.5) * 35;
        e.pos.z = (Math.random() - 0.5) * 35;
      }
      dummy.position.copy(e.pos);
      dummy.rotation.x += e.rotSpeed * dt;
      dummy.rotation.y += e.rotSpeed * dt * 0.7;
      dummy.scale.setScalar(0.7);
      dummy.updateMatrix();
      this.emberParticles.setMatrixAt(i, dummy.matrix);
    }
    this.emberParticles.instanceMatrix.needsUpdate = true;

    if (this.isTitleScreen) {
      this.titleOrbitAngle += dt * 0.6;
      const sway = Math.sin(this.titleOrbitAngle) * 0.42;
      const isDesktop = (this.container?.clientWidth || window.innerWidth) >= 768;
      const radius = isDesktop ? 11.5 : 13.5;
      const targetX = isDesktop ? 2.5 : 0;
      const targetY = isDesktop ? 2.6 : 1.8;

      this.camera.position.x = targetX + Math.sin(sway) * radius;
      this.camera.position.z = Math.cos(sway) * radius;
      this.camera.position.y = 4.6 + Math.sin(this.titleOrbitAngle * 0.7) * 0.45;
      this.camera.lookAt(targetX, targetY, 0);
    } else {
      const targetY = this.playerAvatar.group.position.y + 2.5;
      this.cameraTarget.y = THREE.MathUtils.damp(this.cameraTarget.y, targetY, 4, dt);
      this.cameraTarget.x = THREE.MathUtils.damp(this.cameraTarget.x, 0, 4, dt);
      this.cameraTarget.z = THREE.MathUtils.damp(this.cameraTarget.z, 0, 4, dt);

      const desiredPos = new THREE.Vector3(
        this.cameraTarget.x + this.cameraOffset.x,
        this.cameraTarget.y + this.cameraOffset.y,
        this.cameraTarget.z + this.cameraOffset.z
      );

      if (this.trauma > 0) {
        this.trauma = Math.max(0, this.trauma - dt * 1.5);
        const shake = this.trauma * this.trauma;
        desiredPos.x += (Math.random() - 0.5) * shake * 0.8;
        desiredPos.y += (Math.random() - 0.5) * shake * 0.8;
      }

      this.camera.position.x = THREE.MathUtils.damp(this.camera.position.x, desiredPos.x, 5, dt);
      this.camera.position.y = THREE.MathUtils.damp(this.camera.position.y, desiredPos.y, 5, dt);
      this.camera.position.z = THREE.MathUtils.damp(this.camera.position.z, desiredPos.z, 5, dt);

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

    this.blockBodyGeo.dispose();
    this.blockRimGeo.dispose();
    this.cornerPillarGeo.dispose();
    this.playerBlockMats.forEach((m) => m.dispose());
    this.rimMat.dispose();
    this.goldRimMat.dispose();
    this.botBlockMat.dispose();

    this.pmrem.dispose();
    this.renderer.dispose();
    if (this.container && this.renderer.domElement.parentNode === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
  }
}
