/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useMemo } from "react";
import { io } from "socket.io-client";
import { RealisticGlobe } from "@/components/RealisticGlobe";
import { NewsFeed } from "@/components/NewsFeed";
import { MarketDashboard } from "@/components/MarketDashboard";
import { AIAdvisor } from "@/components/AIAdvisor";
import { fetchGlobalNewsAndAnalyze, NewsItem, MarketPrediction, AIRecommendation } from "@/services/geminiService";
import { calculateMarketPredictions } from "@/services/predictionEngine";
import { Button } from "@/components/ui/button";
import { 
  Loader2, 
  RefreshCw, 
  ShieldAlert, 
  Zap, 
  BarChart3, 
  Info, 
  Globe as GlobeIcon, 
  LayoutDashboard, 
  Map as MapIcon,
  Compass,
  Hammer,
  ChevronRight,
  Menu,
  X
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { TooltipProvider, Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { RiskIndexMap } from "@/components/RiskIndexMap";
import { AIAgentTerminal } from "@/components/AIAgentTerminal";

const CONTINENTS = [
  { id: "all", name: "Global Intelligence", icon: GlobeIcon },
  { id: "north america", name: "North America", icon: Compass },
  { id: "europe", name: "Europe", icon: Compass },
  { id: "asia", name: "Asia", icon: Compass },
  { id: "middle east", name: "Middle East", icon: Compass },
  { id: "africa", name: "Africa", icon: Compass },
  { id: "south america", name: "South America", icon: Compass },
];

export default function App() {
  const [news, setNews] = useState<NewsItem[]>([]);
  const [predictions, setPredictions] = useState<MarketPrediction[]>([]);
  const [recommendations, setRecommendations] = useState<AIRecommendation[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedNews, setSelectedNews] = useState<NewsItem | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [activeContinent, setActiveContinent] = useState("all");
  const [activeAsset, setActiveAsset] = useState<"all" | "equity" | "commodity" | "currency">("all");
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [currentView, setCurrentView] = useState<"dashboard" | "agent">("dashboard");

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchGlobalNewsAndAnalyze();
      setNews(data.news);
      setRecommendations(data.recommendations);
      // Use the algorithmic prediction engine instead of raw Gemini predictions
      const calculatedPredictions = calculateMarketPredictions(data.news);
      setPredictions(calculatedPredictions);
    } catch (err) {
      setError("Intelligence gathering failed. Please check your connection and try again.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();

    // WebSocket implementation for live streams
    const socket = io(window.location.origin.replace("3000", "3001")); // Proxy auto-resolve or direct port
    
    socket.on('live-news', (newNewsItem: NewsItem) => {
      setNews(prev => [newNewsItem, ...prev].slice(0, 50));
    });

    socket.on('live-recommendation', (newRec: AIRecommendation) => {
      // User specifically requested AI Agent terminal to only log high-risk items
      if (newRec.riskLevel === 'high') {
        setRecommendations(prev => [newRec, ...prev].slice(0, 20));
      }
    });

    return () => { socket.disconnect(); };
  }, []);

  const filteredNews = useMemo(() => {
    let result = news;
    if (activeContinent !== "all") {
      result = result.filter(n => n.continent.toLowerCase() === activeContinent.toLowerCase());
    }
    if (activeAsset !== "all") {
      result = result.filter(n => n.assetClass === activeAsset);
    }
    return result;
  }, [news, activeContinent, activeAsset]);

  const filteredPredictions = useMemo(() => {
    if (activeContinent === "all") return predictions;
    // Simple heuristic: filter predictions based on news in that continent
    return predictions.filter(p => {
      const relatedNews = news.filter(n => n.continent.toLowerCase() === activeContinent.toLowerCase());
      return relatedNews.some(n => n.affectedStocks.includes(p.stockSymbol));
    });
  }, [predictions, activeContinent, news]);

  return (
    <TooltipProvider>
      <div className="flex h-screen w-full bg-black text-zinc-100 selection:bg-red-500/30 overflow-hidden">
        {/* Sidebar Navigation */}
        <aside className={cn(
          "z-50 flex flex-col border-r border-zinc-800 bg-zinc-950 transition-all duration-300",
          isSidebarOpen ? "w-64" : "w-16"
        )}>
          <div className="flex h-16 items-center justify-between px-4 border-b border-zinc-800">
            {isSidebarOpen && (
              <div className="flex items-center gap-2">
                <ShieldAlert className="h-5 w-5 text-red-600" />
                <span className="text-sm font-bold uppercase tracking-tighter">GeoMarket Pulse</span>
              </div>
            )}
            <Button variant="ghost" size="icon" onClick={() => setIsSidebarOpen(!isSidebarOpen)} className="text-zinc-500">
              {isSidebarOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </Button>
          </div>

          <nav className="flex-1 overflow-y-auto p-2">
            <div className="mb-4 px-2">
              <span className={cn("text-[10px] font-bold uppercase text-zinc-600", !isSidebarOpen && "sr-only")}>
                Intelligence Sectors
              </span>
            </div>
            <div className="space-y-1">
              {CONTINENTS.map((continent) => (
                <button
                  key={continent.id}
                  onClick={() => setActiveContinent(continent.id)}
                  className={cn(
                    "flex w-full items-center gap-3 rounded-md px-3 py-2 transition-all",
                    activeContinent === continent.id 
                      ? "bg-red-600/10 text-red-500 shadow-[inset_0_0_0_1px_rgba(220,38,38,0.2)]" 
                      : "text-zinc-500 hover:bg-zinc-900 hover:text-zinc-300"
                  )}
                >
                  <continent.icon className="h-4 w-4 flex-shrink-0" />
                  {isSidebarOpen && <span className="text-xs font-medium">{continent.name}</span>}
                  {isSidebarOpen && activeContinent === continent.id && (
                    <ChevronRight className="ml-auto h-3 w-3" />
                  )}
                </button>
              ))}
            </div>

            <div className="mt-8 mb-4 px-2">
              <span className={cn("text-[10px] font-bold uppercase text-zinc-600", !isSidebarOpen && "sr-only")}>
                Asset Classes
              </span>
            </div>
            <div className="space-y-1">
              {[
                { id: "all", name: "Global Markets" },
                { id: "equity", name: "Equities" },
                { id: "commodity", name: "Commodities" },
                { id: "currency", name: "Currencies" }
              ].map((asset) => (
                <button
                  key={asset.id}
                  onClick={() => setActiveAsset(asset.id as any)}
                  className={cn(
                    "flex w-full items-center gap-3 rounded-md px-3 py-2 transition-all",
                    activeAsset === asset.id 
                      ? "bg-blue-600/10 text-blue-500 shadow-[inset_0_0_0_1px_rgba(59,130,246,0.2)]" 
                      : "text-zinc-500 hover:bg-zinc-900 hover:text-zinc-300"
                  )}
                >
                  <MapIcon className="h-4 w-4 flex-shrink-0" />
                  {isSidebarOpen && <span className="text-xs font-medium">{asset.name}</span>}
                  {isSidebarOpen && activeAsset === asset.id && (
                    <ChevronRight className="ml-auto h-3 w-3" />
                  )}
                </button>
              ))}
            </div>

            <div className="mt-8 mb-4 px-2">
              <span className={cn("text-[10px] font-bold uppercase text-zinc-600", !isSidebarOpen && "sr-only")}>
                Strategic Tools
              </span>
            </div>
            <div className="space-y-1">
              <button 
                onClick={() => setCurrentView("dashboard")}
                className={cn(
                  "flex w-full items-center gap-3 rounded-md px-3 py-2 transition-all",
                  currentView === "dashboard" ? "bg-zinc-800 text-zinc-100" : "text-zinc-500 hover:bg-zinc-900 hover:text-zinc-300"
                )}
              >
                <LayoutDashboard className="h-4 w-4 flex-shrink-0" />
                {isSidebarOpen && <span className="text-xs font-medium">Dashboard</span>}
              </button>
              <button 
                onClick={() => setCurrentView("agent")}
                className={cn(
                  "flex w-full items-center gap-3 rounded-md px-3 py-2 transition-all",
                  currentView === "agent" ? "bg-red-600/10 text-red-500 shadow-[inset_0_0_0_1px_rgba(220,38,38,0.2)]" : "text-zinc-500 hover:bg-zinc-900 hover:text-zinc-300"
                )}
              >
                <Hammer className="h-4 w-4 flex-shrink-0" />
                {isSidebarOpen && <span className="text-xs font-medium">AI Trade Agent</span>}
              </button>
            </div>
          </nav>

          <div className="border-t border-zinc-800 p-4">
            <div className={cn("flex flex-col gap-1", !isSidebarOpen && "items-center")}>
              <span className="text-[8px] uppercase text-zinc-600 tracking-widest">System Load</span>
              <div className="h-1 w-full bg-zinc-900 rounded-full overflow-hidden">
                <div className="h-full w-1/3 bg-red-600" />
              </div>
            </div>
          </div>
        </aside>

        {/* Main Content Area */}
        <div className="flex flex-1 flex-col overflow-hidden">
          {/* Top Header Bar */}
          <header className="flex h-16 items-center justify-between border-b border-zinc-800 bg-zinc-950/50 px-6 backdrop-blur-xl">
            <div className="flex items-center gap-4">
              <h2 className="text-sm font-bold uppercase tracking-widest text-zinc-400">
                {CONTINENTS.find(c => c.id === activeContinent)?.name}
              </h2>
              <div className="h-4 w-[1px] bg-zinc-800" />
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-mono text-zinc-600 uppercase">Live Stream:</span>
                <span className="text-[10px] font-mono text-emerald-500 uppercase animate-pulse">Connected</span>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2 rounded-full border border-zinc-800 bg-zinc-900/50 px-3 py-1">
                <RefreshCw className={cn("h-3 w-3 text-zinc-500", loading && "animate-spin")} />
                <span className="text-[10px] font-mono text-zinc-400 uppercase">Auto-Sync Active</span>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={fetchData}
                disabled={loading}
                className="h-8 border-zinc-800 bg-zinc-900/50 hover:bg-zinc-800 text-[10px] uppercase tracking-widest"
              >
                Refresh Intel
              </Button>
            </div>
          </header>

          {/* Dashboard Grid */}
          <div className="flex-1 overflow-y-auto p-6">
            <AnimatePresence mode="wait">
              {currentView === "dashboard" ? (
                <motion.div
                  key="dashboard"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="grid grid-cols-1 gap-6 lg:grid-cols-12"
                >
                  {/* Left Column: News & Analysis */}
                  <div className="lg:col-span-3 space-y-6">
                    <NewsFeed
                      news={filteredNews}
                      onSelectNews={setSelectedNews}
                      selectedNewsId={selectedNews?.id}
                    />
                  </div>

                  {/* Center Column: Visualization & Detail */}
                  <div className="lg:col-span-6 space-y-6">
                    <div className="relative h-[500px] w-full rounded-lg border border-zinc-800 bg-zinc-950 overflow-hidden">
                      <Tabs defaultValue="globe" className="h-full w-full">
                        <div className="absolute top-4 right-4 z-10">
                          <TabsList className="bg-zinc-900/80 border border-zinc-800 backdrop-blur-md">
                            <TabsTrigger value="globe" className="text-[10px] uppercase tracking-widest">3D Globe</TabsTrigger>
                            <TabsTrigger value="map" className="text-[10px] uppercase tracking-widest">Risk Map</TabsTrigger>
                          </TabsList>
                        </div>
                        <TabsContent value="globe" className="h-full w-full m-0">
                          <RealisticGlobe news={filteredNews} onSelectNews={setSelectedNews} />
                        </TabsContent>
                        <TabsContent value="map" className="h-full w-full m-0">
                          <RiskIndexMap news={filteredNews} onSelectNews={setSelectedNews} />
                        </TabsContent>
                      </Tabs>
                    </div>

                    <AnimatePresence mode="wait">
                      {selectedNews ? (
                        <motion.div
                          key={selectedNews.id}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -10 }}
                          className="rounded-lg border border-zinc-800 bg-zinc-950/50 p-6"
                        >
                          <div className="flex items-center justify-between mb-4">
                            <h2 className="text-xl font-bold text-zinc-100">{selectedNews.title}</h2>
                            <div className="flex items-center gap-2">
                              <span className="text-[10px] font-mono text-zinc-500 uppercase">{selectedNews.source}</span>
                              <div className="h-1 w-1 rounded-full bg-zinc-800" />
                              <span className="text-[10px] font-mono text-zinc-500 uppercase">{selectedNews.date}</span>
                            </div>
                          </div>
                          <p className="text-sm leading-relaxed text-zinc-400 mb-6">
                            {selectedNews.summary}
                          </p>
                          <div className="grid grid-cols-2 gap-4">
                            <div className="rounded-sm border border-zinc-900 bg-zinc-950/50 p-4">
                              <span className="text-[10px] uppercase text-zinc-600 font-bold">Market Impact</span>
                              <p className="mt-1 text-xs text-zinc-300">{selectedNews.marketImpact}</p>
                            </div>
                            <div className="rounded-sm border border-zinc-900 bg-zinc-950/50 p-4">
                              <span className="text-[10px] uppercase text-zinc-600 font-bold">Sentiment Score</span>
                              <div className="mt-2 flex items-center gap-3">
                                <div className="h-1.5 w-full rounded-full bg-zinc-800">
                                  <div
                                    className={cn(
                                      "h-full rounded-full",
                                      selectedNews.sentimentScore < 0 ? "bg-red-500" : "bg-emerald-500"
                                    )}
                                    style={{ width: `${Math.abs(selectedNews.sentimentScore) * 100}%` }}
                                  />
                                </div>
                                <span className="text-[10px] font-mono text-zinc-500">
                                  {selectedNews.sentimentScore.toFixed(2)}
                                </span>
                              </div>
                            </div>
                          </div>
                        </motion.div>
                      ) : (
                        <div className="flex h-32 flex-col items-center justify-center rounded-lg border border-zinc-800 border-dashed bg-zinc-950/20 text-center">
                          <BarChart3 className="mb-2 h-6 w-6 text-zinc-800" />
                          <p className="text-[10px] text-zinc-600 uppercase tracking-widest">Select an intelligence report for deep analysis</p>
                        </div>
                      )}
                    </AnimatePresence>
                  </div>

                  {/* Right Column: AI Advisor & Predictions */}
                  <div className="lg:col-span-3 space-y-8">
                    <AIAdvisor recommendations={recommendations} />
                    <div className="h-[1px] w-full bg-zinc-800" />
                    <MarketDashboard predictions={filteredPredictions.length > 0 ? filteredPredictions : predictions} />
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  key="agent"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="h-full"
                >
                  <AIAgentTerminal recommendations={recommendations} loading={loading} />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Loading Overlay */}
        <AnimatePresence>
          {loading && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-black/90 backdrop-blur-sm"
            >
              <div className="relative">
                <div className="h-24 w-24 animate-spin rounded-full border-4 border-zinc-800 border-t-red-600" />
                <ShieldAlert className="absolute top-1/2 left-1/2 h-8 w-8 -translate-x-1/2 -translate-y-1/2 text-red-600" />
              </div>
              <h2 className="mt-8 text-lg font-bold uppercase tracking-widest text-zinc-100">Synchronizing Intelligence</h2>
              <p className="mt-2 text-xs font-mono text-zinc-500">Aggregating global news streams...</p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Error Toast */}
        {error && (
          <div className="fixed bottom-6 right-6 z-[100] flex items-center gap-3 rounded-sm border border-red-500/50 bg-red-950/20 p-4 text-red-400 backdrop-blur-md">
            <ShieldAlert className="h-5 w-5" />
            <span className="text-xs font-medium">{error}</span>
            <Button variant="ghost" size="sm" onClick={() => setError(null)} className="h-auto p-0 text-red-400 hover:text-red-300">
              Dismiss
            </Button>
          </div>
        )}
      </div>
    </TooltipProvider>
  );
}
