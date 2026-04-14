import Eitri from "eitri-bifrost";
import FirebaseAuthService from "./FirebaseAuthService";

export default class AuthService {
  // Login via email/senha — Firebase REST → trunk-api troca o idToken por sessão
  static async login({ email, password }) {
    const firebase = await FirebaseAuthService.signInWithEmail(email, password);
    console.log("firebase >>> ", firebase);
    const res = await Eitri.http.post("/auth/firebase", { idToken: firebase.idToken });
    console.log("res >>> ", res);
    return res.data; // { token, user }
  }

  // Cadastro — cria conta no Firebase e registra no trunk-api com nome e celular
  static async register({ name, email, phone, password }) {
    const firebase = await FirebaseAuthService.signUpWithEmail(email, password);
    const res = await Eitri.http.post("/auth/firebase/register", {
      idToken: firebase.idToken,
      name,
      phone,
    });
    return res.data; // { token, user }
  }

  // Recuperação de senha — fase 1: solicita envio de código OTP por e-mail
  static async requestPasswordReset(email) {
    const res = await Eitri.http.post("/auth/password-reset/request", { email });
    return res.data;
  }

  // Recuperação de senha — fase 2: verifica código e define nova senha
  // trunk-api atualiza a senha na DB e no Firebase via Admin SDK
  static async confirmPasswordReset({ email, code, newPassword }) {
    const res = await Eitri.http.post("/auth/password-reset/confirm", {
      email,
      code,
      newPassword,
    });
    return res.data;
  }

  // Login social — troca token OAuth por Firebase idToken, depois por sessão no trunk-api
  static async loginWithSocialToken({ token, providerId }) {
    const firebase = await FirebaseAuthService.signInWithIdpToken({ token, providerId });
    const res = await Eitri.http.post("/auth/firebase", { idToken: firebase.idToken });
    return res.data; // { token, user }
  }
}
