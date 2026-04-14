import { useState } from "react";
import { useTranslation } from "eitri-i18n";
import Eitri from "eitri-bifrost";
import { Page, View, Text, Button, TextInput, Loading, Image } from "eitri-luminus";
import Logo from "@/assets/images/logo_fintree.png";
import { useAuth } from "@/providers/Auth";

export default function SignUpScreen() {
  const { t } = useTranslation();
  const { register } = useAuth();

  const [name, setName]         = useState("");
  const [email, setEmail]       = useState("");
  const [phone, setPhone]       = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading]   = useState(false);
  const [error, setError]       = useState(null);

  const isValid = name.trim() && email.trim() && phone.trim() && password.length >= 6;

  async function handleRegister() {
    if (!isValid) return;
    setLoading(true);
    setError(null);
    try {
      await register({ name, email, phone, password });
      Eitri.navigation.navigate({ path: "/Home" });
    } catch (e) {
      console.log("Erro signup> ", e);
      const msg = e?.message?.includes("EMAIL_EXISTS")
        ? t("auth.signup.errorEmailExists")
        : e?.message?.includes("WEAK_PASSWORD")
        ? t("auth.signup.errorWeakPassword")
        : t("auth.signup.error");
      setError(msg);
    } finally {
      setLoading(false);
    }
  }

  const inputStyle = {
    border: "none",
    borderBottom: "2px solid #e2e2e2",
    borderRadius: 0,
    backgroundColor: "transparent",
    outline: "none",
    width: "100%",
  };

  return (
    <Page className="w-screen h-screen bg-white" style={{ display: "flex", flexDirection: "column" }}>
      <View className="flex-1 flex flex-col px-8 pt-12 pb-10" style={{ overflowY: "auto" }}>

        {/* Logo */}
        <View className="flex flex-col items-center mb-8">
          <Image src={Logo} className="w-16 h-16 mb-4" />
        </View>

        {/* Heading */}
        <View className="mb-8">
          <Text render="h3" className="font-headline text-2xl font-bold tracking-tight mb-2" style={{ color: "#1a1c1c" }}>
            {t("auth.signup.title")}
          </Text>
          <Text render="p" className="text-base" style={{ color: "#3f4941" }}>
            {t("auth.signup.subtitle")}
          </Text>
        </View>

        {/* Nome */}
        <View className="mb-6">
          <Text className="text-[10px] font-bold uppercase tracking-widest mb-2 px-1" style={{ color: "#3f4941" }}>
            {t("auth.fields.name")}
          </Text>
          <TextInput
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder={t("auth.fields.namePlaceholder")}
            type="text"
            style={inputStyle}
          />
        </View>

        {/* E-mail */}
        <View className="mb-6">
          <Text className="text-[10px] font-bold uppercase tracking-widest mb-2 px-1" style={{ color: "#3f4941" }}>
            {t("auth.fields.email")}
          </Text>
          <TextInput
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="nome@dominio.com"
            type="email"
            style={inputStyle}
          />
        </View>

        {/* Celular */}
        <View className="mb-6">
          <Text className="text-[10px] font-bold uppercase tracking-widest mb-2 px-1" style={{ color: "#3f4941" }}>
            {t("auth.fields.phone")}
          </Text>
          <TextInput
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="(11) 99999-9999"
            variant="mask"
            mask="(00) 00000-0000"
            style={inputStyle}
          />
        </View>

        {/* Senha */}
        <View className="mb-8">
          <Text className="text-[10px] font-bold uppercase tracking-widest mb-2 px-1" style={{ color: "#3f4941" }}>
            {t("auth.fields.password")}
          </Text>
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
            style={inputStyle}
          />
          <Text className="text-[10px] mt-2 px-1" style={{ color: "#9eab9e" }}>
            {t("auth.signup.passwordHint")}
          </Text>
        </View>

        {error && (
          <Text render="p" className="text-sm mb-4 text-center" style={{ color: "#ba1a1a" }}>
            {error}
          </Text>
        )}

        {/* Botão principal */}
        <Button
          className="btn w-full rounded-full font-bold text-lg py-4 border-none mb-6"
          style={{
            background: isValid
              ? "linear-gradient(135deg, #096138, #2D7A4F)"
              : "#e1e4e0",
            color: isValid ? "#ffffff" : "#9eab9e",
            boxShadow: isValid ? "0 12px 32px -4px rgba(27,108,66,0.2)" : "none",
          }}
          onClick={handleRegister}
          disabled={loading || !isValid}
        >
          {loading ? <Loading /> : t("auth.signup.submit")}
        </Button>

        {/* Link voltar ao login */}
        <View className="flex flex-row items-center justify-center gap-1">
          <Text render="p" className="text-sm" style={{ color: "#3f4941" }}>
            {t("auth.signup.hasAccount")}
          </Text>
          <Button
            className="btn btn-ghost btn-xs border-none p-0"
            style={{ color: "#096138", fontWeight: 700 }}
            onClick={() => Eitri.navigation.back()}
          >
            {t("auth.signup.backToLogin")}
          </Button>
        </View>

        {/* Termos */}
        <View className="flex flex-row flex-wrap items-center justify-center gap-1 mt-6 px-2">
          <Text className="text-[10px]" style={{ color: "rgba(112,122,113,0.7)" }}>
            {t("auth.signup.terms")}
          </Text>
          <Text className="text-[10px] font-semibold" style={{ color: "#096138" }}>
            {t("auth.signup.termsLink")}
          </Text>
          <Text className="text-[10px]" style={{ color: "rgba(112,122,113,0.7)" }}>
            {t("auth.signup.and")}
          </Text>
          <Text className="text-[10px] font-semibold" style={{ color: "#096138" }}>
            {t("auth.signup.privacyLink")}
          </Text>
        </View>

      </View>
    </Page>
  );
}
