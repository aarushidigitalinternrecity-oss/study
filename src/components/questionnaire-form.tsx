"use client";

import { useState } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import type { StudyPlanFormValues } from "@/lib/types";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { ArrowLeft } from "lucide-react";

const formSchema = z.object({
  difficultSubject: z.enum(["Physics", "Chemistry", "Biology", "Math", "Other"]),
  studyHours: z.enum(["1-2", "3-4", "5-6", "7+"]),
  preferredStudyTime: z.enum(["Morning", "Afternoon", "Evening", "Night"]),
  monthsLeft: z.enum(["1", "3", "6", "12"]),
  revisionPreference: z.enum(["Daily", "Weekly"]),
});

const questions = [
  {
    name: "difficultSubject",
    title: "Which subject do you find most difficult?",
    options: ["Physics", "Chemistry", "Biology", "Math", "Other"],
  },
  {
    name: "studyHours",
    title: "How many hours can you study daily?",
    options: ["1-2", "3-4", "5-6", "7+"],
  },
  {
    name: "preferredStudyTime",
    title: "When do you prefer to study?",
    options: ["Morning", "Afternoon", "Evening", "Night"],
  },
  {
    name: "monthsLeft",
    title: "How many months are left for your exam?",
    options: ["1", "3", "6", "12"],
  },
  {
    name: "revisionPreference",
    title: "Do you prefer revision daily or weekly?",
    options: ["Daily", "Weekly"],
  },
] as const;

export function QuestionnaireForm({
  onSubmit,
}: {
  onSubmit: (data: StudyPlanFormValues) => void;
}) {
  const [step, setStep] = useState(0);

  const form = useForm<StudyPlanFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      difficultSubject: "Physics",
      studyHours: "3-4",
      preferredStudyTime: "Morning",
      monthsLeft: "3",
      revisionPreference: "Daily",
    },
  });

  const currentQuestion = questions[step];

  const handleNext = async () => {
    const isValid = await form.trigger(currentQuestion.name);
    if (isValid) {
      if (step < questions.length - 1) {
        setStep(step + 1);
      } else {
        form.handleSubmit(onSubmit)();
      }
    }
  };

  const handleBack = () => {
    if (step > 0) {
      setStep(step - 1);
    }
  };

  return (
    <Card className="w-full max-w-lg mx-auto shadow-lg border-none">
      <CardHeader>
        <CardTitle className="font-headline text-2xl">
          Create Your Study Plan
        </CardTitle>
        <CardDescription>
          Answer a few questions to get a personalized plan.
        </CardDescription>
        <div className="flex items-center gap-2 pt-2">
          {questions.map((_, index) => (
            <div
              key={index}
              className={`h-2 flex-1 rounded-full ${
                index <= step ? "bg-primary" : "bg-accent"
              }`}
            />
          ))}
        </div>
      </CardHeader>
      <CardContent>
        <form onSubmit={(e) => e.preventDefault()}>
          <div className="grid w-full items-center gap-4">
            <Controller
              control={form.control}
              name={currentQuestion.name}
              render={({ field }) => (
                <RadioGroup
                  onValueChange={field.onChange}
                  defaultValue={field.value}
                  className="flex flex-col space-y-2"
                >
                  <Label className="text-base font-semibold">
                    {currentQuestion.title}
                  </Label>
                  {currentQuestion.options.map((option) => (
                    <div key={option} className="flex items-center space-x-2">
                      <RadioGroupItem value={option} id={option} />
                      <Label htmlFor={option} className="text-base font-normal">
                        {option}
                      </Label>
                    </div>
                  ))}
                </RadioGroup>
              )}
            />
          </div>
        </form>
      </CardContent>
      <CardFooter className="flex justify-between">
        <Button variant="ghost" onClick={handleBack} disabled={step === 0}>
          <ArrowLeft className="mr-2 h-4 w-4" /> Back
        </Button>
        <Button onClick={handleNext}>
          {step === questions.length - 1 ? "Generate Plan" : "Next"}
        </Button>
      </CardFooter>
    </Card>
  );
}
