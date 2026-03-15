import { Cloud, Float, Sky, Sparkles } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import { useRef } from "react";
import { DoubleSide, Group, Vector2, Vector3 } from "three";
import {
  CAMERA_PATH_PRESET,
  ENTRANCE_FLOWERS,
  FLOWER_FIELD,
  HERO_TULIPS,
  SCENE_PALETTE,
  type EntranceFlowerSpec,
  type FlowerSpec,
  type HeroTulipSpec,
} from "./config";

const lookAtTarget = new Vector3();
const baseLookAt = new Vector3();
const pointerTarget = new Vector2();

function FlowerForestCamera() {
  const { camera, pointer } = useThree();
  const smoothedPointer = useRef(new Vector2());

  useFrame(() => {
    smoothedPointer.current.lerp(pointerTarget.set(pointer.x, pointer.y), 0.08);

    const x = smoothedPointer.current.x * 0.9;
    const y = CAMERA_PATH_PRESET.start[1] + smoothedPointer.current.y * 0.36;
    const z =
      CAMERA_PATH_PRESET.start[2] + Math.abs(smoothedPointer.current.x) * 0.28;

    camera.position.lerp(new Vector3(x, y, z), 0.06);
    baseLookAt.set(x * 0.18, y * 0.7 - 0.2, z - 11.5);
    lookAtTarget.lerp(baseLookAt, 0.08);
    camera.lookAt(lookAtTarget);
  });

  return null;
}

function FlowerForest() {
  return (
    <group position={[0, -1.7, 0]}>
      <EntranceFlowerPatch />
      {FLOWER_FIELD.map((flower) => (
        <Flower key={flower.id} spec={flower} />
      ))}
      <HeroTulipRow />
    </group>
  );
}

function EntranceFlowerPatch() {
  return (
    <>
      {ENTRANCE_FLOWERS.map((flower) => (
        <EntranceFlower key={flower.id} spec={flower} />
      ))}
    </>
  );
}

function HeroTulipRow() {
  return (
    <>
      {HERO_TULIPS.map((tulip) => (
        <HeroTulip key={tulip.id} spec={tulip} />
      ))}
    </>
  );
}

function Flower({ spec }: { spec: FlowerSpec }) {
  return (
    <group position={spec.position} scale={spec.scale}>
      <Stem spec={spec} />
    </group>
  );
}

function EntranceFlower({ spec }: { spec: EntranceFlowerSpec }) {
  const flowerSpec: FlowerSpec = {
    id: -1,
    variant: spec.variant,
    position: spec.position,
    scale: spec.scale,
    stemHeight: spec.stemHeight,
    bend: spec.bend,
    tilt: spec.tilt,
    bloomColor: spec.bloomColor,
    accentColor: spec.accentColor,
    centerColor: spec.centerColor,
    leafColor: spec.leafColor,
    swayOffset: spec.swayOffset,
    depthBand: "foreground",
    leafScale: 0.86,
    petalScale: spec.petalScale,
    crowding: 0,
    avoidDirection: [0, 0],
  };

  return (
    <group position={spec.position} scale={spec.scale}>
      <Stem spec={flowerSpec} />
    </group>
  );
}

function HeroTulip({ spec }: { spec: HeroTulipSpec }) {
  const groupRef = useRef<Group>(null);
  const inward = spec.position[0] < 0 ? 1 : -1;
  const swaySpeedA = 0.7 + Math.sin(spec.swayOffset * 1.9) * 0.22;
  const swaySpeedB = 0.95 + Math.cos(spec.swayOffset * 1.3) * 0.18;
  const swayAmount = 0.025 + Math.abs(Math.sin(spec.swayOffset)) * 0.03;

  useFrame((state) => {
    if (!groupRef.current) {
      return;
    }

    groupRef.current.rotation.z =
      spec.bend +
      Math.sin(state.clock.elapsedTime * swaySpeedA + spec.swayOffset) *
        swayAmount +
      Math.sin(state.clock.elapsedTime * (swaySpeedB * 0.55) + spec.swayOffset * 1.7) *
        0.012;
    groupRef.current.rotation.x =
      spec.tilt +
      Math.cos(state.clock.elapsedTime * swaySpeedB + spec.swayOffset) *
        (swayAmount * 0.55);
  });

  return (
    <group position={spec.position} rotation={[0, spec.yaw, 0]} scale={spec.scale}>
      <group ref={groupRef}>
        <mesh position={[0, spec.stemHeight * 0.5, 0]} castShadow>
          <cylinderGeometry args={[0.035, 0.095, spec.stemHeight, 14]} />
          <meshStandardMaterial color={spec.leafColor} roughness={0.9} />
        </mesh>

        <TulipLeaf
          position={[0.24, spec.stemHeight * 0.3, 0.03]}
          rotation={[0.08, 0.18, -0.92]}
          scale={[1.05, 3.1, 1.1]}
          color={spec.leafColor}
        />
        <TulipLeaf
          position={[-0.2, spec.stemHeight * 0.42, -0.02]}
          rotation={[0.12, -0.12, 0.86]}
          scale={[0.95, 2.7, 0.98]}
          color={spec.leafColor}
        />

        <group
          position={[0, spec.stemHeight - 0.05, 0]}
          rotation={[0.42, inward * 0.86, inward * 0.3]}
        >
          <HeroTulipCalyx color={spec.leafColor} />
          <HeroTulipBloom spec={spec} inward={inward} />
        </group>
      </group>
    </group>
  );
}

