import React, { useState } from "react";
import { toast } from "react-toastify";
import { useNavigate, Link } from "react-router-dom";
import { useForm, Controller } from "react-hook-form";
import * as Tabs from "@radix-ui/react-tabs";
import * as Checkbox from "@radix-ui/react-checkbox";
import { Check } from "lucide-react";
import Input from "../components/ui/Input";
import PhoneInput from "../components/ui/PhoneInput";
import Button from "../components/ui/Button";
import ToggleSwitch from "../components/ui/ToggleSwitch";
import TermsAndConditionsDialog from "../components/TermsAndConditionsDialog";
import fcCubicLogo from "../assets/fc-cubic-logo.png";
import {
  emailValidation,
  passwordValidation,
  confirmPasswordValidation,
  moduleValidation,
} from "../utils/validation";

const UserRegistration = () => {
  const navigate = useNavigate();
  const [registrationType, setRegistrationType] = useState("individual");
  const [termsDialogOpen, setTermsDialogOpen] = useState(false);

  // Individual form
  const individualForm = useForm({
    defaultValues: {
      firstName: "",
      lastName: "",
      email: "",
      companyName: "",
      phone: "",
      password: "",
      confirmPassword: "",
      acceptTerms: false,
      modules: {
        dataUpload: false,
        preProcessing: false,
        analysis: false,
        query: false,
      },
    },
  });

  // Organization form
  const organizationForm = useForm({
    defaultValues: {
      firstName: "",
      lastName: "",
      email: "",
      companyName: "",
      phone: "",
      orgAddress: "",
      numberOfUsers: "",
      password: "",
      confirmPassword: "",
      acceptTerms: false,
      modules: {
        dataUpload: false,
        preProcessing: false,
        analysis: false,
        query: false,
      },
    },
  });

  const handleIndividualModuleChange = (module) => (checked) => {
    const currentModules = individualForm.watch("modules");
    individualForm.setValue("modules", {
      ...currentModules,
      [module]: checked,
    });
  };

  const handleOrganizationModuleChange = (module) => (checked) => {
    const currentModules = organizationForm.watch("modules");
    organizationForm.setValue("modules", {
      ...currentModules,
      [module]: checked,
    });
  };

  const onIndividualSubmit = (data) => {
    // TODO: Replace with actual API call
    toast.success("Registration successful! Please login.");
    navigate("/login");
  };

  const onOrganizationSubmit = (data) => {
    // TODO: Replace with actual API call
    toast.success(
      "Organization registration submitted successfully! Please wait for approval."
    );
    navigate("/login");
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="w-full max-w-2xl">
        <div className="bg-white rounded-lg shadow-lg p-8">
          {/* Logo */}
          <div className="flex justify-center mb-6">
            <img src={fcCubicLogo} alt="FC-Cubic" className="h-16 w-auto" />
          </div>

          {/* Header */}
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              Create Account
            </h1>
            <p className="text-gray-600">
              Register as an individual or organization
            </p>
          </div>

          {/* Tabs for Registration Type */}
          <Tabs.Root
            value={registrationType}
            onValueChange={(value) => {
              setRegistrationType(value);
            }}
            className="w-full"
          >
            <ToggleSwitch
              options={[
                { value: "individual", label: "Individual" },
                { value: "organization", label: "Organization" },
              ]}
              value={registrationType}
              onValueChange={(value) => {
                setRegistrationType(value);
              }}
              className="mb-6"
            />

            {/* Individual Registration Form */}
            <Tabs.Content value="individual">
              <form
                onSubmit={individualForm.handleSubmit(onIndividualSubmit)}
                noValidate
                className="space-y-5"
              >
                <div className="grid grid-cols-2 gap-4">
                  <Input
                    label={
                      <>
                        First Name <span className="text-red-500">*</span>
                      </>
                    }
                    placeholder="Enter first name"
                    error={individualForm.formState.errors.firstName?.message}
                    {...individualForm.register("firstName", {
                      required: "First Name is required",
                    })}
                  />

                  <Input
                    label={
                      <>
                        Last Name <span className="text-red-500">*</span>
                      </>
                    }
                    placeholder="Enter last name"
                    error={individualForm.formState.errors.lastName?.message}
                    {...individualForm.register("lastName", {
                      required: "Last Name is required",
                    })}
                  />
                </div>

                <Input
                  label={
                    <>
                      Email Address <span className="text-red-500">*</span>
                    </>
                  }
                  type="text"
                  placeholder="Enter your email address"
                  error={individualForm.formState.errors.email?.message}
                  {...individualForm.register("email", emailValidation)}
                />

                <Input
                  label="Company Name"
                  placeholder="Enter company name"
                  error={individualForm.formState.errors.companyName?.message}
                  {...individualForm.register("companyName")}
                />

                <Controller
                  name="phone"
                  control={individualForm.control}
                  render={({ field }) => (
                    <PhoneInput
                      label="Contact Number"
                      placeholder="Enter contact number"
                      error={individualForm.formState.errors.phone?.message}
                      defaultCountry="jp"
                      value={field.value}
                      onChange={field.onChange}
                    />
                  )}
                />

                {/* Modules Selection */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-3">
                    Select Modules <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="hidden"
                    {...individualForm.register("modules", moduleValidation)}
                  />
                  <div className="grid grid-cols-2 gap-4">
                    <div className="flex items-center space-x-3">
                      <Checkbox.Root
                        id="individual-data-upload"
                        checked={individualForm.watch("modules.dataUpload")}
                        onCheckedChange={handleIndividualModuleChange(
                          "dataUpload"
                        )}
                        className="w-5 h-5 bg-white border-2 border-gray-300 rounded flex items-center justify-center hover:border-[#E83F24] focus:outline-none data-[state=checked]:bg-[#E83F24] data-[state=checked]:border-[#E83F24]"
                      >
                        <Checkbox.Indicator>
                          <Check className="w-4 h-4 text-white" />
                        </Checkbox.Indicator>
                      </Checkbox.Root>
                      <label
                        htmlFor="individual-data-upload"
                        className="text-sm text-gray-700 cursor-pointer"
                      >
                        Data Upload
                      </label>
                    </div>

                    <div className="flex items-center space-x-3">
                      <Checkbox.Root
                        id="individual-pre-processing"
                        checked={individualForm.watch("modules.preProcessing")}
                        onCheckedChange={handleIndividualModuleChange(
                          "preProcessing"
                        )}
                        className="w-5 h-5 bg-white border-2 border-gray-300 rounded flex items-center justify-center hover:border-[#E83F24] focus:outline-none data-[state=checked]:bg-[#E83F24] data-[state=checked]:border-[#E83F24]"
                      >
                        <Checkbox.Indicator>
                          <Check className="w-4 h-4 text-white" />
                        </Checkbox.Indicator>
                      </Checkbox.Root>
                      <label
                        htmlFor="individual-pre-processing"
                        className="text-sm text-gray-700 cursor-pointer"
                      >
                        Processed
                      </label>
                    </div>

                    <div className="flex items-center space-x-3">
                      <Checkbox.Root
                        id="individual-analysis"
                        checked={individualForm.watch("modules.analysis")}
                        onCheckedChange={handleIndividualModuleChange(
                          "analysis"
                        )}
                        className="w-5 h-5 bg-white border-2 border-gray-300 rounded flex items-center justify-center hover:border-[#E83F24] focus:outline-none data-[state=checked]:bg-[#E83F24] data-[state=checked]:border-[#E83F24]"
                      >
                        <Checkbox.Indicator>
                          <Check className="w-4 h-4 text-white" />
                        </Checkbox.Indicator>
                      </Checkbox.Root>
                      <label
                        htmlFor="individual-analysis"
                        className="text-sm text-gray-700 cursor-pointer"
                      >
                        Analysis
                      </label>
                    </div>

                    <div className="flex items-center space-x-3">
                      <Checkbox.Root
                        id="individual-query"
                        checked={individualForm.watch("modules.query")}
                        onCheckedChange={handleIndividualModuleChange("query")}
                        className="w-5 h-5 bg-white border-2 border-gray-300 rounded flex items-center justify-center hover:border-[#E83F24] focus:outline-none data-[state=checked]:bg-[#E83F24] data-[state=checked]:border-[#E83F24]"
                      >
                        <Checkbox.Indicator>
                          <Check className="w-4 h-4 text-white" />
                        </Checkbox.Indicator>
                      </Checkbox.Root>
                      <label
                        htmlFor="individual-query"
                        className="text-sm text-gray-700 cursor-pointer"
                      >
                        Query Window
                      </label>
                    </div>
                  </div>
                  {individualForm.formState.errors.modules && (
                    <p className="mt-2 text-xs text-red-600">
                      {individualForm.formState.errors.modules.message}
                    </p>
                  )}
                </div>

                <Input
                  label={
                    <>
                      Password <span className="text-red-500">*</span>
                    </>
                  }
                  type="password"
                  placeholder="Enter password"
                  error={individualForm.formState.errors.password?.message}
                  helperText="Must be at least 8 characters with uppercase, lowercase, and number"
                  {...individualForm.register("password", passwordValidation)}
                />

                <Input
                  label={
                    <>
                      Confirm Password <span className="text-red-500">*</span>
                    </>
                  }
                  type="password"
                  placeholder="Confirm password"
                  error={
                    individualForm.formState.errors.confirmPassword?.message
                  }
                  {...individualForm.register(
                    "confirmPassword",
                    confirmPasswordValidation(individualForm.watch("password"))
                  )}
                />

                {/* Terms and Conditions */}
                <div>
                  <div className="flex items-start space-x-3">
                    <Checkbox.Root
                      id="individual-accept-terms"
                      checked={individualForm.watch("acceptTerms")}
                      onCheckedChange={(checked) =>
                        individualForm.setValue("acceptTerms", checked)
                      }
                      className="w-5 h-5 mt-0.5 bg-white border-2 border-gray-300 rounded flex items-center justify-center hover:border-[#E83F24] focus:outline-none data-[state=checked]:bg-[#E83F24] data-[state=checked]:border-[#E83F24]"
                    >
                      <Checkbox.Indicator>
                        <Check className="w-4 h-4 text-white" />
                      </Checkbox.Indicator>
                    </Checkbox.Root>
                    <label
                      htmlFor="individual-accept-terms"
                      className="text-sm text-gray-700 cursor-pointer flex-1 font-semibold"
                    >
                      Accept terms and condition
                    </label>
                  </div>
                  <p className="text-sm text-gray-600 pl-8">
                    By creating an account, you agree to our{" "}
                    <button
                      type="button"
                      onClick={() => setTermsDialogOpen(true)}
                      className="text-[#E83F24] hover:underline font-medium focus:outline-none"
                    >
                      Terms & Conditions
                    </button>
                    .
                  </p>
                  <input
                    type="hidden"
                    {...individualForm.register("acceptTerms", {
                      required: "You must accept the terms and conditions",
                    })}
                  />
                  {individualForm.formState.errors.acceptTerms && (
                    <p className="text-xs text-red-600 pl-8">
                      {individualForm.formState.errors.acceptTerms.message}
                    </p>
                  )}
                </div>

                <div className="pt-4">
                  <Button type="submit" variant="primary" size="lg" fullWidth>
                    Submit
                  </Button>
                </div>
              </form>
            </Tabs.Content>

            {/* Organization Registration Form */}
            <Tabs.Content value="organization">
              <form
                onSubmit={organizationForm.handleSubmit(onOrganizationSubmit)}
                noValidate
                className="space-y-5"
              >
                <div className="grid grid-cols-2 gap-4">
                  <Input
                    label={
                      <>
                        First Name <span className="text-red-500">*</span>
                      </>
                    }
                    placeholder="Enter first name"
                    error={organizationForm.formState.errors.firstName?.message}
                    {...organizationForm.register("firstName", {
                      required: "First Name is required",
                    })}
                  />

                  <Input
                    label={
                      <>
                        Last Name <span className="text-red-500">*</span>
                      </>
                    }
                    placeholder="Enter last name"
                    error={organizationForm.formState.errors.lastName?.message}
                    {...organizationForm.register("lastName", {
                      required: "Last Name is required",
                    })}
                  />
                </div>

                <Input
                  label={
                    <>
                      Email Address <span className="text-red-500">*</span>
                    </>
                  }
                  type="text"
                  placeholder="Enter your email address"
                  error={organizationForm.formState.errors.email?.message}
                  {...organizationForm.register("email", emailValidation)}
                />

                <Input
                  label={
                    <>
                      Company Name <span className="text-red-500">*</span>
                    </>
                  }
                  placeholder="Enter company name"
                  error={organizationForm.formState.errors.companyName?.message}
                  {...organizationForm.register("companyName", {
                    required: "Company Name is required",
                  })}
                />

                <Controller
                  name="phone"
                  control={organizationForm.control}
                  render={({ field }) => (
                    <PhoneInput
                      label="Contact Number"
                      placeholder="Enter contact number"
                      error={organizationForm.formState.errors.phone?.message}
                      defaultCountry="jp"
                      value={field.value}
                      onChange={field.onChange}
                    />
                  )}
                />

                <Input
                  label="Address"
                  placeholder="Enter address"
                  error={organizationForm.formState.errors.orgAddress?.message}
                  {...organizationForm.register("orgAddress")}
                />

                <Input
                  label={
                    <>
                      Max Users <span className="text-red-500">*</span>
                    </>
                  }
                  type="text"
                  placeholder="Enter max users"
                  error={
                    organizationForm.formState.errors.numberOfUsers?.message
                  }
                  onKeyDown={(e) => {
                    // Only allow numbers and control keys (backspace, delete, arrow keys, tab)
                    if (
                      !/[0-9]/.test(e.key) &&
                      ![
                        "Backspace",
                        "Delete",
                        "ArrowLeft",
                        "ArrowRight",
                        "Tab",
                      ].includes(e.key)
                    ) {
                      e.preventDefault();
                    }
                  }}
                  {...organizationForm.register("numberOfUsers", {
                    required: "Max Users is required",
                    validate: (value) => {
                      // Check if value is empty or whitespace
                      if (!value || value.trim() === "") {
                        return "Max Users is required";
                      }
                      // Check if value contains only digits
                      if (!/^\d+$/.test(value)) {
                        return "Please enter only numbers";
                      }
                      // Convert to number and check if it's an integer
                      const numValue = parseInt(value, 10);
                      if (!Number.isInteger(numValue)) {
                        return "Please enter a valid integer";
                      }
                      // Check minimum value
                      if (numValue < 1) {
                        return "Max Users must be at least 1";
                      }
                      return true;
                    },
                  })}
                />
                {/* Modules Selection */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-3">
                    Select Modules <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="hidden"
                    {...organizationForm.register("modules", moduleValidation)}
                  />
                  <div className="grid grid-cols-2 gap-4">
                    <div className="flex items-center space-x-3">
                      <Checkbox.Root
                        id="organization-data-upload"
                        checked={organizationForm.watch("modules.dataUpload")}
                        onCheckedChange={handleOrganizationModuleChange(
                          "dataUpload"
                        )}
                        className="w-5 h-5 bg-white border-2 border-gray-300 rounded flex items-center justify-center hover:border-[#E83F24] focus:outline-none data-[state=checked]:bg-[#E83F24] data-[state=checked]:border-[#E83F24]"
                      >
                        <Checkbox.Indicator>
                          <Check className="w-4 h-4 text-white" />
                        </Checkbox.Indicator>
                      </Checkbox.Root>
                      <label
                        htmlFor="organization-data-upload"
                        className="text-sm text-gray-700 cursor-pointer"
                      >
                        Data Upload
                      </label>
                    </div>

                    <div className="flex items-center space-x-3">
                      <Checkbox.Root
                        id="organization-pre-processing"
                        checked={organizationForm.watch(
                          "modules.preProcessing"
                        )}
                        onCheckedChange={handleOrganizationModuleChange(
                          "preProcessing"
                        )}
                        className="w-5 h-5 bg-white border-2 border-gray-300 rounded flex items-center justify-center hover:border-[#E83F24] focus:outline-none data-[state=checked]:bg-[#E83F24] data-[state=checked]:border-[#E83F24]"
                      >
                        <Checkbox.Indicator>
                          <Check className="w-4 h-4 text-white" />
                        </Checkbox.Indicator>
                      </Checkbox.Root>
                      <label
                        htmlFor="organization-pre-processing"
                        className="text-sm text-gray-700 cursor-pointer"
                      >
                        Processed
                      </label>
                    </div>

                    <div className="flex items-center space-x-3">
                      <Checkbox.Root
                        id="organization-analysis"
                        checked={organizationForm.watch("modules.analysis")}
                        onCheckedChange={handleOrganizationModuleChange(
                          "analysis"
                        )}
                        className="w-5 h-5 bg-white border-2 border-gray-300 rounded flex items-center justify-center hover:border-[#E83F24] focus:outline-none data-[state=checked]:bg-[#E83F24] data-[state=checked]:border-[#E83F24]"
                      >
                        <Checkbox.Indicator>
                          <Check className="w-4 h-4 text-white" />
                        </Checkbox.Indicator>
                      </Checkbox.Root>
                      <label
                        htmlFor="organization-analysis"
                        className="text-sm text-gray-700 cursor-pointer"
                      >
                        Analysis
                      </label>
                    </div>

                    <div className="flex items-center space-x-3">
                      <Checkbox.Root
                        id="organization-query"
                        checked={organizationForm.watch("modules.query")}
                        onCheckedChange={handleOrganizationModuleChange(
                          "query"
                        )}
                        className="w-5 h-5 bg-white border-2 border-gray-300 rounded flex items-center justify-center hover:border-[#E83F24] focus:outline-none data-[state=checked]:bg-[#E83F24] data-[state=checked]:border-[#E83F24]"
                      >
                        <Checkbox.Indicator>
                          <Check className="w-4 h-4 text-white" />
                        </Checkbox.Indicator>
                      </Checkbox.Root>
                      <label
                        htmlFor="organization-query"
                        className="text-sm text-gray-700 cursor-pointer"
                      >
                        Query Window
                      </label>
                    </div>
                  </div>
                  {organizationForm.formState.errors.modules && (
                    <p className="mt-2 text-xs text-red-600">
                      {organizationForm.formState.errors.modules.message}
                    </p>
                  )}
                </div>
                <Input
                  label={
                    <>
                      Password <span className="text-red-500">*</span>
                    </>
                  }
                  type="password"
                  placeholder="Enter password"
                  error={organizationForm.formState.errors.password?.message}
                  helperText="Must be at least 8 characters with uppercase, lowercase, and number"
                  {...organizationForm.register("password", passwordValidation)}
                />

                <Input
                  label={
                    <>
                      Confirm Password <span className="text-red-500">*</span>
                    </>
                  }
                  type="password"
                  placeholder="Confirm password"
                  error={
                    organizationForm.formState.errors.confirmPassword?.message
                  }
                  {...organizationForm.register(
                    "confirmPassword",
                    confirmPasswordValidation(
                      organizationForm.watch("password")
                    )
                  )}
                />

                {/* Terms and Conditions */}
                <div>
                  <div className="flex items-start space-x-3">
                    <Checkbox.Root
                      id="organization-accept-terms"
                      checked={organizationForm.watch("acceptTerms")}
                      onCheckedChange={(checked) =>
                        organizationForm.setValue("acceptTerms", checked)
                      }
                      className="w-5 h-5 mt-0.5 bg-white border-2 border-gray-300 rounded flex items-center justify-center hover:border-[#E83F24] focus:outline-none data-[state=checked]:bg-[#E83F24] data-[state=checked]:border-[#E83F24]"
                    >
                      <Checkbox.Indicator>
                        <Check className="w-4 h-4 text-white" />
                      </Checkbox.Indicator>
                    </Checkbox.Root>
                    <label
                      htmlFor="organization-accept-terms"
                      className="text-sm text-gray-700 cursor-pointer flex-1 font-semibold"
                    >
                      Accept terms and condition
                    </label>
                  </div>
                  <p className="text-sm text-gray-600 pl-8">
                    By creating an account, you agree to our{" "}
                    <button
                      type="button"
                      onClick={() => setTermsDialogOpen(true)}
                      className="text-[#E83F24] hover:underline font-medium focus:outline-none"
                    >
                      Terms & Conditions
                    </button>
                    .
                  </p>
                  <input
                    type="hidden"
                    {...organizationForm.register("acceptTerms", {
                      required: "You must accept the terms and conditions",
                    })}
                  />
                  {organizationForm.formState.errors.acceptTerms && (
                    <p className="text-xs text-red-600 pl-8">
                      {organizationForm.formState.errors.acceptTerms.message}
                    </p>
                  )}
                </div>

                <div className="pt-4">
                  <Button type="submit" variant="primary" size="lg" fullWidth>
                    Submit
                  </Button>
                </div>
              </form>
            </Tabs.Content>
          </Tabs.Root>

          {/* Login Link */}
          <div className="mt-6 text-center">
            <p className="text-sm text-gray-600">
              Already have an account?{" "}
              <Link
                to="/login"
                className="text-[#E83F24] font-medium hover:text-[#d63820] transition-colors"
              >
                Sign In
              </Link>
            </p>
          </div>
        </div>
      </div>

      {/* Terms and Conditions Dialog */}
      <TermsAndConditionsDialog
        open={termsDialogOpen}
        onOpenChange={setTermsDialogOpen}
      />
    </div>
  );
};

export default UserRegistration;
