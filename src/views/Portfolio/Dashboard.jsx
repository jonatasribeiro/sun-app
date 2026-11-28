import { useEffect, useState } from "react";
import { useTranslation } from "eitri-i18n";
import { View, Text, Button } from "eitri-luminus";
import EquityChrome from "@/components/EquityChrome";
import { ACCUMULATED_SERIES, ALLOCATION_GROUPS, CHART_MODES, GROWTH_SERIES } from "@/services/equityArea";
import { allocationTotals } from "@/services/b3Book";
import { listEarnings, subscribeEarnings } from "@/services/earningsBook";
import { summarize } from "@/services/portfolioHome";
import { useServerEarnings, useServerPositions } from "@/services/useEquityBook";
import { money, percent } from "@/views/Portfolio/format";

export default function PortfolioDashboard() {
  const { t, i18n } = useTranslation();
  const language = i18n.language ?? "pt-BR";
  const [mode, setMode] = useState("money");
  const [allocation, setAllocation] = useState("market");
  const [allocationValue, setAllocationValue] = useState("current");
  const [positions, setPositions] = useState([]);
  const [earnings, setEarnings] = useState(listEarnings);
  const book = summarize(positions);
  const earningsTotal = earnings.reduce((sum, item) => sum + (Number(item.total) || 0), 0);
  const splitField = allocation === "broker" ? "broker" : "marketId";
  const canSplit = allocationValue === "current" && (allocation === "market" || allocation === "broker");
  const split = canSplit ? allocationTotals(positions, splitField) : [];
  const referenceDate = positions.find((position) => position.referenceDate)?.referenceDate;

  useServerPositions(setPositions);
  useServerEarnings();
  useEffect(() => subscribeEarnings(setEarnings), []);

  return (
    <EquityChrome title={t("portfolio.dashboard.title")}>
      <Text render="p" className="text-sm mt-4" style={{ color: "#414942" }}>
        {t("portfolio.dashboard.intro")}
      </Text>

      <View className="flex flex-row flex-wrap gap-2 mt-4">
        {CHART_MODES.map((item) => (
          <Choice key={item} active={mode === item} label={t(`portfolio.dashboard.modes.${item}`)} onClick={() => setMode(item)} />
        ))}
      </View>
      <Note text={t(`portfolio.dashboard.modeHelp.${mode}`)} />

      <View className="grid grid-cols-2 gap-3 mt-4">
        {referenceDate && (
          <Text className="text-sm mt-3" style={{ color: "#1A365D" }}>
            {t("portfolio.b3.reference", { date: referenceDate })}
          </Text>
        )}
        <Card label={t("portfolio.home.invested")} value={plain(book.invested, language)} />
        <Card label={t("portfolio.home.current")} value={plain(book.currentValue, language)} />
        <Card label={t("portfolio.home.gain")} value={plain(book.gainAmount, language)} />
        <Card label={t("portfolio.dashboard.openResult")} value="—" />
        <Card label={t("portfolio.menu.earnings")} value={money(earningsTotal, language)} />
        <Card label={t("portfolio.home.dayGain")} value={book.dayGainPercent == null ? "—" : percent(book.dayGainPercent, language)} />
      </View>

      <Section title={t("portfolio.dashboard.growthTitle")}>
        <Text render="p" className="text-sm" style={{ color: "#414942" }}>{t("portfolio.dashboard.growthEmpty")}</Text>
        <View className="flex flex-col gap-2 mt-3">
          {GROWTH_SERIES.map((series) => (
            <Metric
              key={series}
              label={t(`portfolio.dashboard.growth.${series}`)}
              value={mode === "money" ? money(0, language) : percent(0, language)}
            />
          ))}
        </View>
      </Section>

      <Section title={t("portfolio.dashboard.accumulatedTitle")}>
        <Text render="p" className="text-sm" style={{ color: "#414942" }}>{t("portfolio.dashboard.accumulatedHelp")}</Text>
        <View className="flex flex-col gap-2 mt-3">
          {ACCUMULATED_SERIES.map((series) => (
            <Metric key={series} label={t(`portfolio.dashboard.accumulated.${series}`)} value={money(0, language)} />
          ))}
        </View>
      </Section>

      <Section title={t("portfolio.dashboard.allocationTitle")}>
        <View className="flex flex-row flex-wrap gap-2">
          {ALLOCATION_GROUPS.map((item) => (
            <Choice
              key={item}
              active={allocation === item}
              label={t(`portfolio.dashboard.allocation.${item}`)}
              onClick={() => setAllocation(item)}
            />
          ))}
        </View>
        <View className="flex flex-row flex-wrap gap-2 mt-3">
          {["current", "invested"].map((item) => (
            <Choice
              key={item}
              active={allocationValue === item}
              label={t(`portfolio.dashboard.allocationValue.${item}`)}
              onClick={() => setAllocationValue(item)}
            />
          ))}
        </View>
        {split.length === 0 && (
          <Text render="p" className="text-sm mt-3" style={{ color: "#414942" }}>
            {allocationValue === "invested"
              ? t("portfolio.dashboard.allocationCost")
              : (canSplit ? t("portfolio.dashboard.allocationEmpty") : t("portfolio.dashboard.allocationUnavailable"))}
          </Text>
        )}
        {split.map((item) => (
          <Metric
            key={item.id}
            label={splitField === "marketId" ? t(`portfolio.markets.${item.id}`) : item.id}
            value={money(item.total, language)}
          />
        ))}
      </Section>

      <Section title={t("portfolio.dashboard.openPositions")}>
        <Text render="p" className="text-sm" style={{ color: "#414942" }}>{t("portfolio.dashboard.openEmpty")}</Text>
      </Section>

      <Section title={t("portfolio.dashboard.latestEarnings")}>
        {earnings.length === 0 && (
          <Text render="p" className="text-sm" style={{ color: "#414942" }}>{t("portfolio.earnings.empty")}</Text>
        )}
        {earnings.slice(-5).reverse().map((item) => (
          <Metric
            key={item.id}
            label={`${item.ticker} · ${t(`portfolio.earnings.types.${item.type}`)} · ${item.payday}`}
            value={money(item.total, language)}
          />
        ))}
      </Section>
    </EquityChrome>
  );
}

