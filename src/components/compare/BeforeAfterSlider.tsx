"use client";

import React, { useState, useRef, useEffect } from "react";
import Image from "next/image";

interface AnalysisResult {
  colors: string[];
  furniture: string[];
  layout: string[];
  style: string;
}

export function BeforeAfterSlider({ originalImage, analysisResult }: { originalImage: string, analysisResult: AnalysisResult }) {
  const [position, setPosition] = useState(50);
  const containerRef = useRef<HTMLDivElement>(null);

  const handleMove = (clientX: number) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = Math.max(0, Math.min(clientX - rect.left, rect.width));
    setPosition((x / rect.width) * 100);
  };

  const onMouseMove = (e: React.MouseEvent) => handleMove(e.clientX);
  const onTouchMove = (e: React.TouchEvent) => handleMove(e.touches[0].clientX);

  return (
    <div 
      ref={containerRef}
      className="relative w-full aspect-video overflow-hidden rounded-sm border border-[#2a2a27] cursor-ew-resize select-none"
      onMouseMove={onMouseMove}
      onTouchMove={onTouchMove}
    >
      {/* Original Image (Left) */}
      <div className="absolute inset-0">
         <img src={originalImage} alt="Original Room" className="w-full h-full object-cover grayscale" />
         <div className="absolute top-4 left-4 bg-white/10 backdrop-blur-md px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-[#f5f5f0] border border-white/10">
            Original Space
         </div>
      </div>

      {/* Redesign Overlay (Right) */}
      <div 
        className="absolute inset-0 overflow-hidden" 
        style={{ clipPath: `inset(0 0 0 ${position}%)` }}
      >
        <div className="w-full h-full bg-[#0a0a0a] flex flex-col p-8 md:p-12">
           <div className="flex items-center justify-between mb-8">
              <span className="text-[#c8b89a] text-xs font-bold uppercase tracking-[.2em] border border-[#c8b89a]/30 px-3 py-1">
                 {analysisResult.style || "VISIONNAIRE REDESIGN"}
              </span>
              <div className="flex gap-2">
                 {analysisResult.colors.map((c, i) => (
                    <div key={i} className="w-4 h-4 rounded-full border border-white/10" style={{ backgroundColor: c }} />
                 ))}
              </div>
           </div>

           <div className="grid grid-cols-2 gap-8 h-full">
              <div className="space-y-6">
                 <h3 className="font-['Playfair_Display'] text-2xl text-[#f5f5f0]">Furniture Selection</h3>
                 <div className="flex flex-wrap gap-2">
                    {analysisResult.furniture.map((f, i) => (
                       <span key={i} className="text-[10px] font-bold uppercase tracking-widest px-2.5 py-1.5 bg-white text-[#0a0a0a] rounded-sm">
                          {f}
                       </span>
                    ))}
                 </div>
              </div>

              <div className="space-y-4">
                 <h3 className="font-['Playfair_Display'] text-xl text-[#f5f5f0]">Layout Strategy</h3>
                 <ul className="space-y-3">
                    {analysisResult.layout.slice(0, 4).map((l, i) => (
                       <li key={i} className="flex gap-3 text-[11px] leading-relaxed text-[#f5f5f0]/60">
                          <span className="text-[#c8b89a] font-mono">0{i+1}</span>
                          <span>{l}</span>
                       </li>
                    ))}
                 </ul>
              </div>
           </div>
        </div>
      </div>

      {/* Divider */}
      <div 
        className="absolute inset-y-0 w-[1px] bg-[#f5f5f0] z-10" 
        style={{ left: `${position}%` }}
      >
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-[#0a0a0a] border border-[#f5f5f0] flex items-center justify-center shadow-2xl">
           <div className="flex gap-1">
              <div className="w-0.5 h-3 bg-[#f5f5f0]/30" />
              <div className="w-0.5 h-3 bg-[#f5f5f0]" />
              <div className="w-0.5 h-3 bg-[#f5f5f0]/30" />
           </div>
        </div>
      </div>
    </div>
  );
}
