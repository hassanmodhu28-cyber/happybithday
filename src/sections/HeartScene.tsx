import { useEffect, useRef, useState, useMemo, Suspense } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Canvas, useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import { EffectComposer, Bloom } from '@react-three/postprocessing';
import * as THREE from 'three';

gsap.registerPlugin(ScrollTrigger);

// Create heart shape geometry
function createHeartGeometry() {
  const shape = new THREE.Shape();
  const x = 0, y = 0;
  shape.moveTo(x + 0.25, y + 0.25);
  shape.bezierCurveTo(x + 0.25, y + 0.25, x + 0.20, y, x, y);
  shape.bezierCurveTo(x - 0.30, y, x - 0.30, y + 0.35, x - 0.30, y + 0.35);
  shape.bezierCurveTo(x - 0.30, y + 0.55, x - 0.10, y + 0.77, x + 0.25, y + 0.95);
  shape.bezierCurveTo(x + 0.60, y + 0.77, x + 0.80, y + 0.55, x + 0.80, y + 0.35);
  shape.bezierCurveTo(x + 0.80, y + 0.35, x + 0.80, y, x + 0.50, y);
  shape.bezierCurveTo(x + 0.35, y, x + 0.25, y + 0.25, x + 0.25, y + 0.25);

  const geom = new THREE.ExtrudeGeometry(shape, {
    depth: 0.15,
    bevelEnabled: true,
    bevelSegments: 3,
    steps: 2,
    bevelSize: 0.03,
    bevelThickness: 0.03,
  });
  geom.center();
  geom.scale(2.5, 2.5, 2.5);
  return geom;
}

// Sparkle particles
function Sparkles({ count = 30 }: { count?: number }) {
  const groupRef = useRef<THREE.Group>(null);
  const particles = useMemo(() => {
    return Array.from({ length: count }, () => ({
      radius: 1.5 + Math.random() * 1.5,
      speed: 0.3 + Math.random() * 0.5,
      yOffset: (Math.random() - 0.5) * 2,
      phase: Math.random() * Math.PI * 2,
    }));
  }, [count]);

  useFrame(({ clock }) => {
    if (!groupRef.current) return;
    groupRef.current.children.forEach((child, i) => {
      const t = clock.elapsedTime * particles[i].speed + particles[i].phase;
      child.position.x = Math.cos(t) * particles[i].radius;
      child.position.z = Math.sin(t) * particles[i].radius;
      child.position.y = particles[i].yOffset + Math.sin(t * 0.5) * 0.3;
    });
  });

  return (
    <group ref={groupRef}>
      {particles.map((_, i) => (
        <mesh key={i}>
          <sphereGeometry args={[0.02, 8, 8]} />
          <meshBasicMaterial color="#E5D4B8" />
        </mesh>
      ))}
    </group>
  );
}

