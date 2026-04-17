import React from "react";
import { AIRecommendation } from "@/services/geminiService";
import { motion, AnimatePresence } from "motion/react";
import { 
  Zap, 
  ShieldCheck, 
  AlertTriangle, 
  TrendingUp, 
  TrendingDown, 
  Minus, 
  Terminal, 
  Cpu,
  Hammer,
  ChevronRight,
  Target
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface AIAgentTerminalProps {
  recommendations: AIRecommendation[];
  loading: boolean;
}

export function AIAgentTerminal({ recommendations, loading }: AIAgentTerminalProps) {
  return (
    <div className="flex min-h-full flex-col bg-black p-6 font-mono">
      <div className="mb-8 flex items-center justify-between border-b border-zinc-800 pb-4">
        <div className="flex items-center gap-4">
          <div className="flex h-10 w-10 items-center justify-center rounded-sm bg-red-600 shadow-[0_0_20px_rgba(220,38,38,0.3)]">
            <Hammer className="h-6 w-6 text-white" />
          </div>
          <div>
            <h2 className="text-xl font-bold uppercase tracking-tighter text-zinc-100">Strategic Trade Agent</h2>
            <div className="flex items-center gap-2">
              <span className="text-[10px] text-zinc-500 uppercase">Autonomous Intelligence Unit</span>
              <div className="h-1 w-1 rounded-full bg-zinc-800" />
              <span className="text-[10px] text-emerald-500 uppercase animate-pulse">Online</span>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-6">
          <div className="text-right">
            <span className="text-[10px] block text-zinc-600 uppercase">Neural Processing</span>
            <span className="text-xs text-zinc-400">Active</span>
          </div>
          <div className="text-right">
            <span className="text-[10px] block text-zinc-600 uppercase">Risk Threshold</span>
            <span className="text-xs text-red-500">Dynamic</span>
          </div>
        </div>
      </div>

      <div className="grid flex-1 grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Left: Terminal Log */}
        <div className="lg:col-span-4 flex flex-col gap-4">
          <div className="flex-1 rounded-sm border border-zinc-800 bg-zinc-950/50 p-4 overflow-hidden relative">
            <div className="absolute top-0 left-0 w-full h-1 bg-red-600/50" />
            <div className="flex items-center gap-2 mb-4 border-b border-zinc-900 pb-2">
              <Terminal className="h-3 w-3 text-zinc-500" />
              <span className="text-[10px] text-zinc-500 uppercase">Intelligence Log</span>
            </div>
            <div className="space-y-3 overflow-y-auto h-[400px] pr-2 custom-scrollbar">
              {loading ? (
                <div className="flex flex-col gap-2">
                  <div className="h-4 w-full bg-zinc-900 animate-pulse rounded-sm" />
                  <div className="h-4 w-3/4 bg-zinc-900 animate-pulse rounded-sm" />
                  <div className="h-4 w-5/6 bg-zinc-900 animate-pulse rounded-sm" />
                </div>
              ) : (
                <>
                  <div className="text-[10px] text-zinc-500">
                    <span className="text-zinc-700">[09:41:02]</span> Initializing global news scan...
                  </div>
                  <div className="text-[10px] text-zinc-500">
                    <span className="text-zinc-700">[09:41:05]</span> Analyzing leader statements (USA, ISR, RUS)...
                  </div>
                  <div className="text-[10px] text-emerald-500/70">
                    <span className="text-zinc-700">[09:41:08]</span> Pattern recognized: Geopolitical shift in Asia.
                  </div>
                  <div className="text-[10px] text-zinc-500">
                    <span className="text-zinc-700">[09:41:12]</span> Calculating market impact vectors...
                  </div>
                  <div className="text-[10px] text-red-500/70">
                    <span className="text-zinc-700">[09:41:15]</span> Alert: High volatility detected in Energy sector.
                  </div>
                  {recommendations.map((rec, i) => (
                    <div key={i} className="text-[10px] text-zinc-400">
                      <span className="text-zinc-700">[{new Date().toLocaleTimeString()}]</span> Recommendation generated for <span className="text-zinc-100 font-bold">{rec.stockSymbol}</span>.
                    </div>
                  ))}
                </>
              )}
              <div className="flex items-center gap-2 mt-4">
                <div className="h-1 w-1 bg-emerald-500 animate-ping rounded-full" />
                <span className="text-[10px] text-emerald-500 uppercase">Monitoring live streams...</span>
              </div>
            </div>
          </div>
          
          <div className="rounded-sm border border-zinc-800 bg-zinc-950/50 p-4">
            <div className="flex items-center gap-2 mb-2">
              <Cpu className="h-4 w-4 text-zinc-500" />
              <span className="text-[10px] text-zinc-500 uppercase font-bold">Agent Status</span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div className="bg-zinc-900/50 p-2 rounded-sm border border-zinc-800">
                <span className="text-[8px] text-zinc-600 block uppercase">Uptime</span>
                <span className="text-[10px] text-zinc-300">99.9%</span>
              </div>
              <div className="bg-zinc-900/50 p-2 rounded-sm border border-zinc-800">
                <span className="text-[8px] text-zinc-600 block uppercase">Accuracy</span>
                <span className="text-[10px] text-zinc-300">84.2%</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Recommendations Grid */}
        <div className="lg:col-span-8 space-y-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Target className="h-4 w-4 text-red-500" />
              <h3 className="text-sm font-bold uppercase tracking-widest text-zinc-300">Strategic Recommendations</h3>
            </div>
            <Badge variant="outline" className="border-emerald-500/30 bg-emerald-500/10 text-emerald-400 text-[10px] uppercase">
              {recommendations.length} Active Signals
            </Badge>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <AnimatePresence mode="popLayout">
              {loading ? (
                [...Array(4)].map((_, i) => (
                  <div key={i} className="h-48 rounded-sm border border-zinc-800 bg-zinc-950/20 animate-pulse" />
                ))
              ) : recommendations.length > 0 ? (
                recommendations.map((rec, i) => (
                  <motion.div
                    key={rec.stockSymbol}
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: i * 0.1 }}
                  >
                    <Card className="border-zinc-800 bg-zinc-950/50 hover:border-red-500/30 transition-all group overflow-hidden">
                      <div className={cn(
                        "h-1.5 w-full",
                        rec.action === "buy" ? "bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.5)]" : 
                        rec.action === "sell" ? "bg-red-500 shadow-[0_0_10px_rgba(239,68,68,0.5)]" : 
                        "bg-zinc-500"
                      )} />
                      <CardHeader className="p-5 pb-2">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <span className="text-2xl font-black text-zinc-100 tracking-tighter">{rec.stockSymbol}</span>
                            <Badge 
                              className={cn(
                                "text-[10px] font-bold uppercase px-2 py-0.5",
                                rec.action === "buy" ? "bg-emerald-500/20 text-emerald-400 border-emerald-500/30" :
                                rec.action === "sell" ? "bg-red-500/20 text-red-400 border-red-500/30" :
                                "bg-zinc-500/20 text-zinc-400 border-zinc-500/30"
                              )}
                            >
                              {rec.action}
                            </Badge>
                          </div>
                          <div className="flex items-center gap-1.5">
                            {rec.riskLevel === "low" ? (
                              <ShieldCheck className="h-4 w-4 text-emerald-500" />
                            ) : (
                              <AlertTriangle className={cn("h-4 w-4", rec.riskLevel === "high" ? "text-red-500" : "text-yellow-500")} />
                            )}
                            <span className={cn(
                              "text-[10px] font-bold uppercase",
                              rec.riskLevel === "low" ? "text-emerald-500" : rec.riskLevel === "high" ? "text-red-500" : "text-yellow-500"
                            )}>
                              {rec.riskLevel} Risk
                            </span>
                          </div>
                        </div>
                      </CardHeader>
                      <CardContent className="p-5 pt-2">
                        <p className="text-xs leading-relaxed text-zinc-400 mb-6 min-h-[40px]">
                          {rec.reasoning}
                        </p>
                        <div className="flex items-center justify-between border-t border-zinc-900 pt-4">
                          <div className="flex items-center gap-2">
                            <div className={cn(
                              "flex h-8 w-8 items-center justify-center rounded-full",
                              rec.action === "buy" ? "bg-emerald-500/10 text-emerald-500" :
                              rec.action === "sell" ? "bg-red-500/10 text-red-500" :
                              "bg-zinc-500/10 text-zinc-500"
                            )}>
                              {rec.action === "buy" ? <TrendingUp className="h-4 w-4" /> :
                               rec.action === "sell" ? <TrendingDown className="h-4 w-4" /> :
                               <Minus className="h-4 w-4" />}
                            </div>
                            <span className="text-[10px] font-bold text-zinc-500 uppercase">Strategic Pivot</span>
                          </div>
                          <button className="flex items-center gap-1 text-[10px] font-bold text-red-500 hover:text-red-400 uppercase tracking-widest transition-all group-hover:gap-2">
                            Execute <ChevronRight className="h-3 w-3" />
                          </button>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                ))
              ) : (
                <div className="col-span-full flex flex-col items-center justify-center py-20 border border-zinc-800 border-dashed rounded-sm bg-zinc-950/20">
                  <Cpu className="h-12 w-12 text-zinc-800 mb-4" />
                  <p className="text-zinc-500 text-sm uppercase tracking-widest">No strategic signals detected in current stream</p>
                  <button onClick={() => window.location.reload()} className="mt-4 text-xs text-red-500 hover:underline uppercase">Force Re-Scan</button>
                </div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
}
