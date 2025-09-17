
"use client";

import React from "react";
import type { StudyPlan, DaySchedule, TimeSlot } from "@/lib/types";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Progress } from "@/components/ui/progress";
import { Trash2, Plus } from "lucide-react";
import { WeeklyStreak } from "./weekly-streak";

const subjects = [
  "Physics",
  "Chemistry",
  "Biology",
  "Math",
  "Revision",
  "Break",
  "Other",
];

interface StudyPlanViewProps {
  plan: StudyPlan;
  isEditing: boolean;
  onPlanChange: (newPlan: StudyPlan) => void;
}

export function StudyPlanView({
  plan,
  isEditing,
  onPlanChange,
}: StudyPlanViewProps) {
  const handleTimeSlotChange = (
    dayIndex: number,
    slotIndex: number,
    field: keyof TimeSlot,
    value: string
  ) => {
    const newPlan = JSON.parse(JSON.stringify(plan));
    newPlan.dailyTimetable[dayIndex].schedule[slotIndex][field] = value;
    onPlanChange(newPlan);
  };

  const handleRemoveSlot = (dayIndex: number, slotIndex: number) => {
    const newPlan = JSON.parse(JSON.stringify(plan));
    newPlan.dailyTimetable[dayIndex].schedule.splice(slotIndex, 1);
    onPlanChange(newPlan);
  };

  const handleAddSlot = (dayIndex: number) => {
    const newPlan = JSON.parse(JSON.stringify(plan));
    newPlan.dailyTimetable[dayIndex].schedule.push({
      timeSlot: "12:00pm-1:00pm",
      subject: "Break",
      topic: "Lunch",
    });
    onPlanChange(newPlan);
  };

  const handleToggleDone = (dayIndex: number, slotIndex: number) => {
    const newPlan = JSON.parse(JSON.stringify(plan));
    const completionKey = `${dayIndex}-${slotIndex}`;
    newPlan.completion[completionKey] = !newPlan.completion[completionKey];
    onPlanChange(newPlan);
  };

  const calculateDailyCompletion = (day: DaySchedule, dayIndex: number) => {
    const studySlots = day.schedule.filter(s => s.subject !== "Break");
    const totalSlots = studySlots.length;
    if (totalSlots === 0) return 0;
    
    const completedSlots = day.schedule.filter(
      (slot, slotIndex) => slot.subject !== "Break" && plan.completion[`${dayIndex}-${slotIndex}`]
    ).length;

    return (completedSlots / totalSlots) * 100;
  };

  return (
    <div className="space-y-6">
      <WeeklyStreak plan={plan} />
      {plan.dailyTimetable.map((day: DaySchedule, dayIndex: number) => {
        const dailyCompletion = calculateDailyCompletion(day, dayIndex);
        return (
          <Card
            key={day.day}
            className="shadow-md border-none overflow-hidden"
          >
            <CardHeader className="bg-card-foreground/5 dark:bg-card-foreground/10">
              <CardTitle className="font-headline text-xl">{day.day}</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <div className="divide-y divide-border">
                {day.schedule.map((slot, slotIndex) => (
                  <div key={slotIndex} className="flex items-center gap-4 p-4">
                    {isEditing ? (
                      <>
                        <Input
                          type="text"
                          value={slot.timeSlot}
                          onChange={(e) =>
                            handleTimeSlotChange(
                              dayIndex,
                              slotIndex,
                              "timeSlot",
                              e.target.value
                            )
                          }
                          className="w-28"
                        />
                        <div className="flex-grow">
                          <Select
                            value={slot.subject}
                            onValueChange={(value) =>
                              handleTimeSlotChange(
                                dayIndex,
                                slotIndex,
                                "subject",
                                value
                              )
                            }
                          >
                            <SelectTrigger>
                              <SelectValue placeholder="Select subject" />
                            </SelectTrigger>
                            <SelectContent>
                              {subjects.map((s) => (
                                <SelectItem key={s} value={s}>
                                  {s}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <Input
                            type="text"
                            value={slot.topic || ""}
                            onChange={(e) =>
                              handleTimeSlotChange(
                                dayIndex,
                                slotIndex,
                                "topic",
                                e.target.value
                              )
                            }
                            placeholder="Topic (optional)"
                            className="mt-2"
                          />
                        </div>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleRemoveSlot(dayIndex, slotIndex)}
                        >
                          <Trash2 className="h-5 w-5 text-destructive" />
                        </Button>
                      </>
                    ) : (
                      <>
                        <Checkbox
                          id={`${day.day}-${slotIndex}`}
                          checked={
                            plan.completion[`${dayIndex}-${slotIndex}`] || false
                          }
                          onCheckedChange={() =>
                            handleToggleDone(dayIndex, slotIndex)
                          }
                          disabled={slot.subject === 'Break'}
                        />
                        <div className="w-24 text-muted-foreground font-medium">
                          {slot.timeSlot}
                        </div>
                        <div className="flex-grow">
                          <p
                            className={`font-semibold ${
                              plan.completion[`${dayIndex}-${slotIndex}`]
                                ? "line-through text-muted-foreground"
                                : ""
                            }`}
                          >
                            {slot.subject}
                          </p>
                          {slot.topic && (
                            <p
                              className={`text-sm ${
                                plan.completion[`${dayIndex}-${slotIndex}`]
                                  ? "line-through text-muted-foreground"
                                  : "text-muted-foreground"
                              }`}
                            >
                              {slot.topic}
                            </p>
                          )}
                        </div>
                      </>
                    )}
                  </div>
                ))}
              </div>
              {isEditing && (
                <div className="p-4 bg-gray-50 dark:bg-gray-900">
                  <Button
                    variant="outline"
                    className="w-full"
                    onClick={() => handleAddSlot(dayIndex)}
                  >
                    <Plus className="mr-2 h-4 w-4" /> Add Session
                  </Button>
                </div>
              )}
            </CardContent>
            {!isEditing && day.schedule.filter(s => s.subject !== "Break").length > 0 && (
              <CardFooter className="p-4 bg-card-foreground/5 dark:bg-card-foreground/10">
                <div className="w-full flex items-center gap-4">
                  <span className="text-sm text-muted-foreground w-24">
                    Completion
                  </span>
                  <Progress value={dailyCompletion} className="h-2" />
                  <span className="text-sm font-bold w-12 text-right">
                    {Math.round(dailyCompletion)}%
                  </span>
                </div>
              </CardFooter>
            )}
          </Card>
        );
      })}
    </div>
  );
}

    