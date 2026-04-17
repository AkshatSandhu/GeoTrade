import { NewsItem, MarketPrediction } from "./geminiService";

/**
 * A heuristic-based prediction engine that calculates market trends
 * based on aggregated news sentiment and geopolitical factors.
 */
export function calculateMarketPredictions(news: NewsItem[]): MarketPrediction[] {
  const majorMarkets = [
    { symbol: "S&P 500", baseline: 5100, sector: "Global" },
    { symbol: "NASDAQ", baseline: 16000, sector: "Tech" },
    { symbol: "NIFTY 50", baseline: 22000, sector: "Emerging" },
    { symbol: "DAX", baseline: 18000, sector: "Europe" },
    { symbol: "GOLD", baseline: 2300, sector: "Safe Haven" },
    { symbol: "BRENT CRUDE", baseline: 85, sector: "Energy" },
  ];

  return majorMarkets.map((market) => {
    // Filter news relevant to this market's sector or region
    const relevantNews = news.filter((item) => {
      const isGlobal = market.sector === "Global";
      const isRegionMatch = item.continent.toLowerCase() === market.sector.toLowerCase() || 
                           item.country.toLowerCase() === market.sector.toLowerCase();
      const isSectorMatch = item.marketImpact.toLowerCase().includes(market.sector.toLowerCase()) ||
                           item.summary.toLowerCase().includes(market.sector.toLowerCase());
      
      return isGlobal || isRegionMatch || isSectorMatch;
    });

    // Calculate aggregated sentiment
    const avgSentiment = relevantNews.length > 0 
      ? relevantNews.reduce((acc, curr) => acc + curr.sentimentScore, 0) / relevantNews.length
      : news.reduce((acc, curr) => acc + curr.sentimentScore, 0) / news.length; // Fallback to global sentiment

    // Calculate volatility (based on sentiment variance)
    const sentimentVariance = relevantNews.length > 1
      ? relevantNews.reduce((acc, curr) => acc + Math.pow(curr.sentimentScore - avgSentiment, 2), 0) / relevantNews.length
      : 0.1;

    // Determine trend
    let trend: "up" | "down" | "sideways" = "sideways";
    if (avgSentiment > 0.15) trend = "up";
    else if (avgSentiment < -0.15) trend = "down";

    // Calculate confidence based on news volume and sentiment consistency
    const confidence = Math.min(0.95, Math.max(0.3, (relevantNews.length * 0.1) + (1 - sentimentVariance)));

    // Calculate High/Low estimates
    const volatilityFactor = 0.02 + (sentimentVariance * 0.1);
    const directionMultiplier = trend === "up" ? 1.02 : trend === "down" ? 0.98 : 1.0;
    
    const highEstimate = parseFloat((market.baseline * directionMultiplier * (1 + volatilityFactor)).toFixed(2));
    const lowEstimate = parseFloat((market.baseline * directionMultiplier * (1 - volatilityFactor)).toFixed(2));

    // Generate reasoning
    const topCrisis = relevantNews.find(n => n.sentiment === "negative")?.title || "Geopolitical stability";
    const reasoning = trend === "up" 
      ? `Positive sentiment in ${market.sector} driven by recent diplomatic progress and market optimism.`
      : trend === "down"
      ? `Downside risks identified due to ${topCrisis}. High volatility expected in ${market.symbol}.`
      : `Market consolidation expected as conflicting signals from ${relevantNews.length} reports neutralize clear direction.`;

    return {
      stockSymbol: market.symbol,
      predictedTrend: trend,
      confidence,
      reasoning,
      highEstimate,
      lowEstimate,
    };
  });
}
