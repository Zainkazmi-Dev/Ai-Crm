"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import axios from "axios";
import toast from "react-hot-toast";
import Loading from "./Loading";
import Integration from "./Integration";
import TeamCard from "./TeamCard"; // adjust import path if necessary

export default function OrganizationSettingsPage({
  user_id,
}: {
  user_id: string;
}) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<
    "settings" | "integrations" | "teams" | "analytics"
  >("settings");

  const [organization, setOrganization] = useState<any>(null);
  const [teams, setTeams] = useState<any[]>([]);
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    country: "",
    address: "",
    contactPhone: "",
    Number_of_Employees: "",
    website: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Fetch organization info
  const fetchOrganization = async () => {
    try {
      setLoading(true);
      const res = await axios.get("/api/organization");
      if (res?.data[0]) {
        setOrganization(res.data[0]);
        setFormData({
          name: res.data[0]?.name,
          description: res.data[0]?.description,
          country: res.data[0]?.country,
          address: res.data[0]?.address,
          contactPhone: res.data[0]?.contactPhone,
          Number_of_Employees: res.data[0]?.Number_of_Employees,
          website: res.data[0]?.website,
        });
      } else {
        toast.error("Failed to load organization data");
      }
    } catch (err) {
      setError("Failed to fetch organization data");
      toast.error("Failed to load organization data");
    } finally {
      setLoading(false);
    }
  };

  // Fetch teams list
  const fetchTeams = async () => {
    try {
      const res = await axios.get("/api/team?all=true&userId=" + user_id);
      if (res.data.success) {
        setTeams(res.data.teams || []);
      } else {
        toast.error("Failed to load teams");
      }
    } catch (err) {
      toast.error("Failed to fetch teams data");
    }
  };

  // Initial data fetch
  useEffect(() => {
    fetchOrganization();
  }, []);

  // Fetch teams when "teams" tab is active
  useEffect(() => {
    if (activeTab === "teams") {
      fetchTeams();
    }
  }, [activeTab]);

  // Handle form changes
  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Submit form to update organization
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const toastId = toast.loading("Saving changes...");
    setLoading(true);

    try {
      const res = await axios.patch(
        `/api/organization?id=${organization?._id}`,
        formData
      );
      toast.success("Organization updated successfully", { id: toastId });
      setOrganization(res.data);
    } catch (err: any) {
      toast.error(
        err?.response?.data?.error || "Failed to update organization",
        { id: toastId }
      );
      setError("Failed to update organization");
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <Loading />;
  if (error)
    return (
      <div className="flex items-center justify-center h-screen text-red-500">
        {error}
      </div>
    );

  return (
    <div className="min-h-screen px-4 py-10 sm:px-6 lg:px-8 bg-gray-200">
      {/* Top Header Section */}
      <div className="bg-white p-4 rounded-xl shadow mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <button
          onClick={() => router.back()}
          className="px-4 py-2 rounded bg-gray-500 text-white text-sm font-medium hover:bg-gray-600 transition"
        >
          Back
        </button>
        <div className="flex justify-center w-full">
          <h1 className="text-4xl font-extrabold text-gray-900 leading-tight">
            Organization Setup
          </h1>
        </div>
      </div>

      {/* Main Content Section */}
      <div className="bg-white p-6 rounded-xl shadow">
        {/* Tab Navigation */}
        <div className="mb-6 flex flex-wrap justify-center gap-4">
          {["settings", "integrations", "teams", "analytics"].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab as any)}
              className={`w-[200px] py-4 rounded-lg border text-center shadow-sm ${
                activeTab === tab
                  ? "border-blue-500 text-blue-600 font-semibold"
                  : "border-gray-200 text-gray-600 hover:border-gray-300 hover:text-gray-800"
              }`}
            >
              <div className="text-lg capitalize">{tab}</div>
              <div className="text-sm text-gray-400">Click to view</div>
            </button>
          ))}
        </div>

        {/* Tab Content */}
        {activeTab === "settings" && (
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Organization Name *
                </label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Address
                </label>
                <input
                  type="text"
                  name="address"
                  value={formData.address}
                  onChange={handleChange}
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700">
                  Description
                </label>
                <textarea
                  name="description"
                  rows={3}
                  value={formData.description}
                  onChange={handleChange}
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Contact Phone *
                </label>
                <input
                  type="tel"
                  name="contactPhone"
                  value={formData.contactPhone}
                  onChange={handleChange}
                  required
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Number of Employees *
                </label>
                <select
                  name="Number_of_Employees"
                  value={formData.Number_of_Employees}
                  onChange={handleChange}
                  required
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="" disabled>
                    Select number of employees
                  </option>
                  <option value="1-10">1-10</option>
                  <option value="11-50">11-50</option>
                  <option value="51-200">51-200</option>
                  <option value="201-500">201-500</option>
                  <option value="501-1000">501-1000</option>
                  <option value="1000+">1000+</option>
                </select>
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700">
                  Website URL
                </label>
                <input
                  type="url"
                  name="website"
                  value={formData.website}
                  onChange={handleChange}
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
            </div>
            <div className="text-right">
              <button
                type="submit"
                disabled={loading}
                className={`inline-flex items-center px-6 py-3 rounded-md text-white bg-blue-600 hover:bg-blue-700 transition ${
                  loading ? "opacity-70 cursor-not-allowed" : ""
                }`}
              >
                {loading ? "Saving..." : "Save Changes"}
              </button>
            </div>
          </form>
        )}

        {activeTab === "integrations" && <Integration userId={user_id} />}

        {activeTab === "teams" && (
          <TeamCard
            teams={teams}
            userId={user_id}
            organization_id={organization?._id}
            mutate={fetchTeams}
            hideDashboardButton={true} // <-- add this prop to hide the button
          />
        )}

        {activeTab === "analytics" && (
          <div className="text-center py-6 text-gray-500">
            Analytics dashboard coming soon.
          </div>
        )}
      </div>
    </div>
  );
}
