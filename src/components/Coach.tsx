import React, { useState, useRef, useEffect } from "react";
import { ChatMessage, CarbonLog } from "../types";
import { 
  Send, Sparkles, MessageSquare, ShieldCheck, Zap, 
  HelpCircle, ArrowRight, AlertCircle, RefreshCw, RefreshCcw 
} from "lucide-react";

interface CoachProps {
  chatHistory: ChatMessage[];
  onSendMessage: (text: string) => Promise<void>;
  isSendingMessage: boolean;
  logs: CarbonLog[];
}

export default function Coach({
  chatHistory,
  onSendMessage,
  isSendingMessage,
  logs,
}: CoachProps) {
  const [inputText, setInputText] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const quickPrompts = [
    "Easiest ways to cut transport emissions?",
    "How does diet change affect individual carbon index?",
    "Simple steps to begin home composting?",
    "Why are methane emissions worse than CO2?"
  ];

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || isSendingMessage) return;
    const txt = inputText;
    setInputText("");
    await onSendMessage(txt);
  };

  const handlePromptClick = async (prompt: string) => {
    if (isSendingMessage) return;
    await onSendMessage(prompt);
  };

  // Scroll to bottom helper
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatHistory, isSendingMessage]);

  // Clean local tokenizer to map markdown to beautiful Tailwind elements
  const renderMarkdownMessage = (text: string) => {
    const lines = text.split("\n");
    return lines.map((line, lineIdx) => {
      let trimmed = line.trim();
      
      // Headers
      if (trimmed.startsWith("###")) {
        return <h4 key={lineIdx} className="font-sans text-xs font-bold text-slate-800 mt-3 mb-1.5">{trimmed.replace("###", "").trim()}</h4>;
      }
      if (trimmed.startsWith("##")) {
        return <h3 key={lineIdx} className="font-sans text-sm font-bold text-slate-900 mt-4 mb-2">{trimmed.replace("##", "").trim()}</h3>;
      }
      
      // Bullet points
      if (trimmed.startsWith("-") || trimmed.startsWith("*")) {
        const content = trimmed.substring(1).trim();
        return (
          <li key={lineIdx} className="ml-4 list-disc text-xs text-slate-600 leading-relaxed mt-1 list-inside">
            {parseBoldItalic(content)}
          </li>
        );
      }

      // Numerics list
      if (/^\d+\./.test(trimmed)) {
        const match = trimmed.match(/^(\d+)\.(.*)/);
        if (match) {
          return (
            <div key={lineIdx} className="flex gap-2 text-xs text-slate-600 leading-relaxed mt-1.5 ml-1">
              <span className="font-mono font-bold text-emerald-700">{match[1]}.</span>
              <span className="flex-1">{parseBoldItalic(match[2].trim())}</span>
            </div>
          );
        }
      }

      // Regular lines
      return trimmed === "" ? (
        <div key={lineIdx} className="h-2" />
      ) : (
        <p key={lineIdx} className="text-xs text-slate-600 leading-relaxed mt-1">
          {parseBoldItalic(trimmed)}
        </p>
      );
    });
  };

  // Safe inner bold parser: replaces **text** with real <strong> tags
  const parseBoldItalic = (text: string) => {
    const parts = text.split(/(\*\*.*?\*\*)/);
    return parts.map((part, idx) => {
      if (part.startsWith("**") && part.endsWith("**")) {
        return <strong key={idx} className="font-bold text-slate-800">{part.slice(2, -2)}</strong>;
      }
      // Check italics *text*
      const partsItalic = part.split(/(\*.*?\*)/);
      if (partsItalic.length > 1) {
        return partsItalic.map((sub, sIdx) => {
          if (sub.startsWith("*") && sub.endsWith("*")) {
            return <em key={sIdx} className="italic text-slate-700">{sub.slice(1, -1)}</em>;
          }
          return sub;
        });
      }
      return part;
    });
  };

  return (
    <div id="coach-view" className="grid grid-cols-1 lg:grid-cols-4 gap-8 h-[calc(100vh-14rem)] min-h-[500px]">
      
      {/* Side Quick Prompt Chips / Info bar */}
      <div className="lg:col-span-1 rounded-2xl border border-slate-100 bg-white p-5 space-y-6 flex flex-col justify-between shadow-xs">
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-lg bg-emerald-50 flex items-center justify-center text-emerald-600">
              <Sparkles className="h-4.5 w-4.5" />
            </div>
            <div>
              <h3 className="font-sans text-xs font-bold text-slate-800">Coach Companion</h3>
              <p className="text-[10px] text-slate-400">Carbon & Eco-insights</p>
            </div>
          </div>

          <p className="text-[11px] text-slate-500 leading-relaxed">
            GreenCoach holds full-stack context of your logged footprint data dynamically to recommend targeted reductions.
          </p>

          <div className="space-y-2 border-t border-slate-50 pt-4">
            <span className="block text-[10px] text-slate-400 font-bold uppercase tracking-wider font-sans">Click to Ask Guide:</span>
            <div className="flex flex-col gap-2">
              {quickPrompts.map((prompt) => (
                <button
                  key={prompt}
                  onClick={() => handlePromptClick(prompt)}
                  disabled={isSendingMessage}
                  className="text-left py-2 px-3 rounded-xl border border-slate-50 hover:border-emerald-100 hover:bg-emerald-50/10 text-[11px] text-slate-600 font-medium transition-all duration-150 flex items-center justify-between gap-2 group bg-slate-50/20"
                >
                  <span className="line-clamp-2">{prompt}</span>
                  <ArrowRight className="h-3.5 w-3.5 text-slate-300 group-hover:text-emerald-600 shrink-0 transition-colors" />
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Current log context badge */}
        <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 flex items-start gap-2.5">
          <ShieldCheck className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
          <span className="text-[10px] text-slate-500 leading-normal">
            Your conversations are analyzed privately server-side using Gemini. None of your data is published.
          </span>
        </div>
      </div>

      {/* Main Conversation Panel */}
      <div className="lg:col-span-3 rounded-2xl border border-slate-100 bg-white shadow-xs flex flex-col overflow-hidden h-full">
        
        {/* Chat Banner header */}
        <div className="p-4 border-b border-slate-50 bg-slate-50/50 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div className="h-9 w-9 bg-emerald-500 rounded-xl flex items-center justify-center text-white font-bold text-sm shadow-sm">
              💬
            </div>
            <div>
              <h3 className="font-sans text-xs font-bold text-slate-800">GreenCoach Live session</h3>
              <p className="text-[10px] text-slate-400 font-medium">Equipped with custom environment analytics</p>
            </div>
          </div>
          <span className="inline-flex h-2 w-2 rounded-full bg-emerald-500 animate-ping" />
        </div>

        {/* Conversation List logs */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {chatHistory.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center py-16 text-center max-w-sm mx-auto space-y-2">
              <MessageSquare className="h-8 w-8 text-emerald-300" />
              <h4 className="font-sans text-xs font-bold text-slate-800">Begin Environmental Coaching!</h4>
              <p className="text-[11px] text-slate-400">GreenCoach leverages scientific climate indexes to formulate realistic suggestions. Ask anything about eco-habits or alternative offsets!</p>
            </div>
          ) : (
            <div className="space-y-4">
              {chatHistory.map((msg) => {
                const isUser = msg.sender === "user";
                return (
                  <div key={msg.id} className={`flex ${isUser ? "justify-end" : "justify-start"}`}>
                    <div className={`max-w-[85%] rounded-2xl p-4 shadow-2xs ${
                      isUser 
                        ? "bg-slate-900 text-white rounded-br-none" 
                        : "bg-slate-50 border border-slate-100 rounded-bl-none text-slate-600"
                    }`}>
                      {isUser ? (
                        <p className="text-xs">{msg.text}</p>
                      ) : (
                        <div className="space-y-1">
                          {renderMarkdownMessage(msg.text)}
                        </div>
                      )}
                      <span className={`block text-[8px] mt-2 font-mono text-right ${isUser ? "text-slate-400" : "text-slate-400"}`}>
                        {msg.timestamp}
                      </span>
                    </div>
                  </div>
                );
              })}

              {/* Waiting streaming loading indicator */}
              {isSendingMessage && (
                <div className="flex justify-start">
                  <div className="bg-slate-50 border border-slate-100 rounded-2xl rounded-bl-none p-4 max-w-[85%] flex items-center gap-2">
                    <span className="h-1.5 w-1.5 bg-emerald-600 rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
                    <span className="h-1.5 w-1.5 bg-emerald-600 rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
                    <span className="h-1.5 w-1.5 bg-emerald-600 rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
                    <span className="text-[10px] text-slate-400 font-medium ml-1">GreenCoach is brainstorming...</span>
                  </div>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>
          )}
        </div>

        {/* Input box form */}
        <form onSubmit={handleSend} className="p-4 border-t border-slate-50 bg-slate-50/20 flex gap-2">
          <input 
            type="text" 
            placeholder="Ask GreenCoach sustainability advice..."
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            disabled={isSendingMessage}
            className="flex-1 rounded-xl border border-slate-200 px-4 py-2.5 text-xs outline-none focus:ring-1 focus:ring-emerald-500 bg-white placeholder:text-slate-400 text-slate-800"
          />
          <button
            type="submit"
            disabled={isSendingMessage || !inputText.trim()}
            className="bg-emerald-600 hover:bg-emerald-500 text-white p-2.5 rounded-xl transition-all shadow-sm shadow-emerald-600/10 flex items-center justify-center disabled:opacity-50"
          >
            <Send className="h-4 w-4" />
          </button>
        </form>

      </div>

    </div>
  );
}
