import React from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { Menu, X } from "lucide-react";
import { useContent } from "../content/ContentContext";

const links = [
  { to: "/projects", label: "Our Homes" },
  { to: "/about", label: "About" },
  { to: "/competition", label: "Competition" },
];

export function Header() {
  const [open, setOpen] = React.useState(false);
  const { pathname } = useLocation();
  const { site } = useContent().content;

  // Close the mobile menu after navigating.
  React.useEffect(() => {
    setOpen(false);
  }, [pathname]);

  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <header className="site-header">
      <div className="container site-header__bar">
        <Link to="/" className="brand" aria-label={`${site.name} home`}>
          <img src="/images/logos/bld-logo-black.png" alt="" width="38" height="38" />
          <span className="brand__text">
            <span className="brand__name">{site.name}</span>
            <span className="brand__tag">{site.tagline}</span>
          </span>
        </Link>

        <button
          type="button"
          className="nav-toggle"
          aria-expanded={open}
          aria-controls="primary-nav"
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
        </button>

        <nav id="primary-nav" className={`nav${open ? " is-open" : ""}`} aria-label="Primary">
          <ul className="nav__list">
            {links.map((link) => (
              <li key={link.to}>
                <NavLink
                  to={link.to}
                  className={({ isActive }) => `nav__link${isActive ? " is-active" : ""}`}
                >
                  {link.label}
                </NavLink>
              </li>
            ))}
          </ul>
          <Link to="/contact" className="btn btn--small">
            Contact Us
          </Link>
        </nav>
      </div>
    </header>
  );
}
