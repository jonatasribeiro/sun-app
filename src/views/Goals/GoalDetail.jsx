import { useEffect, useState } from "react";
import { useTranslation } from "eitri-i18n";
import Eitri from "eitri-bifrost";
import { View, Text, Button, Skeleton } from "eitri-luminus";
import DefaultWrapperForDev from "@/components/DefaultWrapperForDev";
import PathMarks from "@/components/PathMarks";
import StrategySummary from "@/components/StrategySummary";
import { positionFromB3 } from "@/services/b3Book";
import EquityService from "@/services/EquityService";
import GoalsService from "@/services/GoalsService";
import { comparePath } from "@/services/pathMarks";
import StrategiesService from "@/services/StrategiesService";
import { isKnownGoal, presentationFor } from "@/services/objectivePlan";

export default function GoalDetail() {
  const { t, i18n } = useTranslation();
  const [goal, setGoal] = useState(null);
  const [strategy, setStrategy] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [strategyError, setStrategyError] = useState(false);
  const [positions, setPositions] = useState(null);
  const [positionsError, setPositionsError] = useState(false);

  const goalId = readGoalId();

  useEffect(() => {
    load();
  }, [goalId]);

  async function load() {
    if (!goalId) {
      setLoading(false);
      setError(true);
      return;
    }
    try {
      setLoading(true);
      setError(false);
      setStrategyError(false);
      const data = await GoalsService.get(goalId);
      setGoal(data);
      if (data?.strategyId) {
        try {
          setStrategy(await StrategiesService.get(data.strategyId));
        } catch {
          setStrategy(null);
          setStrategyError(true);
        }
      } else {
        setStrategy(null);
      }
      await loadPositions();
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  }

  async function loadPositions() {
    try {
      setPositionsError(false);
      const rows = await EquityService.positions();
      setPositions((rows || []).map(positionFromB3));
    } catch {
      setPositions(null);
      setPositionsError(true);
    }
  }

  function formatCurrency(value) {
    const number = Number(value);
    if (!Number.isFinite(number)) return "—";
    return new Intl.NumberFormat(i18n.language ?? "pt-BR", {
      style: "currency",
      currency: "BRL",
    }).format(number);
  }

  function formatDate(value) {
    if (!value) return "—";
    const date = new Date(`${String(value).slice(0, 10)}T12:00:00`);
    if (Number.isNaN(date.getTime())) return "—";
    return new Intl.DateTimeFormat(i18n.language ?? "pt-BR", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    }).format(date);
  }

  function openStrategyPick() {
    Eitri.navigation.navigate({ path: "/Goals/StrategyPick", params: { id: goalId } });
  }

  const meta = presentationFor(goal?.title);
  const name = isKnownGoal(goal?.title) ? t(`goals.types.${goal.title}`) : (goal?.title || t("goals.detail.untitled"));

  return (
    <DefaultWrapperForDev title={loading ? t("goals.detail.title") : name}>
      <View className="flex-1 px-6" style={{ overflowY: "auto", paddingBottom: "8rem" }}>
        {loading && (
          <View className="flex flex-col gap-4 mt-2">
            <View className="w-full h-40 rounded-[1.5rem] overflow-hidden">
              <Skeleton className="w-full h-full" />
            </View>
            <View className="w-full h-56 rounded-[1.5rem] overflow-hidden">
              <Skeleton className="w-full h-full" />
            </View>
          </View>
        )}

        {!loading && error && (
          <View className="flex flex-col items-center justify-center mt-16 gap-4">
            <Text className="text-4xl">😕</Text>
            <Text render="p" className="text-base text-center" style={{ color: "#414942" }}>
              {goalId ? t("goals.detail.error") : t("goals.detail.missing")}
            </Text>
            {goalId ? (
              <Button className="btn btn-primary rounded-full px-8" onClick={load}>
                {t("goals.detail.retry")}
              </Button>
            ) : (
              <Button
                className="btn btn-primary rounded-full px-8"
                onClick={() => Eitri.navigation.navigate({ path: "/Goals/GoalsList", replace: true })}
              >
                {t("goals.detail.backToList")}
              </Button>
            )}
          </View>
        )}

        {!loading && !error && goal && (
          <View className="flex flex-col gap-4 mt-2">
            <View
              className="p-6 rounded-[1.5rem]"
              style={{ backgroundColor: "#ffffff", boxShadow: "0 12px 32px -4px rgba(27,108,66,0.08)" }}
            >
              <View className="flex flex-row items-center gap-4 mb-6">
                <View
                  className="w-14 h-14 rounded-full flex items-center justify-center"
                  style={{ backgroundColor: `${meta.color}18` }}
                >
                  <Text className="text-2xl">{meta.emoji}</Text>
                </View>
                <View className="flex flex-col flex-1">
                  <Text render="p" className="text-xs font-bold tracking-widest uppercase" style={{ color: "#717970" }}>
                    {t("goals.detail.targetLabel")}
                  </Text>
                  <Text render="h2" className="font-headline text-3xl font-extrabold" style={{ color: "#096138" }}>
                    {formatCurrency(goal.targetAmount)}
                  </Text>
                </View>
              </View>

              <View className="flex flex-row gap-6">
                <View className="flex flex-col flex-1">
                  <Text className="text-xs font-bold tracking-widest uppercase" style={{ color: "#717970" }}>
                    {t("goals.detail.dateLabel")}
                  </Text>
                  <Text className="text-base mt-1" style={{ color: "#1A1C1C" }}>
                    {formatDate(goal.targetDate)}
                  </Text>
                </View>
                <View className="flex flex-col flex-1">
                  <Text className="text-xs font-bold tracking-widest uppercase" style={{ color: "#717970" }}>
                    {t("goals.detail.horizonLabel")}
                  </Text>
                  <Text className="text-base mt-1" style={{ color: "#1A1C1C" }}>
                    {goal.type ? t(`goals.horizons.${goal.type}`) : "—"}
                  </Text>
                </View>
              </View>

              {goal.status && goal.status !== "ACTIVE" && (
                <Text className="text-sm mt-4" style={{ color: "#754b00" }}>
                  {t(`goals.status.${goal.status}`)}
                </Text>
              )}
            </View>

            <View
              className="p-6 rounded-[1.5rem]"
              style={{ backgroundColor: "#ffffff", boxShadow: "0 12px 32px -4px rgba(27,108,66,0.08)" }}
            >
              <Text className="text-xs font-bold tracking-widest uppercase mb-4" style={{ color: "#717970" }}>
                {t("goals.detail.strategyTitle")}
              </Text>

              {strategyError && (
                <View className="flex flex-col gap-3">
                  <Text render="p" className="text-sm" style={{ color: "#BA1A1A" }}>
                    {t("goals.detail.strategyError")}
                  </Text>
                  <Button className="btn btn-primary rounded-full" onClick={load}>
                    {t("goals.detail.retry")}
                  </Button>
                </View>
              )}

              {!strategyError && strategy && (
                <View className="flex flex-col gap-5">
                  <StrategySummary strategy={strategy} />
                  <PathMarks
                    comparison={positions ? comparePath(strategy.allocations, positions) : null}
                    frequency={strategy.rebalancingFrequency}
                    targetDate={goal.targetDate}
                    loading={!positionsError && positions == null}
                    error={positionsError}
                    onRetry={loadPositions}
                  />
                  <Button className="btn btn-ghost rounded-full font-bold" onClick={openStrategyPick}>
                    {t("goals.detail.strategyChange")}
                  </Button>
                </View>
              )}

              {!strategyError && !strategy && (
                <View className="flex flex-col items-start gap-3">
                  <Text className="text-4xl">🌱</Text>
                  <Text render="h3" className="font-headline text-xl font-bold text-primary">
                    {t("goals.detail.strategyEmptyTitle")}
                  </Text>
                  <Text render="p" className="text-sm leading-relaxed" style={{ color: "#414942" }}>
                    {t("goals.detail.strategyEmptyDescription")}
                  </Text>
                  <Button className="btn btn-primary rounded-full font-bold px-8 mt-2" onClick={openStrategyPick}>
                    {t("goals.detail.strategyCta")}
                  </Button>
                </View>
              )}
            </View>
          </View>
        )}
      </View>
    </DefaultWrapperForDev>
  );
}

function readGoalId() {
  try {
    return Eitri.navigation.getParams?.()?.id ?? null;
  } catch {
    return null;
  }
}
