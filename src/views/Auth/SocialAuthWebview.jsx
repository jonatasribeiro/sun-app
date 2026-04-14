import { useRef, useEffect, useState } from "react";
import { useTranslation } from "eitri-i18n";
import Eitri from "eitri-bifrost";
import { Page, View, Text, Button, Webview, Loading } from "eitri-luminus";
import FirebaseAuthService from "@/services/FirebaseAuthService";
import AuthService from "@/services/AuthService";
import { useAuth } from "@/providers/Auth";

export default function SocialAuthWebview() {
  const { t } = useTranslation();
  const { setSession } = useAuth();
  const webviewRef = useRef(null);
  const pollingRef = useRef(null);
  const handledRef = useRef(false); // evita processar o callback duas vezes

  const [phase, setPhase] = useState("webview"); // webview | processing | error
  const [errorMsg, setErrorMsg] = useState(null);

  const provider = Eitri.navigation.getParams?.()?.provider ?? "google";
  const oauthUrl = provider === "apple"
    ? FirebaseAuthService.buildAppleOAuthUrl()
    : FirebaseAuthService.buildGoogleOAuthUrl();

  useEffect(() => {
    // Aguarda o Webview montar antes de começar a verificar a URL
    const startDelay = setTimeout(() => {
      pollingRef.current = setInterval(checkUrl, 500);
    }, 1500);

    return () => {
      clearTimeout(startDelay);
      clearInterval(pollingRef.current);
    };
  }, []);

  async function checkUrl() {
    if (handledRef.current || !webviewRef.current?.getUrl) return;
    const raw = webviewRef.current.getUrl();
    const currentUrl = raw instanceof Promise ? await raw : raw;
    if (currentUrl && FirebaseAuthService.isCallbackUrl(currentUrl)) {
      clearInterval(pollingRef.current);
      handleOAuthCallback(currentUrl);
    }
  }

  async function handleOAuthCallback(url) {
    if (handledRef.current) return;
    handledRef.current = true;
    setPhase("processing");

    try {
      const { accessToken, idToken: appleIdToken } = FirebaseAuthService.parseCallbackUrl(url);
      const token = accessToken ?? appleIdToken;
      if (!token) throw new Error(t("auth.social.tokenError"));

      const providerId = provider === "apple" ? "apple.com" : "google.com";
      const sessionData = await AuthService.loginWithSocialToken({ token, providerId });
      await setSession(sessionData);
      Eitri.navigation.navigate({ path: "/Home" });
    } catch (err) {
      setErrorMsg(err?.message ?? t("auth.social.error"));
      setPhase("error");
    }
  }

  function handleMessage(data) {
    // Fallback: algumas páginas de callback postam o token via postMessage
    try {
      const msg = typeof data === "string" ? JSON.parse(data) : data;
      if (msg?.type === "AUTH_SUCCESS" && (msg?.accessToken || msg?.idToken)) {
        clearInterval(pollingRef.current);
        const fakeUrl = msg.accessToken
          ? `${FirebaseAuthService.OAUTH_CALLBACK_URI}#access_token=${msg.accessToken}`
          : `${FirebaseAuthService.OAUTH_CALLBACK_URI}#id_token=${msg.idToken}`;
        handleOAuthCallback(fakeUrl);
      }
      if (msg?.type === "AUTH_ERROR") {
        clearInterval(pollingRef.current);
        setErrorMsg(msg.error ?? t("auth.social.error"));
        setPhase("error");
      }
    } catch {}
  }

  return (
    <Page className="w-screen h-screen bg-white">

      {/* Header */}
      <View className="flex flex-row items-center px-6 pt-12 pb-4 gap-4" style={{ position: "sticky", top: 0, zIndex: 50, backgroundColor: "white" }}>
        <Button className="btn btn-ghost btn-circle" onClick={() => Eitri.navigation.back()}>
          <Text className="text-2xl font-bold text-primary">‹</Text>
        </Button>
        <Text render="h2" className="font-headline text-xl font-bold text-primary">
          {provider === "apple" ? t("auth.social.titleApple") : t("auth.social.titleGoogle")}
        </Text>
      </View>

      {/* Processing */}
      {phase === "processing" && (
        <View className="flex-1 flex flex-col items-center justify-center gap-4">
          <Loading />
          <Text render="p" className="text-base" style={{ color: "#414942" }}>
            {t("auth.social.processing")}
          </Text>
        </View>
      )}

      {/* Error */}
      {phase === "error" && (
        <View className="flex-1 flex flex-col items-center justify-center px-8 gap-4">
          <Text className="text-5xl">😕</Text>
          <Text render="p" className="text-base text-center" style={{ color: "#414942" }}>
            {errorMsg}
          </Text>
          <Button
            className="btn btn-primary rounded-full px-8 mt-2"
            onClick={() => Eitri.navigation.back()}
          >
            {t("auth.social.tryAgain")}
          </Button>
        </View>
      )}

      {/* Webview OAuth */}
      {phase === "webview" && (
        <View className="flex-1">
          <Webview
            ref={webviewRef}
            url={oauthUrl}
            domain="https://fintree.com.br"
            onMessage={handleMessage}
            className="w-full h-full"
          />
        </View>
      )}

    </Page>
  );
}
