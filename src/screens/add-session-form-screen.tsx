
"use client";

import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { StudyPlan } from "@/lib/types";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowLeft } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const subjects = ["Physics", "Chemistry", "Biology", "Math", "Revision", "Break", "Other"];

const sessionSchema = z.object({
  subject: z.string().min(1, "Subject is required"),
  topic: z.string().optional(),
  timeSlot: z.string().regex(/^(\d{1,2}:\d{2}\s?[ap]m)-(\d{1,2}:\d{2}\s?[ap]m)$/i, "Invalid format. Use '9:00am-10:00am'"),
});

type SessionFormValues = z.infer<typeof sessionSchema>;

interface AddSessionFormScreenProps {
  onBack: () => void;
  plan: StudyPlan | null;
  onPlanChange: (newPlan: StudyPlan) => void;
}

export function AddSessionFormScreen({ onBack, plan, onPlanChange }: AddSessionFormScreenProps) {
  const { toast } = useToast();
  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<SessionFormValues>({
    resolver: zodResolver(sessionSchema),
    defaultValues: { subject: "", topic: "", timeSlot: "" },
  });

  const onSubmit = (data: SessionFormValues) => {
    if(!plan) return;

    const today = new Date();
    const dayIndex = (today.getDay() + 6) % 7; // Monday = 0

    const newPlan = JSON.parse(JSON.stringify(plan));
    newPlan.dailyTimetable[dayIndex].schedule.push({
      subject: data.subject,
      topic: data.topic,
      timeSlot: data.timeSlot,
    });
    
    newPlan.dailyTimetable[dayIndex].schedule.sort((a: any, b: any) => {
        const timeA = new Date(`1970/01/01 ${a.timeSlot.split('-')[0].trim().replace(/\s/g, '')}`);
        const timeB = new Date(`1970/01/01 ${b.timeSlot.split('-')[0].trim().replace(/\s/g, '')}`);
        return timeA.getTime() - timeB.getTime();
    });

    onPlanChange(newPlan);
    toast({ title: "✅ Session added", description: `${data.subject} has been added to your plan for today.` });
    onBack();
  };

  return (
    <div className="flex flex-col h-full">
      <Button variant="ghost" onClick={onBack} className="absolute top-4 left-4 md:top-6 md:left-6">
        <ArrowLeft className="mr-2 h-4 w-4" /> Back to Dashboard
      </Button>
       <div className="flex-grow flex items-center justify-center">
            <Card className="w-full max-w-md">
                <CardHeader>
                    <CardTitle>Add Study Session</CardTitle>
                    <CardDescription>Add a new session to your plan for today.</CardDescription>
                </CardHeader>
                 <form onSubmit={handleSubmit(onSubmit)}>
                    <CardContent className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="subject">Subject</Label>
                            <Controller
                            name="subject"
                            control={control}
                            render={({ field }) => (
                                <Select onValueChange={field.onChange} value={field.value}>
                                <SelectTrigger id="subject">
                                    <SelectValue placeholder="Select a subject" />
                                </SelectTrigger>
                                <SelectContent>
                                    {subjects.map((s) => (
                                    <SelectItem key={s} value={s}>
                                        {s}
                                    </SelectItem>
                                    ))}
                                </SelectContent>
                                </Select>
                            )}
                            />
                            {errors.subject && <p className="text-sm text-destructive">{errors.subject.message}</p>}
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="topic">Topic (optional)</Label>
                            <Controller
                            name="topic"
                            control={control}
                            render={({ field }) => <Input id="topic" {...field} />}
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="timeSlot">Time Slot</Label>
                            <Controller
                            name="timeSlot"
                            control={control}
                            render={({ field }) => <Input id="timeSlot" placeholder="e.g., 2:00pm-3:00pm" {...field} />}
                            />
                            {errors.timeSlot && <p className="text-sm text-destructive">{errors.timeSlot.message}</p>}
                        </div>
                    </CardContent>
                    <CardFooter className="flex justify-end gap-2">
                        <Button type="button" variant="ghost" onClick={onBack}>Cancel</Button>
                        <Button type="submit">Add Session</Button>
                    </CardFooter>
                 </form>
            </Card>
      </div>
    </div>
  );
}
