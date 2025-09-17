"use client";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import {
  Award,
  BarChart,
  Edit,
  Flame,
  LineChart,
  Plus,
  RefreshCcw,
  Target,
  Timer,
} from "lucide-react";

const quickActions = [
  { text: "Focus Timer", icon: Timer, action: () => {} },
  { text: "Adaptive Update", icon: RefreshCcw, action: () => {} },
  { text: "Today's Goals", icon: Target, action: () => {} },
  { text: "Add Session", icon: Plus, action: () => {} },
  { text: "Edit Plan", icon: Edit, action: () => {} },
];

export function DashboardView() {
  // Mock data for now
  const weeklyCompletion = 65;
  const streak = 4;
  const nextSession = "Physics - 10:00 AM";
  const motivation = "The secret to getting ahead is getting started.";
  const achievement = "70% Weekly Completion";

  return (
    <div className="space-y-6">
      <Card className="w-full shadow-lg border-none bg-gradient-to-br from-primary/80 to-accent/80 text-primary-foreground">
        <CardHeader>
          <CardTitle className="text-2xl font-bold text-white">
            StudyFlow
          </CardTitle>
          <CardDescription className="text-white/90">
            Your personalized study coach
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-center italic text-white/90">"{motivation}"</p>
          <div className="p-3 bg-white/20 rounded-lg text-center">
            <h4 className="font-semibold text-white">Next Session:</h4>
            <p className="font-bold text-white">{nextSession}</p>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-medium">Weekly Completion</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{weeklyCompletion}%</div>
            <Progress value={weeklyCompletion} className="h-2 mt-2" />
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-medium">Current Streak</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <Flame className="w-7 h-7 text-amber-500" />
              <div className="text-2xl font-bold">{streak} Days</div>
            </div>
          </CardContent>
        </Card>
      </div>
      
      <Card>
          <CardHeader>
              <CardTitle>Quick Actions</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 text-center">
              {quickActions.map((action, index) => (
                  <div key={index} className="flex flex-col items-center gap-2">
                      <Button variant="outline" size="icon" className="h-14 w-14 rounded-full" onClick={action.action}>
                          <action.icon className="h-6 w-6" />
                      </Button>
                      <span className="text-sm font-medium">{action.text}</span>
                  </div>
              ))}
          </CardContent>
      </Card>
      
      <Card>
          <CardHeader>
              <CardTitle>Reports</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
              <div className="flex items-center gap-4 p-3 rounded-lg bg-accent/50">
                  <BarChart className="w-6 h-6 text-primary"/>
                  <p>Weekly Subject Breakdown (Coming Soon)</p>
              </div>
              <div className="flex items-center gap-4 p-3 rounded-lg bg-accent/50">
                  <LineChart className="w-6 h-6 text-primary"/>
                  <p>Daily Completion Trend (Coming Soon)</p>
              </div>
          </CardContent>
      </Card>

      <Card>
        <CardHeader>
            <CardTitle>Achievements</CardTitle>
        </CardHeader>
        <CardContent>
            <div className="flex items-center gap-4 p-4 rounded-lg bg-amber-400/20">
              <Award className="w-8 h-8 text-amber-500" />
              <div>
                <h4 className="font-bold">On Fire!</h4>
                <p className="text-sm text-muted-foreground">{achievement}</p>
              </div>
            </div>
        </CardContent>
      </Card>

    </div>
  );
}
