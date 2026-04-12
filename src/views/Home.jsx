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
      <DefaultWrapperForDev title={t('FinTree')}>

          {/* TopAppBar */}
          <View
            className="flex flex-row justify-between items-center px-6 py-4 w-full bg-[#f8faf7]"
            style={{ position: "sticky", top: 0, zIndex: 50 }}
          >
            <View className="flex flex-row items-center">
              <Text className="font-bold text-2xl tracking-tight" style={{ fontFamily: "Plus Jakarta Sans", color: "#F4A523" }}>Fin</Text>
              <Text className="font-bold text-2xl tracking-tight" style={{ fontFamily: "Plus Jakarta Sans", color: "#2D7A4F" }}>Tree</Text>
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
                <Button className="btn rounded-full font-bold text-lg py-4 px-8 border-none" style={{ backgroundColor: "#e1e4e0", color: "#2D7A4F" }}>
                  {t("home.hero.ctaSecondary")}
                </Button>
              </View>
            </View>

            {/* Bento Grid */}
            <View className="px-6 py-12">
              <View className="grid grid-cols-2 gap-4">

                {/* Wide card */}
                <View className="col-span-2 p-8 rounded-[2rem] overflow-hidden" style={{ backgroundColor: "#f1f4f0" }}>
                  <Text render="h3" className="text-3xl font-bold text-primary mb-2" style={{ fontFamily: "Plus Jakarta Sans" }}>
                    {t("home.bento.organic.title")}
                  </Text>
                  <Text render="p" className="text-sm mb-6" style={{ color: "#414942" }}>
                    {t("home.bento.organic.description")}
                  </Text>
                  <View className="w-full h-40 rounded-2xl p-4 flex flex-col justify-end" style={{ backgroundColor: "#ffffff" }}>
                    <View className="flex flex-row items-end gap-2 h-full">
                      <View className="flex-1 rounded-t-lg" style={{ backgroundColor: "#c7f9cc", height: "40%" }} />
                      <View className="flex-1 rounded-t-lg" style={{ backgroundColor: "#80ed99", height: "60%" }} />
                      <View className="flex-1 rounded-t-lg" style={{ backgroundColor: "#2D7A4F", height: "85%" }} />
                      <View className="flex-1 rounded-t-lg" style={{ backgroundColor: "#096138", height: "70%" }} />
                      <View className="flex-1 rounded-t-lg" style={{ backgroundColor: "#754b00", height: "100%" }} />
                    </View>
                  </View>
                </View>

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

            {/* Visual Anchor */}
            <View className="px-6 py-12">
              <View className="rounded-[2.5rem] overflow-hidden relative" style={{ aspectRatio: "4/5", backgroundColor: "#eff1ee" }}>
                <Image
                  src="https://lh3.googleusercontent.com/aida-public/AB6AXuBxUmnMhrXr29aDev1MP1baLxsMyAF4kfS7JhwMjq0U8raKJvv15pg7zBAYfMfgBiGfCdQVkRaLhufnEBbmHpOag_6cjayB8zFIf2nvSR8877xRo7-NlcjQgSV58u--DDo0_7y7OmYMKJ1wmDOq6TR2la1Bg1RJCWP2yYxvi_Z26wiRTovuf-7gg6KOCJZK4iA1ZN6aInbanG0GIGWSu6A5DBM69py2Ak8P0eIRzsaiYNef-xQVB1-Y0kJBVw64T-Mx9M5kx58dDdYL"
                  className="w-full h-full object-cover"
                />
                <View
                  className="absolute inset-0 flex flex-col justify-end p-8"
                  style={{ background: "linear-gradient(to top, rgba(9,97,56,0.8), transparent)" }}
                >
                  <Text render="h2" className="text-3xl font-bold text-white mb-2" style={{ fontFamily: "Plus Jakarta Sans" }}>
                    {t("home.visual.title")}
                  </Text>
                  <Text render="p" className="text-sm" style={{ color: "rgba(255,255,255,0.8)" }}>
                    {t("home.visual.description")}
                  </Text>
                </View>
              </View>
            </View>

            {/* Testimonial */}
            <View className="px-6 py-16 flex flex-col items-center text-center">
              <View className="flex flex-row justify-center mb-4">
                <Image src="https://lh3.googleusercontent.com/aida-public/AB6AXuCtsD21xPHPagK__Qs2n1KwJepkamBPRrz9RmycqDq2aUdjO5SIKLHKBVzmlTOKKSenG5Pe-3GNQ0_hZ0itbfrYAxw2ZukHZ0sYTrRErEG4J7xDTLlg8wGP2y1mbsPEgLPfTFPEZKq-AV8OEYTtqN1hjrd7u0OOtNTnHn0ubhsHFrssvs2Lvjl2YprQq2-j6djJdwsunCE_SOjYm-aVpvVjU5Tqw8AVDjrEd89U2TUyHczktz37g3FPhLJoX9IcjRe3lva7OuYOyUHR" className="w-12 h-12 rounded-full" style={{ border: "4px solid white" }} />
                <Image src="https://lh3.googleusercontent.com/aida-public/AB6AXuBwtDf8ffO4SSZN3nw7j0Q2ri9uPwAPlDMnadoSEJ_r0GVezlFmJRb_ivQdmssYAyE4nkzIrmWrr6SfSKCdB_nEkOqtmUMMwiKGaN-R0VfoBtGtUiqaUtJnbKQPCPWvJH__4BTDHlXnm8WHVUOLpFMTXiRhTAN0Ke1au7X2v46x05bAwribTDZdg6yM4-137Rja5gUROfrIWmOTX6yCLa3s7eu7b2u39dCBf6GNulqrOQLMEW-M5d3_-UIvN9eNL0DFttsKv_ZbQuP4" className="w-12 h-12 rounded-full" style={{ border: "4px solid white", marginLeft: "-0.75rem" }} />
                <Image src="https://lh3.googleusercontent.com/aida-public/AB6AXuBePasl67dDlHRKw53b9UY-Vmf_drpkh5gqM6LzLVojyad7mKDciVQMS9knJFuhdYURURFEXW-78uIWap6Ku4QawgUBlDpDKSFYjaW19DFAl25BdlIy_IvCr4wz642UjTQz_gJdC6IxNGhBQz5ei_yYhg0I8EbJl3jmU10txAJRHpG7Vu1zhI78rlOkv2O5sM1FfiLeyXc3eaQtwLBj9JbUm0xtzRB1nCg31ImLT_Y4ygm01BbBT7ftgUZLntiw6MITeDscvuqoAFZ" className="w-12 h-12 rounded-full" style={{ border: "4px solid white", marginLeft: "-0.75rem" }} />
              </View>
              <Text render="p" className="font-medium mb-8" style={{ color: "#414942" }}>
                {t("home.testimonial.count")}
              </Text>
              <Text render="h3" className="text-2xl font-bold text-primary italic" style={{ fontFamily: "Plus Jakarta Sans" }}>
                {t("home.testimonial.quote")}
              </Text>
              <Text render="p" className="mt-4 text-sm" style={{ color: "#717970" }}>
                {t("home.testimonial.author")}
              </Text>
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
