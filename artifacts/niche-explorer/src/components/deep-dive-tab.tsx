import React, { useState } from "react";
import { NICHES, NicheData } from "@/lib/data";
import { Card, CardContent, CardFooter, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Target, Zap, Clock, TrendingUp, Layers, CheckCircle2 } from "lucide-react";

interface DeepDiveTabProps {
  initialNicheId?: number | null;
}

export function DeepDiveTab({ initialNicheId }: DeepDiveTabProps) {
  const [selectedNicheId, setSelectedNicheId] = useState<number | null>(initialNicheId || null);

  const selectedNiche = React.useMemo(
    () => NICHES.find((n) => n.id === selectedNicheId) || null,
    [selectedNicheId]
  );

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-foreground font-display">Deep Dive Database</h2>
          <p className="text-muted-foreground text-sm font-mono mt-1 tracking-tight">
            FULL RESEARCH BRIEFS ON ALL 10 TARGET NICHES
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {NICHES.map((niche) => (
          <Card 
            key={niche.id}
            className="border-border/40 bg-card hover:border-primary/50 transition-colors cursor-pointer group flex flex-col h-full"
            onClick={() => setSelectedNicheId(niche.id)}
            data-testid={`card-niche-${niche.id}`}
          >
            <CardHeader className="pb-3">
              <div className="flex justify-between items-start mb-2">
                <Badge variant="outline" className="font-mono text-[10px] bg-muted/50 border-border">#{niche.rank}</Badge>
                <Badge variant="secondary" className="font-mono text-[10px]">{niche.total} PTS</Badge>
              </div>
              <CardTitle className="text-lg leading-tight group-hover:text-primary transition-colors">{niche.name}</CardTitle>
            </CardHeader>
            <CardContent className="pb-4 flex-1">
              <p className="text-xs text-muted-foreground line-clamp-3">{niche.overview}</p>
            </CardContent>
            <CardFooter className="pt-0 flex flex-col gap-2 text-xs font-mono text-muted-foreground">
              <div className="flex items-center justify-between w-full">
                <span className="flex items-center gap-1"><TrendingUp className="h-3 w-3" /> {niche.incomeRange}</span>
              </div>
              <div className="flex items-center justify-between w-full">
                <span className="flex items-center gap-1"><Clock className="h-3 w-3" /> {niche.launchDays}d to launch</span>
                <span className="flex items-center gap-1"><Zap className="h-3 w-3" /> {niche.startupCost} cap</span>
              </div>
            </CardFooter>
          </Card>
        ))}
      </div>

      <Sheet open={!!selectedNiche} onOpenChange={(open) => !open && setSelectedNicheId(null)}>
        <SheetContent className="w-full sm:max-w-xl md:max-w-2xl lg:max-w-3xl border-border bg-background p-0 flex flex-col gap-0 overflow-hidden">
          {selectedNiche && (
            <>
              <SheetHeader className="p-6 pb-4 border-b border-border/40 bg-muted/20 text-left">
                <div className="flex items-center gap-3 mb-2">
                  <Badge variant="default" className="font-mono bg-primary text-primary-foreground">Rank #{selectedNiche.rank}</Badge>
                  <Badge variant="outline" className="font-mono border-primary/30 text-primary">{selectedNiche.total} Points Total</Badge>
                </div>
                <SheetTitle className="text-3xl font-display font-bold tracking-tight">{selectedNiche.name}</SheetTitle>
                <SheetDescription className="text-sm font-mono text-muted-foreground mt-2">
                  {selectedNiche.overview}
                </SheetDescription>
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

                  <Separator className="border-border/40" />

                  {/* Target Audience & Angle */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <h3 className="flex items-center gap-2 text-sm font-mono font-semibold uppercase text-foreground">
                        <Target className="h-4 w-4 text-primary" /> Target Audience
                      </h3>
                      <p className="text-sm text-muted-foreground leading-relaxed">
                        {selectedNiche.targetAudience}
                      </p>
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

                  {/* Pricing Tiers */}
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

                  {/* Funnel & Upsells */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="space-y-4">
                      <h3 className="text-sm font-mono font-semibold uppercase text-foreground">Funnel Steps</h3>
                      <ol className="relative border-l border-border/60 ml-3 space-y-4">
                        {selectedNiche.funnelSteps.map((step, i) => (
                          <li key={i} className="ml-4">
                            <div className="absolute w-2 h-2 bg-primary rounded-full -left-1.5 border border-background"></div>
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

                  {/* 7 Day Plan */}
                  <div className="space-y-4 bg-muted/10 p-5 rounded-xl border border-border/40">
                    <h3 className="text-lg font-display font-semibold text-foreground">7-Day Launch Plan</h3>
                    <div className="space-y-4 mt-4">
                      {selectedNiche.sevenDayPlan.map((day) => (
                        <div key={day.day} className="flex gap-4">
                          <div className="shrink-0 flex flex-col items-center">
                            <div className="h-8 w-8 rounded-full bg-primary/20 text-primary font-mono text-xs font-bold flex items-center justify-center border border-primary/30">
                              D{day.day}
                            </div>
                            {day.day !== 7 && <div className="w-px h-full bg-border mt-2"></div>}
                          </div>
                          <div className="pb-4 pt-1">
                            <p className="text-sm text-foreground/90 leading-relaxed">{day.action}</p>
                          </div>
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
