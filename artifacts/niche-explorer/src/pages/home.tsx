import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { OverviewTab } from "@/components/overview-tab";
import { CompareTab } from "@/components/compare-tab";
import { DeepDiveTab } from "@/components/deep-dive-tab";
import { LaunchRoadmapTab } from "@/components/launch-roadmap-tab";
import { Terminal, Bookmark } from "lucide-react";
import { useShortlist } from "@/hooks/use-shortlist";

export function Home() {
  const [activeTab, setActiveTab] = useState("overview");
  const [deepDiveId, setDeepDiveId] = useState<number | null>(null);
  const [compareIds, setCompareIds] = useState<number[]>([1, 2]);
  const shortlist = useShortlist();

  const handleRowClick = (id: number) => {
    setDeepDiveId(id);
    setActiveTab("deep-dive");
  };

  const handleViewDeepDive = (id: number) => {
    setDeepDiveId(id);
    setActiveTab("deep-dive");
  };

  const handleSendToCompare = (id: number) => {
    setCompareIds(prev => {
      if (prev.includes(id)) return prev;
      // max 3; if full, replace the last one
      const next = prev.length < 3 ? [...prev, id] : [prev[0], prev[1], id];
      return next;
    });
    setActiveTab("compare");
  };

  const handleCompareShortlist = () => {
    const ids = shortlist.ids.slice(0, 3);
    if (ids.length >= 2) {
      setCompareIds(ids);
      setActiveTab("compare");
    }
  };

  return (
    <div className="min-h-[100dvh] w-full bg-background flex flex-col text-foreground selection:bg-primary/30">
      <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded bg-primary/10 flex items-center justify-center border border-primary/20">
              <Terminal className="h-4 w-4 text-primary" />
            </div>
            <div>
              <h1 className="text-base font-bold font-display tracking-tight leading-none text-foreground">Online Niche Explorer</h1>
              <span className="text-[10px] font-mono text-muted-foreground uppercase tracking-widest">Market Intel v1.0</span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {shortlist.count > 0 && (
              <button
                onClick={() => setActiveTab("overview")}
                className="hidden md:flex items-center gap-1.5 font-mono text-xs text-muted-foreground border border-border/40 rounded px-2 py-1 bg-muted/20 hover:bg-muted/40 hover:text-foreground transition-colors"
                data-testid="shortlist-counter"
              >
                <Bookmark className="h-3 w-3 text-primary fill-primary" />
                <span className="text-primary font-bold">{shortlist.count}</span>
                <span>shortlisted</span>
              </button>
            )}
            <div className="hidden md:flex font-mono text-xs text-muted-foreground border border-border/40 rounded px-2 py-1 bg-muted/20">
              STATUS: <span className="text-emerald-500 ml-2">LIVE</span>
            </div>
          </div>
        </div>
      </header>

      <main className="flex-1 container mx-auto px-4 py-8">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-2 md:grid-cols-4 bg-muted/50 border border-border/40 p-1 mb-8 h-auto">
            <TabsTrigger value="overview" className="font-mono text-xs py-2.5 data-[state=active]:bg-background data-[state=active]:shadow-sm data-[state=active]:text-foreground uppercase tracking-wide">Overview</TabsTrigger>
            <TabsTrigger value="compare" className="font-mono text-xs py-2.5 data-[state=active]:bg-background data-[state=active]:shadow-sm data-[state=active]:text-foreground uppercase tracking-wide">Compare</TabsTrigger>
            <TabsTrigger value="deep-dive" className="font-mono text-xs py-2.5 data-[state=active]:bg-background data-[state=active]:shadow-sm data-[state=active]:text-foreground uppercase tracking-wide">Deep Dive</TabsTrigger>
            <TabsTrigger value="roadmap" className="font-mono text-xs py-2.5 data-[state=active]:bg-background data-[state=active]:shadow-sm data-[state=active]:text-foreground uppercase tracking-wide">Launch Roadmap</TabsTrigger>
          </TabsList>

          <div className="mt-6">
            <TabsContent value="overview" className="m-0 border-none outline-none">
              <OverviewTab
                onRowClick={handleRowClick}
                shortlist={shortlist}
                onCompareShortlist={handleCompareShortlist}
              />
            </TabsContent>

            <TabsContent value="compare" className="m-0 border-none outline-none">
              <CompareTab selectedIds={compareIds} onSelectedIdsChange={setCompareIds} />
            </TabsContent>

            <TabsContent value="deep-dive" className="m-0 border-none outline-none">
              <DeepDiveTab
                initialNicheId={deepDiveId}
                shortlist={shortlist}
                onSendToCompare={handleSendToCompare}
              />
            </TabsContent>

            <TabsContent value="roadmap" className="m-0 border-none outline-none">
              <LaunchRoadmapTab onViewDeepDive={handleViewDeepDive} />
            </TabsContent>
          </div>
        </Tabs>
      </main>
    </div>
  );
}
