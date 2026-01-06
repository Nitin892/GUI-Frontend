import React from "react";
import { toast } from "react-toastify";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate, Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import { login } from "../store/authSlice";
import * as Checkbox from "@radix-ui/react-checkbox";
import * as Label from "@radix-ui/react-label";
import { Check } from "lucide-react";
import Input from "../components/ui/Input";
import Button from "../components/ui/Button";
import fcCubicLogo from "../assets/fc-cubic-logo.png";
import { emailValidation } from "../utils/validation";

const DUMMY_CREDENTIALS = {
  orgadmin: {
    email: "admin@pdfgui.com",
    password: "admin123",
    role: "orgadmin",
  },
  superadmin: {
    email: "superadmin@pdfgui.com",
    password: "super123",
    role: "superadmin",
  },
  user: {
    email: "user@pdfgui.com",
    password: "user123",
    role: "user",
  },
};

const Login = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { rememberMe } = useSelector((state) => state.auth);

  const {
    register,
    handleSubmit,
    formState: { errors },
    setError,
    watch,
    setValue,
  } = useForm({
    defaultValues: {
      email: "",
      password: "",
      rememberMe: rememberMe,
    },
  });

  const rememberMeValue = watch("rememberMe");

  const onSubmit = (data) => {
    // Validate credentials against dummy accounts
    let userRole = null;
    if (
      data.email === DUMMY_CREDENTIALS.orgadmin.email &&
      data.password === DUMMY_CREDENTIALS.orgadmin.password
    ) {
      userRole = DUMMY_CREDENTIALS.orgadmin.role;
    } else if (
      data.email === DUMMY_CREDENTIALS.superadmin.email &&
      data.password === DUMMY_CREDENTIALS.superadmin.password
    ) {
      userRole = DUMMY_CREDENTIALS.superadmin.role;
    } else if (
      data.email === DUMMY_CREDENTIALS.user.email &&
      data.password === DUMMY_CREDENTIALS.user.password
    ) {
      userRole = DUMMY_CREDENTIALS.user.role;
    }

    if (!userRole) {
      setError("root", { message: "Invalid email or password" });
      toast.error("Invalid email or password");
      return;
    }

    // Dispatch login action with role
    dispatch(login({ ...data, role: userRole }));
    toast.success("Login successful!");
    navigate("/");
  };

  const handleRememberMeChange = (checked) => {
    setValue("rememberMe", checked);
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="bg-white rounded-lg shadow-lg p-8">
          {/* Logo */}
          <div className="flex justify-center mb-8">
            <img src={fcCubicLogo} alt="FC-Cubic" className="h-16 w-auto" />
          </div>

          {/* Header */}
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Log In</h1>
            <p className="text-gray-600">Enter your credentials to continue.</p>
          </div>

          {/* General Error */}
          {errors.root && (
            <div className="mb-6 p-3 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-sm text-red-600">{errors.root.message}</p>
            </div>
          )}

          {/* Form */}
          <form
            onSubmit={handleSubmit(onSubmit)}
            noValidate
            className="space-y-6"
          >
            {/* Email Input */}
            <Input
              label={
                <>
                  Email <span className="text-red-500">*</span>
                </>
              }
              type="text"
              placeholder="Enter your email"
              error={errors.email?.message}
              {...register("email", emailValidation)}
            />

            {/* Password Input */}
            <Input
              label={
                <>
                  Password <span className="text-red-500">*</span>
                </>
              }
              type="password"
              placeholder="Enter your password"
              error={errors.password?.message}
              {...register("password", {
                required: "Password is required",
              })}
            />

            {/* Remember Me & Forgot Password */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Checkbox.Root
                  id="rememberMe"
                  checked={rememberMeValue}
                  onCheckedChange={handleRememberMeChange}
                  className="flex h-5 w-5 items-center justify-center rounded border border-gray-300 bg-white transition-colors hover:border-[#E83F24] data-[state=checked]:bg-[#E83F24] data-[state=checked]:border-[#E83F24] focus:outline-none"
                >
                  <Checkbox.Indicator>
                    <Check className="h-4 w-4 text-white" />
                  </Checkbox.Indicator>
                </Checkbox.Root>
                <Label.Root
                  htmlFor="rememberMe"
                  className="text-sm text-gray-700 cursor-pointer select-none"
                >
                  Remember me
                </Label.Root>
              </div>

              <Link
                to="/forgot-password"
                className="text-sm text-[#E83F24] hover:text-[#d63820] transition-colors"
              >
                Forgot password?
              </Link>
            </div>

            {/* Submit Button */}
            <div className="pt-4">
              <Button type="submit" variant="primary" size="lg" fullWidth>
                Sign In
              </Button>
            </div>
          </form>

          {/* Register Link */}
          <div className="mt-6 text-center">
            <p className="text-sm text-gray-600">
              Don't have an account?{" "}
              <Link
                to="/register"
                className="text-[#E83F24] font-medium hover:text-[#d63820] transition-colors"
              >
                Create Account
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
