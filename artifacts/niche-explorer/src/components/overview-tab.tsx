import React, { useState, useMemo } from "react";
import { NICHES, SCORE_DIMENSIONS } from "@/lib/data";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import {
  Tooltip, TooltipContent, TooltipTrigger,
} from "@/components/ui/tooltip";
import { ArrowUpDown, Info, ChevronRight, Bookmark, LayoutGrid, GitCompare, Zap, TrendingUp, Trophy, Gauge } from "lucide-react";
import type { useShortlist } from "@/hooks/use-shortlist";

interface OverviewTabProps {
  onRowClick: (id: number) => void;
  shortlist: ReturnType<typeof useShortlist>;
  onCompareShortlist: () => void;
}

const DIM_COLORS: Record<string, string> = {
  demand: "bg-sky-500",
  competition: "bg-violet-500",
  profitability: "bg-emerald-500",
  startupCost: "bg-teal-500",
  scalability: "bg-blue-500",
  easeOfExecution: "bg-amber-500",
  recurringRevenue: "bg-green-500",
  funnelViability: "bg-indigo-500",
  speedOfLaunch: "bg-rose-400",
};

const MIN_INCOME_OPTIONS = [
  { label: "Any Income", value: 0 },
  { label: "$1K+/mo", value: 1000 },
  { label: "$2.5K+/mo", value: 2500 },
  { label: "$4K+/mo", value: 4000 },
];

function parseIncomeLow(range: string): number {
  const m = range.match(/\$([\d,]+)/);
  if (!m) return 0;
  return parseInt(m[1].replace(/,/g, ""), 10);
}

const AVG_SCORE = Math.round(NICHES.reduce((s, n) => s + n.total, 0) / NICHES.length);
const FASTEST = NICHES.reduce((p, c) => c.launchDays < p.launchDays ? c : p);
const HIGHEST_CEILING = NICHES.reduce((p, c) => parseIncomeLow(c.incomeRange) > parseIncomeLow(p.incomeRange) ? c : p);
const ZERO_CAPEX = NICHES.filter(n => n.startupCost === "$0").length;

