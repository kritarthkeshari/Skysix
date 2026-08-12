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

interface Subscriber {
  id: string;
  email: string;
  subscribedAt: string;
}

export default function AdminContactPage() {
  const [enquiries, setEnquiries] = useState<Enquiry[]>([]);
  const [subscribers, setSubscribers] = useState<Subscriber[]>([]);

  async function load() {
    const [enquiryData, subscriberData] = await Promise.all([
      apiFetch<{ enquiries: Enquiry[] }>("/api/contact"),
      apiFetch<{ subscribers: Subscriber[] }>("/api/newsletter"),
    ]);
    setEnquiries(enquiryData.enquiries);
    setSubscribers(subscriberData.subscribers);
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

      <h2 className="text-xl font-medium text-gray-800 mt-10 mb-4">
        Newsletter Subscribers <span className="text-gray-400 text-sm font-normal">({subscribers.length})</span>
      </h2>
      <div className="bg-white rounded-2xl shadow-sm overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-gray-400 text-xs">
              <th className="px-6 py-3 font-medium">Email</th>
              <th className="px-6 py-3 font-medium">Subscribed</th>
            </tr>
          </thead>
          <tbody>
            {subscribers.map((s) => (
              <tr key={s.id} className="border-t border-gray-50">
                <td className="px-6 py-3 text-gray-700">{s.email}</td>
                <td className="px-6 py-3 text-gray-500">{new Date(s.subscribedAt).toLocaleDateString("en-IN")}</td>
              </tr>
            ))}
            {subscribers.length === 0 && (
              <tr>
                <td colSpan={2} className="px-6 py-8 text-center text-gray-400">
                  No subscribers yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
