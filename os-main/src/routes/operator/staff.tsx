import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useState } from "react";
import {
  Camera,
  CreditCard,
  FileText,
  KeyRound,
  Lock,
  Minimize2,
  Palette,
  Printer,
  QrCode,
  ShieldCheck,
  UserPlus,
  Users,
} from "lucide-react";
import { toast } from "sonner";

import { AppleCard, AppleEmptyState, AppleStatusPill } from "@/components/apple-ui";
import { OperatorHeader } from "@/components/shell/operator-shell";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { apiFetch } from "@/lib/api";

export const Route = createFileRoute("/operator/staff")({
  head: () => ({
    meta: [
      { title: "Staff & Permissions — SkipPrint" },
      { name: "description", content: "Manage staff accounts and granular tool permissions." },
    ],
  }),
  component: OperatorStaffManagement,
});

const TOOL_PERMISSIONS = [
  {
    key: "pdf_tools",
    label: "PDF Operations",
    description: "Merge, split, rotate, watermark & compress PDFs",
    icon: FileText,
  },
  {
    key: "photo_studio",
    label: "Passport & Photo Studio",
    description: "35×45mm, US Visa, 4×6 & A4 photo layouts",
    icon: Camera,
  },
  {
    key: "pvc_id",
    label: "PVC & ID Card Studio",
    description: "CR80 front/back layouts & cutting guides",
    icon: CreditCard,
  },
  {
    key: "design_studio",
    label: "Design Studio",
    description: "Resumes, biodata, notices & certificates",
    icon: Palette,
  },
  {
    key: "image_tools",
    label: "Image Optimization",
    description: "Target KB compression, JPG/PNG/WebP conversion",
    icon: Minimize2,
  },
  {
    key: "quick_services",
    label: "Quick Counter Services",
    description: "Xerox, lamination, binding, receipts & BharatQR",
    icon: QrCode,
  },
  {
    key: "print_queue",
    label: "Print Queue",
    description: "Accept, print, complete & collect customer jobs",
    icon: Printer,
  },
];

interface StaffMember {
  id: string;
  name: string;
  email: string;
  role_title: string;
  active: boolean;
  permissions: string[];
  last_active_at: string | null;
}

