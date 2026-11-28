import Eitri from "eitri-bifrost";

export default class EquityService {
  static async positions() {
    const response = await Eitri.http.get("/equities/positions");
    return response.data || [];
  }

  static async earnings() {
    const response = await Eitri.http.get("/equities/earnings");
    return response.data || [];
  }

  static async linkStatus() {
    const response = await Eitri.http.get("/equities/b3");
    return response.data;
  }

  static async link(documentNumber) {
    const response = await Eitri.http.post("/equities/b3", { documentNumber });
    return response.data;
  }

  static async sync() {
    const response = await Eitri.http.post("/equities/b3/sync", {});
    return response.data;
  }
}