function TulipLeaf({
  position,
  rotation,
  scale,
  color,
}: {
  position: [number, number, number];
  rotation: [number, number, number];
  scale: [number, number, number];
  color: string;
}) {
  return (
    <mesh position={position} rotation={rotation} scale={scale} castShadow>
      <sphereGeometry args={[0.09, 16, 16]} />
      <meshStandardMaterial color={color} roughness={0.88} />
    </mesh>
  );
}

function Petal({
  position,
  rotation,
  scale,
  color,
}: {
  position: [number, number, number];
  rotation: [number, number, number];
  scale: [number, number, number];
  color: string;
}) {
  return (
    <mesh position={position} rotation={rotation} scale={scale} castShadow>
      <sphereGeometry args={[0.2, 16, 16]} />
      <meshStandardMaterial color={color} roughness={0.7} side={DoubleSide} />
    </mesh>
  );
}

function HeroTulipCalyx({ color }: { color: string }) {
  return (
    <group position={[0, 0.03, 0]}>
      {Array.from({ length: 6 }, (_, index) => {
        const angle = (index / 6) * Math.PI * 2;
        return (
          <mesh
            key={angle}
            position={[Math.cos(angle) * 0.07, 0.03, Math.sin(angle) * 0.07]}
            rotation={[0.38, angle, Math.PI / 2.5]}
            scale={[0.8, 1.55, 0.8]}
            castShadow
          >
            <capsuleGeometry args={[0.04, 0.22, 5, 10]} />
            <meshStandardMaterial color={color} roughness={0.88} />
          </mesh>
        );
      })}
    </group>
  );
}

function HeroTulipBloom({
  spec,
  inward,
}: {
  spec: HeroTulipSpec;
  inward: number;
}) {
  const petals = [
    {
      angle: 0,
      offset: [inward * 0.38, 0.2, 0.04],
      rot: [1.08, inward * 0.18, -inward * 0.42],
      scale: [2.8, 3.5, 1.8],
    },
    {
      angle: Math.PI / 2,
      offset: [inward * 0.22, 0.28, 0.26],
      rot: [0.96, Math.PI / 2 + inward * 0.18, inward * 0.32],
      scale: [2.2, 3, 1.55],
    },
    {
      angle: Math.PI,
      offset: [0.02, 0.1, -0.26],
      rot: [0.82, Math.PI, 0.18],
      scale: [2.05, 2.7, 1.45],
    },
    {
      angle: (Math.PI * 3) / 2,
      offset: [inward * 0.22, 0.28, -0.26],
      rot: [0.96, (Math.PI * 3) / 2 + inward * 0.16, -inward * 0.28],
      scale: [2.2, 3, 1.55],
    },
    {
      angle: Math.PI / 4,
      offset: [inward * 0.16, 0.46, 0.1],
      rot: [1.26, Math.PI / 4 + inward * 0.12, inward * 0.18],
      scale: [1.5, 2.15, 1.1],
    },
    {
      angle: (Math.PI * 5) / 4,
      offset: [inward * 0.16, 0.46, -0.1],
      rot: [1.24, (Math.PI * 5) / 4 + inward * 0.12, -inward * 0.18],
      scale: [1.5, 2.15, 1.1],
    },
  ];

  return (
    <group position={[0, 0.02, 0]} rotation={[0.12, inward * 0.34, inward * 0.06]}>
      <mesh position={[0.04 * inward, 0.14, 0]} scale={[1.45, 1.35, 1.2]} castShadow>
        <sphereGeometry args={[0.2, 14, 14]} />
        <meshStandardMaterial color={spec.accentColor} roughness={0.72} />
      </mesh>

      {petals.map((petal, index) => (
        <Petal
          key={petal.angle}
          position={petal.offset as [number, number, number]}
          rotation={petal.rot as [number, number, number]}
            scale={[
              (petal.scale as [number, number, number])[0] * 0.92,
              (petal.scale as [number, number, number])[1] * 0.92,
              (petal.scale as [number, number, number])[2] * 1.75,
            ]}
            color={index < 4 ? spec.bloomColor : spec.accentColor}
          />
      ))}

      <mesh position={[inward * 0.14, 0.3, 0]} scale={[0.88, 0.46, 0.74]}>
        <sphereGeometry args={[0.13, 12, 12]} />
        <meshStandardMaterial color="#fff2d8" roughness={0.7} />
      </mesh>
    </group>
  );
}

