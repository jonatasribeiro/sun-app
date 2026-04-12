import Eitri from "eitri-bifrost";
import { useTranslation } from "eitri-i18n";
import { View, Text, Image, Button } from "eitri-luminus";

export default function TabBarComponent(props) {

  const { t } = useTranslation();

  const onBackClick = () => {
    Eitri.navigation.back();
  };

  return (
    <View
        className="flex flex-row justify-around items-top px-2 pb-6 pt-3 rounded-t-3xl w-full "
        style={{  position: "fixed", height: 120, bottom: 0, left: 0,  zIndex: 50, backgroundColor: "rgba(248,250,247,0.9)", backdropFilter: "blur(20px)"}}
    >
        <Button className="btn btn-ghost px-3 py-1 rounded-xl" style={{ backgroundColor: "#e8ebe6" }} onClick={() => Eitri.navigation.navigate({ path: "Home" })}>
            <View className="flex flex-col items-center gap-1">
                <Text className="text-xl">🏠</Text>
                <Text className="text-[11px] font-semibold text-primary">{t("home.nav.home")}</Text>
            </View>
        </Button>
        <Button className="btn btn-ghost px-3 py-1 opacity-50" onClick={() => Eitri.navigation.navigate({ path: "/Investments/Detail" })}>
            <View className="flex flex-col items-center gap-1">
                <Text className="text-xl">🏦</Text>
                <Text className="text-[11px] font-semibold">{t("home.nav.investments")}</Text>
            </View>
        </Button>
        <Button className="btn btn-ghost px-3 py-1 opacity-50" onClick={() => Eitri.navigation.navigate({ path: "/Goals/GoalsList" })}>
            <View className="flex flex-col items-center gap-1">
                <Text className="text-xl">🎯</Text>
                <Text className="text-[11px] font-semibold">{t("home.nav.goals")}</Text>
            </View>
        </Button>
        <Button className="btn btn-ghost px-3 py-1 opacity-50" onClick={() => Eitri.navigation.navigate({ path: "/Profile/Detail" })}>
            <View className="flex flex-col items-center gap-1">
                <Text className="text-xl">👤</Text>
                <Text className="text-[11px] font-semibold">{t("home.nav.profile")}</Text>
            </View>
        </Button>
    </View>
  );
}
