"use client";

import React, { useRef } from "react";
import html2canvas from "html2canvas";
import { Download, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";

export interface MoodboardCard {
  name: string;
  palette: string[];
  furniture: string[];
  mood: string;
  emoji: string;
  description: string;
}

export function MoodboardGrid({ boards }: { boards: MoodboardCard[] }) {
  const gridRef = useRef<HTMLDivElement>(null);

  const exportAsPng = async () => {
    if (!gridRef.current) return;
    const canvas = await html2canvas(gridRef.current, {
      backgroundColor: "#0a0a0a",
      scale: 2,
    });
    const link = document.createElement("a");
    link.download = "visionnaire-moodboard.png";
    link.href = canvas.toDataURL("image/png");
    link.click();
  };

  if (!boards || boards.length === 0) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {[...Array(6)].map((_, i) => (
          <div key={i} className="aspect-[4/5] bg-white/[0.02] border border-[#2a2a27] animate-pulse rounded-sm" />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
         <h2 className="font-['Playfair_Display'] text-3xl text-[#f5f5f0]">Curated Moodboards</h2>
         <Button 
           variant="outline" 
           size="sm" 
           onClick={exportAsPng}
           className="bg-white text-[#0a0a0a] hover:bg-[#c8b89a] border-none text-[10px] font-bold uppercase tracking-widest gap-2"
         >
           <Download className="w-3.5 h-3.5" />
           Export Strategy
         </Button>
      </div>

      <div ref={gridRef} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 bg-[#0a0a0a] p-4">
        {boards.map((board, i) => (
          <div 
            key={i} 
            className="group relative flex flex-col p-6 border border-[#2a2a27] hover:border-[#c8b89a] bg-[#0a0a0a] transition-all duration-500 rounded-sm"
          >
            <div className="text-4xl mb-6 text-center select-none">{board.emoji}</div>
            
            <h3 className="font-['Playfair_Display'] text-xl text-[#f5f5f0] mb-1 font-bold">
              {board.name}
            </h3>
            <p className="text-[10px] font-bold text-[#c8b89a] uppercase tracking-[.25em] mb-4">
              {board.mood}
            </p>

            <div className="flex gap-2 mb-6">
              {board.palette.map((color, i) => (
                <div 
                  key={i} 
                  className="w-10 h-10 border border-white/10" 
                  style={{ backgroundColor: color }} 
                />
              ))}
            </div>

            <div className="flex flex-wrap gap-1.5 mb-6">
              {board.furniture.map((item, i) => (
                <span key={i} className="text-[9px] font-mono text-[#f5f5f0]/40 border border-[#2a2a27] px-2 py-0.5 uppercase">
                  {item}
                </span>
              ))}
            </div>

            <p className="text-[12px] leading-relaxed text-[#f5f5f0]/60 line-clamp-2">
              {board.description}
            </p>

            <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
               <Sparkles className="w-4 h-4 text-[#c8b89a]" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
