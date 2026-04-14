// FirebaseAuthService — Firebase Auth via REST API (sem SDK)
// fetch() direto é intencional: esses endpoints são externos ao trunk-api.
// Eitri.http não deve ser usado para URLs fora da base URL configurada.

const FIREBASE_API_KEY = "AIzaSyCwFaTg01_2-gdCDf4CLtNZfhCy2ri1vhc";
const IDENTITY_URL = "https://identitytoolkit.googleapis.com/v1";

// ── Configurar no Firebase Console ──────────────────────────────────────────
// Authentication → Sign-in method → Google → Web SDK configuration → Web client ID
const GOOGLE_WEB_CLIENT_ID = "78010559747-v65vamkuq8kqo1jrmoo93d3oj6cv54ls.apps.googleusercontent.com";

// Authentication → Sign-in method → Apple → Service ID
const APPLE_SERVICE_ID = "CONFIGURAR_NO_FIREBASE_CONSOLE";
// ────────────────────────────────────────────────────────────────────────────

// URI cadastrada em: Google Cloud Console → Credentials → OAuth 2.0 Client IDs
// e em Firebase Console → Authentication → Settings → Authorized domains
export const OAUTH_CALLBACK_URI = "https://fintree.com.br/auth/callback";

async function firebasePost(endpoint, body) {
  const res = await fetch(`${IDENTITY_URL}/${endpoint}?key=${FIREBASE_API_KEY}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data?.error?.message ?? "FIREBASE_AUTH_ERROR");
  }
  return data;
}

export default class FirebaseAuthService {
  // ── Email / Senha ────────────────────────────────────────────────────────

  static async signInWithEmail(email, password) {
    return firebasePost("accounts:signInWithPassword", {
      email,
      password,
      returnSecureToken: true,
    });
    // Retorna: { idToken, refreshToken, email, localId, expiresIn }
  }

  static async signUpWithEmail(email, password) {
    return firebasePost("accounts:signUp", {
      email,
      password,
      returnSecureToken: true,
    });
  }

  // ── Login Social (OAuth) ─────────────────────────────────────────────────

  // Troca o access_token/id_token do provedor OAuth por um Firebase idToken
  static async signInWithIdpToken({ token, providerId }) {
    const isApple = providerId === "apple.com";
    const postBody = isApple
      ? `id_token=${encodeURIComponent(token)}&providerId=${providerId}`
      : `access_token=${encodeURIComponent(token)}&providerId=${providerId}`;

    return firebasePost("accounts:signInWithIdp", {
      requestUri: OAUTH_CALLBACK_URI,
      postBody,
      returnSecureToken: true,
      returnIdpCredential: true,
    });
    // Retorna: { idToken, refreshToken, email, localId, ... }
  }

  // ── URLs OAuth ───────────────────────────────────────────────────────────

  static buildGoogleOAuthUrl() {
    const params = new URLSearchParams({
      client_id: GOOGLE_WEB_CLIENT_ID,
      redirect_uri: OAUTH_CALLBACK_URI,
      response_type: "token",
      scope: "email profile",
      include_granted_scopes: "true",
    });
    return `https://accounts.google.com/o/oauth2/v2/auth?${params}`;
  }

  static buildAppleOAuthUrl() {
    const params = new URLSearchParams({
      client_id: APPLE_SERVICE_ID,
      redirect_uri: OAUTH_CALLBACK_URI,
      response_type: "code id_token",
      scope: "name email",
      response_mode: "fragment",
    });
    return `https://appleid.apple.com/auth/authorize?${params}`;
  }

  // ── Parser da URL de callback ────────────────────────────────────────────

  // Google (implicit): https://callback#access_token=TOKEN&...
  // Apple  (fragment): https://callback#id_token=TOKEN&code=CODE&...
  static parseCallbackUrl(url) {
    const hash = url.split("#")[1] ?? "";
    const query = url.split("?")[1]?.split("#")[0] ?? "";
    const frag = new URLSearchParams(hash);
    const qp = new URLSearchParams(query);
    return {
      accessToken: frag.get("access_token") ?? qp.get("access_token"),
      idToken: frag.get("id_token") ?? qp.get("id_token"),
      code: frag.get("code") ?? qp.get("code"),
    };
  }

  static isCallbackUrl(url) {
    return typeof url === "string" && url.startsWith(OAUTH_CALLBACK_URI);
  }
}
