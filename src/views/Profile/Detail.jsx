import { useEffect } from "react";
import { useTranslation } from "eitri-i18n";
import Eitri from "eitri-bifrost";
import { Text, View, Image, Button, Page } from "eitri-luminus";
import DefaultWrapperForDev from "@/components/DefaultWrapperForDev";

export const ONBOARDING_FLAG = "fintree:onboarding_done5";

export default function Home() {
  const { t } = useTranslation();

  useEffect(() => {
    async function checkOnboarding() {
      const done = await Eitri.storage.getItem(ONBOARDING_FLAG);
      if (!done) {
        Eitri.navigation.navigate({ path: "/Onboarding/OnboardingScreen" });
      }
    }
    checkOnboarding();
  }, []);

  return (
      <DefaultWrapperForDev title={t('Minha conta')}>

          {/* TopAppBar */}
          <View
            className="flex flex-row justify-between items-center px-6 py-4 w-full bg-[#f8faf7]"
            style={{ position: "sticky", top: 0, zIndex: 50 }}
          >
            <View className="flex flex-row items-center">
              <Text className="font-bold text-2xl tracking-tight" style={{ fontFamily: "Plus Jakarta Sans", color: "#F4A523" }}>Minha</Text>
              <Text className="font-bold text-2xl tracking-tight" style={{ fontFamily: "Plus Jakarta Sans", color: "#2D7A4F" }}>Conta</Text>
            </View>
            <Button className="btn btn-ghost btn-circle text-primary">🔔</Button>
          </View>

          {/* Scrollable content */}
          <View className="flex-1" style={{ overflowY: "auto", paddingBottom: "6rem" }}>

            {/* Hero */}
            <View className="px-6 pt-12 pb-24 relative overflow-hidden">
              <View className="flex flex-row items-center px-3 py-1 rounded-full mb-6" style={{ backgroundColor: "#d3e8d8", alignSelf: "flex-start" }}>
                <Text className="text-xs font-bold tracking-wider uppercase" style={{ color: "#134e35" }}>
                  {t("home.hero.badge")}
                </Text>
              </View>

              <Text render="h1" className="text-5xl font-extrabold leading-tight mb-6 tracking-tight" style={{ fontFamily: "Plus Jakarta Sans", color: "#2D7A4F", lineHeight: 1.1 }}>
                {t("home.hero.title")}
              </Text>

              <Text render="p" className="text-lg leading-relaxed mb-10" style={{ color: "#414942" }}>
                {t("home.hero.description")}
              </Text>

              <View className="flex flex-col gap-4">
                <Button className="btn btn-primary rounded-full font-bold text-lg py-4 px-8">
                  {t("home.hero.ctaPrimary")}
                </Button>
              </View>
            </View>

            {/* Bento Grid */}
            <View className="px-6 py-12">
              <View className="grid grid-cols-2 gap-4">

                {/* Small card — Sustainable */}
                <View className="p-6 rounded-[2rem] flex flex-col justify-between" style={{ backgroundColor: "#e8ebe6" }}>
                  <Text className="text-4xl mb-4">🌿</Text>
                  <Text render="h4" className="text-xl font-bold text-primary" style={{ fontFamily: "Plus Jakarta Sans" }}>
                    {t("home.bento.sustainable.title")}
                  </Text>
                </View>

                {/* Small card — Secure */}
                <View className="p-6 rounded-[2rem] flex flex-col justify-between" style={{ backgroundColor: "#d3e8d8" }}>
                  <Text className="text-4xl mb-4">🏦</Text>
                  <Text render="h4" className="text-xl font-bold" style={{ fontFamily: "Plus Jakarta Sans", color: "#134e35" }}>
                    {t("home.bento.secure.title")}
                  </Text>
                </View>

              </View>
            </View>

            {/* Final CTA Card */}
            <View className="px-6 pb-8">
              <View className="rounded-[2rem] p-10 flex flex-col items-center relative overflow-hidden" style={{ backgroundColor: "#2D7A4F" }}>
                <Text className="text-8xl opacity-20" style={{ position: "absolute", top: 16, right: 16 }}>🌱</Text>
                <Text render="h2" className="text-3xl font-bold text-white mb-4 text-center" style={{ fontFamily: "Plus Jakarta Sans" }}>
                  {t("home.finalCta.title")}
                </Text>
                <Button className="btn w-full rounded-full font-extrabold text-lg py-4 border-none" style={{ backgroundColor: "#ffffff", color: "#2D7A4F" }}>
                  {t("home.finalCta.button")}
                </Button>
              </View>
            </View>

          </View>

      </DefaultWrapperForDev>
  );
}