export function OverviewTab({ onRowClick, shortlist, onCompareShortlist }: OverviewTabProps) {
  const [sortConfig, setSortConfig] = useState<{ key: string; direction: "asc" | "desc" }>({ key: "rank", direction: "asc" });
  const [showOnlyShortlisted, setShowOnlyShortlisted] = useState(false);
  const [expandedId, setExpandedId] = useState<number | null>(null);
  const [heatmapAll, setHeatmapAll] = useState(false);
  const [minIncome, setMinIncome] = useState(0);

  const shortlistedNiches = NICHES.filter(n => shortlist.isShortlisted(n.id));

  const sortedNiches = useMemo(() => {
    let list = [...NICHES];
    if (showOnlyShortlisted) list = list.filter(n => shortlist.isShortlisted(n.id));
    if (minIncome > 0) list = list.filter(n => parseIncomeLow(n.incomeRange) >= minIncome);
    list.sort((a, b) => {
      let valA: unknown = a[sortConfig.key as keyof typeof a] ?? a.scores[sortConfig.key as keyof typeof a.scores];
      let valB: unknown = b[sortConfig.key as keyof typeof b] ?? b.scores[sortConfig.key as keyof typeof b.scores];
      if ((valA as number) < (valB as number)) return sortConfig.direction === "asc" ? -1 : 1;
      if ((valA as number) > (valB as number)) return sortConfig.direction === "asc" ? 1 : -1;
      return 0;
    });
    return list;
  }, [sortConfig, showOnlyShortlisted, minIncome, shortlist.ids]);

  const requestSort = (key: string) => {
    const direction = sortConfig.key === key && sortConfig.direction === "asc" ? "desc" : "asc";
    setSortConfig({ key, direction });
  };

  const getScoreColor = (score: number) => {
    if (score >= 72) return "text-emerald-500 bg-emerald-500/10";
    if (score >= 69) return "text-amber-500 bg-amber-500/10";
    return "text-rose-500 bg-rose-500/10";
  };

  const getScoreBarColor = (score: number) => {
    if (score >= 72) return "bg-emerald-500";
    if (score >= 69) return "bg-amber-500";
    return "bg-rose-500";
  };

  const toggleExpand = (e: React.MouseEvent, id: number) => {
    e.stopPropagation();
    if (heatmapAll) return;
    setExpandedId(prev => prev === id ? null : id);
  };

  return (
    <div className="space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-500">

      {/* Stats Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-2">
        <div className="border border-border/40 rounded-lg bg-card/50 px-4 py-3 flex items-center gap-3">
          <div className="w-8 h-8 rounded-md bg-emerald-500/10 flex items-center justify-center shrink-0">
            <Trophy className="h-4 w-4 text-emerald-500" />
          </div>
          <div>
            <span className="text-[10px] font-mono text-muted-foreground uppercase block">Avg Score</span>
            <span className="text-lg font-bold font-mono text-foreground">{AVG_SCORE}</span>
          </div>
        </div>
        <div className="border border-border/40 rounded-lg bg-card/50 px-4 py-3 flex items-center gap-3">
          <div className="w-8 h-8 rounded-md bg-sky-500/10 flex items-center justify-center shrink-0">
            <Zap className="h-4 w-4 text-sky-500" />
          </div>
          <div>
            <span className="text-[10px] font-mono text-muted-foreground uppercase block">Fastest Launch</span>
            <span className="text-base font-bold font-mono text-foreground leading-tight">{FASTEST.launchDays}d — {FASTEST.name.split(" ").slice(0, 2).join(" ")}</span>
          </div>
        </div>
        <div className="border border-border/40 rounded-lg bg-card/50 px-4 py-3 flex items-center gap-3">
          <div className="w-8 h-8 rounded-md bg-amber-500/10 flex items-center justify-center shrink-0">
            <TrendingUp className="h-4 w-4 text-amber-500" />
          </div>
          <div>
            <span className="text-[10px] font-mono text-muted-foreground uppercase block">Top Earner</span>
            <span className="text-base font-bold font-mono text-foreground leading-tight">{HIGHEST_CEILING.name.split(" ").slice(0, 2).join(" ")}</span>
          </div>
        </div>
        <div className="border border-border/40 rounded-lg bg-card/50 px-4 py-3 flex items-center gap-3">
          <div className="w-8 h-8 rounded-md bg-violet-500/10 flex items-center justify-center shrink-0">
            <Gauge className="h-4 w-4 text-violet-500" />
          </div>
          <div>
            <span className="text-[10px] font-mono text-muted-foreground uppercase block">$0 Startup</span>
            <span className="text-lg font-bold font-mono text-foreground">{ZERO_CAPEX} niches</span>
          </div>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-foreground font-display">Niche Index</h2>
          <p className="text-muted-foreground text-sm font-mono mt-1 tracking-tight">
            RANKED BY OVERALL VIABILITY FOR SOLO OPERATORS
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {/* Income filter buttons */}
          <div className="flex items-center gap-1 border border-border/40 rounded-md p-0.5 bg-muted/20">
            {MIN_INCOME_OPTIONS.map(opt => (
              <button
                key={opt.value}
                onClick={() => setMinIncome(opt.value)}
                className={`font-mono text-[10px] px-2 py-1 rounded transition-colors ${minIncome === opt.value ? "bg-background text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"}`}
                data-testid={`btn-income-filter-${opt.value}`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {shortlist.count > 0 && (
            <Button
              variant={showOnlyShortlisted ? "default" : "outline"}
              size="sm"
              className="font-mono text-xs gap-1.5"
              onClick={() => setShowOnlyShortlisted(p => !p)}
              data-testid="btn-filter-shortlist"
            >
              <Bookmark className={`h-3.5 w-3.5 ${showOnlyShortlisted ? "fill-primary-foreground" : ""}`} />
              {showOnlyShortlisted ? `Shortlist (${shortlist.count})` : `Filter (${shortlist.count})`}
            </Button>
          )}

          <Button
            variant={heatmapAll ? "default" : "outline"}
            size="sm"
            className="font-mono text-xs gap-1.5"
            onClick={() => { setHeatmapAll(p => !p); setExpandedId(null); }}
            data-testid="btn-toggle-heatmap"
          >
            <LayoutGrid className="h-3.5 w-3.5" />
            Score Detail
          </Button>
        </div>
      </div>

      {/* Shortlist summary banner */}
      {shortlistedNiches.length >= 2 && (
        <div className="flex items-center justify-between gap-4 rounded-lg border border-primary/20 bg-primary/5 px-4 py-3">
          <div className="flex items-center gap-3 flex-wrap min-w-0">
            <Bookmark className="h-4 w-4 text-primary fill-primary shrink-0" />
            <span className="font-mono text-xs text-foreground font-semibold shrink-0">
              {shortlistedNiches.length} Shortlisted:
            </span>
            <span className="font-mono text-xs text-muted-foreground truncate">
              {shortlistedNiches.map(n => n.name).join(" · ")}
            </span>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <Button
              size="sm"
              variant="outline"
              className="font-mono text-xs gap-1.5 border-primary/30 text-primary hover:bg-primary/10"
              onClick={onCompareShortlist}
              data-testid="btn-compare-shortlist"
            >
              <GitCompare className="h-3.5 w-3.5" /> Compare
            </Button>
            <button
              onClick={shortlist.clear}
              className="font-mono text-[10px] text-muted-foreground hover:text-foreground transition-colors px-2"
              data-testid="btn-clear-shortlist"
            >
              Clear
            </button>
          </div>
        </div>
      )}

      {sortedNiches.length === 0 ? (
        <div className="py-16 text-center border border-dashed border-border/40 rounded-xl bg-card/20">
          <Bookmark className="h-8 w-8 text-muted-foreground/40 mx-auto mb-3" />
          <p className="text-sm text-muted-foreground font-mono">No niches match the current filters.</p>
          <p className="text-xs text-muted-foreground/60 mt-1">Try adjusting the income filter or clearing the shortlist filter.</p>
        </div>
      ) : (
        <div className="rounded-md border border-border/40 bg-card overflow-hidden">
          <Table>
            <TableHeader className="bg-muted/50 border-b border-border/40">
              <TableRow className="hover:bg-transparent">
                <TableHead className="w-[44px]" />
                <TableHead className="w-[68px] font-mono text-xs cursor-pointer select-none" onClick={() => requestSort("rank")}>
                  <div className="flex items-center gap-1">
                    RK {sortConfig.key === "rank" && <ArrowUpDown className="h-3 w-3 opacity-50" />}
                  </div>
                </TableHead>
                <TableHead className="font-mono text-xs cursor-pointer select-none" onClick={() => requestSort("name")}>
                  <div className="flex items-center gap-1">
                    NICHE {sortConfig.key === "name" && <ArrowUpDown className="h-3 w-3 opacity-50" />}
                  </div>
                </TableHead>
                <TableHead className="font-mono text-xs cursor-pointer select-none text-right" onClick={() => requestSort("total")}>
                  <div className="flex items-center justify-end gap-1">
                    SCORE {sortConfig.key === "total" && <ArrowUpDown className="h-3 w-3 opacity-50" />}
                  </div>
                </TableHead>
                <TableHead className="font-mono text-xs text-right cursor-pointer select-none" onClick={() => requestSort("launchDays")}>
                  <div className="flex items-center justify-end gap-1">
                    TTV (DAYS)
                    <Tooltip>
                      <TooltipTrigger>
                        <Info className="h-3 w-3 text-muted-foreground" />
                      </TooltipTrigger>
                      <TooltipContent>Time to Value — days to first paying client</TooltipContent>
                    </Tooltip>
                    {sortConfig.key === "launchDays" && <ArrowUpDown className="h-3 w-3 opacity-50" />}
                  </div>
                </TableHead>
                <TableHead className="font-mono text-xs text-right">INCOME (MO)</TableHead>
                <TableHead className="font-mono text-xs text-right">CAPEX</TableHead>
                <TableHead className="w-[40px]" />
              </TableRow>
            </TableHeader>
            <TableBody>
              {sortedNiches.map(niche => {
                const isExpanded = heatmapAll || expandedId === niche.id;
                const starred = shortlist.isShortlisted(niche.id);
                return (
                  <React.Fragment key={niche.id}>
                    <TableRow
                      className="group cursor-pointer hover:bg-muted/30 transition-colors border-border/40"
                      onClick={() => onRowClick(niche.id)}
                      data-testid={`row-niche-${niche.id}`}
                    >
                      <TableCell className="px-2" onClick={e => { e.stopPropagation(); shortlist.toggle(niche.id); }}>
                        <button
                          className={`p-1.5 rounded transition-colors ${starred ? "text-primary" : "text-muted-foreground/25 hover:text-primary/60"}`}
                          data-testid={`btn-bookmark-${niche.id}`}
                          aria-label={starred ? "Remove from shortlist" : "Add to shortlist"}
                        >
                          <Bookmark className={`h-3.5 w-3.5 ${starred ? "fill-primary" : ""}`} />
                        </button>
                      </TableCell>
                      <TableCell className="font-mono text-muted-foreground">
                        {String(niche.rank).padStart(2, "0")}
                      </TableCell>
                      <TableCell className="font-medium text-foreground">
                        <div className="flex items-center gap-2">
                          {niche.name}
                          {starred && <span className="w-1.5 h-1.5 rounded-full bg-primary inline-block shrink-0" />}
                        </div>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-3">
                          <div className="w-16 h-1.5 rounded-full bg-secondary/50 overflow-hidden">
                            <div className={`h-full rounded-full ${getScoreBarColor(niche.total)}`} style={{ width: `${(niche.total / 80) * 100}%` }} />
                          </div>
                          <Badge variant="outline" className={`font-mono ${getScoreColor(niche.total)} border-current/20`}>
                            {niche.total}
                          </Badge>
                        </div>
                      </TableCell>
                      <TableCell className="text-right font-mono text-muted-foreground">{niche.launchDays}d</TableCell>
                      <TableCell className="text-right text-muted-foreground font-mono">{niche.incomeRange}</TableCell>
                      <TableCell className="text-right text-muted-foreground font-mono">{niche.startupCost}</TableCell>
                      <TableCell onClick={e => toggleExpand(e, niche.id)}>
                        <ChevronRight className={`h-4 w-4 text-muted-foreground/30 group-hover:text-primary transition-all ml-auto ${isExpanded && !heatmapAll ? "rotate-90 text-primary" : ""} ${heatmapAll ? "opacity-20" : ""}`} />
                      </TableCell>
                    </TableRow>

                    {isExpanded && (
                      <TableRow className="hover:bg-transparent bg-muted/10 border-b border-border/40">
                        <TableCell colSpan={8} className="py-3 px-6">
                          <div className="grid grid-cols-3 sm:grid-cols-5 lg:grid-cols-9 gap-3">
                            {SCORE_DIMENSIONS.map(dim => {
                              const score = niche.scores[dim.key as keyof typeof niche.scores];
                              return (
                                <div key={dim.key} className="flex flex-col gap-1">
                                  <span className="font-mono text-[9px] text-muted-foreground/70 uppercase tracking-wide leading-none truncate">{dim.label}</span>
                                  <div className="flex items-center gap-1.5">
                                    <div className="flex-1 h-1 rounded-full bg-muted overflow-hidden">
                                      <div className={`h-full rounded-full ${DIM_COLORS[dim.key] ?? "bg-primary"}`} style={{ width: `${(score / 10) * 100}%` }} />
                                    </div>
                                    <span className="font-mono text-[10px] text-foreground font-bold shrink-0">{score}</span>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </TableCell>
                      </TableRow>
                    )}
                  </React.Fragment>
                );
              })}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}
