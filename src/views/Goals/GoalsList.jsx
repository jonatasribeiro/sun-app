import { useEffect, useState } from "react";
import { useTranslation } from "eitri-i18n";
import Eitri from "eitri-bifrost";
import { Page, View, Text, Button, Skeleton } from "eitri-luminus";
import TabBarComponent from "@/components/TabBarComponent";
import GoalsService from "@/services/GoalsService";

const GOAL_META = {
  financial_independence: { emoji: "🌳", color: "#096138" },
  retirement:             { emoji: "🌅", color: "#2D7A4F" },
  real_estate:            { emoji: "🏡", color: "#754b00" },
  vehicle:                { emoji: "🚗", color: "#9B5E00" },
  travel:                 { emoji: "✈️",  color: "#306ee8" },
  education:              { emoji: "📚", color: "#22577a" },
  secret:                 { emoji: "🤫", color: "#414942" },
};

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
      const data = await GoalsService.list();
      setGoals(data ?? []);
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  }

  function formatCurrency(value) {
    return Intl.NumberFormat(i18n.language ?? "pt-BR", {
      style: "currency",
      currency: "BRL",
    }).format(value);
  }

  function goToCreate() {
    Eitri.navigation.navigate({ path: "/Goals/GoalCreate" });
  }

  return (
      <DefaultWrapperForDev title={t('goals.list.title')}>

      {/* Header */}
      <View className="px-6 pt-12 pb-4">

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
            <Text render="h3" className="text-xl font-bold text-primary text-center" style={{ fontFamily: "Plus Jakarta Sans" }}>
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
              const meta = GOAL_META[goal.type] ?? { emoji: "🎯", color: "#096138" };
              return (
                <View
                  key={goal.id}
                  className="flex flex-row items-center p-5 rounded-[1.5rem] gap-4"
                  style={{ backgroundColor: "#ffffff", boxShadow: "0 12px 32px -4px rgba(27,108,66,0.08)" }}
                  onClick={() => Eitri.navigation.navigate({ path: "/Goals/GoalDetail", params: { id: goal.id } })}
                >
                  {/* Icon */}
                  <View
                    className="w-14 h-14 rounded-full flex items-center justify-center flex-shrink-0"
                    style={{ backgroundColor: meta.color + "18" }}
                  >
                    <Text className="text-2xl">{meta.emoji}</Text>
                  </View>

                  {/* Info */}
                  <View className="flex flex-col flex-1">
                    <Text render="h4" className="font-bold text-base" style={{ color: "#1A1C1C", fontFamily: "Plus Jakarta Sans" }}>
                      {t(`goals.types.${goal.type}`)}
                    </Text>
                    <Text render="p" className="text-sm mt-0.5" style={{ color: "#414942" }}>
                      {goal.targetAmount
                        ? formatCurrency(goal.targetAmount)
                        : `${formatCurrency(goal.monthlyAmount)}/mês`}
                    </Text>
                    <Text render="p" className="text-xs mt-1" style={{ color: "#717970" }}>
                      {goal.timelineValue} {t(`goals.units.${goal.timelineUnit}`)}
                    </Text>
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
