import * as THREE from 'three';
import { createShowroomTextures } from './proceduralTextures';

export interface ShowroomRig {
  scene: THREE.Scene;
  doorPivot: THREE.Group;
  wardrobeSlidingDoor: THREE.Group;
  bedLiftGroup: THREE.Group;
  ceilingGroup: THREE.Group;
  nearWallMats: THREE.MeshStandardMaterial[];
  anchors: {
    entrySign: THREE.Vector3;
    livingSign: THREE.Vector3;
    bedroomWall: THREE.Vector3;
    wardrobeCard: THREE.Vector3;
  };
  dispose: () => void;
}

/**
 * Builds the continuous metre-scale Welland showroom interior:
 * - Entryway with fluted solid teak hinged entrance door (z = 4.2)
 * - Living zone with Cove oatmeal linen sofa, nesting walnut tables & fluted console (z = 1.6)
 * - Dining zone with Gather 6-seat teak table, chairs & copper dome pendants (z = -1.6)
 * - Bedroom alcove left with Nila hydraulic bed, bedside table & Mira sliding wardrobe (x = -3.8, z = -3.2)
 */
export function buildShowroomScene(maxAnisotropy: number, isSoftwareGl: boolean): ShowroomRig {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#150B04');
  scene.fog = new THREE.Fog('#150B04', 10, 26);

  const tex = createShowroomTextures(maxAnisotropy);

  // Materials
  const stoneFloorMat = new THREE.MeshStandardMaterial({ map: tex.stone, roughness: 0.72, metalness: 0.08 });
  const espressoWallMat = new THREE.MeshStandardMaterial({ color: '#241309', roughness: 0.88, metalness: 0.04 });
  const plasterWallMat = new THREE.MeshStandardMaterial({ color: '#382214', roughness: 0.9, metalness: 0.02 });
  const walnutMat = new THREE.MeshStandardMaterial({ map: tex.walnut, roughness: 0.56, metalness: 0.06 });
  const teakMat = new THREE.MeshStandardMaterial({ map: tex.teak, roughness: 0.5, metalness: 0.05 });
  const oakMat = new THREE.MeshStandardMaterial({ map: tex.oak, roughness: 0.52, metalness: 0.05 });
  const linenMat = new THREE.MeshStandardMaterial({ map: tex.linen, roughness: 0.92, metalness: 0.0 });
  const darkLinenMat = new THREE.MeshStandardMaterial({ color: '#C0B4A1', roughness: 0.94 });
  const brassMat = new THREE.MeshStandardMaterial({ color: '#C89B5B', roughness: 0.25, metalness: 0.88 });
  const copperMat = new THREE.MeshStandardMaterial({ color: '#C06B35', roughness: 0.28, metalness: 0.82 });
  const stripGlowMat = new THREE.MeshBasicMaterial({ color: '#F2C39A' });
  const rugMat = new THREE.MeshStandardMaterial({ color: '#5F4E3F', roughness: 0.96 });

  const nearWallMats: THREE.MeshStandardMaterial[] = [];
  const makeFadeWallMat = (color: string) => {
    const m = new THREE.MeshStandardMaterial({
      color,
      roughness: 0.88,
      transparent: true,
      opacity: 1,
    });
    nearWallMats.push(m);
    return m;
  };

  // Floor
  const floor = new THREE.Mesh(new THREE.BoxGeometry(14, 0.2, 16), stoneFloorMat);
  floor.position.set(-1.5, -0.1, -0.5);
  floor.receiveShadow = true;
  scene.add(floor);

  // Subtle walnut runway down center aisle
  const runner = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.02, 10.5), rugMat);
  runner.position.set(0, 0.01, -0.5);
  runner.receiveShadow = true;
  scene.add(runner);

  // Lighting: Golden hour key + cool/warm hemisphere + copper accent points
  const hemi = new THREE.HemisphereLight('#F3D3B3', '#231309', 1.15);
  scene.add(hemi);

  const keyLight = new THREE.DirectionalLight('#FFD8B0', 2.4);
  keyLight.position.set(5, 7, 6);
  keyLight.castShadow = !isSoftwareGl;
  if (!isSoftwareGl) {
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    keyLight.shadow.camera.left = -8;
    keyLight.shadow.camera.right = 8;
    keyLight.shadow.camera.top = 8;
    keyLight.shadow.camera.bottom = -8;
  }
  scene.add(keyLight);

  const warmPoint1 = new THREE.PointLight('#E8A670', 6, 12);
  warmPoint1.position.set(0, 2.5, 2.2);
  scene.add(warmPoint1);

  const warmPoint2 = new THREE.PointLight('#E8A670', 7, 12);
  warmPoint2.position.set(-3.2, 2.4, -3.2);
  scene.add(warmPoint2);

  // Ceiling (fades out on overhead lift)
  const ceilingGroup = new THREE.Group();
  const ceilingMat = makeFadeWallMat('#1D1008');
  const ceilingSlab = new THREE.Mesh(new THREE.BoxGeometry(14, 0.16, 16), ceilingMat);
  ceilingSlab.position.set(-1.5, 3.25, -0.5);
  ceilingGroup.add(ceilingSlab);
  // Copper strip lights along ceiling
  for (let i = -1; i <= 1; i += 2) {
    const strip = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.04, 10), stripGlowMat);
    strip.position.set(i * 1.4, 3.16, -0.5);
    ceilingGroup.add(strip);
  }
  scene.add(ceilingGroup);

  // Perimeter walls
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(14, 3.3, 0.2), espressoWallMat);
  backWall.position.set(-1.5, 1.65, -7.2);
  scene.add(backWall);

  const rightWallMat = makeFadeWallMat('#2A170C');
  const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.2, 3.3, 15), rightWallMat);
  rightWall.position.set(3.2, 1.65, -0.2);
  scene.add(rightWall);

  const leftBackWall = new THREE.Mesh(new THREE.BoxGeometry(0.2, 3.3, 9), espressoWallMat);
  leftBackWall.position.set(-7.6, 1.65, -2.8);
  scene.add(leftBackWall);

  // Partition between entryway and showroom
  const frontLeftWall = new THREE.Mesh(new THREE.BoxGeometry(3.8, 3.3, 0.22), plasterWallMat);
  frontLeftWall.position.set(-2.6, 1.65, 4.2);
  scene.add(frontLeftWall);
  const frontRightWall = new THREE.Mesh(new THREE.BoxGeometry(2.6, 3.3, 0.22), plasterWallMat);
  frontRightWall.position.set(1.9, 1.65, 4.2);
  scene.add(frontRightWall);
  const transom = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.9, 0.22), plasterWallMat);
  transom.position.set(-0.05, 2.85, 4.2);
  scene.add(transom);

  // Door frame + Hinged Fluted Teak Door (Aranya)
  const frameL = new THREE.Mesh(new THREE.BoxGeometry(0.08, 2.45, 0.28), walnutMat);
  frameL.position.set(-0.68, 1.225, 4.2);
  scene.add(frameL);
  const frameR = new THREE.Mesh(new THREE.BoxGeometry(0.08, 2.45, 0.28), walnutMat);
  frameR.position.set(0.58, 1.225, 4.2);
  scene.add(frameR);

  const doorPivot = new THREE.Group();
  doorPivot.position.set(-0.64, 0, 4.18);
  const doorSlab = new THREE.Mesh(new THREE.BoxGeometry(1.18, 2.38, 0.06), teakMat);
  doorSlab.position.set(0.59, 1.19, 0);
  doorSlab.castShadow = true;
  doorPivot.add(doorSlab);

  // Vertical teak flutes on entrance door
  for (let i = 0; i < 14; i += 1) {
    const flute = new THREE.Mesh(new THREE.BoxGeometry(0.032, 2.3, 0.025), teakMat);
    flute.position.set(0.08 + i * 0.072, 1.19, 0.04);
    doorPivot.add(flute);
  }
  // Brushed brass long pull handle
  const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.82, 12), brassMat);
  handle.position.set(1.04, 1.15, 0.09);
  doorPivot.add(handle);
  const handleBack = handle.clone();
  handleBack.position.set(1.04, 1.15, -0.09);
  doorPivot.add(handleBack);
  scene.add(doorPivot);

  // -------- LIVING ZONE (right side, z = 1.4) --------
  const sofa = new THREE.Group();
  sofa.position.set(1.55, 0, 1.4);
  sofa.rotation.y = -Math.PI / 2;
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(2.24, 0.14, 0.9), oakMat);
  plinth.position.y = 0.14;
  sofa.add(plinth);
  const seat = new THREE.Mesh(new THREE.BoxGeometry(2.22, 0.24, 0.88), linenMat);
  seat.position.y = 0.34;
  sofa.add(seat);
  const back = new THREE.Mesh(new THREE.BoxGeometry(2.22, 0.44, 0.2), darkLinenMat);
  back.position.set(0, 0.62, -0.34);
  sofa.add(back);
  for (const sx of [-1.02, 1.02]) {
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.34, 0.88), linenMat);
    arm.position.set(sx, 0.48, 0);
    sofa.add(arm);
  }
  scene.add(sofa);

  // Nesting walnut coffee tables
  const bigTableTop = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.04, 24), walnutMat);
  bigTableTop.position.set(0.35, 0.42, 1.35);
  scene.add(bigTableTop);
  const smallTableTop = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.04, 24), walnutMat);
  smallTableTop.position.set(0.6, 0.32, 1.72);
  scene.add(smallTableTop);

  // -------- DINING ZONE (right side, z = -2.2) --------
  const diningGroup = new THREE.Group();
  diningGroup.position.set(1.35, 0, -2.5);
  const tableTop = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.06, 0.92), teakMat);
  tableTop.position.y = 0.74;
  diningGroup.add(tableTop);
  for (const lx of [-0.75, 0.75]) {
    for (const lz of [-0.34, 0.34]) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.74, 0.08), teakMat);
      leg.position.set(lx, 0.37, lz);
      diningGroup.add(leg);
    }
  }
  // 6 simple woven chairs around dining table
  for (const cx of [-0.56, 0, 0.56]) {
    for (const cz of [-0.62, 0.62]) {
      const chair = new THREE.Group();
      chair.position.set(cx, 0, cz);
      const cSeat = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.04, 0.44), oakMat);
      cSeat.position.y = 0.45;
      chair.add(cSeat);
      const cBack = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.36, 0.04), oakMat);
      cBack.position.set(0, 0.65, cz > 0 ? 0.2 : -0.2);
      chair.add(cBack);
      diningGroup.add(chair);
    }
  }
  // Copper dome pendants
  for (const px of [-0.45, 0.45]) {
    const shade = new THREE.Mesh(
      new THREE.SphereGeometry(0.24, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2),
      copperMat
    );
    shade.position.set(px, 2.05, 0);
    diningGroup.add(shade);
    const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 1.2, 6), brassMat);
    cord.position.set(px, 2.65, 0);
    diningGroup.add(cord);
  }
  scene.add(diningGroup);

  // -------- BEDROOM ALCOVE (left side, x = -4.2, z = -3.4) --------
  // Fluted accent timber wall behind bed
  const accentWall = new THREE.Mesh(new THREE.BoxGeometry(5.6, 3.2, 0.14), walnutMat);
  accentWall.position.set(-4.3, 1.6, -6.9);
  scene.add(accentWall);
  for (let i = 0; i < 28; i += 1) {
    const slat = new THREE.Mesh(new THREE.BoxGeometry(0.06, 3.1, 0.05), teakMat);
    slat.position.set(-6.8 + i * 0.18, 1.55, -6.8);
    scene.add(slat);
  }

  // Nila Queen Hydraulic Bed
  const bed = new THREE.Group();
  bed.position.set(-4.1, 0, -5.2);
  const bedBase = new THREE.Mesh(new THREE.BoxGeometry(1.74, 0.34, 2.12), walnutMat);
  bedBase.position.y = 0.17;
  bed.add(bedBase);
  const headboard = new THREE.Mesh(new THREE.BoxGeometry(1.78, 1.12, 0.12), walnutMat);
  headboard.position.set(0, 0.56, -1.04);
  bed.add(headboard);
  const headCushion = new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.72, 0.08), linenMat);
  headCushion.position.set(0, 0.7, -0.96);
  bed.add(headCushion);

  // Liftable mattress platform pivot at headboard edge
  const bedLiftGroup = new THREE.Group();
  bedLiftGroup.position.set(0, 0.35, -0.98);
  const mattress = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.22, 1.98), linenMat);
  mattress.position.set(0, 0.11, 0.99);
  bedLiftGroup.add(mattress);
  bed.add(bedLiftGroup);

  // Floating walnut bedside table
  const bedside = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.24, 0.38), walnutMat);
  bedside.position.set(1.22, 0.42, -0.85);
  bed.add(bedside);
  scene.add(bed);

  // Mira Sliding Wardrobe (along left wall facing bed & camera)
  const wardrobe = new THREE.Group();
  wardrobe.position.set(-6.9, 0, -3.2);
  wardrobe.rotation.y = Math.PI / 2;

  const wCarcass = new THREE.Mesh(new THREE.BoxGeometry(2.2, 2.35, 0.62), walnutMat);
  wCarcass.position.y = 1.175;
  wardrobe.add(wCarcass);

  // Warm illuminated interior recessed shelves
  const wGlow = new THREE.Mesh(new THREE.BoxGeometry(1.0, 2.1, 0.06), stripGlowMat);
  wGlow.position.set(0.48, 1.15, 0.24);
  wardrobe.add(wGlow);
  for (let s = 0; s < 4; s += 1) {
    const shelf = new THREE.Mesh(new THREE.BoxGeometry(1.02, 0.04, 0.46), oakMat);
    shelf.position.set(0.48, 0.48 + s * 0.44, 0.12);
    wardrobe.add(shelf);
  }
  // Fixed right-left door panel
  const fixedPanel = new THREE.Mesh(new THREE.BoxGeometry(1.08, 2.28, 0.04), oakMat);
  fixedPanel.position.set(-0.54, 1.16, 0.32);
  wardrobe.add(fixedPanel);
  // Sliding panel (slides left along rail in timeline T 4.3–6.0)
  const wardrobeSlidingDoor = new THREE.Group();
  const sPanel = new THREE.Mesh(new THREE.BoxGeometry(1.08, 2.28, 0.04), walnutMat);
  sPanel.position.set(0.54, 1.16, 0.36);
  wardrobeSlidingDoor.add(sPanel);
  const sBrassPull = new THREE.Mesh(new THREE.BoxGeometry(0.03, 1.9, 0.03), brassMat);
  sBrassPull.position.set(0.06, 1.15, 0.39);
  wardrobeSlidingDoor.add(sBrassPull);
  wardrobe.add(wardrobeSlidingDoor);
  scene.add(wardrobe);

  return {
    scene,
    doorPivot,
    wardrobeSlidingDoor,
    bedLiftGroup,
    ceilingGroup,
    nearWallMats,
    anchors: {
      entrySign: new THREE.Vector3(-0.05, 2.75, 4.1),
      livingSign: new THREE.Vector3(0.4, 2.6, 0.1),
      bedroomWall: new THREE.Vector3(-3.3, 2.15, -6.5),
      wardrobeCard: new THREE.Vector3(-6.2, 1.45, -3.2),
    },
    dispose: () => {
      tex.dispose();
      scene.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          const mesh = obj as THREE.Mesh;
          mesh.geometry.dispose();
          if (Array.isArray(mesh.material)) mesh.material.forEach((m) => m.dispose());
          else mesh.material.dispose();
        }
      });
    },
  };
}
