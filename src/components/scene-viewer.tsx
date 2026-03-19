"use client";

import React, { Suspense, useState, useRef, useEffect } from "react";
import { Canvas } from "@react-three/fiber";
import { 
  OrbitControls, 
  TransformControls, 
  ContactShadows, 
  Environment, 
  useGLTF, 
  Grid,
  PerspectiveCamera,
  BakeShadows
} from "@react-three/drei";
import * as THREE from "three";

function Model({ url, position, rotation, scale, onSelect, isSelected, itemId }: any) {
  const { scene } = useGLTF(url) as any;
  const groupRef = useRef<THREE.Group>(null);
  const clonedScene = React.useMemo(() => scene.clone(), [scene]);
  
  useEffect(() => {
    if (isSelected && groupRef.current) {
      onSelect(groupRef.current, itemId);
    }
  }, [isSelected, itemId, onSelect]);

  return (
    <group 
      ref={groupRef}
      position={position} 
      rotation={rotation} 
      scale={scale} 
      onClick={(e) => {
        e.stopPropagation();
        onSelect(groupRef.current, itemId);
      }}
    >
      <primitive object={clonedScene} />
      {isSelected && (
        <mesh>
          <boxGeometry args={[1.2, 1.2, 1.2]} />
          <meshBasicMaterial color="#c8b89a" wireframe transparent opacity={0.3} />
        </mesh>
      )}
    </group>
  );
}

const LoadingFallback = () => (
  <mesh>
    <boxGeometry args={[0.5, 0.5, 0.5]} />
    <meshStandardMaterial color="#c8b89a" wireframe animate-pulse />
  </mesh>
);

function Room() {
  return (
    <group>
      {/* Floor - Light Oak Wood */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]} receiveShadow>
        <planeGeometry args={[25, 25]} />
        <meshStandardMaterial 
          color="#e0dccf" 
          roughness={0.6} 
          metalness={0.1} 
        />
      </mesh>
      
      {/* Dynamic Grid */}
      <Grid 
        position={[0, -0.005, 0]}
        infiniteGrid 
        fadeDistance={40} 
        sectionColor="#c8b89a" 
        cellColor="#e5e2d7" 
        sectionThickness={1.2} 
        cellThickness={0.6} 
      />

      {/* Gallery Walls - Off White */}
      <mesh position={[0, 2.5, -6]} receiveShadow>
        <boxGeometry args={[12, 5, 0.2]} />
        <meshStandardMaterial color="#f0f0eb" />
      </mesh>
      <mesh position={[-6, 2.5, 0]} rotation={[0, Math.PI / 2, 0]} receiveShadow>
        <boxGeometry args={[12, 5, 0.2]} />
        <meshStandardMaterial color="#f0f0eb" />
      </mesh>

      {/* Premium Detailing */}
      <mesh position={[0, 5, -5.9]} receiveShadow>
         <boxGeometry args={[12, 0.2, 0.1]} />
         <meshStandardMaterial color="#c8b89a" />
      </mesh>
    </group>
  );
}

export interface SceneViewerProps {
  items: any[];
  onUpdateItem: (id: string, updates: any) => void;
  selectedId: string | null;
  onSetSelectedId: (id: string | null) => void;
}

