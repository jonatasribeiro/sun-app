import { useTranslation } from "eitri-i18n";
import Eitri from "eitri-bifrost";
import { View, Text, Button } from "eitri-luminus";
import DefaultWrapperForDev from "@/components/DefaultWrapperForDev";
import { booksByLiquidity, selectBook } from "@/services/investmentBooks";

export default function InvestmentsDetail() {
  const { t } = useTranslation();
  const liquid = booksByLiquidity("liquid");
  const variable = liquid.filter((book) => book.family === "variable");
  const listedIncome = liquid.filter((book) => book.family === "fixed_income");
  const illiquid = booksByLiquidity("illiquid");

  function openBook(id) {
    selectBook(id);
    Eitri.navigation.navigate({ path: "/Portfolio/List", params: { book: id } });
  }

  return (
    <DefaultWrapperForDev title={t("investments.hub.title")}>
      <View className="flex-1 px-6" style={{ overflowY: "auto", paddingBottom: "8rem" }}>
        <Text render="p" className="text-base mb-6" style={{ color: "#414942" }}>
          {t("investments.hub.subtitle")}
        </Text>

        <LiquidityBand
          title={t("investments.liquidity.liquid")}
          note={t("investments.liquidity.liquidNote")}
        >
          <Text className="font-headline text-lg font-bold text-primary">{t("investments.hub.variableTitle")}</Text>
          <Text render="p" className="text-sm mb-3" style={{ color: "#414942" }}>
            {t("investments.hub.variableNote")}
          </Text>
          <View className="flex flex-col gap-3">
            {variable.map((book) => (
              <BookCard key={book.id} book={book} t={t} onOpen={openBook} />
            ))}
          </View>
          <Text className="font-headline text-lg font-bold text-primary mt-6">{t("investments.hub.listedTitle")}</Text>
          <Text render="p" className="text-sm mb-3" style={{ color: "#414942" }}>
            {t("investments.hub.listedNote")}
          </Text>
          <View className="flex flex-col gap-3">
            {listedIncome.map((book) => (
              <BookCard key={book.id} book={book} t={t} onOpen={openBook} />
            ))}
          </View>
        </LiquidityBand>

        <LiquidityBand
          title={t("investments.liquidity.illiquid")}
          note={t("investments.liquidity.illiquidNote")}
        >
          <View className="flex flex-col gap-3">
            {illiquid.map((book) => (
              <BookCard key={book.id} book={book} t={t} onOpen={openBook} />
            ))}
          </View>
        </LiquidityBand>
      </View>
    </DefaultWrapperForDev>
  );
}

function LiquidityBand({ title, note, children }) {
  return (
    <View className="mb-8">
      <Text className="text-xs font-bold tracking-widest uppercase" style={{ color: "#717970" }}>{title}</Text>
      <Text render="p" className="text-sm mt-1 mb-4" style={{ color: "#414942" }}>{note}</Text>
      {children}
    </View>
  );
}

function BookCard({ book, t, onOpen }) {
  return (
    <Button className="btn btn-ghost h-auto p-0 border-none w-full" onClick={() => onOpen(book.id)}>
      <View
        className="w-full p-5 rounded-[1.5rem] flex flex-col items-start gap-1"
        style={{ backgroundColor: "#ffffff", boxShadow: "0 12px 32px -4px rgba(27,108,66,0.08)" }}
      >
        <Text className="text-xs font-bold tracking-widest uppercase" style={{ color: "#717970" }}>
          {t(`investments.books.${book.id}.eyebrow`)}
        </Text>
        <Text render="h3" className="font-headline text-xl font-bold text-primary">
          {t(`investments.books.${book.id}.title`)}
        </Text>
        <Text render="p" className="text-sm text-left" style={{ color: "#414942" }}>
          {t(`investments.books.${book.id}.description`)}
        </Text>
      </View>
    </Button>
  );
}
