import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "eitri-i18n";
import Eitri from "eitri-bifrost";
import { View, Text, Button, TextInput } from "eitri-luminus";
import DefaultWrapperForDev from "@/components/DefaultWrapperForDev";
import EquityMenu from "@/components/EquityMenu";
import EquityService from "@/services/EquityService";
import { earningFromB3, errorCode, positionFromB3 } from "@/services/b3Book";
import { mergeServerEarnings } from "@/services/earningsBook";
import { bookById, positionsInBook, selectBook } from "@/services/investmentBooks";
import { useCurrentBook } from "@/services/useEquityBook";
import {
  EMPTY_FILTER,
  activeFilterCount,
  applyFilters,
  createGroup,
  emptyBook,
  groupPositions,
  summarize,
} from "@/services/portfolioHome";

export default function PortfolioList() {
  const { t, i18n } = useTranslation();
  const [book, setBook] = useState(emptyBook);
  const [filter, setFilter] = useState(EMPTY_FILTER);
  const [panel, setPanel] = useState(null);
  const [autoArrange, setAutoArrange] = useState(false);
  const [cardView, setCardView] = useState(false);
  const [groupName, setGroupName] = useState("");
  const [notice, setNotice] = useState("");
  const [b3, setB3] = useState(null);
  const [documentNumber, setDocumentNumber] = useState("");

  const liveBook = useCurrentBook();
  const requested = Eitri.navigation.getParams?.()?.book;
  const shelf = requested && bookById(requested) ? selectBook(requested) : liveBook;
  const language = i18n.language ?? "pt-BR";
  const shelfPositions = useMemo(() => positionsInBook(book.positions, shelf.id), [book.positions, shelf.id]);
  const visiblePositions = useMemo(() => applyFilters(shelfPositions, filter), [shelfPositions, filter]);
  const summary = useMemo(() => summarize(visiblePositions), [visiblePositions]);
  const groups = useMemo(
    () => groupPositions(visiblePositions, book.groups, autoArrange),
    [visiblePositions, book.groups, autoArrange],
  );
  const filterCount = activeFilterCount(filter);
  const brokers = [...new Set(shelfPositions.map((position) => position.broker).filter(Boolean))];

  useEffect(() => {
    loadB3();
  }, []);

  async function loadB3() {
    try {
      const [positions, earnings, status] = await Promise.all([
        EquityService.positions(),
        EquityService.earnings(),
        EquityService.linkStatus(),
      ]);
      setBook((current) => ({ ...current, positions: positions.map(positionFromB3) }));
      setB3(status);
      mergeServerEarnings((earnings || []).map(earningFromB3));
    } catch {
      // The list stays empty until the session can reach the API.
    }
  }

  async function authorizeB3() {
    try {
      const status = await EquityService.link(documentNumber);
      setB3(status);
      if (status.optInUrl) await openB3(status.optInUrl);
      else setNotice(t("portfolio.b3.optInMissing"));
    } catch (error) {
      setNotice(t(b3Message(errorCode(error))));
    }
  }

  async function syncB3() {
    try {
      const status = await EquityService.sync();
      setB3(status);
      await loadB3();
      setNotice(t("portfolio.b3.synced", { positions: status.positionsCount, earnings: status.earningsCount }));
    } catch (error) {
      setNotice(t(b3Message(errorCode(error))));
    }
  }

  function toggle(name) {
    setNotice("");
    setPanel((current) => (current === name ? null : name));
  }

  function addGroup() {
    const next = createGroup(book.groups, groupName);
    if (next === book.groups) return;
    setBook({ ...book, groups: next });
    setGroupName("");
    setPanel(null);
  }

  return (
    <DefaultWrapperForDev hideHeader>
      <View
        className="flex flex-row items-center justify-between px-3 w-full"
        style={{ height: 56, backgroundColor: "#1A365D", position: "sticky", top: 0, zIndex: 30 }}
      >
        <View className="flex flex-row items-center gap-2">
          <Button className="btn btn-ghost btn-circle text-white" onClick={() => toggle("menu")}>☰</Button>
          <Text className="font-headline font-bold text-lg tracking-wide text-white">
            {t(`investments.books.${shelf.id}.title`)}
          </Text>
        </View>
        <View className="flex flex-row items-center">
          <Button className="btn btn-ghost btn-circle text-white text-xs" onClick={() => toggle("b3")}>B³</Button>
          <Button className="btn btn-ghost btn-circle text-white" onClick={() => toggle("market")}>📊</Button>
          <Button className="btn btn-ghost btn-circle text-white" onClick={() => setCardView((value) => !value)}>
            {cardView ? "▦" : "☰"}
          </Button>
          <Button className="btn btn-ghost btn-circle text-white" onClick={() => toggle("help")}>?</Button>
          <Button className="btn btn-ghost btn-circle text-white" onClick={() => toggle("notifications")}>🔔</Button>
        </View>
      </View>

      {panel === "menu" && (
        <EquityMenu
          onNavigate={() => setPanel(null)}
          onLater={(message) => setNotice(message)}
        />
      )}

      <View className="flex-1 px-4" style={{ overflowY: "auto", paddingBottom: "8rem", backgroundColor: "#F4F6F8" }}>
        <Text className="text-xs font-bold tracking-widest uppercase mt-4" style={{ color: "#717970" }}>
          {t(`investments.liquidity.${shelf.liquidity}`)}
        </Text>
        <Text render="p" className="text-sm mt-1" style={{ color: "#414942" }}>
          {t(`investments.books.${shelf.id}.description`)}
        </Text>
        {book.delayedQuotes && (
          <Text className="text-xs mt-3" style={{ color: "#717970" }}>{t("portfolio.home.delayed")}</Text>
        )}

        <View className="grid grid-cols-2 gap-3 mt-4">
          <SummaryCard label={t("portfolio.home.invested")} value={amount(summary.invested, language)} />
          <SummaryCard label={t("portfolio.home.current")} value={amount(summary.currentValue, language)} />
          <SummaryCard
            label={t("portfolio.home.gain")}
            percent={share(summary.gainPercent, language)}
            value={amount(summary.gainAmount, language)}
            tone={tone(summary.gainAmount)}
          />
          <SummaryCard
            label={t("portfolio.home.dayGain")}
            percent={share(summary.dayGainPercent, language)}
            value={amount(summary.dayGainAmount, language)}
            tone={tone(summary.dayGainAmount)}
          />
        </View>

        <View className="flex flex-row items-center justify-end gap-2 mt-4">
          <Button
            className="btn btn-circle border-none"
            style={{ backgroundColor: autoArrange ? "#F15A24" : "#ffffff", color: autoArrange ? "#ffffff" : "#F15A24" }}
            onClick={() => setAutoArrange((value) => !value)}
          >
            ✦
          </Button>
          <Button className="btn btn-circle bg-white border-none text-xs font-bold" onClick={() => setNotice(t("portfolio.home.exportEmpty"))}>
            XLS
          </Button>
          <Button className="btn bg-white border-none rounded-full font-semibold" onClick={() => toggle("filter")}>
            {t("portfolio.home.filter")}{filterCount ? ` (${filterCount})` : ""}
          </Button>
          <Button className="btn rounded-full border-none font-bold text-white bg-[#F15A24]" onClick={() => toggle("add")}>
            {t("portfolio.home.addPortfolio")}
          </Button>
        </View>

        {notice && (
          <Text render="p" className="text-sm mt-4" style={{ color: "#414942" }}>{notice}</Text>
        )}

        {panel === "filter" && (
          <View className="mt-4 p-4 rounded-2xl bg-white flex flex-col gap-3">
            <Field label={t("portfolio.home.market")}>
              <View className="flex flex-row flex-wrap gap-2">
                <Choice
                  active={!filter.marketId}
                  label={t("portfolio.markets.all")}
                  onClick={() => setFilter({ ...filter, marketId: "" })}
                />
                {shelf.markets.map((id) => (
                  <Choice
                    key={id}
                    active={filter.marketId === id}
                    label={t(`portfolio.markets.${id}`)}
                    onClick={() => setFilter({ ...filter, marketId: id })}
                  />
                ))}
              </View>
            </Field>
            <Field label={t("portfolio.home.asset")}>
              <TextInput
                value={filter.ticker}
                placeholder={t("portfolio.home.asset")}
                onChange={(event) => setFilter({ ...filter, ticker: event.target.value.toUpperCase() })}
              />
            </Field>
            <Field label={t("portfolio.home.portfolioField")}>
              <View className="flex flex-row flex-wrap gap-2">
                <Choice
                  active={!filter.groupId}
                  label={t("portfolio.markets.all")}
                  onClick={() => setFilter({ ...filter, groupId: "" })}
                />
                {book.groups.map((group) => (
                  <Choice
                    key={group.id}
                    active={filter.groupId === group.id}
                    label={group.name}
                    onClick={() => setFilter({ ...filter, groupId: group.id })}
                  />
                ))}
              </View>
            </Field>
            <Field label={t("portfolio.home.broker")}>
              <View className="flex flex-row flex-wrap gap-2">
                <Choice
                  active={!filter.broker}
                  label={t("portfolio.markets.all")}
                  onClick={() => setFilter({ ...filter, broker: "" })}
                />
                {brokers.map((broker) => (
                  <Choice
                    key={broker}
                    active={filter.broker === broker}
                    label={broker}
                    onClick={() => setFilter({ ...filter, broker })}
                  />
                ))}
              </View>
            </Field>
            <Field label={t("portfolio.home.positionOn")}>
              <TextInput
                value={filter.positionDate}
                placeholder="AAAA-MM-DD"
                onChange={(event) => setFilter({ ...filter, positionDate: event.target.value })}
              />
            </Field>
            <Button
              className={`btn rounded-full border-none ${filter.onlyOpen ? "btn-primary" : "bg-white"}`}
              onClick={() => setFilter({ ...filter, onlyOpen: !filter.onlyOpen })}
            >
              {t("portfolio.home.onlyOpen")}
            </Button>
            <Button className="btn btn-ghost" onClick={() => setFilter(EMPTY_FILTER)}>
              {t("portfolio.home.clearFilters")}
            </Button>
          </View>
        )}

        {panel === "add" && (
          <View className="mt-4 p-4 rounded-2xl bg-white flex flex-col gap-3">
            <Text className="font-headline font-bold">{t("portfolio.home.newPortfolio")}</Text>
            <TextInput
              value={groupName}
              placeholder={t("portfolio.home.portfolioName")}
              onChange={(event) => setGroupName(event.target.value)}
            />
            <Button className="btn rounded-full border-none text-white bg-[#F15A24]" onClick={addGroup}>
              {t("portfolio.home.savePortfolio")}
            </Button>
          </View>
        )}

        {panel === "help" && <Note text={t("portfolio.home.help")} />}
        {panel === "notifications" && <Note text={t("portfolio.home.noNotifications")} />}
        {panel === "b3" && (
          <View className="mt-4 p-4 rounded-2xl bg-white flex flex-col gap-3">
            <Text className="font-headline font-bold">{t("portfolio.b3.title")}</Text>
            <Text render="p" className="text-sm" style={{ color: "#414942" }}>{t("portfolio.b3.explain")}</Text>
            {b3?.referenceDate && (
              <Text className="text-sm" style={{ color: "#1A365D" }}>
                {t("portfolio.b3.reference", { date: b3.referenceDate })}
              </Text>
            )}
            <TextInput
              value={documentNumber}
              placeholder={t("portfolio.b3.document")}
              onChange={(event) => setDocumentNumber(event.target.value)}
            />
            <Button className="btn rounded-full border-none text-white bg-[#F15A24]" onClick={authorizeB3}>
              {t("portfolio.b3.authorize")}
            </Button>
            <Button className="btn btn-primary rounded-full" onClick={syncB3}>
              {t("portfolio.b3.sync")}
            </Button>
            {b3?.maskedDocument && (
              <Text className="text-xs" style={{ color: "#717970" }}>
                {t("portfolio.b3.linked", { document: b3.maskedDocument })}
              </Text>
            )}
          </View>
        )}
        {panel === "market" && <Note text={t("portfolio.home.marketSummary", { value: percent(summary.dayGainPercent, language) })} />}
        {filter.positionDate && <Note text={t("portfolio.home.historicalNote")} />}

        {visiblePositions.length === 0 && filterCount === 0 && (
          <View className="mt-8 flex flex-col items-center gap-4">
            <Text render="p" className="text-base text-center" style={{ color: "#414942" }}>
              {t(`investments.books.${shelf.id}.empty`)}
            </Text>
            <Button className="btn btn-primary rounded-full" onClick={() => setNotice(t("portfolio.home.importLater"))}>
              {t("portfolio.home.importNote")}
            </Button>
            <Button className="btn rounded-full border-none text-white bg-[#F15A24]" onClick={() => toggle("add")}>
              {t("portfolio.home.addPortfolioLong")}
            </Button>
          </View>
        )}

        {visiblePositions.length === 0 && filterCount > 0 && (
          <Text render="p" className="text-base text-center mt-8" style={{ color: "#414942" }}>
            {t("portfolio.home.noFilterResults")}
          </Text>
        )}

        {!autoArrange && filterCount === 0 && book.groups
          .filter((group) => !visiblePositions.some((position) => position.groupId === group.id))
          .map((group) => (
            <View key={group.id} className="mt-4 p-4 rounded-2xl bg-white">
              <Text className="font-headline font-bold">{group.name}</Text>
              <Text className="text-sm mt-1" style={{ color: "#717970" }}>{t("portfolio.home.emptyGroup")}</Text>
            </View>
          ))}

        {groups.filter((group) => group.positions.length > 0).map((group) => (
          <View key={group.id} className="mt-4">
            <View className="px-1 py-2 flex flex-row justify-between">
              <Text className="font-headline font-bold">
                {group.name || (group.marketId ? t(`portfolio.markets.${group.marketId}`) : t("portfolio.home.defaultGroup"))}
              </Text>
              <Text className="font-headline font-bold" style={{ color: tone(group.summary.gainAmount) }}>
                {share(group.summary.gainPercent, language)}
              </Text>
            </View>
            <View className={cardView ? "grid grid-cols-2 gap-3" : "flex flex-col gap-3"}>
              {group.positions.map((position) => (
                <PositionCard key={`${group.id}-${position.ticker}`} position={position} language={language} t={t} />
              ))}
            </View>
          </View>
        ))}
      </View>
    </DefaultWrapperForDev>
  );
}

