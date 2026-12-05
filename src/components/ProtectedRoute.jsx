import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useState, useEffect } from "react";

/**
 * Checks both:
 * 1. sessionStorage.adminAccess === "true"  (set on successful login)
 * 2. sessionStorage.adminToken is a non-expired JWT
 *
 * Both must be present. Clears when the tab closes (sessionStorage).
 */
function decodeJwtExpiry(token) {
  try {
    const payload = JSON.parse(atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')));
    return payload.exp ? payload.exp * 1000 : null;
  } catch {
    return null;
  }
}

function isTokenValid() {
  const access = sessionStorage.getItem("adminAccess");
  const token  = sessionStorage.getItem("adminToken");
  if (access !== "true" || !token) return false;
  const exp = decodeJwtExpiry(token);
  if (exp && Date.now() > exp) {
    // Token expired — clean up
    sessionStorage.removeItem("adminAccess");
    sessionStorage.removeItem("adminToken");
    return false;
  }
  return true;
}

export default function ProtectedRoute() {
  const location = useLocation();
  const [hasAccess, setHasAccess] = useState(isTokenValid);

  useEffect(() => {
    if (!isTokenValid()) { setHasAccess(false); return; }

    const handleStorage = () => setHasAccess(isTokenValid());
    window.addEventListener("storage", handleStorage);

    // Poll every 5 seconds to catch token expiry
    const interval = setInterval(() => {
      if (!isTokenValid()) setHasAccess(false);
    }, 5000);

    return () => {
      window.removeEventListener("storage", handleStorage);
      clearInterval(interval);
    };
  }, [location.pathname]);

  if (!hasAccess) return <Navigate to="/admin" replace />;

  return <Outlet />;
}
