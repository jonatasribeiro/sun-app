import { useState } from "react";
import { useTranslation } from "eitri-i18n";
import Eitri from "eitri-bifrost";
import { View, Text, Button, TextInput, Loading } from "eitri-luminus";
import GoalsService from "@/services/GoalsService";
import DefaultWrapperForDev from "@/components/DefaultWrapperForDev";
import { GOAL_PRESENTATION, buildCreateObjective, isIncomeGoal } from "@/services/objectivePlan";

const GOAL_TYPES = Object.entries(GOAL_PRESENTATION).map(([key, meta]) => ({ key, ...meta }));

const STEP = { TYPE: 0, TIMELINE: 1, VALUE: 2, SUCCESS: 3 };

export default function GoalCreate() {
  const { t } = useTranslation();

  const [step, setStep] = useState(STEP.TYPE);
  const [selectedType, setSelectedType] = useState(null);
  const [timelineValue, setTimelineValue] = useState("");
  const [timelineUnit, setTimelineUnit] = useState("years");
  const [amount, setAmount] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const isIncomeBased = isIncomeGoal(selectedType);

  function handleSelectType(key) {
    setSelectedType(key);
    setStep(STEP.TIMELINE);
  }

  function handleTimelineNext() {
    if (!timelineValue || Number(timelineValue) <= 0) return;
    setStep(STEP.VALUE);
  }

  async function handleSubmit() {
    if (!amount || Number(amount) <= 0) return;
    setLoading(true);
    setError(null);
    const payload = buildCreateObjective({
      goalKey: selectedType,
      timelineValue,
      timelineUnit,
      targetAmount: amount,
    });
    if (!payload) {
      setLoading(false);
      setError(t("goals.create.error"));
      return;
    }
    try {
      await GoalsService.create(payload);
      setStep(STEP.SUCCESS);
    } catch {
      setError(t("goals.create.error"));
    } finally {
      setLoading(false);
    }
  }

  function handleBack() {
    if (step === STEP.TYPE) {
      Eitri.navigation.back();
    } else {
      setStep((s) => s - 1);
    }
  }

  function handleFinish() {
    Eitri.navigation.navigate({ path: "/Goals/GoalsList" });
  }

  const selectedMeta = GOAL_TYPES.find((g) => g.key === selectedType);

  return (
    <DefaultWrapperForDev title={step === STEP.SUCCESS ? t("goals.create.successTitle") : t("goals.create.title")}
                          hideBack={step === STEP.SUCCESS}
                          handleBack={()=>handleBack()}>

      {/* Progress bar (steps 0–2) */}
      {step < STEP.SUCCESS && (
        <View className="px-6 mb-6">
          <View className="flex flex-row gap-2">
            {[STEP.TYPE, STEP.TIMELINE, STEP.VALUE].map((s) => (
              <View
                key={s}
                className="h-1 flex-1 rounded-full"
                style={{ backgroundColor: s <= step ? "#096138" : "#e1e4e0" }}
              />
            ))}
          </View>
        </View>
      )}

      {/* ── Step 0: Type selection ── */}
      {step === STEP.TYPE && (
        <View className="flex-1 px-6" style={{ overflowY: "auto" }}>
          <Text render="p" className="text-base mb-6" style={{ color: "#414942" }}>
            {t("goals.create.typeQuestion")}
          </Text>
          <View className="grid grid-cols-2 gap-4">
            {GOAL_TYPES.map(({ key, emoji, color }) => (
              <Button
                key={key}
                className="btn btn-ghost rounded-[1.5rem] p-0 border-none h-auto"
                onClick={() => handleSelectType(key)}
              >
                <View
                  className="w-full p-5 rounded-[1.5rem] flex flex-col items-start gap-3"
                  style={{ backgroundColor: "#ffffff", boxShadow: "0 12px 32px -4px rgba(27,108,66,0.08)" }}
                >
                  <View
                    className="w-12 h-12 rounded-full flex items-center justify-center"
                    style={{ backgroundColor: color + "18" }}
                  >
                    <Text className="text-2xl">{emoji}</Text>
                  </View>
                  <Text className="font-headline text-sm font-semibold text-left" style={{ color: "#1A1C1C" }}>
                    {t(`goals.types.${key}`)}
                  </Text>
                </View>
              </Button>
            ))}
          </View>
        </View>
      )}

      {/* ── Step 1: Timeline ── */}
      {step === STEP.TIMELINE && (
        <View className="flex-1 px-6 flex flex-col">
          <View className="flex flex-row items-center gap-3 mb-8">
            <View
              className="w-14 h-14 rounded-full flex items-center justify-center"
              style={{ backgroundColor: (selectedMeta?.color ?? "#096138") + "18" }}
            >
              <Text className="text-2xl">{selectedMeta?.emoji}</Text>
            </View>
            <Text render="h3" className="font-headline text-xl font-bold text-primary">
              {t(`goals.types.${selectedType}`)}
            </Text>
          </View>

          <Text render="p" className="text-base mb-6" style={{ color: "#414942" }}>
            {t("goals.create.timelineQuestion")}
          </Text>

          {/* Value input */}
          <TextInput
            value={timelineValue}
            onChange={(e) => setTimelineValue(e.target.value)}
            placeholder="10"
            type="number"
            className="w-full text-4xl font-bold text-primary mb-6"
            style={{ border: "none", borderBottom: "2px solid #096138", borderRadius: 0, backgroundColor: "transparent", outline: "none" }}
          />

          {/* Unit toggle */}
          <View className="flex flex-row gap-3 mb-8">
            {["months", "years"].map((unit) => (
              <Button
                key={unit}
                className={`btn rounded-full px-6 border-none font-semibold ${timelineUnit === unit ? "btn-primary" : "btn-ghost"}`}
                style={timelineUnit !== unit ? { backgroundColor: "#e1e4e0", color: "#414942" } : {}}
                onClick={() => setTimelineUnit(unit)}
              >
                {t(`goals.units.${unit}`)}
              </Button>
            ))}
          </View>

          <Button
            className="btn btn-primary rounded-full font-bold text-lg py-4 mt-auto"
            onClick={handleTimelineNext}
          >
            {t("goals.create.next")}
          </Button>
        </View>
      )}

      {/* ── Step 2: Amount ── */}
      {step === STEP.VALUE && (
        <View className="flex-1 px-6 flex flex-col">
          <View className="flex flex-row items-center gap-3 mb-8">
            <View
              className="w-14 h-14 rounded-full flex items-center justify-center"
              style={{ backgroundColor: (selectedMeta?.color ?? "#096138") + "18" }}
            >
              <Text className="text-2xl">{selectedMeta?.emoji}</Text>
            </View>
            <View className="flex flex-col">
              <Text render="h3" className="font-headline text-xl font-bold text-primary">
                {t(`goals.types.${selectedType}`)}
              </Text>
              <Text render="p" className="text-sm" style={{ color: "#717970" }}>
                {timelineValue} {t(`goals.units.${timelineUnit}`)}
              </Text>
            </View>
          </View>

          <Text render="p" className="text-base mb-6" style={{ color: "#414942" }}>
            {isIncomeBased
              ? t("goals.create.patrimonyQuestion")
              : t("goals.create.targetQuestion")}
          </Text>

          {/* Currency label */}
          <Text render="p" className="text-xs font-bold tracking-widest uppercase mb-2" style={{ color: "#717970" }}>
            BRL
          </Text>

          <TextInput
            value={amount}
            onChange={(e) => setAmount(e.target.value.replace(/\D/g, ""))}
            placeholder="0"
            type="number"
            className="w-full text-4xl font-bold text-primary mb-2"
            style={{ border: "none", borderBottom: "2px solid #096138", borderRadius: 0, backgroundColor: "transparent", outline: "none" }}
          />

          {isIncomeBased && (
            <Text render="p" className="text-sm mb-8" style={{ color: "#717970" }}>
              {t("goals.create.patrimonyHint")}
            </Text>
          )}

          {error && (
            <Text render="p" className="text-sm mb-4" style={{ color: "#BA1A1A" }}>
              {error}
            </Text>
          )}

          <Button
            className="btn btn-primary rounded-full font-bold text-lg py-4 mt-auto"
            onClick={handleSubmit}
            disabled={loading}
          >
            {loading ? <Loading /> : t("goals.create.submit")}
          </Button>
        </View>
      )}

      {/* ── Step 3: Success ── */}
      {step === STEP.SUCCESS && (
        <View className="flex-1 flex flex-col items-center justify-center px-6 text-center gap-6">
          <View
            className="w-24 h-24 rounded-full flex items-center justify-center"
            style={{ backgroundColor: "#096138" + "18" }}
          >
            <Text className="text-5xl">🌱</Text>
          </View>
          <Text render="h2" className="font-headline text-3xl font-extrabold text-primary">
            {t("goals.create.successTitle")}
          </Text>
          <Text render="p" className="text-base" style={{ color: "#414942" }}>
            {t("goals.create.successDescription")}
          </Text>
          <Button
            className="btn btn-primary rounded-full font-bold text-lg py-4 px-12 mt-4"
            onClick={handleFinish}
          >
            {t("goals.create.successCta")}
          </Button>
        </View>
      )}

    </DefaultWrapperForDev>
  );
}
