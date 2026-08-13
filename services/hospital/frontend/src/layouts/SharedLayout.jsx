import React, { useState } from "react";
import { NavLink, Outlet, useLocation } from "react-router-dom";
import {
  Menu, X, Bell, LogOut, ChevronDown, Activity,
  ChevronRight,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import Avatar from "../components/Avatar";
import ErrorBoundary from "../components/ErrorBoundary";

/* ─── Sidebar navigation link ─────────────────────────────── */
const NavItem = ({ item, onClick }) => (
  <NavLink
    to={item.path}
    onClick={onClick}
    className={({ isActive }) =>
      [
        "relative flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-semibold transition-all duration-300 group",
        isActive
          ? "bg-primary-500/10 text-primary-600"
          : "text-slate-500 hover:text-slate-900 hover:bg-slate-100/80",
      ].join(" ")
    }
  >
    {({ isActive }) => (
      <>
        <item.icon
          className={`h-5 w-5 shrink-0 transition-all duration-300 ${
            isActive ? "text-primary-600 scale-110" : "text-slate-400 group-hover:text-slate-600"
          }`}
          aria-hidden="true"
        />
        <span className="truncate">{item.name}</span>
        {isActive && (
          <motion.div layoutId="sidebar-active" className="absolute left-0 w-1.5 h-6 bg-primary-600 rounded-r-full" />
        )}
      </>
    )}
  </NavLink>
);

import { motion } from "framer-motion";

/* ─── Sidebar content (reused for desktop + mobile) ───────── */
const SidebarContent = ({ sidebarItems, user, onClose }) => (
  <>
    {/* Brand */}
    <div className="flex items-center justify-between px-6 py-6">
      <div className="flex items-center gap-3">
        <div className="p-2 bg-gradient-to-br from-primary-500 to-primary-600 rounded-[14px] shadow-glow">
          <Activity className="h-5 w-5 text-white" aria-hidden="true" />
        </div>
        <span className="font-extrabold text-[19px] tracking-tight text-slate-900">
          Care<span className="text-primary-600">Pulse</span>
        </span>
      </div>
      {onClose && (
        <button
          onClick={onClose}
          className="text-slate-400 hover:text-slate-600 transition-colors p-1"
          aria-label="Close sidebar"
        >
          <X className="h-5 w-5" />
        </button>
      )}
    </div>

    {/* Nav items */}
    <nav
      className="flex-1 px-4 py-2 flex flex-col gap-1 overflow-y-auto custom-scrollbar"
      aria-label="Main navigation"
    >
      {sidebarItems.map((item) => (
        <NavItem key={item.path} item={item} onClick={onClose} />
      ))}
    </nav>

    {/* User footer */}
    <div className="p-4 m-4 bg-slate-50 border border-slate-100 rounded-[20px]">
      <div className="flex items-center gap-3">
        <Avatar name={user?.username} size="sm" />
        <div className="flex-1 min-w-0">
          <p className="text-[12px] font-bold text-slate-900 truncate">{user?.username}</p>
          <p className="text-[10px] font-medium text-slate-500 truncate">{user?.email}</p>
        </div>
      </div>
    </div>
  </>
);

/* ─── Main layout ─────────────────────────────────────────── */
const SharedLayout = ({ sidebarItems = [], roleName = "" }) => {
  const { user, logout } = useAuth();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const location = useLocation();

  // Breadcrumb
  const crumbs = location.pathname.split("/").filter(Boolean);
  const capitalize = (s) =>
    s.charAt(0).toUpperCase() + s.slice(1).replace(/-/g, " ");

  return (
    <div className="min-h-screen flex bg-slate-100 p-2 sm:p-4 font-sans">

      {/* ── Desktop sidebar (Floating Design) ── */}
      <aside
        className="hidden lg:flex lg:flex-col lg:w-[280px] bg-white rounded-[24px] shadow-sm border border-slate-200/60 mr-4 flex-shrink-0"
        aria-label="Sidebar"
      >
        <SidebarContent sidebarItems={sidebarItems} user={user} />
      </aside>

      {/* ── Mobile backdrop ── */}
      {isSidebarOpen && (
        <div
          className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-40 lg:hidden animate-fade-in"
          onClick={() => setIsSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* ── Mobile sidebar drawer ── */}
      <aside
        className={[
          "fixed inset-y-0 left-0 z-50 w-72 bg-white flex flex-col rounded-r-[24px] shadow-2xl",
          "transform transition-transform duration-300 ease-spring lg:hidden",
          isSidebarOpen ? "translate-x-0" : "-translate-x-full",
        ].join(" ")}
        aria-label="Mobile sidebar"
        aria-hidden={!isSidebarOpen}
      >
        <SidebarContent
          sidebarItems={sidebarItems}
          user={user}
          onClose={() => setIsSidebarOpen(false)}
        />
      </aside>

      {/* ── Main content wrapper ── */}
      <div className="flex-1 flex flex-col min-w-0 bg-slate-50 rounded-[24px] shadow-sm border border-slate-200/60 overflow-hidden relative">

        {/* ── Top navbar (Glassmorphism) ── */}
        <header className="h-[72px] bg-white/70 backdrop-blur-xl border-b border-slate-200/60 flex items-center justify-between px-6 sticky top-0 z-30">
          <div className="flex items-center gap-4">
            {/* Hamburger — mobile only */}
            <button
              onClick={() => setIsSidebarOpen(true)}
              className="p-2 rounded-xl border border-slate-200 text-slate-500 hover:bg-slate-100 hover:text-slate-700 lg:hidden transition-colors"
              aria-label="Open navigation menu"
            >
              <Menu className="h-5 w-5" />
            </button>

            {/* Breadcrumbs */}
            <nav
              className="hidden sm:flex text-sm text-slate-400 items-center gap-2 font-semibold"
              aria-label="Breadcrumb"
            >
              <span className="text-slate-800">Overview</span>
              {crumbs.map((name, i) => (
                <React.Fragment key={name + i}>
                  <ChevronRight className="h-4 w-4 text-slate-300" aria-hidden="true" />
                  <span
                    className={
                      i === crumbs.length - 1
                        ? "text-primary-600 font-bold"
                        : "text-slate-400 hover:text-slate-600 transition-colors cursor-pointer"
                    }
                    aria-current={i === crumbs.length - 1 ? "page" : undefined}
                  >
                    {capitalize(name)}
                  </span>
                </React.Fragment>
              ))}
            </nav>
          </div>

          <div className="flex items-center gap-3">
            {/* Notification bell */}
            <button
              className="relative p-2 rounded-xl text-slate-400 hover:text-primary-600 hover:bg-primary-50 transition-colors"
              aria-label="Notifications"
            >
              <Bell className="h-5 w-5" />
              <span
                className="absolute top-2 right-2 h-2.5 w-2.5 rounded-full bg-danger-500 ring-2 ring-white"
                aria-label="New notifications"
              />
            </button>

            {/* Profile dropdown */}
            <div className="relative">
              <button
                onClick={() => setIsProfileOpen(!isProfileOpen)}
                className="flex items-center gap-3 pl-2 pr-3 py-1.5 rounded-2xl hover:bg-slate-100 border border-transparent hover:border-slate-200 transition-all"
                aria-haspopup="true"
                aria-expanded={isProfileOpen}
                aria-label="Account menu"
              >
                <Avatar name={user?.username} size="sm" />
                <span className="hidden md:block text-sm font-bold text-slate-800 max-w-[120px] truncate">
                  {user?.username}
                </span>
                <ChevronDown
                  className={`h-4 w-4 text-slate-400 transition-transform duration-200 ${
                    isProfileOpen ? "rotate-180" : ""
                  }`}
                />
              </button>

              {isProfileOpen && (
                <>
                  <div
                    className="fixed inset-0 z-40"
                    onClick={() => setIsProfileOpen(false)}
                    aria-hidden="true"
                  />
                  <div
                    className="absolute right-0 top-full mt-2 w-56 bg-white border border-slate-100 rounded-[20px] shadow-modal p-2 z-50 animate-scale-up origin-top-right"
                    role="menu"
                    aria-label="Account options"
                  >
                    {/* User info */}
                    <div className="px-4 py-3 border-b border-slate-50 mb-2">
                      <p className="text-sm font-bold text-slate-900 truncate">{user?.username}</p>
                      <p className="text-xs font-medium text-slate-500 truncate mt-0.5">{user?.email}</p>
                      <span className="inline-block mt-2 px-2.5 py-1 bg-primary-50 text-primary-700 text-[11px] font-bold rounded-full">
                        {user?.role}
                      </span>
                    </div>

                    <button
                      role="menuitem"
                      onClick={() => { setIsProfileOpen(false); logout(); }}
                      className="w-full flex items-center gap-3 px-4 py-2.5 text-sm font-bold text-danger-600 hover:bg-danger-50 rounded-xl transition-colors"
                    >
                      <LogOut className="h-4 w-4" aria-hidden="true" />
                      Sign Out
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </header>

        {/* ── Page content ── */}
        <main
          className="flex-grow p-6 md:p-8 overflow-y-auto custom-scrollbar relative"
          id="main-content"
        >
          <div className="page-enter max-w-[1600px] mx-auto">
            <ErrorBoundary>
              <Outlet />
            </ErrorBoundary>
          </div>
        </main>

      </div>
    </div>
  );
};

export default SharedLayout;
