import React, { useState } from "react";
import { NICHES, SCORE_DIMENSIONS } from "@/lib/data";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
  ResponsiveContainer, Tooltip as RechartsTooltip, Legend,
} from "recharts";
import { Check, ChevronsUpDown, TrendingUp, X, Download, Table2, Radar as RadarIcon, Crown } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList,
} from "@/components/ui/command";
import {
  Popover, PopoverContent, PopoverTrigger,
} from "@/components/ui/popover";
import { generateComparisonPDF } from "@/lib/generate-pdf";

const COLORS = ["#3b82f6", "#10b981", "#f59e0b", "#8b5cf6", "#ec4899"];

interface CompareTabProps {
  selectedIds: number[];
  onSelectedIdsChange: (ids: number[]) => void;
}

function scoreCellBg(score: number, isWinner: boolean): string {
  if (isWinner) return "bg-primary/20 text-primary ring-1 ring-primary/40";
  if (score >= 8) return "bg-emerald-500/15 text-emerald-400";
  if (score >= 6) return "bg-amber-500/15 text-amber-400";
  return "bg-rose-500/15 text-rose-400";
}

function parseIncomeHigh(range: string): number {
  const m = [...range.matchAll(/\$([\d,]+)/g)];
  if (m.length === 0) return 0;
  return parseInt(m[m.length - 1][1].replace(/,/g, ""), 10);
}

function estimateMonthsTo10K(niche: typeof NICHES[0]): string {
  const ceiling = parseIncomeHigh(niche.incomeRange);
  if (ceiling >= 10000) {
    const priceHigh = niche.pricing[niche.pricing.length - 1]?.price ?? "";
    const priceNum = parseInt(priceHigh.replace(/[^0-9]/g, ""), 10);
    if (priceNum && priceNum > 0) {
      const clients = Math.ceil(10000 / priceNum);
      return `~${clients} clients @ ${priceHigh}/mo`;
    }
    return "Achievable";
  }
  return "Below $10K ceiling";
}

