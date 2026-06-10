import { useState, useEffect } from "react";
import { NICHES } from "@/lib/data";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight, CheckCircle2, RotateCcw, Download, Link, Check } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { generateLaunchPlanPDF } from "@/lib/generate-pdf";

const QUIZ_QUESTIONS = [
  {
    id: "q1",
    question: "What's your strongest skill?",
    options: [
      { label: "Writing", value: "writing" },
      { label: "Video / Design", value: "video" },
      { label: "Technical / Systems", value: "tech" },
      { label: "Outreach / Sales", value: "sales" },
      { label: "Research / Data", value: "research" },
      { label: "Any of the above", value: "any" }
    ]
  },
  {
    id: "q2",
    question: "How comfortable are you with technology?",
    options: [
      { label: "Very comfortable (love learning tools)", value: "high" },
      { label: "Comfortable (can follow tutorials)", value: "med" },
      { label: "Prefer simple tools only", value: "low" }
    ]
  },
  {
    id: "q3",
    question: "What's your income goal in Month 3?",
    options: [
      { label: "$1,000–$3,000/mo", value: "low" },
      { label: "$3,000–$6,000/mo", value: "med" },
      { label: "$6,000+/mo", value: "high" }
    ]
  },
  {
    id: "q4",
    question: "How do you prefer to find clients?",
    options: [
      { label: "Cold DM / Direct outreach", value: "cold" },
      { label: "Freelance platforms (Upwork/Fiverr)", value: "platforms" },
      { label: "Referrals and networking", value: "referrals" },
      { label: "Content marketing", value: "content" }
    ]
  },
  {
    id: "q5",
    question: "What's your timeline to first dollar?",
    options: [
      { label: "Today or tomorrow", value: "immediate" },
      { label: "Within a week", value: "week" },
      { label: "Within a month", value: "month" },
      { label: "I want to build it right before launching", value: "build" }
    ]
  }
];

function encodeAnswers(answers: Record<string, string>): string {
  try {
    return btoa(JSON.stringify(answers));
  } catch {
    return "";
  }
}

function decodeAnswers(encoded: string): Record<string, string> | null {
  try {
    return JSON.parse(atob(encoded));
  } catch {
    return null;
  }
}

function readHashAnswers(): Record<string, string> | null {
  if (typeof window === "undefined") return null;
  const hash = window.location.hash.slice(1);
  if (!hash.startsWith("quiz=")) return null;
  return decodeAnswers(hash.slice(5));
}

interface LaunchRoadmapTabProps {
  onViewDeepDive: (id: number) => void;
}

