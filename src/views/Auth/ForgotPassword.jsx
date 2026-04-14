import { useState } from "react";
import { useTranslation } from "eitri-i18n";
import Eitri from "eitri-bifrost";
import { Page, View, Text, Button, TextInput, Loading } from "eitri-luminus";
import AuthService from "@/services/AuthService";

const PHASE = { EMAIL: "email", CODE: "code", SUCCESS: "success" };

export default function ForgotPassword() {
  const { t } = useTranslation();

  const [phase, setPhase]               = useState(PHASE.EMAIL);
  const [email, setEmail]               = useState("");
  const [code, setCode]                 = useState("");
  const [newPassword, setNewPassword]   = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPass, setShowPass]         = useState(false);
  const [showConfirm, setShowConfirm]   = useState(false);
  const [loading, setLoading]           = useState(false);
  const [error, setError]               = useState(null);

  const emailValid       = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  const codeValid        = code.trim().length === 6;
  const passwordsMatch   = newPassword === confirmPassword;
  const passwordStrong   = newPassword.length >= 6;
  const canSubmitReset   = codeValid && passwordStrong && passwordsMatch;

  const inputStyle = {
    border: "none",
    borderBottom: "2px solid #e2e2e2",
    borderRadius: 0,
    backgroundColor: "transparent",
    outline: "none",
    width: "100%",
  };

  async function handleSendCode() {
    if (!emailValid) return;
    setLoading(true);
    setError(null);
    try {
      await AuthService.requestPasswordReset(email);
      setPhase(PHASE.CODE);
    } catch (e) {
      const msg = e?.message?.includes("EMAIL_NOT_FOUND") || e?.message?.includes("404")
        ? t("auth.forgotPassword.errorNotFound")
        : t("auth.forgotPassword.error");
      setError(msg);
    } finally {
      setLoading(false);
    }
  }

  async function handleConfirmReset() {
    if (!canSubmitReset) return;
    setLoading(true);
    setError(null);
    try {
      await AuthService.confirmPasswordReset({ email, code, newPassword });
      setPhase(PHASE.SUCCESS);
    } catch (e) {
      const msg = e?.message?.includes("INVALID_OTP") || e?.message?.includes("EXPIRED")
        ? t("auth.forgotPassword.errorCode")
        : t("auth.forgotPassword.error");
      setError(msg);
    } finally {
      setLoading(false);
    }
  }

  async function handleResend() {
    setCode("");
    setError(null);
    setLoading(true);
    try {
      await AuthService.requestPasswordReset(email);
    } catch {
      setError(t("auth.forgotPassword.error"));
    } finally {
      setLoading(false);
    }
  }

  return (
    <Page className="w-screen h-screen bg-white" style={{ display: "flex", flexDirection: "column" }}>
      <View className="flex-1 flex flex-col px-8 pb-10" style={{ overflowY: "auto" }}>

        {/* Header */}
        <View className="flex flex-row items-center pt-12 mb-10 gap-4">
          <Button className="btn btn-ghost btn-circle" onClick={() => Eitri.navigation.back()}>
            <Text className="text-2xl font-bold text-primary">‹</Text>
          </Button>
          <Text render="h3" className="font-headline text-2xl font-bold tracking-tight" style={{ color: "#1a1c1c" }}>
            {t("auth.forgotPassword.title")}
          </Text>
        </View>

        {/* ── FASE SUCCESS ── */}
        {phase === PHASE.SUCCESS && (
          <View className="flex-1 flex flex-col items-center justify-center gap-6 text-center px-4">
            <View
              className="w-24 h-24 rounded-full flex items-center justify-center"
              style={{ backgroundColor: "#096138" + "18" }}
            >
              <Text className="text-5xl">🌱</Text>
            </View>
            <Text render="h2" className="font-headline text-3xl font-extrabold text-primary">
              {t("auth.forgotPassword.successTitle")}
            </Text>
            <Text render="p" className="text-base" style={{ color: "#414942" }}>
              {t("auth.forgotPassword.successDescription")}
            </Text>
            <Button
              className="btn btn-primary w-full rounded-full font-bold text-lg py-4 border-none mt-4"
              onClick={() => Eitri.navigation.navigate({ path: "/Auth/LoginScreen" })}
            >
              {t("auth.forgotPassword.successCta")}
            </Button>
          </View>
        )}

        {/* ── FASES EMAIL + CODE ── */}
        {phase !== PHASE.SUCCESS && (
          <View className="flex flex-col gap-0">

            {/* Subtítulo dinâmico */}
            <Text render="p" className="text-base mb-8" style={{ color: "#3f4941" }}>
              {phase === PHASE.EMAIL
                ? t("auth.forgotPassword.subtitle")
                : t("auth.forgotPassword.subtitleSent", { email })}
            </Text>

            {/* Campo e-mail */}
            <View className="mb-6">
              <View className="flex flex-row justify-between items-center mb-2 px-1">
                <Text className="text-[10px] font-bold uppercase tracking-widest" style={{ color: "#3f4941" }}>
                  {t("auth.fields.email")}
                </Text>
                {phase === PHASE.CODE && (
                  <Text className="text-xs font-semibold" style={{ color: "#096138" }}>✓</Text>
                )}
              </View>
              <TextInput
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nome@dominio.com"
                type="email"
                disabled={phase === PHASE.CODE}
                style={{
                  ...inputStyle,
                  borderBottomColor: phase === PHASE.CODE ? "#c8d8c8" : "#e2e2e2",
                  color: phase === PHASE.CODE ? "#9eab9e" : "#1a1c1c",
                }}
              />
            </View>

            {/* Botão enviar código — só na fase EMAIL */}
            {phase === PHASE.EMAIL && (
              <>
                {error && (
                  <Text render="p" className="text-sm mb-4" style={{ color: "#ba1a1a" }}>
                    {error}
                  </Text>
                )}
                <Button
                  className="btn w-full rounded-full font-bold text-lg py-4 border-none"
                  style={{
                    background: emailValid
                      ? "linear-gradient(135deg, #096138, #2D7A4F)"
                      : "#e1e4e0",
                    color: emailValid ? "#ffffff" : "#9eab9e",
                    boxShadow: emailValid ? "0 12px 32px -4px rgba(27,108,66,0.2)" : "none",
                  }}
                  onClick={handleSendCode}
                  disabled={loading || !emailValid}
                >
                  {loading ? <Loading /> : t("auth.forgotPassword.submitEmail")}
                </Button>
              </>
            )}

            {/* ── Campos da fase CODE ── */}
            {phase === PHASE.CODE && (
              <View className="flex flex-col">

                {/* Código */}
                <View className="mb-6">
                  <Text className="text-[10px] font-bold uppercase tracking-widest mb-2 px-1" style={{ color: "#3f4941" }}>
                    {t("auth.forgotPassword.codeLabel")}
                  </Text>
                  <TextInput
                    value={code}
                    onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                    placeholder={t("auth.forgotPassword.codePlaceholder")}
                    type="number"
                    style={{
                      ...inputStyle,
                      fontSize: "1.5rem",
                      fontWeight: 700,
                      letterSpacing: "0.4em",
                      color: "#096138",
                      borderBottomColor: codeValid ? "#096138" : "#e2e2e2",
                    }}
                  />
                </View>

                {/* Nova senha */}
                <View className="mb-6">
                  <Text className="text-[10px] font-bold uppercase tracking-widest mb-2 px-1" style={{ color: "#3f4941" }}>
                    {t("auth.forgotPassword.newPasswordLabel")}
                  </Text>
                  <TextInput
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    type={showPass ? "text" : "password"}
                    placeholder="••••••••"
                    insideRight={
                      <Button className="btn btn-ghost btn-xs border-none p-0" onClick={() => setShowPass((v) => !v)}>
                        <Text style={{ color: "#707a71" }}>{showPass ? "🙈" : "👁️"}</Text>
                      </Button>
                    }
                    style={inputStyle}
                  />
                  {newPassword.length > 0 && !passwordStrong && (
                    <Text className="text-[10px] mt-1 px-1" style={{ color: "#ba1a1a" }}>
                      {t("auth.signup.errorWeakPassword")}
                    </Text>
                  )}
                </View>

                {/* Confirmar senha */}
                <View className="mb-8">
                  <Text className="text-[10px] font-bold uppercase tracking-widest mb-2 px-1" style={{ color: "#3f4941" }}>
                    {t("auth.forgotPassword.confirmPasswordLabel")}
                  </Text>
                  <TextInput
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    type={showConfirm ? "text" : "password"}
                    placeholder="••••••••"
                    insideRight={
                      <Button className="btn btn-ghost btn-xs border-none p-0" onClick={() => setShowConfirm((v) => !v)}>
                        <Text style={{ color: "#707a71" }}>{showConfirm ? "🙈" : "👁️"}</Text>
                      </Button>
                    }
                    style={{
                      ...inputStyle,
                      borderBottomColor:
                        confirmPassword.length > 0
                          ? passwordsMatch ? "#096138" : "#ba1a1a"
                          : "#e2e2e2",
                    }}
                  />
                  {confirmPassword.length > 0 && !passwordsMatch && (
                    <Text className="text-[10px] mt-1 px-1" style={{ color: "#ba1a1a" }}>
                      {t("auth.forgotPassword.errorPasswordMatch")}
                    </Text>
                  )}
                </View>

                {error && (
                  <Text render="p" className="text-sm mb-4 text-center" style={{ color: "#ba1a1a" }}>
                    {error}
                  </Text>
                )}

                {/* Botão redefinir */}
                <Button
                  className="btn w-full rounded-full font-bold text-lg py-4 border-none mb-4"
                  style={{
                    background: canSubmitReset
                      ? "linear-gradient(135deg, #096138, #2D7A4F)"
                      : "#e1e4e0",
                    color: canSubmitReset ? "#ffffff" : "#9eab9e",
                    boxShadow: canSubmitReset ? "0 12px 32px -4px rgba(27,108,66,0.2)" : "none",
                  }}
                  onClick={handleConfirmReset}
                  disabled={loading || !canSubmitReset}
                >
                  {loading ? <Loading /> : t("auth.forgotPassword.submitReset")}
                </Button>

                {/* Reenviar código */}
                <View className="flex flex-row items-center justify-center gap-1">
                  <Text render="p" className="text-sm" style={{ color: "#3f4941" }}>
                    {t("auth.forgotPassword.resendHint")}
                  </Text>
                  <Button
                    className="btn btn-ghost btn-xs border-none p-0"
                    style={{ color: "#096138", fontWeight: 700 }}
                    onClick={handleResend}
                    disabled={loading}
                  >
                    {t("auth.forgotPassword.resend")}
                  </Button>
                </View>

              </View>
            )}

          </View>
        )}

      </View>
    </Page>
  );
}
