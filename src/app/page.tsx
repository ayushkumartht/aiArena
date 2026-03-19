"use client";

import React, { useState } from "react";
import { SceneViewer } from "@/components/scene-viewer";
import { FurnitureCatalog } from "@/components/furniture/FurnitureCatalog";
import { ARIAChat } from "@/components/chat/ARIAChat";
import { BeforeAfterSlider } from "@/components/compare/BeforeAfterSlider";
import { MoodboardGrid } from "@/components/moodboard/MoodboardGrid";
import { Button } from "@/components/ui/button";
import { 
  Upload, 
  ChevronLeft,
  ChevronRight,
  Zap,
  LayoutGrid,
  Maximize2
} from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default function Home() {
  const [items, setItems] = useState<any[]>([]);
  const [leftOpen, setLeftOpen] = useState(true);
  const [rightOpen, setRightOpen] = useState(true);
  const [view, setView] = useState("3d");
  const [analysisResult, setAnalysisResult] = useState<any>(null);
  const [originalImage, setOriginalImage] = useState<string | null>(null);
  const [moodboards, setMoodboards] = useState<any[]>([]);
  const [scanning, setScanning] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const addItem = (catalogItem: any) => {
    const id = Math.random().toString(36).substr(2, 9);
    const newItem = {
      ...catalogItem,
      id,
      position: [0, 0, 0], // Start at origin on floor
      rotation: [0, 0, 0],
      dimensions: [catalogItem.width/100, catalogItem.height/100, catalogItem.depth/100],
      modelUrl: catalogItem.modelUrl
    };
    setItems([...items, newItem]);
    setSelectedId(id); // Auto-select new item
  };

  const updateItem = (id: string, updates: any) => {
    setItems(items.map(item => item.id === id ? { ...item, ...updates } : item));
  };

  const handleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setScanning(true);
      const reader = new FileReader();
      reader.onload = async (event) => {
        const base64 = event.target?.result as string;
        setOriginalImage(base64);
        
        setTimeout(async () => {
          const res = await fetch("/api/analyze", {
            method: "POST",
            body: JSON.stringify({ image: base64, preferences: {} })
          });
          const data = await res.json();
          setAnalysisResult(data);
          
          const mbRes = await fetch("/api/moodboard", {
            method: "POST",
            body: JSON.stringify({ styles: [data.style || "Minimalist"] })
          });
          const mbData = await mbRes.json();
          setMoodboards(mbData.boards);
          
          setScanning(false);
          setView("compare");
        }, 2500);
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="flex flex-col h-screen bg-[#f5f5f0] text-[#0a0a0a]">
      {/* Premium Header */}
      <header className="h-16 border-b border-[#e2e2dd] flex items-center justify-between px-8 shrink-0 z-30 bg-white/80 backdrop-blur-md">
        <div className="flex items-center gap-12">
          <div className="flex items-center gap-3">
             <div className="w-8 h-8 bg-[#0a0a0a] flex items-center justify-center">
                <div className="w-4 h-4 border-2 border-[#c8b89a] rotate-45" />
             </div>
             <h1 className="text-xl font-bold uppercase tracking-[.4em] font-playfair text-[#0a0a0a]">VISIONNAIRE</h1>
          </div>
          
          <Tabs value={view} onValueChange={setView} className="hidden md:block">
            <TabsList className="bg-transparent border-none gap-8">
              <TabsTrigger value="3d" className="bg-transparent border-none p-0 text-[10px] font-bold uppercase tracking-widest text-black/30 data-[state=active]:text-[#0a0a0a] data-[state=active]:border-b-2 data-[state=active]:border-[#c8b89a] shadow-none rounded-none">Studio</TabsTrigger>
              <TabsTrigger value="compare" className="bg-transparent border-none p-0 text-[10px] font-bold uppercase tracking-widest text-black/30 data-[state=active]:text-[#0a0a0a] data-[state=active]:border-b-2 data-[state=active]:border-[#c8b89a] shadow-none rounded-none">Comparison</TabsTrigger>
              <TabsTrigger value="moodboards" className="bg-transparent border-none p-0 text-[10px] font-bold uppercase tracking-widest text-black/30 data-[state=active]:text-[#0a0a0a] data-[state=active]:border-b-2 data-[state=active]:border-[#c8b89a] shadow-none rounded-none">Strategies</TabsTrigger>
            </TabsList>
          </Tabs>
        </div>

        <div className="flex items-center gap-4">
          <label className="cursor-pointer">
            <input type="file" className="hidden" onChange={handleUpload} accept="image/*" />
            <div className="flex items-center gap-2 px-6 py-2 bg-[#0a0a0a] text-white hover:bg-[#c8b89a] transition-all text-[11px] font-bold uppercase tracking-widest">
               <Upload className="w-4 h-4" />
               Architectural Scan
            </div>
          </label>
        </div>
      </header>

      {/* Main Experience */}
      <div className="flex flex-1 overflow-hidden relative">
        
        <aside className={`${leftOpen ? 'w-[320px]' : 'w-0'} transition-all duration-500 overflow-hidden border-r border-[#e2e2dd]`}>
          <FurnitureCatalog onSelect={addItem} />
        </aside>

        <main className="flex-1 relative bg-[#f5f5f0] p-6">
          <div className="w-full h-full relative border border-[#e2e2dd] bg-white overflow-hidden shadow-inner">
            {scanning && (
              <div className="absolute inset-0 z-50 bg-white/95 backdrop-blur-sm flex flex-col items-center justify-center">
                 <div className="w-64 h-0.5 bg-black/5 mb-8 relative overflow-hidden">
                    <div className="absolute inset-0 bg-[#c8b89a] animate-[slide_2s_infinite]" />
                 </div>
                 <h3 className="text-xl font-bold uppercase tracking-[.4em] font-playfair mb-2">Analyzing Geometry</h3>
                 <p className="text-[10px] font-mono text-[#c8b89a] uppercase tracking-widest animate-pulse italic">Converting image to architectural voxels...</p>
                 
                 <div className="absolute bottom-12 flex gap-8">
                    <div className="flex flex-col items-center">
                       <span className="text-[10px] font-bold text-black/20">XYZ</span>
                       <span className="text-[10px] font-mono">0.001ms</span>
                    </div>
                    <div className="flex flex-col items-center">
                       <span className="text-[10px] font-bold text-black/20">LUM</span>
                       <span className="text-[10px] font-mono">ACTIVE</span>
                    </div>
                 </div>
              </div>
            )}
            
            {view === "3d" && (
              <SceneViewer 
                items={items} 
                onUpdateItem={updateItem} 
                selectedId={selectedId}
                onSetSelectedId={setSelectedId}
              />
            )}
            
            {view === "compare" && originalImage && analysisResult && (
              <div className="p-12 h-full overflow-y-auto bg-white">
                <BeforeAfterSlider originalImage={originalImage} analysisResult={analysisResult} />
              </div>
            )}

            {view === "moodboards" && (
              <div className="p-12 h-full overflow-y-auto bg-white">
                <MoodboardGrid boards={moodboards} />
              </div>
            )}

            <div className="absolute top-6 left-6 flex gap-4">
               <button onClick={() => setLeftOpen(!leftOpen)} className="w-10 h-10 flex items-center justify-center border border-[#e2e2dd] bg-white hover:border-[#c8b89a] text-black/20 hover:text-[#c8b89a] transition-all shadow-sm">
                  <LayoutGrid className="w-4 h-4" />
               </button>
            </div>
          </div>
        </main>

        <aside className={`${rightOpen ? 'w-[400px]' : 'w-0'} transition-all duration-500 overflow-hidden`}>
          <ARIAChat imageBase64={originalImage || undefined} onSuggest={() => {}} />
        </aside>

        <button 
           onClick={() => setRightOpen(!rightOpen)}
           className="absolute right-0 top-1/2 -translate-y-1/2 z-40 w-6 h-12 bg-[#0a0a0a] text-white flex items-center justify-center hover:bg-[#c8b89a] transition-all"
        >
          {rightOpen ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
        </button>

      </div>

      <footer className="h-10 border-t border-[#e2e2dd] bg-white flex items-center justify-between px-8">
        <div className="flex items-center gap-6">
           <span className="text-[9px] font-mono text-black/20 uppercase tracking-widest">Architectural v2.0-Light</span>
           <div className="flex items-center gap-1.5">
              <div className="w-1.5 h-1.5 rounded-full bg-[#c8b89a]" />
              <span className="text-[9px] font-mono text-[#c8b89a] uppercase tracking-widest tracking-[.1em]">Atmosphere Synchronized</span>
           </div>
        </div>
        
        <div className="flex items-center gap-4 text-black/10 text-[9px] font-bold uppercase tracking-[.25em]">
           <span>Studio Render Engine High-Fidelity</span>
           <Zap className="w-3 h-3" />
        </div>
      </footer>
    </div>
  );
}
