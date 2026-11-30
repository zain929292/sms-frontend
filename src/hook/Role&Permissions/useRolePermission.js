
import { useCallback, useEffect, useMemo, useState } from "react";
import { getRolePermission } from "../../redux/api_data/role&permissionApi/RolePermissionAPi";

// Shared requests prevent duplicate API calls across components.
const pendingRequests = new Map();

/* -------------------------------------------------------------------------- */
/*                                  Helpers                                   */
/* -------------------------------------------------------------------------- */

const getUserContext = () => {
  try {
    const storedUser = localStorage.getItem("user");
    const user = storedUser ? JSON.parse(storedUser) : null;

    const roleId = user?.role;

    if (roleId == null) return null;

    return {
      roleId,
      userId: user?.id ?? user?.user_id ?? user?.email ?? "unknown",
      requestKey: `role_${user?.id ?? user?.user_id ?? user?.email ?? "unknown"}_${roleId}`,
    };
  } catch {
    return null;
  }
};

/* -------------------------------------------------------------------------- */
/*                              Custom Hook                                   */
/* -------------------------------------------------------------------------- */

export const useRolePermissions = () => {
  const [modules, setModules] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchModules = useCallback(async (forceRefresh = false) => {
    try {
      setError(null);

      const context = getUserContext();

      if (!context) {
        setModules([]);
        setError({ message: "User role not found" });
        setLoading(false);
        return;
      }

      const { roleId, requestKey } = context;

      // Prevent duplicate requests for the same user and role.
      let request = pendingRequests.get(requestKey);

      if (!request || forceRefresh) {
        request = getRolePermission({
          role_id: roleId,
        });

        pendingRequests.set(requestKey, request);
      }

      const response = await request;

      const fetchedModules = response.data?.data || [];

      setModules(fetchedModules);
      setError(null);
    } catch (err) {
      setModules([]);

      setError({
        message:
          err.response?.data?.message ||
          err.message ||
          "Failed to fetch modules",
        permission: err.response?.data?.permission || null,
      });
    } finally {
      const context = getUserContext();

      if (context) {
        pendingRequests.delete(context.requestKey);
      }

      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchModules();
  }, [fetchModules]);

  const memoizedModules = useMemo(() => modules, [modules]);

  return {
    modules: memoizedModules,
    loading,
    error,
    fetchModules,
  };
};
