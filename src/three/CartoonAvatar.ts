import * as THREE from 'three';
import { AvatarCustomization, CartoonHatType } from '../types/game';
import {
  createHairTexture,
  createRipstopFabricTexture,
  createSoftShadowTexture
} from './proceduralMaterials';

export type { AvatarCustomization, CartoonHatType };

/**
 * Stylized Expedition Climber Avatar
 * Clean, expressive stylized proportions with ripstop expedition jacket,
 * climbing harness & backpack, hair texture, animated blinking eyes,
 * jump/cheer/fall poses, and soft contact shadow.
 */
export class CartoonAvatar {
  public group: THREE.Group;
  public headGroup: THREE.Group;
  public bodyGroup: THREE.Group;
  public leftArm: THREE.Group;
  public rightArm: THREE.Group;
  public leftForearm: THREE.Group;
  public rightForearm: THREE.Group;
  public leftLeg: THREE.Group;
  public rightLeg: THREE.Group;
  public hatGroup: THREE.Group;
  public shadowDisc: THREE.Mesh;

  private textures: THREE.Texture[] = [];
  private upperEyelids: THREE.Mesh[] = [];
  private blinkTimer: number = 2.4;
  private blinkProgress: number = 0;

  private animTimer: number = 0;
  private jumpTimer: number = 0;
  public isFalling: boolean = false;
  public isCheering: boolean = false;

