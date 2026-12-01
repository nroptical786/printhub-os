import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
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

import { OperatorHeader } from "@/components/shell/operator-shell";
import { Badge } from "@/components/ui/badge";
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
import { useDemo } from "@/demo/store";

export const Route = createFileRoute("/operator/staff")({
  head: () => ({
    meta: [
      { title: "Staff & Permissions — Shop Admin — Shop OS" },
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
    description: "Accept, print, retry & complete customer jobs",
    icon: Printer,
  },
];

function OperatorStaffManagement() {
  const {
    scopedStaff,
    currentShop,
    createStaff,
    toggleStaffPermission,
    toggleStaffActive,
    resetStaffPassword,
  } = useDemo();

  const [selectedId, setSelectedId] = useState<string>(scopedStaff[0]?.id ?? "");
  const [newStaffOpen, setNewStaffOpen] = useState(false);
  const [newName, setNewName] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [newRole, setNewRole] = useState("Counter Operator");
  const [newPassword, setNewPassword] = useState("Staff@123");

  const selectedStaff = scopedStaff.find((s) => s.id === selectedId) ?? scopedStaff[0] ?? null;

  const handleCreateStaff = () => {
    if (!newName.trim() || !newEmail.trim()) {
      toast.error("Please fill in staff name and email");
      return;
    }
    const created = createStaff({
      name: newName,
      email: newEmail,
      roleTitle: newRole,
      password: newPassword,
    });
    setSelectedId(created.id);
    setNewName("");
    setNewEmail("");
    setNewStaffOpen(false);
    toast.success(`Staff account created for ${created.name}`);
  };

  return (
    <div className="mx-auto w-full max-w-6xl px-4 pt-6 md:px-8 md:pt-10 pb-16 space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <OperatorHeader
          title="Staff & Permissions"
          subtitle={`Manage employees at ${currentShop?.name ?? "your shop"} with granular tool switches`}
        />

        <Dialog open={newStaffOpen} onOpenChange={setNewStaffOpen}>
          <DialogTrigger asChild>
              <Button variant="hero" className="rounded-2xl gap-2 self-start md:self-auto">
                <UserPlus className="size-4" /> Add Staff Member
              </Button>
          </DialogTrigger>
          <DialogContent className="rounded-4xl max-w-md">
            <DialogHeader>
              <DialogTitle>Add Staff Member</DialogTitle>
              <DialogDescription>
                Create a demo staff login scoped strictly to {currentShop?.name}.
              </DialogDescription>
            </DialogHeader>

              <div className="space-y-3.5 py-2">
                <div className="space-y-1.5">
                  <Label>Full Name</Label>
                  <Input
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    placeholder="e.g. Ramesh Patel"
                    className="rounded-2xl"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Work Email</Label>
                  <Input
                    type="email"
                    value={newEmail}
                    onChange={(e) => setNewEmail(e.target.value)}
                    placeholder="ramesh@shopos.demo"
                    className="rounded-2xl"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Role Title</Label>
                  <Input
                    value={newRole}
                    onChange={(e) => setNewRole(e.target.value)}
                    placeholder="Counter Operator"
                    className="rounded-2xl"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Demo Password</Label>
                  <Input
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="rounded-2xl"
                  />
                </div>
              </div>

              <DialogFooter>
                  <Button variant="ghost" onClick={() => setNewStaffOpen(false)} className="rounded-2xl">
                    Cancel
                  </Button>
                    <Button variant="hero" onClick={handleCreateStaff} className="rounded-2xl">
                      Create Account
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  {/* Staff List */}
                  <div className="surface-card p-5 space-y-3">
                    <div className="flex items-center justify-between pb-2 border-b border-border/60">
                      <h2 className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-2">
                        <Users className="size-4 text-primary" /> Shop Staff ({scopedStaff.length})
                      </h2>
                    </div>

                    <div className="space-y-2">
                        {
                          scopedStaff.map((member) => {
                            const isSelected = selectedStaff?.id === member.id;
                            return (
                                <button
                  key={member.id}
                  onClick={() => setSelectedId(member.id)}
                                className={`w-full text-left p-4 rounded-3xl transition-all border ${isSelected
                                      ? "bg-primary-soft/70 border-primary shadow-soft"
                                      : "bg-background/60 hover:bg-muted/50 border-border/60"
                                  }`}
                              >
                                  <div className="flex items-center justify-between gap-2">
                                    <div>
                                      <p className="font-bold text-sm text-foreground">{member.name}</p>
                                      <p className="text-xs text-muted-foreground">{member.roleTitle}</p>
                                    </div>
                    <Badge
                      variant="secondary"
                      className={`text-[10px] font-bold uppercase border-none ${
                        member.active
                          ? "bg-success-soft text-success"
                          : "bg-muted text-muted-foreground"
                      }`}
                    >
                      {member.active ? "Active" : "Inactive"}
                    </Badge>
                  </div>
                  <div className="mt-2.5 flex items-center justify-between text-[11px] text-muted-foreground pt-2 border-t border-border/40">
                    <span>{member.permissions.length} Tools Enabled</span>
                    <span>Last active: {member.lastActive}</span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Permission Editor */}
        <div className="lg:col-span-2">
          {selectedStaff ? (
            <div className="surface-card p-6 space-y-6 shadow-soft">
              <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-border/60">
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-xl font-extrabold">{selectedStaff.name}</h2>
                    <Badge className="bg-primary-soft text-primary border-none text-xs font-bold">
                      {selectedStaff.roleTitle}
                    </Badge>
                  </div>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {selectedStaff.email} · Demo password: <code className="font-mono">{selectedStaff.password}</code>
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <Button
                    size="sm"
                    variant="outline"
                    className="rounded-2xl text-xs gap-1.5"
                    onClick={() => {
                      resetStaffPassword(selectedStaff.id, "Staff@123");
                      toast.success(`Demo password reset to Staff@123 for ${selectedStaff.name}`);
                    }}
                  >
                                    <KeyRound className="size-3.5" /> Reset Password
                                  </Button>
                                  <div className="flex items-center gap-2">
                                    <Label className="text-xs font-semibold">Active</Label>
                                    <Switch
                                      checked={selectedStaff.active}
                                      onCheckedChange={() => {
                                        toggleStaffActive(selectedStaff.id);
                                        toast.info(`Updated status for ${selectedStaff.name}`);
                                      }}
                                    />
                                  </div>
                                </div>
                              </div>

                            <div>
                              <div className="flex items-center justify-between mb-3">
                                <div>
                                    <h3 className="text-sm font-bold flex items-center gap-2">
                                      <ShieldCheck className="size-4 text-primary" /> Granular Tool Permissions
                                    </h3>
                                    <p className="text-xs text-muted-foreground">
                                      Disabled tools are hidden and blocked on the Staff dashboard and direct URLs.
                                    </p>
                                </div>
                                <Badge variant="secondary" className="bg-primary-soft text-primary border-none font-bold">
                                  {selectedStaff.permissions.length} / {TOOL_PERMISSIONS.length}
                                </Badge>
                              </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
                                  {TOOL_PERMISSIONS.map((tool) => {
                                    const isGranted = selectedStaff.permissions.includes(tool.key);
                                    const Icon = tool.icon;
                                    return (
                      <div
                        key={tool.key}
                        className={`p-4 rounded-3xl border transition-all flex items-start justify-between gap-3 ${
                          isGranted
                            ? "bg-card border-primary/30 shadow-soft"
                            : "bg-muted/40 border-border/60 opacity-70"
                        }`}
                      >
                        <div className="flex items-start gap-3">
                          <span className="p-2 rounded-2xl bg-primary-soft text-primary shrink-0">
                            <Icon className="size-4" />
                          </span>
                          <div>
                            <p className="text-xs font-bold">{tool.label}</p>
                            <p className="text-[11px] text-muted-foreground leading-tight mt-0.5">
                              {tool.description}
                            </p>
                          </div>
                        </div>
                        <Switch
                          checked={isGranted}
                          onCheckedChange={() => {
                            toggleStaffPermission(selectedStaff.id, tool.key);
                            toast.success(`${tool.label} ${isGranted ? "disabled" : "enabled"}`);
                          }}
                          aria-label={`Toggle ${tool.label}`}
                        />
                      </div>
                                );
                  })}
                              </div>
                            </div>

                            <div className="p-4 rounded-3xl bg-primary-soft/50 border border-primary/20 flex items-start gap-3 text-xs text-muted-foreground">
                              <Lock className="size-4 text-primary shrink-0 mt-0.5" />
                              <div>
                                <p className="font-semibold text-foreground">Role & Shop Isolation</p>
                                <p className="mt-0.5">
                                  Permissions persist in the shared demo store. Sign in as {selectedStaff.email} to verify tool gating live.
                                </p>
                              </div>
                            </div>
            </div>
          ) : null}
                  </div>
                </div>
              </div>
              );
}