export function SceneViewer({ 
  items, 
  onUpdateItem, 
  selectedId, 
  onSetSelectedId 
}: SceneViewerProps) {
  const [selectedObject, setSelectedObject] = useState<THREE.Object3D | null>(null);
  const [mode, setMode] = useState<"translate" | "rotate" | "scale">("translate");
  const [lightIntensity, setLightIntensity] = useState(1);
  const [lightsEnabled, setLightsEnabled] = useState(true);

  const handleSelect = (obj: THREE.Object3D, id: string) => {
    setSelectedObject(obj);
    onSetSelectedId(id);
  };

  return (
    <div className="w-full h-full relative bg-[#f5f5f0]">
      <Canvas shadows camera={{ position: [10, 10, 10], fov: 35 }}>
        <PerspectiveCamera makeDefault position={[12, 12, 12]} />
        
        <ambientLight intensity={lightIntensity * 0.6} />
        {lightsEnabled && (
          <>
            <spotLight 
              position={[10, 15, 10]} 
              angle={0.25} 
              penumbra={1} 
              intensity={lightIntensity * 100} 
              castShadow 
              shadow-mapSize={[1024, 1024]}
            />
            <directionalLight 
              position={[-5, 5, 5]} 
              intensity={lightIntensity * 1.5} 
              castShadow
            />
          </>
        )}
        
        <Suspense fallback={<mesh><boxGeometry /><meshStandardMaterial color="#c8b89a" /></mesh>}>
          <Room />
          {items.map((item) => (
            <Suspense key={item.id} fallback={<LoadingFallback />}>
              <Model 
                url={item.modelUrl || "https://market-assets.fra1.cdn.digitaloceanspaces.com/market-assets/models/box/model.gltf"} 
                position={item.position}
                rotation={item.rotation}
                scale={item.id === "local-bottle" ? [1, 1, 1] : [0.015, 0.015, 0.015]} 
                isSelected={selectedId === item.id}
                itemId={item.id}
                onSelect={handleSelect}
              />
            </Suspense>
          ))}
          
          {selectedObject && (
            <TransformControls 
              object={selectedObject} 
              mode={mode}
              onMouseUp={() => {
                if (selectedObject) {
                  onUpdateItem(selectedId!, {
                    position: [selectedObject.position.x, selectedObject.position.y, selectedObject.position.z],
                    rotation: [selectedObject.rotation.x, selectedObject.rotation.y, selectedObject.rotation.z]
                  });
                }
              }}
            />
          )}
          
          <ContactShadows resolution={1024} scale={30} blur={2} opacity={0.4} far={15} color="#444444" />
          <Environment preset="apartment" />
        </Suspense>

        <OrbitControls 
          makeDefault 
          enabled={!selectedObject}
          minPolarAngle={0} 
          maxPolarAngle={Math.PI / 2.1} 
        />
        <BakeShadows />
      </Canvas>

      {/* Clear Selection Background */}
      <div 
        className="absolute inset-0 z-0" 
        onClick={() => { setSelectedObject(null); onSetSelectedId(null); }}
      />

      {/* Control Navigation & Property Inspector */}
      <div className="absolute top-6 right-6 flex flex-col gap-4 w-64">
         {/* Transform Modes */}
         <div className="flex border border-[#e2e2dd] bg-white/80 backdrop-blur-md">
            {["translate", "rotate", "scale"].map((m) => (
               <button 
                 key={m}
                 onClick={() => setMode(m as any)}
                 className={`flex-1 h-10 flex items-center justify-center transition-all border-r last:border-r-0 border-[#e2e2dd] ${
                   mode === m ? 'bg-[#0a0a0a] text-white' : 'text-black/40 hover:bg-black/5'
                 }`}
               >
                  <span className="text-[9px] font-bold uppercase tracking-widest">{m}</span>
               </button>
            ))}
         </div>

         {/* Property Inspector */}
         {selectedObject && (
           <div className="p-4 border border-[#e2e2dd] bg-white/90 backdrop-blur-xl shadow-2xl animate-in fade-in slide-in-from-right-4 duration-300">
             <div className="flex items-center justify-between mb-4 border-b border-[#e2e2dd] pb-2">
               <h4 className="text-[10px] font-bold uppercase tracking-widest">Transform Logic</h4>
               <span className="text-[8px] font-mono text-[#c8b89a]">ID: {selectedId?.slice(0, 6)}</span>
             </div>
             
             <div className="space-y-3">
               <div className="grid grid-cols-3 gap-2">
                 {["X", "Y", "Z"].map((axis, i) => (
                   <div key={axis} className="space-y-1">
                     <label className="text-[8px] text-black/30 font-bold">{axis}</label>
                     <div className="text-[10px] font-mono bg-black/5 px-2 py-1 border border-black/5">
                        {(selectedObject.position as any)[axis.toLowerCase()].toFixed(2)}
                     </div>
                   </div>
                 ))}
               </div>
               
               <div className="pt-2 border-t border-black/5">
                 <div className="flex items-center justify-between text-[8px] font-bold text-black/40 uppercase mb-2">
                    <span>Rotation Engine</span>
                    <span>{((selectedObject.rotation.y * 180) / Math.PI).toFixed(1)}°</span>
                 </div>
                 <div className="h-1 bg-black/5 relative">
                    <div 
                      className="absolute inset-y-0 left-0 bg-[#c8b89a]" 
                      style={{ width: `${((selectedObject.rotation.y % (Math.PI * 2)) / (Math.PI * 2)) * 100}%` }}
                    />
                 </div>
               </div>
             </div>
           </div>
         )}

         {/* Studio Environment Controls */}
         <div className="p-4 border border-[#e2e2dd] bg-white/80 backdrop-blur-md flex flex-col gap-4">
            <div className="flex items-center justify-between gap-4">
              <span className="text-[9px] font-bold uppercase tracking-widest">Atmosphere Sync</span>
              <button 
                onClick={() => setLightsEnabled(!lightsEnabled)}
                className={`w-8 h-4 rounded-full transition-all relative ${lightsEnabled ? 'bg-[#c8b89a]' : 'bg-black/10'}`}
              >
                 <div className={`absolute top-0.5 w-3 h-3 bg-white rounded-full transition-all ${lightsEnabled ? 'right-0.5' : 'left-0.5'}`} />
              </button>
            </div>
            <div className="flex flex-col gap-2">
               <div className="flex justify-between items-center">
                 <span className="text-[9px] font-bold uppercase tracking-widest text-black/40">Radiance</span>
                 <span className="text-[9px] font-mono text-[#c8b89a]">{Math.round(lightIntensity * 100)}%</span>
               </div>
               <input 
                 type="range" 
                 min="0" 
                 max="2" 
                 step="0.1" 
                 value={lightIntensity} 
                 onChange={(e) => setLightIntensity(parseFloat(e.target.value))}
                 className="w-full accent-[#c8b89a] h-1 bg-black/5 appearance-none cursor-pointer"
               />
            </div>
         </div>

         {/* Scene Tree */}
         <div className="p-4 border border-[#e2e2dd] bg-white/80 backdrop-blur-md">
            <h4 className="text-[9px] font-bold uppercase tracking-widest mb-3 border-b border-black/5 pb-2">Active Entities</h4>
            <div className="space-y-1.5 max-h-32 overflow-y-auto">
              {items.map((item) => (
                <div 
                  key={item.id}
                  onClick={() => onSetSelectedId(item.id)}
                  className={`flex items-center justify-between px-2 py-1.5 text-[9px] font-mono cursor-pointer transition-all ${
                    selectedId === item.id ? 'bg-[#c8b89a] text-white' : 'text-black/60 hover:bg-black/5'
                  }`}
                >
                  <span className="truncate w-32">{item.name}</span>
                  <div className="flex gap-2">
                     <span className="text-[7px] border px-1 opacity-50">3D</span>
                  </div>
                </div>
              ))}
              {items.length === 0 && (
                <div className="text-[8px] text-black/20 italic text-center py-2">No active entities</div>
              )}
            </div>
         </div>
      </div>

      <div className="absolute bottom-6 left-6">
         <div className="flex items-center gap-3 px-4 py-2 border border-[#e2e2dd] bg-white/80 backdrop-blur-md">
            <div className="w-2 h-2 rounded-full bg-[#c8b89a] animate-pulse" />
            <span className="text-[9px] font-bold uppercase tracking-[.4em]">Studio Atmosphere: Radiant</span>
         </div>
      </div>

      <div className="absolute bottom-6 right-6 flex flex-col items-end gap-2 text-[8px] font-mono text-black/20 uppercase tracking-widest">
         <div className="flex items-center gap-2">
            <span>Vertex Count: {(items.length * 1250).toLocaleString()}</span>
            <div className="w-1 h-1 bg-black/10 rounded-full" />
            <span>Draw Calls: {12 + items.length}</span>
         </div>
         <div className="flex items-center gap-2">
            <span>Buffer Usage: {(items.length * 2.4).toFixed(1)}MB</span>
            <div className="w-1 h-1 bg-black/10 rounded-full" />
            <span>Latency: 0.04ms</span>
         </div>
      </div>
    </div>
  );
}
