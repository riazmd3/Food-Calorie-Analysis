import { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Text } from '@react-three/drei';
import * as THREE from 'three';

interface NutrientVisualization3DProps {
  protein: number;
  fat: number;
  carbs: number;
}

function NutrientDonut({ protein, fat, carbs }: NutrientVisualization3DProps) {
  const groupRef = useRef<THREE.Group>(null);

  useFrame(() => {
    if (groupRef.current) {
      groupRef.current.rotation.y += 0.005;
    }
  });

  const total = protein + fat + carbs;
  const proteinAngle = (protein / total) * Math.PI * 2;
  const fatAngle = (fat / total) * Math.PI * 2;
  const carbsAngle = (carbs / total) * Math.PI * 2;

  return (
    <group ref={groupRef}>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[2, 0.6, 16, 100, proteinAngle]} />
        <meshStandardMaterial color="#a855f7" emissive="#a855f7" emissiveIntensity={0.5} />
      </mesh>

      <mesh rotation={[Math.PI / 2, 0, proteinAngle]}>
        <torusGeometry args={[2, 0.6, 16, 100, fatAngle]} />
        <meshStandardMaterial color="#f59e0b" emissive="#f59e0b" emissiveIntensity={0.5} />
      </mesh>

      <mesh rotation={[Math.PI / 2, 0, proteinAngle + fatAngle]}>
        <torusGeometry args={[2, 0.6, 16, 100, carbsAngle]} />
        <meshStandardMaterial color="#10b981" emissive="#10b981" emissiveIntensity={0.5} />
      </mesh>

      <pointLight position={[0, 0, 3]} intensity={1} color="#ffffff" />
      <pointLight position={[3, 0, 0]} intensity={0.5} color="#a855f7" />
      <pointLight position={[-3, 0, 0]} intensity={0.5} color="#f59e0b" />
    </group>
  );
}

export default function NutrientVisualization3D({ protein, fat, carbs }: NutrientVisualization3DProps) {
  return (
    <div className="w-full h-64 rounded-2xl overflow-hidden bg-gradient-to-br from-purple-950 to-pink-950">
      <Canvas camera={{ position: [0, 0, 8], fov: 50 }}>
        <ambientLight intensity={0.5} />
        <NutrientDonut protein={protein} fat={fat} carbs={carbs} />
        <OrbitControls enableZoom={false} enablePan={false} />
      </Canvas>
    </div>
  );
}
