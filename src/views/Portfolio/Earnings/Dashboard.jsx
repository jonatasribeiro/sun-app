import { useEffect, useMemo, useState } from "react";
import { useServerEarnings } from "@/services/useEquityBook";
import { useTranslation } from "eitri-i18n";
import { View, Text, Button, TextInput } from "eitri-luminus";
import EarningsTabs from "@/components/EarningsTabs";
import EquityChrome from "@/components/EquityChrome";
import {
  EARNING_TYPES,
  earningsByMonth,
  earningsByYear,
  filterEarnings,
  summarizeEarnings,
  topGenerators,
} from "@/services/equityArea";
import { listEarnings, subscribeEarnings } from "@/services/earningsBook";
import { money, percent } from "@/views/Portfolio/format";

export default function EarningsDashboard() {
  const { t, i18n } = useTranslation();
  const language = i18n.language ?? "pt-BR";
  const [earnings, setEarnings] = useState(listEarnings);
  const [period, setPeriod] = useState("monthly");
  const [filterOpen, setFilterOpen] = useState(false);
  const [filter, setFilter] = useState({ ticker: "", type: "", minDate: "", maxDate: "" });

  useServerEarnings();
  useEffect(() => subscribeEarnings(setEarnings), []);

  const summary = useMemo(() => summarizeEarnings(earnings, 0), [earnings]);
  const visible = useMemo(() => filterEarnings(earnings, filter), [earnings, filter]);
  const history = period === "yearly" ? earningsByYear(visible) : earningsByMonth(visible);
  const leaders = topGenerators(visible);
  const agenda = [...visible].sort((left, right) => left.payday.localeCompare(right.payday));

  return (
    <EquityChrome
      title={t("portfolio.earnings.title")}
      actions={(
        <Button className="btn btn-ghost text-white" onClick={() => setFilterOpen((open) => !open)}>
          {t("portfolio.home.filter")}
        </Button>
      )}
    >
      <EarningsTabs active="dashboard" />
      <Text render="p" className="text-sm mt-4" style={{ color: "#414942" }}>{t("portfolio.earnings.intro")}</Text>

      <View className="grid grid-cols-2 gap-3 mt-4">
        <Card label={t("portfolio.earnings.investedNow")} value={money(summary.invested, language)} />
        <Card label={t("portfolio.earnings.total")} value={money(summary.total, language)} />
        <Card label={t("portfolio.earnings.monthlyAverage")} value={money(summary.monthlyAverage, language)} />
        <Card label={t("portfolio.earnings.yield")} value={percent(summary.dividendYield, language)} />
      </View>
      <Text render="p" className="text-xs mt-3" style={{ color: "#717970" }}>{t("portfolio.earnings.summaryNote")}</Text>

      {filterOpen && (
        <View className="mt-4 p-4 rounded-2xl bg-white flex flex-col gap-3">
          <Text className="text-xs" style={{ color: "#717970" }}>{t("portfolio.earnings.dateNote")}</Text>
          <TextInput
            value={filter.minDate}
            placeholder={t("portfolio.earnings.minDate")}
            onChange={(event) => setFilter({ ...filter, minDate: event.target.value })}
          />
          <TextInput
            value={filter.maxDate}
            placeholder={t("portfolio.earnings.maxDate")}
            onChange={(event) => setFilter({ ...filter, maxDate: event.target.value })}
          />
          <TextInput
            value={filter.ticker}
            placeholder={t("portfolio.home.asset")}
            onChange={(event) => setFilter({ ...filter, ticker: event.target.value.toUpperCase() })}
          />
          <View className="flex flex-row flex-wrap gap-2">
            <Choice active={!filter.type} label={t("portfolio.markets.all")} onClick={() => setFilter({ ...filter, type: "" })} />
            {EARNING_TYPES.map((type) => (
              <Choice
                key={type}
                active={filter.type === type}
                label={t(`portfolio.earnings.types.${type}`)}
                onClick={() => setFilter({ ...filter, type })}
              />
            ))}
          </View>
        </View>
      )}

      <Section title={period === "yearly" ? t("portfolio.earnings.yearly") : t("portfolio.earnings.monthly")}>
        <View className="flex flex-row gap-2">
          <Choice active={period === "monthly"} label={t("portfolio.earnings.monthly")} onClick={() => setPeriod("monthly")} />
          <Choice active={period === "yearly"} label={t("portfolio.earnings.yearly")} onClick={() => setPeriod("yearly")} />
        </View>
        {history.length === 0 && <Empty text={t("portfolio.earnings.empty")} />}
        {history.map((item) => (
          <Metric key={item.month || item.year} label={item.month || item.year} value={money(item.total, language)} />
        ))}
      </Section>

      <Section title={t("portfolio.earnings.topGenerators")}>
        {leaders.length === 0 && <Empty text={t("portfolio.earnings.empty")} />}
        {leaders.map((item) => (
          <Metric key={item.ticker} label={item.ticker} value={money(item.total, language)} />
        ))}
      </Section>

      <Section title={t("portfolio.earnings.byAsset")}>
        {leaders.length === 0 && <Empty text={t("portfolio.earnings.empty")} />}
        {leaders.map((item) => (
          <Metric key={item.ticker} label={item.ticker} value={money(item.total, language)} />
        ))}
        <Text render="p" className="text-xs" style={{ color: "#717970" }}>{t("portfolio.earnings.yieldNeedsCost")}</Text>
      </Section>

      <Section title={t("portfolio.earnings.agenda")}>
        {agenda.length === 0 && <Empty text={t("portfolio.earnings.empty")} />}
        {agenda.map((item) => (
          <Metric
            key={item.id}
            label={`${item.payday} · ${item.ticker} · ${t(`portfolio.earnings.types.${item.type}`)}`}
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
    <View className="flex flex-row justify-between gap-3 mt-2">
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

function Empty({ text }) {
  return <Text render="p" className="text-sm" style={{ color: "#414942" }}>{text}</Text>;
}
