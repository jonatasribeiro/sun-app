import { useEffect, useState } from "react";
import EquityService from "@/services/EquityService";
import { earningFromB3, positionFromB3 } from "@/services/b3Book";
import { mergeServerEarnings, listEarnings, subscribeEarnings } from "@/services/earningsBook";
import { currentBook, earningsForBook, positionsInBook, subscribeBook } from "@/services/investmentBooks";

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

export function useCurrentBook() {
  const [book, setBook] = useState(currentBook);
  useEffect(() => subscribeBook(setBook), []);
  return book;
}

export function useBookSlice() {
  const book = useCurrentBook();
  const [positions, setPositions] = useState([]);
  const [earnings, setEarnings] = useState(listEarnings);
  useServerPositions(setPositions);
  useServerEarnings();
  useEffect(() => subscribeEarnings(setEarnings), []);
  return {
    book,
    positions: positionsInBook(positions, book.id),
    earnings: earningsForBook(earnings, positions, book.id),
  };
}
