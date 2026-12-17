"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { X, Smartphone, ShieldCheck } from "lucide-react";

export function LoginModal() {
  const { isLoginModalOpen, setIsLoginModalOpen, requestOtp, loginWithOtp } = useAuth();
  const [phoneOrEmail, setPhoneOrEmail] = useState("");
  const [role, setRole] = useState<"customer" | "seller" | "admin">("customer");
  const [otpStep, setOtpStep] = useState(false);
  const [otp, setOtp] = useState("");
  const [devOtpHint, setDevOtpHint] = useState<string | undefined>();
  const [errorMsg, setErrorMsg] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (!isLoginModalOpen) return null;

  const handleRequestOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!phoneOrEmail.trim()) return;
    setErrorMsg("");
    setSubmitting(true);
    const res = await requestOtp(phoneOrEmail.trim());
    setSubmitting(false);

    if (!res.success) {
      setErrorMsg(res.error || "Unable to send OTP");
      return;
    }
    setDevOtpHint(res.devOtp);
    setOtp(res.devOtp || "");
    setOtpStep(true);
  };

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setSubmitting(true);
    const res = await loginWithOtp(phoneOrEmail.trim(), otp.trim(), role);
    setSubmitting(false);

    if (!res.success) {
      setErrorMsg(res.error || "OTP verification failed");
      return;
    }
    setOtpStep(false);
    setPhoneOrEmail("");
    setOtp("");
    setDevOtpHint(undefined);
  };

  const handleDemoCustomerLogin = async () => {
    setErrorMsg("");
    setSubmitting(true);
    const otpRes = await requestOtp("rahul.sharma@example.com");
    if (otpRes.success && otpRes.devOtp) {
      const loginRes = await loginWithOtp("rahul.sharma@example.com", otpRes.devOtp, "customer");
      if (!loginRes.success) setErrorMsg(loginRes.error || "Login failed");
    } else {
      setErrorMsg(otpRes.error || "Demo OTP disabled in this environment");
    }
    setSubmitting(false);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-label="Login Dialog">
      <div
        onClick={() => setIsLoginModalOpen(false)}
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
      />

      <div className="relative w-full max-w-[720px] bg-white rounded-sm shadow-2xl overflow-hidden flex flex-col md:flex-row z-10">
        <button
          type="button"
          onClick={() => setIsLoginModalOpen(false)}
          aria-label="Close Login Modal"
          className="absolute top-3 right-3 text-gray-600 hover:text-gray-900 p-1 z-20"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Left Side: Brand Blue Banner */}
        <div className="w-full md:w-[40%] bg-[#1b5cd4] text-white p-8 flex flex-col justify-between">
          <div>
            <h2 className="text-2xl font-black">Login</h2>
            <p className="text-sm text-blue-50 mt-2 leading-relaxed">
              Get access to your Orders, Wishlist and Personalized Recommendations.
            </p>
          </div>

          <div className="py-6 flex justify-center">
            <div className="w-24 h-24 rounded-full bg-white/10 flex items-center justify-center">
              <Smartphone className="w-12 h-12 text-[#ffe500]" />
            </div>
          </div>

          <div className="flex items-center gap-2 text-[11px] text-blue-50">
            <ShieldCheck className="w-4 h-4 text-emerald-300" />
            <span>100% Secure Login with Server-Verified OTP</span>
          </div>
        </div>

        {/* Right Side: Form */}
        <div className="w-full md:w-[60%] p-8 flex flex-col justify-between">
          {errorMsg && (
            <div className="mb-3 p-2.5 bg-red-50 border border-red-200 text-red-700 text-xs font-semibold rounded">
              {errorMsg}
            </div>
          )}

          {!otpStep ? (
            <form onSubmit={handleRequestOtp} className="space-y-5">
              <div>
                <label htmlFor="login-identifier" className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                  Enter Mobile Number or Email
                </label>
                <input
                  id="login-identifier"
                  type="text"
                  required
                  placeholder="+91 or rahul.sharma@example.com"
                  value={phoneOrEmail}
                  onChange={(e) => setPhoneOrEmail(e.target.value)}
                  className="w-full border-b-2 border-gray-300 py-2 text-sm font-semibold text-gray-900 focus:outline-none focus:border-blue-700"
                />
              </div>

              <div>
                <span className="block text-[11px] font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                  Account Portal:
                </span>
                <div className="grid grid-cols-3 gap-2 text-xs">
                  {[
                    { id: "customer", label: "Customer" },
                    { id: "seller", label: "Seller" },
                    { id: "admin", label: "Admin" },
                  ].map((r) => (
                    <button
                      key={r.id}
                      type="button"
                      onClick={() => setRole(r.id as any)}
                      className={`py-1.5 px-2 border rounded text-center font-bold transition-colors ${
                        role === r.id
                          ? "border-blue-700 bg-blue-50 text-blue-800"
                          : "border-gray-300 text-gray-700 hover:border-gray-400"
                      }`}
                    >
                      {r.label}
                    </button>
                  ))}
                </div>
              </div>

              <p className="text-[11px] text-gray-600 leading-normal">
                By continuing, you agree to BharatKart&apos;s{" "}
                <Link href="/terms" onClick={() => setIsLoginModalOpen(false)} className="text-blue-700 underline font-semibold">
                  Terms of Use
                </Link>{" "}
                and{" "}
                <Link href="/privacy-policy" onClick={() => setIsLoginModalOpen(false)} className="text-blue-700 underline font-semibold">
                  Privacy Policy
                </Link>
                .
              </p>

              <button
                type="submit"
                disabled={submitting}
                className="w-full bg-[#c94100] hover:bg-[#b03800] disabled:opacity-50 text-white font-bold text-sm py-3 rounded-sm shadow-sm transition-colors uppercase tracking-wide"
              >
                {submitting ? "Sending OTP..." : "Request OTP"}
              </button>
            </form>
          ) : (
            <form onSubmit={handleVerify} className="space-y-5">
              <div>
                <h3 className="text-sm font-bold text-gray-900">Enter 6-digit OTP sent to</h3>
                <p className="text-xs text-blue-700 font-semibold">{phoneOrEmail}</p>
                {devOtpHint && (
                  <p className="text-[11px] text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-1 rounded mt-2 font-mono">
                    Sandbox OTP: <strong>{devOtpHint}</strong>
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="login-otp-input" className="block text-xs font-bold text-gray-700 mb-1">
                  One-Time Password
                </label>
                <input
                  id="login-otp-input"
                  type="text"
                  required
                  maxLength={6}
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
                  placeholder="6-digit OTP"
                  className="w-full text-center text-xl tracking-[0.4em] font-mono font-bold border-2 border-gray-300 py-2.5 rounded focus:border-blue-700 focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={submitting || otp.length < 6}
                className="w-full bg-[#c94100] hover:bg-[#b03800] disabled:opacity-50 text-white font-bold text-sm py-3 rounded-sm shadow-sm transition-colors uppercase tracking-wide"
              >
                {submitting ? "Verifying..." : "Verify & Login"}
              </button>

              <button
                type="button"
                onClick={() => {
                  setOtpStep(false);
                  setErrorMsg("");
                }}
                className="w-full text-center text-xs font-bold text-blue-700 hover:underline"
              >
                Change Number / Email
              </button>
            </form>
          )}

          <div className="pt-6 border-t border-gray-100 text-center">
            <button
              type="button"
              disabled={submitting}
              onClick={handleDemoCustomerLogin}
              className="text-xs font-bold text-blue-700 hover:underline"
            >
              Demo Customer Login (Rahul Sharma)
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
