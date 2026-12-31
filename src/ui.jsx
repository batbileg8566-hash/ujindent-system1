import React from "react";

export const P = {
  cal: "M4 6h16v14H4zM4 10h16M8 3v4M16 3v4", inbox: "M4 5h16v14H4zM4 14h5l1.500 2.500h3L15 14h5",
  tooth: "M8 3C5 3 4 5.500 4 8c0 3 1.500 5 2 8 .300 2 .600 5 2 5s1.300-5 4-5 2.600 5 4 5 1.700-3 2-5c.500-3 2-5 2-8 0-2.500-1-5-4-5-2 0-2.500 1-4 1S10 3 8 3z",
  users: "M9 11a4 4 0 100-8 4 4 0 000 8zM2 21c0-4 3-7 7-7s7 3 7 7M17 4a4 4 0 010 7M19 14c2 1 3 3.500 3 7", scan: "M4 8V4h4M16 4h4v4M20 16v4h-4M8 20H4v-4M8 12h8M12 8v8",
  cash: "M3 7h18v11H3zM3 11h18M7 15h3", bell: "M6 16V11a6 6 0 0112 0v5l2 2H4zM10 21h4", chart: "M4 20V10M10 20V4M16 20v-7M21 20H3",
  gear: "M12 9a3 3 0 100 6 3 3 0 000-6zM12 2v3M12 19v3M4.200 4.200l2.100 2.100M17.700 17.700l2.100 2.100M2 12h3M19 12h3M4.200 19.800l2.100-2.100M17.700 6.300l2.100-2.100",
  search: "M11 18a7 7 0 100-14 7 7 0 000 14zM20 20l-4-4", plus: "M12 5v14M5 12h14", lock: "M6 11h12v9H6zM9 11V8a3 3 0 016 0v3",
  warn: "M12 4l9 16H3zM12 10v4M12 17v.500", user: "M12 12a4 4 0 100-8 4 4 0 000 8zM4 21c0-4 3.500-7 8-7s8 3 8 7", arrow: "M5 12h14M13 6l6 6-6 6",
};

export const Icon = ({ n }) => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={P[n].replace(/(\d)\.(\d)00/g, "$1.$2")} /></svg>;

export const Chip = ({ tone = "", children, dot }) => <span className={"chip " + tone}>{dot && <i />}{children}</span>;

export const Lock = ({ children }) => <div className="lock"><Icon n="lock" /><span>{children}</span></div>;

export const Fld = ({ label, children }) => <label className="fld">{label}{children}</label>;

export const Switch = ({ on, onChange, label, disabled }) => <button className="sw" role="switch" aria-checked={on} aria-label={label} disabled={disabled} onClick={() => onChange(!on)} />;
