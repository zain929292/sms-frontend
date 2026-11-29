
import { useCallback, useEffect, useState } from "react";
import { getRolePermission } from "../../redux/api_data/role&permissionApi/RolePermissionAPi";

const CACHE_PREFIX = "rolePermissions_";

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
    const userId = user?.id ?? user?.user_id ?? user?.email ?? "unknown";

    if (roleId == null) return null;

    return {
      user,
      roleId,
      cacheKey: `${CACHE_PREFIX}${userId}_role_${roleId}`,
    };
  } catch {
    return null;
  }
};

const getCachedModules = (cacheKey) => {
  try {
    const cached = localStorage.getItem(cacheKey);

    if (!cached) return null;

    const parsed = JSON.parse(cached);

    return Array.isArray(parsed.modules) ? parsed.modules : null;
  } catch {
    return null;
  }
};

const saveCachedModules = (cacheKey, modules) => {
  try {
    localStorage.setItem(
      cacheKey,
      JSON.stringify({
        modules,
        updatedAt: Date.now(),
      })
    );
  } catch (error) {
    console.error("Failed to cache sidebar permissions:", error);
  }
};

/* -------------------------------------------------------------------------- */
/*                              Cache Management                              */
/* -------------------------------------------------------------------------- */

export const clearRolePermissionCache = () => {
  Object.keys(localStorage).forEach((key) => {
    if (key.startsWith(CACHE_PREFIX)) {
      localStorage.removeItem(key);
    }
  });

  pendingRequests.clear();
};

/* -------------------------------------------------------------------------- */
/*                              Custom Hook                                   */
/* -------------------------------------------------------------------------- */

export const useRolePermissions = () => {
  const [modules, setModules] = useState(() => {
    const context = getUserContext();

    if (!context) return [];

    return getCachedModules(context.cacheKey) || [];
  });

  const [loading, setLoading] = useState(() => {
    const context = getUserContext();

    if (!context) return false;

    return getCachedModules(context.cacheKey) === null;
  });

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

      const { roleId, cacheKey } = context;

      // Check localStorage first.
      const cachedModules = getCachedModules(cacheKey);

      if (cachedModules !== null) {
        setModules(cachedModules);

        // Use existing cached data without another API request.
        if (!forceRefresh) {
          setLoading(false);
          return;
        }
      }

      setLoading(cachedModules === null);

      // Prevent duplicate requests for the same user and role.
      let request = pendingRequests.get(cacheKey);

      if (!request) {
        request = getRolePermission({
          role_id: roleId,
        });

        pendingRequests.set(cacheKey, request);
      }

      const response = await request;

      const fetchedModules = response.data?.data || [];

      // Save latest response.
      saveCachedModules(cacheKey, fetchedModules);

      setModules(fetchedModules);
      setError(null);
    } catch (err) {
      const context = getUserContext();

      const cachedModules = context
        ? getCachedModules(context.cacheKey)
        : null;

      // Keep existing cached menu if API fails.
      if (cachedModules !== null) {
        setModules(cachedModules);
        setError(null);
      } else {
        setModules([]);

        setError({
          message:
            err.response?.data?.message ||
            err.message ||
            "Failed to fetch modules",
          permission: err.response?.data?.permission || null,
        });
      }
    } finally {
      const context = getUserContext();

      if (context) {
        pendingRequests.delete(context.cacheKey);
      }

      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchModules();
  }, [fetchModules]);

  return {
    modules,
    loading,
    error,
    fetchModules,
  };
};
