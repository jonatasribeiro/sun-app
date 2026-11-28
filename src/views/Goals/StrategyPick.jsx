import { useEffect, useState } from "react";
import { useTranslation } from "eitri-i18n";
import Eitri from "eitri-bifrost";
import { View, Text, Button, Skeleton, Loading } from "eitri-luminus";
import DefaultWrapperForDev from "@/components/DefaultWrapperForDev";
import StrategySummary from "@/components/StrategySummary";
import GoalsService from "@/services/GoalsService";
import StrategiesService from "@/services/StrategiesService";
import { buildStrategyLink, mergeStrategies, objectiveId } from "@/services/objectivePlan";

export default function StrategyPick() {
  const { t } = useTranslation();
  const goalId = readGoalId();
  const [strategies, setStrategies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [applyingId, setApplyingId] = useState(null);
  const [applyError, setApplyError] = useState(null);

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
      setApplyError(null);
      const [publishedResult, mineResult] = await Promise.allSettled([
        StrategiesService.listPublic(),
        StrategiesService.listMine(),
      ]);
      if (publishedResult.status === "rejected" && mineResult.status === "rejected") {
        throw publishedResult.reason;
      }
      setStrategies(mergeStrategies(
        mineResult.status === "fulfilled" ? mineResult.value : [],
        publishedResult.status === "fulfilled" ? publishedResult.value : [],
      ));
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  }

  async function applyStrategy(strategy) {
    const strategyKey = objectiveId(strategy);
    if (!goalId || !strategyKey || applyingId) return;
    setApplyingId(strategyKey);
    setApplyError(null);
    try {
      const goal = await GoalsService.get(goalId);
      const payload = buildStrategyLink(goal, strategyKey);
      if (!payload) throw new Error("incomplete objective");
      await GoalsService.update(goalId, payload);
      Eitri.navigation.navigate({
        path: "/Goals/GoalDetail",
        params: { id: goalId },
        replace: true,
      });
    } catch {
      setApplyError(t("strategies.pick.applyError"));
      setApplyingId(null);
    }
  }

  return (
    <DefaultWrapperForDev title={t("strategies.pick.title")}>
      <View className="flex-1 px-6" style={{ overflowY: "auto", paddingBottom: "8rem" }}>
        <Text render="p" className="text-base mb-6" style={{ color: "#414942" }}>
          {t("strategies.pick.subtitle")}
        </Text>

        {loading && (
          <View className="flex flex-col gap-4">
            {[1, 2].map((item) => (
              <View key={item} className="w-full h-40 rounded-[1.5rem] overflow-hidden">
                <Skeleton className="w-full h-full" />
              </View>
            ))}
          </View>
        )}

        {!loading && error && (
          <View className="flex flex-col items-center justify-center mt-16 gap-4">
            <Text className="text-4xl">😕</Text>
            <Text render="p" className="text-base text-center" style={{ color: "#414942" }}>
              {goalId ? t("strategies.pick.error") : t("goals.detail.missing")}
            </Text>
            {goalId ? (
              <Button className="btn btn-primary rounded-full px-8" onClick={load}>
                {t("strategies.pick.retry")}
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

        {!loading && !error && strategies.length === 0 && (
          <View className="flex flex-col items-center mt-16 gap-4">
            <Text className="text-6xl">🌿</Text>
            <Text render="h3" className="font-headline text-xl font-bold text-primary text-center">
              {t("strategies.pick.emptyTitle")}
            </Text>
            <Text render="p" className="text-base text-center" style={{ color: "#414942" }}>
              {t("strategies.pick.emptyDescription")}
            </Text>
          </View>
        )}

        {!loading && !error && strategies.length > 0 && (
          <View className="flex flex-col gap-4">
            {applyError && (
              <Text render="p" className="text-sm" style={{ color: "#BA1A1A" }}>
                {applyError}
              </Text>
            )}
            {strategies.map((strategy) => {
              const strategyKey = objectiveId(strategy);
              const applying = applyingId === strategyKey;
              return (
                <View
                  key={strategyKey}
                  className="p-6 rounded-[1.5rem] flex flex-col gap-5"
                  style={{ backgroundColor: "#ffffff", boxShadow: "0 12px 32px -4px rgba(27,108,66,0.08)" }}
                >
                  <StrategySummary strategy={strategy} />
                  <Button
                    className="btn btn-primary rounded-full font-bold"
                    onClick={() => applyStrategy(strategy)}
                    disabled={Boolean(applyingId)}
                  >
                    {applying ? <Loading /> : t("strategies.pick.apply")}
                  </Button>
                </View>
              );
            })}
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
