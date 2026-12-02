import { useTranslation } from "eitri-i18n";
import { View, Text, Button, Skeleton } from "eitri-luminus";
import { percent } from "@/services/portfolioFormat";

const CLASS_COLOR = {
  ACOES: "#2D7A4F",
  FII: "#754b00",
  EXTERIOR: "#306ee8",
};

export default function PathMarks({ comparison, loading, error, onRetry }) {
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

  const aside = asideLines(comparison, t, language);
  const showsExterior = comparison.measured.some((row) => row.assetClass === "EXTERIOR");

  return (
    <View className="flex flex-col gap-4">
      <View className="flex flex-col gap-1">
        <Text className="text-xs font-bold tracking-widest uppercase" style={{ color: "#717970" }}>
          {t("goals.detail.pathMarks.title")}
        </Text>
        {comparison.referenceDate ? (
          <Text className="text-xs" style={{ color: "#717970" }}>
            {t("goals.detail.pathMarks.reference", { date: formatDate(comparison.referenceDate, language) })}
          </Text>
        ) : null}
      </View>

      <Text render="p" className="text-sm leading-relaxed" style={{ color: "#414942" }}>
        {t("goals.detail.pathMarks.intro")}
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

      {comparison.measured.map((row) => (
        <View key={row.assetClass} className="flex flex-col gap-2">
          <Text className="text-sm font-bold" style={{ color: "#1A1C1C" }}>
            {t(`strategies.assetClasses.${row.assetClass}`)}
          </Text>
          <ShareBar
            label={t("goals.detail.pathMarks.path")}
            value={row.pathPercent}
            color={CLASS_COLOR[row.assetClass]}
            language={language}
          />
          <ShareBar
            label={t("goals.detail.pathMarks.marked")}
            value={row.markedPercent}
            color={CLASS_COLOR[row.assetClass]}
            language={language}
          />
          <Text render="p" className="text-sm leading-relaxed" style={{ color: "#414942" }}>
            {sentence(row, t, language)}
          </Text>
        </View>
      ))}

      {showsExterior && (
        <Text render="p" className="text-sm leading-relaxed" style={{ color: "#414942" }}>
          {t("goals.detail.pathMarks.exteriorNote")}
        </Text>
      )}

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

function ShareBar({ label, value, color, language }) {
  const width = value == null ? 0 : Math.max(0, Math.min(100, value));
  return (
    <View>
      <View className="flex flex-row justify-between mb-1">
        <Text className="text-xs" style={{ color: "#717970" }}>{label}</Text>
        <Text className="text-xs font-headline font-bold" style={{ color: "#1A1C1C" }}>
          {value == null ? "—" : percent(value, language)}
        </Text>
      </View>
      <View className="h-2 rounded-full" style={{ backgroundColor: "#E8EBE6" }}>
        <View className="h-2 rounded-full" style={{ width: `${width}%`, backgroundColor: value == null ? "transparent" : color }} />
      </View>
    </View>
  );
}

function sentence(row, t, language) {
  const klass = t(`strategies.assetClasses.${row.assetClass}`);
  const path = row.pathPercent == null ? null : percent(row.pathPercent, language);
  if (path == null) {
    if (row.markedPercent == null) return t("goals.detail.pathMarks.sentenceUnlistedUnknown", { klass });
    if (row.markedPercent === 0) return t("goals.detail.pathMarks.sentenceUnlistedEmpty", { klass });
    return t("goals.detail.pathMarks.sentenceUnlisted", { klass, marked: percent(row.markedPercent, language) });
  }
  if (row.markedValue == null) {
    return t("goals.detail.pathMarks.sentenceUnknownClass", { klass, path });
  }
  if (row.markedPercent == null) {
    return t("goals.detail.pathMarks.sentenceValueOnly", {
      klass,
      path,
      value: money(row.markedValue, language),
    });
  }
  if (row.markedPercent === 0) {
    return t("goals.detail.pathMarks.sentenceEmpty", { klass, path });
  }
  return t("goals.detail.pathMarks.sentence", { klass, path, marked: percent(row.markedPercent, language) });
}

function asideLines(comparison, t, language) {
  const lines = [];
  if (comparison.fixedIncomePath > 0) {
    lines.push({
      key: "fixedIncome",
      text: t("goals.detail.pathMarks.fixedIncome", { path: percent(comparison.fixedIncomePath, language) }),
    });
  }
  if (comparison.listedFixedIncome.hasPositions) {
    lines.push({ key: "listedFixedIncome", text: listedLine(comparison.listedFixedIncome, t, language) });
  }
  if (comparison.cryptoPath > 0) {
    lines.push({
      key: "crypto",
      text: t("goals.detail.pathMarks.crypto", { path: percent(comparison.cryptoPath, language) }),
    });
  }
  if (comparison.closedFunds.hasPositions) {
    lines.push({ key: "closedFunds", text: closedLine(comparison.closedFunds, t, language) });
  }
  return lines;
}

function listedLine(book, t, language) {
  if (book.unknown || book.markedValue == null) return t("goals.detail.pathMarks.listedFixedIncomeUnknown");
  if (book.markedPercent == null) {
    return t("goals.detail.pathMarks.listedFixedIncomeValueOnly", { value: money(book.markedValue, language) });
  }
  return t("goals.detail.pathMarks.listedFixedIncome", {
    value: money(book.markedValue, language),
    share: percent(book.markedPercent, language),
  });
}

function closedLine(book, t, language) {
  if (book.unknown || book.markedValue == null) return t("goals.detail.pathMarks.closedFundsUnknown");
  if (book.markedPercent == null) {
    return t("goals.detail.pathMarks.closedFundsValueOnly", { value: money(book.markedValue, language) });
  }
  return t("goals.detail.pathMarks.closedFunds", {
    value: money(book.markedValue, language),
    share: percent(book.markedPercent, language),
  });
}

function money(value, language) {
  return new Intl.NumberFormat(language, { style: "currency", currency: "BRL" }).format(Number(value) || 0);
}

function formatDate(value, language) {
  const date = new Date(`${String(value).slice(0, 10)}T12:00:00`);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat(language, { day: "2-digit", month: "short", year: "numeric" }).format(date);
}
