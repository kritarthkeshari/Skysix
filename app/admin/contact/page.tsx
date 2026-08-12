"use client";

import { useEffect, useState } from "react";
import { Trash2 } from "lucide-react";
import { apiFetch } from "@/lib/api/client";

interface Enquiry {
  id: string;
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  status: string;
  createdAt: string;
}

export default function AdminContactPage() {
  const [enquiries, setEnquiries] = useState<Enquiry[]>([]);

  async function load() {
    const data = await apiFetch<{ enquiries: Enquiry[] }>("/api/contact");
    setEnquiries(data.enquiries);
  }

  useEffect(() => {
    /* eslint-disable-next-line react-hooks/set-state-in-effect -- initial data fetch on mount */
    load();
  }, []);

  async function markRead(id: string) {
    await apiFetch(`/api/contact/${id}`, { method: "PATCH" });
    load();
  }

  async function remove(id: string) {
    if (!confirm("Delete this enquiry?")) return;
    await apiFetch(`/api/contact/${id}`, { method: "DELETE" });
    load();
  }

  return (
    <div>
      <h1 className="text-2xl font-medium text-gray-800 mb-6">Contact Enquiries</h1>

      <div className="flex flex-col gap-4">
        {enquiries.map((e) => (
          <div
            key={e.id}
            className={`bg-white rounded-2xl shadow-sm p-5 ${e.status === "new" ? "ring-2 ring-[#3b82f6]/20" : ""}`}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-sm font-medium text-gray-800">
                  {e.subject}
                  {e.status === "new" && (
                    <span className="ml-2 text-[10px] font-medium text-[#1b5cb8] bg-blue-50 px-2 py-0.5 rounded-full align-middle">
                      New
                    </span>
                  )}
                </p>
                <p className="text-xs text-gray-400 mt-0.5">
                  {e.name} · {e.email} {e.phone && `· ${e.phone}`}
                </p>
                <p className="text-sm text-gray-600 mt-2">{e.message}</p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {e.status === "new" && (
                  <button
                    type="button"
                    onClick={() => markRead(e.id)}
                    className="text-xs font-medium text-[#1b5cb8] hover:text-[#3b82f6]"
                  >
                    Mark read
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => remove(e.id)}
                  aria-label="Delete enquiry"
                  className="text-gray-400 hover:text-red-500"
                >
                  <Trash2 size={16} strokeWidth={1.75} />
                </button>
              </div>
            </div>
          </div>
        ))}
        {enquiries.length === 0 && <p className="text-gray-400 text-sm text-center py-8">No enquiries yet.</p>}
      </div>
    </div>
  );
}
