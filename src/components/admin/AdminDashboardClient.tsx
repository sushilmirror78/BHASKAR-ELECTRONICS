"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import {
  LayoutDashboard,
  MessageSquare,
  Wrench,
  Settings,
  LogOut,
  Search,
  Trash2,
  Eye,
  Plus,
  Pencil,
  X,
  Upload,
  Menu,
  ExternalLink,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Phone,
  MessageCircle,
  Save,
} from "lucide-react";
import { INQUIRY_STATUSES, type InquiryStatus, buildTelUrl, buildWhatsAppUrl } from "@/lib/constants";
import { AVAILABLE_ICONS, ServiceIcon } from "@/components/ServiceIcon";
import { BrandLogo } from "@/components/BrandLogo";
import type { PublicSiteSettings } from "@/lib/data";

type Tab = "overview" | "inquiries" | "services" | "settings";

interface Stats {
  totalInquiries: number;
  newCount: number;
  contactedCount: number;
  inProgressCount: number;
  completedCount: number;
  cancelledCount: number;
  totalServices: number;
  activeServices: number;
}

interface InquiryRow {
  id: string;
  customerName: string;
  mobileNumber: string;
  email: string;
  tvBrand: string;
  tvModel: string;
  problemDescription: string;
  status: InquiryStatus;
  adminNotes: string;
  createdAt: string;
}

interface ServiceRow {
  id: string;
  slug: string;
  title: string;
  shortDescription: string;
  detailedDescription: string;
  icon: string;
  imageUrl: string;
  commonProblems: string[];
  order: number;
  isActive: boolean;
}

const STATUS_BADGE: Record<InquiryStatus, string> = {
  New: "bg-red-100 text-red-800 border-red-200",
  Contacted: "bg-blue-100 text-blue-800 border-blue-200",
  "In Progress": "bg-amber-100 text-amber-800 border-amber-200",
  Completed: "bg-emerald-100 text-emerald-800 border-emerald-200",
  Cancelled: "bg-neutral-100 text-neutral-600 border-neutral-200",
};

const EMPTY_SERVICE_FORM = {
  id: "",
  title: "",
  slug: "",
  shortDescription: "",
  detailedDescription: "",
  icon: "Tv",
  imageUrl: "/images/hero-tv-repair.jpg",
  commonProblemsText: "",
  order: 11,
  isActive: true,
};

