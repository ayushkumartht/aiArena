"use client";

import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Send, Bot, User, Sparkles } from "lucide-react";

export function ChatAgent({ onSuggest }: { onSuggest: (recommendation: any) => void }) {
  const [messages, setMessages] = useState([
    { role: "assistant", content: "Hello! I'm your AI Interior Design Assistant. Upload a photo of your room or tell me what style you're looking for, and I'll help you visualize it in 3D." }
  ]);
  const [input, setInput] = useState("");

  const handleSend = () => {
    if (!input.trim()) return;
    
    setMessages([...messages, { role: "user", content: input }]);
    setInput("");

    // Simulate agent processing
    setTimeout(() => {
      setMessages(prev => [...prev, { 
        role: "assistant", 
        content: "I've analyzed your preference for '" + input + "'. Based on your room layout, I recommend a Minimalist Sofa and an Architect Chair. Would you like to place them in your 3D view?" 
      }]);
    }, 1000);
  };

  return (
    <div className="flex flex-col h-full bg-black text-white border-l border-white/10 overflow-hidden shadow-2xl">
      <div className="p-4 border-b border-white/10 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-white flex items-center justify-center text-black">
            <Bot className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-xs font-bold uppercase tracking-widest leading-none mb-1">DESIGN AGENT</h3>
            <div className="flex items-center gap-1.5">
               <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
               <span className="text-[10px] text-white/40 uppercase font-medium">Online</span>
            </div>
          </div>
        </div>
        <Sparkles className="w-4 h-4 text-white/20" />
      </div>

      <ScrollArea className="flex-1 p-4">
        <div className="space-y-6">
          {messages.map((m, i) => (
            <div key={i} className={`flex gap-3 ${m.role === 'user' ? 'flex-row-reverse' : ''}`}>
               <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${m.role === 'user' ? 'bg-white/10' : 'bg-white text-black'}`}>
                  {m.role === 'user' ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
               </div>
               <div className={`max-w-[80%] p-3 rounded-2xl text-[13px] leading-relaxed ${m.role === 'user' ? 'bg-white/5 text-white/80 rounded-tr-none' : 'bg-white/10 text-white rounded-tl-none'}`}>
                  {m.content}
               </div>
            </div>
          ))}
        </div>
      </ScrollArea>

      <div className="p-4 border-t border-white/10 bg-white/[0.02]">
        <div className="relative">
          <Input 
            placeholder="Ask anything about design..." 
            className="bg-white/5 border-white/10 text-white placeholder:text-white/20 pr-12 focus-visible:ring-white h-11 rounded-xl text-sm"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
          />
          <Button 
            size="icon" 
            className="absolute right-1.5 top-1.5 h-8 w-8 bg-white text-black hover:bg-white/90 rounded-lg transition-transform hover:scale-105 active:scale-95"
            onClick={handleSend}
          >
            <Send className="h-4 w-4" />
          </Button>
        </div>
        <p className="mt-4 text-[10px] text-center text-white/20 font-medium uppercase tracking-widest">
           Powered by Agentic AI & 3D Analytics
        </p>
      </div>
    </div>
  );
}
