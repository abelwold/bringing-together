import React, { useMemo, useState, useEffect } from "react";
import { NavLink, useLocation } from "react-router-dom";

function cx(...classes) {
  return classes.filter(Boolean).join(" ");
}

export default function Sidebar({ open, onClose, onLogout }) {
  const location = useLocation();

  const sections = useMemo(() => ([
    {
      id: "travel",
      label: "Travel",
      icon: "✈️",
      items: [
        { to: "/travel/add", label: "Add travel" },
        { to: "/travel/manage", label: "Manage travel" },
      ],
    },
    {
      id: "pictures",
      label: "Pictures",
      icon: "📸",
      items: [
        { to: "/pictures/add", label: "Add pictures" },
        { to: "/pictures/manage", label: "Manage pictures" },
      ],
    },
    {
      id: "documents",
      label: "Documents",
      icon: "📄",
      items: [
        { to: "/documents", label: "Add documents" },
        { to: "/manage-document", label: "Manage documents" },
      ],
    },
    {
      id: "wealth",
      label: "Family wealth",
      icon: "💰",
      items: [
        { to: "/wealth/add", label: "Add asset" },
        { to: "/wealth/timeline", label: "View timeline" },
      ],
    },
    {
      id: "finance",
      label: "Income tracker",
      icon: "📈",
      items: [
        { to: "/finance/add", label: "Add income or expense" },
        { to: "/finance/view", label: "View income or expense" },
      ],
    },
    {
      id: "residence",
      label: "Residence history",
      icon: "🏠",
      items: [
        { to: "/residence/add", label: "Add residence" },
        { to: "/residence-journey", label: "View residence history" },
      ],
    },
    {
      id: "account",
      label: "Account",
      icon: "👤",
      items: [
        { to: "/space", label: "Private space" },
        { to: "/tree", label: "Family tree" },
        { to: "/account/edit", label: "Change profile" },
        { to: "/account/password", label: "Change password" },
        { to: "/account/delete", label: "Delete account" },
      ],
    },
  ]), []);

  const inferOpenSection = () => {
    const found = sections.find(s => s.items.some(i => location.pathname.startsWith(i.to)));
    return found?.id || "travel";
  };

  const [openSection, setOpenSection] = useState(inferOpenSection());

  useEffect(() => {
    setOpenSection(inferOpenSection());
  }, [location.pathname]);

  return (
    <>
      <div
        className={cx("sidebar-backdrop d-md-none", open && "is-open")}
        onClick={onClose}
      />

      <aside className={cx("sidebar", open && "is-open")}>
        <div className="sidebar-top">
          <NavLink to="/" className="sidebar-brand" onClick={onClose}>
            <img
              src="/images/bringing_together_logo_transparent.png"
              alt="Bringing Together Logo"
              className="sidebar-logo"
            />
            <div className="sidebar-brand-text">
              <div className="sidebar-title">Bringing Together</div>
              <div className="sidebar-subtitle">Family dashboard</div>
            </div>
          </NavLink>
        </div>

        <div className="sidebar-scroll">
          {sections.map(section => (
            <div key={section.id} className="sidebar-section">
              <button
                className={cx("sidebar-section-btn", openSection === section.id && "active")}
                onClick={() => setOpenSection(openSection === section.id ? "" : section.id)}
                type="button"
              >
                <span className="sidebar-icon">{section.icon}</span>
                <span className="sidebar-label">{section.label}</span>
                <span className={cx("sidebar-chevron", openSection === section.id && "open")}>⌄</span>
              </button>

              <div className={cx("sidebar-items", openSection === section.id && "open")}>
                {section.items.map(item => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    onClick={onClose}
                    className={({ isActive }) => cx("sidebar-link", isActive && "active")}
                  >
                    {item.label}
                  </NavLink>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="sidebar-bottom">
          <button onClick={onLogout} className="btn btn-outline-light btn-sm w-100">
            Logout
          </button>
        </div>
      </aside>
    </>
  );
}
