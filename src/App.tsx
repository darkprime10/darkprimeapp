import React, { useState } from "react";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import ErrorBoundary from "./components/ErrorBoundary";
import { AuthProvider, useAuth } from "./contexts/AuthContext";

// Páginas e Módulos
import Login from "./pages/Login";
import ChangePassword from "./pages/ChangePassword";
import { AppLayout } from "./components/AppLayout";
import Dashboard from "./pages/Dashboard";
import Habits from "./pages/Habits";
import Tasks from "./pages/Tasks";
import Workouts from "./pages/Workouts";
import Finance from "./pages/Finance";
import Profile from "./pages/Profile";
import Admin from "./pages/Admin";

// Componentes para Performance (Pomodoro, Água, Sono)
import { PomodoroTimer } from "./components/PomodoroTimer";
import { WaterTracker } from "./components/WaterTracker";
import { SleepTracker } from "./components/SleepTracker";
import { PerformanceCharts } from "./components/PerformanceCharts";
import { Achievements } from "./components/Achievements";
import { MealTracker } from "./components/MealTracker";

function MainAppContent() {
  const { user, loading } = useAuth();
  const [activeTab, setActiveTab] = useState("dashboard");
  const [subTab, setSubTab] = useState("habits");

  if (window.location.pathname === "/change-password") {
    return <ChangePassword />;
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-red-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!user) {
    return <Login />;
  }

  const renderActiveModule = () => {
    switch (activeTab) {
      case "dashboard":
        return <Dashboard />;
      case "routine":
        return (
          <div className="space-y-8">
            <div className="space-y-2">
              <p className="text-xs uppercase tracking-widest text-red-500 font-bold">Organização Diária</p>
              <h2 className="text-4xl font-black tracking-wider font-syne text-white">ROTINA</h2>
              <p className="text-xs text-neutral-400 mt-0.5">Gerencie seus hábitos, tarefas e treinos em um só lugar.</p>
            </div>
            <div className="flex gap-2 border-b border-white/5 pb-4">
              <button
                onClick={() => setSubTab("habits")}
                className={`px-4 py-2 text-sm font-bold uppercase tracking-wider rounded-lg transition-all ${
                  subTab === "habits" ? "bg-red-600 text-white" : "text-neutral-400 hover:text-white"
                }`}
              >
                Hábitos
              </button>
              <button
                onClick={() => setSubTab("tasks")}
                className={`px-4 py-2 text-sm font-bold uppercase tracking-wider rounded-lg transition-all ${
                  subTab === "tasks" ? "bg-red-600 text-white" : "text-neutral-400 hover:text-white"
                }`}
              >
                Tarefas
              </button>
              <button
                onClick={() => setSubTab("workouts")}
                className={`px-4 py-2 text-sm font-bold uppercase tracking-wider rounded-lg transition-all ${
                  subTab === "workouts" ? "bg-red-600 text-white" : "text-neutral-400 hover:text-white"
                }`}
              >
                Treinos
              </button>
            </div>
            {subTab === "habits" && <Habits />}
            {subTab === "tasks" && <Tasks />}
            {subTab === "workouts" && <Workouts />}
          </div>
        );
      case "performance":
        return (
          <div className="space-y-8">
            <div className="space-y-2">
              <p className="text-xs uppercase tracking-widest text-red-500 font-bold">Bem-estar e Produtividade</p>
              <h2 className="text-4xl font-black tracking-wider font-syne text-white">PERFORMANCE</h2>
              <p className="text-xs text-neutral-400 mt-0.5">Timer Pomodoro, Hidratação e Sono.</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <PomodoroTimer />
              <WaterTracker />
              <SleepTracker />
            </div>
            <Achievements />
            <MealTracker />
            <PerformanceCharts />
          </div>
        );
      case "finance":
        return <Finance />;
      case "profile":
        return <Profile />;
      case "admin":
        return <Admin />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <AppLayout activeTab={activeTab} setActiveTab={setActiveTab}>
      {renderActiveModule()}
    </AppLayout>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <TooltipProvider>
          <Toaster theme="dark" position="top-center" closeButton />
          <MainAppContent />
        </TooltipProvider>
      </AuthProvider>
    </ErrorBoundary>
  );
}

export default App;
