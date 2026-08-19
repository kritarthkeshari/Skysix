"use client";

import { useEffect, useState } from "react";
import { Search, Trash2 } from "lucide-react";
import { apiFetch } from "@/lib/api/client";
import { useConfirm } from "@/components/admin/ConfirmProvider";
import Pagination from "@/components/admin/Pagination";

const ENQUIRY_PAGE_SIZE = 10;
const SUBSCRIBER_PAGE_SIZE = 20;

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
  const [enquirySearch, setEnquirySearch] = useState("");
  const [enquiryPage, setEnquiryPage] = useState(1);
  const [enquiryTotal, setEnquiryTotal] = useState(0);

  const [subscribers, setSubscribers] = useState<Subscriber[]>([]);
  const [subscriberSearch, setSubscriberSearch] = useState("");
  const [subscriberPage, setSubscriberPage] = useState(1);
  const [subscriberTotal, setSubscriberTotal] = useState(0);

  const confirm = useConfirm();

  async function loadEnquiries(page: number, search: string) {
    const data = await apiFetch<{ enquiries: Enquiry[]; total: number }>(
      `/api/contact?search=${encodeURIComponent(search)}&page=${page}&pageSize=${ENQUIRY_PAGE_SIZE}`
    );
    setEnquiries(data.enquiries);
    setEnquiryTotal(data.total);
  }

  async function loadSubscribers(page: number, search: string) {
    const data = await apiFetch<{ subscribers: Subscriber[]; total: number }>(
      `/api/newsletter?search=${encodeURIComponent(search)}&page=${page}&pageSize=${SUBSCRIBER_PAGE_SIZE}`
    );
    setSubscribers(data.subscribers);
    setSubscriberTotal(data.total);
  }

  useEffect(() => {
    /* eslint-disable-next-line react-hooks/set-state-in-effect -- data fetch keyed by search */
    setEnquiryPage(1);

    loadEnquiries(1, enquirySearch);
  }, [enquirySearch]);

  useEffect(() => {
    if (enquiryPage === 1) return; // already loaded by the search effect
    /* eslint-disable-next-line react-hooks/set-state-in-effect -- data fetch keyed by page */
    loadEnquiries(enquiryPage, enquirySearch);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enquiryPage]);

  useEffect(() => {
    /* eslint-disable-next-line react-hooks/set-state-in-effect -- data fetch keyed by search */
    setSubscriberPage(1);

    loadSubscribers(1, subscriberSearch);
  }, [subscriberSearch]);

  useEffect(() => {
    if (subscriberPage === 1) return; // already loaded by the search effect
    /* eslint-disable-next-line react-hooks/set-state-in-effect -- data fetch keyed by page */
    loadSubscribers(subscriberPage, subscriberSearch);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [subscriberPage]);

  async function markRead(id: string) {
    await apiFetch(`/api/contact/${id}`, { method: "PATCH" });
    loadEnquiries(enquiryPage, enquirySearch);
  }

  async function remove(id: string) {
    if (
      !(await confirm({ title: "Delete enquiry", message: "Delete this enquiry? This can't be undone.", danger: true }))
    )
      return;
    await apiFetch(`/api/contact/${id}`, { method: "DELETE" });
    loadEnquiries(enquiryPage, enquirySearch);
  }

  return (
    <div>
      <h1 className="text-2xl font-medium text-gray-800 mb-6">Contact Enquiries</h1>

      <div className="relative mb-4 max-w-sm">
        <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
        <input
          value={enquirySearch}
          onChange={(e) => setEnquirySearch(e.target.value)}
          placeholder="Search by name, email, or subject"
          className="w-full bg-white border border-gray-100 rounded-full pl-10 pr-4 py-2.5 text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#3b82f6]/30"
        />
      </div>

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
      <Pagination page={enquiryPage} pageSize={ENQUIRY_PAGE_SIZE} total={enquiryTotal} onPageChange={setEnquiryPage} />

      <h2 className="text-xl font-medium text-gray-800 mt-10 mb-4">
        Newsletter Subscribers <span className="text-gray-400 text-sm font-normal">({subscriberTotal})</span>
      </h2>

      <div className="relative mb-4 max-w-sm">
        <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
        <input
          value={subscriberSearch}
          onChange={(e) => setSubscriberSearch(e.target.value)}
          placeholder="Search by email"
          className="w-full bg-white border border-gray-100 rounded-full pl-10 pr-4 py-2.5 text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#3b82f6]/30"
        />
      </div>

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
      <Pagination
        page={subscriberPage}
        pageSize={SUBSCRIBER_PAGE_SIZE}
        total={subscriberTotal}
        onPageChange={setSubscriberPage}
      />
    </div>
  );
}
