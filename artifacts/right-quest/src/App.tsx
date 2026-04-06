import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { GameProvider } from "@/context/GameContext";
import { AuthProvider, useAuth } from "@/context/AuthContext";
import IslandMap from "@/pages/IslandMap";
import MissionScreen from "@/pages/MissionScreen";
import QuizScreen from "@/pages/QuizScreen";
import AuthPage from "@/pages/AuthPage";
import AuthConfirmPage from "@/pages/AuthConfirmPage";
import Leaderboard from "@/pages/Leaderboard";
import NotFound from "@/pages/not-found";
import SafetyButton from "@/components/SafetyButton";

const queryClient = new QueryClient();

function ProtectedRoute({ component: Component }: { component: React.ComponentType }) {
  const { session, loading } = useAuth();
  if (loading) {
    return (
      <div className="game-bg w-full h-screen flex items-center justify-center">
        <div className="text-purple-400 font-bold animate-pulse text-sm">Loading...</div>
      </div>
    );
  }
  if (!session) return <AuthPage />;
  return <Component />;
}

function Router() {
  return (
    <Switch>
      <Route path="/auth/confirm" component={AuthConfirmPage} />
      <Route path="/" component={() => <ProtectedRoute component={IslandMap} />} />
      <Route path="/island/:islandId" component={() => <ProtectedRoute component={MissionScreen} />} />
      <Route path="/island/:islandId/mission/:missionId" component={() => <ProtectedRoute component={QuizScreen} />} />
      <Route path="/leaderboard" component={Leaderboard} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <GameProvider>
          <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
            <Router />
          </WouterRouter>
          <SafetyButton />
        </GameProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;
