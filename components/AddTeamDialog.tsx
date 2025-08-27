"use client";

import { Dialog, Transition } from "@headlessui/react";
import { Fragment, useState } from "react";
import toast from "react-hot-toast";
import { axiosInstance } from "@/lib/fetcher";
import { mutate } from "swr";

const permissionHierarchy = [
  { parent: "Dashboard & Reports", children: ["dashboard", "analytics"] },
  {
    parent: "Management",
    children: ["leads", "meetings", "teams", "tasks", "categories", "products"],
  },
  { parent: "Campaign", children: ["campaigns"] },
  { parent: "Integrations", children: ["forms"] },
  { parent: "AI", children: ["knowledge_base"] },
  { parent: "Settings", children: ["widget_snippet"] },
];

type AccessMap = Record<string, string[]>;

export default function AddTeamDialog({
  userId,
  organization_id,
  triggerButton = true,
}: {
  userId: string;
  organization_id: string;
  triggerButton?: boolean;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [teamName, setTeamName] = useState("");
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState(1);
  const [access, setAccess] = useState<AccessMap>({
    dashboard: [],
    leads: [],
    meetings: [],
    tasks: [],
    categories: [],
    products: [],
    forms: [],
    teams: [],
    analytics: [],
    campaigns: [],
    knowledge_base: [],
    widget_snippet: [],
  });

  const toggleParent = (parent: string, children: string[]) => {
    const allChecked = children.every((child) =>
      access[child]?.includes("Visible")
    );
    const updated: AccessMap = {};
    children.forEach((child) => {
      updated[child] = allChecked ? [] : ["Visible"];
    });
    setAccess((prev: AccessMap) => ({ ...prev, ...updated }));
  };

  const toggleChild = (child: string) => {
    setAccess((prev: AccessMap) => {
      const current = prev[child] || [];
      const updated = current.includes("Visible")
        ? current.filter((p) => p !== "Visible")
        : [...current, "Visible"];
      return { ...prev, [child]: updated };
    });
  };

  const resetAccess = () => {
    setAccess({
      dashboard: [],
      leads: [],
      meetings: [],
      tasks: [],
      categories: [],
      products: [],
      forms: [],
      teams: [],
      analytics: [],
      campaigns: [],
      knowledge_base: [],
      widget_snippet: [],
    });
  };

  const handleCreate = async () => {
    const trimmedName = teamName.trim();
    if (!trimmedName) {
      toast.error("Team name is required");
      return;
    }

    const toastId = toast.loading("Creating team...");
    setLoading(true);

    try {
      await axiosInstance.post("/api/team", {
        name: trimmedName,
        organization_id,
        teamAccess: access,
      });

      toast.success("Team created successfully", { id: toastId });
      mutate(`/api/team/user?id=${userId}`);
      setIsOpen(false);
      setStep(1);
      setTeamName("");
      resetAccess();
    } catch (err: any) {
      toast.error(err?.response?.data?.error || "Something went wrong", {
        id: toastId,
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {triggerButton && (
        <button
          onClick={() => setIsOpen(true)}
          className="bg-blue-600 text-white text-xs px-4 py-2 rounded-lg hover:bg-blue-700 transition"
        >
          + Add Team
        </button>
      )}

      <Transition show={isOpen} as={Fragment}>
        <Dialog
          open={isOpen}
          onClose={() => {
            setIsOpen(false);
            setStep(1);
            setTeamName("");
            resetAccess();
          }}
          className="relative z-50"
        >
          <div
            className="fixed inset-0 bg-black/20 backdrop-blur-sm"
            aria-hidden="true"
          />
          <Transition.Child
            as={Fragment}
            enter="ease-out duration-300"
            enterFrom="opacity-0 scale-95"
            enterTo="opacity-100 scale-100"
            leave="ease-in duration-200"
            leaveFrom="opacity-100 scale-100"
            leaveTo="opacity-0 scale-95"
          >
            <Dialog.Panel
              className={`fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-white p-6 z-[9999] rounded-xl shadow-md ${
                step === 1 ? "w-[500px] h-[200px]" : "w-[700px] h-[600px]"
              } transition-all duration-500 ease-in-out overflow-auto`}
            >
              <Dialog.Title className="text-lg font-semibold mb-4 text-gray-900">
                {step === 1 ? "Create New Team" : "Set Permissions"}
              </Dialog.Title>

              {step === 1 ? (
                <>
                  <input
                    type="text"
                    value={teamName}
                    onChange={(e) => setTeamName(e.target.value)}
                    placeholder="Team name"
                    className="border border-gray-300 p-2 w-full mb-4 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    disabled={loading}
                  />
                  <div className="flex justify-end">
                    <button
                      className="px-4 py-2 rounded bg-blue-600 text-white text-sm hover:bg-blue-700 transition disabled:opacity-50"
                      disabled={!teamName.trim()}
                      onClick={() => setStep(2)}
                    >
                      Continue
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <div className="border border-gray-200 rounded-md p-4">
                    <div className="grid grid-cols-2 font-semibold text-gray-600 mb-2">
                      <div>Fields</div>
                      <div className="text-right">Visible</div>
                    </div>
                    {permissionHierarchy.map(({ parent, children }) => (
                      <div key={parent} className="mb-4">
                        <div className="flex items-center justify-between font-medium text-blue-600">
                          <span>{parent}</span>
                          <input
                            type="checkbox"
                            checked={children.every((c) =>
                              access[c]?.includes("Visible")
                            )}
                            onChange={() => toggleParent(parent, children)}
                            className="w-4 h-4"
                          />
                        </div>
                        <div className="ml-4 mt-2 space-y-1">
                          {children.map((child) => (
                            <div
                              key={child}
                              className="flex items-center justify-between"
                            >
                              <span className="text-sm text-gray-700">
                                {child}
                              </span>
                              <input
                                type="checkbox"
                                checked={access[child]?.includes("Visible")}
                                onChange={() => toggleChild(child)}
                                className="w-4 h-4"
                              />
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="flex justify-between mt-6">
                    <button
                      className="px-4 py-2 rounded bg-gray-200 text-sm text-gray-800 hover:bg-gray-300"
                      onClick={() => setStep(1)}
                      disabled={loading}
                    >
                      Back
                    </button>
                    <button
                      className="px-4 py-2 rounded bg-blue-600 text-sm text-white hover:bg-blue-700 disabled:opacity-50"
                      onClick={handleCreate}
                      disabled={loading}
                    >
                      {loading ? "Creating..." : "Create Team"}
                    </button>
                  </div>
                </>
              )}
            </Dialog.Panel>
          </Transition.Child>
        </Dialog>
      </Transition>
    </>
  );
}
