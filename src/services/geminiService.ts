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
  coordinates: [number, number]; // [lat, lon]
  assetClass?: AssetClass;
}

export interface MarketPrediction {
  stockSymbol: string;
  predictedTrend: "up" | "down" | "sideways";
  confidence: number;
  reasoning: string;
  highEstimate: number;
  lowEstimate: number;
  assetClass?: AssetClass;
}

export interface AIRecommendation {
  stockSymbol: string;
  action: "buy" | "sell" | "hold";
  reasoning: string;
  riskLevel: "low" | "medium" | "high";
  assetClass?: AssetClass;
}

export async function fetchGlobalNewsAndAnalyze(): Promise<{ 
  news: NewsItem[], 
  predictions: MarketPrediction[],
  recommendations: AIRecommendation[]
}> {
  try {
    const response = await fetch('/api/intelligence');
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    const data = await response.json();
    return data;
  } catch (error) {
    console.error("Error fetching intelligence from local API:", error);
    throw new Error("Failed to analyze news data.");
  }
}
