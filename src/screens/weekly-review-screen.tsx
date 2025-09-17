
"use client";

import { useState, useEffect } from "react";
import { generateWeeklyPlanUpdate } from "@/ai/flows/generate-weekly-plan-update";
import type { StudyPlan } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowLeft, Check, Sparkles } from "lucide-react";
import { LoadingSpinner } from "@/components/loading-spinner";
import { useToast } from "@/hooks/use-toast";
import useLocalStorage from "@/hooks/use-local-storage";

interface WeeklyReviewScreenProps {
  onBack: () => void;
  plan: StudyPlan | null;
  onPlanChange: (newPlan: StudyPlan) => void;
}

export function WeeklyReviewScreen({ onBack, plan, onPlanChange }: WeeklyReviewScreenProps) {
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(true);
  const [newPlan, setNewPlan] = useState<StudyPlan | null>(null);
  const [summary, setSummary] = useState<string[]>([]);
  const [originalQuestionnaire] = useLocalStorage("questionnaire", null);

  useEffect(() => {
    const fetchNewPlan = async () => {
      if (!plan || !originalQuestionnaire) {
          toast({ variant: "destructive", title: "Error", description: "Missing previous plan or user preferences." });
          setIsLoading(false);
          return;
      };

      try {
        const result = await generateWeeklyPlanUpdate({
          previousPlan: plan,
          questionnaireResponses: originalQuestionnaire,
        });

        if (result && result.updatedPlan && result.changesSummary) {
          setNewPlan({ ...result.updatedPlan, completion: {} });
          setSummary(result.changesSummary);
        } else {
          throw new Error("Invalid response from AI.");
        }
      } catch (error) {
        console.error("Failed to generate weekly update:", error);
        toast({
          variant: "destructive",
          title: "Failed to Update Plan",
          description: "Could not generate your new weekly plan. Please try again later.",
        });
      } finally {
        setIsLoading(false);
      }
    };

    fetchNewPlan();
  }, [plan, originalQuestionnaire, toast]);

  const handleApprove = () => {
    if (newPlan) {
      onPlanChange(newPlan);
      toast({
        title: "Plan Approved!",
        description: "Your new weekly schedule is now active.",
      });
      onBack();
    }
  };

  return (
    <div className="flex flex-col h-full">
      <Button variant="ghost" onClick={onBack} className="absolute top-4 left-4 md:top-6 md:left-6">
        <ArrowLeft className="mr-2 h-4 w-4" /> Back to Dashboard
      </Button>
      <div className="flex-grow flex items-center justify-center">
        <Card className="w-full max-w-lg">
          <CardHeader>
            <CardTitle>New Weekly Plan Review</CardTitle>
            <CardDescription>
              Here’s the AI-optimized plan for your upcoming week.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="flex flex-col items-center justify-center min-h-[200px] gap-4">
                <LoadingSpinner className="h-8 w-8" />
                <p className="text-muted-foreground">Analyzing your progress and building your new plan...</p>
              </div>
            ) : (
              <div className="space-y-4">
                <div>
                  <h3 className="font-semibold flex items-center gap-2 mb-2">
                    <Sparkles className="h-5 w-5 text-primary" /> Key Changes
                  </h3>
                  <ul className="list-disc list-inside space-y-1 text-sm text-muted-foreground">
                    {summary.map((item, index) => (
                      <li key={index}>{item}</li>
                    ))}
                  </ul>
                </div>
                <div className="max-h-60 overflow-y-auto rounded-lg border p-2 space-y-2">
                    {newPlan?.dailyTimetable.map(day => (
                        <div key={day.day}>
                            <h4 className="font-bold text-sm mb-1">{day.day}</h4>
                            <div className="flex flex-col gap-1">
                                {day.schedule.map((slot, i) => (
                                     <div key={i} className="text-xs bg-accent/50 p-1 rounded-sm">
                                        <span className="font-medium">{slot.timeSlot}:</span> {slot.subject}
                                     </div>
                                ))}
                            </div>
                        </div>
                    ))}
                </div>
              </div>
            )}
          </CardContent>
          <CardFooter className="flex justify-between">
            <Button variant="ghost" onClick={onBack} disabled={isLoading}>
              Later
            </Button>
            <Button onClick={handleApprove} disabled={isLoading || !newPlan}>
              <Check className="mr-2 h-4 w-4" /> Approve Plan
            </Button>
          </CardFooter>
        </Card>
      </div>
    </div>
  );
}
