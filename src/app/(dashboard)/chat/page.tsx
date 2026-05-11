"use client";

import { useState, useRef, useEffect } from "react";
import { useExpenseStore } from "@/store/expenseStore";
import { chatWithFinancialAssistant, ChatMessage } from "@/api/gemini";
import { 
  Send, 
  Sparkles, 
  User, 
  BrainCircuit, 
  ArrowRight,
  Loader2,
  Trash2,
  MessageSquare,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

const SUGGESTIONS = [
  "Berapa total pengeluaranku bulan ini?",
  "Kategori apa yang paling boros?",
  "Beri saya tips hemat minggu ini",
  "Prediksi pengeluaran saya akhir bulan",
];

export default function ChatPage() {
  const { expenses } = useExpenseStore();
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      role: "model",
      text: "Halo! Saya asisten keuangan ExpenseAI kamu. Ada yang ingin ditanyakan tentang pengeluaran, budget, atau tips hemat hari ini? 😊",
      timestamp: new Date().toISOString(),
    },
  ]);
  const [inputText, setInputText] = useState("");
  const [isTyping, setIsTyping] = useState(false);

  const scrollToBottom = () => {
    if (scrollAreaRef.current) {
      const viewport = scrollAreaRef.current.querySelector('[data-radix-scroll-area-viewport]');
      if (viewport) {
        viewport.scrollTo({
          top: viewport.scrollHeight,
          behavior: "smooth"
        });
      }
    }
  };

  useEffect(() => {
    const timeout = setTimeout(scrollToBottom, 100);
    return () => clearTimeout(timeout);
  }, [messages, isTyping]);

  const sendMessage = async (text?: string) => {
    const msgText = text ?? inputText.trim();
    if (!msgText || isTyping) return;

    const userMsg: ChatMessage = {
      id: `msg_${Date.now()}_user`,
      role: "user",
      text: msgText,
      timestamp: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputText("");
    setIsTyping(true);

    try {
      const responseText = await chatWithFinancialAssistant(expenses, messages, userMsg.text);

      const aiMsg: ChatMessage = {
        id: `msg_${Date.now()}_model`,
        role: "model",
        text: responseText,
        timestamp: new Date().toISOString(),
      };

      setMessages((prev) => [...prev, aiMsg]);
    } catch (err) {
      const errorMsg: ChatMessage = {
        id: `msg_${Date.now()}_error`,
        role: "model",
        text: "Maaf, saya sedang mengalami kendala teknis. Pastikan API Key Gemini kamu sudah benar di Pengaturan.",
        timestamp: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setIsTyping(false);
    }
  };

  const clearChat = () => {
    if (confirm("Hapus semua riwayat percakapan?")) {
      setMessages([messages[0]]);
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-100px)] max-w-5xl mx-auto">
      {/* Header Section */}
      <div className="flex items-center justify-between mb-6 shrink-0">
        <div>
          <h2 className="text-3xl font-black tracking-tight mb-1 flex items-center gap-3">
            Asisten AI
            <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-emerald-100 text-[10px] font-black text-emerald-700 uppercase tracking-widest border border-emerald-200">
              <div className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
              Online
            </div>
          </h2>
          <p className="text-muted-foreground font-medium italic">
            Tanya apa saja tentang pola belanjamu.
          </p>
        </div>
        <Button variant="ghost" size="sm" onClick={clearChat} className="text-muted-foreground hover:text-destructive font-bold rounded-xl gap-2">
          <Trash2 className="h-4 w-4" />
          Hapus Chat
        </Button>
      </div>

      {/* Main Chat Area */}
      <Card className="flex-1 flex flex-col border-none shadow-2xl overflow-hidden bg-muted/20 relative">
        <ScrollArea ref={scrollAreaRef} className="flex-1 overflow-y-auto">
          <div className="p-6 space-y-6 max-w-4xl mx-auto">
            <AnimatePresence initial={false}>
              {messages.map((msg) => (
                <motion.div
                  key={msg.id}
                  initial={{ opacity: 0, y: 10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  className={cn(
                    "flex w-full",
                    msg.role === "user" ? "justify-end" : "justify-start"
                  )}
                >
                  <div className={cn(
                    "flex gap-3 max-w-[85%] sm:max-w-[75%]",
                    msg.role === "user" ? "flex-row-reverse" : "flex-row"
                  )}>
                    <div className={cn(
                      "h-10 w-10 rounded-2xl flex items-center justify-center shrink-0 shadow-sm",
                      msg.role === "user" ? "bg-primary text-white" : "bg-white border"
                    )}>
                      {msg.role === "user" ? <User className="h-5 w-5" /> : <BrainCircuit className="h-5 w-5 text-primary" />}
                    </div>
                    <div className={cn(
                      "flex flex-col space-y-1.5",
                      msg.role === "user" ? "items-end" : "items-start"
                    )}>
                      <div className={cn(
                        "p-4 rounded-3xl text-sm leading-relaxed break-words prose prose-sm max-w-none prose-slate",
                        msg.role === "user" 
                          ? "bg-primary text-white font-medium rounded-tr-none shadow-md prose-invert" 
                          : "bg-white border shadow-sm rounded-tl-none text-slate-700"
                      )}>
                        <ReactMarkdown remarkPlugins={[remarkGfm]}>
                          {msg.text}
                        </ReactMarkdown>
                      </div>
                      <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest px-1">
                        {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
            
            {isTyping && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex justify-start"
              >
                <div className="flex gap-3 items-center">
                  <div className="h-10 w-10 rounded-2xl bg-white border flex items-center justify-center shadow-sm">
                    <BrainCircuit className="h-5 w-5 text-primary" />
                  </div>
                  <div className="bg-white border shadow-sm px-4 py-2.5 rounded-full flex items-center gap-2">
                    <div className="flex gap-1">
                      <span className="h-1.5 w-1.5 bg-primary/40 rounded-full animate-bounce [animation-delay:-0.3s]" />
                      <span className="h-1.5 w-1.5 bg-primary/40 rounded-full animate-bounce [animation-delay:-0.15s]" />
                      <span className="h-1.5 w-1.5 bg-primary/40 rounded-full animate-bounce" />
                    </div>
                    <span className="text-xs font-bold text-muted-foreground italic">ExpenseAI sedang berpikir...</span>
                  </div>
                </div>
              </motion.div>
            )}

            {messages.length === 1 && !isTyping && (
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-12 max-w-2xl mx-auto space-y-4"
              >
                <div className="flex items-center gap-2 px-1 text-primary">
                  <MessageSquare className="h-4 w-4" />
                  <span className="text-xs font-black uppercase tracking-[0.2em]">Saran Pertanyaan</span>
                </div>
                <div className="grid gap-2">
                  {SUGGESTIONS.map((q, i) => (
                    <button
                      key={i}
                      onClick={() => sendMessage(q)}
                      disabled={isTyping}
                      className="flex items-center justify-between p-4 rounded-2xl bg-white border border-transparent hover:border-primary/20 hover:bg-primary/5 text-left text-sm font-bold group transition-all shadow-sm"
                    >
                      <span className="group-hover:text-primary transition-colors">{q}</span>
                      <ArrowRight className="h-4 w-4 text-primary opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition-all" />
                    </button>
                  ))}
                </div>
              </motion.div>
            )}
          </div>
        </ScrollArea>

        {/* Input Bar */}
        <div className="p-4 md:p-6 bg-white border-t shrink-0">
          <div className="max-w-4xl mx-auto relative flex gap-2 items-center">
            <div className="relative flex-1">
              <Input
                placeholder="Tulis pertanyaanmu di sini..."
                className="h-14 pl-6 pr-14 rounded-2xl bg-muted/40 border-none focus-visible:ring-2 focus-visible:ring-primary shadow-inner text-base font-medium"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && sendMessage()}
              />
              <div className="absolute right-2 top-2">
                <Button 
                  size="icon" 
                  onClick={() => sendMessage()}
                  disabled={!inputText.trim() || isTyping}
                  className="h-10 w-10 rounded-xl shadow-lg shadow-primary/20"
                >
                  {isTyping ? <Loader2 className="h-5 w-5 animate-spin" /> : <Send className="h-5 w-5" />}
                </Button>
              </div>
            </div>
          </div>
          <div className="flex items-center justify-center gap-1.5 mt-4 text-muted-foreground">
            <Sparkles className="h-3 w-3 text-indigo-500" />
            <p className="text-[10px] font-bold uppercase tracking-[0.2em]">
              Powered by Google Gemini AI
            </p>
          </div>
        </div>
      </Card>
    </div>
  );
}
