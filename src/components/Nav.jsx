import React, { useState } from "react";
import { NavLink } from "react-router-dom";
import styles from "./Nav.module.css";

const portals = [
  { write: "QAR", img: "/logo0.jpeg", link: "/", dropdown: [] },
  { write: "Login", link: "/login", dropdown: [] },
  { write: "Register", link: "/register", dropdown: [] },
  { write: "Scan Membership", link: "/scan", dropdown: [] },
  {
    write: "More",
    link: "#",
    dropdown: [
      { label: "Driver Dashboard", link: "/driver" },
      { label: "Admin Panel", link: "/admin" },
    ],
  },
];

export default function Nav() {
  const [isOpen, setIsOpen] = useState(false); // for mobile hamburger

  return (
    <>
      {/* Mobile hamburger */}
      <div className={styles.hamburger} onClick={() => setIsOpen(!isOpen)}>
        <div className={styles.bar}></div>
        <div className={styles.bar}></div>
        <div className={styles.bar}></div>
      </div>

      <nav className={`${styles.nav} ${isOpen ? styles.open : ""}`}>
        {portals.map((v, k) => (
          <div key={k} className={styles.dropdown}>
            <NavLink
              to={v.link}
              className={({ isActive }) =>
                isActive ? `${styles.link} ${styles.active}` : styles.link
              }
            >
              {v.img && <img src={v.img} alt="logo" className={styles.logo} />}
              <span>{v.write}</span>
            </NavLink>

            {v.dropdown.length > 0 && (
              <div className={styles.dropdownMenu}>
                {v.dropdown.map((d, i) => (
                  <NavLink key={i} to={d.link} className={styles.dropdownItem}>
                    {d.label}
                  </NavLink>
                ))}
              </div>
            )}
          </div>
        ))}
      </nav>
    </>
  );
}
