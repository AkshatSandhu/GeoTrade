import { AIRecommendation } from "@/services/geminiService";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Zap, TrendingUp, TrendingDown, Minus, ShieldCheck, AlertTriangle } from "lucide-react";
import { cn } from "@/lib/utils";
import { motion } from "motion/react";

interface AIAdvisorProps {
  recommendations: AIRecommendation[];
}

export function AIAdvisor({ recommendations }: AIAdvisorProps) {
  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center gap-2 px-2">
        <div className="flex h-6 w-6 items-center justify-center rounded-full bg-red-500/20">
          <Zap className="h-3 w-3 text-red-500" />
        </div>
        <h2 className="text-xs font-bold uppercase tracking-widest text-zinc-400">AI Strategic Advisor</h2>
      </div>

      <div className="grid gap-3">
        {recommendations.map((rec, i) => (
          <motion.div
            key={rec.stockSymbol}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.1 }}
          >
            <Card className="border-zinc-800 bg-zinc-950/50 hover:border-zinc-700 transition-colors overflow-hidden">
              <div className={cn(
                "h-1 w-full",
                rec.action === "buy" ? "bg-emerald-500" : rec.action === "sell" ? "bg-red-500" : "bg-zinc-500"
              )} />
              <CardHeader className="p-4 pb-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-lg font-bold text-zinc-100">{rec.stockSymbol}</span>
                    <Badge 
                      variant="outline" 
                      className={cn(
                        "text-[10px] uppercase",
                        rec.action === "buy" ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-400" :
                        rec.action === "sell" ? "border-red-500/30 bg-red-500/10 text-red-400" :
                        "border-zinc-500/30 bg-zinc-500/10 text-zinc-400"
                      )}
                    >
                      {rec.action}
                    </Badge>
                  </div>
                  <div className="flex items-center gap-1">
                    {rec.riskLevel === "low" ? (
                      <ShieldCheck className="h-3 w-3 text-emerald-500" />
                    ) : (
                      <AlertTriangle className={cn("h-3 w-3", rec.riskLevel === "high" ? "text-red-500" : "text-yellow-500")} />
                    )}
                    <span className={cn(
                      "text-[8px] font-bold uppercase",
                      rec.riskLevel === "low" ? "text-emerald-500" : rec.riskLevel === "high" ? "text-red-500" : "text-yellow-500"
                    )}>
                      {rec.riskLevel} Risk
                    </span>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="p-4 pt-0">
                <p className="text-[11px] leading-relaxed text-zinc-400">
                  {rec.reasoning}
                </p>
                <div className="mt-3 flex items-center justify-between border-t border-zinc-900 pt-3">
                  <div className="flex items-center gap-1">
                    {rec.action === "buy" ? (
                      <TrendingUp className="h-3 w-3 text-emerald-500" />
                    ) : rec.action === "sell" ? (
                      <TrendingDown className="h-3 w-3 text-red-500" />
                    ) : (
                      <Minus className="h-3 w-3 text-zinc-500" />
                    )}
                    <span className="text-[9px] font-mono text-zinc-500 uppercase">
                      Strategic Move
                    </span>
                  </div>
                  <button className="text-[9px] font-bold text-red-500 hover:text-red-400 uppercase tracking-tighter">
                    Execute Trade →
                  </button>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      <div className="mt-2 rounded-sm border border-zinc-900 bg-zinc-950/30 p-3">
        <div className="flex items-center gap-2">
          <div className="h-1.5 w-1.5 animate-pulse rounded-full bg-red-500" />
          <span className="text-[9px] font-mono text-zinc-500 uppercase">AI Agent: Monitoring Live Streams...</span>
        </div>
      </div>
    </div>
  );
}
