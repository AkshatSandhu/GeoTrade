import { NewsItem } from "@/services/geminiService";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { TrendingDown, TrendingUp, Minus, Globe as GlobeIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface NewsFeedProps {
  news: NewsItem[];
  onSelectNews: (news: NewsItem) => void;
  selectedNewsId?: string;
}

export function NewsFeed({ news, onSelectNews, selectedNewsId }: NewsFeedProps) {
  return (
    <Card className="h-full border-none bg-zinc-950/50 backdrop-blur-md">
      <CardHeader className="border-b border-zinc-800 pb-4">
        <CardTitle className="flex items-center gap-2 text-sm font-medium text-zinc-400 uppercase tracking-widest">
          <GlobeIcon className="h-4 w-4" />
          Global Intelligence Feed
        </CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        <ScrollArea className="h-[calc(100vh-250px)]">
          <div className="flex flex-col">
            {news.map((item) => (
              <button
                key={item.id}
                onClick={() => onSelectNews(item)}
                className={cn(
                  "flex flex-col gap-2 border-b border-zinc-900 p-4 text-left transition-colors hover:bg-zinc-900/50",
                  selectedNewsId === item.id && "bg-zinc-900"
                )}
              >
                <div className="flex items-center justify-between gap-2">
                  <Badge
                    variant="outline"
                    className={cn(
                      "text-[10px] uppercase tracking-tighter",
                      item.sentiment === "negative" ? "border-red-500/50 text-red-400" :
                      item.sentiment === "positive" ? "border-emerald-500/50 text-emerald-400" :
                      "border-zinc-500/50 text-zinc-400"
                    )}
                  >
                    {item.sentiment}
                  </Badge>
                  <span className="text-[10px] font-mono text-zinc-600">
                    {item.date}
                  </span>
                </div>
                <h3 className="text-sm font-medium leading-tight text-zinc-200">
                  {item.title}
                </h3>
                <p className="line-clamp-2 text-xs text-zinc-500">
                  {item.summary}
                </p>
                <div className="mt-1 flex flex-wrap gap-1">
                  {item.affectedStocks.map((stock) => (
                    <span key={stock} className="text-[10px] font-mono text-zinc-700">
                      ${stock}
                    </span>
                  ))}
                </div>
              </button>
            ))}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  );
}
