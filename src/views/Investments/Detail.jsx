import { useEffect } from "react";
import Eitri from "eitri-bifrost";

export default function InvestmentsDetail() {
  useEffect(() => {
    Eitri.navigation.navigate({ path: "/Portfolio/List", replace: true });
  }, []);

  return null;
}
