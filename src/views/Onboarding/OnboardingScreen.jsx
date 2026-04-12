import { useState, useRef } from "react";
import { useTranslation } from "eitri-i18n";
import Eitri from "eitri-bifrost";
import { Page, View, Text, Button, Image, Carousel } from "eitri-luminus";
import Logo from "../../assets/images/logo_fintree.png";
import { ONBOARDING_FLAG } from "../Home";

const SLIDES = [
  {
    key: "welcome",
    showLogo: true,
    accentColor: "#096138",
    icon: null,
  },
  {
    key: "objectives",
    showLogo: false,
    accentColor: "#F4A523",
    icon: "🎯",
  },
  {
    key: "strategies",
    showLogo: false,
    accentColor: "#2D7A4F",
    icon: "🌿",
  },
  {
    key: "together",
    showLogo: false,
    accentColor: "#096138",
    icon: "🌱",
  },
];

export default function OnboardingScreen() {
  const { t } = useTranslation();
  const [current, setCurrent] = useState(0);
  const carouselRef = useRef();

  const isLast = current === SLIDES.length - 1;

  async function handleNext() {
    if (isLast) {
      await Eitri.storage.setItem(ONBOARDING_FLAG, "true");
      Eitri.navigation.navigate({ path: "/Home" });
    } else {
      carouselRef.current.next();
    }
  }

  return (
    <Page className="w-screen h-screen bg-[#F9F9F8]">
      <View className="flex flex-col w-full h-full justify-between pb-8">

        {/* Carousel */}
        <Carousel
            ref={carouselRef}
            config={{
              showArrows: false,
              showIndicators: false,
              loop: false,
              onChange: setCurrent,
            }}
        >
          {SLIDES.map((slide) => (
              <Carousel.Item key={slide.key} className={"w-full"}>
                <View className="flex flex-col items-center justify-center w-full h-full px-8 pt-16">

                  {/* Illustration */}
                  <View className="flex-1 flex flex-col items-center justify-center">
                    {slide.showLogo ? (
                        <Image src={Logo} className="w-48 h-48" />
                    ) : (
                        <View
                            className="w-40 h-40 rounded-full flex items-center justify-center"
                            style={{ backgroundColor: slide.accentColor + "20" }}
                        >
                          <Text className="text-7xl">{slide.icon}</Text>
                        </View>
                    )}
                  </View>

                  {/* Text */}
                  <View className="flex flex-col gap-3 mt-8">
                    <Text
                        render="h1"
                        className="text-3xl font-bold leading-tight"
                        style={{ color: "#1A1C1C", fontFamily: "Plus Jakarta Sans" }}
                    >
                      {t(`onboarding.${slide.key}.title`)}
                    </Text>
                    <Text
                        render="p"
                        className="text-base"
                        style={{ color: "#4A4F4A" }}
                    >
                      {t(`onboarding.${slide.key}.subtitle`)}
                    </Text>
                  </View>

                </View>
              </Carousel.Item>
          ))}
        </Carousel>

        {/* Dots */}
        <View className="flex flex-row items-center justify-center gap-2 my-6">
          {SLIDES.map((_, i) => (
            <View
              key={i}
              className="rounded-full"
              style={{
                width: i === current ? 24 : 8,
                height: 8,
                backgroundColor: i === current ? "#096138" : "#BFC9BF",
              }}
            />
          ))}
        </View>

        {/* CTA Button */}
        <Button
          className="btn btn-primary w-full h-14 rounded-2xl mx-8"
          onClick={handleNext}
        >
          <Text className="font-semibold text-base">
            {isLast ? t("onboarding.cta.start") : t("onboarding.cta.next")}
          </Text>
        </Button>

      </View>
    </Page>
  );
}
