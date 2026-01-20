import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "@/contexts/AuthContext";

// Pages
import Index from "./pages/Index";
import Auth from "./pages/Auth";
import NotFound from "./pages/NotFound";
import Privacy from "./pages/common/Privacy"; // Import new component
import EditProfile from "./pages/common/EditProfile"; // Import new component
import TermsOfUse from "./pages/common/TermsOfUse"; // Import new component
import HelpSupport from "./pages/common/HelpSupport"; // Import new component
import NotificationSettings from "./pages/common/NotificationSettings"; // Import new component
import NotificationList from "./pages/common/NotificationList"; // Import new component

// Trainer Pages
import TrainerDashboard from "./pages/trainer/Dashboard";
import Exercises from "./pages/trainer/Exercises";
import Students from "./pages/trainer/Students";
import TrainerStudentWorkouts from "./pages/trainer/StudentWorkouts";
import TrainerMessages from "./pages/trainer/Messages";
import TrainerProfile from "./pages/trainer/Profile";

// Student Pages
import StudentDashboard from "./pages/student/Dashboard";
import StudentWorkouts from "./pages/student/Workouts";
import StudentProgress from "./pages/student/Progress";
import StudentChat from "./pages/student/Chat";
import StudentProfile from "./pages/student/Profile";

const queryClient = new QueryClient();

const App = () => {

  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter>
            <Routes>
              <Route path="/" element={<Index />} />
              <Route path="/auth" element={<Auth />} />

              {/* Trainer Routes */}
              <Route path="/trainer" element={<TrainerDashboard />} />
              <Route path="/trainer/exercises" element={<Exercises />} />
              <Route path="/trainer/students" element={<Students />} />
              <Route path="/trainer/students/:studentId/workouts" element={<TrainerStudentWorkouts />} />
              <Route path="/trainer/messages" element={<TrainerMessages />} />
              <Route path="/trainer/notifications" element={<NotificationList role="trainer" />} />
              <Route path="/trainer/profile" element={<TrainerProfile />} />
              <Route path="/trainer/profile/privacy" element={<Privacy role="trainer" />} />
              <Route path="/trainer/profile/edit" element={<EditProfile role="trainer" />} />
              <Route path="/trainer/profile/terms" element={<TermsOfUse role="trainer" />} />
              <Route path="/trainer/profile/help" element={<HelpSupport role="trainer" />} />
              <Route path="/trainer/profile/notifications" element={<NotificationSettings role="trainer" />} />

              {/* Student Routes */}
              <Route path="/student" element={<StudentDashboard />} />
              <Route path="/student/workouts" element={<StudentWorkouts />} />
              <Route path="/student/progress" element={<StudentProgress />} />
              <Route path="/student/chat" element={<StudentChat />} />
              <Route path="/student/notifications" element={<NotificationList role="student" />} />
              <Route path="/student/profile" element={<StudentProfile />} />
              <Route path="/student/profile/privacy" element={<Privacy role="student" />} />
              <Route path="/student/profile/edit" element={<EditProfile role="student" />} />
              <Route path="/student/profile/terms" element={<TermsOfUse role="student" />} />
              <Route path="/student/profile/help" element={<HelpSupport role="student" />} />
              <Route path="/student/profile/notifications" element={<NotificationSettings role="student" />} />

              <Route path="*" element={<NotFound />} />
            </Routes>
          </BrowserRouter>
        </TooltipProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
};

export default App;