function Section({ title, children }) {
  return (
    <View className="mt-4 p-4 rounded-2xl bg-white flex flex-col gap-2">
      <Text className="font-headline font-bold">{title}</Text>
      {children}
    </View>
  );
}

function Card({ label, value }) {
  return (
    <View className="p-4 rounded-2xl bg-white">
      <Text className="text-sm" style={{ color: "#414942" }}>{label}</Text>
      <Text className="font-headline text-lg font-bold mt-2">{value}</Text>
    </View>
  );
}

function Metric({ label, value }) {
  return (
    <View className="flex flex-row justify-between gap-3">
      <Text className="text-sm" style={{ color: "#414942" }}>{label}</Text>
      <Text className="text-sm font-headline font-bold">{value}</Text>
    </View>
  );
}

function Choice({ label, active, onClick }) {
  return (
    <Button
      className="btn btn-sm rounded-full border-none"
      style={{ backgroundColor: active ? "#1A365D" : "#E8EBE6", color: active ? "#ffffff" : "#1A1C1C" }}
      onClick={onClick}
    >
      {label}
    </Button>
  );
}

function plain(value, language) {
  if (value == null) return "—";
  return money(value, language);
}

function Note({ text }) {
  return (
    <View className="mt-4 p-4 rounded-2xl" style={{ backgroundColor: "#E7EEF6" }}>
      <Text render="p" className="text-sm" style={{ color: "#1A365D" }}>{text}</Text>
    </View>
  );
}