export function AdminDashboardClient({
  adminUser,
}: {
  adminUser: { name: string; email: string };
}) {
  const router = useRouter();
  const [tab, setTab] = useState<Tab>("overview");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [stats, setStats] = useState<Stats | null>(null);
  const [inquiries, setInquiries] = useState<InquiryRow[]>([]);
  const [services, setServices] = useState<ServiceRow[]>([]);
  const [settingsForm, setSettingsForm] = useState<PublicSiteSettings | null>(null);

  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  // Inquiry filters & detail modal
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("All");
  const [selectedInquiry, setSelectedInquiry] = useState<InquiryRow | null>(null);
  const [editStatus, setEditStatus] = useState<InquiryStatus>("New");
  const [editNotes, setEditNotes] = useState("");
  const [savingInquiry, setSavingInquiry] = useState(false);

  // Service modal
  const [serviceModalOpen, setServiceModalOpen] = useState(false);
  const [serviceForm, setServiceForm] = useState(EMPTY_SERVICE_FORM);
  const [savingService, setSavingService] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);

  // Settings save
  const [savingSettings, setSavingSettings] = useState(false);

  const showToast = useCallback((type: "ok" | "err", text: string) => {
    setToast({ type, text });
    setTimeout(() => setToast(null), 4000);
  }, []);

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [statsRes, inqRes, svcRes, setRes] = await Promise.all([
        fetch("/api/admin/stats"),
        fetch("/api/inquiries"),
        fetch("/api/services?all=true"),
        fetch("/api/settings"),
      ]);

      if (statsRes.status === 401 || inqRes.status === 401) {
        router.push("/admin/login");
        return;
      }

      if (statsRes.ok) {
        const d = await statsRes.json();
        setStats(d.stats);
      }
      if (inqRes.ok) {
        const d = await inqRes.json();
        setInquiries(d.inquiries || []);
      }
      if (svcRes.ok) {
        const d = await svcRes.json();
        setServices(d.services || []);
      }
      if (setRes.ok) {
        const d = await setRes.json();
        setSettingsForm(d.settings);
      }
    } catch {
      showToast("err", "Failed to load dashboard data.");
    } finally {
      setLoading(false);
    }
  }, [router, showToast]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  async function handleLogout() {
    await fetch("/api/admin/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  }

  function openInquiryDetail(row: InquiryRow) {
    setSelectedInquiry(row);
    setEditStatus(row.status);
    setEditNotes(row.adminNotes || "");
  }

  async function handleSaveInquiry() {
    if (!selectedInquiry) return;
    setSavingInquiry(true);
    try {
      const res = await fetch(`/api/inquiries/${selectedInquiry.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: editStatus, adminNotes: editNotes }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast("err", data.error || "Could not update inquiry.");
        return;
      }
      setSelectedInquiry(data.inquiry);
      await loadAll();
      showToast("ok", "Inquiry updated.");
    } catch {
      showToast("err", "Network error updating inquiry.");
    } finally {
      setSavingInquiry(false);
    }
  }

  async function handleDeleteInquiry(id: string) {
    if (!window.confirm("Delete this customer inquiry permanently?")) return;
    try {
      const res = await fetch(`/api/inquiries/${id}`, { method: "DELETE" });
      if (!res.ok) {
        showToast("err", "Failed to delete inquiry.");
        return;
      }
      if (selectedInquiry?.id === id) setSelectedInquiry(null);
      await loadAll();
      showToast("ok", "Inquiry deleted.");
    } catch {
      showToast("err", "Network error deleting inquiry.");
    }
  }

  function openNewServiceModal() {
    setServiceForm({
      ...EMPTY_SERVICE_FORM,
      order: services.length + 1,
    });
    setServiceModalOpen(true);
  }

  function openEditServiceModal(svc: ServiceRow) {
    setServiceForm({
      id: svc.id,
      title: svc.title,
      slug: svc.slug,
      shortDescription: svc.shortDescription,
      detailedDescription: svc.detailedDescription,
      icon: svc.icon,
      imageUrl: svc.imageUrl,
      commonProblemsText: (svc.commonProblems || []).join("\n"),
      order: svc.order,
      isActive: svc.isActive,
    });
    setServiceModalOpen(true);
  }

  async function handleImageUpload(file: File) {
    setUploadingImage(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) {
        showToast("err", data.error || "Image upload failed.");
        return;
      }
      setServiceForm((prev) => ({ ...prev, imageUrl: data.url }));
      showToast("ok", "Image uploaded.");
    } catch {
      showToast("err", "Upload failed.");
    } finally {
      setUploadingImage(false);
    }
  }

  async function handleSaveService(e: React.FormEvent) {
    e.preventDefault();
    setSavingService(true);
    try {
      const payload = {
        title: serviceForm.title,
        slug: serviceForm.slug || undefined,
        shortDescription: serviceForm.shortDescription,
        detailedDescription: serviceForm.detailedDescription,
        icon: serviceForm.icon,
        imageUrl: serviceForm.imageUrl,
        commonProblems: serviceForm.commonProblemsText
          .split("\n")
          .map((s) => s.trim())
          .filter(Boolean),
        order: Number(serviceForm.order) || 10,
        isActive: serviceForm.isActive,
      };
      const isEdit = Boolean(serviceForm.id);
      const url = isEdit ? `/api/services/${serviceForm.id}` : "/api/services";
      const res = await fetch(url, {
        method: isEdit ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast("err", data.error || "Could not save service.");
        return;
      }
      setServiceModalOpen(false);
      await loadAll();
      showToast("ok", isEdit ? "Service updated." : "Service created.");
    } catch {
      showToast("err", "Network error saving service.");
    } finally {
      setSavingService(false);
    }
  }

  async function handleDeleteService(id: string) {
    if (!window.confirm("Delete this service? This cannot be undone.")) return;
    try {
      const res = await fetch(`/api/services/${id}`, { method: "DELETE" });
      if (!res.ok) {
        showToast("err", "Failed to delete service.");
        return;
      }
      await loadAll();
      showToast("ok", "Service deleted.");
    } catch {
      showToast("err", "Network error deleting service.");
    }
  }

  async function handleSaveSettings(e: React.FormEvent) {
    e.preventDefault();
    if (!settingsForm) return;
    setSavingSettings(true);
    try {
      const res = await fetch("/api/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settingsForm),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast("err", data.error || "Failed to update settings.");
        return;
      }
      showToast("ok", "Business settings & website content updated.");
    } catch {
      showToast("err", "Network error saving settings.");
    } finally {
      setSavingSettings(false);
    }
  }

  const filteredInquiries = inquiries.filter((row) => {
    const matchesStatus = statusFilter === "All" || row.status === statusFilter;
    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      row.customerName.toLowerCase().includes(q) ||
      row.mobileNumber.toLowerCase().includes(q) ||
      row.tvBrand.toLowerCase().includes(q) ||
      row.tvModel.toLowerCase().includes(q) ||
      row.problemDescription.toLowerCase().includes(q);
    return matchesStatus && matchesSearch;
  });

  const navItems: { id: Tab; label: string; icon: typeof LayoutDashboard }[] = [
    { id: "overview", label: "Dashboard", icon: LayoutDashboard },
    { id: "inquiries", label: "Inquiries", icon: MessageSquare },
    { id: "services", label: "Services", icon: Wrench },
    { id: "settings", label: "Settings & Content", icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-brand-light flex">
      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/60 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed lg:static inset-y-0 left-0 z-50 w-64 bg-brand-black text-white flex flex-col transition-transform duration-200 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        }`}
      >
        <div className="flex h-16 items-center justify-between px-5 border-b border-white/10">
          <Link href="/" className="flex items-center">
            <BrandLogo size="sidebar" tone="on-dark" />
          </Link>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden text-brand-silver hover:text-white"
            aria-label="Close sidebar"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 p-4 space-y-1">
          {navItems.map((item) => {
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setTab(item.id);
                  setSidebarOpen(false);
                }}
                className={`w-full flex items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm font-medium transition-colors ${
                  active
                    ? "bg-brand-red text-white"
                    : "text-brand-silver hover:bg-white/10 hover:text-white"
                }`}
              >
                <item.icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-white/10 space-y-2">
          <Link
            href="/"
            target="_blank"
            className="w-full flex items-center gap-2.5 rounded-lg px-3.5 py-2 text-sm text-brand-silver hover:bg-white/10 hover:text-white transition-colors"
          >
            <ExternalLink className="h-4 w-4" />
            <span>View Live Site</span>
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center gap-2.5 rounded-lg px-3.5 py-2 text-sm text-brand-silver hover:bg-brand-red/20 hover:text-white transition-colors"
          >
            <LogOut className="h-4 w-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 h-16 bg-white border-b border-neutral-200 px-4 sm:px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden rounded-lg p-2 text-brand-black hover:bg-brand-light"
              aria-label="Open sidebar"
            >
              <Menu className="h-5 w-5" />
            </button>
            <h1 className="font-display text-lg font-bold text-brand-black capitalize">
              {navItems.find((n) => n.id === tab)?.label}
            </h1>
          </div>

          <div className="flex items-center gap-3 text-sm">
            <div className="hidden sm:block text-right">
              <p className="font-semibold text-brand-black leading-tight">
                {adminUser.name}
              </p>
              <p className="text-xs text-neutral-500">{adminUser.email}</p>
            </div>
            <div className="h-9 w-9 rounded-full bg-brand-black text-white flex items-center justify-center font-display font-bold text-xs">
              {adminUser.name.slice(0, 2).toUpperCase()}
            </div>
          </div>
        </header>

        {/* Toast Notification */}
        {toast && (
          <div className="fixed bottom-5 right-5 z-50">
            <div
              className={`flex items-center gap-2 rounded-xl px-4 py-3 text-sm font-medium shadow-lg border ${
                toast.type === "ok"
                  ? "bg-emerald-950 text-emerald-100 border-emerald-700"
                  : "bg-red-950 text-red-100 border-red-700"
              }`}
            >
              {toast.type === "ok" ? (
                <CheckCircle2 className="h-4 w-4 text-emerald-400" />
              ) : (
                <AlertCircle className="h-4 w-4 text-red-400" />
              )}
              <span>{toast.text}</span>
            </div>
          </div>
        )}

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {loading ? (
            <div className="flex items-center justify-center py-24 text-neutral-500 gap-2">
              <Loader2 className="h-5 w-5 animate-spin text-brand-red" />
              <span className="text-sm">Loading dashboard...</span>
            </div>
          ) : (
            <>
              {/* OVERVIEW TAB */}
              {tab === "overview" && stats && (
                <div className="space-y-8">
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                    {[
                      {
                        label: "Total Inquiries",
                        value: stats.totalInquiries,
                        sub: `${stats.newCount} new waiting`,
                      },
                      {
                        label: "In Progress",
                        value: stats.inProgressCount,
                        sub: `${stats.contactedCount} contacted`,
                      },
                      {
                        label: "Completed",
                        value: stats.completedCount,
                        sub: `${stats.cancelledCount} cancelled`,
                      },
                      {
                        label: "Active Services",
                        value: stats.activeServices,
                        sub: `${stats.totalServices} total services`,
                      },
                    ].map((card) => (
                      <div
                        key={card.label}
                        className="rounded-2xl border border-neutral-200 bg-white p-5 shadow-card"
                      >
                        <p className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
                          {card.label}
                        </p>
                        <p className="mt-2 font-display text-3xl font-bold text-brand-black">
                          {card.value}
                        </p>
                        <p className="mt-1 text-xs text-neutral-500">{card.sub}</p>
                      </div>
                    ))}
                  </div>

                  {/* Recent Inquiries */}
                  <div className="rounded-2xl border border-neutral-200 bg-white shadow-card overflow-hidden">
                    <div className="flex items-center justify-between px-6 py-4 border-b border-neutral-100">
                      <h2 className="font-display text-base font-bold text-brand-black">
                        Recent Inquiries
                      </h2>
                      <button
                        type="button"
                        onClick={() => setTab("inquiries")}
                        className="text-xs font-semibold text-brand-red hover:underline"
                      >
                        View All
                      </button>
                    </div>
                    <InquiryTable
                      rows={inquiries.slice(0, 6)}
                      onView={openInquiryDetail}
                      onDelete={handleDeleteInquiry}
                    />
                  </div>
                </div>
              )}

              {/* INQUIRIES TAB */}
              {tab === "inquiries" && (
                <div className="space-y-5">
                  <div className="flex flex-col sm:flex-row gap-3">
                    <div className="relative flex-1">
                      <Search className="h-4 w-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="search"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Search by customer name, phone, TV brand, or issue..."
                        className="w-full rounded-lg border border-neutral-300 bg-white pl-10 pr-4 py-2.5 text-sm focus:border-brand-red focus:outline-none"
                      />
                    </div>
                    <select
                      value={statusFilter}
                      onChange={(e) => setStatusFilter(e.target.value)}
                      className="rounded-lg border border-neutral-300 bg-white px-4 py-2.5 text-sm focus:border-brand-red focus:outline-none"
                    >
                      <option value="All">All Statuses</option>
                      {INQUIRY_STATUSES.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="rounded-2xl border border-neutral-200 bg-white shadow-card overflow-hidden">
                    <InquiryTable
                      rows={filteredInquiries}
                      onView={openInquiryDetail}
                      onDelete={handleDeleteInquiry}
                    />
                  </div>
                </div>
              )}

              {/* SERVICES TAB */}
              {tab === "services" && (
                <div className="space-y-5">
                  <div className="flex items-center justify-between gap-4">
                    <p className="text-sm text-neutral-600">
                      Manage repair services shown on the website ({services.length} total).
                    </p>
                    <button
                      type="button"
                      onClick={openNewServiceModal}
                      className="inline-flex items-center gap-2 rounded-lg bg-brand-red px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-red-hover transition-colors"
                    >
                      <Plus className="h-4 w-4" />
                      <span>Add Service</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                    {services.map((svc) => (
                      <div
                        key={svc.id}
                        className="flex flex-col rounded-2xl border border-neutral-200 bg-white overflow-hidden shadow-card"
                      >
                        <div className="relative h-36 bg-brand-charcoal">
                          <Image
                            src={svc.imageUrl || "/images/hero-tv-repair.jpg"}
                            alt={svc.title}
                            fill
                            className="object-cover"
                          />
                          <span
                            className={`absolute top-3 right-3 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                              svc.isActive
                                ? "bg-emerald-600 text-white"
                                : "bg-neutral-700 text-neutral-200"
                            }`}
                          >
                            {svc.isActive ? "Active" : "Hidden"}
                          </span>
                        </div>
                        <div className="p-5 flex-1 flex flex-col">
                          <div className="flex items-center gap-2.5">
                            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-black text-white">
                              <ServiceIcon name={svc.icon} className="h-4 w-4" />
                            </div>
                            <h3 className="font-display text-base font-bold text-brand-black truncate">
                              {svc.title}
                            </h3>
                          </div>
                          <p className="mt-2.5 text-xs text-neutral-600 line-clamp-2 flex-1">
                            {svc.shortDescription}
                          </p>
                          <div className="mt-4 pt-3 border-t border-neutral-100 flex items-center justify-between gap-2">
                            <span className="text-[11px] text-neutral-400">
                              Order: {svc.order}
                            </span>
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => openEditServiceModal(svc)}
                                className="inline-flex items-center gap-1 rounded-md border border-neutral-300 px-2.5 py-1.5 text-xs font-medium text-brand-black hover:bg-brand-light"
                              >
                                <Pencil className="h-3.5 w-3.5" />
                                <span>Edit</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteService(svc.id)}
                                className="inline-flex items-center justify-center rounded-md border border-red-200 p-1.5 text-brand-red hover:bg-red-50"
                                aria-label={`Delete ${svc.title}`}
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* SETTINGS TAB */}
              {tab === "settings" && settingsForm && (
                <form
                  onSubmit={handleSaveSettings}
                  className="rounded-2xl border border-neutral-200 bg-white p-6 sm:p-8 shadow-card space-y-6"
                >
                  <div>
                    <h2 className="font-display text-xl font-bold text-brand-black">
                      Business Information &amp; Website Content
                    </h2>
                    <p className="text-sm text-neutral-500 mt-1">
                      Changes here update the live public website immediately.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <SettingsField
                      label="Business Name"
                      value={settingsForm.businessName}
                      onChange={(v) => setSettingsForm({ ...settingsForm, businessName: v })}
                    />
                    <SettingsField
                      label="Owner Name"
                      value={settingsForm.ownerName}
                      onChange={(v) => setSettingsForm({ ...settingsForm, ownerName: v })}
                    />
                    <SettingsField
                      label="Primary Phone"
                      value={settingsForm.primaryPhone}
                      onChange={(v) => setSettingsForm({ ...settingsForm, primaryPhone: v })}
                    />
                    <SettingsField
                      label="Secondary Phone"
                      value={settingsForm.secondaryPhone}
                      onChange={(v) => setSettingsForm({ ...settingsForm, secondaryPhone: v })}
                    />
                    <SettingsField
                      label="WhatsApp Number (with country code)"
                      value={settingsForm.whatsappNumber}
                      onChange={(v) => setSettingsForm({ ...settingsForm, whatsappNumber: v })}
                    />
                    <SettingsField
                      label="Email"
                      type="email"
                      value={settingsForm.email}
                      onChange={(v) => setSettingsForm({ ...settingsForm, email: v })}
                    />
                  </div>

                  <SettingsTextarea
                    label="Full Business Address"
                    rows={2}
                    value={settingsForm.address}
                    onChange={(v) => setSettingsForm({ ...settingsForm, address: v })}
                  />
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <SettingsField
                      label="Short Address"
                      value={settingsForm.shortAddress}
                      onChange={(v) => setSettingsForm({ ...settingsForm, shortAddress: v })}
                    />
                    <SettingsField
                      label="Google Maps Search Query"
                      value={settingsForm.mapsQuery}
                      onChange={(v) => setSettingsForm({ ...settingsForm, mapsQuery: v })}
                    />
                  </div>

                  <SettingsField
                    label="Announcement Bar Text"
                    value={settingsForm.announcementText}
                    onChange={(v) => setSettingsForm({ ...settingsForm, announcementText: v })}
                  />
                  <SettingsField
                    label="WhatsApp Pre-filled Message"
                    value={settingsForm.whatsappMessage}
                    onChange={(v) => setSettingsForm({ ...settingsForm, whatsappMessage: v })}
                  />
                  <SettingsField
                    label="Hero Main Heading"
                    value={settingsForm.heroHeading}
                    onChange={(v) => setSettingsForm({ ...settingsForm, heroHeading: v })}
                  />
                  <SettingsField
                    label="Hero Subheading"
                    value={settingsForm.heroSubheading}
                    onChange={(v) => setSettingsForm({ ...settingsForm, heroSubheading: v })}
                  />
                  <SettingsTextarea
                    label="Hero Supporting Text"
                    rows={2}
                    value={settingsForm.heroDescription}
                    onChange={(v) => setSettingsForm({ ...settingsForm, heroDescription: v })}
                  />
                  <SettingsTextarea
                    label="About Us Introduction"
                    rows={3}
                    value={settingsForm.aboutIntro}
                    onChange={(v) => setSettingsForm({ ...settingsForm, aboutIntro: v })}
                  />
                  <SettingsTextarea
                    label="Owner Introduction"
                    rows={3}
                    value={settingsForm.ownerBio}
                    onChange={(v) => setSettingsForm({ ...settingsForm, ownerBio: v })}
                  />
                  <SettingsTextarea
                    label="Footer Short Description"
                    rows={2}
                    value={settingsForm.footerDescription}
                    onChange={(v) => setSettingsForm({ ...settingsForm, footerDescription: v })}
                  />

                  <div className="pt-4 border-t border-neutral-100">
                    <button
                      type="submit"
                      disabled={savingSettings}
                      className="inline-flex items-center gap-2 rounded-lg bg-brand-red px-6 py-3 text-sm font-semibold text-white hover:bg-brand-red-hover disabled:opacity-60"
                    >
                      {savingSettings ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Save className="h-4 w-4" />
                      )}
                      <span>Save Changes</span>
                    </button>
                  </div>
                </form>
              )}
            </>
          )}
        </main>
      </div>

      {/* INQUIRY DETAIL MODAL */}
      {selectedInquiry && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
            <div className="flex items-center justify-between px-6 py-4 bg-brand-black text-white">
              <h3 className="font-display text-lg font-bold">Inquiry Details</h3>
              <button
                type="button"
                onClick={() => setSelectedInquiry(null)}
                className="text-brand-silver hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="p-6 space-y-4 overflow-y-auto text-sm">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs text-neutral-500">Customer</p>
                  <p className="font-semibold text-brand-black">
                    {selectedInquiry.customerName}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-neutral-500">Mobile</p>
                  <p className="font-semibold text-brand-black">
                    {selectedInquiry.mobileNumber}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-neutral-500">TV Brand</p>
                  <p className="font-medium text-brand-black">{selectedInquiry.tvBrand}</p>
                </div>
                <div>
                  <p className="text-xs text-neutral-500">Model</p>
                  <p className="font-medium text-brand-black">
                    {selectedInquiry.tvModel || "—"}
                  </p>
                </div>
              </div>
              {selectedInquiry.email && (
                <div>
                  <p className="text-xs text-neutral-500">Email</p>
                  <p className="text-brand-black">{selectedInquiry.email}</p>
                </div>
              )}
              <div>
                <p className="text-xs text-neutral-500 mb-1">Problem Description</p>
                <p className="rounded-lg bg-brand-light border border-neutral-200 p-3 text-neutral-800 whitespace-pre-wrap">
                  {selectedInquiry.problemDescription}
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                <a
                  href={buildTelUrl(selectedInquiry.mobileNumber)}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-brand-black px-3.5 py-2 text-xs font-semibold text-white hover:bg-brand-charcoal"
                >
                  <Phone className="h-3.5 w-3.5" />
                  <span>Call Customer</span>
                </a>
                <a
                  href={buildWhatsAppUrl(
                    selectedInquiry.mobileNumber.length === 10
                      ? `91${selectedInquiry.mobileNumber}`
                      : selectedInquiry.mobileNumber,
                    `Hello ${selectedInquiry.customerName}, regarding your ${selectedInquiry.tvBrand} TV repair inquiry at BHASKAR ELECTRONICS.`
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#16A34A] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#15803D]"
                >
                  <MessageCircle className="h-3.5 w-3.5" />
                  <span>WhatsApp Customer</span>
                </a>
              </div>

              <div className="pt-3 border-t border-neutral-100 space-y-3">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-500 mb-1">
                    Update Status
                  </label>
                  <select
                    value={editStatus}
                    onChange={(e) => setEditStatus(e.target.value as InquiryStatus)}
                    className="w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm focus:border-brand-red focus:outline-none"
                  >
                    {INQUIRY_STATUSES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-500 mb-1">
                    Internal Notes
                  </label>
                  <textarea
                    rows={3}
                    value={editNotes}
                    onChange={(e) => setEditNotes(e.target.value)}
                    placeholder="Add workshop notes or follow-up details..."
                    className="w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm focus:border-brand-red focus:outline-none"
                  />
                </div>
              </div>
            </div>
            <div className="flex items-center justify-between px-6 py-4 bg-brand-light border-t border-neutral-200">
              <button
                type="button"
                onClick={() => handleDeleteInquiry(selectedInquiry.id)}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-red hover:underline"
              >
                <Trash2 className="h-4 w-4" />
                <span>Delete</span>
              </button>
              <button
                type="button"
                onClick={handleSaveInquiry}
                disabled={savingInquiry}
                className="inline-flex items-center gap-2 rounded-lg bg-brand-red px-5 py-2 text-sm font-semibold text-white hover:bg-brand-red-hover disabled:opacity-60"
              >
                {savingInquiry && <Loader2 className="h-4 w-4 animate-spin" />}
                <span>Save Update</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* SERVICE ADD/EDIT MODAL */}
      {serviceModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <form
            onSubmit={handleSaveService}
            className="w-full max-w-2xl rounded-2xl bg-white shadow-2xl overflow-hidden max-h-[90vh] flex flex-col"
          >
            <div className="flex items-center justify-between px-6 py-4 bg-brand-black text-white">
              <h3 className="font-display text-lg font-bold">
                {serviceForm.id ? "Edit Service" : "Add New Service"}
              </h3>
              <button
                type="button"
                onClick={() => setServiceModalOpen(false)}
                className="text-brand-silver hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="p-6 space-y-4 overflow-y-auto text-sm">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <SettingsField
                  label="Service Title *"
                  value={serviceForm.title}
                  onChange={(v) => setServiceForm({ ...serviceForm, title: v })}
                />
                <SettingsField
                  label="URL Slug (auto if blank)"
                  value={serviceForm.slug}
                  onChange={(v) => setServiceForm({ ...serviceForm, slug: v })}
                />
              </div>

              <SettingsTextarea
                label="Short Description *"
                rows={2}
                value={serviceForm.shortDescription}
                onChange={(v) => setServiceForm({ ...serviceForm, shortDescription: v })}
              />
              <SettingsTextarea
                label="Detailed Description *"
                rows={3}
                value={serviceForm.detailedDescription}
                onChange={(v) =>
                  setServiceForm({ ...serviceForm, detailedDescription: v })
                }
              />

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-neutral-600 mb-1">
                    Icon
                  </label>
                  <select
                    value={serviceForm.icon}
                    onChange={(e) => setServiceForm({ ...serviceForm, icon: e.target.value })}
                    className="w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm focus:border-brand-red focus:outline-none"
                  >
                    {AVAILABLE_ICONS.map((ic) => (
                      <option key={ic} value={ic}>
                        {ic}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-neutral-600 mb-1">
                    Display Order
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={999}
                    value={serviceForm.order}
                    onChange={(e) =>
                      setServiceForm({ ...serviceForm, order: Number(e.target.value) })
                    }
                    className="w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm focus:border-brand-red focus:outline-none"
                  />
                </div>
                <div className="flex items-end pb-2">
                  <label className="inline-flex items-center gap-2 text-sm font-medium text-brand-black cursor-pointer">
                    <input
                      type="checkbox"
                      checked={serviceForm.isActive}
                      onChange={(e) =>
                        setServiceForm({ ...serviceForm, isActive: e.target.checked })
                      }
                      className="h-4 w-4 accent-brand-red rounded"
                    />
                    <span>Active on Website</span>
                  </label>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-neutral-600 mb-1">
                  Service Image URL or Upload
                </label>
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    value={serviceForm.imageUrl}
                    onChange={(e) =>
                      setServiceForm({ ...serviceForm, imageUrl: e.target.value })
                    }
                    placeholder="/images/hero-tv-repair.jpg"
                    className="flex-1 rounded-lg border border-neutral-300 px-3 py-2 text-sm focus:border-brand-red focus:outline-none"
                  />
                  <label className="inline-flex items-center justify-center gap-2 rounded-lg border border-neutral-300 bg-brand-light px-4 py-2 text-xs font-semibold text-brand-black hover:bg-neutral-200 cursor-pointer shrink-0">
                    {uploadingImage ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Upload className="h-4 w-4" />
                    )}
                    <span>Upload Image</span>
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) handleImageUpload(file);
                      }}
                    />
                  </label>
                </div>
              </div>

              <SettingsTextarea
                label="Common Problems Addressed (one per line)"
                rows={4}
                value={serviceForm.commonProblemsText}
                onChange={(v) =>
                  setServiceForm({ ...serviceForm, commonProblemsText: v })
                }
              />
            </div>

            <div className="flex items-center justify-end gap-3 px-6 py-4 bg-brand-light border-t border-neutral-200">
              <button
                type="button"
                onClick={() => setServiceModalOpen(false)}
                className="rounded-lg border border-neutral-300 px-4 py-2 text-sm font-medium text-brand-black hover:bg-white"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={savingService}
                className="inline-flex items-center gap-2 rounded-lg bg-brand-red px-5 py-2 text-sm font-semibold text-white hover:bg-brand-red-hover disabled:opacity-60"
              >
                {savingService && <Loader2 className="h-4 w-4 animate-spin" />}
                <span>{serviceForm.id ? "Update Service" : "Create Service"}</span>
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

function InquiryTable({
  rows,
  onView,
  onDelete,
}: {
  rows: InquiryRow[];
  onView: (row: InquiryRow) => void;
  onDelete: (id: string) => void;
}) {
  if (!rows.length) {
    return (
      <div className="py-12 px-6 text-center text-sm text-neutral-500">
        No inquiries found.
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead className="bg-brand-light/80 border-b border-neutral-200 text-xs font-semibold uppercase tracking-wider text-neutral-500">
          <tr>
            <th className="px-5 py-3.5">Customer</th>
            <th className="px-5 py-3.5">TV Brand / Model</th>
            <th className="px-5 py-3.5">Status</th>
            <th className="px-5 py-3.5">Date</th>
            <th className="px-5 py-3.5 text-right">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-neutral-100">
          {rows.map((row) => (
            <tr key={row.id} className="hover:bg-brand-light/40 transition-colors">
              <td className="px-5 py-3.5">
                <p className="font-semibold text-brand-black">{row.customerName}</p>
                <p className="text-xs text-neutral-500">{row.mobileNumber}</p>
              </td>
              <td className="px-5 py-3.5">
                <p className="text-brand-black font-medium">{row.tvBrand}</p>
                <p className="text-xs text-neutral-500 truncate max-w-[200px]">
                  {row.tvModel || row.problemDescription}
                </p>
              </td>
              <td className="px-5 py-3.5">
                <span
                  className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                    STATUS_BADGE[row.status]
                  }`}
                >
                  {row.status}
                </span>
              </td>
              <td className="px-5 py-3.5 text-xs text-neutral-500 whitespace-nowrap">
                {new Date(row.createdAt).toLocaleDateString("en-IN", {
                  day: "2-digit",
                  month: "short",
                  year: "numeric",
                })}
              </td>
              <td className="px-5 py-3.5 text-right whitespace-nowrap">
                <div className="inline-flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => onView(row)}
                    className="inline-flex items-center gap-1 rounded-md border border-neutral-300 px-2.5 py-1.5 text-xs font-medium text-brand-black hover:bg-brand-light"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    <span>View</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onDelete(row.id)}
                    className="inline-flex items-center justify-center rounded-md border border-red-200 p-1.5 text-brand-red hover:bg-red-50"
                    aria-label={`Delete inquiry from ${row.customerName}`}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function SettingsField({
  label,
  value,
  onChange,
  type = "text",
}: {
  label: string;
  value: string;
  onChange: (val: string) => void;
  type?: string;
}) {
  return (
    <div>
      <label className="block text-xs font-semibold text-neutral-600 mb-1">
        {label}
      </label>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm text-brand-black focus:border-brand-red focus:outline-none focus:ring-2 focus:ring-brand-red/15"
      />
    </div>
  );
}

function SettingsTextarea({
  label,
  value,
  onChange,
  rows = 3,
}: {
  label: string;
  value: string;
  onChange: (val: string) => void;
  rows?: number;
}) {
  return (
    <div>
      <label className="block text-xs font-semibold text-neutral-600 mb-1">
        {label}
      </label>
      <textarea
        rows={rows}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm text-brand-black focus:border-brand-red focus:outline-none focus:ring-2 focus:ring-brand-red/15 resize-y"
      />
    </div>
  );
}
