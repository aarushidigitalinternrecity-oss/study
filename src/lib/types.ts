import type {
  PersonalizedStudyPlanInput,
  PersonalizedStudyPlanOutput,
} from "@/ai/flows/generate-personalized-study-plan";

export type StudyPlan = PersonalizedStudyPlanOutput & {
  completion: Record<string, boolean>; // key: day-slotIndex, value: isDone
};
export type StudyPlanFormValues = PersonalizedStudyPlanInput;
export type DaySchedule = PersonalizedStudyPlanOutput["dailyTimetable"][0];
export type TimeSlot = DaySchedule["schedule"][0];