export function LaunchRoadmapTab({ onViewDeepDive }: LaunchRoadmapTabProps) {
  const [currentStep, setCurrentStep] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [isComplete, setIsComplete] = useState(false);
  const [recommendedNiches, setRecommendedNiches] = useState<Array<{ niche: typeof NICHES[0]; matchScore: number }>>([]);
  const [isExporting, setIsExporting] = useState(false);
  const [linkCopied, setLinkCopied] = useState(false);

  // On mount, check if URL hash has pre-filled quiz answers
  useEffect(() => {
    const saved = readHashAnswers();
    if (saved && Object.keys(saved).length === QUIZ_QUESTIONS.length) {
      setAnswers(saved);
      calculateResults(saved);
    }
  }, []);

  const handleAnswer = (questionId: string, value: string) => {
    const newAnswers = { ...answers, [questionId]: value };
    setAnswers(newAnswers);
    if (currentStep < QUIZ_QUESTIONS.length - 1) {
      setTimeout(() => setCurrentStep(prev => prev + 1), 300);
    } else {
      calculateResults(newAnswers);
    }
  };

  const calculateResults = (finalAnswers: Record<string, string>) => {
    let scoredNiches = NICHES.map(n => ({ niche: n, matchScore: 50 }));

    scoredNiches.forEach(sn => {
      const { id } = sn.niche;
      if (finalAnswers.q1 === "writing" && (id === 1 || id === 2)) sn.matchScore += 20;
      if (finalAnswers.q1 === "video" && (id === 6 || id === 5)) sn.matchScore += 20;
      if (finalAnswers.q1 === "tech" && (id === 7 || id === 10 || id === 4)) sn.matchScore += 20;
      if (finalAnswers.q1 === "sales" && (id === 9 || id === 8)) sn.matchScore += 20;
      if (finalAnswers.q1 === "research" && (id === 4 || id === 8)) sn.matchScore += 20;
    });

    scoredNiches.forEach(sn => {
      const { id } = sn.niche;
      if (finalAnswers.q2 === "high" && (id === 7 || id === 10)) sn.matchScore += 10;
      if (finalAnswers.q2 === "low") {
        if (id === 7 || id === 10 || id === 4) sn.matchScore -= 20;
        if (id === 1 || id === 3) sn.matchScore += 10;
      }
    });

    scoredNiches.forEach(sn => {
      const { id } = sn.niche;
      if (finalAnswers.q3 === "high" && (id === 1 || id === 7 || id === 9)) sn.matchScore += 10;
      if (finalAnswers.q3 === "low" && (id === 3 || id === 8 || id === 6)) sn.matchScore += 10;
    });

    scoredNiches.forEach(sn => {
      const { id } = sn.niche;
      if (finalAnswers.q4 === "cold" && (id === 1 || id === 9)) sn.matchScore += 10;
      if (finalAnswers.q4 === "platforms" && (id === 5 || id === 6)) sn.matchScore += 10;
    });

    scoredNiches.forEach(sn => {
      const { launchDays } = sn.niche;
      if (finalAnswers.q5 === "immediate" && launchDays <= 2) sn.matchScore += 25;
      if (finalAnswers.q5 === "week" && launchDays <= 7) sn.matchScore += 10;
    });

    scoredNiches.sort((a, b) => b.matchScore - a.matchScore);
    scoredNiches = scoredNiches.map(sn => ({ ...sn, matchScore: Math.min(99, sn.matchScore + 20) }));

    setTimeout(() => {
      setRecommendedNiches(scoredNiches.slice(0, 3));
      setIsComplete(true);
    }, 600);
  };

  const restart = () => {
    setAnswers({});
    setCurrentStep(0);
    setIsComplete(false);
    setRecommendedNiches([]);
    if (typeof window !== "undefined") window.location.hash = "";
  };

  const handleExportPDF = () => {
    if (!recommendedNiches.length) return;
    setIsExporting(true);
    try {
      const top = recommendedNiches[0];
      generateLaunchPlanPDF(top.niche, top.matchScore);
    } finally {
      setIsExporting(false);
    }
  };

  const handleCopyLink = () => {
    if (!Object.keys(answers).length) return;
    const encoded = encodeAnswers(answers);
    const url = `${window.location.origin}${window.location.pathname}#quiz=${encoded}`;
    navigator.clipboard.writeText(url).then(() => {
      setLinkCopied(true);
      setTimeout(() => setLinkCopied(false), 2500);
    });
  };

  return (
    <div className="max-w-4xl mx-auto py-8">
      {!isComplete ? (
        <div className="space-y-8">
          <div className="text-center space-y-2">
            <h2 className="text-3xl font-display font-bold tracking-tight">Discover Your Niche</h2>
            <p className="text-muted-foreground font-mono text-sm">Answer 5 questions to generate your custom launch roadmap.</p>
          </div>

          <div className="w-full max-w-md mx-auto">
            <div className="flex justify-between font-mono text-xs text-muted-foreground mb-2">
              <span>Question {currentStep + 1} of {QUIZ_QUESTIONS.length}</span>
              <span>{Math.round((currentStep / QUIZ_QUESTIONS.length) * 100)}%</span>
            </div>
            <Progress value={(currentStep / QUIZ_QUESTIONS.length) * 100} className="h-1.5" />
          </div>

          <div className="mt-12 w-full max-w-2xl mx-auto relative min-h-[400px]">
            <AnimatePresence mode="wait">
              <motion.div
                key={currentStep}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.2 }}
                className="absolute inset-0"
              >
                <Card className="border-border/40 bg-card/50 backdrop-blur shadow-lg shadow-black/5">
                  <CardContent className="p-8">
                    <h3 className="text-2xl font-medium mb-8 text-center">{QUIZ_QUESTIONS[currentStep].question}</h3>
                    <div className="grid grid-cols-1 gap-3">
                      {QUIZ_QUESTIONS[currentStep].options.map((option, idx) => (
                        <Button
                          key={idx}
                          variant="outline"
                          className="h-auto py-4 justify-start text-left font-normal bg-background/50 hover:bg-primary/10 hover:text-primary hover:border-primary/50 transition-all"
                          onClick={() => handleAnswer(QUIZ_QUESTIONS[currentStep].id, option.value)}
                          data-testid={`btn-answer-${idx}`}
                        >
                          <span className="mr-3 font-mono text-xs text-muted-foreground/50 border border-border rounded w-6 h-6 flex items-center justify-center shrink-0">
                            {String.fromCharCode(65 + idx)}
                          </span>
                          {option.label}
                        </Button>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      ) : (
        <div className="space-y-8 animate-in fade-in zoom-in-95 duration-500">
          <div className="text-center space-y-4">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/20 text-primary mb-2 border border-primary/30">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <h2 className="text-3xl font-display font-bold tracking-tight text-foreground">Analysis Complete</h2>
            <p className="text-muted-foreground font-mono text-sm max-w-xl mx-auto">
              Based on your skills, income goals, and timeline, we have identified the highest-probability niches for your success.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 pt-4">
            {recommendedNiches.map((rec, idx) => (
              <Card
                key={rec.niche.id}
                className={`relative overflow-hidden transition-all duration-300 ${
                  idx === 0
                    ? "lg:col-span-3 border-primary/50 shadow-xl shadow-primary/10 bg-card/80"
                    : "border-border/40 bg-card/40"
                }`}
              >
                {idx === 0 && (
                  <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-primary via-primary/50 to-transparent" />
                )}
                <CardContent className={`p-6 ${idx === 0 ? "lg:p-8" : ""}`}>
                  <div className="flex flex-col h-full">
                    <div className="flex justify-between items-start mb-4">
                      <Badge variant={idx === 0 ? "default" : "outline"} className={idx === 0 ? "bg-primary text-primary-foreground font-mono" : "font-mono"}>
                        {idx === 0 ? "TOP MATCH" : `#${idx + 1} MATCH`}
                      </Badge>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-2xl font-bold text-foreground">{rec.matchScore}%</span>
                        <span className="text-[10px] text-muted-foreground uppercase font-mono tracking-wider">Fit</span>
                      </div>
                    </div>

                    <h3 className={`${idx === 0 ? "text-3xl" : "text-xl"} font-bold font-display mb-2 text-foreground`}>
                      {rec.niche.name}
                    </h3>
                    <p className="text-sm text-muted-foreground mb-6 line-clamp-2">{rec.niche.overview}</p>

                    {idx === 0 && (
                      <>
                        <Separator className="my-6 border-border/40" />
                        <div className="space-y-4 mb-8">
                          <h4 className="font-mono text-xs uppercase tracking-wider text-muted-foreground">Your 7-Day Action Plan</h4>
                          <div className="space-y-3">
                            {rec.niche.sevenDayPlan.slice(0, 3).map(day => (
                              <div key={day.day} className="flex gap-3 bg-background/50 p-3 rounded-md border border-border/40">
                                <span className="font-mono font-bold text-primary shrink-0">D{day.day}</span>
                                <span className="text-sm text-foreground/80">{day.action}</span>
                              </div>
                            ))}
                            <div className="text-center pt-2">
                              <span className="text-xs text-muted-foreground font-mono">+ 4 more steps in Full Details</span>
                            </div>
                          </div>
                        </div>
                      </>
                    )}

                    <div className="mt-auto pt-4">
                      <Button
                        variant={idx === 0 ? "default" : "secondary"}
                        className="w-full font-mono text-xs tracking-wide"
                        onClick={() => onViewDeepDive(rec.niche.id)}
                        data-testid={`btn-view-${rec.niche.id}`}
                      >
                        VIEW FULL DETAILS <ArrowRight className="ml-2 h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-8">
            <Button
              onClick={handleExportPDF}
              disabled={isExporting}
              className="font-mono text-xs tracking-wide min-w-[200px]"
              data-testid="btn-export-pdf"
            >
              {isExporting ? (
                <><span className="mr-2 h-4 w-4 inline-block rounded-full border-2 border-primary-foreground/30 border-t-primary-foreground animate-spin" /> GENERATING...</>
              ) : (
                <><Download className="mr-2 h-4 w-4" /> EXPORT LAUNCH PLAN PDF</>
              )}
            </Button>

            <Button
              variant="outline"
              onClick={handleCopyLink}
              className={`font-mono text-xs tracking-wide min-w-[160px] transition-colors ${linkCopied ? "border-emerald-500/50 text-emerald-500" : ""}`}
              data-testid="btn-copy-link"
            >
              {linkCopied ? (
                <><Check className="mr-2 h-4 w-4" /> LINK COPIED</>
              ) : (
                <><Link className="mr-2 h-4 w-4" /> SHARE RESULTS</>
              )}
            </Button>

            <Button variant="ghost" onClick={restart} className="text-muted-foreground hover:text-foreground font-mono text-xs" data-testid="btn-restart">
              <RotateCcw className="mr-2 h-4 w-4" /> RECALCULATE
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
