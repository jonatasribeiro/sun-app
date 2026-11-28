import { useTranslation } from "eitri-i18n";
import { View, Text } from "eitri-luminus";

const ASSET_COLOR = {
  RENDA_FIXA: "#096138",
  ACOES: "#2D7A4F",
  FII: "#754b00",
  EXTERIOR: "#306ee8",
  CRIPTO: "#9B5E00",
};

const RISK_STYLE = {
  CONSERVADOR: { backgroundColor: "#D8F3DC", color: "#134e35" },
  MODERADO: { backgroundColor: "#FFE5BF", color: "#754b00" },
  ARROJADO: { backgroundColor: "#F4A523", color: "#1A1C1C" },
};

function formatPercent(value, language) {
  const number = Number(value);
  if (!Number.isFinite(number)) return "—";
  const formatted = new Intl.NumberFormat(language ?? "pt-BR", {
    maximumFractionDigits: 2,
  }).format(number);
  return `${formatted}%`;
}

export default function StrategySummary({ strategy }) {
  const { t, i18n } = useTranslation();
  if (!strategy) return null;

  const riskStyle = RISK_STYLE[strategy.riskProfile] ?? {
    backgroundColor: "#F3F4F3",
    color: "#1A1C1C",
  };
  const allocations = Array.isArray(strategy.allocations) ? strategy.allocations : [];

  return (
    <View className="flex flex-col gap-4">
      <View className="flex flex-row items-start justify-between gap-3">
        <Text render="h3" className="font-headline text-xl font-bold flex-1" style={{ color: "#1A1C1C" }}>
          {strategy.title}
        </Text>
        {strategy.riskProfile && (
          <View className="px-3 py-1 rounded-full" style={riskStyle}>
            <Text className="text-xs font-bold tracking-wide uppercase">
              {t(`strategies.risk.${strategy.riskProfile}`)}
            </Text>
          </View>
        )}
      </View>

      {strategy.description ? (
        <Text render="p" className="text-sm leading-relaxed" style={{ color: "#414942" }}>
          {strategy.description}
        </Text>
      ) : null}

      <View className="flex flex-col gap-3">
        {allocations.map((item) => {
          const width = Math.max(0, Math.min(100, Number(item.percentage) || 0));
          return (
            <View key={item.assetClass}>
              <View className="flex flex-row justify-between mb-1">
                <Text className="text-sm" style={{ color: "#1A1C1C" }}>
                  {t(`strategies.assetClasses.${item.assetClass}`, { defaultValue: item.assetClass })}
                </Text>
                <Text className="text-sm font-headline font-bold" style={{ color: "#096138" }}>
                  {formatPercent(item.percentage, i18n.language)}
                </Text>
              </View>
              <View className="h-2 rounded-full" style={{ backgroundColor: "#E8EBE6" }}>
                <View
                  className="h-2 rounded-full"
                  style={{
                    width: `${width}%`,
                    backgroundColor: ASSET_COLOR[item.assetClass] ?? "#096138",
                  }}
                />
              </View>
            </View>
          );
        })}
      </View>

      {strategy.rebalancingFrequency ? (
        <Text className="text-xs font-bold tracking-widest uppercase" style={{ color: "#717970" }}>
          {t("goals.detail.frequencyLabel")} · {t(`strategies.frequency.${strategy.rebalancingFrequency}`)}
        </Text>
      ) : null}
    </View>
  );
}
