import { useEffect, useState } from "react";
import { useTranslation } from "eitri-i18n";
import Eitri from "eitri-bifrost";
import { View, Text, Button, Skeleton } from "eitri-luminus";
import DefaultWrapperForDev from "@/components/DefaultWrapperForDev";
import GoalsService from "@/services/GoalsService";
import { isKnownGoal, objectiveId, presentationFor } from "@/services/objectivePlan";

export default function GoalsList() {
  const { t, i18n } = useTranslation();
  const [goals, setGoals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    fetchGoals();
  }, []);

  async function fetchGoals() {
    try {
      setLoading(true);
      setError(false);
      const data = await GoalsService.list();
      setGoals(Array.isArray(data) ? data : []);
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  }

  function formatDate(value) {
    if (!value) return null;
    const date = new Date(`${String(value).slice(0, 10)}T12:00:00`);
    if (Number.isNaN(date.getTime())) return null;
    return new Intl.DateTimeFormat(i18n.language ?? "pt-BR", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    }).format(date);
  }

  function formatCurrency(value) {
    const number = Number(value);
    if (!Number.isFinite(number)) return "—";
    return new Intl.NumberFormat(i18n.language ?? "pt-BR", {
      style: "currency",
      currency: "BRL",
    }).format(number);
  }

  function goToCreate() {
    Eitri.navigation.navigate({ path: "/Goals/GoalCreate" });
  }

  return (
      <DefaultWrapperForDev title={t('goals.list.title')}>

      {/* Header */}
      <View className="px-6 pb-2">

        <Text render="p" className="text-base mt-1" style={{ color: "#414942" }}>
          {t("goals.list.subtitle")}
        </Text>
      </View>

      {/* Content */}
      <View className="flex-1 px-6" style={{ overflowY: "auto", paddingBottom: "8rem" }}>

        {/* Loading */}
        {loading && (
          <View className="flex flex-col gap-4 mt-4">
            {[1, 2, 3].map((i) => (
              <View key={i} className="w-full h-24 rounded-[1.5rem] overflow-hidden">
                <Skeleton className="w-full h-full" />
              </View>
            ))}
          </View>
        )}

        {/* Error */}
        {!loading && error && (
          <View className="flex flex-col items-center justify-center mt-16 gap-4">
            <Text className="text-4xl">😕</Text>
            <Text render="p" className="text-base text-center" style={{ color: "#414942" }}>
              {t("goals.list.error")}
            </Text>
            <Button className="btn btn-primary rounded-full px-8" onClick={fetchGoals}>
              {t("goals.list.retry")}
            </Button>
          </View>
        )}

        {/* Empty state */}
        {!loading && !error && goals.length === 0 && (
          <View className="flex flex-col items-center justify-center mt-16 gap-4">
            <Text className="text-6xl">🌱</Text>
            <Text render="h3" className="font-headline text-xl font-bold text-primary text-center">
              {t("goals.list.empty.title")}
            </Text>
            <Text render="p" className="text-base text-center" style={{ color: "#414942" }}>
              {t("goals.list.empty.description")}
            </Text>
            <Button className="btn btn-primary rounded-full px-8 mt-4" onClick={goToCreate}>
              {t("goals.list.empty.cta")}
            </Button>
          </View>
        )}

        {/* Goals list */}
        {!loading && !error && goals.length > 0 && (
          <View className="flex flex-col gap-4 mt-4">
            {goals.map((goal) => {
              const id = objectiveId(goal);
              const meta = presentationFor(goal.title);
              const name = isKnownGoal(goal.title) ? t(`goals.types.${goal.title}`) : (goal.title || t("goals.detail.untitled"));
              const when = formatDate(goal.targetDate);
              const horizon = goal.type ? t(`goals.horizons.${goal.type}`) : null;
              return (
                <View
                  key={id ?? name}
                  className="flex flex-row items-center p-5 rounded-[1.5rem] gap-4"
                  style={{ backgroundColor: "#ffffff", boxShadow: "0 12px 32px -4px rgba(27,108,66,0.08)" }}
                  onClick={() => Eitri.navigation.navigate({ path: "/Goals/GoalDetail", params: { id } })}
                >
                  <View
                    className="w-14 h-14 rounded-full flex items-center justify-center flex-shrink-0"
                    style={{ backgroundColor: meta.color + "18" }}
                  >
                    <Text className="text-2xl">{meta.emoji}</Text>
                  </View>

                  <View className="flex flex-col flex-1">
                    <Text render="h4" className="font-headline font-bold text-base" style={{ color: "#1A1C1C" }}>
                      {name}
                    </Text>
                    <Text render="p" className="text-sm mt-0.5" style={{ color: "#414942" }}>
                      {formatCurrency(goal.targetAmount)}
                    </Text>
                    {(when || horizon) && (
                      <Text render="p" className="text-xs mt-1" style={{ color: "#717970" }}>
                        {[when, horizon].filter(Boolean).join(" · ")}
                      </Text>
                    )}
                  </View>

                  <Text style={{ color: "#BFC9BF" }}>›</Text>
                </View>
              );
            })}
          </View>
        )}

      </View>

      {/* FAB — Add goal */}
      <Button
        className="btn btn-primary rounded-full font-bold text-lg"
        style={{ position: "fixed", bottom: "110px", right: "24px", width: "56px", height: "56px", zIndex: 40, boxShadow: "0 12px 32px -4px rgba(27,108,66,0.3)" }}
        onClick={goToCreate}
      >
        +
      </Button>

    </DefaultWrapperForDev>
  );
}
