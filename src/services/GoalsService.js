import Eitri from "eitri-bifrost";

export default class GoalsService {
  static async list() {
    const response = await Eitri.http.get("/objectives");
    return response.data;
  }

  static async create(payload) {
    const response = await Eitri.http.post("/objectives", payload);
    return response.data;
  }
}
