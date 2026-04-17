import { MarketPrediction } from "@/services/geminiService";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { TrendingDown, TrendingUp, Minus, Activity } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  AreaChart,
  Area,
  Tooltip as RechartsTooltip,
  ResponsiveContainer,
} from "recharts";

const generateMockData = (prediction: MarketPrediction) => {
  const points = 12;
  const data = [];
  let current = prediction.lowEstimate + (prediction.highEstimate - prediction.lowEstimate) / 2;
  const step = (prediction.highEstimate - prediction.lowEstimate) / points;
  
  for (let i = 0; i < points; i++) {
    const volatility = (Math.random() - 0.5) * step * 2;
    const trend = prediction.predictedTrend === "up" ? step * 0.5 : prediction.predictedTrend === "down" ? -step * 0.5 : 0;
    current += trend + volatility;
    data.push({
      time: `${i}:00`,
      value: parseFloat(current.toFixed(2)),
    });
  }
  return data;
};

interface MarketDashboardProps {
  predictions: MarketPrediction[];
}

export function MarketDashboard({ predictions }: MarketDashboardProps) {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between px-2">
        <div className="flex items-center gap-2">
          <Activity className="h-4 w-4 text-red-500" />
          <h2 className="text-xs font-bold uppercase tracking-widest text-zinc-400">Market Projections</h2>
        </div>
        <Badge variant="outline" className="border-red-500/30 bg-red-500/10 text-[9px] text-red-400 uppercase">
          Live Analysis
        </Badge>
      </div>

      <div className="grid gap-6">
        {predictions.map((prediction) => {
          const data = generateMockData(prediction);
          const isUp = prediction.predictedTrend === "up";
          const isDown = prediction.predictedTrend === "down";

          return (
            <Card key={prediction.stockSymbol} className="border-zinc-800 bg-zinc-950/50 overflow-hidden">
              <CardHeader className="p-4 pb-0">
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-lg font-bold text-zinc-100">{prediction.stockSymbol}</CardTitle>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-[10px] font-mono text-zinc-500 uppercase">Confidence</span>
                      <div className="h-1 w-16 bg-zinc-800 rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-red-500" 
                          style={{ width: `${prediction.confidence * 100}%` }}
                        />
                      </div>
                      <span className="text-[10px] font-mono text-zinc-400">{(prediction.confidence * 100).toFixed(0)}%</span>
                    </div>
                  </div>
                  <div className={cn(
                    "flex flex-col items-end",
                    isUp ? "text-emerald-500" : isDown ? "text-red-500" : "text-zinc-500"
                  )}>
                    <div className="flex items-center gap-1">
                      {isUp ? <TrendingUp className="h-4 w-4" /> : isDown ? <TrendingDown className="h-4 w-4" /> : <Minus className="h-4 w-4" />}
                      <span className="text-sm font-bold uppercase">{prediction.predictedTrend}</span>
                    </div>
                    <span className="text-[10px] font-mono opacity-60">Forecast</span>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="p-0">
                <div className="h-[120px] min-h-[120px] w-full mt-4 flex-1">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={data}>
                      <defs>
                        <linearGradient id={`gradient-${prediction.stockSymbol}`} x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor={isUp ? "#10b981" : isDown ? "#ef4444" : "#71717a"} stopOpacity={0.3}/>
                          <stop offset="95%" stopColor={isUp ? "#10b981" : isDown ? "#ef4444" : "#71717a"} stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <Area
                        type="monotone"
                        dataKey="value"
                        stroke={isUp ? "#10b981" : isDown ? "#ef4444" : "#71717a"}
                        strokeWidth={2}
                        fillOpacity={1}
                        fill={`url(#gradient-${prediction.stockSymbol})`}
                        isAnimationActive={false}
                      />
                      <RechartsTooltip
                        content={({ active, payload }) => {
                          if (active && payload && payload.length) {
                            return (
                              <div className="rounded-sm border border-zinc-800 bg-black/90 p-2 shadow-xl">
                                <p className="text-[10px] font-mono text-zinc-400">{payload[0].value}</p>
                              </div>
                            );
                          }
                          return null;
                        }}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
                <div className="p-4 pt-2 border-t border-zinc-900">
                  <div className="grid grid-cols-2 gap-4 mb-3">
                    <div>
                      <span className="text-[9px] uppercase text-zinc-600">High Target</span>
                      <p className="text-xs font-mono text-zinc-300">${prediction.highEstimate}</p>
                    </div>
                    <div className="text-right">
                      <span className="text-[9px] uppercase text-zinc-600">Low Support</span>
                      <p className="text-xs font-mono text-zinc-300">${prediction.lowEstimate}</p>
                    </div>
                  </div>
                  <p className="text-[10px] leading-relaxed text-zinc-500 italic">
                    {prediction.reasoning}
                  </p>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
