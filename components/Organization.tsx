"use client";
import { useRouter } from "next/navigation";
import React, { useEffect, useState } from "react";
import toast from "react-hot-toast";

interface Props {
  user_id: string;
}

const OrganizationWizard = ({ user_id }: Props) => {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const totalSteps = 7;

  const [organizationData, setOrganizationData] = useState({
    name: "",
    description: "",
    address: "",
    contactPhone: "",
    country: "",
    website: "",
    Number_of_Employees: "",
  });

  const handleChange = (field: string, value: string) => {
    setOrganizationData((prev) => ({ ...prev, [field]: value }));
  };

  const handleNext = async () => {
    if (step < totalSteps) {
      const nextStep = step + 1;
      setStep(nextStep);
      window.history.pushState({ step: nextStep }, "");
    } else {
      // Final step: Submit to API
      const toastId = toast.loading("Creating organization...");
      try {
        const response = await fetch("/api/organization", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ...organizationData, userId: user_id }),
        });

        const data = await response.json();

        if (response.ok) {
          toast.success("Organization created successfully!", { id: toastId });
          router.push("/integrations");
        } else {
          toast.error(data.error || "Failed to create organization", {
            id: toastId,
          });
        }
      } catch (error) {
        toast.error("Something went wrong. Please try again.", { id: toastId });
      }
    }
  };

  useEffect(() => {
    if (window.history.state?.step !== step) {
      window.history.pushState({ step }, "");
    }

    const handlePopState = (event: PopStateEvent) => {
      if (event.state?.step) {
        setStep(event.state.step);
      }
    };

    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, [step]);

  const renderStep = () => {
    switch (step) {
      case 1:
        return (
          <input
            type="text"
            placeholder="Organization Name"
            value={organizationData.name}
            onChange={(e) => handleChange("name", e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
          />
        );
      case 2:
        return (
          <textarea
            placeholder="Description"
            rows={3}
            value={organizationData.description}
            onChange={(e) => handleChange("description", e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm resize-none"
          />
        );
      case 3:
        return (
          <input
            type="text"
            placeholder="Address"
            value={organizationData.address}
            onChange={(e) => handleChange("address", e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
          />
        );
      case 4:
        return (
          <input
            type="tel"
            inputMode="numeric"
            placeholder="Phone Number"
            value={organizationData.contactPhone}
            onChange={(e) => {
              const value = e.target.value;
              if (/^\d*$/.test(value)) {
                handleChange("contactPhone", value);
              }
            }}
            className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
          />
        );
      case 5:
        return (
          <input
            type="url"
            placeholder="Website URL"
            value={organizationData.website}
            onChange={(e) => handleChange("website", e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
          />
        );
      case 6:
        return (
          <input
            type="text"
            placeholder="Country"
            value={organizationData.country}
            onChange={(e) => handleChange("country", e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
          />
        );
      case 7:
        return (
          <div className="grid grid-cols-2 gap-3">
            {["1-10", "11-50", "51-200", "201-500", "501-1000", "1000+"].map(
              (opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => handleChange("Number_of_Employees", opt)}
                  className={`px-4 py-2 border rounded-md text-sm transition-all ${
                    organizationData.Number_of_Employees === opt
                      ? "bg-blue-600 text-white border-blue-600"
                      : "bg-white text-gray-700 border-gray-300 hover:bg-gray-50"
                  }`}
                >
                  {opt}
                </button>
              )
            )}
          </div>
        );
    }
  };

  const getStepTitle = () => {
    switch (step) {
      case 1:
        return "What's the name of your organization?";
      case 2:
        return "What does your organization do?";
      case 3:
        return "Where is your organization located?";
      case 4:
        return "Phone number to reach you?";
      case 5:
        return "Website URL (optional)";
      case 6:
        return "What country is your org based in?";
      case 7:
        return "How many employees work there?";
      default:
        return "";
    }
  };

  const isStepValid = () => {
    const {
      name,
      description,
      address,
      contactPhone,
      website,
      country,
      Number_of_Employees,
    } = organizationData;
    switch (step) {
      case 1:
        return name.trim() !== "";
      case 2:
        return description.trim() !== "";
      case 3:
        return address.trim() !== "";
      case 4:
        return contactPhone.trim() !== "";
      case 5:
        return website.trim() !== "";
      case 6:
        return country.trim() !== "";
      case 7:
        return Number_of_Employees.trim() !== "";
      default:
        return false;
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#eaf1fb] to-[#f6f9ff] px-4">
      <div className="w-full max-w-md bg-white rounded-xl shadow-lg px-8 py-10 space-y-6 text-center">
        <h2 className="text-xl font-semibold text-gray-800">
          {getStepTitle()}
        </h2>
        <p className="text-sm text-gray-500 mb-4">
          Answer a few quick questions to personalize your experience.
        </p>

        <div className="transition-all">{renderStep()}</div>

        <div className="flex items-center justify-between mt-6 gap-4">
          <div className="flex-1 h-2 bg-gray-200 rounded-full">
            <div
              className="h-full bg-blue-500 rounded-full transition-all duration-300"
              style={{ width: `${(step / totalSteps) * 100}%` }}
            />
          </div>

          <button
            onClick={handleNext}
            disabled={!isStepValid()}
            className="px-5 py-2 text-sm bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50 whitespace-nowrap"
          >
            {step === totalSteps ? "Finish" : "Continue"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default OrganizationWizard;
