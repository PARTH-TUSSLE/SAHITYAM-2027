"use client";

import { useState, useEffect, useRef } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import PremiumSpinner from "./PremiumSpinner";
import apiClient from "@/lib/api";

interface PaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  eventTitle: string;
  eventFee: number;
  onSubmit: (paymentData: PaymentData) => void;
  isLoading?: boolean;
  userEmail?: string;
  userMobile?: string;
}

export interface PaymentData {
  eventId: string;
  name: string;
  email: string;
  mobileNumber: string;
  college: string;
  state: string;
  transactionId: string;
  referralCode?: string;
  paymentScreenshot: File | null;
}

export default function PaymentModal({
  isOpen,
  onClose,
  eventTitle,
  eventFee,
  onSubmit,
  isLoading = false,
  userEmail = "",
  userMobile = "",
}: PaymentModalProps) {
  const [formData, setFormData] = useState({
    name: "",
    email: userEmail,
    mobileNumber: userMobile,
    college: "",
    state: "",
    transactionId: "",
    referralCode: "",
  });
  const [referralCheck, setReferralCheck] = useState<{
    status: "idle" | "checking" | "valid" | "invalid";
    message?: string;
    college?: string;
  }>({ status: "idle" });
  const [paymentScreenshot, setPaymentScreenshot] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const formRef = useRef<HTMLFormElement | null>(null);

  // Update email and mobile when user data changes or modal opens
  useEffect(() => {
    if (isOpen) {
      setFormData((prev) => ({
        ...prev,
        email: userEmail,
        mobileNumber: userMobile,
      }));
    }
  }, [isOpen, userEmail, userMobile]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const allowedTypes = [
        "image/jpeg",
        "image/jpg",
        "image/png",
        "image/gif",
        "image/webp",
      ];
      if (!allowedTypes.includes(file.type)) {
        setErrors({
          ...errors,
          screenshot: "Only JPG, PNG, GIF, or WebP images are allowed",
        });
        return;
      }
      if (file.size > 5 * 1024 * 1024) {
        setErrors({
          ...errors,
          screenshot: "File size should be less than 5MB",
        });
        return;
      }
      setPaymentScreenshot(file);
      setPreviewUrl(URL.createObjectURL(file));
      setErrors({ ...errors, screenshot: "" });
    }
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.name.trim()) newErrors.name = "Name is required";
    if (!formData.email.trim()) newErrors.email = "Email is required";
    else if (!/\S+@\S+\.\S+/.test(formData.email))
      newErrors.email = "Invalid email format";
    if (!formData.mobileNumber.trim())
      newErrors.mobileNumber = "Mobile number is required";
    else if (!/\d{10}$/.test(formData.mobileNumber))
      newErrors.mobileNumber = "Invalid mobile number (10 digits required)";
    if (!formData.college.trim())
      newErrors.college = "College/University is required";
    if (!formData.state.trim()) newErrors.state = "State is required";
    if (!paymentScreenshot)
      newErrors.screenshot = "Payment screenshot is required";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const verifyReferralCode = async (codeToVerify?: string) => {
    const code = (codeToVerify ?? formData.referralCode).trim().toUpperCase();
    if (!code) {
      setReferralCheck({ status: "idle" });
      return true;
    }

    setReferralCheck({ status: "checking" });
    try {
      const res = await apiClient.get(`/ambassadors/validate/${encodeURIComponent(code)}`);
      if (res.data?.valid && res.data?.ambassador) {
        const amb = res.data.ambassador;
        setReferralCheck({
          status: "valid",
          message: `Verified: ${amb.name} (${amb.college})`,
          college: amb.college,
        });
        if (!formData.college.trim()) {
          setFormData((prev) => ({ ...prev, college: amb.college }));
        }
        return true;
      }
      setReferralCheck({
        status: "invalid",
        message: "Invalid or inactive referral code",
      });
      return false;
    } catch (err: any) {
      setReferralCheck({
        status: "invalid",
        message:
          err.response?.data?.error ||
          "Invalid or inactive campus ambassador referral code",
      });
      return false;
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) {
      // Bring the first problem into view, even when the submit button is far below it
      window.requestAnimationFrame(() => {
        const firstError = formRef.current?.querySelector<HTMLElement>(
          "[data-field-error]"
        );
        firstError?.scrollIntoView({ block: "center", behavior: "smooth" });
      });
      return;
    }
    const paymentData: PaymentData = {
      eventId: "", // This will be set by the parent component
      name: formData.name,
      email: formData.email,
      mobileNumber: formData.mobileNumber,
      college: formData.college,
      state: formData.state,
      transactionId: formData.transactionId,
      referralCode: formData.referralCode.trim().toUpperCase() || undefined,
      paymentScreenshot,
    };
    onSubmit(paymentData);
  };

  const handleClose = () => {
    if (!isLoading) {
      setFormData({
        name: "",
        email: "",
        mobileNumber: "",
        college: "",
        state: "",
        transactionId: "",
        referralCode: "",
      });
      setReferralCheck({ status: "idle" });
      setPaymentScreenshot(null);
      setPreviewUrl(null);
      setErrors({});
      onClose();
    }
  };

  const handleCloseRef = useRef(handleClose);
  handleCloseRef.current = handleClose;

  // Release the object URL when the preview changes or the modal unmounts
  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  // Escape closes, page scroll locks, and focus stays inside the dialog
  useEffect(() => {
    if (!isOpen) return;
    const dialog = dialogRef.current;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const focusTimer = window.setTimeout(() => dialog?.focus(), 30);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        // handleClose itself ignores the call while loading
        handleCloseRef.current();
        return;
      }
      if (e.key !== "Tab" || !dialog) return;
      const focusable = dialog.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), input:not([disabled]), select, textarea, [tabindex]:not([tabindex="-1"])'
      );
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const active = document.activeElement;
      if (e.shiftKey && (active === first || active === dialog)) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && active === last) {
        e.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", onKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [isOpen]);

  const hasErrors = Object.values(errors).some(Boolean);

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/60 z-50 flex items-start sm:items-center justify-center p-3 sm:p-4 overflow-y-auto"
          onClick={handleClose}
        >
          <motion.div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="payment-modal-title"
            tabIndex={-1}
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ duration: 0.2 }}
            className="bg-white rounded-2xl sm:rounded-3xl shadow-2xl max-w-4xl w-full my-3 sm:my-8 max-h-[92dvh] sm:max-h-[90dvh] overflow-hidden flex flex-col"
            onClick={(e) => e.stopPropagation()}
            style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
          >
            {/* Header */}
            <div className="relative shrink-0 p-4 pr-14 sm:p-6 sm:pr-16 border-b border-gray-200 bg-gradient-to-r from-purple-50 via-pink-50 to-purple-50">
              <button
                onClick={handleClose}
                disabled={isLoading}
                aria-label="Close"
                className="absolute top-3 right-3 sm:top-4 sm:right-4 w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white hover:bg-gray-100 flex items-center justify-center transition-colors disabled:opacity-50"
              >
                <svg
                  className="w-6 h-6 text-gray-600"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
              <h2
                id="payment-modal-title"
                className="text-2xl sm:text-3xl font-black text-aubergine pb-1 leading-tight"
              >
                Complete Registration
              </h2>
              <p className="text-gray-700 mt-2 font-medium break-words">
                {eventTitle}
              </p>
              <div className="mt-3 inline-block max-w-full px-4 py-2 bg-mint hover:bg-mint-hover text-aubergine rounded-full font-bold text-sm sm:text-base shadow-md shadow-aubergine/15">
                Registration Fee: ₹{eventFee}
              </div>
            </div>

            {/* Content */}
            <div className="p-4 sm:p-6 md:p-8 overflow-y-auto overflow-x-hidden flex-1 min-h-0 scrollbar-hide">
              {/* Instruction Banner */}
              <div className="mb-6 bg-gradient-to-r from-blue-50 via-indigo-50 to-purple-50 border-l-4 border-indigo-500 rounded-lg p-3 sm:p-4 shadow-sm">
                <div className="flex items-start gap-3">
                  <svg
                    className="w-5 h-5 sm:w-6 sm:h-6 text-aubergine flex-shrink-0 mt-0.5"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                    />
                  </svg>
                  <div className="flex-1 min-w-0">
                    <h4 className="text-sm font-bold text-gray-900 mb-1">
                      How to Complete Your Registration
                    </h4>
                    <p className="text-sm text-gray-700 leading-relaxed">
                      <span className="font-semibold">Step 1:</span> Fill in
                      your details in the form below. <br />
                      <span className="font-semibold">Step 2:</span> Scroll down
                      to find the QR code for payment.{" "}
                      <span className="font-semibold">Step 3:</span> Upload
                      payment screenshot and submit!
                    </p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8">
                {/* QR Code Section - appears second on mobile (order-2), first on desktop (lg:order-1) */}
                <div className="min-w-0 space-y-4 order-2 lg:order-1">
                  <div className="bg-gradient-to-br from-purple-50 via-pink-50 to-purple-50 rounded-2xl p-4 sm:p-6 border-2 border-aubergine/20 ring-1 ring-aubergine/10">
                    <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                      <svg
                        className="w-6 h-6 text-aubergine"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 0h.01M5 8h2a1 1 0 001-1V5a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1zm12 0h2a1 1 0 001-1V5a1 1 0 00-1-1h-2a1 1 0 00-1 1v2a1 1 0 001 1zM5 20h2a1 1 0 001-1v-2a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1z"
                        />
                      </svg>
                      Scan QR Code to Pay
                    </h3>
                    <div className="bg-white rounded-xl p-3 sm:p-4 flex items-center justify-center">
                      <div className="relative w-full max-w-64 aspect-square bg-gray-100 rounded-xl flex items-center justify-center border-4 border-aubergine/20 ring-1 ring-aubergine/10/30">
                        <Image
                          src={
                            eventTitle.toLowerCase().includes("photography") ||
                            eventTitle.toLowerCase().includes("videography")
                              ? "/ManbirQR.jpeg"
                              : "/QfixQRCode.png"
                          }
                          alt="Payment QR Code"
                          fill
                          className="object-contain"
                        />
                      </div>
                    </div>
                    <div className="mt-4 space-y-2 text-sm text-gray-700">
                      <p className="flex items-start gap-2">
                        <span className="text-aubergine mt-1">•</span>
                        <span>Scan the QR code using any UPI app</span>
                      </p>
                      <p className="flex items-start gap-2">
                        <span className="text-aubergine mt-1">•</span>
                        <span>Pay ₹{eventFee} for registration</span>
                      </p>
                      <p className="flex items-start gap-2">
                        <span className="text-orange-500 mt-1 font-bold">
                          •
                        </span>
                        <span className="font-semibold">
                          Accommodation: ₹350 for 1 day or ₹700 for 2 days
                          (optional)
                        </span>
                      </p>
                      <p className="flex items-start gap-2">
                        <span className="text-aubergine mt-1">•</span>
                        <span>Take a screenshot of successful payment</span>
                      </p>
                      <p className="flex items-start gap-2">
                        <span className="text-aubergine mt-1">•</span>
                        <span>Upload the screenshot above</span>
                      </p>
                    </div>
                  </div>
                </div>

                {/* Form Section - appears first on mobile (order-1), second on desktop (lg:order-2) */}
                <div className="min-w-0 space-y-4 order-1 lg:order-2">
                  <form
                    ref={formRef}
                    id="registration-form"
                    onSubmit={handleSubmit}
                    className="space-y-4"
                  >
                    {/* Name */}
                    <div>
                      <label className="block text-sm font-bold text-gray-900 mb-2">
                        Full Name *
                      </label>
                      <input
                        type="text"
                        value={formData.name}
                        onChange={(e) =>
                          setFormData({ ...formData, name: e.target.value })
                        }
                        className="w-full px-4 py-3 bg-gray-50 border-2 border-gray-200 rounded-xl focus:border-aubergine/40 focus:bg-white transition-all outline-none font-medium ring-1 ring-transparent focus:ring-aubergine/15"
                        placeholder="Enter your full name"
                        disabled={isLoading}
                      />
                      {errors.name && (
                        <p className="text-red-500 text-sm mt-1" data-field-error>
                          {errors.name}
                        </p>
                      )}
                    </div>

                    {/* Email */}
                    <div>
                      <label className="block text-sm font-bold text-gray-900 mb-2">
                        Email Address *{" "}
                        <span className="text-gray-500 text-xs font-normal">
                          (from your profile)
                        </span>
                      </label>
                      <input
                        type="email"
                        value={formData.email}
                        readOnly
                        className="w-full px-4 py-3 bg-gray-100 border-2 border-gray-200 rounded-xl outline-none font-medium text-gray-600 cursor-not-allowed"
                        placeholder="your@email.com"
                      />
                      {errors.email && (
                        <p className="text-red-500 text-sm mt-1" data-field-error>
                          {errors.email}
                        </p>
                      )}
                    </div>

                    {/* Mobile Number */}
                    <div>
                      <label className="block text-sm font-bold text-gray-900 mb-2">
                        Mobile Number *{" "}
                        <span className="text-gray-500 text-xs font-normal">
                          (from your profile)
                        </span>
                      </label>
                      <input
                        type="tel"
                        value={formData.mobileNumber}
                        readOnly
                        className="w-full px-4 py-3 bg-gray-100 border-2 border-gray-200 rounded-xl outline-none font-medium text-gray-700 cursor-not-allowed"
                        placeholder={
                          formData.mobileNumber
                            ? ""
                            : "Mobile number not found in profile"
                        }
                      />
                      {errors.mobileNumber && (
                        <p className="text-red-500 text-sm mt-1" data-field-error>
                          {errors.mobileNumber}
                        </p>
                      )}
                    </div>

                    {/* College/University */}
                    <div>
                      <label className="block text-sm font-bold text-gray-900 mb-2">
                        College/University *
                      </label>
                      <input
                        type="text"
                        value={formData.college}
                        onChange={(e) =>
                          setFormData({ ...formData, college: e.target.value })
                        }
                        className="w-full px-4 py-3 bg-gray-50 border-2 border-gray-200 rounded-xl focus:border-aubergine/40 focus:bg-white transition-all outline-none font-medium ring-1 ring-transparent focus:ring-aubergine/15"
                        placeholder="Enter your college or university name"
                        disabled={isLoading}
                      />
                      {errors.college && (
                        <p className="text-red-500 text-sm mt-1" data-field-error>
                          {errors.college}
                        </p>
                      )}
                    </div>

                    {/* State */}
                    <div>
                      <label className="block text-sm font-bold text-gray-900 mb-2">
                        State *
                      </label>
                      <input
                        type="text"
                        value={formData.state}
                        onChange={(e) =>
                          setFormData({ ...formData, state: e.target.value })
                        }
                        className="w-full px-4 py-3 bg-gray-50 border-2 border-gray-200 rounded-xl focus:border-aubergine/40 focus:bg-white transition-all outline-none font-medium ring-1 ring-transparent focus:ring-aubergine/15"
                        placeholder="Enter your state"
                        disabled={isLoading}
                      />
                      {errors.state && (
                        <p className="text-red-500 text-sm mt-1" data-field-error>
                          {errors.state}
                        </p>
                      )}
                    </div>

                    {/* Campus Ambassador Referral Code (Optional) */}
                    <div>
                      <label className="block text-sm font-bold text-gray-900 mb-2">
                        Campus Ambassador Referral Code (Optional)
                      </label>
                      <div className="flex flex-col sm:flex-row gap-2">
                        <input
                          type="text"
                          value={formData.referralCode}
                          onChange={(e) => {
                            setFormData({
                              ...formData,
                              referralCode: e.target.value.toUpperCase(),
                            });
                            if (referralCheck.status !== "idle") {
                              setReferralCheck({ status: "idle" });
                            }
                          }}
                          className="w-full min-w-0 sm:flex-1 px-4 py-3 bg-gray-50 border-2 border-gray-200 rounded-xl focus:border-aubergine/40 focus:bg-white transition-all outline-none font-medium uppercase tracking-wider ring-1 ring-transparent focus:ring-aubergine/15"
                          placeholder="e.g. SAH27-CGC-1234"
                          disabled={isLoading}
                        />
                        <button
                          type="button"
                          onClick={() => verifyReferralCode()}
                          disabled={
                            isLoading ||
                            !formData.referralCode.trim() ||
                            referralCheck.status === "checking"
                          }
                          className="w-full sm:w-auto px-4 py-3 rounded-xl bg-aubergine/10 text-aubergine font-bold text-sm hover:bg-aubergine/20 disabled:opacity-50 transition-colors shrink-0"
                        >
                          {referralCheck.status === "checking"
                            ? "Checking..."
                            : "Verify"}
                        </button>
                      </div>
                      {referralCheck.status === "valid" && (
                        <p className="text-green-600 text-xs font-semibold mt-1.5">
                          ✓ {referralCheck.message}
                        </p>
                      )}
                      {referralCheck.status === "invalid" && (
                        <p
                          className="text-red-500 text-xs font-semibold mt-1.5"
                          data-field-error
                        >
                          {referralCheck.message}
                        </p>
                      )}
                      {referralCheck.status === "valid" &&
                        referralCheck.college &&
                        formData.college.trim() &&
                        referralCheck.college.trim().toLowerCase() !==
                          formData.college.trim().toLowerCase() && (
                          <p className="text-amber-600 text-xs font-semibold mt-1">
                            Note: This code is for {referralCheck.college}. Your
                            entered college must match to use this code.
                          </p>
                        )}
                    </div>

                    {/* Transaction ID */}
                    <div>
                      <label className="block text-sm font-bold text-gray-900 mb-2">
                        Transaction ID / UPI Reference Number (Optional)
                      </label>
                      <input
                        type="text"
                        value={formData.transactionId}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            transactionId: e.target.value,
                          })
                        }
                        className="w-full px-4 py-3 bg-gray-50 border-2 border-gray-200 rounded-xl focus:border-aubergine/40 focus:bg-white transition-all outline-none font-medium ring-1 ring-transparent focus:ring-aubergine/15"
                        placeholder="Enter transaction ID"
                        disabled={isLoading}
                      />
                      {errors.transactionId && (
                        <p className="text-red-500 text-sm mt-1">
                          {errors.transactionId}
                        </p>
                      )}
                    </div>

                    {/* Payment Screenshot Upload */}
                    <div>
                      <label className="block text-sm font-bold text-gray-900 mb-2">
                        Payment Screenshot *
                      </label>
                      <div className="relative">
                        <input
                          type="file"
                          accept="image/jpeg,image/jpg,image/png,image/gif,image/webp"
                          onChange={handleFileChange}
                          className="hidden"
                          id="payment-screenshot"
                          disabled={isLoading}
                        />
                        <label
                          htmlFor="payment-screenshot"
                          className="flex flex-col items-center justify-center w-full min-h-32 px-4 py-6 bg-gray-50 border-2 border-gray-200 border-dashed rounded-xl cursor-pointer hover:bg-gray-100 transition-colors text-center"
                        >
                          <svg
                            className="w-8 h-8 text-gray-400 mb-2"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
                            />
                          </svg>
                          <p className="text-sm text-gray-600 font-medium break-all max-w-full">
                            {paymentScreenshot
                              ? paymentScreenshot.name
                              : "Click to upload payment screenshot"}
                          </p>
                          <p className="text-xs text-gray-500 mt-1">
                            PNG, JPG up to 5MB
                          </p>
                        </label>
                      </div>
                      {errors.screenshot && (
                        <p className="text-red-500 text-sm mt-1" data-field-error>
                          {errors.screenshot}
                        </p>
                      )}

                      {/* Preview */}
                      {previewUrl && (
                        <div className="mt-4 relative w-full h-40 rounded-xl overflow-hidden border-2 border-aubergine/20 ring-1 ring-aubergine/10/30">
                          <Image
                            src={previewUrl}
                            alt="Payment screenshot preview"
                            fill
                            className="object-contain bg-gray-50"
                          />
                        </div>
                      )}
                    </div>
                  </form>
                </div>
              </div>

              {/* Submit Button - Appears at the bottom after both sections */}
              <div className="mt-6">
                {hasErrors && (
                  <p
                    role="alert"
                    className="mb-3 rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-sm font-semibold text-red-600"
                  >
                    Please fix the highlighted fields above before submitting.
                  </p>
                )}
                <button
                  type="submit"
                  form="registration-form"
                  disabled={isLoading}
                  className="w-full bg-mint hover:bg-mint-hover text-aubergine font-bold py-3.5 sm:py-4 rounded-xl shadow-lg shadow-mint/30 hover:shadow-xl hover:shadow-mint/40 transition-all transform hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed relative overflow-hidden group ring-1 ring-white/20"
                >
                  <span className="relative z-10 flex items-center justify-center gap-2">
                    {isLoading ? (
                      <>
                        <PremiumSpinner size="sm" variant="inline" />
                        <span>Processing...</span>
                      </>
                    ) : (
                      <>
                        Complete Registration
                        <svg
                          className="w-5 h-5"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                          />
                        </svg>
                      </>
                    )}
                  </span>
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
