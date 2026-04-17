import { Server } from 'socket.io';
import { insertIntelRecord } from '../db.js';

export type AssetClass = "equity" | "commodity" | "currency";

export interface NewsItem {
  id: string;
  title: string;
  summary: string;
  source: string;
  date: string;
  country: string;
  continent: string;
  sentiment: "positive" | "negative" | "neutral";
  sentimentScore: number;
  marketImpact: string;
  affectedStocks: string[];
  coordinates: [number, number];
  assetClass: AssetClass;
}

export interface MarketPrediction {
  stockSymbol: string;
  predictedTrend: "up" | "down" | "sideways";
  confidence: number;
  reasoning: string;
  highEstimate: number;
  lowEstimate: number;
  assetClass: AssetClass;
}

export interface AIRecommendation {
  stockSymbol: string;
  action: "buy" | "sell" | "hold";
  reasoning: string;
  riskLevel: "low" | "medium" | "high";
  assetClass: AssetClass;
}

export function generateMockIntelligence(): {
  news: NewsItem[];
  predictions: MarketPrediction[];
  recommendations: AIRecommendation[];
} {
  const currentDate = new Date().toISOString().split("T")[0];
  
  const news: NewsItem[] = [
    {
      id: "news-001",
      title: "Tech Giants Announce Unified AI Safety Protocols",
      summary: "Major technology corporations across North America have agreed upon a new set of open-source AI safety protocols.",
      source: "Global Tech Wire",
      date: currentDate,
      country: "USA",
      continent: "North America",
      sentiment: "positive",
      sentimentScore: 0.85,
      marketImpact: "High surge expected in broad tech ETFs and major AI hardware providers.",
      affectedStocks: ["NVDA", "MSFT"],
      coordinates: [37.7749, -122.4194],
      assetClass: "equity"
    },
    {
      id: "news-002",
      title: "OPEC Surplus Adjustments Trigger Brent Crude Volatility",
      summary: "Middle Eastern supply lines face new quota adjustments affecting global barrel pricing.",
      source: "Energy Intel",
      date: currentDate,
      country: "Saudi Arabia",
      continent: "Middle East",
      sentiment: "negative",
      sentimentScore: -0.65,
      marketImpact: "Immediate drop in Brent Crude; downstream energy stocks may waver.",
      affectedStocks: ["BRENT", "XOM"],
      coordinates: [23.8859, 45.0792],
      assetClass: "commodity"
    },
    {
      id: "news-003",
      title: "Central Bank of Japan Hints at Rare Rate Hike",
      summary: "A hawkish stance from Japan's central bank sends shockwaves through the forex markets.",
      source: "Asia Financial",
      date: currentDate,
      country: "Japan",
      continent: "Asia",
      sentiment: "neutral",
      sentimentScore: 0.1,
      marketImpact: "Yen projected to strengthen rapidly against the USD.",
      affectedStocks: ["USD/JPY", "EUR/JPY"],
      coordinates: [35.6762, 139.6503],
      assetClass: "currency"
    },
    {
      id: "news-004",
      title: "European Union Proposes New Green Energy Subsidies",
      summary: "The EU parliament is finalizing a comprehensive package to subsidize renewable power.",
      source: "Euro Market News",
      date: currentDate,
      country: "Germany",
      continent: "Europe",
      sentiment: "positive",
      sentimentScore: 0.72,
      marketImpact: "Steady growth anticipated for European wind and solar enterprises over the next quarter.",
      affectedStocks: ["FSLR", "SEDG"],
      coordinates: [52.52, 13.405],
      assetClass: "equity"
    },
    {
      id: "news-005",
      title: "Latin America Emerges as Lithium Mining Hub",
      summary: "Extensive lithium deposits newly discovered in South America have sparked a flood of international investment.",
      source: "Resources Today",
      date: currentDate,
      country: "Chile",
      continent: "South America",
      sentiment: "positive",
      sentimentScore: 0.8,
      marketImpact: "EV and Battery manufacturing commodities projected to benefit heavily from supply increase.",
      affectedStocks: ["LITHIUM", "TSLA"],
      coordinates: [-35.6751, -71.543],
      assetClass: "commodity"
    }
  ];

  const predictions: MarketPrediction[] = [
    {
      stockSymbol: "NVDA",
      predictedTrend: "up",
      confidence: 0.88,
      reasoning: "Strong industry consensus on unified AI safety standards reducing regulatory risk.",
      highEstimate: 950.0,
      lowEstimate: 890.0,
      assetClass: "equity"
    },
    {
      stockSymbol: "BRENT",
      predictedTrend: "down",
      confidence: 0.7,
      reasoning: "Surplus production quotas expected to drive a short-term bearish trend.",
      highEstimate: 85.0,
      lowEstimate: 72.0,
      assetClass: "commodity"
    },
    {
      stockSymbol: "USD/JPY",
      predictedTrend: "down",
      confidence: 0.82,
      reasoning: "Hawkish BOJ policy makes the Yen significantly more attractive versus the Dollar.",
      highEstimate: 148.0,
      lowEstimate: 140.0,
      assetClass: "currency"
    }
  ];

  const recommendations: AIRecommendation[] = [
    {
      stockSymbol: "NVDA",
      action: "buy",
      reasoning: "The clear regulatory path for AI significantly bolsters hardware demand sustainability.",
      riskLevel: "low",
      assetClass: "equity"
    },
    {
      stockSymbol: "BRENT",
      action: "sell",
      reasoning: "Looming OPEC quota increases create massive near-term overhead on pricing.",
      riskLevel: "high",
      assetClass: "commodity"
    },
    {
      stockSymbol: "USD/JPY",
      action: "sell",
      reasoning: "Yen strength is virtually guaranteed on impending rate hikes. Short USD.",
      riskLevel: "medium",
      assetClass: "currency"
    }
  ];

  // Save these generated bases to DB
  news.forEach(n => insertIntelRecord(n.id, 'news', n.assetClass, n));
  predictions.forEach(p => insertIntelRecord(`pred-${p.stockSymbol}`, 'prediction', p.assetClass, p));
  recommendations.forEach(r => insertIntelRecord(`rec-${r.stockSymbol}`, 'recommendation', r.assetClass, r));

  return { news, predictions, recommendations };
}