function OperatorStaffManagement() {
  const [staff, setStaff] = useState<StaffMember[]>([]);
  const [selectedId, setSelectedId] = useState<string>("");
  const [newStaffOpen, setNewStaffOpen] = useState(false);
  const [newName, setNewName] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [newRole, setNewRole] = useState("Counter Operator");
  const [newPassword, setNewPassword] = useState("");

  const loadStaff = useCallback(async () => {
    const res = await apiFetch<{ ok: boolean; staff?: StaffMember[] }>("/api/operator/staff");
    if (res.ok && res.data.staff) {
      setStaff(res.data.staff);
      setSelectedId((cur) => cur || res.data.staff![0]?.id || "");
    }
  }, []);

  useEffect(() => {
    void loadStaff();
  }, [loadStaff]);

  const selectedStaff = staff.find((s) => s.id === selectedId) ?? staff[0] ?? null;

  const handleCreateStaff = async () => {
    if (!newName.trim() || !newEmail.trim() || newPassword.length < 8) {
      toast.error("Provide name, email, and a password (min 8 characters)");
      return;
    }
    const res = await apiFetch<{ ok: boolean; member?: StaffMember; error?: string }>("/api/operator/staff", {
      method: "POST",
      body: JSON.stringify({
        name: newName.trim(),
        email: newEmail.trim(),
        roleTitle: newRole.trim() || "Counter Operator",
        password: newPassword,
        permissions: ["print_queue", "pdf_tools"],
      }),
    });
    if (res.ok && res.data.member) {
      toast.success(`Staff account created for ${res.data.member.name}`);
      setSelectedId(res.data.member.id);
      setNewName("");
      setNewEmail("");
      setNewPassword("");
      setNewStaffOpen(false);
      await loadStaff();
    } else {
      toast.error(res.data.error || "Could not create staff account");
    }
  };

  const patchStaff = async (
    id: string,
    payload: { active?: boolean; permissions?: string[]; newPassword?: string },
    msg: string,
  ) => {
    const res = await apiFetch("/api/operator/staff/" + id, {
      method: "PATCH",
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      toast.success(msg);
      await loadStaff();
    } else {
      toast.error(res.data.error || "Update failed");
    }
  };

  return (
    <div className="mx-auto w-full max-w-6xl px-4 pt-6 md:px-8 md:pt-10 pb-16 space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <OperatorHeader
          title="Staff & Permissions"
          subtitle="Manage shop employees with granular server-enforced tool switches"
        />

        <Dialog open={newStaffOpen} onOpenChange={setNewStaffOpen}>
          <DialogTrigger asChild>
            <Button className="rounded-full bg-[#007AFF] text-white hover:bg-[#0066CC] gap-2 self-start md:self-auto">
              <UserPlus className="size-4" /> Add Staff Member
            </Button>
          </DialogTrigger>
          <DialogContent className="rounded-4xl max-w-md">
            <DialogHeader>
              <DialogTitle>Add Staff Member</DialogTitle>
              <DialogDescription>
                Create a production staff login scoped strictly to your shop.
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-3.5 py-2">
              <div className="space-y-1.5">
                <Label>Full Name</Label>
                <Input
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="e.g. Ramesh Patel"
                  className="rounded-xl"
                />
              </div>
              <div className="space-y-1.5">
                <Label>Work Email</Label>
                <Input
                  type="email"
                  value={newEmail}
                  onChange={(e) => setNewEmail(e.target.value)}
                  placeholder="ramesh@yourshop.com"
                  className="rounded-xl"
                />
              </div>
              <div className="space-y-1.5">
                <Label>Role Title</Label>
                <Input
                  value={newRole}
                  onChange={(e) => setNewRole(e.target.value)}
                  placeholder="Counter Operator"
                  className="rounded-xl"
                />
              </div>
              <div className="space-y-1.5">
                <Label>Initial Password (min 8 chars)</Label>
                <Input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="rounded-xl"
                />
              </div>
            </div>

            <DialogFooter>
              <Button variant="ghost" onClick={() => setNewStaffOpen(false)} className="rounded-full">
                Cancel
              </Button>
              <Button onClick={() => void handleCreateStaff()} className="rounded-full bg-[#007AFF] text-white">
                Create Account
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {staff.length === 0 ? (
        <AppleEmptyState
          icon={Users}
          title="No staff members yet"
          description="Click Add Staff Member to create your first counter operator account."
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <AppleCard padding="md" className="space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-[#E5E5EA] dark:border-white/10">
              <h2 className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#8E8E93] flex items-center gap-2">
                <Users className="size-4 text-[#007AFF]" strokeWidth={1.75} /> Shop Staff ({staff.length})
              </h2>
            </div>

            <div className="space-y-2">
              {staff.map((member) => {
                const isSelected = selectedStaff?.id === member.id;
                return (
                  <button
                    key={member.id}
                    onClick={() => setSelectedId(member.id)}
                    className={`w-full text-left p-3.5 rounded-2xl transition-all border ${
                      isSelected
                        ? "bg-[#007AFF]/[0.07] border-[#007AFF]/40 shadow-xs"
                        : "bg-[#F5F5F7]/60 hover:bg-[#F5F5F7] border-[#E5E5EA] dark:bg-[#2C2C2E] dark:border-white/10"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <p className="font-semibold text-sm">{member.name}</p>
                        <p className="text-xs text-[#6E6E73] dark:text-[#8E8E93]">{member.role_title}</p>
                      </div>
                      <AppleStatusPill tone={member.active ? "green" : "gray"} dot>
                        {member.active ? "Active" : "Inactive"}
                      </AppleStatusPill>
                    </div>
                    <div className="mt-2.5 flex items-center justify-between text-[11px] text-[#6E6E73] pt-2 border-t border-[#E5E5EA]/70 dark:border-white/10">
                      <span>{member.permissions.length} Tools Enabled</span>
                      <span>
                        {member.last_active_at
                          ? new Date(member.last_active_at).toLocaleDateString("en-IN")
                          : "Never"}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </AppleCard>

          <div className="lg:col-span-2">
            {selectedStaff ? (
              <AppleCard padding="lg" className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#E5E5EA] dark:border-white/10">
                  <div>
                    <div className="flex items-center gap-2">
                      <h2 className="text-xl font-bold tracking-tight">{selectedStaff.name}</h2>
                      <AppleStatusPill tone="blue">{selectedStaff.role_title}</AppleStatusPill>
                    </div>
                    <p className="text-xs text-[#6E6E73] mt-0.5">{selectedStaff.email}</p>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <Button
                      size="sm"
                      variant="outline"
                      className="min-h-[38px] rounded-full text-xs font-semibold gap-1.5"
                      onClick={() => {
                        const pw = window.prompt("Enter new temporary password (min 8 chars)");
                        if (pw && pw.length >= 8) {
                          void patchStaff(selectedStaff.id, { newPassword: pw }, "Password updated");
                        }
                      }}
                    >
                      <KeyRound className="size-3.5" strokeWidth={1.75} /> Reset Password
                    </Button>
                    <div className="flex items-center gap-2">
                      <Label className="text-xs font-semibold">Active</Label>
                      <Switch
                        checked={selectedStaff.active}
                        onCheckedChange={(checked) =>
                          void patchStaff(
                            selectedStaff.id,
                            { active: checked },
                            `Updated status for ${selectedStaff.name}`,
                          )
                        }
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-3">
                    <div>
                      <h3 className="text-sm font-semibold flex items-center gap-2">
                        <ShieldCheck className="size-4 text-[#007AFF]" strokeWidth={1.75} /> Granular Tool Permissions
                      </h3>
                      <p className="text-xs text-[#6E6E73]">
                        Disabled tools are hidden and blocked on the server and Staff dashboard.
                      </p>
                    </div>
                    <AppleStatusPill tone="blue">
                      {selectedStaff.permissions.length} / {TOOL_PERMISSIONS.length}
                    </AppleStatusPill>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
                    {TOOL_PERMISSIONS.map((tool) => {
                      const isGranted = selectedStaff.permissions.includes(tool.key);
                      const Icon = tool.icon;
                      return (
                        <div
                          key={tool.key}
                          className="flex items-center justify-between gap-3 rounded-2xl border border-[#E5E5EA] bg-[#F5F5F7]/60 p-3.5 dark:border-white/10 dark:bg-[#2C2C2E]"
                        >
                          <div className="flex items-start gap-3">
                            <span className="p-2 rounded-xl bg-[#007AFF]/10 text-[#007AFF] shrink-0">
                              <Icon className="size-4" strokeWidth={1.75} />
                            </span>
                            <div>
                              <p className="text-xs font-semibold">{tool.label}</p>
                              <p className="text-[11px] text-[#6E6E73] leading-tight mt-0.5">
                                {tool.description}
                              </p>
                            </div>
                          </div>
                          <Switch
                            checked={isGranted}
                            onCheckedChange={(checked) => {
                              const next = checked
                                ? [...new Set([...selectedStaff.permissions, tool.key])]
                                : selectedStaff.permissions.filter((p) => p !== tool.key);
                              void patchStaff(
                                selectedStaff.id,
                                { permissions: next },
                                `${tool.label} ${checked ? "enabled" : "disabled"}`,
                              );
                            }}
                            aria-label={`Toggle ${tool.label}`}
                          />
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-[#007AFF]/[0.06] border border-[#007AFF]/15 flex items-start gap-3 text-xs text-[#6E6E73]">
                  <Lock className="size-4 text-[#007AFF] shrink-0 mt-0.5" strokeWidth={1.75} />
                  <div>
                    <p className="font-semibold text-[#1D1D1F] dark:text-white">Server-Enforced Shop Isolation</p>
                    <p className="mt-0.5">
                      Permissions and shop scoping are enforced by PostgreSQL &amp; Fastify middleware on every request.
                    </p>
                  </div>
                </div>
              </AppleCard>
            ) : null}
          </div>
        </div>
      )}
    </div>
  );
}