export function CompareTab({ selectedIds, onSelectedIdsChange }: CompareTabProps) {
  const [open, setOpen] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [view, setView] = useState<"radar" | "table">("radar");

  const selectedNiches = NICHES.filter(n => selectedIds.includes(n.id));

  const toggleNiche = (id: number) => {
    if (selectedIds.includes(id)) {
      onSelectedIdsChange(selectedIds.filter(i => i !== id));
    } else if (selectedIds.length < 3) {
      onSelectedIdsChange([...selectedIds, id]);
    }
  };

  const removeNiche = (id: number) => {
    onSelectedIdsChange(selectedIds.filter(i => i !== id));
  };

  const handleExportComparison = () => {
    if (selectedNiches.length < 2) return;
    setIsExporting(true);
    try { generateComparisonPDF(selectedNiches); } finally { setIsExporting(false); }
  };

  const chartData = SCORE_DIMENSIONS.map(dim => {
    const dataPoint: Record<string, unknown> = { subject: dim.label, fullMark: 10 };
    selectedNiches.forEach(n => { dataPoint[n.name] = n.scores[dim.key as keyof typeof n.scores]; });
    return dataPoint;
  });

  // Per-dimension winner index for table view
  const getDimWinner = (dimKey: string): number => {
    if (selectedNiches.length < 2) return -1;
    let maxScore = -1;
    let winnerIdx = -1;
    selectedNiches.forEach((n, idx) => {
      const score = n.scores[dimKey as keyof typeof n.scores] as number;
      if (score > maxScore) { maxScore = score; winnerIdx = idx; }
    });
    return winnerIdx;
  };

  // Overall per-niche wins count
  const winsCount = selectedNiches.map((n, idx) => {
    return SCORE_DIMENSIONS.filter(dim => getDimWinner(dim.key) === idx).length;
  });

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-foreground font-display">Comparative Analysis</h2>
          <p className="text-muted-foreground text-sm font-mono mt-1 tracking-tight">
            SELECT UP TO 3 NICHES TO COMPARE MULTI-DIMENSIONAL SCORES
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {selectedNiches.map((niche, idx) => (
            <Badge key={niche.id} variant="secondary" className="flex items-center gap-1 font-mono text-xs px-2 py-1 bg-muted border-border" data-testid={`badge-selected-${niche.id}`}>
              <div className="w-2 h-2 rounded-full" style={{ backgroundColor: COLORS[idx] }} />
              {niche.name}
              {winsCount[idx] > 0 && selectedNiches.length >= 2 && (
                <span className="ml-0.5 text-[9px] text-primary font-bold">{winsCount[idx]}W</span>
              )}
              <button className="ml-1 hover:bg-muted-foreground/20 rounded-full p-0.5 transition-colors" onClick={() => removeNiche(niche.id)} data-testid={`btn-remove-${niche.id}`}>
                <X className="h-3 w-3" />
              </button>
            </Badge>
          ))}

          <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger asChild>
              <Button variant="outline" role="combobox" aria-expanded={open} className="justify-between min-w-[200px] border-border bg-card/50 hover:bg-muted" disabled={selectedIds.length >= 3 && !open} data-testid="btn-select-niche">
                {selectedIds.length === 0 ? "Select niche..." : `Add Niche (${selectedIds.length}/3)`}
                <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-[300px] p-0 border-border bg-popover/95 backdrop-blur">
              <Command className="bg-transparent">
                <CommandInput placeholder="Search niches..." className="h-9" />
                <CommandList>
                  <CommandEmpty>No niche found.</CommandEmpty>
                  <CommandGroup>
                    {NICHES.map(niche => (
                      <CommandItem key={niche.id} value={niche.name} onSelect={() => toggleNiche(niche.id)} data-testid={`option-${niche.id}`} className="aria-selected:bg-muted">
                        <Check className={cn("mr-2 h-4 w-4", selectedIds.includes(niche.id) ? "opacity-100" : "opacity-0")} />
                        {niche.name}
                      </CommandItem>
                    ))}
                  </CommandGroup>
                </CommandList>
              </Command>
            </PopoverContent>
          </Popover>

          {selectedNiches.length >= 2 && (
            <>
              <div className="flex items-center gap-1 border border-border/40 rounded-md p-0.5 bg-muted/20">
                <button onClick={() => setView("radar")} className={`p-1.5 rounded transition-colors ${view === "radar" ? "bg-background shadow-sm text-foreground" : "text-muted-foreground hover:text-foreground"}`} data-testid="btn-view-radar" aria-label="Radar view">
                  <RadarIcon className="h-3.5 w-3.5" />
                </button>
                <button onClick={() => setView("table")} className={`p-1.5 rounded transition-colors ${view === "table" ? "bg-background shadow-sm text-foreground" : "text-muted-foreground hover:text-foreground"}`} data-testid="btn-view-table" aria-label="Table view">
                  <Table2 className="h-3.5 w-3.5" />
                </button>
              </div>
              <Button onClick={handleExportComparison} disabled={isExporting} size="sm" className="font-mono text-xs tracking-wide" data-testid="btn-export-comparison">
                {isExporting ? <><span className="mr-2 h-3 w-3 inline-block rounded-full border-2 border-primary-foreground/30 border-t-primary-foreground animate-spin" />EXPORTING...</> : <><Download className="mr-2 h-3.5 w-3.5" /> EXPORT REPORT</>}
              </Button>
            </>
          )}
        </div>
      </div>

      {selectedIds.length > 0 ? (
        <>
          {view === "radar" && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <Card className="lg:col-span-1 border-border/40 bg-card/50 backdrop-blur">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-mono text-muted-foreground uppercase tracking-wider">Radar Overlay</CardTitle>
                </CardHeader>
                <CardContent className="h-[350px] w-full p-0 flex items-center justify-center">
                  <ResponsiveContainer width="100%" height="100%">
                    <RadarChart cx="50%" cy="50%" outerRadius="65%" data={chartData}>
                      <PolarGrid stroke="hsl(var(--border))" />
                      <PolarAngleAxis dataKey="subject" tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 10, fontFamily: "monospace" }} />
                      <PolarRadiusAxis angle={30} domain={[0, 10]} tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 10 }} />
                      <RechartsTooltip contentStyle={{ backgroundColor: "hsl(var(--card))", borderColor: "hsl(var(--border))", borderRadius: "8px" }} itemStyle={{ fontFamily: "monospace", fontSize: "12px" }} />
                      {selectedNiches.map((n, idx) => (
                        <Radar key={n.id} name={n.name} dataKey={n.name} stroke={COLORS[idx]} fill={COLORS[idx]} fillOpacity={0.15} strokeWidth={2} />
                      ))}
                      <Legend wrapperStyle={{ fontSize: "12px", fontFamily: "monospace" }} />
                    </RadarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              <div className="lg:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-4">
                {selectedNiches.map((niche, idx) => {
                  const wins = winsCount[idx];
                  return (
                    <Card key={niche.id} className={`border-border/40 bg-card flex flex-col ${wins === Math.max(...winsCount) && selectedNiches.length >= 2 ? "border-primary/30 shadow-sm shadow-primary/5" : ""}`}>
                      <CardHeader className="pb-4">
                        <div className="flex items-center justify-between mb-2">
                          <Badge variant="outline" className="font-mono text-[10px]" style={{ color: COLORS[idx], borderColor: `${COLORS[idx]}40`, backgroundColor: `${COLORS[idx]}10` }}>
                            #{niche.rank} / Score: {niche.total}
                          </Badge>
                          <div className="flex items-center gap-2">
                            {selectedNiches.length >= 2 && wins > 0 && (
                              <span className="flex items-center gap-0.5 font-mono text-[10px] text-primary">
                                <Crown className="h-3 w-3" /> {wins} wins
                              </span>
                            )}
                            <span className="font-mono text-xs text-muted-foreground">{niche.launchDays}d TTV</span>
                          </div>
                        </div>
                        <CardTitle className="text-lg font-display leading-tight">{niche.name}</CardTitle>
                        <CardDescription className="text-xs line-clamp-2 mt-2">{niche.overview}</CardDescription>
                      </CardHeader>
                      <CardContent className="flex-1">
                        <div className="space-y-3">
                          <div className="grid grid-cols-2 gap-2 text-sm font-mono">
                            <div className="bg-muted/30 p-2 rounded flex flex-col">
                              <span className="text-muted-foreground text-[10px] uppercase">Income Range</span>
                              <span className="font-medium text-foreground">{niche.incomeRange}</span>
                            </div>
                            <div className="bg-muted/30 p-2 rounded flex flex-col">
                              <span className="text-muted-foreground text-[10px] uppercase">Startup Cost</span>
                              <span className="font-medium text-foreground">{niche.startupCost}</span>
                            </div>
                          </div>
                          <div className="bg-muted/20 rounded-md p-2 border border-border/40">
                            <span className="text-[10px] font-mono text-muted-foreground uppercase block mb-1">Est. path to $10K/mo</span>
                            <span className="text-sm font-mono text-foreground font-medium">{estimateMonthsTo10K(niche)}</span>
                          </div>
                          <div>
                            <h4 className="text-xs font-mono text-muted-foreground uppercase tracking-wider mb-2">Strengths</h4>
                            <p className="text-sm text-foreground/80 leading-snug">{niche.strengths}</p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
                {selectedNiches.length < 2 && (
                  <div className="border border-dashed border-border/40 rounded-xl flex items-center justify-center p-6 bg-muted/5">
                    <p className="text-sm text-muted-foreground font-mono">Select another niche to compare</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {view === "table" && selectedNiches.length >= 2 && (
            <Card className="border-border/40 bg-card overflow-hidden">
              <CardHeader className="pb-3 border-b border-border/40 bg-muted/20">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-sm font-mono text-muted-foreground uppercase tracking-wider">Score Matrix</CardTitle>
                  <span className="text-[10px] font-mono text-muted-foreground flex items-center gap-1">
                    <Crown className="h-3 w-3 text-primary" /> Highlighted cell = top score for that dimension
                  </span>
                </div>
              </CardHeader>
              <CardContent className="p-0 overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border/40 bg-muted/30">
                      <th className="text-left font-mono text-[10px] text-muted-foreground uppercase px-4 py-3 w-40">Dimension</th>
                      {selectedNiches.map((n, idx) => (
                        <th key={n.id} className="text-center font-mono text-xs px-4 py-3 min-w-[130px]">
                          <span className="inline-flex flex-col items-center gap-1">
                            <span className="flex items-center gap-1.5">
                              <span className="w-2 h-2 rounded-full" style={{ backgroundColor: COLORS[idx] }} />
                              <span className="text-foreground truncate max-w-[100px]">{n.name.split(" ").slice(0, 2).join(" ")}</span>
                            </span>
                            {winsCount[idx] > 0 && (
                              <span className="text-[9px] text-primary font-mono">{winsCount[idx]} dimension wins</span>
                            )}
                          </span>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {SCORE_DIMENSIONS.map((dim, i) => {
                      const winnerIdx = getDimWinner(dim.key);
                      return (
                        <tr key={dim.key} className={`border-b border-border/30 ${i % 2 === 0 ? "bg-transparent" : "bg-muted/10"}`}>
                          <td className="px-4 py-2.5 font-mono text-xs text-muted-foreground uppercase">{dim.label}</td>
                          {selectedNiches.map((n, idx) => {
                            const score = n.scores[dim.key as keyof typeof n.scores] as number;
                            const isWinner = winnerIdx === idx;
                            return (
                              <td key={n.id} className="px-4 py-2.5 text-center">
                                <span className={`inline-flex items-center gap-1 font-mono text-xs font-bold px-2 py-0.5 rounded ${scoreCellBg(score, isWinner)}`}>
                                  {isWinner && <Crown className="h-2.5 w-2.5" />}
                                  {score}
                                </span>
                              </td>
                            );
                          })}
                        </tr>
                      );
                    })}
                    <tr className="border-t-2 border-border/60 bg-muted/30 font-bold">
                      <td className="px-4 py-3 font-mono text-xs text-foreground uppercase">Total Score</td>
                      {selectedNiches.map((n, idx) => {
                        const isTopScore = n.total === Math.max(...selectedNiches.map(x => x.total));
                        return (
                          <td key={n.id} className="px-4 py-3 text-center">
                            <span className={`inline-flex items-center gap-1 font-mono text-sm font-bold ${isTopScore ? "text-primary" : "text-foreground"}`}>
                              {isTopScore && selectedNiches.length >= 2 && <Crown className="h-3 w-3" />}
                              {n.total}
                            </span>
                          </td>
                        );
                      })}
                    </tr>
                    <tr className="bg-muted/10">
                      <td className="px-4 py-2.5 font-mono text-xs text-muted-foreground uppercase">Income Range</td>
                      {selectedNiches.map(n => (
                        <td key={n.id} className="px-4 py-2.5 text-center font-mono text-xs text-foreground">{n.incomeRange}</td>
                      ))}
                    </tr>
                    <tr className="bg-muted/20">
                      <td className="px-4 py-2.5 font-mono text-xs text-muted-foreground uppercase">Launch (days)</td>
                      {selectedNiches.map((n, idx) => {
                        const isFastest = n.launchDays === Math.min(...selectedNiches.map(x => x.launchDays));
                        return (
                          <td key={n.id} className={`px-4 py-2.5 text-center font-mono text-xs ${isFastest && selectedNiches.length >= 2 ? "text-emerald-400 font-bold" : "text-foreground"}`}>
                            {isFastest && selectedNiches.length >= 2 && <span className="mr-1">⚡</span>}{n.launchDays}d
                          </td>
                        );
                      })}
                    </tr>
                    <tr className="bg-muted/10">
                      <td className="px-4 py-2.5 font-mono text-xs text-muted-foreground uppercase">Path to $10K</td>
                      {selectedNiches.map(n => (
                        <td key={n.id} className="px-4 py-2.5 text-center font-mono text-xs text-foreground">{estimateMonthsTo10K(n)}</td>
                      ))}
                    </tr>
                  </tbody>
                </table>
              </CardContent>
            </Card>
          )}
        </>
      ) : (
        <div className="py-24 flex flex-col items-center justify-center border border-dashed border-border/40 rounded-xl bg-card/20">
          <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mb-4">
            <TrendingUp className="h-6 w-6 text-muted-foreground" />
          </div>
          <h3 className="text-lg font-medium text-foreground">No Niches Selected</h3>
          <p className="text-muted-foreground text-sm mt-1 max-w-sm text-center">
            Select up to 3 niches from the dropdown above to run a comparative analysis.
          </p>
        </div>
      )}
    </div>
  );
}