function SummaryCard({ label, value, percent: percentText, tone: color }) {
  return (
    <View className="p-4 rounded-2xl bg-white">
      <View className="flex flex-row flex-wrap gap-1">
        <Text className="text-sm" style={{ color: "#414942" }}>{label}</Text>
        {percentText && <Text className="text-sm font-bold" style={{ color: color || "#1A1C1C" }}>{percentText}</Text>}
      </View>
      <Text className="font-headline text-lg font-bold mt-2" style={{ color: color || "#1A1C1C" }}>{value}</Text>
    </View>
  );
}

function PositionCard({ position, language, t }) {
  return (
    <View className="p-4 rounded-2xl bg-white flex flex-col gap-1">
      <View className="flex flex-row justify-between">
        <Text className="font-headline font-bold">{position.ticker}</Text>
        <Text className="font-headline font-bold" style={{ color: tone(position.gainAmount) }}>
          {share(position.invested ? (Number(position.gainAmount) / Number(position.invested)) * 100 : null, language)}
        </Text>
      </View>
      <Metric label={t("portfolio.columns.price")} value={amount(position.price, language)} />
      <Metric label={t("portfolio.columns.change")} value={share(position.changePercent, language)} color={tone(position.changePercent)} />
      <Metric label={t("portfolio.columns.quantity")} value={String(position.quantity)} />
      <Metric label={t("portfolio.columns.average")} value={amount(position.averagePrice, language)} />
      <Metric label={t("portfolio.columns.result")} value={amount(position.gainAmount, language)} color={tone(position.gainAmount)} />
    </View>
  );
}

