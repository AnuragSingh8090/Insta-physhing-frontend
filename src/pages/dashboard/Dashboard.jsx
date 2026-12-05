import { useState, useEffect } from "react";
import { Outlet, useNavigate } from "react-router-dom";
import { io } from "socket.io-client";
import Navbar from "../../components/navbar/Navbar";
import InstagramEndpoints from "../../services/api-endpoints";

export default function Dashboard() {
  const [uptime, setUptime] = useState(0);
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [emailService, setEmailService] = useState('hostinger');  // default: hostinger
  const [linksEnabled, setLinksEnabled] = useState(false);
  const [settingsLoaded, setSettingsLoaded] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    if (sessionStorage.getItem("adminAccess") !== "true" || !sessionStorage.getItem("adminToken")) {
      navigate("/admin", { replace: true });
    }
  }, [navigate]);

  // Fetch backend uptime on mount to seed the counter correctly
  useEffect(() => {
    fetch(`${InstagramEndpoints.backendBaseUrl}/api/health`)
      .then(r => r.json())
      .then(d => {
        if (d.data?.uptime !== undefined) {
          setUptime(d.data.uptime);
        }
      })
      .catch(() => {});
  }, []);

  // Increment every second from the seeded backend uptime
  useEffect(() => {
    const t = setInterval(() => setUptime((u) => u + 1), 1000);
    return () => clearInterval(t);
  }, []);

  // Load settings from DB on mount
  useEffect(() => {
    fetch(`${InstagramEndpoints.backendBaseUrl}/api/health/settings`)
      .then(r => r.json())
      .then(d => {
        if (d.data) {
          setEmailService(d.data.emailService || 'hostinger');
          setLinksEnabled(!!d.data.linksEnabled);
        }
        setSettingsLoaded(true);
      })
      .catch(() => setSettingsLoaded(true));
  }, []);

  // Listen for real-time settings changes from other clients via socket
  useEffect(() => {
    const socket = io(InstagramEndpoints.backendBaseUrl, {
      transports: ["websocket", "polling"],
    });
    socket.on("settingsUpdated", (data) => {
      if (data.emailService !== undefined) setEmailService(data.emailService);
      if (data.linksEnabled !== undefined) setLinksEnabled(data.linksEnabled);
    });
    return () => socket.disconnect();
  }, []);

  // Save settings to DB when toggled
  const handleToggleEmail = () => {
    const next = emailService === 'gmail' ? 'hostinger' : 'gmail';
    setEmailService(next);
    fetch(`${InstagramEndpoints.backendBaseUrl}/api/health/settings`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ emailService: next }),
    }).catch(() => {});
  };

  const handleToggleLinks = () => {
    const next = !linksEnabled;
    setLinksEnabled(next);
    fetch(`${InstagramEndpoints.backendBaseUrl}/api/health/settings`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ linksEnabled: next }),
    }).catch(() => {});
  };

  return (
    <div className="dashboard-root h-screen flex flex-col overflow-hidden bg-[#060d1c] text-[#a0bce0] font-mono">
      <div
        className="pointer-events-none fixed inset-0 -z-10 bg-[#060d1c]"
        style={{
          backgroundImage:
            "linear-gradient(rgba(30,60,120,0.15) 1px, transparent 1px), linear-gradient(90deg, rgba(30,60,120,0.15) 1px, transparent 1px)",
          backgroundSize: "32px 32px",
        }}
      />

      <Navbar
        uptime={uptime}
        autoRefresh={autoRefresh}
        onToggleAutoRefresh={() => setAutoRefresh((v) => !v)}
        emailService={emailService}
        onToggleEmail={handleToggleEmail}
        linksEnabled={linksEnabled}
        onToggleLinks={handleToggleLinks}
      />

      <Outlet context={{ autoRefresh, emailService, linksEnabled }} />
    </div>
  );
}
