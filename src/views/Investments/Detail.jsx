import { useTranslation } from "eitri-i18n";
import Eitri from "eitri-bifrost";
import { View, Text, Button } from "eitri-luminus";
import DefaultWrapperForDev from "@/components/DefaultWrapperForDev";

export default function InvestmentsDetail() {
  const { t } = useTranslation();

  return (
    <DefaultWrapperForDev title={t("investments.hub.title")}>
      <View className="flex-1 px-6" style={{ overflowY: "auto", paddingBottom: "8rem" }}>
        <Text render="p" className="text-base mb-6" style={{ color: "#414942" }}>
          {t("investments.hub.subtitle")}
        </Text>
        <Button
          className="btn btn-ghost h-auto p-0 border-none w-full"
          onClick={() => Eitri.navigation.navigate({ path: "/Portfolio/List" })}
        >
          <View
            className="w-full p-6 rounded-[1.5rem] flex flex-col items-start gap-2"
            style={{ backgroundColor: "#ffffff", boxShadow: "0 12px 32px -4px rgba(27,108,66,0.08)" }}
          >
            <Text className="text-xs font-bold tracking-widest uppercase" style={{ color: "#717970" }}>
              {t("investments.hub.variableLabel")}
            </Text>
            <Text render="h3" className="font-headline text-2xl font-bold text-primary">
              {t("investments.hub.variableTitle")}
            </Text>
            <Text render="p" className="text-sm text-left" style={{ color: "#414942" }}>
              {t("investments.hub.variableDescription")}
            </Text>
          </View>
        </Button>
      </View>
    </DefaultWrapperForDev>
  );
}
