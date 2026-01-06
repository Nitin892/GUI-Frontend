import React, { useState, useEffect, useCallback } from "react";
import { toast } from "react-toastify";
import { Link, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { ArrowLeft } from "lucide-react";
import Input from "../components/ui/Input";
import Button from "../components/ui/Button";
import VerificationCodeInput from "../components/ui/VerificationCodeInput";
import fcCubicLogo from "../assets/fc-cubic-logo.png";
import {
  emailValidation,
  passwordValidation,
  confirmPasswordValidation,
} from "../utils/validation";

// Flow states
const FLOW_STATE = {
  EMAIL: "email",
  VERIFY_AND_RESET: "verify_and_reset",
  SUCCESS: "success",
};

// Code expiration time in seconds (5 minutes)
const CODE_EXPIRATION_TIME = 300;

const ForgotPassword = () => {
  const navigate = useNavigate();
  const [flowState, setFlowState] = useState(FLOW_STATE.EMAIL);
  const [submittedEmail, setSubmittedEmail] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [verificationCode, setVerificationCode] = useState("");
  const [codeError, setCodeError] = useState("");
  const [isCodeVerified, setIsCodeVerified] = useState(false);
  const [timeRemaining, setTimeRemaining] = useState(CODE_EXPIRATION_TIME);
  const [isCodeExpired, setIsCodeExpired] = useState(false);

  // Email form
  const {
    register: registerEmail,
    handleSubmit: handleEmailSubmit,
    formState: { errors: emailErrors },
  } = useForm({
    defaultValues: { email: "" },
  });

  // Password form
  const {
    register: registerPassword,
    handleSubmit: handlePasswordSubmit,
    formState: { errors: passwordErrors },
    watch,
  } = useForm({
    defaultValues: { password: "", confirmPassword: "" },
  });

  // Timer for code expiration
  useEffect(() => {
    let timer;
    if (flowState === FLOW_STATE.VERIFY_AND_RESET && !isCodeVerified && timeRemaining > 0 && !isCodeExpired) {
      timer = setInterval(() => {
        setTimeRemaining((prev) => {
          if (prev <= 1) {
            setIsCodeExpired(true);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [flowState, isCodeVerified, timeRemaining, isCodeExpired]);

  // Format time as MM:SS
  const formatTime = useCallback((seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  }, []);

  // Reset timer
  const resetTimer = useCallback(() => {
    setTimeRemaining(CODE_EXPIRATION_TIME);
    setIsCodeExpired(false);
    setCodeError("");
  }, []);

  // Step 1: Send verification code
  const onEmailSubmit = async (data) => {
    setIsLoading(true);
    try {
      // TODO: Replace with actual API call
      // await api.sendVerificationCode(data.email);
      await new Promise((resolve) => setTimeout(resolve, 1000));

      setSubmittedEmail(data.email);
      resetTimer();
      setVerificationCode("");
      setIsCodeVerified(false);
      toast.success("Verification code sent to your email!");
      setFlowState(FLOW_STATE.VERIFY_AND_RESET);
    } catch (error) {
      toast.error("Failed to send verification code. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  // Verify the code
  const handleVerifyCode = async () => {
    if (!verificationCode || verificationCode.length !== 6) {
      setCodeError("Please enter a valid 6-digit code");
      return;
    }

    if (isCodeExpired) {
      setCodeError("Code has expired. Please request a new code.");
      return;
    }

    setIsLoading(true);
    setCodeError("");

    try {
      // TODO: Replace with actual API call
      // await api.verifyCode(submittedEmail, verificationCode);
      await new Promise((resolve) => setTimeout(resolve, 1000));

      // Simulate invalid code (code "000000" is invalid for demo)
      if (verificationCode === "000000") {
        setCodeError("Invalid verification code. Please try again.");
        setIsLoading(false);
        return;
      }

      toast.success("Code verified! Please set your new password.");
      setIsCodeVerified(true);
    } catch (error) {
      setCodeError("Invalid or expired verification code.");
    } finally {
      setIsLoading(false);
    }
  };

  // Resend verification code
  const handleResendCode = async () => {
    setIsLoading(true);
    try {
      // TODO: Replace with actual API call
      // await api.sendVerificationCode(submittedEmail);
      await new Promise((resolve) => setTimeout(resolve, 1000));

      resetTimer();
      setVerificationCode("");
      toast.success("New verification code sent!");
    } catch (error) {
      toast.error("Failed to resend code. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  // Update password
  const onPasswordSubmit = async (data) => {
    setIsLoading(true);
    try {
      // TODO: Replace with actual API call
      // await api.resetPassword(submittedEmail, verificationCode, data.password);
      await new Promise((resolve) => setTimeout(resolve, 1000));

      toast.success("Password updated successfully!");
      setFlowState(FLOW_STATE.SUCCESS);

      // Redirect to login after 2 seconds
      setTimeout(() => {
        navigate("/login");
      }, 2000);
    } catch (error) {
      toast.error("Failed to update password. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  // Handle code input change
  const handleCodeChange = (code) => {
    setVerificationCode(code);
    if (codeError) {
      setCodeError("");
    }
  };

  // Render Email Entry Screen
  const renderEmailScreen = () => (
    <>
      <div className="text-center mb-8">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">
          Forgot Password?
        </h1>
        <p className="text-gray-600 text-sm">
          Enter your email address and we'll send you a verification code
        </p>
      </div>

      <form onSubmit={handleEmailSubmit(onEmailSubmit)} noValidate className="space-y-6">
        <Input
          label={
            <>
              Email <span className="text-red-500">*</span>
            </>
          }
          type="text"
          placeholder="Enter your email"
          error={emailErrors.email?.message}
          {...registerEmail("email", emailValidation)}
        />

        <Button
          type="submit"
          variant="primary"
          size="lg"
          fullWidth
          disabled={isLoading}
        >
          {isLoading ? "Sending..." : "Send Verification Code"}
        </Button>
      </form>

      <div className="mt-6 text-center">
        <Link
          to="/login"
          className="inline-flex items-center gap-2 text-sm text-gray-600 hover:text-gray-900 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Login
        </Link>
      </div>
    </>
  );

  // Render Verification & Reset Screen
  const renderVerifyAndResetScreen = () => (
    <>
      <div className="text-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">
          {isCodeVerified ? "Set New Password" : "Verify Your Email"}
        </h1>
        <p className="text-gray-600 text-sm">
          {isCodeVerified
            ? "Create a strong password for your account"
            : (
              <>
                We've sent a verification code to<br />
                <span className="font-medium text-gray-900">{submittedEmail}</span>
              </>
            )
          }
        </p>
      </div>

      {!isCodeVerified ? (
        // Verification Code Section
        <div className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-500 mb-3 text-center">
              Enter verification code
            </label>
            <VerificationCodeInput
              length={6}
              value={verificationCode}
              onChange={handleCodeChange}
              disabled={isLoading}
              error={codeError}
              autoFocus
            />
          </div>

          {/* Timer */}
          <div className="text-center">
            <span className={`text-sm ${isCodeExpired ? "text-red-600 font-medium" : "text-gray-500"}`}>
              {isCodeExpired
                ? "Code has expired"
                : `Code expires in ${formatTime(timeRemaining)}`
              }
            </span>
          </div>

          <Button
            type="button"
            variant="primary"
            size="lg"
            fullWidth
            disabled={isLoading || isCodeExpired || verificationCode.length !== 6}
            onClick={handleVerifyCode}
          >
            {isLoading ? "Verifying..." : "Verify Code"}
          </Button>

          {/* Resend Code */}
          <div className="text-center">
            <span className="text-sm text-gray-500">Didn't receive the code? </span>
            <button
              type="button"
              onClick={handleResendCode}
              disabled={isLoading}
              className="text-sm text-[#E83F24] hover:text-[#d63820] font-medium transition-colors disabled:text-gray-400"
            >
              Resend
            </button>
          </div>
        </div>
      ) : (
        // New Password Section
        <form onSubmit={handlePasswordSubmit(onPasswordSubmit)} noValidate className="space-y-5">
          <Input
            label={
              <>
                New Password <span className="text-red-500">*</span>
              </>
            }
            type="password"
            placeholder="Enter new password"
            error={passwordErrors.password?.message}
            helperText="Must be at least 8 characters with uppercase, lowercase, and number"
            {...registerPassword("password", passwordValidation)}
          />

          <Input
            label={
              <>
                Confirm Password <span className="text-red-500">*</span>
              </>
            }
            type="password"
            placeholder="Confirm new password"
            error={passwordErrors.confirmPassword?.message}
            {...registerPassword(
              "confirmPassword",
              confirmPasswordValidation(watch("password"))
            )}
          />

          <Button
            type="submit"
            variant="primary"
            size="lg"
            fullWidth
            disabled={isLoading}
          >
            {isLoading ? "Updating..." : "Update Password"}
          </Button>
        </form>
      )}

      <div className="mt-6 text-center">
        {isCodeVerified ? (
          <Link
            to="/login"
            className="inline-flex items-center gap-2 text-sm text-gray-600 hover:text-gray-900 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Login
          </Link>
        ) : (
          <button
            type="button"
            onClick={() => {
              setFlowState(FLOW_STATE.EMAIL);
              setVerificationCode("");
              setCodeError("");
              setIsCodeVerified(false);
            }}
            className="inline-flex items-center gap-2 text-sm text-gray-600 hover:text-gray-900 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Change Email
          </button>
        )}
      </div>
    </>
  );

  // Render Success Screen
  const renderSuccessScreen = () => (
    <>
      <div className="text-center mb-6">
        <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <svg
            className="w-8 h-8 text-green-600"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M5 13l4 4L19 7"
            />
          </svg>
        </div>
        <h1 className="text-2xl font-bold text-gray-900 mb-2">
          Password Updated!
        </h1>
        <p className="text-gray-600 text-sm">
          Your password has been successfully updated.
          <br />
          Redirecting to login...
        </p>
      </div>

      <Link to="/login">
        <Button variant="primary" size="lg" fullWidth>
          Go to Login
        </Button>
      </Link>
    </>
  );

  // Render current screen
  const renderContent = () => {
    switch (flowState) {
      case FLOW_STATE.EMAIL:
        return renderEmailScreen();
      case FLOW_STATE.VERIFY_AND_RESET:
        return renderVerifyAndResetScreen();
      case FLOW_STATE.SUCCESS:
        return renderSuccessScreen();
      default:
        return renderEmailScreen();
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="bg-white rounded-lg shadow-lg p-8">
          {/* Logo */}
          <div className="flex justify-center mb-6">
            <img src={fcCubicLogo} alt="FC-Cubic" className="h-14 w-auto" />
          </div>

          {renderContent()}
        </div>
      </div>
    </div>
  );
};

export default ForgotPassword;
