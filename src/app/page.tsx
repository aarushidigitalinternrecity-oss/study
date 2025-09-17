
"use client";

import { useState } from "react";
import { Home as HomeIcon, ListChecks, BarChart2, Settings } from "lucide-react";

import { DashboardView } from "@/components/dashboard-view";
import { StudyPlanTab } from "@/components/study-plan-tab";
import useLocalStorage from "@/hooks/use-local-storage";
import type { StudyPlan } from "@/lib/types";

import { FocusTimerScreen } from "@/screens/focus-timer-screen";
import { AdaptivePlanScreen } from "@/screens/adaptive-plan-screen";
import { ProgressTrackerScreen } from "@/screens/progress-tracker-screen";
import { AddSessionFormScreen } from "@/screens/add-session-form-screen";
import { AnalyticsScreen } from "@/screens/analytics-screen";
import { WeeklyReviewScreen } from "@/screens/weekly-review-screen";

const tabs = [
  { name: "Dashboard", icon: HomeIcon },
  { name: "Study Plan", icon: ListChecks },
  { name: "Analytics", icon: BarChart2 },
  { name: "Settings", icon: Settings },
];

export type Screen = "Dashboard" | "FocusTimer" | "AdaptivePlan" | "ProgressTracker" | "AddSession" | "WeeklyReview";


export default function HomePage() {
  const [activeTab, setActiveTab] = useState("Dashboard");
  const [currentScreen, setCurrentScreen] = useState<Screen>("Dashboard");
  
  const [plan, setPlan] = useLocalStorage<StudyPlan | null>("studyPlan", null);

  const handlePlanChange = (newPlan: StudyPlan) => {
    setPlan(newPlan);
  };
  
  const navigateTo = (screen: Screen) => {
      setCurrentScreen(screen);
  };

  const renderActiveContent = () => {
    switch (currentScreen) {
        case "FocusTimer":
            return <FocusTimerScreen onBack={() => navigateTo("Dashboard")} plan={plan} onPlanChange={handlePlanChange} />;
        case "AdaptivePlan":
            return <AdaptivePlanScreen onBack={() => navigateTo("Dashboard")} plan={plan} onPlanChange={handlePlanChange} />;
        case "ProgressTracker":
            return <ProgressTrackerScreen onBack={() => navigateTo("Dashboard")} plan={plan} onPlanChange={handlePlanChange} />;
        case "AddSession":
            return <AddSessionFormScreen onBack={() => navigateTo("Dashboard")} plan={plan} onPlanChange={handlePlanChange} />;
        case "WeeklyReview":
            return <WeeklyReviewScreen onBack={() => navigateTo("Dashboard")} plan={plan} onPlanChange={handlePlanChange} />;
        default:
             if (activeTab === "Dashboard") {
                return <DashboardView navigateTo={navigateTo} plan={plan} />;
            }
            if (activeTab === "Study Plan") {
                return <StudyPlanTab />;
            }
            if (activeTab === "Analytics") {
                return <AnalyticsScreen plan={plan} />;
            }
            if (activeTab === "Settings") {
                return <div className="flex justify-center items-center h-full"><p className="text-muted-foreground">Settings Coming Soon</p></div>;
            }
            return null;
    }
  }
  
  const getHeaderTitle = () => {
    if (currentScreen !== 'Dashboard') {
        switch(currentScreen){
            case 'FocusTimer': return 'Focus Timer';
            case 'AdaptivePlan': return 'Adaptive Plan Update';
            case 'ProgressTracker': return 'Today\'s Progress';
            case 'AddSession': return 'Add Study Session';
            case 'WeeklyReview': return 'Weekly Plan Review';
            default: return 'Dashboard';
        }
    }
    return activeTab;
  }

  return (
    <div className="min-h-screen bg-background font-body flex flex-col">
      <header className="p-4 border-b sticky top-0 bg-background/95 backdrop-blur-sm z-10">
        <h1 className="text-2xl font-bold font-headline text-primary text-center">
          {getHeaderTitle()}
        </h1>
      </header>

      <main className="flex-grow p-4 md:p-6 pb-24">
        {renderActiveContent()}
      </main>

      <nav className="fixed bottom-0 left-0 right-0 bg-card border-t shadow-t-lg z-20">
        <div className="grid grid-cols-4 gap-2 px-2 py-2">
          {tabs.map((tab) => (
            <button
              key={tab.name}
              onClick={() => {
                  setActiveTab(tab.name);
                  setCurrentScreen("Dashboard");
              }}
              className={`flex flex-col items-center justify-center gap-1 p-2 rounded-lg transition-colors ${
                activeTab === tab.name && currentScreen === 'Dashboard'
                  ? "bg-primary/10 text-primary"
                  : "text-muted-foreground hover:bg-accent"
              }`}
            >
              <tab.icon className="w-6 h-6" />
              <span className="text-xs font-medium">{tab.name}</span>
            </button>
          ))}
        </div>
      </nav>
    </div>
  );
}