// Rose petals
function RosePetals({ active }: { active: boolean }) {
  const groupRef = useRef<THREE.Group>(null);
  const petalsRef = useRef<
    {
      mesh: THREE.Mesh;
      velocity: THREE.Vector3;
      rotSpeed: THREE.Vector3;
      life: number;
      maxLife: number;
    }[]
  >([]);

  const petalGeom = useMemo(() => new THREE.PlaneGeometry(0.1, 0.15), []);
  const petalMat = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: '#D4A574',
        side: THREE.DoubleSide,
        transparent: true,
      }),
    []
  );

  useEffect(() => {
    if (!active || !groupRef.current) return;

    const count = window.innerWidth < 768 ? 10 : 25;
    const newPetals: typeof petalsRef.current = [];

    for (let i = 0; i < count; i++) {
      const mesh = new THREE.Mesh(petalGeom, petalMat.clone());
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.random() * Math.PI;
      const speed = 2 + Math.random() * 4;

      mesh.position.set(0, 0, 0);
      groupRef.current.add(mesh);

      newPetals.push({
        mesh,
        velocity: new THREE.Vector3(
          Math.sin(phi) * Math.cos(theta) * speed,
          Math.cos(phi) * speed * 0.5 + 1,
          Math.sin(phi) * Math.sin(theta) * speed
        ),
        rotSpeed: new THREE.Vector3(
          (Math.random() - 0.5) * 3,
          (Math.random() - 0.5) * 3,
          (Math.random() - 0.5) * 3
        ),
        life: 0,
        maxLife: 3 + Math.random() * 2,
      });
    }

    petalsRef.current = newPetals;

    return () => {
      newPetals.forEach((p) => {
        groupRef.current?.remove(p.mesh);
        p.mesh.geometry.dispose();
        (p.mesh.material as THREE.Material).dispose();
      });
    };
  }, [active, petalGeom, petalMat]);

  useFrame((_, delta) => {
    if (!groupRef.current) return;
    petalsRef.current = petalsRef.current.filter((p) => {
      p.life += delta;
      if (p.life > p.maxLife) {
        groupRef.current?.remove(p.mesh);
        return false;
      }

      p.velocity.y -= 0.5 * delta; // gravity
      p.velocity.multiplyScalar(0.98); // air resistance

      p.mesh.position.add(p.velocity.clone().multiplyScalar(delta));
      p.mesh.rotation.x += p.rotSpeed.x * delta;
      p.mesh.rotation.y += p.rotSpeed.y * delta;
      p.mesh.rotation.z += p.rotSpeed.z * delta;

      const progress = p.life / p.maxLife;
      (p.mesh.material as THREE.MeshBasicMaterial).opacity = 1 - progress;

      return true;
    });
  });

  return <group ref={groupRef} />;
}

// Main 3D Heart
function Heart3D({
  isOpen,
  onOpen,
}: {
  isOpen: boolean;
  onOpen: () => void;
}) {
  const frontRef = useRef<THREE.Mesh>(null);
  const backRef = useRef<THREE.Mesh>(null);
  const innerLightRef = useRef<THREE.PointLight>(null);
  const groupRef = useRef<THREE.Group>(null);
  const [showMessage, setShowMessage] = useState(false);
  const [petalsActive, setPetalsActive] = useState(false);
  const [hovered, setHovered] = useState(false);

  const heartGeom = useMemo(() => createHeartGeometry(), []);

  const goldMaterial = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#C8A97E',
        metalness: 0.9,
        roughness: 0.1,
        side: THREE.DoubleSide,
      }),
    []
  );

  // Auto rotation and floating
  useFrame(({ clock }) => {
    if (!groupRef.current) return;
    groupRef.current.rotation.y += 0.005;
    groupRef.current.position.y = Math.sin(clock.elapsedTime * 0.8) * 0.1;
  });

  // Opening animation
  useEffect(() => {
    if (!isOpen) return;

    const tl = gsap.timeline();

    // Front half rotates open
    tl.to(frontRef.current!.rotation, {
      y: Math.PI / 2,
      duration: 1,
      ease: 'power2.out',
    });

    tl.to(
      frontRef.current!.position,
      {
        x: 0.3,
        duration: 1,
        ease: 'power2.out',
      },
      0
    );

    // Inner light intensifies
    tl.to(
      innerLightRef.current!,
      {
        intensity: 2,
        duration: 1,
        ease: 'power2.out',
      },
      0
    );

    // Message appears
    tl.call(() => setShowMessage(true), [], 1);

    // Petals burst
    tl.call(() => setPetalsActive(true), [], 1);

    return () => {
      tl.kill();
    };
  }, [isOpen]);

  // Scale on hover
  useEffect(() => {
    if (isOpen || !groupRef.current) return;
    gsap.to(groupRef.current.scale, {
      x: hovered ? 1.05 : 1,
      y: hovered ? 1.05 : 1,
      z: hovered ? 1.05 : 1,
      duration: 0.3,
    });
  }, [hovered, isOpen]);

  const handleClick = () => {
    if (!isOpen) {
      onOpen();
    }
  };

  return (
    <group ref={groupRef} onClick={handleClick} onPointerOver={() => setHovered(true)} onPointerOut={() => setHovered(false)}>
      {/* Back half */}
      <mesh ref={backRef} geometry={heartGeom} material={goldMaterial} position={[0, 0, -0.075]} />

      {/* Front half */}
      <mesh ref={frontRef} geometry={heartGeom.clone()} material={goldMaterial} position={[0, 0, 0.075]} />

      {/* Inner light */}
      <pointLight ref={innerLightRef} position={[0, 0, 0]} color="#E5D4B8" intensity={0.3} distance={3} />

      {/* "I Love You" message inside */}
      {showMessage && (
        <Html position={[0, 0.2, 0]} center transform>
          <div
            className="font-display text-white text-center whitespace-nowrap select-none"
            style={{
              fontSize: 'clamp(20px, 3vw, 32px)',
              textShadow: '0 0 30px rgba(200, 169, 126, 0.9), 0 0 60px rgba(200, 169, 126, 0.5)',
              animation: 'fadeIn 0.8s ease-out forwards',
            }}
          >
            I Love You
          </div>
        </Html>
      )}

      {/* Sparkles */}
      <Sparkles count={window.innerWidth < 768 ? 15 : 30} />

      {/* Rose petals */}
      <RosePetals active={petalsActive} />
    </group>
  );
}

