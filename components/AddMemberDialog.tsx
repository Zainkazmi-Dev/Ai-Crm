"use client";

import { Dialog, Transition } from "@headlessui/react";
import { Fragment, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { axiosInstance, fetcher } from "@/lib/fetcher";
import useSWR from "swr";
import { FaEye, FaPen, FaEdit, FaTrash } from "react-icons/fa";

export default function AddMemberDialog({
  teamId,
  requesterId,
  mutate,
  page,
  onClose,
}: any) {
  const [email, setEmail] = useState("");
  const { data } = useSWR(`/api/team?id=${teamId}`, fetcher);
  const [teamAccess, setTeamAccess] = useState<any>(null);

  useEffect(() => {
    if (data?.team) {
      setTeamAccess(data?.team?.teamAccess);
    }
  }, [data]);

  const [role, setRole] = useState("agent");
  const [access, setAccess] = useState<any>({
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
  const [loading, setLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(true);

  const permissions = ["read", "write", "update", "delete"];

  const isAllChecked = (field: string) => {
    if (!access[field]) return false;
    return permissions.every((perm) => access[field].includes(perm));
  };

  const toggleAllForField = (field: string) => {
    setAccess((prevAccess: any) => {
      if (isAllChecked(field)) {
        return { ...prevAccess, [field]: [] };
      } else {
        return { ...prevAccess, [field]: [...permissions] };
      }
    });
  };

  const handleAccessChange = (field: string, value: string) => {
    setAccess((prevAccess: any) => {
      const currentPermissions = prevAccess[field] || [];
      if (currentPermissions.includes(value)) {
        const newPerms = currentPermissions.filter(
          (perm: string) => perm !== value
        );
        return { ...prevAccess, [field]: newPerms };
      } else {
        return { ...prevAccess, [field]: [...currentPermissions, value] };
      }
    });
  };

  const handleAdd = async () => {
    if (!email || !role) return;
    const toastId = toast.loading("Adding member...");
    setLoading(true);
    try {
      const response = await axiosInstance.put(`/api/team/user?id=${teamId}`, {
        requesterId,
        email,
        role,
        access,
      });
      toast.success(response?.data?.message || "Member added", { id: toastId });
      setEmail("");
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
      setRole("agent");
      setIsOpen(false);
      page !== "team" ? mutate() : null;
      onClose?.();
    } catch (err: any) {
      toast.error(err?.response?.data?.error || "Failed to add", {
        id: toastId,
      });
      setEmail("");
      setRole("agent");
      setIsOpen(false);
      onClose?.();
    } finally {
      setLoading(false);
    }
  };

  return (
    <Transition appear show={isOpen} as={Fragment}>
      <Dialog
        as="div"
        className="relative z-50"
        onClose={() => {
          setIsOpen(false);
          onClose?.();
        }}
      >
        <div
          className="fixed inset-0 bg-black/30 backdrop-blur-sm"
          aria-hidden="true"
        />
        <div className="fixed inset-0 flex items-center justify-center p-4">
          <Transition.Child
            as={Fragment}
            enter="transition duration-300 ease-out"
            enterFrom="opacity-0 scale-95"
            enterTo="opacity-100 scale-100"
            leave="transition duration-200 ease-in"
            leaveFrom="opacity-100 scale-100"
            leaveTo="opacity-0 scale-95"
          >
            <Dialog.Panel className="bg-white p-8 rounded-xl w-full max-w-4xl shadow-xl max-h-[90vh] overflow-y-auto">
              <Dialog.Title className="text-2xl font-semibold mb-6 text-gray-900">
                Add Member
              </Dialog.Title>
              <input
                type="email"
                placeholder="User email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="border p-3 w-full mb-4 rounded text-sm border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                disabled={loading}
              />
              <select
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className="border p-3 w-full mb-6 rounded text-sm border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                disabled={loading}
              >
                <option value="manager">Manager</option>
                <option value="agent">Agent</option>
              </select>
              <div className="mb-6">
                <h3 className="font-semibold text-gray-900 mb-3 text-lg">
                  Access Permissions
                </h3>
                {teamAccess &&
                  Object.keys(access)
                    .filter((field) => teamAccess[field]?.includes("Visible"))
                    .map((field) => (
                      <div key={field} className="mb-6">
                        <div className="font-medium mb-2 capitalize">
                          {field}
                        </div>
                        <div className="flex flex-wrap gap-3 justify-between">
                          {/* All checkbox label */}
                          <label
                            className={`flex items-center cursor-pointer select-none rounded-md border px-4 py-2 flex-1
                              ${
                                isAllChecked(field)
                                  ? "border-blue-600 bg-blue-50"
                                  : "border-gray-300 hover:border-blue-400 hover:bg-blue-50"
                              }
                            `}
                            title={`Toggle all permissions for ${field}`}
                            onClick={() => toggleAllForField(field)}
                          >
                            <span className="font-semibold text-blue-700 ml-1 select-none">
                              All
                            </span>
                          </label>

                          {/* Individual permissions labels */}
                          {permissions.map((perm) => (
                            <label
                              key={perm}
                              className={`flex items-center cursor-pointer select-none rounded-md border px-4 py-2 flex-1
                                ${
                                  access[field]?.includes(perm)
                                    ? "border-blue-600 bg-blue-50"
                                    : "border-gray-300 hover:border-blue-400 hover:bg-blue-50"
                                }
                              `}
                              onClick={() => handleAccessChange(field, perm)}
                            >
                              <span className="flex items-center space-x-1 ml-1 select-none">
                                {perm === "read" && (
                                  <FaEye className="text-gray-600" />
                                )}
                                {perm === "write" && (
                                  <FaPen className="text-gray-600" />
                                )}
                                {perm === "update" && (
                                  <FaEdit className="text-gray-600" />
                                )}
                                {perm === "delete" && (
                                  <FaTrash className="text-gray-600" />
                                )}
                                <span className="capitalize">{perm}</span>
                              </span>
                            </label>
                          ))}
                        </div>
                      </div>
                    ))}
              </div>
              <div className="flex justify-end space-x-4">
                <button
                  onClick={() => {
                    setIsOpen(false);
                    onClose?.();
                  }}
                  className="px-6 py-3 bg-gray-200 rounded text-sm text-gray-800 hover:bg-gray-300 transition"
                  disabled={loading}
                >
                  Cancel
                </button>
                <button
                  onClick={handleAdd}
                  className="px-6 py-3 bg-blue-600 text-white rounded text-sm hover:bg-blue-700 transition"
                  disabled={loading}
                >
                  {loading ? "Adding..." : "Add"}
                </button>
              </div>
            </Dialog.Panel>
          </Transition.Child>
        </div>
      </Dialog>
    </Transition>
  );
}
