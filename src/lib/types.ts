import type {
  PersonalizedStudyPlanInput,
  PersonalizedStudyPlanOutput,
} from "@/ai/flows/generate-personalized-study-plan";

export type StudyPlan = PersonalizedStudyPlanOutput;
export type StudyPlanFormValues = PersonalizedStudyPlanInput;
export type DaySchedule = StudyPlan["dailyTimetable"][0];
export type TimeSlot = DaySchedule["schedule"][0];