// 3D Scene wrapper
function HeartCanvas({
  isOpen,
  onOpen,
}: {
  isOpen: boolean;
  onOpen: () => void;
}) {
  const isMobile = typeof window !== 'undefined' && window.innerWidth < 768;

  return (
    <Canvas
      camera={{ position: [0, 0, 5], fov: 50 }}
      style={{ background: 'transparent' }}
      gl={{ antialias: true, alpha: true }}
    >
      <ambientLight intensity={0.3} />
      <directionalLight position={[5, 5, 5]} intensity={1} color="#FFF5E0" />
      <directionalLight position={[-3, -2, 4]} intensity={0.4} color="#C8A97E" />
      <pointLight position={[0, 3, 2]} intensity={0.5} color="#E5D4B8" />

      <Suspense fallback={null}>
        <Heart3D isOpen={isOpen} onOpen={onOpen} />
      </Suspense>

      {!isMobile && (
        <EffectComposer>
          <Bloom intensity={0.4} luminanceThreshold={0.8} luminanceSmoothing={0.9} />
        </EffectComposer>
      )}
    </Canvas>
  );
}

// Main section component
export default function HeartScene() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const canvasContainerRef = useRef<HTMLDivElement>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [showHint, setShowHint] = useState(false);

  useEffect(() => {
    const ctx = gsap.context(() => {
      // Canvas entrance
      gsap.fromTo(
        canvasContainerRef.current,
        { opacity: 0, scale: 0.5 },
        {
          opacity: 1,
          scale: 1,
          duration: 1.5,
          ease: 'expo.out',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 60%',
          },
          onComplete: () => setShowHint(true),
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const handleOpen = () => {
    setIsOpen(true);
    setShowHint(false);
  };

  return (
    <section
      ref={sectionRef}
      className="relative min-h-screen flex flex-col items-center justify-center py-24 md:py-32"
    >
      {/* Title */}
      <h2 className="font-display text-3xl md:text-5xl lg:text-6xl text-text-primary text-center mb-8 px-6">
        My Heart is Yours
      </h2>

      {/* 3D Canvas */}
      <div
        ref={canvasContainerRef}
        className="relative w-full opacity-0"
        style={{ height: 'clamp(300px, 50vh, 500px)' }}
      >
        <HeartCanvas isOpen={isOpen} onOpen={handleOpen} />
      </div>

      {/* Click hint */}
      <div
        className="flex flex-col items-center gap-3 mt-8 transition-opacity duration-300"
        style={{ opacity: showHint ? 1 : 0 }}
      >
        <span className="font-accent text-xs uppercase tracking-[0.15em] text-text-secondary">
          {typeof window !== 'undefined' && window.innerWidth < 768 ? 'Tap the heart' : 'Click the heart'}
        </span>
        <svg
          className="animate-pulse-finger w-5 h-5 text-text-secondary"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.5}
            d="M15 15l-2 5L9 9l11 4-5 2zm0 0l5 5M7.188 2.239l.777 2.897M5.136 7.965l-2.898-.777M13.95 4.05l-2.122 2.122m-5.657 5.656l-2.12 2.122"
          />
        </svg>
      </div>
    </section>
  );
}
