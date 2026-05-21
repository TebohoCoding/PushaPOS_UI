import { BadgeCheck, Clock3, Phone, Users2 } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

import { PageHeader } from "@/components/layout/page-header";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { getStaffMembers } from "@/lib/queries";
import { formatNumber } from "@/lib/utils";
import type { StaffMember } from "@/types";

export function ManagerStaffPage() {
  const [staffMembers, setStaffMembers] = useState<StaffMember[]>([]);

  useEffect(() => {
    void getStaffMembers().then(setStaffMembers);
  }, []);

  const summary = useMemo(
    () => ({
      total: staffMembers.length,
      active: staffMembers.filter((member) => member.isActive).length,
      frontline: staffMembers.filter((member) =>
        member.roleNames.some((role) => role === "Server" || role === "Cashier"),
      ).length,
      kitchen: staffMembers.filter((member) =>
        member.roleNames.some((role) => role === "Kitchen Staff"),
      ).length,
    }),
    [staffMembers],
  );

  return (
    <div className="space-y-6">
      <PageHeader
        description="A single view of rostered team members, contact details, access roles, and status."
        eyebrow="People & shifts"
        title="Staff directory"
      />

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {[
          { label: "Staff members", value: summary.total, icon: Users2 },
          { label: "Active profiles", value: summary.active, icon: BadgeCheck },
          { label: "Frontline team", value: summary.frontline, icon: Clock3 },
          { label: "Kitchen team", value: summary.kitchen, icon: Phone },
        ].map(({ icon: Icon, label, value }) => (
          <Card key={label}>
            <CardContent className="flex items-center justify-between p-6">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                  {label}
                </p>
                <p className="mt-3 text-3xl font-semibold">{formatNumber(value)}</p>
              </div>
              <div className="rounded-2xl bg-brand-soft p-3 text-brand">
                <Icon className="size-5" />
              </div>
            </CardContent>
          </Card>
        ))}
      </section>

      <Card>
        <CardContent className="p-0">
          {staffMembers.length === 0 ? (
            <div className="p-6">
              <EmptyState
                description="Staff profiles from `staff_members`, plus their role links, will appear here."
                icon={Users2}
                title="No staff profiles yet"
              />
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Team member</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Phone</TableHead>
                  <TableHead>Employee #</TableHead>
                  <TableHead>Roles</TableHead>
                  <TableHead>Active</TableHead>
                  <TableHead>Clock-in</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {staffMembers.map((member) => (
                  <TableRow key={member.id}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <Avatar>
                          <AvatarFallback label={member.fullName} />
                        </Avatar>
                        <div>
                          <p className="font-semibold">{member.fullName}</p>
                          <p className="text-sm text-muted-foreground">
                            {member.branchId || "Branch assignment pending"}
                          </p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>{member.email || "Not set"}</TableCell>
                    <TableCell>{member.phone || "Not set"}</TableCell>
                    <TableCell>{member.employeeNumber || "Not set"}</TableCell>
                    <TableCell>
                      <div className="flex flex-wrap gap-2">
                        {member.roleNames.length > 0 ? (
                          member.roleNames.map((role) => (
                            <Badge key={`${member.id}-${role}`} variant="brand">
                              {role}
                            </Badge>
                          ))
                        ) : (
                          <Badge variant="outline">Role pending</Badge>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant={member.isActive ? "success" : "danger"}>
                        {member.isActive ? "Active" : "Inactive"}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge variant={member.clockedIn ? "brand" : "outline"}>
                        {member.clockedIn ? "Clocked in" : "Off shift"}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

