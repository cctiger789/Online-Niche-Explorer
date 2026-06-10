import React, { useState, useMemo } from "react";
import { NICHES, SCORE_DIMENSIONS } from "@/lib/data";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import {
  Target, Zap, Clock, TrendingUp, Layers, CheckCircle2,
  Bookmark, Users, ShieldAlert, ThumbsUp, Search, GitCompare, X,
} from "lucide-react";
import type { useShortlist } from "@/hooks/use-shortlist";

interface DeepDiveTabProps {
  initialNicheId?: number | null;
  shortlist: ReturnType<typeof useShortlist>;
  onSendToCompare: (id: number) => void;
}

const CARD_DIMS = [
  { key: "demand", label: "Demand" },
  { key: "profitability", label: "Profit" },
  { key: "easeOfExecution", label: "Ease" },
];

function getDifficultyLabel(ease: number): { label: string; cls: string } {
  if (ease >= 8) return { label: "Easy", cls: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" };
  if (ease >= 6) return { label: "Moderate", cls: "bg-amber-500/10 text-amber-400 border-amber-500/20" };
  return { label: "Advanced", cls: "bg-rose-500/10 text-rose-400 border-rose-500/20" };
}

function getCompLabel(comp: number): { label: string; cls: string } {
  if (comp >= 8) return { label: "Low Comp.", cls: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" };
  if (comp >= 6) return { label: "Med Comp.", cls: "bg-amber-500/10 text-amber-400 border-amber-500/20" };
  return { label: "High Comp.", cls: "bg-rose-500/10 text-rose-400 border-rose-500/20" };
}

type QuickFilter = "all" | "easy" | "low-comp" | "high-income";

export function DeepDiveTab({ initialNicheId, shortlist, onSendToCompare }: DeepDiveTabProps) {
  const [selectedNicheId, setSelectedNicheId] = useState<number | null>(initialNicheId || null);
  const [query, setQuery] = useState("");
  const [quickFilter, setQuickFilter] = useState<QuickFilter>("all");

  const selectedNiche = useMemo(
    () => NICHES.find(n => n.id === selectedNicheId) || null,
    [selectedNicheId]
  );

  const filteredNiches = useMemo(() => {
    const q = query.trim().toLowerCase();
    let list = [...NICHES];

    if (q) {
      list = list.filter(n =>
        n.name.toLowerCase().includes(q) ||
        n.overview.toLowerCase().includes(q) ||
        n.targetAudience.toLowerCase().includes(q)
      );
    }

    if (quickFilter === "easy") list = list.filter(n => n.scores.easeOfExecution >= 8);
    if (quickFilter === "low-comp") list = list.filter(n => n.scores.competition >= 8);
    if (quickFilter === "high-income") {
      list = list.filter(n => {
        const m = [...n.incomeRange.matchAll(/\$([\d,]+)/g)];
        if (m.length === 0) return false;
        const high = parseInt(m[m.length - 1][1].replace(/,/g, ""), 10);
        return high >= 10000;
      });
    }

    return list;
  }, [query, quickFilter]);

  const quickFilters: { key: QuickFilter; label: string }[] = [
    { key: "all", label: "All Niches" },
    { key: "easy", label: "Easy Start" },
    { key: "low-comp", label: "Low Competition" },
    { key: "high-income", label: "$10K+ Ceiling" },
  ];

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-foreground font-display">Deep Dive Database</h2>
          <p className="text-muted-foreground text-sm font-mono mt-1 tracking-tight">
            FULL RESEARCH BRIEFS ON ALL 10 TARGET NICHES
          </p>
        </div>
        <div className="relative w-full sm:w-64">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground pointer-events-none" />
          <Input
            placeholder="Search niches..."
            value={query}
            onChange={e => setQuery(e.target.value)}
            className="pl-9 font-mono text-sm bg-card/50 border-border/40 h-9"
            data-testid="input-search-niches"
          />
          {query && (
            <button onClick={() => setQuery("")} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Quick filter chips */}
      <div className="flex items-center gap-2 flex-wrap">
        {quickFilters.map(f => (
          <button
            key={f.key}
            onClick={() => setQuickFilter(f.key)}
            className={`font-mono text-xs px-3 py-1.5 rounded-full border transition-colors ${
              quickFilter === f.key
                ? "bg-primary/20 text-primary border-primary/40 font-medium"
                : "bg-muted/20 text-muted-foreground border-border/40 hover:text-foreground hover:border-border/60"
            }`}
            data-testid={`chip-filter-${f.key}`}
          >
            {f.label}
            {quickFilter === f.key && filteredNiches.length < 10 && (
              <span className="ml-1.5 text-[10px] opacity-70">{filteredNiches.length}</span>
            )}
          </button>
        ))}
      </div>

      {filteredNiches.length === 0 && (
        <div className="py-16 text-center border border-dashed border-border/40 rounded-xl bg-card/20">
          <Search className="h-8 w-8 text-muted-foreground/40 mx-auto mb-3" />
          <p className="text-sm text-muted-foreground font-mono">No niches match the current filters.</p>
          <button
            onClick={() => { setQuery(""); setQuickFilter("all"); }}
            className="mt-3 font-mono text-xs text-primary hover:underline"
          >
            Clear all filters
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {filteredNiches.map(niche => {
          const starred = shortlist.isShortlisted(niche.id);
          const diff = getDifficultyLabel(niche.scores.easeOfExecution);
          const comp = getCompLabel(niche.scores.competition);
          return (
            <Card
              key={niche.id}
              className={`border-border/40 bg-card hover:border-primary/50 transition-colors cursor-pointer group flex flex-col h-full relative ${starred ? "border-primary/30 bg-primary/5" : ""}`}
              onClick={() => setSelectedNicheId(niche.id)}
              data-testid={`card-niche-${niche.id}`}
            >
              <button
                className={`absolute top-3 right-3 p-1.5 rounded-full z-10 transition-colors ${starred ? "text-primary bg-primary/10" : "text-muted-foreground/30 hover:text-primary/60 hover:bg-muted/50"}`}
                onClick={e => { e.stopPropagation(); shortlist.toggle(niche.id); }}
                data-testid={`btn-card-bookmark-${niche.id}`}
                aria-label={starred ? "Remove from shortlist" : "Add to shortlist"}
              >
                <Bookmark className={`h-3.5 w-3.5 ${starred ? "fill-primary" : ""}`} />
              </button>

              <CardHeader className="pb-2 pr-10">
                <div className="flex justify-between items-start mb-2">
                  <Badge variant="outline" className="font-mono text-[10px] bg-muted/50 border-border">#{niche.rank}</Badge>
                  <Badge variant="secondary" className="font-mono text-[10px]">{niche.total} PTS</Badge>
                </div>
                <CardTitle className="text-lg leading-tight group-hover:text-primary transition-colors">{niche.name}</CardTitle>
                {/* Difficulty + competition tags */}
                <div className="flex gap-1.5 mt-2 flex-wrap">
                  <span className={`text-[10px] font-mono border rounded px-1.5 py-0.5 ${diff.cls}`}>{diff.label}</span>
                  <span className={`text-[10px] font-mono border rounded px-1.5 py-0.5 ${comp.cls}`}>{comp.label}</span>
                </div>
              </CardHeader>

              <CardContent className="pb-2 flex-1">
                <p className="text-xs text-muted-foreground line-clamp-2 mb-3">{niche.overview}</p>
                {/* Score mini-badges */}
                <div className="flex items-center gap-1.5 flex-wrap">
                  {CARD_DIMS.map(d => {
                    const score = niche.scores[d.key as keyof typeof niche.scores];
                    const textColor = score >= 8 ? "text-emerald-500" : score >= 6 ? "text-amber-500" : "text-rose-500";
                    const bgColor = score >= 8 ? "bg-emerald-500/10 border-emerald-500/20" : score >= 6 ? "bg-amber-500/10 border-amber-500/20" : "bg-rose-500/10 border-rose-500/20";
                    return (
                      <span key={d.key} className={`inline-flex items-center gap-0.5 text-[10px] font-mono border rounded px-1.5 py-0.5 ${bgColor} ${textColor}`}>
                        {d.label} <span className="font-bold">{score}</span>
                      </span>
                    );
                  })}
                </div>
              </CardContent>

              <CardFooter className="pt-2 flex flex-col gap-2 text-xs font-mono text-muted-foreground">
                <div className="flex items-center justify-between w-full">
                  <span className="flex items-center gap-1"><TrendingUp className="h-3 w-3" /> {niche.incomeRange}</span>
                </div>
                <div className="flex items-center justify-between w-full">
                  <span className="flex items-center gap-1"><Clock className="h-3 w-3" /> {niche.launchDays}d to launch</span>
                  <span className="flex items-center gap-1"><Zap className="h-3 w-3" /> {niche.startupCost} cap</span>
                </div>
                <button
                  className="w-full mt-1 flex items-center justify-center gap-1.5 text-[10px] font-mono text-muted-foreground/50 hover:text-primary hover:bg-primary/5 border border-transparent hover:border-primary/20 rounded py-1 transition-all"
                  onClick={e => { e.stopPropagation(); onSendToCompare(niche.id); }}
                  data-testid={`btn-compare-${niche.id}`}
                >
                  <GitCompare className="h-3 w-3" /> Compare
                </button>
              </CardFooter>
            </Card>
          );
        })}
      </div>

      <Sheet open={!!selectedNiche} onOpenChange={open => !open && setSelectedNicheId(null)}>
        <SheetContent className="w-full sm:max-w-xl md:max-w-2xl lg:max-w-3xl border-border bg-background p-0 flex flex-col gap-0 overflow-hidden">
          {selectedNiche && (
            <>
              <SheetHeader className="p-6 pb-4 border-b border-border/40 bg-muted/20 text-left">
                <div className="flex items-center justify-between gap-3 mb-2">
                  <div className="flex items-center gap-2 flex-wrap">
                    <Badge variant="default" className="font-mono bg-primary text-primary-foreground">Rank #{selectedNiche.rank}</Badge>
                    <Badge variant="outline" className="font-mono border-primary/30 text-primary">{selectedNiche.total} Points Total</Badge>
                    <span className={`text-[10px] font-mono border rounded px-1.5 py-0.5 ${getDifficultyLabel(selectedNiche.scores.easeOfExecution).cls}`}>
                      {getDifficultyLabel(selectedNiche.scores.easeOfExecution).label}
                    </span>
                    <span className={`text-[10px] font-mono border rounded px-1.5 py-0.5 ${getCompLabel(selectedNiche.scores.competition).cls}`}>
                      {getCompLabel(selectedNiche.scores.competition).label}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      className="p-2 rounded-md border border-border/40 text-muted-foreground hover:text-primary hover:border-primary/40 transition-colors font-mono text-[10px] flex items-center gap-1"
                      onClick={() => { onSendToCompare(selectedNiche.id); setSelectedNicheId(null); }}
                      data-testid={`btn-sheet-compare-${selectedNiche.id}`}
                    >
                      <GitCompare className="h-3.5 w-3.5" /> Compare
                    </button>
                    <button
                      className={`p-2 rounded-md border transition-colors ${shortlist.isShortlisted(selectedNiche.id) ? "border-primary/40 text-primary bg-primary/10" : "border-border/40 text-muted-foreground hover:text-primary hover:border-primary/40"}`}
                      onClick={() => shortlist.toggle(selectedNiche.id)}
                      data-testid={`btn-sheet-bookmark-${selectedNiche.id}`}
                      aria-label="Toggle shortlist"
                    >
                      <Bookmark className={`h-4 w-4 ${shortlist.isShortlisted(selectedNiche.id) ? "fill-primary" : ""}`} />
                    </button>
                  </div>
                </div>
                <SheetTitle className="text-3xl font-display font-bold tracking-tight">{selectedNiche.name}</SheetTitle>
                <SheetDescription className="text-sm font-mono text-muted-foreground mt-2">{selectedNiche.overview}</SheetDescription>
              </SheetHeader>

              <ScrollArea className="flex-1 p-6">
                <div className="space-y-8 pb-12">

                  {/* Key Metrics */}
                  <div className="grid grid-cols-3 gap-4">
                    <div className="border border-border/40 rounded-lg p-3 bg-muted/10 flex flex-col gap-1">
                      <span className="text-[10px] font-mono text-muted-foreground uppercase">Income Potential</span>
                      <span className="font-mono font-medium text-foreground text-sm">{selectedNiche.incomeRange}</span>
                    </div>
                    <div className="border border-border/40 rounded-lg p-3 bg-muted/10 flex flex-col gap-1">
                      <span className="text-[10px] font-mono text-muted-foreground uppercase">Startup Cost</span>
                      <span className="font-mono font-medium text-foreground text-sm">{selectedNiche.startupCost}</span>
                    </div>
                    <div className="border border-border/40 rounded-lg p-3 bg-muted/10 flex flex-col gap-1">
                      <span className="text-[10px] font-mono text-muted-foreground uppercase">Time to Launch</span>
                      <span className="font-mono font-medium text-foreground text-sm">{selectedNiche.launchDays} Days</span>
                    </div>
                  </div>

                  {/* Score breakdown */}
                  <div className="space-y-2">
                    <h3 className="text-xs font-mono font-semibold uppercase text-muted-foreground">Score Breakdown</h3>
                    <div className="grid grid-cols-3 gap-2">
                      {SCORE_DIMENSIONS.map(dim => {
                        const score = selectedNiche.scores[dim.key as keyof typeof selectedNiche.scores];
                        const barColor = score >= 8 ? "bg-emerald-500" : score >= 6 ? "bg-amber-500" : "bg-rose-500";
                        const textColor = score >= 8 ? "text-emerald-500" : score >= 6 ? "text-amber-500" : "text-rose-500";
                        return (
                          <div key={dim.key} className="border border-border/40 rounded-md p-2 bg-muted/10 flex flex-col gap-1.5">
                            <span className="text-[9px] font-mono text-muted-foreground/70 uppercase truncate">{dim.label}</span>
                            <div className="flex items-center gap-2">
                              <div className="flex-1 h-1 rounded-full bg-muted overflow-hidden">
                                <div className={`h-full rounded-full ${barColor}`} style={{ width: `${(score / 10) * 100}%` }} />
                              </div>
                              <span className={`font-mono text-xs font-bold ${textColor}`}>{score}</span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  <Separator className="border-border/40" />

                  {/* Target Audience & Angle */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <h3 className="flex items-center gap-2 text-sm font-mono font-semibold uppercase text-foreground">
                        <Target className="h-4 w-4 text-primary" /> Target Audience
                      </h3>
                      <p className="text-sm text-muted-foreground leading-relaxed">{selectedNiche.targetAudience}</p>
                    </div>
                    <div className="space-y-2">
                      <h3 className="flex items-center gap-2 text-sm font-mono font-semibold uppercase text-foreground">
                        <Zap className="h-4 w-4 text-amber-500" /> Recommended Angle
                      </h3>
                      <p className="text-sm text-muted-foreground leading-relaxed bg-amber-500/5 p-3 rounded-md border border-amber-500/20">
                        {selectedNiche.recommendedAngle}
                      </p>
                    </div>
                  </div>

                  <Separator className="border-border/40" />

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <h3 className="flex items-center gap-2 text-sm font-mono font-semibold uppercase text-foreground">
                        <ThumbsUp className="h-4 w-4 text-emerald-500" /> Strengths
                      </h3>
                      <div className="bg-emerald-500/5 border border-emerald-500/20 rounded-lg p-4">
                        <p className="text-sm text-foreground/80 leading-relaxed">{selectedNiche.strengths}</p>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <h3 className="flex items-center gap-2 text-sm font-mono font-semibold uppercase text-foreground">
                        <ShieldAlert className="h-4 w-4 text-amber-500" /> Weaknesses
                      </h3>
                      <div className="bg-amber-500/5 border border-amber-500/20 rounded-lg p-4">
                        <p className="text-sm text-foreground/80 leading-relaxed">{selectedNiche.weaknesses}</p>
                      </div>
                    </div>
                  </div>

                  <Separator className="border-border/40" />

                  <div className="space-y-2">
                    <h3 className="flex items-center gap-2 text-sm font-mono font-semibold uppercase text-foreground">
                      <Users className="h-4 w-4 text-violet-400" /> Competitive Landscape
                    </h3>
                    <div className="bg-violet-500/5 border border-violet-500/20 rounded-lg p-4">
                      <p className="text-sm text-muted-foreground leading-relaxed">{selectedNiche.competitors}</p>
                    </div>
                  </div>

                  <Separator className="border-border/40" />

                  <div className="space-y-4">
                    <h3 className="text-sm font-mono font-semibold uppercase text-foreground">Pricing Strategy</h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      {selectedNiche.pricing.map((tier, i) => (
                        <div key={i} className="border border-border/40 rounded-lg p-4 bg-card">
                          <Badge variant="outline" className="mb-2 text-[10px] uppercase">{tier.tier}</Badge>
                          <div className="text-xl font-bold font-mono text-foreground mb-2">{tier.price}</div>
                          <p className="text-xs text-muted-foreground leading-snug">{tier.includes}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  <Separator className="border-border/40" />

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="space-y-4">
                      <h3 className="text-sm font-mono font-semibold uppercase text-foreground">Funnel Steps</h3>
                      <ol className="relative border-l border-border/60 ml-3 space-y-4">
                        {selectedNiche.funnelSteps.map((step, i) => (
                          <li key={i} className="ml-4">
                            <div className="absolute w-2 h-2 bg-primary rounded-full -left-1.5 border border-background" />
                            <p className="text-sm text-muted-foreground leading-snug">{step}</p>
                          </li>
                        ))}
                      </ol>
                    </div>
                    <div className="space-y-6">
                      <div className="space-y-3">
                        <h3 className="text-sm font-mono font-semibold uppercase text-foreground flex items-center gap-2">
                          <Layers className="h-4 w-4" /> Lead Magnets
                        </h3>
                        <ul className="space-y-2">
                          {selectedNiche.leadMagnets.map((lm, i) => (
                            <li key={i} className="text-sm text-muted-foreground flex items-start gap-2">
                              <CheckCircle2 className="h-3.5 w-3.5 text-primary mt-0.5 shrink-0" />
                              <span className="leading-snug">{lm}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                      <div className="space-y-3">
                        <h3 className="text-sm font-mono font-semibold uppercase text-foreground flex items-center gap-2">
                          <TrendingUp className="h-4 w-4" /> Upsells
                        </h3>
                        <ul className="space-y-2">
                          {selectedNiche.upsells.map((up, i) => (
                            <li key={i} className="text-sm text-muted-foreground flex items-start gap-2">
                              <CheckCircle2 className="h-3.5 w-3.5 text-primary mt-0.5 shrink-0" />
                              <span className="leading-snug">{up}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>

                  <Separator className="border-border/40" />

                  <div className="space-y-4 bg-muted/10 p-5 rounded-xl border border-border/40">
                    <h3 className="text-lg font-display font-semibold text-foreground">7-Day Launch Plan</h3>
                    <div className="space-y-4 mt-4">
                      {selectedNiche.sevenDayPlan.map(day => (
                        <div key={day.day} className="flex gap-4">
                          <div className="shrink-0 flex flex-col items-center">
                            <div className="h-8 w-8 rounded-full bg-primary/20 text-primary font-mono text-xs font-bold flex items-center justify-center border border-primary/30">
                              D{day.day}
                            </div>
                            {day.day !== 7 && <div className="w-px h-full bg-border mt-2" />}
                          </div>
                          <div className="pb-4 pt-1">
                            <p className="text-sm text-foreground/90 leading-relaxed">{day.action}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <Separator className="border-border/40" />

                  <div className="space-y-3">
                    <h3 className="flex items-center gap-2 text-sm font-mono font-semibold uppercase text-foreground">
                      <Search className="h-4 w-4 text-sky-400" /> SEO Content Topics
                    </h3>
                    <p className="text-xs text-muted-foreground font-mono">Blog posts and landing pages that attract organic clients.</p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {selectedNiche.seoTopics.map((topic, i) => (
                        <div key={i} className="flex items-center gap-2 bg-sky-500/5 border border-sky-500/15 rounded-md p-3">
                          <Search className="h-3 w-3 text-sky-400 shrink-0" />
                          <span className="text-sm text-foreground/80 leading-snug">{topic}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                </div>
              </ScrollArea>
            </>
          )}
        </SheetContent>
      </Sheet>
    </div>
  );
}