function Stem({ spec }: { spec: FlowerSpec }) {
  const groupRef = useRef<Group>(null);
  const headRef = useRef<Group>(null);
  const inward = spec.position[0] < 0 ? 1 : -1;
  const swaySpeedA = 0.95 + Math.sin(spec.swayOffset * 1.7) * 0.28;
  const swaySpeedB = 0.7 + Math.cos(spec.swayOffset * 2.3) * 0.22;
  const swayAmount = 0.035 + Math.abs(Math.cos(spec.swayOffset * 0.9)) * 0.055;
  const avoidanceStrength = spec.crowding * 0.22;

  useFrame((state) => {
    if (!groupRef.current) {
      return;
    }

    const collisionPulse =
      Math.sin(state.clock.elapsedTime * (0.8 + spec.crowding * 0.7) + spec.swayOffset * 1.4) *
        0.5 +
      0.5

    groupRef.current.rotation.z =
      spec.bend +
      Math.sin(state.clock.elapsedTime * swaySpeedA + spec.swayOffset) *
        swayAmount +
      Math.sin(state.clock.elapsedTime * swaySpeedB + spec.swayOffset * 0.6) * 0.018 +
      spec.avoidDirection[0] * avoidanceStrength * collisionPulse;
    groupRef.current.rotation.x =
      spec.tilt +
      Math.cos(state.clock.elapsedTime * (swaySpeedB * 0.85) + spec.swayOffset) *
        (swayAmount * 0.45);
    groupRef.current.position.x = 0;
    groupRef.current.position.z = 0;

    if (headRef.current) {
      headRef.current.position.x =
        spec.avoidDirection[0] * avoidanceStrength * 0.55 * collisionPulse;
      headRef.current.position.z =
        spec.avoidDirection[1] * avoidanceStrength * 0.85 * collisionPulse;
      headRef.current.rotation.y =
        inward * 0.3 +
        spec.avoidDirection[0] * avoidanceStrength * 1.8 * collisionPulse;
      headRef.current.rotation.z =
        spec.bend * 0.3 +
        inward * 0.22 +
        spec.avoidDirection[0] * avoidanceStrength * 0.9 * collisionPulse;
    }
  });

  return (
    <group ref={groupRef}>
      <mesh position={[0, spec.stemHeight * 0.5, 0]} castShadow>
        <cylinderGeometry args={[0.03, 0.075, spec.stemHeight, 12]} />
        <meshStandardMaterial color={spec.leafColor} roughness={0.86} />
      </mesh>

      <mesh
        position={[0.18, spec.stemHeight * 0.56, 0]}
        rotation={[0.18, 0.1, -0.85]}
        scale={[0.92 * spec.leafScale, 1.42 * spec.leafScale, 1.08]}
      >
        <sphereGeometry args={[0.13, 14, 14]} />
        <meshStandardMaterial color={spec.leafColor} roughness={0.9} />
      </mesh>

      <mesh
        position={[-0.16, spec.stemHeight * 0.35, 0]}
        rotation={[0.15, -0.15, 0.92]}
        scale={[0.82 * spec.leafScale, 1.22 * spec.leafScale, 0.94]}
      >
        <sphereGeometry args={[0.12, 14, 14]} />
        <meshStandardMaterial color={spec.leafColor} roughness={0.9} />
      </mesh>

      {spec.depthBand === "background" ? (
        <mesh
          position={[0.1, spec.stemHeight * 0.76, -0.02]}
          rotation={[0.08, 0.14, -0.52]}
          scale={[0.7 * spec.leafScale, 1.02 * spec.leafScale, 0.84]}
        >
          <sphereGeometry args={[0.11, 14, 14]} />
          <meshStandardMaterial color={spec.leafColor} roughness={0.9} />
        </mesh>
      ) : null}

      <group
        ref={headRef}
        position={[0, spec.stemHeight, 0]}
        rotation={[
          spec.tilt * 0.16 + 0.18,
          inward * 0.3,
          spec.bend * 0.3 + inward * 0.22,
        ]}
      >
        <mesh position={[0, 0.05, 0]} castShadow>
          <sphereGeometry args={[0.075, 10, 10]} />
          <meshStandardMaterial color={spec.leafColor} roughness={0.88} />
        </mesh>
        <Calyx spec={spec} />
        <Bloom spec={spec} />
      </group>
    </group>
  );
}

