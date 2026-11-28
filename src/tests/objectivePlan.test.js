import {
  addMonthsIso,
  buildCreateObjective,
  buildStrategyLink,
  isKnownGoal,
  mergeStrategies,
  objectiveTypeForMonths,
} from "../services/objectivePlan";

describe("objectivePlan", () => {
  const today = new Date(2026, 0, 15);

  test("maps a ten-year retirement goal onto the API contract", () => {
    expect(buildCreateObjective({
      goalKey: "retirement",
      timelineValue: "10",
      timelineUnit: "years",
      targetAmount: "500000",
      today,
    })).toEqual({
      title: "retirement",
      type: "LONG_TERM",
      targetAmount: 500000,
      targetDate: "2036-01-15",
    });
  });

  test("treats up to two years as short term and up to seven as mid term", () => {
    expect(objectiveTypeForMonths(24)).toBe("SHORT_TERM");
    expect(objectiveTypeForMonths(36)).toBe("MID_TERM");
    expect(objectiveTypeForMonths(84)).toBe("MID_TERM");
    expect(objectiveTypeForMonths(85)).toBe("LONG_TERM");
  });

  test("clamps month-end dates when the target month is shorter", () => {
    expect(addMonthsIso("2026-01-31", 1)).toBe("2026-02-28");
    expect(addMonthsIso("2024-01-31", 1)).toBe("2024-02-29");
  });

  test("rejects an objective without a known goal or a positive amount", () => {
    expect(buildCreateObjective({
      goalKey: "lottery",
      timelineValue: "5",
      timelineUnit: "years",
      targetAmount: "1000",
      today,
    })).toBeNull();
    expect(buildCreateObjective({
      goalKey: "travel",
      timelineValue: "5",
      timelineUnit: "years",
      targetAmount: "0",
      today,
    })).toBeNull();
    expect(isKnownGoal("travel")).toBe(true);
  });

  test("links a strategy without dropping the objective fields the API requires", () => {
    expect(buildStrategyLink({
      title: "travel",
      type: "SHORT_TERM",
      targetAmount: 20000,
      targetDate: "2027-06-01T00:00:00Z",
      status: "ACTIVE",
    }, "abc123")).toEqual({
      title: "travel",
      type: "SHORT_TERM",
      targetAmount: 20000,
      targetDate: "2027-06-01",
      status: "ACTIVE",
      strategyId: "abc123",
    });
    expect(buildStrategyLink({ title: "travel" }, "abc123")).toBeNull();
  });

  test("lists the investor's own strategies before public ones, without duplicates", () => {
    const merged = mergeStrategies(
      [{ id: "mine", title: "Minha" }, { id: "shared", title: "Minha cópia" }],
      [{ id: "shared", title: "Pública" }, { id: "other", title: "Casa" }],
    );
    expect(merged.map((item) => item.id)).toEqual(["mine", "shared", "other"]);
    expect(merged[1].title).toBe("Minha cópia");
  });
});
