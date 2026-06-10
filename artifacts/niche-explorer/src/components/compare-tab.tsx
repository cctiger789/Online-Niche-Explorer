import React, { useState } from "react";
import { NICHES, SCORE_DIMENSIONS, NicheData } from "@/lib/data";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer, Tooltip as RechartsTooltip, Legend } from "recharts";
import { Check, ChevronsUpDown, TrendingUp, X, Download } from "lucide-react";
import { cn } from "@/lib/utils";
import { generateComparisonPDF } from "@/lib/generate-pdf";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

const COLORS = ["#3b82f6", "#10b981", "#f59e0b", "#8b5cf6", "#ec4899"];

export function CompareTab() {
  const [selectedIds, setSelectedIds] = useState<number[]>([1, 2]); // Default first two
  const [open, setOpen] = useState(false);
  const [isExporting, setIsExporting] = useState(false);

  const selectedNiches = NICHES.filter(n => selectedIds.includes(n.id));

  const toggleNiche = (id: number) => {
    if (selectedIds.includes(id)) {
      setSelectedIds(selectedIds.filter(i => i !== id));
    } else {
      if (selectedIds.length < 3) {
        setSelectedIds([...selectedIds, id]);
      }
    }
  };

  const removeNiche = (id: number) => {
    setSelectedIds(selectedIds.filter(i => i !== id));
  };

  const handleExportComparison = () => {
    if (selectedNiches.length < 2) return;
    setIsExporting(true);
    try {
      generateComparisonPDF(selectedNiches);
    } finally {
      setIsExporting(false);
    }
  };

  const chartData = SCORE_DIMENSIONS.map(dim => {
    const dataPoint: any = { subject: dim.label, fullMark: 10 };
    selectedNiches.forEach(niche => {
      dataPoint[niche.name] = niche.scores[dim.key as keyof typeof niche.scores];
    });
    return dataPoint;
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
              <button
                className="ml-1 hover:bg-muted-foreground/20 rounded-full p-0.5 transition-colors"
                onClick={() => removeNiche(niche.id)}
                data-testid={`btn-remove-${niche.id}`}
              >
                <X className="h-3 w-3" />
              </button>
            </Badge>
          ))}

          <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger asChild>
              <Button
                variant="outline"
                role="combobox"
                aria-expanded={open}
                className="justify-between min-w-[200px] border-border bg-card/50 hover:bg-muted"
                disabled={selectedIds.length >= 3 && !open}
                data-testid="btn-select-niche"
              >
                {selectedIds.length === 0
                  ? "Select niche..."
                  : `Add Niche (${selectedIds.length}/3)`}
                <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-[300px] p-0 border-border bg-popover/95 backdrop-blur">
              <Command className="bg-transparent">
                <CommandInput placeholder="Search niches..." className="h-9" />
                <CommandList>
                  <CommandEmpty>No niche found.</CommandEmpty>
                  <CommandGroup>
                    {NICHES.map((niche) => (
                      <CommandItem
                        key={niche.id}
                        value={niche.name}
                        onSelect={() => {
                          toggleNiche(niche.id);
                        }}
                        data-testid={`option-${niche.id}`}
                        className="aria-selected:bg-muted"
                      >
                        <Check
                          className={cn(
                            "mr-2 h-4 w-4",
                            selectedIds.includes(niche.id) ? "opacity-100" : "opacity-0"
                          )}
                        />
                        {niche.name}
                      </CommandItem>
                    ))}
                  </CommandGroup>
                </CommandList>
              </Command>
            </PopoverContent>
          </Popover>

          {selectedNiches.length >= 2 && (
            <Button
              onClick={handleExportComparison}
              disabled={isExporting}
              size="sm"
              className="font-mono text-xs tracking-wide"
              data-testid="btn-export-comparison"
            >
              {isExporting ? (
                <>
                  <span className="mr-2 h-3 w-3 inline-block rounded-full border-2 border-primary-foreground/30 border-t-primary-foreground animate-spin" />
                  EXPORTING...
                </>
              ) : (
                <>
                  <Download className="mr-2 h-3.5 w-3.5" /> EXPORT REPORT
                </>
              )}
            </Button>
          )}
        </div>
      </div>

      {selectedIds.length > 0 ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card className="lg:col-span-1 border-border/40 bg-card/50 backdrop-blur">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-mono text-muted-foreground uppercase tracking-wider">Radar Overlay</CardTitle>
            </CardHeader>
            <CardContent className="h-[350px] w-full p-0 flex items-center justify-center">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart cx="50%" cy="50%" outerRadius="65%" data={chartData}>
                  <PolarGrid stroke="hsl(var(--border))" />
                  <PolarAngleAxis 
                    dataKey="subject" 
                    tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 10, fontFamily: 'monospace' }} 
                  />
                  <PolarRadiusAxis angle={30} domain={[0, 10]} tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 10 }} />
                  <RechartsTooltip 
                    contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'hsl(var(--border))', borderRadius: '8px' }}
                    itemStyle={{ fontFamily: 'monospace', fontSize: '12px' }}
                  />
                  {selectedNiches.map((niche, idx) => (
                    <Radar
                      key={niche.id}
                      name={niche.name}
                      dataKey={niche.name}
                      stroke={COLORS[idx]}
                      fill={COLORS[idx]}
                      fillOpacity={0.15}
                      strokeWidth={2}
                    />
                  ))}
                  <Legend wrapperStyle={{ fontSize: '12px', fontFamily: 'monospace' }} />
                </RadarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <div className="lg:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-4">
            {selectedNiches.map((niche, idx) => (
              <Card key={niche.id} className="border-border/40 bg-card flex flex-col">
                <CardHeader className="pb-4">
                  <div className="flex items-center justify-between mb-2">
                    <Badge variant="outline" className="font-mono text-[10px]" style={{ color: COLORS[idx], borderColor: `${COLORS[idx]}40`, backgroundColor: `${COLORS[idx]}10` }}>
                      #{niche.rank} / Score: {niche.total}
                    </Badge>
                    <span className="font-mono text-xs text-muted-foreground">{niche.launchDays}d TTV</span>
                  </div>
                  <CardTitle className="text-lg font-display leading-tight">{niche.name}</CardTitle>
                  <CardDescription className="text-xs line-clamp-2 mt-2">{niche.overview}</CardDescription>
                </CardHeader>
                <CardContent className="flex-1">
                  <div className="space-y-4">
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
                    
                    <div>
                      <h4 className="text-xs font-mono text-muted-foreground uppercase tracking-wider mb-2">Strengths</h4>
                      <p className="text-sm text-foreground/80 leading-snug">{niche.strengths}</p>
                    </div>
                    
                    <div>
                      <h4 className="text-xs font-mono text-muted-foreground uppercase tracking-wider mb-2">Weaknesses</h4>
                      <p className="text-sm text-foreground/80 leading-snug">{niche.weaknesses}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
            
            {/* Empty slots if less than 2 selected to keep layout stable */}
            {selectedNiches.length < 2 && (
              <div className="border border-dashed border-border/40 rounded-xl flex items-center justify-center p-6 bg-muted/5">
                <p className="text-sm text-muted-foreground font-mono">Select another niche to compare</p>
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="py-24 flex flex-col items-center justify-center border border-dashed border-border/40 rounded-xl bg-card/20">
          <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mb-4">
            <TrendingUp className="h-6 w-6 text-muted-foreground" />
          </div>
          <h3 className="text-lg font-medium text-foreground">No Niches Selected</h3>
          <p className="text-muted-foreground text-sm mt-1 max-w-sm text-center">
            Select up to 3 niches from the dropdown above to run a comparative radar analysis.
          </p>
        </div>
      )}
    </div>
  );
}
