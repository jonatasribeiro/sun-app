import { useEffect, useMemo, useState } from "react";
import { useServerEarnings } from "@/services/useEquityBook";
import { useTranslation } from "eitri-i18n";
import { View, Text, Button } from "eitri-luminus";
import EarningsTabs from "@/components/EarningsTabs";
import EquityChrome from "@/components/EquityChrome";
import { EARNING_TYPES, earningsGrid, filterEarnings } from "@/services/equityArea";
import { listEarnings, subscribeEarnings } from "@/services/earningsBook";
import { MONTH_KEYS, money } from "@/views/Portfolio/format";

export default function EarningsGrid() {
  const { t, i18n } = useTranslation();
  const language = i18n.language ?? "pt-BR";
  const [year, setYear] = useState(2026);
  const [type, setType] = useState("");
  const [earnings, setEarnings] = useState(listEarnings);

  useServerEarnings();
  useEffect(() => subscribeEarnings(setEarnings), []);

  const grid = useMemo(
    () => earningsGrid(filterEarnings(earnings, { type, year }), year),
    [earnings, type, year],
  );

  return (
    <EquityChrome title={t("portfolio.earnings.gridTitle")}>
      <EarningsTabs active="grid" />
      <View className="flex flex-row items-center gap-2 mt-4">
        <Button className="btn btn-circle bg-white border-none" onClick={() => setYear((value) => value - 1)}>‹</Button>
        <Text className="font-headline font-bold">{t("portfolio.earnings.year", { year })}</Text>
        <Button className="btn btn-circle bg-white border-none" onClick={() => setYear((value) => value + 1)}>›</Button>
      </View>
      <View className="flex flex-row flex-wrap gap-2 mt-3">
        <Choice active={!type} label={t("portfolio.markets.all")} onClick={() => setType("")} />
        {EARNING_TYPES.map((item) => (
          <Choice key={item} active={type === item} label={t(`portfolio.earnings.types.${item}`)} onClick={() => setType(item)} />
        ))}
      </View>

      {grid.rows.length === 0 && (
        <Text render="p" className="text-base text-center mt-8" style={{ color: "#414942" }}>
          {t("portfolio.earnings.emptyYear", { year })}
        </Text>
      )}

      {grid.rows.map((row) => (
        <View key={row.ticker} className="mt-4 p-4 rounded-2xl bg-white">
          <View className="flex flex-row justify-between">
            <Text className="font-headline font-bold">{row.ticker}</Text>
            <Text className="font-headline font-bold">{money(row.total, language)}</Text>
          </View>
          <View className="grid grid-cols-3 gap-2 mt-3">
            {row.months.map((value, index) => (
              <View key={MONTH_KEYS[index]}>
                <Text className="text-xs" style={{ color: "#717970" }}>{t(`portfolio.earnings.months.${MONTH_KEYS[index]}`)}</Text>
                <Text className="text-sm font-headline">{money(value, language)}</Text>
              </View>
            ))}
          </View>
        </View>
      ))}

      {grid.rows.length > 0 && (
        <View className="mt-4 p-4 rounded-2xl bg-white">
          <View className="flex flex-row justify-between">
            <Text className="font-headline font-bold">{t("portfolio.earnings.total")}</Text>
            <Text className="font-headline font-bold">{money(grid.total, language)}</Text>
          </View>
          <View className="grid grid-cols-3 gap-2 mt-3">
            {grid.footer.map((value, index) => (
              <View key={MONTH_KEYS[index]}>
                <Text className="text-xs" style={{ color: "#717970" }}>{t(`portfolio.earnings.months.${MONTH_KEYS[index]}`)}</Text>
                <Text className="text-sm font-headline">{money(value, language)}</Text>
              </View>
            ))}
          </View>
        </View>
      )}
    </EquityChrome>
  );
}

function Choice({ label, active, onClick }) {
  return (
    <Button
      className="btn btn-sm rounded-full border-none"
      style={{ backgroundColor: active ? "#1A365D" : "#ffffff", color: active ? "#ffffff" : "#1A1C1C" }}
      onClick={onClick}
    >
      {label}
    </Button>
  );
}
