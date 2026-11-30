import { Routes, Route, Navigate, matchPath, useLocation } from "react-router-dom";
import WelcomePage from "./WelcomePage";
import LoginPage from "./LoginPage";
import CoordinatorPage from "./CoordinatorPage";
import VolunteerPage from "./VolunteerPage";
import VolunteerLayout from "./VolunteerLayout";
import VolunteerDashboard from "./VolunteerDashboard";
import VolunteerRewards from "./VolunteerRewards";
import VolunteerProfile from "./VolunteerProfile";
import CoordinatorDashboard from "./CoordinatorDashboard";
import ProtectedRoute from "./components/ProtectedRoute";
import ThemeToggle from "./components/ThemeToggle";
import FaqHelp from "./components/FaqHelp";
import AuthProvider from "./auth/AuthProvider";

// 1. НЕ ЗАБУДЬ ИМПОРТИРОВАТЬ СТРАНИЦУ ЛИДЕРОВ
import LeaderboardPage from "./LeaderboardPage"; 

export default function App() {
  const { pathname } = useLocation();
  const isAuthPage = ["/login", "/volunteer"].some((path) => matchPath(path, pathname));
  const isHomePage = pathname === "/";

  return (
    <AuthProvider>
      {/* ИЗМЕНЕНО: добавлены relative и min-h-screen для правильного позиционирования */}
      <div className={`app-shell relative min-h-screen${isAuthPage ? " app-shell--auth" : ""}${isHomePage ? " app-shell--home" : ""}`}>
        <FaqHelp />
        <Routes>
          <Route path="/" element={<WelcomePage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/coordinator" element={<CoordinatorPage />} />
          <Route path="/volunteer" element={<VolunteerPage />} />
          
          {/* БЛОК КАБИНЕТА ВОЛОНТЕРА (Сюда мы добавляем новые страницы) */}
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <VolunteerLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<VolunteerDashboard />} />
            <Route path="rewards" element={<VolunteerRewards />} />
            
            {/* 2. ВОТ ОНА, НАША НОВАЯ СТРОЧКА ДЛЯ ЛИДЕРОВ */}
            <Route path="leaderboard" element={<LeaderboardPage />} /> 
            
            <Route path="profile" element={<VolunteerProfile />} />
          </Route>
          {/* КОНЕЦ БЛОКА КАБИНЕТА ВОЛОНТЕРА */}

          <Route
            path="/coordinator-dashboard"
            element={
              <ProtectedRoute coordinator>
                <CoordinatorDashboard />
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        
        {/* Кнопка темы висит поверх, не мешая скроллу */}
        <div className="fixed bottom-6 left-6 z-50">
          <ThemeToggle />
        </div>
      </div>
    </AuthProvider>
  );
}
