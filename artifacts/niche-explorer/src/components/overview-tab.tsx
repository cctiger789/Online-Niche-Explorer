import React, { useState } from "react";
import { NICHES, SCORE_DIMENSIONS } from "@/lib/data";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { ArrowUpDown, Info, TrendingUp, TrendingDown, ChevronRight } from "lucide-react";

interface OverviewTabProps {
  onRowClick: (id: number) => void;
}

export function OverviewTab({ onRowClick }: OverviewTabProps) {
  const [sortConfig, setSortConfig] = useState<{
    key: "rank" | "total" | "launchDays" | string;
    direction: "asc" | "desc";
  }>({ key: "rank", direction: "asc" });

  const sortedNiches = React.useMemo(() => {
    let sortable = [...NICHES];
    sortable.sort((a, b) => {
      let valA: any = a[sortConfig.key as keyof typeof a];
      let valB: any = b[sortConfig.key as keyof typeof b];

      // fallback to score if key is a dimension
      if (valA === undefined) valA = a.scores[sortConfig.key as keyof typeof a.scores];
      if (valB === undefined) valB = b.scores[sortConfig.key as keyof typeof b.scores];

      if (valA < valB) return sortConfig.direction === "asc" ? -1 : 1;
      if (valA > valB) return sortConfig.direction === "asc" ? 1 : -1;
      return 0;
    });
    return sortable;
  }, [sortConfig]);

  const requestSort = (key: string) => {
    let direction: "asc" | "desc" = "asc";
    if (sortConfig.key === key && sortConfig.direction === "asc") {
      direction = "desc";
    }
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

  return (
    <div className="space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-foreground font-display">Niche Index</h2>
          <p className="text-muted-foreground text-sm font-mono mt-1 tracking-tight">
            RANKED BY OVERALL VIABILITY FOR SOLO OPERATORS
          </p>
        </div>
      </div>

      <div className="rounded-md border border-border/40 bg-card overflow-hidden">
        <Table>
          <TableHeader className="bg-muted/50 border-b border-border/40">
            <TableRow className="hover:bg-transparent">
              <TableHead className="w-[80px] font-mono text-xs cursor-pointer select-none" onClick={() => requestSort("rank")}>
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
                    <TooltipContent>Time to Value (Days to launch)</TooltipContent>
                  </Tooltip>
                  {sortConfig.key === "launchDays" && <ArrowUpDown className="h-3 w-3 opacity-50" />}
                </div>
              </TableHead>
              <TableHead className="font-mono text-xs text-right">INCOME (MO)</TableHead>
              <TableHead className="font-mono text-xs text-right">CAPEX</TableHead>
              <TableHead className="w-[50px]"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {sortedNiches.map((niche) => (
              <TableRow 
                key={niche.id} 
                className="group cursor-pointer hover:bg-muted/30 transition-colors border-border/40"
                onClick={() => onRowClick(niche.id)}
                data-testid={`row-niche-${niche.id}`}
              >
                <TableCell className="font-mono text-muted-foreground">
                  {String(niche.rank).padStart(2, "0")}
                </TableCell>
                <TableCell className="font-medium text-foreground">
                  {niche.name}
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex items-center justify-end gap-3">
                    <div className="w-16 h-1.5 rounded-full bg-secondary/50 overflow-hidden">
                      <div 
                        className={`h-full rounded-full ${getScoreBarColor(niche.total)}`} 
                        style={{ width: `${(niche.total / 80) * 100}%` }}
                      />
                    </div>
                    <Badge variant="outline" className={`font-mono ${getScoreColor(niche.total)} border-current/20`}>
                      {niche.total}
                    </Badge>
                  </div>
                </TableCell>
                <TableCell className="text-right font-mono text-muted-foreground">
                  {niche.launchDays}d
                </TableCell>
                <TableCell className="text-right text-muted-foreground font-mono">
                  {niche.incomeRange}
                </TableCell>
                <TableCell className="text-right text-muted-foreground font-mono">
                  {niche.startupCost}
                </TableCell>
                <TableCell>
                  <ChevronRight className="h-4 w-4 text-muted-foreground/30 group-hover:text-primary transition-colors ml-auto" />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
