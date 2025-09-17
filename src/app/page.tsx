"use client";

import { useState } from "react";
import { Home as HomeIcon, ListChecks, BarChart2, Settings } from "lucide-react";

import { DashboardView } from "@/components/dashboard-view";
import { StudyPlanTab } from "@/components/study-plan-tab";

const tabs = [
  { name: "Dashboard", icon: HomeIcon, content: DashboardView },
  { name: "Study Plan", icon: ListChecks, content: StudyPlanTab },
  { name: "Analytics", icon: BarChart2, content: () => <div className="flex justify-center items-center h-full"><p className="text-muted-foreground">Analytics Coming Soon</p></div> },
  { name: "Settings", icon: Settings, content: () => <div className="flex justify-center items-center h-full"><p className="text-muted-foreground">Settings Coming Soon</p></div> },
];

export default function HomePage() {
  const [activeTab, setActiveTab] = useState("Dashboard");

  const ActiveContent = tabs.find((tab) => tab.name === activeTab)?.content || (() => null);

  return (
    <div className="min-h-screen bg-background font-body flex flex-col">
      <header className="p-4 border-b sticky top-0 bg-background/95 backdrop-blur-sm z-10">
        <h1 className="text-2xl font-bold font-headline text-primary text-center">
          {activeTab}
        </h1>
      </header>

      <main className="flex-grow p-4 md:p-6 pb-24">
        <ActiveContent />
      </main>

      <nav className="fixed bottom-0 left-0 right-0 bg-card border-t shadow-t-lg z-20">
        <div className="grid grid-cols-4 gap-2 px-2 py-2">
          {tabs.map((tab) => (
            <button
              key={tab.name}
              onClick={() => setActiveTab(tab.name)}
              className={`flex flex-col items-center justify-center gap-1 p-2 rounded-lg transition-colors ${
                activeTab === tab.name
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
