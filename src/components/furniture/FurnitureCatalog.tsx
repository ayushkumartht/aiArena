"use client";

import React, { useState } from "react";
import { FURNITURE_CATALOG, FurnitureItem } from "@/lib/furniture-data";
import { Search, Info, Box, PlusCircle } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";

const CATEGORIES = ["All", "Sofa", "Chair", "Table", "Bed", "Storage", "Lighting", "Decor", "Plant"];

export function FurnitureCatalog({ onSelect, selectedId }: { onSelect: (item: FurnitureItem) => void, selectedId?: string }) {
  const [search, setSearch] = useState("");
  const [activeTab, setActiveTab] = useState("All");

  const filtered = FURNITURE_CATALOG.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = activeTab === "All" || item.category === activeTab;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="flex flex-col h-full bg-[#fdfdfc] text-[#0a0a0a] border-r border-[#e2e2dd]">
      {/* Header */}
      <div className="p-4 space-y-6">
        <div>
          <h2 className="font-['Playfair_Display'] text-2xl font-bold mb-1 uppercase tracking-tight">Curation</h2>
          <p className="text-[10px] font-mono text-black/30 uppercase tracking-widest">
            {filtered.length} Real 3D Assets Available
          </p>
        </div>

        <div className="relative shadow-sm">
          <Search className="absolute left-3 top-3 w-4 h-4 text-black/10" />
          <Input 
            className="bg-white border-[#e2e2dd] text-[12px] h-10 pl-10 focus-visible:ring-[#c8b89a] rounded-none placeholder:text-black/20"
            placeholder="Search museum-grade models..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <Tabs defaultValue="All" onValueChange={setActiveTab}>
          <ScrollArea className="w-full whitespace-nowrap">
            <TabsList className="bg-transparent border-b border-[#e2e2dd] w-full justify-start rounded-none h-auto p-0 gap-4">
              {CATEGORIES.map(cat => (
                <TabsTrigger 
                  key={cat} 
                  value={cat}
                  className="bg-transparent border-none text-[9px] font-bold uppercase tracking-[.2em] px-0 py-3 data-[state=active]:text-[#c8b89a] data-[state=active]:border-b-2 data-[state=active]:border-[#c8b89a] rounded-none"
                >
                  {cat}
                </TabsTrigger>
              ))}
            </TabsList>
          </ScrollArea>
        </Tabs>
      </div>

      {/* Grid */}
      <ScrollArea className="flex-1 px-4">
        <div className="grid grid-cols-2 gap-3 pb-8">
          {filtered.map((item) => (
            <div 
              key={item.id}
              onClick={() => onSelect(item)}
              className={`group cursor-pointer p-4 border transition-all duration-300 relative ${
                selectedId === item.id 
                  ? 'border-[#c8b89a] bg-white shadow-lg z-10' 
                  : 'border-transparent bg-white hover:border-[#e2e2dd] hover:shadow-sm'
              }`}
            >
              <div className="aspect-square flex items-center justify-center text-4xl mb-4 group-hover:scale-110 transition-transform">
                {item.emoji}
                {item.modelUrl && (
                  <div className="absolute top-2 right-2 bg-[#c8b89a] text-[7px] text-white px-1.5 py-0.5 rounded-full font-bold uppercase">
                    3D
                  </div>
                )}
              </div>
              
              <h3 className="text-[11px] font-bold leading-tight mb-0.5 line-clamp-1 uppercase tracking-tighter">{item.name}</h3>
              <div className="flex items-center justify-between mt-auto">
                 <span className="text-[8px] font-mono text-black/20">{item.width}cm</span>
                 <span className="text-[9px] font-bold text-[#c8b89a]">{item.priceRange}</span>
              </div>
              
              <div className="absolute inset-0 bg-[#c8b89a]/5 opacity-0 group-hover:opacity-100 transition-opacity" />
            </div>
          ))}
        </div>
      </ScrollArea>

      <div className="p-4 border-t border-[#e2e2dd] bg-white">
         <div className="flex items-center gap-3 text-[9px] uppercase font-bold tracking-[.3em] text-[#c8b89a]">
            <PlusCircle className="w-3.5 h-3.5" />
            <span>Studio Assets Ready</span>
         </div>
      </div>
    </div>
  );
}
