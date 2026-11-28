import { useEffect, useState } from "react";
import { useServerEarnings } from "@/services/useEquityBook";
import { useTranslation } from "eitri-i18n";
import { View, Text, Button, TextInput } from "eitri-luminus";
import EarningsTabs from "@/components/EarningsTabs";
import EquityChrome from "@/components/EquityChrome";
import { EARNING_TYPES, earningAmount } from "@/services/equityArea";
import { addEarning, listEarnings, removeEarning, subscribeEarnings } from "@/services/earningsBook";
import { money } from "@/views/Portfolio/format";

const EMPTY_FORM = {
  ticker: "",
  type: "dividend",
  payday: "",
  quantity: "",
  valuePerShare: "",
  broker: "",
};

export default function EarningsRegister() {
  const { t, i18n } = useTranslation();
  const language = i18n.language ?? "pt-BR";
  const [form, setForm] = useState(EMPTY_FORM);
  const [notice, setNotice] = useState("");
  const [earnings, setEarnings] = useState(listEarnings);

  useServerEarnings();
  useEffect(() => subscribeEarnings(setEarnings), []);

  function update(field, value) {
    setNotice("");
    setForm((current) => ({ ...current, [field]: value }));
  }

  function save() {
    const saved = addEarning(form);
    if (!saved) {
      setNotice(t("portfolio.earnings.invalid"));
      return;
    }
    setForm(EMPTY_FORM);
    setNotice(t("portfolio.earnings.saved"));
  }

  const preview = earningAmount(form.quantity, form.valuePerShare);

  return (
    <EquityChrome title={t("portfolio.earnings.registerTitle")}>
      <EarningsTabs active="register" />
      <View className="mt-4 p-4 rounded-2xl bg-white flex flex-col gap-3">
        <Text className="font-headline font-bold">{t("portfolio.earnings.newTitle")}</Text>
        <TextInput
          value={form.ticker}
          placeholder={t("portfolio.home.asset")}
          onChange={(event) => update("ticker", event.target.value.toUpperCase())}
        />
        <View className="flex flex-row flex-wrap gap-2">
          {EARNING_TYPES.map((type) => (
            <Button
              key={type}
              className="btn btn-sm rounded-full border-none"
              style={{ backgroundColor: form.type === type ? "#1A365D" : "#E8EBE6", color: form.type === type ? "#ffffff" : "#1A1C1C" }}
              onClick={() => update("type", type)}
            >
              {t(`portfolio.earnings.types.${type}`)}
            </Button>
          ))}
        </View>
        <TextInput
          value={form.payday}
          placeholder={t("portfolio.earnings.payday")}
          onChange={(event) => update("payday", event.target.value)}
        />
        <TextInput
          value={form.quantity}
          placeholder={t("portfolio.columns.quantity")}
          onChange={(event) => update("quantity", event.target.value)}
        />
        <TextInput
          value={form.valuePerShare}
          placeholder={t("portfolio.earnings.perShare")}
          onChange={(event) => update("valuePerShare", event.target.value)}
        />
        <TextInput
          value={form.broker}
          placeholder={t("portfolio.home.broker")}
          onChange={(event) => update("broker", event.target.value)}
        />
        <Text className="text-sm" style={{ color: "#414942" }}>
          {t("portfolio.earnings.total")}: {money(preview, language)}
        </Text>
        <Text render="p" className="text-xs" style={{ color: "#717970" }}>{t("portfolio.earnings.yieldNeedsCost")}</Text>
        <Button className="btn rounded-full border-none text-white bg-[#F15A24]" onClick={save}>
          {t("portfolio.earnings.save")}
        </Button>
        {notice && <Text render="p" className="text-sm" style={{ color: "#414942" }}>{notice}</Text>}
      </View>

      {earnings.length === 0 && (
        <Text render="p" className="text-base text-center mt-8" style={{ color: "#414942" }}>
          {t("portfolio.earnings.empty")}
        </Text>
      )}

      {earnings.map((item) => (
        <View key={item.id} className="mt-4 p-4 rounded-2xl bg-white flex flex-col gap-1">
          <View className="flex flex-row justify-between">
            <Text className="font-headline font-bold">{item.ticker}</Text>
            <Text className="font-headline font-bold">{money(item.total, language)}</Text>
          </View>
          <Text className="text-sm" style={{ color: "#414942" }}>
            {t(`portfolio.earnings.types.${item.type}`)} · {item.payday}
          </Text>
          <Text className="text-sm" style={{ color: "#717970" }}>
            {t("portfolio.columns.quantity")} {item.quantity} · {t("portfolio.earnings.perShare")} {money(item.valuePerShare, language)}
            {item.broker ? ` · ${item.broker}` : ""}
          </Text>
          <Text className="text-xs" style={{ color: "#717970" }}>{t("portfolio.earnings.manual")}</Text>
          <Button className="btn btn-ghost justify-start px-0" onClick={() => removeEarning(item.id)}>
            {t("portfolio.earnings.remove")}
          </Button>
        </View>
      ))}
    </EquityChrome>
  );
}
