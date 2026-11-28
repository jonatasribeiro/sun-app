import Eitri from "eitri-bifrost";

export default class StrategiesService {
  static async listPublic() {
    const response = await Eitri.http.get("/strategies");
    return response.data;
  }

  static async listMine() {
    const response = await Eitri.http.get("/strategies/mine");
    return response.data;
  }

  static async get(id) {
    const response = await Eitri.http.get(`/strategies/${id}`);
    return response.data;
  }
}
