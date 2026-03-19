"use client";

import React, { useState, useRef, useEffect } from "react";
import { Send, Sparkles, Bot, User, MessageCircle } from "lucide-react";
import ReactMarkdown from "react-markdown";

interface Message {
  role: "user" | "assistant";
  content: string;
}

const QUICK_PROMPTS = [
  "Optimize light flow",
  "Nordic layout tips",
  "Natural material palette",
  "Calm workspace ideas"
];

export function ARIAChat({ onSuggest, imageBase64 }: { onSuggest: (rec: any) => void, imageBase64?: string }) {
  const [messages, setMessages] = useState<Message[]>([
    { role: "assistant", content: "I am ARIA. Your architectural intelligence partner. How shall we illuminate your vision today?" }
  ]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isTyping]);

  const handleSend = async (content: string) => {
    if (!content.trim()) return;
    
    const userMsg: Message = { role: "user", content };
    setMessages(prev => [...prev, userMsg]);
    setInput("");
    setIsTyping(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: [...messages, userMsg],
          imageBase64: imageBase64
        })
      });

      const reader = response.body?.getReader();
      if (!reader) throw new Error("No response reader");

      let assistantMsg = "";
      setMessages(prev => [...prev, { role: "assistant", content: "" }]);

      const decoder = new TextDecoder();
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        
        const chunk = new TextDecoder().decode(value);
        assistantMsg += chunk;
        
        setMessages(prev => {
          const last = prev[prev.length - 1];
          return [...prev.slice(0, -1), { ...last, content: assistantMsg }];
        });
      }
    } catch (error) {
       console.error(error);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-[#fdfdfc] border-l border-[#e2e2dd] text-[#0a0a0a]">
      {/* Header */}
      <div className="p-6 border-b border-[#e2e2dd] flex items-center justify-between bg-white">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-[#c8b89a] flex items-center justify-center">
             <Bot className="w-6 h-6 text-white" />
          </div>
          <div>
             <h3 className="font-['Playfair_Display'] text-lg font-bold uppercase tracking-tight">ARIA AGENT</h3>
             <span className="text-[10px] font-mono text-[#c8b89a] uppercase tracking-widest flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-[#c8b89a] animate-pulse" />
                Live Atmosphere
             </span>
          </div>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-6 space-y-8 scroll-smooth" ref={scrollRef}>
        {messages.map((m, i) => (
          <div key={i} className={`flex gap-4 ${m.role === 'user' ? 'flex-row-reverse' : ''}`}>
             <div className={`w-8 h-8 flex items-center justify-center shrink-0 border ${m.role === 'user' ? 'border-black/10 text-black/20' : 'border-[#c8b89a]/30 text-[#c8b89a]'}`}>
                {m.role === 'user' ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
             </div>
             <div className={`max-w-[85%] text-[13px] leading-relaxed ${m.role === 'user' ? 'text-black/40 text-right' : 'text-black/80'}`}>
                <div className="markdown-aria">
                  <ReactMarkdown>{m.content}</ReactMarkdown>
                </div>
             </div>
          </div>
        ))}
        {isTyping && (
          <div className="flex gap-4">
             <div className="w-8 h-8 flex items-center justify-center border border-[#c8b89a]/30">
                <Bot className="w-4 h-4 text-[#c8b89a]" />
             </div>
             <div className="flex gap-1 items-center h-8">
                <div className="w-1 h-1 bg-[#c8b89a] animate-bounce" />
                <div className="w-1 h-1 bg-[#c8b89a] animate-bounce [animation-delay:0.2s]" />
                <div className="w-1 h-1 bg-[#c8b89a] animate-bounce [animation-delay:0.4s]" />
             </div>
          </div>
        )}
      </div>

      {/* Input Section */}
      <div className="p-6 bg-white border-t border-[#e2e2dd]">
        <div className="flex flex-wrap gap-2 mb-4">
           {QUICK_PROMPTS.map((p, i) => (
             <button 
               key={i} 
               onClick={() => handleSend(p)}
               className="text-[9px] font-bold uppercase tracking-widest px-3 py-1.5 border border-[#e2e2dd] hover:border-[#c8b89a] hover:text-[#c8b89a] transition-all bg-white"
             >
               {p}
             </button>
           ))}
        </div>
        
        <div className="relative">
          <input 
            className="w-full bg-[#fdfdfc] border border-[#e2e2dd] text-[13px] pl-4 pr-12 py-3 focus:outline-none focus:border-[#c8b89a] transition-all font-sans"
            placeholder="Search architectural wisdom..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend(input)}
          />
          <button 
            className="absolute right-2 top-1.5 h-8 w-8 bg-[#0a0a0a] flex items-center justify-center hover:bg-[#c8b89a] transition-all"
            onClick={() => handleSend(input)}
          >
             <Send className="w-4 h-4 text-white" />
          </button>
        </div>
      </div>
    </div>
  );
}
