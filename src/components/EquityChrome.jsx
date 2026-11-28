import { useState } from "react";
import { useTranslation } from "eitri-i18n";
import { View, Text, Button } from "eitri-luminus";
import DefaultWrapperForDev from "@/components/DefaultWrapperForDev";
import EquityMenu from "@/components/EquityMenu";
import { useCurrentBook } from "@/services/useEquityBook";

export default function EquityChrome({ title, actions, children }) {
  const { t } = useTranslation();
  const book = useCurrentBook();
  const [menuOpen, setMenuOpen] = useState(false);
  const [notice, setNotice] = useState("");

  return (
    <DefaultWrapperForDev hideHeader>
      <View
        className="flex flex-row items-center justify-between px-3 w-full"
        style={{ height: 56, backgroundColor: "#1A365D", position: "sticky", top: 0, zIndex: 30 }}
      >
        <View className="flex flex-row items-center gap-2">
          <Button className="btn btn-ghost btn-circle text-white" onClick={() => { setNotice(""); setMenuOpen((open) => !open); }}>
            ☰
          </Button>
          <Text className="font-headline font-bold text-lg tracking-wide text-white">{title}</Text>
        </View>
        <View className="flex flex-row items-center">{actions}</View>
      </View>
      {menuOpen && (
        <EquityMenu
          onNavigate={() => setMenuOpen(false)}
          onLater={(message) => setNotice(message)}
        />
      )}
      <View className="flex-1 px-4" style={{ overflowY: "auto", paddingBottom: "8rem", backgroundColor: "#F4F6F8" }}>
        {notice && (
          <Text render="p" className="text-sm mt-4" style={{ color: "#414942" }}>{notice}</Text>
        )}
        <Text className="text-xs font-bold tracking-widest uppercase mt-4" style={{ color: "#717970" }}>
          {t(`investments.books.${book.id}.title`)} · {t(`investments.liquidity.${book.liquidity}`)}
        </Text>
        {children}
      </View>
    </DefaultWrapperForDev>
  );
}
