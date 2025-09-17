'use server';
/**
 * @fileOverview This file defines a Genkit flow for generating a personalized study plan based on user questionnaire responses.
 *
 * The flow takes user inputs about their study habits, difficult subjects, and exam timelines,
 * and generates a tailored daily study plan, optimizing subject prioritization, time allocation,
 * and revision scheduling.
 *
 * @exports `generatePersonalizedStudyPlan` - The main function to trigger the study plan generation flow.
 * @exports `PersonalizedStudyPlanInput` - The TypeScript type definition for the input to the flow.
 * @exports `PersonalizedStudyPlanOutput` - The TypeScript type definition for the output of the flow.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const PersonalizedStudyPlanInputSchema = z.object({
  difficultSubject: z.enum(['Physics', 'Chemistry', 'Biology', 'Math', 'Other']).describe('The subject the user finds most difficult.'),
  studyHours: z.enum(['1-2', '3-4', '5-6', '7+']).describe('The number of hours the user can study daily.'),
  preferredStudyTime: z.enum(['Morning', 'Afternoon', 'Evening', 'Night']).describe('The preferred time of day for studying.'),
  monthsLeft: z.enum(['1', '3', '6', '12']).describe('The number of months left until the exam.'),
  revisionPreference: z.enum(['Daily', 'Weekly']).describe('The user\'s preference for daily or weekly revision.'),
});
export type PersonalizedStudyPlanInput = z.infer<typeof PersonalizedStudyPlanInputSchema>;

const PersonalizedStudyPlanOutputSchema = z.object({
  dailyTimetable: z.array(
    z.object({
      day: z.string().describe('The day of the week (e.g., Monday).'),
      schedule: z.array(
        z.object({
          timeSlot: z.string().describe('The time slot for the subject (e.g., 7-9 am).'),
          subject: z.string().describe('The subject to study during this time slot (e.g., Physics).'),
          topic: z.string().optional().describe('Optional specific topic for the time slot (e.g., Mechanics).')
        })
      ).describe('The schedule for the day.')
    })
  ).describe('A list of daily schedules, each containing the day and its corresponding subject schedule.')
});
export type PersonalizedStudyPlanOutput = z.infer<typeof PersonalizedStudyPlanOutputSchema>;

export async function generatePersonalizedStudyPlan(input: PersonalizedStudyPlanInput): Promise<PersonalizedStudyPlanOutput> {
  return personalizedStudyPlanFlow(input);
}

const studyPlanPrompt = ai.definePrompt({
  name: 'studyPlanPrompt',
  input: {schema: PersonalizedStudyPlanInputSchema},
  output: {schema: PersonalizedStudyPlanOutputSchema},
  prompt: `You are an AI study plan generator. Generate a personalized daily study plan based on the following questionnaire responses:

Difficult Subject: {{{difficultSubject}}}
Study Hours: {{{studyHours}}}
Preferred Study Time: {{{preferredStudyTime}}}
Months Left: {{{monthsLeft}}}
Revision Preference: {{{revisionPreference}}}

Consider these rules when generating the plan:
- Weak subject should have more focus, especially early in the day.
- Limited study time requires a compact schedule.
- Long exam preparation allows for spaced learning and revision cycles.

Ensure that the output is a JSON object which contains a 'dailyTimetable' field. The 'dailyTimetable' field should be an array of objects, where each object represents a day and has a 'day' field (e.g., "Monday") and a 'schedule' field. The 'schedule' field should be an array of objects, where each object contains 'timeSlot' (e.g., "7-9 am") and 'subject' (e.g., "Physics"). Add a 'topic' field optionally.
`,
});

const personalizedStudyPlanFlow = ai.defineFlow(
  {
    name: 'personalizedStudyPlanFlow',
    inputSchema: PersonalizedStudyPlanInputSchema,
    outputSchema: PersonalizedStudyPlanOutputSchema,
  },
  async input => {
    const {output} = await studyPlanPrompt(input);
    return output!;
  }
);
