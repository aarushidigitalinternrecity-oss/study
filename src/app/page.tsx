"use client";

import { useState } from "react";
import { generatePersonalizedStudyPlan } from "@/ai/flows/generate-personalized-study-plan";
import { useToast } from "@/hooks/use-toast";
import useLocalStorage from "@/hooks/use-local-storage";
import type { StudyPlan, StudyPlanFormValues } from "@/lib/types";

import { QuestionnaireForm } from "@/components/questionnaire-form";
import { StudyPlanView } from "@/components/study-plan-view";
import { LoadingSpinner } from "@/components/loading-spinner";
import { HeroCard } from "@/components/hero-card";
import { Button } from "@/components/ui/button";
import { Edit, Save, Plus, RefreshCw } from "lucide-react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";

export default function Home() {
  const [plan, setPlan, isPlanInitialized] = useLocalStorage<StudyPlan | null>(
    "studyPlan",
    null
  );
  const [isLoading, setIsLoading] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const { toast } = useToast();

  const handleFormSubmit = async (data: StudyPlanFormValues) => {
    setIsLoading(true);
    setIsEditing(false);
    try {
      const result = await generatePersonalizedStudyPlan(data);
      if (result && result.dailyTimetable) {
        setPlan(result);
        toast({
          title: "Success!",
          description: "Your personalized study plan is ready.",
        });
      } else {
        throw new Error("Generated plan is invalid.");
      }
    } catch (error) {
      console.error(error);
      toast({
        variant: "destructive",
        title: "Oh no! Something went wrong.",
        description:
          "We couldn't generate your study plan. Please try again later.",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handlePlanUpdate = (updatedPlan: StudyPlan) => {
    setPlan(updatedPlan);
  };

  const handleSave = () => {
    setIsEditing(false);
    toast({
      title: "Plan Saved",
      description: "Your changes have been successfully saved.",
    });
  };

  const handleReset = () => {
    setPlan(null);
    setIsEditing(false);
  };

  const renderContent = () => {
    if (!isPlanInitialized || isLoading) {
      return (
        <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
          <LoadingSpinner />
          <p className="text-muted-foreground">
            {isLoading
              ? "Generating your personalized plan..."
              : "Loading your plan..."}
          </p>
        </div>
      );
    }

    if (plan) {
      return (
        <StudyPlanView
          plan={plan}
          isEditing={isEditing}
          onPlanChange={handlePlanUpdate}
        />
      );
    }

    return <QuestionnaireForm onSubmit={handleFormSubmit} />;
  };

  return (
    <div className="min-h-screen bg-background font-body">
      <header className="py-4 px-6">
        <h1 className="text-2xl font-bold font-headline text-primary">
          StudyFlow
        </h1>
        <p className="text-muted-foreground">
          Your personal AI-powered study planner
        </p>
      </header>
      <main className="p-4 md:p-6 pb-24">
        <HeroCard />
        <div className="mt-8">{renderContent()}</div>
      </main>

      {isPlanInitialized && !isLoading && (
        <div className="fixed bottom-6 right-6 flex flex-col gap-4">
          {plan && (
            <>
              {isEditing ? (
                <Button
                  size="icon"
                  className="rounded-full h-14 w-14 shadow-lg"
                  onClick={handleSave}
                  aria-label="Save Plan"
                >
                  <Save className="h-6 w-6" />
                </Button>
              ) : (
                <Button
                  size="icon"
                  className="rounded-full h-14 w-14 shadow-lg"
                  onClick={() => setIsEditing(true)}
                  aria-label="Edit Plan"
                >
                  <Edit className="h-6 w-6" />
                </Button>
              )}
            </>
          )}
          {plan && (
            <Button
              size="icon"
              variant="secondary"
              className="rounded-full h-14 w-14 shadow-lg"
              onClick={handleReset}
              aria-label="Create New Plan"
            >
              <RefreshCw className="h-6 w-6" />
            </Button>
          )}
        </div>
      )}
    </div>
  );
}
