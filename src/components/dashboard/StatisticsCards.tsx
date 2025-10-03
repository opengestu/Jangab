
import { Book, Clock, ListTodo, TrendingUp } from "lucide-react";
import { useUserStats } from "@/hooks/dashboard/useUserStats";
import { StatCard } from "./stats/StatCard";
import { Skeleton } from "@/components/ui/skeleton";

export function StatisticsCards() {
  const { data: stats, isLoading, isError, refetch } = useUserStats();

  // Show skeleton while loading
  if (isLoading) {
    return (
      <div className="grid gap-6 md:grid-cols-3 mb-6">
        {[1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-[180px] rounded-3xl" />
        ))}
      </div>
    );
  }

  // Handle error state
  if (isError || !stats) {
    return (
      <div className="grid gap-6 md:grid-cols-3 mb-6">
        <StatCard
          title="Temps d'étude"
          value="0h"
          subtext="cette semaine"
          icon={Clock}
          bgColor="bg-pastel-green"
          onRetry={refetch}
        />
        <StatCard
          title="Matières actives"
          value={0}
          subtext="matières en cours"
          icon={Book}
          link={{
            to: "/educational-resources",
            text: "Gérer mes matières"
          }}
          onRetry={refetch}
        />
        <StatCard
          title="Sessions planifiées"
          value={0}
          subtext="pour cette semaine"
          icon={ListTodo}
          link={{
            to: "/calendar",
            text: "Voir mon calendrier"
          }}
          onRetry={refetch}
        />
      </div>
    );
  }

  // Now we can safely use stats since we've handled the undefined case
  return (
    <div className="grid gap-6 md:grid-cols-3 mb-6">
      <StatCard
        title="Temps d'étude"
        value={`${stats.studyTime}h`}
        subtext="cette semaine"
        icon={Clock}
        bgColor="bg-pastel-green"
        progress={{
          value: stats.studyTimeProgress,
          icon: TrendingUp
        }}
      />

      <StatCard
        title="Matières actives"
        value={stats.activeSubjects}
        subtext="matières en cours"
        icon={Book}
        link={{
          to: "/educational-resources",
          text: "Gérer mes matières"
        }}
      />

      <StatCard
        title="Sessions planifiées"
        value={stats.scheduledSessions}
        subtext="pour cette semaine"
        icon={ListTodo}
        link={{
          to: "/calendar",
          text: "Voir mon calendrier"
        }}
      />
    </div>
  );
}
