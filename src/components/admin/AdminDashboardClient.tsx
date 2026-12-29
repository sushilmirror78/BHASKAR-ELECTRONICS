"use client";

import { useState, useEffect, useCallback, useRef } from "react";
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
  ShieldCheck,
} from "lucide-react";
import { INQUIRY_STATUSES, type InquiryStatus, buildTelUrl, buildWhatsAppUrl } from "@/lib/constants";
import { AVAILABLE_ICONS, ServiceIcon } from "@/components/ServiceIcon";
import { BrandLogo } from "@/components/BrandLogo";
import type { PublicSiteSettings } from "@/lib/data";

type Tab = "overview" | "inquiries" | "services" | "settings" | "team" | "security";

interface SecurityAlert {
  id: string;
  actorEmail: string;
  actorRole: string;
  action: string;
  target: string;
  summary: string;
  severity: "info" | "warning" | "critical";
  ipHash: string;
  resolvedAt: string | null;
  createdAt: string;
}

interface FunctionControl {
  key: string;
  label: string;
  paused: boolean;
}

interface TeamUser {
  id: string;
  name: string;
  email: string;
  role: "admin" | "staff";
  isActive: boolean;
  lastLoginAt: string | null;
}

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
  adminUser: { name: string; email: string; role: "admin" | "staff" };
}) {
  const router = useRouter();
  const [tab, setTab] = useState<Tab>("overview");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [stats, setStats] = useState<Stats | null>(null);
  const [inquiries, setInquiries] = useState<InquiryRow[]>([]);
  const [inquiryPage, setInquiryPage] = useState(1);
  const [inquiriesHaveMore, setInquiriesHaveMore] = useState(false);
  const [loadingMoreInquiries, setLoadingMoreInquiries] = useState(false);
  const [inquiriesLoading, setInquiriesLoading] = useState(true);
  const [inquiriesError, setInquiriesError] = useState<string | null>(null);
  const inquirySentinelDesktopRef = useRef<HTMLTableRowElement | null>(null);
  const inquirySentinelMobileRef = useRef<HTMLDivElement | null>(null);
  const inquiryLoadLock = useRef(false);
  const requestLocks = useRef(new Set<string>());
  const [services, setServices] = useState<ServiceRow[]>([]);
  const [teamUsers, setTeamUsers] = useState<TeamUser[]>([]);
  const [securityAlerts, setSecurityAlerts] = useState<SecurityAlert[]>([]);
  const [functionControls, setFunctionControls] = useState<FunctionControl[]>([]);
  const [blockedIpHashes, setBlockedIpHashes] = useState<string[]>([]);
  const [securityBusyKey, setSecurityBusyKey] = useState<string | null>(null);
  const [newStaff, setNewStaff] = useState({ name: "", email: "", password: "" });
  const [savingStaff, setSavingStaff] = useState(false);
  const [updatingStaffIds, setUpdatingStaffIds] = useState<Set<string>>(new Set());
  const [settingsForm, setSettingsForm] = useState<PublicSiteSettings | null>(null);

  const [loading, setLoading] = useState(true);
  const [dashboardError, setDashboardError] = useState<string | null>(null);
  const loadAllLock = useRef(false);
  const [toast, setToast] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  // Inquiry filters & detail modal
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("All");
  const [pendingInquiryDeletes, setPendingInquiryDeletes] = useState<Set<string>>(new Set());
  const [pendingServiceDeletes, setPendingServiceDeletes] = useState<Set<string>>(new Set());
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
  const [loggingOut, setLoggingOut] = useState(false);

  const showToast = useCallback((type: "ok" | "err", text: string) => {
    setToast({ type, text });
    setTimeout(() => setToast(null), 4000);
  }, []);

  const loadAll = useCallback(async () => {
    if (loadAllLock.current) return;
    loadAllLock.current = true;
    setLoading(true);
    setDashboardError(null);
    try {
      const [statsRes, svcRes, setRes, teamRes, securityRes] = await Promise.all([
        fetch("/api/admin/stats"),
        fetch("/api/services?all=true"),
        fetch("/api/settings"),
        adminUser.role === "admin" ? fetch("/api/admin/users") : Promise.resolve(null),
        adminUser.role === "admin" ? fetch("/api/admin/security") : Promise.resolve(null),
      ]);

      if (statsRes.status === 401 || svcRes.status === 401 || setRes.status === 401 || teamRes?.status === 401 || securityRes?.status === 401) {
        router.push("/bhaskarelectronicsCNTRL/login?reason=session-expired");
        return;
      }
      if (!statsRes.ok || !svcRes.ok || !setRes.ok) {
        throw new Error("Some dashboard data could not be loaded. Check the connection and retry.");
      }
      if (teamRes?.ok) {
        const data = await teamRes.json();
        setTeamUsers(data.users || []);
      }
      if (securityRes?.ok) {
        const data = await securityRes.json();
        setSecurityAlerts(data.alerts || []);
        setFunctionControls(data.functions || []);
        setBlockedIpHashes(data.blockedIpHashes || []);
      }

      if (statsRes.ok) {
        const d = await statsRes.json();
        setStats(d.stats);
      }
      if (svcRes.ok) {
        const d = await svcRes.json();
        setServices(d.services || []);
      }
      if (setRes.ok) {
        const d = await setRes.json();
        try {
          const saved = sessionStorage.getItem("be-settings-draft");
          const draft = saved ? JSON.parse(saved) as { savedAt?: number; values?: Partial<PublicSiteSettings> } : null;
          if (draft?.values && Date.now() - Number(draft.savedAt || 0) < 12 * 60 * 60 * 1000) {
            setSettingsForm({ ...d.settings, ...draft.values });
          } else {
            setSettingsForm(d.settings);
            sessionStorage.removeItem("be-settings-draft");
          }
        } catch {
          setSettingsForm(d.settings);
        }
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to load dashboard data.";
      setDashboardError(message);
      showToast("err", message);
    } finally {
      setLoading(false);
      loadAllLock.current = false;
    }
  }, [adminUser.role, router, showToast]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  useEffect(() => {
    if (!settingsForm) return;
    try {
      sessionStorage.setItem("be-settings-draft", JSON.stringify({ savedAt: Date.now(), values: settingsForm }));
    } catch {
      // Storage may be disabled; the form remains usable in memory.
    }
  }, [settingsForm]);

  const reloadInquiries = useCallback(async (signal?: AbortSignal) => {
    const params = new URLSearchParams({ page: "1", limit: "50" });
    if (statusFilter !== "All") params.set("status", statusFilter);
    if (searchQuery.trim()) params.set("q", searchQuery.trim());
    setInquiriesLoading(true);
    setInquiriesError(null);
    try {
      const res = await fetch(`/api/inquiries?${params}`, { signal });
      if (res.status === 401) {
        router.push("/bhaskarelectronicsCNTRL/login?reason=session-expired");
        return;
      }
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not load inquiries.");
      setInquiries(data.inquiries || []);
      setInquiryPage(1);
      setInquiriesHaveMore(Boolean(data.pagination?.hasMore));
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return;
      setInquiriesError(error instanceof Error ? error.message : "Could not load inquiries.");
    } finally {
      if (!signal?.aborted) setInquiriesLoading(false);
    }
  }, [router, searchQuery, statusFilter]);

  useEffect(() => {
    const controller = new AbortController();
    const timer = window.setTimeout(() => void reloadInquiries(controller.signal), 250);
    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [reloadInquiries]);

  const loadMoreInquiries = useCallback(async () => {
    if (!inquiriesHaveMore || inquiryLoadLock.current || inquiriesLoading) return;
    inquiryLoadLock.current = true;
    setLoadingMoreInquiries(true);
    const nextPage = inquiryPage + 1;
    const params = new URLSearchParams({ page: String(nextPage), limit: "50" });
    if (statusFilter !== "All") params.set("status", statusFilter);
    if (searchQuery.trim()) params.set("q", searchQuery.trim());
    try {
      const res = await fetch(`/api/inquiries?${params}`);
      if (res.status === 401) {
        router.push("/bhaskarelectronicsCNTRL/login?reason=session-expired");
        return;
      }
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not load more inquiries.");
      setInquiries((current) => [...current, ...(data.inquiries || [])]);
      setInquiryPage(nextPage);
      setInquiriesHaveMore(Boolean(data.pagination?.hasMore));
      setInquiriesError(null);
    } catch (error) {
      setInquiriesError(error instanceof Error ? error.message : "Could not load more inquiries.");
    } finally {
      setLoadingMoreInquiries(false);
      inquiryLoadLock.current = false;
    }
  }, [inquiriesHaveMore, inquiriesLoading, inquiryPage, router, searchQuery, statusFilter]);

  useEffect(() => {
    const targets = [inquirySentinelDesktopRef.current, inquirySentinelMobileRef.current].filter(Boolean);
    if (!targets.length || !inquiriesHaveMore || tab !== "inquiries") return;
    const observer = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) void loadMoreInquiries();
    }, { rootMargin: "0px 0px 240px 0px" });
    targets.forEach((target) => target && observer.observe(target));
    return () => observer.disconnect();
  }, [inquiries.length, inquiriesHaveMore, loadMoreInquiries, tab]);

  async function handleLogout() {
    if (requestLocks.current.has("logout")) return;
    requestLocks.current.add("logout");
    setLoggingOut(true);
    try {
      await fetch("/api/admin/logout", { method: "POST" });
      router.push("/bhaskarelectronicsCNTRL/login");
      router.refresh();
    } finally {
      requestLocks.current.delete("logout");
      setLoggingOut(false);
    }
  }

  function openInquiryDetail(row: InquiryRow) {
    setSelectedInquiry(row);
    setEditStatus(row.status);
    setEditNotes(row.adminNotes || "");
  }

  async function handleSaveInquiry() {
    if (!selectedInquiry || requestLocks.current.has("save-inquiry")) return;
    requestLocks.current.add("save-inquiry");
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
      await reloadInquiries();
      showToast("ok", "Inquiry updated.");
    } catch {
      showToast("err", "Network error updating inquiry.");
    } finally {
      setSavingInquiry(false);
      requestLocks.current.delete("save-inquiry");
    }
  }

  async function handleDeleteInquiry(id: string) {
    const lock = `delete-inquiry:${id}`;
    if (requestLocks.current.has(lock)) return;
    if (!window.confirm("Delete this customer inquiry permanently?")) return;
    requestLocks.current.add(lock);
    setPendingInquiryDeletes((current) => new Set(current).add(id));
    try {
      const res = await fetch(`/api/inquiries/${id}`, { method: "DELETE" });
      if (!res.ok) {
        showToast("err", "Failed to delete inquiry.");
        return;
      }
      if (selectedInquiry?.id === id) setSelectedInquiry(null);
      await loadAll();
      await reloadInquiries();
      showToast("ok", "Inquiry deleted.");
    } catch {
      showToast("err", "Network error deleting inquiry.");
    } finally {
      requestLocks.current.delete(lock);
      setPendingInquiryDeletes((current) => {
        const next = new Set(current);
        next.delete(id);
        return next;
      });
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
    if (requestLocks.current.has("upload-image")) return;
    requestLocks.current.add("upload-image");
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
      requestLocks.current.delete("upload-image");
    }
  }

  async function handleSaveService(e: React.FormEvent) {
    e.preventDefault();
    if (requestLocks.current.has("save-service")) return;
    requestLocks.current.add("save-service");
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
      requestLocks.current.delete("save-service");
    }
  }

  async function handleDeleteService(id: string) {
    const lock = `delete-service:${id}`;
    if (requestLocks.current.has(lock)) return;
    if (!window.confirm("Delete this service? This cannot be undone.")) return;
    requestLocks.current.add(lock);
    setPendingServiceDeletes((current) => new Set(current).add(id));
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
    } finally {
      requestLocks.current.delete(lock);
      setPendingServiceDeletes((current) => {
        const next = new Set(current);
        next.delete(id);
        return next;
      });
    }
  }

  async function handleSaveSettings(e: React.FormEvent) {
    e.preventDefault();
    if (!settingsForm || requestLocks.current.has("save-settings")) return;
    requestLocks.current.add("save-settings");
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
      try { sessionStorage.removeItem("be-settings-draft"); } catch { /* ignore disabled storage */ }
      showToast("ok", "Business settings & website content updated.");
    } catch {
      showToast("err", "Network error saving settings.");
    } finally {
      setSavingSettings(false);
      requestLocks.current.delete("save-settings");
    }
  }

  async function handleCreateStaff(e: React.FormEvent) {
    e.preventDefault();
    if (requestLocks.current.has("create-staff")) return;
    requestLocks.current.add("create-staff");
    setSavingStaff(true);
    try {
      const res = await fetch("/api/admin/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newStaff),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast("err", data.error || "Could not create staff account.");
        return;
      }
      setNewStaff({ name: "", email: "", password: "" });
      await loadAll();
      showToast("ok", "Staff account created.");
    } catch {
      showToast("err", "Network error creating staff account.");
    } finally {
      setSavingStaff(false);
      requestLocks.current.delete("create-staff");
    }
  }

  async function handleToggleStaff(user: TeamUser) {
    if (requestLocks.current.has(`staff:${user.id}`)) return;
    requestLocks.current.add(`staff:${user.id}`);
    setUpdatingStaffIds((current) => new Set(current).add(user.id));
    try {
      const res = await fetch(`/api/admin/users/${user.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: !user.isActive }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast("err", data.error || "Could not update staff access.");
        return;
      }
      setTeamUsers((current) => current.map((entry) => entry.id === user.id ? { ...entry, isActive: data.user.isActive } : entry));
      showToast("ok", data.message);
    } catch {
      showToast("err", "Network error updating staff access.");
    } finally {
      requestLocks.current.delete(`staff:${user.id}`);
      setUpdatingStaffIds((current) => {
        const next = new Set(current);
        next.delete(user.id);
        return next;
      });
    }
  }

  async function handleToggleFunction(control: FunctionControl) {
    const key = `function:${control.key}`;
    if (requestLocks.current.has(key)) return;
    if (!control.paused && !window.confirm(`Pause “${control.label}”? Users will see a service message until you resume it.`)) return;
    requestLocks.current.add(key);
    setSecurityBusyKey(control.key);
    try {
      const res = await fetch("/api/admin/security", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ functionKey: control.key, paused: !control.paused }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast("err", data.error || "Could not update function state.");
        return;
      }
      setFunctionControls((current) => current.map((entry) => entry.key === control.key ? { ...entry, paused: data.paused } : entry));
      showToast("ok", `${control.label} ${data.paused ? "paused" : "resumed"}.`);
    } catch {
      showToast("err", "Network error changing function state.");
    } finally {
      requestLocks.current.delete(key);
      setSecurityBusyKey(null);
    }
  }

  async function handleReviewAlert(alert: SecurityAlert) {
    const key = `review-alert:${alert.id}`;
    if (requestLocks.current.has(key)) return;
    requestLocks.current.add(key);
    setSecurityBusyKey(alert.id);
    try {
      const res = await fetch("/api/admin/security", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ alertId: alert.id }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast("err", data.error || "Could not review this alert.");
        return;
      }
      setSecurityAlerts((current) => current.map((entry) => entry.id === alert.id ? { ...entry, resolvedAt: new Date().toISOString() } : entry));
    } catch {
      showToast("err", "Network error reviewing this alert.");
    } finally {
      requestLocks.current.delete(key);
      setSecurityBusyKey(null);
    }
  }

  async function handleToggleBlockedIp(ipHash: string, blocked: boolean) {
    const key = `network:${ipHash}`;
    if (requestLocks.current.has(key)) return;
    if (blocked && !window.confirm("Block requests and sign-ins from this network? Other people sharing this network may also be affected.")) return;
    requestLocks.current.add(key);
    setSecurityBusyKey(key);
    try {
      const res = await fetch("/api/admin/security", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ipHash, blocked }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast("err", data.error || "Could not change this network restriction.");
        return;
      }
      setBlockedIpHashes((current) => data.blocked ? [...new Set([...current, ipHash])] : current.filter((entry) => entry !== ipHash));
      showToast("ok", data.blocked ? "Network access stopped." : "Network restriction removed.");
    } catch {
      showToast("err", "Network error changing access restriction.");
    } finally {
      requestLocks.current.delete(key);
      setSecurityBusyKey(null);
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
    ...(adminUser.role === "admin" ? [
      { id: "team" as const, label: "Team Access", icon: Settings },
      { id: "security" as const, label: "Security & Activity", icon: ShieldCheck },
    ] : []),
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
                className={`w-full flex min-h-11 items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm font-medium transition-colors ${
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
            disabled={loggingOut}
            className="w-full flex min-h-11 items-center gap-2.5 rounded-lg px-3.5 py-2 text-sm text-brand-silver transition-colors hover:bg-brand-red/20 hover:text-white disabled:cursor-wait disabled:opacity-60"
          >
            {loggingOut ? <Loader2 className="h-4 w-4 animate-spin" /> : <LogOut className="h-4 w-4" />}
            <span>{loggingOut ? "Signing out…" : "Sign Out"}</span>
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
          ) : dashboardError ? (
            <div role="alert" className="mx-auto max-w-lg rounded-2xl border border-red-200 bg-white p-6 text-center shadow-card">
              <AlertCircle className="mx-auto h-8 w-8 text-brand-red" />
              <h2 className="mt-3 font-display text-lg font-bold text-brand-black">Dashboard data unavailable</h2>
              <p className="mt-2 text-sm text-neutral-600">{dashboardError}</p>
              <button type="button" onClick={() => void loadAll()} className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-lg bg-brand-red px-5 text-sm font-semibold text-white"><Loader2 className="h-4 w-4" /> Retry</button>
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
                      pendingDeleteIds={pendingInquiryDeletes}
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
                      pendingDeleteIds={pendingInquiryDeletes}
                      loading={inquiriesLoading}
                      loadingMore={loadingMoreInquiries}
                      hasMore={inquiriesHaveMore}
                      error={inquiriesError}
                      searchQuery={searchQuery}
                      onLoadMore={loadMoreInquiries}
                      onRetry={() => void reloadInquiries()}
                      desktopSentinelRef={inquirySentinelDesktopRef}
                      mobileSentinelRef={inquirySentinelMobileRef}
                      sentinelIndex={inquiryPage * 50 - 21}
                    />
                  </div>
                </div>
              )}

              {tab === "team" && adminUser.role === "admin" && (
                <div className="space-y-6">
                  <section className="rounded-2xl border border-neutral-200 bg-white p-5 shadow-card sm:p-6">
                    <h2 className="font-display text-lg font-bold text-brand-black">Create staff access</h2>
                    <p className="mt-1 text-sm text-neutral-600">Staff can manage inquiries and services. Only admins can manage staff accounts.</p>
                    <form onSubmit={handleCreateStaff} className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
                      <input aria-label="Staff name" required minLength={2} maxLength={120} value={newStaff.name} onChange={(e) => setNewStaff({ ...newStaff, name: e.target.value })} placeholder="Staff name" className="min-h-11 min-w-0 rounded-lg border border-neutral-300 bg-white px-3 text-sm" />
                      <input aria-label="Staff email" required type="email" value={newStaff.email} onChange={(e) => setNewStaff({ ...newStaff, email: e.target.value })} placeholder="Staff email" className="min-h-11 min-w-0 rounded-lg border border-neutral-300 bg-white px-3 text-sm" />
                      <input aria-label="Temporary password" required type="password" minLength={12} value={newStaff.password} onChange={(e) => setNewStaff({ ...newStaff, password: e.target.value })} placeholder="Password (12+ characters)" className="min-h-11 min-w-0 rounded-lg border border-neutral-300 bg-white px-3 text-sm" />
                      <button type="submit" disabled={savingStaff} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-brand-red px-4 text-sm font-semibold text-white disabled:cursor-wait disabled:opacity-60">
                        {savingStaff ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />} Create staff account
                      </button>
                    </form>
                  </section>
                  <section className="rounded-2xl border border-neutral-200 bg-white p-5 shadow-card sm:p-6">
                    <div className="flex items-start gap-3"><span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-700"><AlertCircle className="h-5 w-5" /></span><div><h2 className="font-display text-lg font-bold text-brand-black">Network restrictions</h2><p className="mt-1 text-sm text-neutral-600">Blocks inquiry submissions and sign-ins matching a private, salted IP hash. Shared networks can include other people.</p></div></div>
                    {blockedIpHashes.length ? <div className="mt-4 space-y-2">{blockedIpHashes.map((ipHash) => <div key={ipHash} className="flex flex-col gap-2 rounded-lg border border-amber-200 bg-amber-50/60 p-3 sm:flex-row sm:items-center sm:justify-between"><code className="break-all text-xs text-neutral-700">{ipHash}</code><button type="button" disabled={securityBusyKey === `network:${ipHash}`} onClick={() => void handleToggleBlockedIp(ipHash, false)} className="inline-flex min-h-10 shrink-0 items-center justify-center gap-2 rounded-lg border border-neutral-300 bg-white px-3 text-xs font-semibold text-brand-black disabled:opacity-50">{securityBusyKey === `network:${ipHash}` && <Loader2 className="h-4 w-4 animate-spin" />}Unblock</button></div>)}</div> : <p className="mt-4 text-sm text-neutral-500">No network restrictions are active.</p>}
                  </section>
                  <section className="overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-card">
                    <div className="border-b border-neutral-100 px-5 py-4"><h2 className="font-display font-bold text-brand-black">Staff accounts</h2></div>
                    {teamUsers.length ? <div className="divide-y divide-neutral-100">
                      {teamUsers.map((user) => <div key={user.id} className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                        <div className="min-w-0"><div className="flex flex-wrap items-center gap-2"><p className="break-words font-semibold text-brand-black">{user.name}</p><span className="rounded-full bg-brand-light px-2 py-0.5 text-[10px] font-bold uppercase text-neutral-600">{user.role}</span>{user.email === adminUser.email && <span className="text-[10px] font-semibold text-neutral-500">You</span>}</div><p className="break-all text-sm text-neutral-600">{user.email}</p><p className="mt-1 text-xs text-neutral-500">Last sign-in: {user.lastLoginAt ? new Date(user.lastLoginAt).toLocaleString("en-IN") : "Never"}</p></div>
                        <div className="flex items-center gap-3"><span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${user.isActive ? "bg-emerald-100 text-emerald-800" : "bg-neutral-100 text-neutral-600"}`}>{user.isActive ? "Active" : "Access stopped"}</span><button type="button" disabled={updatingStaffIds.has(user.id) || user.email === adminUser.email} onClick={() => void handleToggleStaff(user)} className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-neutral-300 px-3 text-sm font-semibold text-brand-black disabled:cursor-not-allowed disabled:opacity-50">{updatingStaffIds.has(user.id) && <Loader2 className="h-4 w-4 animate-spin" />}{user.email === adminUser.email ? "Current account" : user.isActive ? "Stop access" : "Restore access"}</button></div>
                      </div>)}
                    </div> : <p className="px-5 py-10 text-center text-sm text-neutral-600">No staff accounts yet. Create an account above; staff can then use password or Google sign-in.</p>}
                  </section>
                </div>
              )}

              {tab === "security" && adminUser.role === "admin" && (
                <div className="space-y-6">
                  <section className="rounded-2xl border border-neutral-200 bg-white p-5 shadow-card sm:p-6">
                    <div className="flex items-start gap-3">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-red-50 text-brand-red"><ShieldCheck className="h-5 w-5" /></span>
                      <div><h2 className="font-display text-lg font-bold text-brand-black">Function controls</h2><p className="mt-1 text-sm text-neutral-600">Pause a form or admin operation while you review an issue. Resuming makes it available immediately.</p></div>
                    </div>
                    <div className="mt-5 grid grid-cols-1 gap-3 md:grid-cols-2">
                      {functionControls.map((control) => <div key={control.key} className="flex min-w-0 flex-col gap-3 rounded-xl border border-neutral-200 p-4 sm:flex-row sm:items-center sm:justify-between">
                        <div className="min-w-0"><p className="font-semibold text-brand-black">{control.label}</p><p className={`mt-1 text-xs font-semibold ${control.paused ? "text-amber-700" : "text-emerald-700"}`}>{control.paused ? "Paused" : "Available"}</p></div>
                        <button type="button" disabled={securityBusyKey === control.key} onClick={() => void handleToggleFunction(control)} className={`inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-lg px-4 text-sm font-semibold disabled:cursor-wait disabled:opacity-60 ${control.paused ? "bg-emerald-700 text-white hover:bg-emerald-800" : "border border-neutral-300 text-brand-black hover:bg-brand-light"}`}>
                          {securityBusyKey === control.key && <Loader2 className="h-4 w-4 animate-spin" />}{control.paused ? "Resume" : "Pause"}
                        </button>
                      </div>)}
                    </div>
                  </section>
                  <section className="overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-card">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-neutral-100 px-5 py-4"><div><h2 className="font-display font-bold text-brand-black">Activity and security alerts</h2><p className="mt-1 text-xs text-neutral-500">Tracks sign-ins, inquiry submissions, and admin changes. IP addresses are stored as hashes.</p></div><span className="rounded-full bg-brand-light px-3 py-1 text-xs font-semibold text-neutral-600">{securityAlerts.filter((alert) => !alert.resolvedAt).length} to review</span></div>
                    {securityAlerts.length ? <div className="divide-y divide-neutral-100">
                      {securityAlerts.map((alert) => <article key={alert.id} className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-start sm:justify-between">
                        <div className="min-w-0"><div className="flex flex-wrap items-center gap-2"><span className={`rounded-full px-2 py-0.5 text-[11px] font-bold uppercase ${alert.severity === "critical" ? "bg-red-100 text-red-800" : alert.severity === "warning" ? "bg-amber-100 text-amber-800" : "bg-blue-100 text-blue-800"}`}>{alert.severity}</span><span className="text-xs font-semibold text-neutral-500">{alert.actorRole}{alert.actorEmail ? ` · ${alert.actorEmail}` : ""}</span><time className="text-xs text-neutral-500">{new Date(alert.createdAt).toLocaleString("en-IN")}</time></div><p className="mt-2 break-words text-sm font-medium text-brand-black">{alert.summary}</p>{alert.ipHash && <p className="mt-1 break-all text-[11px] text-neutral-500">Private IP hash: {alert.ipHash}</p>}</div>
                        <div className="flex flex-wrap gap-2">
                          {(alert.severity === "warning" || alert.severity === "critical") && alert.ipHash && <button type="button" disabled={securityBusyKey === `network:${alert.ipHash}`} onClick={() => void handleToggleBlockedIp(alert.ipHash, !blockedIpHashes.includes(alert.ipHash))} className="inline-flex min-h-10 shrink-0 items-center justify-center gap-2 rounded-lg border border-amber-300 px-3 text-xs font-semibold text-amber-900 disabled:opacity-50">{securityBusyKey === `network:${alert.ipHash}` && <Loader2 className="h-3.5 w-3.5 animate-spin" />}{blockedIpHashes.includes(alert.ipHash) ? "Unblock network" : "Block network"}</button>}
                          {!alert.resolvedAt && <button type="button" disabled={securityBusyKey === alert.id} onClick={() => void handleReviewAlert(alert)} className="inline-flex min-h-10 shrink-0 items-center justify-center gap-2 rounded-lg border border-neutral-300 px-3 text-xs font-semibold text-brand-black disabled:opacity-50">{securityBusyKey === alert.id && <Loader2 className="h-3.5 w-3.5 animate-spin" />}Mark reviewed</button>}
                        </div>
                        {alert.resolvedAt && <span className="shrink-0 text-xs font-semibold text-emerald-700">Reviewed</span>}
                      </article>)}
                    </div> : <div className="px-5 py-12 text-center"><ShieldCheck className="mx-auto h-8 w-8 text-emerald-600" /><p className="mt-3 font-semibold text-brand-black">No activity alerts yet</p><p className="mt-1 text-sm text-neutral-600">Account changes and public repair requests will appear here.</p></div>}
                  </section>
                </div>
              )}

              {/* SERVICES TAB */}
              {tab === "services" && (
                <div className="space-y-5">
                  <div className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
                    <p className="text-sm text-neutral-600">
                      Manage repair services shown on the website ({services.length} total).
                    </p>
                    <button
                      type="button"
                      onClick={openNewServiceModal}
                      className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-brand-red px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-brand-red-hover sm:w-auto"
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
                                className="inline-flex min-h-10 items-center gap-1 rounded-md border border-neutral-300 px-2.5 text-xs font-medium text-brand-black hover:bg-brand-light"
                              >
                                <Pencil className="h-3.5 w-3.5" />
                                <span>Edit</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteService(svc.id)}
                                disabled={pendingServiceDeletes.has(svc.id)}
                                className="inline-flex min-h-10 min-w-10 items-center justify-center rounded-md border border-red-200 p-1.5 text-brand-red hover:bg-red-50 disabled:cursor-wait disabled:opacity-50"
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

                  {adminUser.role === "admin" && <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-neutral-200 bg-brand-light p-4">
                    <input type="checkbox" checked={settingsForm.googleAuthEnabled} onChange={(e) => setSettingsForm({ ...settingsForm, googleAuthEnabled: e.target.checked })} className="mt-1 h-4 w-4 accent-brand-red" />
                    <span><span className="block text-sm font-semibold text-brand-black">Allow Google sign-in for active admin and staff accounts</span><span className="mt-1 block text-xs leading-relaxed text-neutral-600">Requires GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET on the server. Google email must match an active account created here.</span></span>
                  </label>}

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
  pendingDeleteIds = new Set(),
  loading = false,
  loadingMore = false,
  hasMore = false,
  error = null,
  searchQuery = "",
  onLoadMore,
  onRetry,
  desktopSentinelRef,
  mobileSentinelRef,
  sentinelIndex = -1,
}: {
  rows: InquiryRow[];
  onView: (row: InquiryRow) => void;
  onDelete: (id: string) => void;
  pendingDeleteIds?: Set<string>;
  loading?: boolean;
  loadingMore?: boolean;
  hasMore?: boolean;
  error?: string | null;
  searchQuery?: string;
  onLoadMore?: () => void;
  onRetry?: () => void;
  desktopSentinelRef?: React.RefObject<HTMLTableRowElement | null>;
  mobileSentinelRef?: React.RefObject<HTMLDivElement | null>;
  sentinelIndex?: number;
}) {
  if (!rows.length) {
    return (
      <div className="px-5 py-12 text-center">
        {loading ? <Loader2 className="mx-auto h-6 w-6 animate-spin text-brand-red" aria-label="Loading inquiries" /> : error ? (
          <div role="alert" className="space-y-3 text-sm text-neutral-600">
            <p>{error}</p>
            <button type="button" onClick={onRetry} className="min-h-10 rounded-lg bg-brand-red px-4 font-semibold text-white">Retry</button>
          </div>
        ) : (
          <div className="space-y-1 text-sm text-neutral-600">
            <p className="font-semibold text-brand-black">{searchQuery ? "No matching inquiries" : "No inquiries yet"}</p>
            <p>{searchQuery ? "Try a different name, phone, TV brand, or status." : "New repair requests will appear here when customers submit the contact form."}</p>
          </div>
        )}
      </div>
    );
  }

  return (
    <div>
      {loading && <div className="flex items-center justify-center gap-2 px-4 py-3 text-xs text-neutral-500" aria-live="polite"><Loader2 className="h-4 w-4 animate-spin text-brand-red" /> Refreshing inquiries…</div>}
      <div className="hidden overflow-x-auto md:block">
      <table className="w-full min-w-[760px] text-left text-sm">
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
          {rows.map((row, index) => (
            <tr key={row.id} ref={index === sentinelIndex ? desktopSentinelRef : undefined} className="hover:bg-brand-light/40 transition-colors">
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
                    className="inline-flex min-h-10 items-center gap-1 rounded-md border border-neutral-300 px-2.5 text-xs font-medium text-brand-black hover:bg-brand-light"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    <span>View</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onDelete(row.id)}
                    disabled={pendingDeleteIds.has(row.id)}
                    className="inline-flex min-h-10 min-w-10 items-center justify-center rounded-md border border-red-200 p-1.5 text-brand-red hover:bg-red-50 disabled:cursor-wait disabled:opacity-50"
                    aria-label={`Delete inquiry from ${row.customerName}`}
                  >
                    {pendingDeleteIds.has(row.id) ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-3.5 w-3.5" />}
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      </div>

      <div className="space-y-3 p-3 md:hidden">
        {rows.map((row, index) => (
          <article key={row.id} ref={index === sentinelIndex ? mobileSentinelRef : undefined} className="rounded-xl border border-neutral-200 bg-white p-4">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <h3 className="break-words font-semibold text-brand-black">{row.customerName}</h3>
                <p className="mt-0.5 text-sm text-neutral-600">{row.mobileNumber}</p>
              </div>
              <span className={`shrink-0 rounded-full border px-2.5 py-1 text-[11px] font-semibold ${STATUS_BADGE[row.status]}`}>{row.status}</span>
            </div>
            <p className="mt-3 break-words text-sm font-medium text-brand-black">{row.tvBrand}{row.tvModel ? ` · ${row.tvModel}` : ""}</p>
            <p className="mt-1 line-clamp-2 text-xs text-neutral-600">{row.problemDescription}</p>
            <div className="mt-3 flex items-center justify-between gap-3 border-t border-neutral-100 pt-3">
              <time className="text-xs text-neutral-500">{new Date(row.createdAt).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })}</time>
              <div className="flex gap-2">
                <button type="button" onClick={() => onView(row)} className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-neutral-300 px-3 text-xs font-semibold text-brand-black"><Eye className="h-4 w-4" /> View</button>
                <button type="button" onClick={() => onDelete(row.id)} disabled={pendingDeleteIds.has(row.id)} aria-label={`Delete inquiry from ${row.customerName}`} className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg border border-red-200 text-brand-red disabled:opacity-50">
                  {pendingDeleteIds.has(row.id) ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>

      {(hasMore || loadingMore || error) && (
        <div className="border-t border-neutral-100 px-4 py-4 text-center" aria-live="polite">
          {error ? <div className="flex flex-col items-center gap-2 text-sm text-red-700"><span>{error}</span><button type="button" onClick={onLoadMore} className="min-h-10 rounded-lg border border-neutral-300 px-4 font-semibold">Retry loading more</button></div> : loadingMore ? <div className="inline-flex items-center gap-2 text-sm text-neutral-600"><Loader2 className="h-4 w-4 animate-spin" /> Loading next 50…</div> : <button type="button" onClick={onLoadMore} className="min-h-10 rounded-lg border border-neutral-300 px-4 text-sm font-semibold text-brand-black hover:bg-brand-light">Load next 50</button>}
        </div>
      )}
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