  constructor(customization: AvatarCustomization) {
    this.group = new THREE.Group();
    this.bodyGroup = new THREE.Group();
    this.group.add(this.bodyGroup);

    const jacketTex = createRipstopFabricTexture(customization.shirtColor);
    const pantsTex = createRipstopFabricTexture('#272e3a');
    const packTex = createRipstopFabricTexture('#37473b');
    const hairTex = createHairTexture('#261811');
    const faceTex = this.createStylizedFaceTexture(customization.skinColor);
    const shadowTex = createSoftShadowTexture();

    this.textures.push(jacketTex, pantsTex, packTex, hairTex, faceTex, shadowTex);

    const skinMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(customization.skinColor),
      roughness: 0.65,
      metalness: 0.02
    });

    const headMat = new THREE.MeshStandardMaterial({
      map: faceTex,
      roughness: 0.62,
      metalness: 0.02
    });

    const jacketMat = new THREE.MeshStandardMaterial({
      map: jacketTex,
      roughness: 0.72,
      metalness: 0.05
    });

    const jacketAccentMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(customization.shirtColor).multiplyScalar(0.62),
      roughness: 0.75,
      metalness: 0.06
    });

    const pantsMat = new THREE.MeshStandardMaterial({
      map: pantsTex,
      roughness: 0.85,
      metalness: 0.04
    });

    const harnessMat = new THREE.MeshStandardMaterial({
      color: 0x1b1e24,
      roughness: 0.7,
      metalness: 0.08
    });

    const bootMat = new THREE.MeshStandardMaterial({
      color: 0x4b2e1b,
      roughness: 0.72,
      metalness: 0.04
    });

    const soleMat = new THREE.MeshStandardMaterial({
      color: 0x141518,
      roughness: 0.92
    });

    const ropeMat = new THREE.MeshStandardMaterial({
      color: 0xd96b27,
      roughness: 0.82
    });

    const steelMat = new THREE.MeshStandardMaterial({
      color: 0xd0d5dd,
      roughness: 0.25,
      metalness: 0.88
    });

    const brassMat = new THREE.MeshStandardMaterial({
      color: 0xd99b26,
      roughness: 0.28,
      metalness: 0.82
    });

    const hairMat = new THREE.MeshStandardMaterial({
      map: hairTex,
      roughness: 0.78,
      metalness: 0.04
    });

    // ================= 1. TORSO, HARNESS & EXPEDITION PACK =================
    const pelvis = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.30, 0.24, 18), pantsMat);
    pelvis.position.y = 1.24;
    pelvis.scale.set(1.06, 1, 0.80);
    pelvis.castShadow = true;
    this.bodyGroup.add(pelvis);

    const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.33, 0.86, 20), jacketMat);
    torso.position.y = 1.72;
    torso.scale.set(1.06, 1, 0.76);
    torso.castShadow = true;
    torso.receiveShadow = true;
    this.bodyGroup.add(torso);

    // Rounded shoulders & storm collar
    const shoulderCap = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.38, 0.14, 18), jacketAccentMat);
    shoulderCap.position.y = 2.13;
    shoulderCap.scale.set(1.08, 1, 0.77);
    const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.24, 0.14, 18), jacketAccentMat);
    collar.position.set(0, 2.22, 0.01);
    this.bodyGroup.add(shoulderCap, collar);

    // Zipper & chest pocket details
    const zipper = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.78, 0.04), steelMat);
    zipper.position.set(0, 1.72, 0.28);
    const chestPocket = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.16, 0.04), jacketAccentMat);
    chestPocket.position.set(0.17, 1.84, 0.265);
    this.bodyGroup.add(zipper, chestPocket);

    // Harness waist belt & buckle
    const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.345, 0.345, 0.10, 20), harnessMat);
    belt.position.y = 1.31;
    belt.scale.set(1.07, 1, 0.81);
    const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.09, 0.05), brassMat);
    buckle.position.set(0, 1.31, 0.28);
    const belayLoop = new THREE.Mesh(new THREE.TorusGeometry(0.052, 0.015, 8, 16), ropeMat);
    belayLoop.position.set(0, 1.28, 0.30);
    this.bodyGroup.add(belt, buckle, belayLoop);

    // Shoulder harness straps
    [-0.19, 0.19].forEach((sx) => {
      const strap = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.74, 0.04), harnessMat);
      strap.position.set(sx, 1.76, 0.27);
      this.bodyGroup.add(strap);
    });

    // Stylized Expedition Backpack & Rolled Rope
    const packMat = new THREE.MeshStandardMaterial({
      map: packTex,
      roughness: 0.82,
      metalness: 0.05
    });
    const backpack = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.66, 0.28), packMat);
    backpack.position.set(0, 1.74, -0.34);
    backpack.castShadow = true;

    const packFlap = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.18, 0.30), harnessMat);
    packFlap.position.set(0, 2.02, -0.34);

    const sleepingRoll = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.56, 14), ropeMat);
    sleepingRoll.rotation.z = Math.PI / 2;
    sleepingRoll.position.set(0, 2.15, -0.34);
    this.bodyGroup.add(backpack, packFlap, sleepingRoll);

    // ================= 2. STYLIZED HEAD & EXPRESSIVE FACE =================
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 0.18, 14), skinMat);
    neck.position.set(0, 2.30, 0.01);
    this.bodyGroup.add(neck);

    this.headGroup = new THREE.Group();
    this.headGroup.position.set(0, 2.66, 0.02);
    this.bodyGroup.add(this.headGroup);

    const headGeo = new THREE.SphereGeometry(0.42, 26, 22);
    headGeo.rotateY(-Math.PI / 2);
    const cranium = new THREE.Mesh(headGeo, headMat);
    cranium.scale.set(1.02, 0.98, 0.96);
    cranium.castShadow = true;
    this.headGroup.add(cranium);

    // Rounded ears
    [-1, 1].forEach((dir) => {
      const ear = new THREE.Mesh(new THREE.SphereGeometry(0.085, 12, 10), skinMat);
      ear.position.set(dir * 0.41, -0.02, -0.02);
      ear.scale.set(0.45, 0.95, 0.72);
      this.headGroup.add(ear);
    });

    // Subtle rounded nose
    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.056, 12, 10), skinMat);
    nose.position.set(0, -0.03, 0.405);
    nose.scale.set(1.05, 0.9, 0.85);
    this.headGroup.add(nose);

    // Expressive stylized eyes with glossy catchlight & blinking lids
    const scleraMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.2 });
    const pupilMat = new THREE.MeshStandardMaterial({ color: 0x161b26, roughness: 0.15 });
    const catchlightMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const eyelidMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(customization.skinColor).multiplyScalar(0.92),
      roughness: 0.65
    });

    [-1, 1].forEach((dir) => {
      const eyeGroup = new THREE.Group();
      eyeGroup.position.set(dir * 0.145, 0.045, 0.355);

      const sclera = new THREE.Mesh(new THREE.SphereGeometry(0.068, 14, 12), scleraMat);
      sclera.scale.set(1.0, 1.15, 0.55);

      const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.044, 12, 10), pupilMat);
      pupil.position.set(0, 0, 0.024);
      pupil.scale.set(1, 1.1, 0.55);

      const glint = new THREE.Mesh(new THREE.SphereGeometry(0.015, 8, 8), catchlightMat);
      glint.position.set(0.016, 0.020, 0.042);

      const upperLid = new THREE.Mesh(
        new THREE.SphereGeometry(0.072, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.48),
        eyelidMat
      );
      upperLid.scale.set(1.04, 1.18, 0.62);
      upperLid.rotation.x = -0.35;
      this.upperEyelids.push(upperLid);

      const brow = new THREE.Mesh(new THREE.BoxGeometry(0.115, 0.024, 0.03), hairMat);
      brow.position.set(0, 0.105, 0.02);
      brow.rotation.z = dir * -0.08;

      eyeGroup.add(sclera, pupil, glint, upperLid, brow);
      this.headGroup.add(eyeGroup);
    });

    // Stylized Hair Cap & Front Tuft
    const hairCrown = new THREE.Mesh(
      new THREE.SphereGeometry(0.435, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.52),
      hairMat
    );
    hairCrown.position.set(0, 0.04, -0.04);
    hairCrown.scale.set(1.02, 1.0, 0.98);
    hairCrown.rotation.x = -0.25;
    this.headGroup.add(hairCrown);

    const frontHair = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.12, 0.16), hairMat);
    frontHair.position.set(0, 0.24, 0.28);
    frontHair.rotation.x = 0.28;
    this.headGroup.add(frontHair);

    // ================= 3. STYLIZED ARMS & LEGS =================
    const buildArm = (side: -1 | 1): { arm: THREE.Group; forearm: THREE.Group } => {
      const arm = new THREE.Group();
      arm.position.set(side * 0.45, 2.02, 0);

      const shoulder = new THREE.Mesh(new THREE.SphereGeometry(0.135, 14, 12), jacketAccentMat);
      const upper = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.105, 0.42, 14), jacketMat);
      upper.position.y = -0.22;
      upper.castShadow = true;

      const forearm = new THREE.Group();
      forearm.position.set(0, -0.44, 0);

      const elbow = new THREE.Mesh(new THREE.SphereGeometry(0.10, 12, 10), jacketAccentMat);
      const lower = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.082, 0.36, 14), jacketMat);
      lower.position.y = -0.18;
      lower.castShadow = true;

      const glove = new THREE.Mesh(new THREE.SphereGeometry(0.108, 12, 10), harnessMat);
      glove.position.y = -0.40;
      const thumb = new THREE.Mesh(new THREE.SphereGeometry(0.042, 8, 8), skinMat);
      thumb.position.set(-side * 0.08, -0.38, 0.05);

      forearm.add(elbow, lower, glove, thumb);
      arm.add(shoulder, upper, forearm);
      this.bodyGroup.add(arm);
      return { arm, forearm };
    };

    const left = buildArm(-1);
    const right = buildArm(1);
    this.leftArm = left.arm;
    this.leftForearm = left.forearm;
    this.rightArm = right.arm;
    this.rightForearm = right.forearm;

    const buildLeg = (xOffset: number): THREE.Group => {
      const leg = new THREE.Group();
      leg.position.set(xOffset, 1.18, 0);

      const thigh = new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.125, 0.48, 14), pantsMat);
      thigh.position.y = -0.24;
      thigh.castShadow = true;

      const kneePad = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.13, 0.18), soleMat);
      kneePad.position.set(0, -0.49, 0.03);

      const shin = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.105, 0.48, 14), pantsMat);
      shin.position.y = -0.74;
      shin.castShadow = true;

      // Sturdy Stylized Hiking Boot
      const bootUpper = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.12, 0.18, 14), bootMat);
      bootUpper.position.set(0, -1.03, 0);
      const bootToe = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.12, 0.34), bootMat);
      bootToe.position.set(0, -1.09, 0.07);
      const bootSole = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.07, 0.38), soleMat);
      bootSole.position.set(0, -1.145, 0.07);

      leg.add(thigh, kneePad, shin, bootUpper, bootToe, bootSole);
      return leg;
    };

    this.leftLeg = buildLeg(-0.20);
    this.rightLeg = buildLeg(0.20);
    this.bodyGroup.add(this.leftLeg, this.rightLeg);

    // ================= 4. HEADGEAR =================
    this.hatGroup = new THREE.Group();
    this.createHat(customization.hatType);
    this.headGroup.add(this.hatGroup);

    // ================= 5. CONTACT SHADOW =================
    const shadowGeo = new THREE.PlaneGeometry(1.65, 1.65);
    const shadowMat = new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false
    });
    this.shadowDisc = new THREE.Mesh(shadowGeo, shadowMat);
    this.shadowDisc.rotation.x = -Math.PI / 2;
    this.shadowDisc.position.y = 0.02;
    this.group.add(this.shadowDisc);
  }

  private createStylizedFaceTexture(skinColor: string): THREE.CanvasTexture {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 256;
    const ctx = canvas.getContext('2d')!;

    ctx.fillStyle = skinColor;
    ctx.fillRect(0, 0, 512, 256);

    const cx = 256;

    // Warm stylized cheek blush
    [cx - 48, cx + 48].forEach((chkX) => {
      const blush = ctx.createRadialGradient(chkX, 146, 2, chkX, 146, 24);
      blush.addColorStop(0, 'rgba(225, 95, 85, 0.34)');
      blush.addColorStop(1, 'rgba(225, 95, 85, 0)');
      ctx.fillStyle = blush;
      ctx.fillRect(chkX - 24, 122, 48, 48);
    });

    // Cheerful confident smile
    ctx.strokeStyle = 'rgba(72, 28, 22, 0.9)';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(cx, 152, 20, 0.22 * Math.PI, 0.78 * Math.PI, false);
    ctx.stroke();

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  private createHat(type: CartoonHatType) {
    while (this.hatGroup.children.length > 0) {
      this.hatGroup.remove(this.hatGroup.children[0]);
    }

    if (type === 'explorer') {
      const hatMat = new THREE.MeshStandardMaterial({ color: 0x7c502b, roughness: 0.8 });
      const bandMat = new THREE.MeshStandardMaterial({ color: 0x3b1f0e, roughness: 0.5 });

      const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.75, 0.04, 24), hatMat);
      brim.position.y = 0.26;
      brim.rotation.x = -0.06;

      const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.42, 0.28, 22), hatMat);
      crown.position.set(0, 0.40, -0.02);
      crown.rotation.x = -0.06;

      const band = new THREE.Mesh(new THREE.CylinderGeometry(0.415, 0.425, 0.065, 22), bandMat);
      band.position.set(0, 0.30, -0.01);
      band.rotation.x = -0.06;

      this.hatGroup.add(brim, crown, band);
    } else if (type === 'wizard') {
      const woolMat = new THREE.MeshStandardMaterial({ color: 0x312e81, roughness: 0.78 });
      const bandMat = new THREE.MeshStandardMaterial({ color: 0xd99b26, roughness: 0.3, metalness: 0.8 });

      const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.75, 0.04, 24), woolMat);
      brim.position.y = 0.26;

      const cone = new THREE.Mesh(new THREE.ConeGeometry(0.42, 0.88, 22), woolMat);
      cone.position.set(0, 0.68, -0.05);
      cone.rotation.x = -0.14;

      const band = new THREE.Mesh(new THREE.CylinderGeometry(0.41, 0.42, 0.075, 22), bandMat);
      band.position.set(0, 0.31, -0.01);

      this.hatGroup.add(brim, cone, band);
    } else if (type === 'crown') {
      const goldMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.85, roughness: 0.22 });
      const gemMat = new THREE.MeshStandardMaterial({ color: 0xe11d48, roughness: 0.15 });

      const ring = new THREE.Mesh(new THREE.CylinderGeometry(0.40, 0.38, 0.15, 24), goldMat);
      ring.position.y = 0.38;

      for (let i = 0; i < 6; i++) {
        const angle = (i / 6) * Math.PI * 2;
        const point = new THREE.Mesh(new THREE.ConeGeometry(0.065, 0.16, 8), goldMat);
        point.position.set(Math.cos(angle) * 0.35, 0.13, Math.sin(angle) * 0.35);
        ring.add(point);
      }

      const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.055, 0), gemMat);
      gem.position.set(0, 0.02, 0.39);
      ring.add(gem);

      this.hatGroup.add(ring);
    } else if (type === 'beanie') {
      const knitMat = new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.88 });
      const pomMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.9 });

      const dome = new THREE.Mesh(
        new THREE.SphereGeometry(0.44, 22, 16, 0, Math.PI * 2, 0, Math.PI * 0.54),
        knitMat
      );
      dome.position.set(0, 0.18, -0.02);

      const cuff = new THREE.Mesh(new THREE.TorusGeometry(0.41, 0.065, 10, 24), knitMat);
      cuff.rotation.x = Math.PI / 2;
      cuff.position.set(0, 0.22, -0.01);

      const pom = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 10), pomMat);
      pom.position.set(0, 0.65, -0.03);

      this.hatGroup.add(dome, cuff, pom);
    } else if (type === 'headband') {
      const bandMat = new THREE.MeshStandardMaterial({ color: 0x0f766e, roughness: 0.8 });
      const band = new THREE.Mesh(new THREE.TorusGeometry(0.415, 0.045, 10, 24), bandMat);
      band.rotation.x = Math.PI / 2;
      band.position.set(0, 0.20, 0);

      const tailGeo = new THREE.BoxGeometry(0.07, 0.28, 0.02);
      const tail1 = new THREE.Mesh(tailGeo, bandMat);
      tail1.position.set(-0.07, 0.10, -0.46);
      tail1.rotation.set(0.45, 0, -0.25);

      const tail2 = new THREE.Mesh(tailGeo, bandMat);
      tail2.position.set(0.07, 0.06, -0.46);
      tail2.rotation.set(0.55, 0, 0.22);

      this.hatGroup.add(band, tail1, tail2);
    }
  }

  public triggerJump() {
    this.jumpTimer = 0.45;
  }

  public triggerCheer() {
    this.isCheering = true;
  }

  public triggerFall() {
    this.isFalling = true;
  }

  public update(dt: number) {
    this.animTimer += dt;

    // Involuntary blink
    this.blinkTimer -= dt;
    if (this.blinkTimer <= 0) {
      this.blinkProgress += dt * 7.5;
      const lidClose = this.blinkProgress <= Math.PI ? Math.sin(this.blinkProgress) : 0;
      const rotX = -0.35 + lidClose * 0.85;
      this.upperEyelids.forEach((lid) => {
        lid.rotation.x = rotX;
      });
      if (this.blinkProgress >= Math.PI) {
        this.blinkProgress = 0;
        this.blinkTimer = 2.6 + Math.random() * 2.8;
      }
    }

    if (this.isFalling) {
      this.group.rotation.x = THREE.MathUtils.damp(this.group.rotation.x, Math.PI / 2, 8, dt);
      this.leftArm.rotation.x = Math.sin(this.animTimer * 18) * 0.9;
      this.rightArm.rotation.x = -Math.sin(this.animTimer * 18) * 0.9;
      this.leftLeg.rotation.x = Math.sin(this.animTimer * 15) * 0.6;
      this.rightLeg.rotation.x = -Math.sin(this.animTimer * 15) * 0.6;
      return;
    }

    if (this.isCheering) {
      this.leftArm.rotation.z = Math.PI - 0.35 + Math.sin(this.animTimer * 8) * 0.3;
      this.rightArm.rotation.z = -Math.PI + 0.35 - Math.sin(this.animTimer * 8) * 0.3;
      this.leftArm.rotation.x = 0;
      this.rightArm.rotation.x = 0;
      this.leftForearm.rotation.x = -0.2;
      this.rightForearm.rotation.x = -0.2;
      this.bodyGroup.position.y = Math.abs(Math.sin(this.animTimer * 6)) * 0.28;
      return;
    }

    if (this.jumpTimer > 0) {
      this.jumpTimer = Math.max(0, this.jumpTimer - dt);
      const progress = 1 - this.jumpTimer / 0.45;
      const arc = Math.sin(progress * Math.PI) * 0.78;
      this.bodyGroup.position.y = arc;

      this.leftArm.rotation.x = -0.78;
      this.rightArm.rotation.x = -0.78;
      this.leftForearm.rotation.x = -0.58;
      this.rightForearm.rotation.x = -0.58;
      this.leftLeg.rotation.x = 0.36;
      this.rightLeg.rotation.x = -0.26;
      this.shadowDisc.scale.setScalar(Math.max(0.6, 1 - arc * 0.35));
    } else {
      this.bodyGroup.position.y = THREE.MathUtils.damp(this.bodyGroup.position.y, 0, 12, dt);
      this.shadowDisc.scale.setScalar(1);

      const breathe = Math.sin(this.animTimer * 2.2) * 0.018;
      this.headGroup.position.y = 2.66 + breathe;
      this.headGroup.rotation.y = Math.sin(this.animTimer * 0.85) * 0.075;
      this.headGroup.rotation.z = Math.sin(this.animTimer * 0.5) * 0.025;

      this.leftArm.rotation.x = Math.sin(this.animTimer * 1.6) * 0.055;
      this.rightArm.rotation.x = -Math.sin(this.animTimer * 1.6) * 0.055;
      this.leftArm.rotation.z = THREE.MathUtils.damp(this.leftArm.rotation.z, 0.09, 10, dt);
      this.rightArm.rotation.z = THREE.MathUtils.damp(this.rightArm.rotation.z, -0.09, 10, dt);
      this.leftForearm.rotation.x = -0.22;
      this.rightForearm.rotation.x = -0.22;
      this.leftLeg.rotation.x = 0;
      this.rightLeg.rotation.x = 0;
    }
  }

  public setPosition(x: number, y: number, z: number) {
    this.group.position.set(x, y, z);
  }

  public dispose() {
    this.textures.forEach((t) => t.dispose());
    this.textures = [];
    this.group.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const mesh = obj as THREE.Mesh;
        if (mesh.geometry) mesh.geometry.dispose();
        if (Array.isArray(mesh.material)) {
          mesh.material.forEach((m) => m.dispose());
        } else if (mesh.material) {
          mesh.material.dispose();
        }
      }
    });
  }
}