function Metric({ label, value, color }) {
  return (
    <View className="flex flex-row justify-between">
      <Text className="text-xs" style={{ color: "#717970" }}>{label}</Text>
      <Text className="text-sm font-headline" style={{ color: color || "#1A1C1C" }}>{value}</Text>
    </View>
  );
}

function Field({ label, children }) {
  return (
    <View className="flex flex-col gap-2">
      <Text className="text-xs font-bold tracking-widest uppercase" style={{ color: "#717970" }}>{label}</Text>
      {children}
    </View>
  );
}

function Choice({ label, active, onClick }) {
  return (
    <Button
      className="btn btn-sm rounded-full border-none"
      style={{ backgroundColor: active ? "#1A365D" : "#E8EBE6", color: active ? "#ffffff" : "#1A1C1C" }}
      onClick={onClick}
    >
      {label}
    </Button>
  );
}

function Note({ text }) {
  return (
    <View className="mt-4 p-4 rounded-2xl" style={{ backgroundColor: "#E7EEF6" }}>
      <Text render="p" className="text-sm" style={{ color: "#1A365D" }}>{text}</Text>
    </View>
  );
}

function amount(value, language) {
  if (value == null) return "—";
  return money(value, language);
}

function share(value, language) {
  if (value == null) return "—";
  return percent(value, language);
}

async function openB3(url) {
  const navigation = Eitri.navigation || {};
  if (typeof navigation.openBrowser === "function") {
    await navigation.openBrowser({ url });
    return;
  }
  if (typeof Eitri.openUrl === "function") {
    await Eitri.openUrl({ url });
  }
}

function b3Message(code) {
  if (code === "INVALID_DOCUMENT") return "portfolio.b3.invalidDocument";
  if (code === "B3_NOT_CONFIGURED" || code === "B3_CERTIFICATE_MISSING") return "portfolio.b3.notConfigured";
  if (code === "B3_CONSENT_REQUIRED") return "portfolio.b3.consentRequired";
  if (code === "NOT_FOUND") return "portfolio.b3.authorizeFirst";
  return "portfolio.b3.failed";
}

function money(value, language) {
  return new Intl.NumberFormat(language, { style: "currency", currency: "BRL" }).format(Number(value) || 0);
}

function percent(value, language) {
  const formatted = new Intl.NumberFormat(language, { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(Number(value) || 0);
  return `${formatted} %`;
}

function tone(value) {
  const number = Number(value) || 0;
  if (number > 0) return "#2F6FED";
  if (number < 0) return "#BA1A1A";
  return "#1A1C1C";
}
