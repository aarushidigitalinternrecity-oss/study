
"use client";

import { useState } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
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

const subjects = ["Physics", "Chemistry", "Biology", "Math", "Revision", "Break", "Other"];

const sessionSchema = z.object({
  subject: z.string().min(1, "Subject is required"),
  topic: z.string().optional(),
  timeSlot: z.string().regex(/^(\d{1,2}:\d{2}\s?[ap]m)-(\d{1,2}:\d{2}\s?[ap]m)$/i, "Invalid format. Use '9:00am-10:00am'"),
});

type SessionFormValues = z.infer<typeof sessionSchema>;

interface AddSessionModalProps {
  isOpen: boolean;
  onClose: () => void;
  plan: StudyPlan;
  onPlanChange: (newPlan: StudyPlan) => void;
}

export function AddSessionModal({ isOpen, onClose, plan, onPlanChange }: AddSessionModalProps) {
  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<SessionFormValues>({
    resolver: zodResolver(sessionSchema),
    defaultValues: { subject: "", topic: "", timeSlot: "" },
  });

  const onSubmit = (data: SessionFormValues) => {
    const today = new Date();
    const dayIndex = (today.getDay() + 6) % 7; // Monday = 0

    const newPlan = JSON.parse(JSON.stringify(plan));
    newPlan.dailyTimetable[dayIndex].schedule.push({
      subject: data.subject,
      topic: data.topic,
      timeSlot: data.timeSlot,
    });
    
    // Sort today's schedule by time
    newPlan.dailyTimetable[dayIndex].schedule.sort((a: any, b: any) => {
        const timeA = new Date(`1970/01/01 ${a.timeSlot.split('-')[0].trim().replace(/\s/g, '')}`);
        const timeB = new Date(`1970/01/01 ${b.timeSlot.split('-')[0].trim().replace(/\s/g, '')}`);
        return timeA.getTime() - timeB.getTime();
    });

    onPlanChange(newPlan);
    reset();
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add Study Session</DialogTitle>
          <DialogDescription>Add a new session to your plan for today.</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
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
          <DialogFooter>
            <Button type="button" variant="ghost" onClick={onClose}>Cancel</Button>
            <Button type="submit">Add Session</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
