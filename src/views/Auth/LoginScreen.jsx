import { useState } from "react";
import { useTranslation } from "eitri-i18n";
import Eitri from "eitri-bifrost";
import { Page, View, Text, Button, TextInput, Loading, Image } from "eitri-luminus";
import Logo from "@/assets/images/logo_fintree.png";
import { useAuth } from "@/providers/Auth";

export default function LoginScreen() {
  const { t } = useTranslation();
  const { login } = useAuth();

  const [email, setEmail]       = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading]   = useState(false);
  const [error, setError]       = useState(null);

  function handleSocialLogin(provider) {
    Eitri.navigation.navigate({ path: "/Auth/SocialAuthWebview", params: { provider } });
  }

  async function handleLogin() {
    if (!email || !password) return;
    setLoading(true);
    setError(null);
    try {
      await login({ email, password });
      Eitri.navigation.navigate({ path: "/Home" });
    } catch (e){
      console.log("Erro> ", e);
      setError(t("auth.login.error"));
    } finally {
      setLoading(false);
    }
  }

  function goToSignUp() {
    Eitri.navigation.navigate({ path: "/Auth/SignUpScreen" });
  }

  return (
    <Page className="w-screen h-screen bg-white" style={{ display: "flex", flexDirection: "column" }}>
      <View className="flex-1 flex flex-col px-8 pt-16 pb-10" style={{ overflowY: "auto" }}>

        <View className="flex flex-col items-center mb-10">
          <Image src={Logo} className="w-20 h-20 mb-4" />
        </View>

        <View className="mb-8">
          <Text render="h3" className="font-headline text-1xl font-bold tracking-tight mb-2" style={{ color: "#1a1c1c" }}>
            {t("auth.login.title")}
          </Text>
          <Text render="p" className="text-base" style={{ color: "#3f4941" }}>
            {t("auth.login.subtitle")}
          </Text>
        </View>

        <View className="grid grid-cols-2 gap-3 mb-6">
          <Button className="btn rounded-full font-medium border-none" style={{ backgroundColor: "#eeeeed", color: "#1a1c1c" }} onClick={() => handleSocialLogin("google")}>
            <View className="flex flex-row items-center justify-center gap-2">
              <Text>G</Text>
              <Text className="text-sm font-semibold">Google</Text>
            </View>
          </Button>
          <Button className="btn rounded-full font-medium border-none" style={{ backgroundColor: "#eeeeed", color: "#1a1c1c" }} onClick={() => handleSocialLogin("apple")}>
            <View className="flex flex-row items-center justify-center gap-2">
              <Text>🍎</Text>
              <Text className="text-sm font-semibold">Apple</Text>
            </View>
          </Button>
        </View>

        <View className="flex flex-row items-center gap-3 mb-6">
          <View className="flex-1 h-px" style={{ backgroundColor: "rgba(191,201,191,0.3)" }} />
          <Text className="text-[10px] font-bold uppercase tracking-widest" style={{ color: "#707a71" }}>
            {t("auth.login.orEmail")}
          </Text>
          <View className="flex-1 h-px" style={{ backgroundColor: "rgba(191,201,191,0.3)" }} />
        </View>

        <View className="mb-6">
          <Text className="text-[10px] font-bold uppercase tracking-widest mb-2 px-1" style={{ color: "#3f4941" }}>
            {t("auth.fields.email")}
          </Text>
          <TextInput
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="nome@dominio.com"
            type="email"
            style={{ border: "none", borderBottom: "2px solid #e2e2e2", borderRadius: 0, backgroundColor: "transparent", outline: "none", width: "100%" }}
          />
        </View>

        <View className="mb-8">
          <View className="flex flex-row justify-between items-center mb-2 px-1">
            <Text className="text-[10px] font-bold uppercase tracking-widest" style={{ color: "#3f4941" }}>
              {t("auth.fields.password")}
            </Text>
            <Button
              className="btn btn-ghost btn-xs p-0 border-none"
              style={{ color: "#096138", fontSize: "11px", fontWeight: 600 }}
              onClick={() => Eitri.navigation.navigate({ path: "/Auth/ForgotPassword" })}
            >
              {t("auth.login.forgot")}
            </Button>
          </View>
          <TextInput
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            type={showPass ? "text" : "password"}
            placeholder="••••••••"
            insideRight={
              <Button className="btn btn-ghost btn-xs border-none p-0" onClick={() => setShowPass((v) => !v)}>
                <Text style={{ color: "#707a71" }}>{showPass ? "🙈" : "👁️"}</Text>
              </Button>
            }
            style={{ border: "none", borderBottom: "2px solid #e2e2e2", borderRadius: 0, backgroundColor: "transparent", outline: "none", width: "100%" }}
          />
        </View>

        {error && (
          <Text render="p" className="text-sm mb-4 text-center" style={{ color: "#ba1a1a" }}>
            {error}
          </Text>
        )}

        <Button
          className="btn w-full rounded-full font-bold text-lg py-4 border-none mb-6"
          style={{ background: "linear-gradient(135deg, #096138, #2D7A4F)", color: "#ffffff", boxShadow: "0 12px 32px -4px rgba(27,108,66,0.2)" }}
          onClick={handleLogin}
          disabled={loading}
        >
          {loading ? <Loading /> : t("auth.login.submit")}
        </Button>

        <View className="flex flex-row items-center justify-center gap-1">
          <Text render="p" className="text-sm" style={{ color: "#3f4941" }}>
            {t("auth.login.noAccount")}
          </Text>
          <Button
            className="btn btn-ghost btn-xs border-none p-0"
            style={{ color: "#096138", fontWeight: 700 }}
            onClick={goToSignUp}
          >
            {t("auth.login.signUpLink")}
          </Button>
        </View>

        <View className="flex flex-row items-center justify-center gap-2 mt-10">
          <Text style={{ color: "#707a71", fontSize: 12 }}>🔒</Text>
          <Text className="text-[10px] uppercase tracking-widest" style={{ color: "rgba(112,122,113,0.6)" }}>
            {t("auth.login.security")}
          </Text>
        </View>

      </View>
    </Page>
  );
}