let generatorTimeout: NodeJS.Timeout;

// Procedural stream generator
export function startIntelGenerator(io: Server) {
  if (generatorTimeout) return;
  
  // Seed the initial DB
  generateMockIntelligence();

  console.log('[IntelEngine] Live Generation Sequence Started.');
  
  const generateLiveEvent = () => {
    const isCrisis = Math.random() > 0.8;
    const isGold = Math.random() > 0.5;
    
    const id = `live-${Date.now()}`;
    
    let newsItem: NewsItem;
    let recItem: AIRecommendation;

    if (isGold) {
      newsItem = {
        id,
        title: isCrisis ? "Geopolitical Tensions Spike Gold Haven Demand" : "Gold Stabilizes After Policy Review",
        summary: "Live tracking models detect massive capital influx into precious metals.",
        source: "Live Agent Feed",
        date: new Date().toISOString(),
        country: isCrisis ? "Russia" : "UK",
        continent: isCrisis ? "Europe" : "Europe",
        sentiment: isCrisis ? "negative" : "neutral",
        sentimentScore: isCrisis ? -0.8 : 0.2,
        marketImpact: isCrisis ? "Massive surge in Gold prices expected as stocks dump." : "Gold expected to hold steady levels.",
        affectedStocks: ["GLD", "PHYS"],
        coordinates: isCrisis ? [55.7558, 37.6173] : [51.5072, -0.1276],
        assetClass: "commodity"
      };
      recItem = {
        stockSymbol: "GLD",
        action: isCrisis ? "buy" : "hold",
        reasoning: "Live algorithmic parsing confirms capital relocation into hard assets.",
        riskLevel: isCrisis ? "high" : "low",
        assetClass: "commodity"
      };
    } else {
      newsItem = {
        id,
        title: isCrisis ? "Flash Crash in Southeast Asian Equities" : "Unexpected Tech Earnings Beat in Asia",
        summary: "Latency arbitrage and high frequency sweeps causing major volume changes.",
        source: "Live Agent Feed",
        date: new Date().toISOString(),
        country: "Singapore",
        continent: "Asia",
        sentiment: isCrisis ? "negative" : "positive",
        sentimentScore: isCrisis ? -0.9 : 0.7,
        marketImpact: isCrisis ? "Panic selling bleeding into European market open." : "Risk-on sentiment sweeping emerging markets.",
        affectedStocks: ["EWS", "SE"],
        coordinates: [1.3521, 103.8198],
        assetClass: "equity"
      };
      recItem = {
        stockSymbol: "EWS",
        action: isCrisis ? "sell" : "buy",
        reasoning: "Live high frequency volume analysis dictates immediate position change.",
        riskLevel: isCrisis ? "high" : "medium",
        assetClass: "equity"
      };
    }

    // Save to DB
    insertIntelRecord(newsItem.id, 'news', newsItem.assetClass, newsItem);
    insertIntelRecord(`rec-${id}`, 'recommendation', recItem.assetClass, recItem);

    // Blast via websocket
    io.emit('live-news', newsItem);
    io.emit('live-recommendation', recItem);

    // Schedule next
    generatorTimeout = setTimeout(generateLiveEvent, 10000 + (Math.random() * 5000));
  };

  generatorTimeout = setTimeout(generateLiveEvent, 5000);
}
