import { useState } from "react";
import { useTranslation } from "eitri-i18n";
import Eitri from "eitri-bifrost";
import ArrowLeft from "../../assets/icons/arrow-left.svg";
import { Page, View, Text, Button, TextInput, Loading } from "eitri-luminus";
import GoalsService from "@/services/GoalsService";
import DefaultWrapperForDev from "@/components/DefaultWrapperForDev";

const GOAL_TYPES = [
  { key: "financial_independence", emoji: "🌳", color: "#096138" },
  { key: "retirement",             emoji: "🌅", color: "#2D7A4F" },
  { key: "real_estate",            emoji: "🏡", color: "#754b00" },
  { key: "vehicle",                emoji: "🚗", color: "#9B5E00" },
  { key: "travel",                 emoji: "✈️",  color: "#306ee8" },
  { key: "education",              emoji: "📚", color: "#22577a" },
  { key: "secret",                 emoji: "🤫", color: "#414942" },
];

// Goal types where we ask for expected monthly income instead of total value
const INCOME_BASED = ["financial_independence", "retirement"];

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

  const isIncomeBased = INCOME_BASED.includes(selectedType);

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
    try {
      await GoalsService.create({
        type: selectedType,
        timelineValue: Number(timelineValue),
        timelineUnit,
        ...(isIncomeBased
          ? { monthlyAmount: Number(amount) }
          : { targetAmount: Number(amount) }),
      });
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
                  <Text className="text-sm font-semibold text-left" style={{ color: "#1A1C1C", fontFamily: "Plus Jakarta Sans" }}>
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
            <Text render="h3" className="text-xl font-bold text-primary" style={{ fontFamily: "Plus Jakarta Sans" }}>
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
            style={{ fontFamily: "Plus Jakarta Sans", border: "none", borderBottom: "2px solid #096138", borderRadius: 0, backgroundColor: "transparent", outline: "none" }}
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
              <Text render="h3" className="text-xl font-bold text-primary" style={{ fontFamily: "Plus Jakarta Sans" }}>
                {t(`goals.types.${selectedType}`)}
              </Text>
              <Text render="p" className="text-sm" style={{ color: "#717970" }}>
                {timelineValue} {t(`goals.units.${timelineUnit}`)}
              </Text>
            </View>
          </View>

          <Text render="p" className="text-base mb-6" style={{ color: "#414942" }}>
            {isIncomeBased
              ? t("goals.create.monthlyQuestion")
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
            style={{ fontFamily: "Plus Jakarta Sans", border: "none", borderBottom: "2px solid #096138", borderRadius: 0, backgroundColor: "transparent", outline: "none" }}
          />

          {isIncomeBased && (
            <Text render="p" className="text-sm mb-8" style={{ color: "#717970" }}>
              {t("goals.create.monthlyHint")}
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
          <Text render="h2" className="text-3xl font-extrabold text-primary" style={{ fontFamily: "Plus Jakarta Sans" }}>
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
