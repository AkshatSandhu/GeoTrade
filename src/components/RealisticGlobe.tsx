import React, { useRef, useMemo } from "react";
import { Canvas, useFrame, useLoader } from "@react-three/fiber";
import { OrbitControls, Sphere, Stars, Html } from "@react-three/drei";
import * as THREE from "three";
import { NewsItem } from "@/services/geminiService";
import { cn } from "@/lib/utils";

function GlobeModel({ news, onSelectNews }: { news: NewsItem[], onSelectNews: (news: NewsItem) => void }) {
  const meshRef = useRef<THREE.Mesh>(null);
  
  // Load high-resolution realistic earth textures from a robust, stable CDN
  const [colorMap, bumpMap] = useLoader(THREE.TextureLoader, [
    "https://unpkg.com/three-globe/example/img/earth-blue-marble.jpg",
    "https://unpkg.com/three-globe/example/img/earth-topology.png"
  ]);

  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.rotation.y += 0.001;
    }
  });

  // Convert lat/lon to 3D coordinates
  const markers = useMemo(() => {
    return news.map((item) => {
      const phi = (90 - item.coordinates[0]) * (Math.PI / 180);
      const theta = (item.coordinates[1] + 180) * (Math.PI / 180);
      const radius = 2.02; // Slightly above globe surface
      
      const x = -(radius * Math.sin(phi) * Math.cos(theta));
      const z = (radius * Math.sin(phi) * Math.sin(theta));
      const y = (radius * Math.cos(phi));
      
      return { ...item, position: [x, y, z] as [number, number, number] };
    });
  }, [news]);

  return (
    <group>
      {/* Core Earth Sphere */}
      <Sphere ref={meshRef} args={[2, 64, 64]}>
        <meshStandardMaterial
          map={colorMap}
          bumpMap={bumpMap}
          bumpScale={0.02}
          color="#ffffff"
          emissive="#112244"
          emissiveIntensity={0.5}
          roughness={0.6}
          metalness={0.1}
        />
      </Sphere>
      
      {/* Bright Atmospheric Glow using Additive Blending */}
      <Sphere args={[2.05, 64, 64]}>
        <meshBasicMaterial
          color="#4ea8de"
          transparent
          opacity={0.15}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </Sphere>

      {/* Crisis Markers */}
      {markers.map((marker) => (
        <group key={marker.id} position={marker.position}>
          <mesh onClick={() => onSelectNews(marker)} onPointerOver={(e) => (document.body.style.cursor = 'pointer')} onPointerOut={(e) => (document.body.style.cursor = 'auto')}>
            <sphereGeometry args={[0.05, 16, 16]} />
            <meshBasicMaterial color={marker.sentiment === "negative" ? "#ff4444" : "#10b981"} />
          </mesh>
          
          {marker.sentiment === "negative" && (
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <ringGeometry args={[0.06, 0.08, 32]} />
              <meshBasicMaterial color="#ff4444" transparent opacity={0.6} side={THREE.DoubleSide} />
            </mesh>
          )}

          <Html 
            distanceFactor={12} 
            position={[0, 0.15, 0]} 
            center
            occlude={[meshRef]}
          >
            <div className={cn(
              "pointer-events-none flex flex-col items-center gap-1 whitespace-nowrap rounded-sm px-3 py-1.5 text-[12px] font-black uppercase shadow-2xl transition-all border-2",
              marker.sentiment === "negative" 
                ? "bg-red-600 text-white border-red-400 shadow-red-900/50" 
                : "bg-emerald-600 text-white border-emerald-400 shadow-emerald-900/50"
            )}>
              {marker.country}
            </div>
          </Html>
        </group>
      ))}
    </group>
  );
}

export function RealisticGlobe({ news, onSelectNews }: { news: NewsItem[], onSelectNews: (news: NewsItem) => void }) {
  return (
    <div className="h-full w-full bg-[#05070a]">
      <Canvas camera={{ position: [0, 0, 5], fov: 45 }}>
        <ambientLight intensity={2.0} color="#ffffff" />
        <pointLight position={[10, 10, 10]} intensity={5.0} color="#ffffff" />
        <spotLight position={[-10, 10, 10]} angle={0.2} penumbra={1} intensity={3.0} color="#e0f2fe" />
        <Stars radius={300} depth={60} count={20000} factor={7} saturation={0} fade />
        <React.Suspense fallback={null}>
          <GlobeModel news={news} onSelectNews={onSelectNews} />
        </React.Suspense>
        <OrbitControls 
          enablePan={false} 
          enableZoom={true} 
          minDistance={3} 
          maxDistance={10}
          autoRotate={false}
        />
      </Canvas>
      
      {/* Overlay Legend */}
      <div className="absolute bottom-4 left-4 flex flex-col gap-2 rounded-sm border border-zinc-800 bg-black/60 p-3 backdrop-blur-md">
        <div className="flex items-center gap-2">
          <div className="h-2 w-2 rounded-full bg-red-500 animate-pulse" />
          <span className="text-[10px] font-mono text-zinc-300 uppercase tracking-widest">High Risk Crisis Zone</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="h-2 w-2 rounded-full bg-emerald-500" />
          <span className="text-[10px] font-mono text-zinc-300 uppercase tracking-widest">Growth Catalyst Detected</span>
        </div>
      </div>
    </div>
  );
}