function Calyx({ spec }: { spec: FlowerSpec }) {
  return (
    <group position={[0, 0.06, 0]}>
      {Array.from({ length: 5 }, (_, index) => {
        const angle = (index / 5) * Math.PI * 2;
        return (
          <mesh
            key={angle}
            position={[Math.cos(angle) * 0.05, 0.03, Math.sin(angle) * 0.05]}
            rotation={[0.45, angle, Math.PI / 2.8]}
            scale={[0.55, 1.15, 0.55]}
          >
            <capsuleGeometry args={[0.035, 0.18, 3, 6]} />
            <meshStandardMaterial color={spec.leafColor} roughness={0.88} />
          </mesh>
        );
      })}
    </group>
  );
}

function Bloom({ spec }: { spec: FlowerSpec }) {
  if (spec.variant === "daisy") {
    return <DaisyBloom spec={spec} />;
  }

  if (spec.variant === "tulip") {
    return <TulipBloom spec={spec} />;
  }

  if (spec.variant === "spire") {
    return <SpireBloom spec={spec} />;
  }

  return <ClusterBloom spec={spec} />;
}

function DaisyBloom({ spec }: { spec: FlowerSpec }) {
  const petals = 10;
  const inward = spec.position[0] < 0 ? 1 : -1;

  return (
    <group position={[0, 0.28, 0]} rotation={[0.18, inward * 0.34, inward * 0.1]}>
      {Array.from({ length: petals }, (_, index) => {
        const angle = (index / petals) * Math.PI * 2;

        return (
          <Petal
            key={angle}
            position={[
              Math.cos(angle) * 0.34,
              0.04,
              Math.sin(angle) * 0.34,
            ]}
            rotation={[0.34, angle + inward * 0.1, 0.82]}
            scale={[1.2 * spec.petalScale, 1.2, 1.2]}
            color={index % 2 === 0 ? spec.bloomColor : spec.accentColor}
          />
        );
      })}
      <mesh position={[0, 0.06, 0]} scale={[1.3, 1.02, 1.3]}>
        <sphereGeometry args={[0.17, 12, 12]} />
        <meshStandardMaterial color={spec.centerColor} roughness={0.8} />
      </mesh>
    </group>
  );
}

function TulipBloom({ spec }: { spec: FlowerSpec }) {
  const inward = spec.position[0] < 0 ? 1 : -1;

  return (
    <group position={[0, 0.26, 0]} rotation={[0.14, inward * 0.36, inward * 0.12]}>
      <mesh position={[0, 0.14, 0]} scale={[1.28, 1.38, 1.28]}>
        <sphereGeometry args={[0.17, 12, 12]} />
        <meshStandardMaterial color={spec.accentColor} roughness={0.72} />
      </mesh>
      {Array.from({ length: 6 }, (_, index) => {
        const angle = (index / 6) * Math.PI * 2;
        const outer = index < 3;
        return (
          <Petal
            key={angle}
            position={[
              Math.cos(angle) * (outer ? 0.11 : 0.07),
              outer ? 0.24 : 0.19,
              Math.sin(angle) * (outer ? 0.11 : 0.07),
            ]}
            rotation={[
              outer ? 0.72 : 0.42,
              angle + inward * 0.14,
              outer ? Math.PI / 2.55 : Math.PI / 2.28,
            ]}
            scale={
              outer
                ? [1.95 * spec.petalScale, 2.9 * spec.petalScale, 0.74]
                : [1.4 * spec.petalScale, 2.2 * spec.petalScale, 0.54]
            }
            color={index % 2 === 0 ? spec.bloomColor : spec.accentColor}
          />
        );
      })}
    </group>
  );
}

