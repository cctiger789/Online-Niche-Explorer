import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { OverviewTab } from "@/components/overview-tab";
import { CompareTab } from "@/components/compare-tab";
import { DeepDiveTab } from "@/components/deep-dive-tab";
import { LaunchRoadmapTab } from "@/components/launch-roadmap-tab";
import { Terminal } from "lucide-react";

export function Home() {
  const [activeTab, setActiveTab] = useState("overview");
  const [deepDiveId, setDeepDiveId] = useState<number | null>(null);

  const handleRowClick = (id: number) => {
    setDeepDiveId(id);
    setActiveTab("deep-dive");
  };

  const handleViewDeepDive = (id: number) => {
    setDeepDiveId(id);
    setActiveTab("deep-dive");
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
          <div className="hidden md:flex font-mono text-xs text-muted-foreground border border-border/40 rounded px-2 py-1 bg-muted/20">
            STATUS: <span className="text-emerald-500 ml-2">LIVE</span>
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
              <OverviewTab onRowClick={handleRowClick} />
            </TabsContent>
            
            <TabsContent value="compare" className="m-0 border-none outline-none">
              <CompareTab />
            </TabsContent>
            
            <TabsContent value="deep-dive" className="m-0 border-none outline-none">
              <DeepDiveTab initialNicheId={deepDiveId} />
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
