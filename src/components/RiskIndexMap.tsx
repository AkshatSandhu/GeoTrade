import React, { useMemo } from "react";
import {
  ComposableMap,
  Geographies,
  Geography,
  Sphere,
  Graticule,
  ZoomableGroup
} from "react-simple-maps";
import { NewsItem } from "@/services/geminiService";
import { scaleLinear } from "d3-scale";
import { cn } from "@/lib/utils";

const geoUrl = "https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json";

interface RiskIndexMapProps {
  news: NewsItem[];
  onSelectNews: (news: NewsItem) => void;
}

export function RiskIndexMap({ news, onSelectNews }: RiskIndexMapProps) {
  // Aggregate risk by country
  const countryRisk = useMemo(() => {
    const risks: Record<string, number> = {};
    news.forEach((item) => {
      const risk = (1 - item.sentimentScore) * 50; // 0 to 100
      if (!risks[item.country] || risk > risks[item.country]) {
        risks[item.country] = risk;
      }
    });
    return risks;
  }, [news]);

  const colorScale = scaleLinear<string>()
    .domain([0, 35, 60, 80, 100])
    .range(["#14532d", "#1e3a8a", "#9a3412", "#7f1d1d", "#450a0a"]); // Low, Med, High, Critical, Extreme

  const getRiskLabel = (score: number) => {
    if (score >= 80) return "CRITICAL";
    if (score >= 60) return "HIGH";
    if (score >= 35) return "MEDIUM";
    return "LOW";
  };

  const getRiskColor = (score: number | undefined) => {
    if (score === undefined) return "#09090b"; // Default background
    if (score >= 80) return "#7f1d1d"; // Red
    if (score >= 60) return "#9a3412"; // Orange
    if (score >= 35) return "#1e3a8a"; // Blue
    return "#14532d"; // Green
  };

  return (
    <div className="relative flex h-full w-full flex-col bg-[#05070a] p-4 font-mono">
      {/* Header / Legend */}
      <div className="mb-4 flex items-center justify-between border-b border-zinc-800 pb-2">
        <div className="flex items-center gap-2">
          <span className="text-xs font-bold text-zinc-500 uppercase tracking-widest">
            ▶ MARKET IMPACT MAP — GEOPOLITICAL RISK INDEX
          </span>
        </div>
        <div className="flex items-center gap-4 text-[10px]">
          <div className="flex items-center gap-1">
            <div className="h-2 w-2 bg-[#7f1d1d]" />
            <span className="text-zinc-400">CRITICAL ≥80</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="h-2 w-2 bg-[#9a3412]" />
            <span className="text-zinc-400">HIGH ≥60</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="h-2 w-2 bg-[#1e3a8a]" />
            <span className="text-zinc-400">MEDIUM ≥35</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="h-2 w-2 bg-[#14532d]" />
            <span className="text-zinc-400">LOW &lt;35</span>
          </div>
        </div>
      </div>

      {/* Map Area */}
      <div className="relative flex-1 overflow-hidden cursor-grab active:cursor-grabbing">
        <ComposableMap
          projectionConfig={{
            rotate: [-10, 0, 0],
            scale: 147,
          }}
          className="h-full w-full"
        >
          <ZoomableGroup center={[0, 0]} zoom={1}>
            <Sphere stroke="#18181b" strokeWidth={0.5} fill="transparent" id="sphere" />
            <Graticule stroke="#18181b" strokeWidth={0.5} />
            <Geographies geography={geoUrl}>
              {({ geographies }) =>
                geographies.map((geo) => {
                  const countryName = geo.properties.name;
                  const risk = countryRisk[countryName];
                  const newsItem = news.find(n => n.country === countryName);
                  
                  return (
                    <Geography
                      key={geo.rsmKey}
                      geography={geo}
                      onClick={() => {
                        if (newsItem) onSelectNews(newsItem);
                      }}
                      style={{
                        default: {
                          fill: getRiskColor(risk),
                          stroke: "#18181b",
                          strokeWidth: 0.8,
                          outline: "none",
                        },
                        hover: {
                          fill: risk ? "#ef4444" : "#3f3f46",
                          stroke: "#ffffff",
                          strokeWidth: 1.5,
                          outline: "none",
                          cursor: newsItem ? "pointer" : "default",
                        },
                        pressed: {
                          fill: "#ef4444",
                          outline: "none",
                        },
                      }}
                    >
                      <title>{countryName} {risk ? `(Risk: ${getRiskLabel(risk)})` : ""}</title>
                    </Geography>
                  );
                })
              }
            </Geographies>
          </ZoomableGroup>
        </ComposableMap>

        {/* Zoom Controls (Visual only for now) */}
        <div className="absolute right-4 top-4 flex flex-col gap-1">
          <button className="flex h-6 w-6 items-center justify-center border border-zinc-800 bg-black/50 text-zinc-400 hover:bg-zinc-800">+</button>
          <button className="flex h-6 w-6 items-center justify-center border border-zinc-800 bg-black/50 text-zinc-400 hover:bg-zinc-800">-</button>
          <button className="mt-2 flex h-6 w-6 items-center justify-center border border-zinc-800 bg-black/50 text-zinc-400 hover:bg-zinc-800">⊙</button>
        </div>
      </div>

      {/* Footer / GTI Trend */}
      <div className="mt-4 flex items-center justify-between border-t border-zinc-800 pt-4">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <span className="text-[10px] text-zinc-500 uppercase">GTI TREND</span>
            <span className="text-sm font-bold text-yellow-500">71.7</span>
          </div>
          <div className="flex gap-0.5">
            {[...Array(10)].map((_, i) => (
              <div
                key={i}
                className={cn(
                  "h-3 w-2",
                  i < 4 ? "bg-blue-500/50" : i < 7 ? "bg-yellow-500/50" : i < 9 ? "bg-red-500/50" : "bg-zinc-800"
                )}
              />
            ))}
          </div>
        </div>

        {/* Active Crisis Highlight */}
        {news.length > 0 && (
          <div className="flex items-center gap-3 border border-zinc-800 bg-zinc-950/50 p-2 pr-4">
            <div className="h-2 w-2 animate-pulse rounded-full bg-red-500" />
            <div className="flex flex-col">
              <span className="text-[10px] font-bold text-zinc-200 uppercase tracking-tight">
                {news[0].title}
              </span>
              <span className="text-[8px] text-zinc-500 uppercase">
                {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} • {news[0].continent}
              </span>
            </div>
            <div className="ml-4 border border-red-500/50 px-1 py-0.5 text-[8px] font-bold text-red-500 uppercase">
              {getRiskLabel((1 - news[0].sentimentScore) * 50)}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
