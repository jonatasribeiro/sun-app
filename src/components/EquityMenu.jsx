import Eitri from "eitri-bifrost";
import { useTranslation } from "eitri-i18n";
import { View, Text, Button } from "eitri-luminus";
import { useCurrentBook } from "@/services/useEquityBook";

const ITEMS = [
  { id: "portfolio", path: "/Portfolio/List" },
  { id: "dashboard", path: "/Portfolio/Dashboard" },
  { id: "brokerageNotes" },
  { id: "trades" },
  { id: "incomeTax" },
  { id: "initialPosition" },
  { id: "events" },
  { id: "analysis" },
  { id: "reports" },
];

const EARNINGS = [
  { id: "dashboard", path: "/Portfolio/Earnings/Dashboard" },
  { id: "grid", path: "/Portfolio/Earnings/Grid" },
  { id: "register", path: "/Portfolio/Earnings/Register" },
];

export default function EquityMenu({ onNavigate, onLater }) {
  const { t } = useTranslation();
  const book = useCurrentBook();

  function open(path) {
    onNavigate?.();
    Eitri.navigation.navigate({ path });
  }

  return (
    <View className="px-4 py-3" style={{ backgroundColor: "#16324F" }}>
      <Text className="text-xs font-bold tracking-widest uppercase px-3 pt-2" style={{ color: "#F4A523" }}>
        {t(`investments.books.${book.id}.title`)}
      </Text>
      <Text className="text-xs px-3" style={{ color: "#D6E2F0" }}>
        {t(`investments.liquidity.${book.liquidity}`)}
      </Text>
      <Button
        className="btn btn-ghost justify-start w-full text-white"
        onClick={() => open("/Investments/Detail")}
      >
        {t("portfolio.home.backToInvestments")}
      </Button>
      {ITEMS.slice(0, 2).map((item) => (
        <Button key={item.id} className="btn btn-ghost justify-start w-full text-white" onClick={() => open(item.path)}>
          {t(`portfolio.menu.${item.id}`)}
        </Button>
      ))}
      <Text className="text-xs font-bold tracking-widest uppercase px-3 pt-3" style={{ color: "#F4A523" }}>
        {t("portfolio.menu.earnings")}
      </Text>
      {EARNINGS.map((item) => (
        <Button key={item.id} className="btn btn-ghost justify-start w-full text-white" onClick={() => open(item.path)}>
          {t(`portfolio.earnings.tabs.${item.id}`)}
        </Button>
      ))}
      {ITEMS.slice(2).map((item) => (
        <Button
          key={item.id}
          className="btn btn-ghost justify-start w-full text-white"
          onClick={() => {
            onNavigate?.();
            onLater?.(t("portfolio.home.later"));
          }}
        >
          {t(`portfolio.menu.${item.id}`)}
        </Button>
      ))}
    </View>
  );
}
