import { Globe } from "@/components/ui/globe";
import { NewsItem } from "@/services/geminiService";
import { useMemo } from "react";
import { type COBEOptions } from "cobe";

interface GlobeWrapperProps {
  news: NewsItem[];
  onSelectNews: (news: NewsItem) => void;
}

export function GlobeWrapper({ news, onSelectNews }: GlobeWrapperProps) {
  const markers = useMemo(() => {
    return news.map((item) => ({
      location: item.coordinates as [number, number],
      size: item.sentiment === "negative" ? 0.1 : 0.05,
    }));
  }, [news]);

  const config = useMemo<Partial<COBEOptions>>(() => ({
    width: 800,
    height: 800,
    devicePixelRatio: 2,
    phi: 0,
    theta: 0.3,
    dark: 1,
    diffuse: 0.4,
    mapSamples: 16000,
    mapBrightness: 1.2,
    baseColor: [0.1, 0.1, 0.1] as [number, number, number],
    markerColor: [255 / 255, 50 / 255, 50 / 255] as [number, number, number],
    glowColor: [0.2, 0.2, 0.2] as [number, number, number],
    markers: markers,
  }), [markers]);

  return (
    <div className="relative flex h-full w-full items-center justify-center overflow-hidden bg-background">
      <Globe config={config as any} className="top-10" />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(0,0,0,0)_0%,rgba(0,0,0,0.5)_100%)]" />
    </div>
  );
}
