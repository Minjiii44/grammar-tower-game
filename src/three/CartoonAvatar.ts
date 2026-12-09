import * as THREE from 'three';
import { AvatarCustomization, CartoonHatType } from '../types/game';

export type { AvatarCustomization, CartoonHatType };

/**
 * Anatomically Proportioned 3D Climber Character
 * Realistic human proportions (~1:2.6 head-to-shoulder ratio), sculpted jaw & nose,
 * 3D eyes with irises, climbing jacket with straps & backpack, jointed limbs, and hiking boots.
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

  private faceTex: THREE.CanvasTexture;
  private animTimer: number = 0;
  private jumpTimer: number = 0;
  public isFalling: boolean = false;
  public isCheering: boolean = false;

  constructor(customization: AvatarCustomization) {
    this.group = new THREE.Group();
    this.bodyGroup = new THREE.Group();
    this.group.add(this.bodyGroup);

    const skinMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(customization.skinColor),
      roughness: 0.58,
      metalness: 0.02
    });

    const jacketMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(customization.shirtColor),
      roughness: 0.78,
      metalness: 0.04
    });

    const jacketTrimMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(customization.shirtColor).multiplyScalar(0.65),
      roughness: 0.82,
      metalness: 0.04
    });

    const pantsMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#27303f'),
      roughness: 0.84,
      metalness: 0.03
    });

    const leatherMat = new THREE.MeshStandardMaterial({
      color: 0x452a18,
      roughness: 0.52,
      metalness: 0.08
    });

    const rubberMat = new THREE.MeshStandardMaterial({
      color: 0x18181b,
      roughness: 0.9,
      metalness: 0.02
    });

    const metalMat = new THREE.MeshStandardMaterial({
      color: 0xd1d5db,
      roughness: 0.28,
      metalness: 0.78
    });

    const hairMat = new THREE.MeshStandardMaterial({
      color: 0x2b1b12,
      roughness: 0.82,
      metalness: 0.03
    });

    // ================= 1. TORSO, JACKET & GEAR =================
    // Pelvis / Waist
    const pelvis = new THREE.Mesh(new THREE.CylinderGeometry(0.30, 0.28, 0.24, 16), pantsMat);
    pelvis.position.y = 1.56;
    pelvis.scale.set(1.05, 1, 0.78);
    pelvis.castShadow = true;
    this.bodyGroup.add(pelvis);

    // Tapered athletic torso / climbing jacket
    const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.30, 0.84, 18), jacketMat);
    torso.position.y = 2.08;
    torso.scale.set(1.06, 1, 0.72);
    torso.castShadow = true;
    torso.receiveShadow = true;
    this.bodyGroup.add(torso);

    // Upper chest / shoulder yoke blend
    const chestCap = new THREE.Mesh(new THREE.SphereGeometry(0.41, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.5), jacketMat);
    chestCap.position.y = 2.40;
    chestCap.scale.set(1.08, 0.42, 0.72);
    this.bodyGroup.add(chestCap);

    // Jacket stand-up collar
    const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.21, 0.14, 16, 1, true), jacketTrimMat);
    collar.position.set(0, 2.54, 0.01);
    this.bodyGroup.add(collar);

    // Front zipper line + chest pocket
    const zipper = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.82, 0.04), metalMat);
    zipper.position.set(0, 2.08, 0.28);
    this.bodyGroup.add(zipper);

    const pocket = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.14, 0.04), jacketTrimMat);
    pocket.position.set(0.17, 2.18, 0.27);
    this.bodyGroup.add(pocket);

    // Utility Belt & Metal Clasp
    const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.315, 0.315, 0.10, 18), leatherMat);
    belt.position.y = 1.66;
    belt.scale.set(1.06, 1, 0.78);
    this.bodyGroup.add(belt);

    const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.11, 0.05), metalMat);
    buckle.position.set(0, 1.66, 0.26);
    this.bodyGroup.add(buckle);

    // Tactical Hiking Backpack & Shoulder Straps
    const packMat = new THREE.MeshStandardMaterial({ color: 0x3f4f3c, roughness: 0.8 });
    const pack = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.72, 0.28), packMat);
    pack.position.set(0, 2.08, -0.36);
    pack.castShadow = true;
    this.bodyGroup.add(pack);

    const packTop = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.54, 12), packMat);
    packTop.rotation.z = Math.PI / 2;
    packTop.position.set(0, 2.44, -0.36);
    this.bodyGroup.add(packTop);

    const strapGeo = new THREE.BoxGeometry(0.08, 0.74, 0.05);
    [-0.22, 0.22].forEach((sx) => {
      const frontStrap = new THREE.Mesh(strapGeo, rubberMat);
      frontStrap.position.set(sx, 2.12, 0.27);
      frontStrap.rotation.x = -0.06;
      this.bodyGroup.add(frontStrap);
    });

    // ================= 2. NECK & REALISTIC HEAD =================
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.14, 0.22, 14), skinMat);
    neck.position.set(0, 2.60, 0.01);
    this.bodyGroup.add(neck);

    this.headGroup = new THREE.Group();
    this.headGroup.position.set(0, 2.94, 0.02);
    this.bodyGroup.add(this.headGroup);

    // Subtle facial shading texture (cheek contour, brow shadow, natural lips)
    this.faceTex = this.createRealisticFaceTexture(customization.skinColor);
    const headMat = new THREE.MeshStandardMaterial({
      map: this.faceTex,
      roughness: 0.56,
      metalness: 0.02
    });

    // Cranium
    const cranium = new THREE.Mesh(new THREE.SphereGeometry(0.32, 24, 20), headMat);
    cranium.rotation.y = -Math.PI / 2;
    cranium.scale.set(0.92, 1.06, 0.98);
    cranium.castShadow = true;
    this.headGroup.add(cranium);

    // Sculpted Jaw & Chin
    const jaw = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.15, 0.24, 16), skinMat);
    jaw.position.set(0, -0.17, 0.03);
    jaw.scale.set(0.94, 1, 0.96);
    this.headGroup.add(jaw);

    const chin = new THREE.Mesh(new THREE.SphereGeometry(0.14, 14, 12), skinMat);
    chin.position.set(0, -0.25, 0.07);
    chin.scale.set(0.95, 0.7, 0.9);
    this.headGroup.add(chin);

    // Sculpted 3D Nose Bridge
    const noseBridge = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.042, 0.13, 10), skinMat);
    noseBridge.position.set(0, -0.02, 0.305);
    noseBridge.rotation.x = -0.32;
    this.headGroup.add(noseBridge);

    // Sculpted Ears
    const earGeo = new THREE.SphereGeometry(0.075, 10, 10);
    [-1, 1].forEach((dir) => {
      const ear = new THREE.Mesh(earGeo, skinMat);
      ear.position.set(dir * 0.295, -0.02, -0.01);
      ear.scale.set(0.45, 1.15, 0.72);
      this.headGroup.add(ear);
    });

    // Realistic 3D Eyes (Sclera + Colored Iris + Dark Pupil + Eyebrows)
    const scleraMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.25 });
    const irisMat = new THREE.MeshStandardMaterial({ color: 0x2b4c7e, roughness: 0.2 });
    const pupilMat = new THREE.MeshStandardMaterial({ color: 0x09090b, roughness: 0.1 });

    [-1, 1].forEach((dir) => {
      const eyeGroup = new THREE.Group();
      eyeGroup.position.set(dir * 0.115, 0.045, 0.265);

      const sclera = new THREE.Mesh(new THREE.SphereGeometry(0.052, 12, 10), scleraMat);
      sclera.scale.set(1.12, 0.78, 0.65);

      const iris = new THREE.Mesh(new THREE.SphereGeometry(0.032, 10, 10), irisMat);
      iris.position.set(0, 0, 0.024);
      iris.scale.set(1, 1, 0.55);

      const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.018, 8, 8), pupilMat);
      pupil.position.set(0, 0, 0.034);
      pupil.scale.set(1, 1, 0.5);

      // Subtle brow ridge / eyebrow
      const brow = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.022, 0.035), hairMat);
      brow.position.set(0, 0.068, 0.025);
      brow.rotation.z = dir * -0.06;

      eyeGroup.add(sclera, iris, pupil, brow);
      this.headGroup.add(eyeGroup);
    });

    // Natural Layered Hair (Tilted cleanly back above the brow line + Back Nape + Forehead Sweep)
    const hairCrown = new THREE.Mesh(
      new THREE.SphereGeometry(0.328, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.46),
      hairMat
    );
    hairCrown.position.set(0, 0.085, -0.03);
    hairCrown.scale.set(0.95, 1.04, 1.02);
    hairCrown.rotation.x = -0.26;
    this.headGroup.add(hairCrown);

    const hairBack = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.22, 0.24, 14), hairMat);
    hairBack.position.set(0, -0.08, -0.10);
    hairBack.scale.set(0.94, 1, 0.85);
    this.headGroup.add(hairBack);

    const hairFrontSweep = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.05, 0.09), hairMat);
    hairFrontSweep.position.set(0, 0.255, 0.15);
    hairFrontSweep.rotation.x = -0.28;
    hairFrontSweep.rotation.z = -0.06;
    this.headGroup.add(hairFrontSweep);

    // ================= 3. ARTICULATED ARMS & HANDS =================
    const deltoidGeo = new THREE.SphereGeometry(0.115, 12, 12);
    const upperArmGeo = new THREE.CylinderGeometry(0.10, 0.084, 0.42, 12);
    const forearmGeo = new THREE.CylinderGeometry(0.08, 0.066, 0.40, 12);
    const handGeo = new THREE.BoxGeometry(0.095, 0.145, 0.075);

    // Left Arm
    this.leftArm = new THREE.Group();
    this.leftArm.position.set(-0.43, 2.38, 0);
    const leftDeltoid = new THREE.Mesh(deltoidGeo, jacketMat);
    leftDeltoid.scale.set(0.92, 1, 0.86);
    const leftUpper = new THREE.Mesh(upperArmGeo, jacketMat);
    leftUpper.position.y = -0.21;
    leftUpper.castShadow = true;

    this.leftForearm = new THREE.Group();
    this.leftForearm.position.set(0, -0.42, 0);
    const leftElbow = new THREE.Mesh(new THREE.SphereGeometry(0.082, 10, 10), jacketTrimMat);
    const leftLower = new THREE.Mesh(forearmGeo, skinMat);
    leftLower.position.y = -0.20;
    leftLower.castShadow = true;
    const leftHand = new THREE.Mesh(handGeo, skinMat);
    leftHand.position.set(0, -0.45, 0.01);
    this.leftForearm.add(leftElbow, leftLower, leftHand);
    this.leftArm.add(leftDeltoid, leftUpper, this.leftForearm);
    this.bodyGroup.add(this.leftArm);

    // Right Arm
    this.rightArm = new THREE.Group();
    this.rightArm.position.set(0.43, 2.38, 0);
    const rightDeltoid = new THREE.Mesh(deltoidGeo, jacketMat);
    rightDeltoid.scale.set(0.92, 1, 0.86);
    const rightUpper = new THREE.Mesh(upperArmGeo, jacketMat);
    rightUpper.position.y = -0.21;
    rightUpper.castShadow = true;

    this.rightForearm = new THREE.Group();
    this.rightForearm.position.set(0, -0.42, 0);
    const rightElbow = new THREE.Mesh(new THREE.SphereGeometry(0.082, 10, 10), jacketTrimMat);
    const rightLower = new THREE.Mesh(forearmGeo, skinMat);
    rightLower.position.y = -0.20;
    rightLower.castShadow = true;
    const rightHand = new THREE.Mesh(handGeo, skinMat);
    rightHand.position.set(0, -0.45, 0.01);
    this.rightForearm.add(rightElbow, rightLower, rightHand);
    this.rightArm.add(rightDeltoid, rightUpper, this.rightForearm);
    this.bodyGroup.add(this.rightArm);

    // ================= 4. ATHLETIC LEGS & HIKING BOOTS =================
    const thighGeo = new THREE.CylinderGeometry(0.14, 0.115, 0.60, 14);
    const kneePadGeo = new THREE.BoxGeometry(0.16, 0.14, 0.08);
    const shinGeo = new THREE.CylinderGeometry(0.11, 0.088, 0.56, 14);
    const bootShaftGeo = new THREE.CylinderGeometry(0.105, 0.105, 0.18, 12);
    const bootVampGeo = new THREE.BoxGeometry(0.20, 0.13, 0.34);
    const bootSoleGeo = new THREE.BoxGeometry(0.22, 0.06, 0.36);

    const buildLeg = (xOffset: number): THREE.Group => {
      const leg = new THREE.Group();
      leg.position.set(xOffset, 1.48, 0);

      const thigh = new THREE.Mesh(thighGeo, pantsMat);
      thigh.position.y = -0.30;
      thigh.castShadow = true;

      const knee = new THREE.Mesh(kneePadGeo, rubberMat);
      knee.position.set(0, -0.62, 0.08);

      const shin = new THREE.Mesh(shinGeo, pantsMat);
      shin.position.y = -0.90;
      shin.castShadow = true;

      const bootShaft = new THREE.Mesh(bootShaftGeo, leatherMat);
      bootShaft.position.set(0, -1.24, 0);

      const bootVamp = new THREE.Mesh(bootVampGeo, leatherMat);
      bootVamp.position.set(0, -1.385, 0.06);

      const bootSole = new THREE.Mesh(bootSoleGeo, rubberMat);
      bootSole.position.set(0, -1.45, 0.06);

      leg.add(thigh, knee, shin, bootShaft, bootVamp, bootSole);
      return leg;
    };

    this.leftLeg = buildLeg(-0.185);
    this.rightLeg = buildLeg(0.185);
    this.bodyGroup.add(this.leftLeg, this.rightLeg);

    // ================= 5. HEADGEAR =================
    this.hatGroup = new THREE.Group();
    this.createRealisticHat(customization.hatType);
    this.headGroup.add(this.hatGroup);

    // ================= 6. CONTACT SHADOW =================
    const shadowGeo = new THREE.CircleGeometry(0.78, 20);
    const shadowMat = new THREE.MeshBasicMaterial({
      color: 0x000000,
      transparent: true,
      opacity: 0.38,
      depthWrite: false
    });
    this.shadowDisc = new THREE.Mesh(shadowGeo, shadowMat);
    this.shadowDisc.rotation.x = -Math.PI / 2;
    this.shadowDisc.position.y = 0.015;
    this.group.add(this.shadowDisc);
  }

  /**
   * Realistic subtle facial shading & natural mouth on head sphere texture.
   */
  private createRealisticFaceTexture(skinColor: string): THREE.CanvasTexture {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 256;
    const ctx = canvas.getContext('2d')!;

    ctx.fillStyle = skinColor;
    ctx.fillRect(0, 0, 512, 256);

    const cx = 256;

    // Soft eye-socket shading
    const socketGradL = ctx.createRadialGradient(cx - 24, 120, 2, cx - 24, 120, 22);
    socketGradL.addColorStop(0, 'rgba(90, 45, 30, 0.16)');
    socketGradL.addColorStop(1, 'rgba(90, 45, 30, 0)');
    ctx.fillStyle = socketGradL;
    ctx.fillRect(cx - 50, 96, 50, 50);

    const socketGradR = ctx.createRadialGradient(cx + 24, 120, 2, cx + 24, 120, 22);
    socketGradR.addColorStop(0, 'rgba(90, 45, 30, 0.16)');
    socketGradR.addColorStop(1, 'rgba(90, 45, 30, 0)');
    ctx.fillStyle = socketGradR;
    ctx.fillRect(cx, 96, 50, 50);

    // Subtle natural cheek warmth
    ctx.fillStyle = 'rgba(205, 95, 85, 0.14)';
    ctx.beginPath();
    ctx.ellipse(cx - 38, 146, 14, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(cx + 38, 146, 14, 9, 0, 0, Math.PI * 2);
    ctx.fill();

    // Natural confident mouth / lip shading
    ctx.fillStyle = 'rgba(155, 72, 66, 0.42)';
    ctx.beginPath();
    ctx.ellipse(cx, 165, 11, 3.5, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = 'rgba(110, 46, 42, 0.85)';
    ctx.lineWidth = 2.8;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(cx, 150, 15, 0.22 * Math.PI, 0.78 * Math.PI, false);
    ctx.stroke();

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  private createRealisticHat(type: CartoonHatType) {
    while (this.hatGroup.children.length > 0) {
      this.hatGroup.remove(this.hatGroup.children[0]);
    }

    if (type === 'explorer') {
      const hatMat = new THREE.MeshStandardMaterial({ color: 0x8b6239, roughness: 0.8 });
      const bandMat = new THREE.MeshStandardMaterial({ color: 0x452714, roughness: 0.6 });

      const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.60, 0.04, 24), hatMat);
      brim.position.y = 0.23;
      brim.rotation.x = -0.06;

      const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.33, 0.24, 20), hatMat);
      crown.position.set(0, 0.36, -0.02);
      crown.rotation.x = -0.06;

      const band = new THREE.Mesh(new THREE.CylinderGeometry(0.325, 0.335, 0.06, 20), bandMat);
      band.position.set(0, 0.28, -0.01);
      band.rotation.x = -0.06;

      this.hatGroup.add(brim, crown, band);
    } else if (type === 'wizard') {
      const wizMat = new THREE.MeshStandardMaterial({ color: 0x3730a3, roughness: 0.72 });
      const leatherBand = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.5 });
      const brassMat = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.3, metalness: 0.75 });

      const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.62, 0.04, 24), wizMat);
      brim.position.y = 0.23;

      const cone = new THREE.Mesh(new THREE.ConeGeometry(0.33, 0.72, 20), wizMat);
      cone.position.set(0, 0.58, -0.04);
      cone.rotation.x = -0.14;

      const band = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.335, 0.07, 20), leatherBand);
      band.position.set(0, 0.28, -0.01);

      const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 0.04), brassMat);
      buckle.position.set(0, 0.28, 0.32);

      this.hatGroup.add(brim, cone, band, buckle);
    } else if (type === 'crown') {
      const goldMat = new THREE.MeshStandardMaterial({ color: 0xeab308, metalness: 0.78, roughness: 0.24 });
      const rubyMat = new THREE.MeshStandardMaterial({ color: 0xbe123c, roughness: 0.18, metalness: 0.2 });

      const ring = new THREE.Mesh(new THREE.CylinderGeometry(0.31, 0.29, 0.14, 18), goldMat);
      ring.position.y = 0.33;

      for (let i = 0; i < 6; i++) {
        const angle = (i / 6) * Math.PI * 2;
        const point = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.14, 6), goldMat);
        point.position.set(Math.cos(angle) * 0.28, 0.12, Math.sin(angle) * 0.28);
        ring.add(point);
      }

      const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.045, 0), rubyMat);
      gem.position.set(0, 0.01, 0.31);
      ring.add(gem);

      this.hatGroup.add(ring);
    } else if (type === 'beanie') {
      const knitMat = new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.9 });
      const cuffMat = new THREE.MeshStandardMaterial({ color: 0x7f1d1d, roughness: 0.92 });

      const dome = new THREE.Mesh(
        new THREE.SphereGeometry(0.345, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.54),
        knitMat
      );
      dome.position.set(0, 0.13, -0.01);
      dome.scale.set(0.96, 1.08, 1.02);

      const cuff = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.055, 8, 22), cuffMat);
      cuff.rotation.x = Math.PI / 2;
      cuff.position.set(0, 0.19, -0.01);

      this.hatGroup.add(dome, cuff);
    } else if (type === 'headband') {
      const bandMat = new THREE.MeshStandardMaterial({ color: 0x0f766e, roughness: 0.85 });
      const band = new THREE.Mesh(new THREE.TorusGeometry(0.325, 0.042, 8, 24), bandMat);
      band.rotation.x = Math.PI / 2;
      band.position.set(0, 0.16, 0);

      const tailGeo = new THREE.BoxGeometry(0.06, 0.24, 0.02);
      const tail1 = new THREE.Mesh(tailGeo, bandMat);
      tail1.position.set(-0.06, 0.08, -0.37);
      tail1.rotation.set(0.45, 0, -0.25);

      const tail2 = new THREE.Mesh(tailGeo, bandMat);
      tail2.position.set(0.06, 0.05, -0.37);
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
      this.leftForearm.rotation.x = -0.3;
      this.rightForearm.rotation.x = -0.3;
      this.bodyGroup.position.y = Math.abs(Math.sin(this.animTimer * 6)) * 0.28;
      return;
    }

    if (this.jumpTimer > 0) {
      this.jumpTimer = Math.max(0, this.jumpTimer - dt);
      const progress = 1 - this.jumpTimer / 0.45;
      const arc = Math.sin(progress * Math.PI) * 0.78;
      this.bodyGroup.position.y = arc;

      this.leftArm.rotation.x = -0.75;
      this.rightArm.rotation.x = -0.75;
      this.leftForearm.rotation.x = -0.6;
      this.rightForearm.rotation.x = -0.6;
      this.leftLeg.rotation.x = 0.35;
      this.rightLeg.rotation.x = -0.25;
      this.shadowDisc.scale.setScalar(Math.max(0.6, 1 - arc * 0.35));
    } else {
      this.bodyGroup.position.y = THREE.MathUtils.damp(this.bodyGroup.position.y, 0, 12, dt);
      this.shadowDisc.scale.setScalar(1);

      // Natural human breathing & relaxed athletic stance
      const breathe = Math.sin(this.animTimer * 2.4) * 0.02;
      this.headGroup.position.y = 2.94 + breathe;
      this.headGroup.rotation.y = Math.sin(this.animTimer * 0.9) * 0.06;

      this.leftArm.rotation.x = Math.sin(this.animTimer * 1.8) * 0.06;
      this.rightArm.rotation.x = -Math.sin(this.animTimer * 1.8) * 0.06;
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
    this.faceTex.dispose();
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
