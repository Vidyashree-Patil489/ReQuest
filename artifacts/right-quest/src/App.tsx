import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { GameProvider } from "@/context/GameContext";
import IslandMap from "@/pages/IslandMap";
import MissionScreen from "@/pages/MissionScreen";
import QuizScreen from "@/pages/QuizScreen";
import NotFound from "@/pages/not-found";

const queryClient = new QueryClient();

function Router() {
  return (
    <Switch>
      <Route path="/" component={IslandMap} />
      <Route path="/island/:islandId" component={MissionScreen} />
      <Route path="/island/:islandId/mission/:missionId" component={QuizScreen} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <GameProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <Router />
        </WouterRouter>
      </GameProvider>
    </QueryClientProvider>
  );
}

export default App;
