import { useEffect } from "react";
import EquityService from "@/services/EquityService";
import { earningFromB3, positionFromB3 } from "@/services/b3Book";
import { mergeServerEarnings } from "@/services/earningsBook";

export function useServerEarnings() {
  useEffect(() => {
    EquityService.earnings()
      .then((rows) => mergeServerEarnings((rows || []).map(earningFromB3)))
      .catch(() => {});
  }, []);
}

export function useServerPositions(setPositions) {
  useEffect(() => {
    EquityService.positions()
      .then((rows) => setPositions((rows || []).map(positionFromB3)))
      .catch(() => {});
  }, [setPositions]);
}
