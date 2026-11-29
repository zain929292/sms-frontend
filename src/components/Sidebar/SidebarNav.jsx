
import React, { memo } from "react";
import SidebarGroup from "./SidebarNavComponents/SidebarGroup";
import { useRolePermissions } from "../../hook/Role&Permissions/useRolePermission";
import { formatSidebarGroups } from "./SidebarNavComponents/SidebarData";

export const SidebarNav = memo(({ collapsed, onNavigate }) => {
  const { modules, loading, error } = useRolePermissions();

  const groups = formatSidebarGroups(modules);

  if (loading && !modules.length) {
    return (
      <nav className="px-3 py-4">
        <p className="text-sm text-gray-400">
          Loading menu...
        </p>
      </nav>
    );
  }

  if (error) {
    return (
      <nav className="px-3 py-4">
        <div className="rounded-md bg-red-50 p-3">
          <p className="text-sm font-medium text-red-600">
            {error.message}
          </p>

          {error.permission && (
            <div className="mt-2 space-y-1 text-xs text-gray-600">
              <p>
                Module: {error.permission.module}
              </p>
              <p>
                Page: {error.permission.page}
              </p>
              <p>
                Action: {error.permission.action}
              </p>
            </div>
          )}
        </div>
      </nav>
    );
  }

  return (
    <nav className="px-3 py-4 space-y-6">
      {groups.map((group) => (
        <SidebarGroup
          key={group.moduleName}
          group={group}
          collapsed={collapsed}
          onNavigate={onNavigate}
        />
      ))}
    </nav>
  );
});
