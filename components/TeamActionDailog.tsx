"use client";

import { Dialog, Transition } from "@headlessui/react";
import { Fragment, useState, useEffect } from "react";
import toast from "react-hot-toast";
import { axiosInstance } from "@/lib/fetcher";

interface TeamActionDialogProps {
  team: any;
  teamId: string;
  requesterId: string;
  mutate?: () => void;
  isOpen: boolean;
  onClose: () => void;
}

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

export default function TeamActionDialog({
  team,
  teamId,
  requesterId,
  mutate,
  isOpen,
  onClose,
}: TeamActionDialogProps) {
  const [name, setName] = useState("");
  const [access, setAccess] = useState<any>({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (team) {
      setName(team.name || "");
      setAccess(team.teamAccess || {});
    }
  }, [team]);

  const toggleParent = (children: string[]) => {
    const allChecked = children.every((child) =>
      access[child]?.includes("Visible")
    );
    const updated: any = {};
    children.forEach((child) => {
      updated[child] = allChecked ? [] : ["Visible"];
    });
    setAccess((prev: Record<string, string[]>) => ({ ...prev, ...updated }));
  };

  const toggleChild = (child: string) => {
    setAccess((prev: Record<string, string[]>) => {
      const current = prev[child] || [];
      const updated = current.includes("Visible")
        ? current.filter((p: string) => p !== "Visible")
        : [...current, "Visible"];
      return { ...prev, [child]: updated };
    });
  };

  const handleUpdate = async () => {
    if (!name.trim()) return toast.error("Team name is required");

    const toastId = toast.loading("Updating team...");
    setLoading(true);

    try {
      await axiosInstance.put(`/api/team`, {
        requesterId,
        teamId,
        name,
        access,
      });

      toast.success("Team updated successfully", { id: toastId });
      mutate?.();
      onClose();
    } catch (err: any) {
      toast.error(err?.response?.data?.error || "Update failed", {
        id: toastId,
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Transition show={isOpen} as={Fragment}>
      <Dialog as="div" className="relative z-50" onClose={onClose}>
        <div
          className="fixed inset-0 bg-black/30 backdrop-blur-sm"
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
          <Dialog.Panel className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-white p-6 z-[9999] rounded-xl shadow-md w-[700px] max-h-[80vh] overflow-y-auto">
            <Dialog.Title className="text-lg font-semibold mb-4 text-gray-900">
              Update Team & Permissions
            </Dialog.Title>

            <input
              type="text"
              value={name ?? ""}
              onChange={(e) => setName(e.target.value)}
              placeholder="Team name"
              className="border border-gray-300 p-2 w-full mb-6 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              disabled={loading}
            />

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
                      onChange={() => toggleParent(children)}
                      className="w-4 h-4"
                    />
                  </div>
                  <div className="ml-4 mt-2 space-y-1">
                    {children.map((child) => (
                      <div
                        key={child}
                        className="flex items-center justify-between"
                      >
                        <span className="text-sm text-gray-700 capitalize">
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

            <div className="flex justify-end gap-2 mt-6">
              <button
                onClick={onClose}
                className="px-4 py-2 bg-gray-200 rounded text-sm"
                disabled={loading}
              >
                Cancel
              </button>
              <button
                onClick={handleUpdate}
                className="px-4 py-2 bg-blue-600 text-white rounded text-sm"
                disabled={loading}
              >
                {loading ? "Updating..." : "Update"}
              </button>
            </div>
          </Dialog.Panel>
        </Transition.Child>
      </Dialog>
    </Transition>
  );
}
