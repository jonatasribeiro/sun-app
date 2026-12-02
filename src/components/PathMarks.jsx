import { useTranslation } from "eitri-i18n";
import { View, Text, Button, Skeleton } from "eitri-luminus";
import { percent } from "@/services/portfolioFormat";
import { longTermView } from "@/services/pathMarks";

export default function PathMarks({ comparison, frequency, targetDate, loading, error, onRetry }) {
  const { t, i18n } = useTranslation();
  const language = i18n.language ?? "pt-BR";

  if (loading) {
    return (
      <View className="w-full h-40 rounded-2xl overflow-hidden">
        <Skeleton className="w-full h-full" />
      </View>
    );
  }

  if (error) {
    return (
      <View className="flex flex-col gap-3">
        <Text render="p" className="text-sm" style={{ color: "#BA1A1A" }}>
          {t("goals.detail.pathMarks.error")}
        </Text>
        <Button className="btn btn-primary rounded-full" onClick={onRetry}>
          {t("goals.detail.pathMarks.retry")}
        </Button>
      </View>
    );
  }

  if (!comparison) return null;

  const view = longTermView(comparison);
  const when = targetDate ? formatDate(targetDate, language) : "";
  const aside = asideLines(comparison, t, language);
  const showsExterior = view.photograph.some((row) => row.assetClass === "EXTERIOR")
    || view.absences.includes("EXTERIOR");

  return (
    <View className="flex flex-col gap-4">
      <Text className="text-xs font-bold tracking-widest uppercase" style={{ color: "#717970" }}>
        {t("goals.detail.pathMarks.title")}
      </Text>
      <Text render="p" className="text-sm leading-relaxed" style={{ color: "#414942" }}>
        {t("goals.detail.pathMarks.intro")}
      </Text>
      <Text render="p" className="text-sm leading-relaxed" style={{ color: "#134e35" }}>
        {t(cadenceKey(frequency))}
      </Text>
      {when ? (
        <Text render="p" className="text-sm leading-relaxed" style={{ color: "#414942" }}>
          {t("goals.detail.pathMarks.horizon", { date: when })}
        </Text>
      ) : null}

      <View className="flex flex-col gap-3 pt-2">
        <Text className="text-xs font-bold tracking-widest uppercase" style={{ color: "#717970" }}>
          {t("goals.detail.pathMarks.photoTitle")}
        </Text>
        {comparison.referenceDate ? (
          <Text className="text-xs" style={{ color: "#717970" }}>
            {t("goals.detail.pathMarks.reference", { date: formatDate(comparison.referenceDate, language) })}
          </Text>
        ) : null}
        <Text render="p" className="text-sm leading-relaxed" style={{ color: "#414942" }}>
          {t("goals.detail.pathMarks.photoHelp")}
        </Text>

        {comparison.markedTotal != null && (
          <View className="flex flex-row justify-between">
            <Text className="text-sm" style={{ color: "#1A1C1C" }}>
              {t("goals.detail.pathMarks.total")}
            </Text>
            <Text className="text-sm font-headline font-bold" style={{ color: "#096138" }}>
              {money(comparison.markedTotal, language)}
            </Text>
          </View>
        )}

        {comparison.incomplete && (
          <Text render="p" className="text-sm leading-relaxed" style={{ color: "#754b00" }}>
            {t("goals.detail.pathMarks.incomplete")}
          </Text>
        )}

        {view.photograph.map((row) => (
          <Text key={row.assetClass} render="p" className="text-sm leading-relaxed" style={{ color: "#1A1C1C" }}>
            {photoLine(row, t, language)}
          </Text>
        ))}

        {view.absences.map((assetClass) => (
          <Text key={assetClass} render="p" className="text-sm leading-relaxed" style={{ color: "#414942" }}>
            {t("goals.detail.pathMarks.absence", { klass: t(`strategies.assetClasses.${assetClass}`) })}
          </Text>
        ))}

        {showsExterior && (
          <Text render="p" className="text-sm leading-relaxed" style={{ color: "#414942" }}>
            {t("goals.detail.pathMarks.exteriorNote")}
          </Text>
        )}
      </View>

      {aside.length > 0 && (
        <View className="flex flex-col gap-3 pt-2">
          <Text className="text-xs font-bold tracking-widest uppercase" style={{ color: "#717970" }}>
            {t("goals.detail.pathMarks.asideTitle")}
          </Text>
          {aside.map((line) => (
            <Text key={line.key} render="p" className="text-sm leading-relaxed" style={{ color: "#414942" }}>
              {line.text}
            </Text>
          ))}
        </View>
      )}
    </View>
  );
}

function cadenceKey(frequency) {
  if (frequency === "MONTHLY" || frequency === "QUARTERLY" || frequency === "ANNUALLY") {
    return `goals.detail.pathMarks.cadence.${frequency}`;
  }
  return "goals.detail.pathMarks.cadence.none";
}

function photoLine(row, t, language) {
  const klass = t(`strategies.assetClasses.${row.assetClass}`);
  if (row.kind === "unknown") return t("goals.detail.pathMarks.classUnknown", { klass });
  if (row.kind === "value") return t("goals.detail.pathMarks.classValue", { klass, value: money(row.markedValue, language) });
  return t("goals.detail.pathMarks.classShare", { klass, marked: percent(row.markedPercent, language) });
}

function asideLines(comparison, t, language) {
  const lines = [];
  if (comparison.fixedIncomePath > 0) {
    lines.push({ key: "fixedIncome", text: t("goals.detail.pathMarks.fixedIncome") });
  }
  if (comparison.listedFixedIncome.hasPositions) {
    lines.push({ key: "listedFixedIncome", text: listedLine(comparison.listedFixedIncome, t, language) });
  }
  if (comparison.cryptoPath > 0) {
    lines.push({ key: "crypto", text: t("goals.detail.pathMarks.crypto") });
  }
  if (comparison.closedFunds.hasPositions) {
    lines.push({ key: "closedFunds", text: closedLine(comparison.closedFunds, t, language) });
  }
  return lines;
}

function listedLine(book, t, language) {
  if (book.unknown || book.markedValue == null) return t("goals.detail.pathMarks.listedFixedIncomeUnknown");
  return t("goals.detail.pathMarks.listedFixedIncome", { value: money(book.markedValue, language) });
}

function closedLine(book, t, language) {
  if (book.unknown || book.markedValue == null) return t("goals.detail.pathMarks.closedFundsUnknown");
  return t("goals.detail.pathMarks.closedFunds", { value: money(book.markedValue, language) });
}

function money(value, language) {
  return new Intl.NumberFormat(language, { style: "currency", currency: "BRL" }).format(Number(value) || 0);
}

function formatDate(value, language) {
  const date = new Date(`${String(value).slice(0, 10)}T12:00:00`);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat(language, { day: "2-digit", month: "short", year: "numeric" }).format(date);
}
