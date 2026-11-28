import Eitri from "eitri-bifrost";
import { useTranslation } from "eitri-i18n";
import { View, Button } from "eitri-luminus";

const TABS = [
  { id: "dashboard", path: "/Portfolio/Earnings/Dashboard" },
  { id: "grid", path: "/Portfolio/Earnings/Grid" },
  { id: "register", path: "/Portfolio/Earnings/Register" },
];

export default function EarningsTabs({ active }) {
  const { t } = useTranslation();

  return (
    <View className="flex flex-row flex-wrap gap-2 mt-4">
      {TABS.map((tab) => (
        <Button
          key={tab.id}
          className="btn btn-sm rounded-full border-none"
          style={{
            backgroundColor: tab.id === active ? "#1A365D" : "#ffffff",
            color: tab.id === active ? "#ffffff" : "#1A1C1C",
          }}
          onClick={() => {
            if (tab.id !== active) Eitri.navigation.navigate({ path: tab.path });
          }}
        >
          {t(`portfolio.earnings.tabs.${tab.id}`)}
        </Button>
      ))}
    </View>
  );
}