function SpireBloom({ spec }: { spec: FlowerSpec }) {
  const inward = spec.position[0] < 0 ? 1 : -1;

  return (
    <group position={[0, 0.18, 0]} rotation={[0.06, inward * 0.28, inward * 0.1]}>
      <mesh position={[0, 0.55, 0]} scale={[0.88, 2.05, 0.88]}>
        <sphereGeometry args={[0.19, 12, 12]} />
        <meshStandardMaterial color={spec.accentColor} roughness={0.74} />
      </mesh>
      {Array.from({ length: 6 }, (_, index) => {
        const ring = index % 2 === 0 ? 0.11 : 0.16;
        return (
          <Petal
            key={index}
            position={[
              Math.sin(index * 1.7) * ring,
              index * 0.17 + 0.16,
              Math.cos(index * 1.7) * ring,
            ]}
            rotation={[0.48, index * 0.55 + inward * 0.08, Math.PI / 2.35]}
            scale={[1.08 * spec.petalScale, 1.95 * spec.petalScale, 0.42]}
            color={index % 2 === 0 ? spec.bloomColor : spec.accentColor}
          />
        );
      })}
    </group>
  );
}

function ClusterBloom({ spec }: { spec: FlowerSpec }) {
  const inward = spec.position[0] < 0 ? 1 : -1;

  return (
    <group position={[0, 0.28, 0]} rotation={[0.12, inward * 0.28, inward * 0.08]}>
      <mesh position={[0, 0.08, 0]} scale={[1.22, 1.02, 1.22]}>
        <sphereGeometry args={[0.14, 12, 12]} />
        <meshStandardMaterial color={spec.leafColor} roughness={0.88} />
      </mesh>
      {Array.from({ length: 8 }, (_, index) => {
        const angle = (index / 8) * Math.PI * 2;
        const radius = 0.16 + (index % 2) * 0.09;
        return (
          <Petal
            key={angle}
            position={[
              Math.cos(angle) * radius,
              0.18 + Math.sin(index * 0.7) * 0.14,
              Math.sin(angle) * radius,
            ]}
            rotation={[0.34, angle + inward * 0.1, 0.58]}
            scale={[1.02 * spec.petalScale, 1.2 * spec.petalScale, 1.02]}
            color={index % 3 === 0 ? spec.accentColor : spec.bloomColor}
          />
        );
      })}
    </group>
  );
}

function Ground() {
  return (
    <group>
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, -0.05, -10]}
        receiveShadow
      >
        <planeGeometry args={[84, 120, 1, 1]} />
        <meshStandardMaterial color={SCENE_PALETTE.ground} roughness={1} />
      </mesh>

      <mesh position={[-11.6, 2.2, -16]} scale={[1, 1.15, 1]}>
        <sphereGeometry args={[4.9, 24, 24]} />
        <meshStandardMaterial color="#9bd16d" roughness={0.95} />
      </mesh>
      <mesh position={[11.8, 2.4, -18]} scale={[1, 1.2, 1]}>
        <sphereGeometry args={[5.2, 24, 24]} />
        <meshStandardMaterial color="#a6d97a" roughness={0.95} />
      </mesh>
    </group>
  );
}

function Atmosphere() {
  return (
    <>
      <color attach="background" args={[SCENE_PALETTE.skyBottom]} />
      <fog attach="fog" args={[SCENE_PALETTE.fog, 10, 52]} />
      <ambientLight intensity={1.85} color="#fff6ea" />
      <directionalLight
        position={[8, 10, 6]}
        intensity={2.6}
        color="#fff7dc"
        castShadow
      />
      <directionalLight
        position={[-6, 4, 10]}
        intensity={1.1}
        color="#ffd5cb"
      />
      <hemisphereLight args={["#fff8dc", "#8ebe6f", 1.35]} />

      <Sky
        distance={450000}
        sunPosition={[2, 1, 8]}
        inclination={0.56}
        azimuth={0.22}
        turbidity={8}
        rayleigh={1.2}
      />

      <Cloud
        position={[-8, 8, -26]}
        speed={0.12}
        opacity={0.35}
        bounds={[10, 2.4, 2]}
        segments={18}
        color="#fffaf3"
      />
      <Cloud
        position={[9, 7, -18]}
        speed={0.1}
        opacity={0.28}
        bounds={[9, 2.2, 2]}
        segments={16}
        color="#fff7f0"
      />

      <Float speed={0.8} floatIntensity={0.4} rotationIntensity={0.18}>
        <Sparkles
          count={84}
          scale={[24, 12, 42]}
          position={[0, 3.5, -8]}
          size={5}
          speed={0.45}
          color="#fff6da"
        />
      </Float>
    </>
  );
}

export function FlowerForestScene() {
  return (
    <>
      <Atmosphere />
      <FlowerForestCamera />
      <Ground />
      <FlowerForest />
    </>
  );
}
