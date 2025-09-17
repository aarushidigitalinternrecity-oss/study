
"use client";

import { useState } from "react";
import { generatePersonalizedStudyPlan } from "@/ai/flows/generate-personalized-study-plan";
import { useToast } from "@/hooks/use-toast";
import useLocalStorage from "@/hooks/use-local-storage";
import type { StudyPlan, StudyPlanFormValues } from "@/lib/types";

import { QuestionnaireForm } from "@/components/questionnaire-form";
import { StudyPlanView } from "@/components/study-plan-view";
import { LoadingSpinner } from "@/components/loading-spinner";
import { Button } from "@/components/ui/button";
import { Edit, Save, RefreshCw } from "lucide-react";

export function StudyPlanTab() {
  const [plan, setPlan, isPlanInitialized] = useLocalStorage<StudyPlan | null>(
    "studyPlan",
    null
  );
  const [, setQuestionnaireData] = useLocalStorage<StudyPlanFormValues | null>(
      "questionnaire",
      null
  );
  const [isLoading, setIsLoading] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const { toast } = useToast();

  const handleFormSubmit = async (data: StudyPlanFormValues) => {
    setIsLoading(true);
    setIsEditing(false);
    try {
      setQuestionnaireData(data);
      const result = await generatePersonalizedStudyPlan(data);
      if (result && result.dailyTimetable) {
        setPlan({ ...result, completion: {} });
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
    setQuestionnaireData(null);
    setIsEditing(false);
  };

  const renderContent = () => {
    if (!isPlanInitialized || isLoading) {
      return (
        <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
          <LoadingSpinner className="h-8 w-8" />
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
    <div className="relative">
      {renderContent()}

      {isPlanInitialized && !isLoading && plan && (
        <div className="fixed bottom-24 right-6 flex flex-col gap-4 z-10">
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

          <Button
            size="icon"
            variant="secondary"
            className="rounded-full h-14 w-14 shadow-lg"
            onClick={handleReset}
            aria-label="Create New Plan"
          >
            <RefreshCw className="h-6 w-6" />
          </Button>
        </div>
      )}
    </div>
  );
}
