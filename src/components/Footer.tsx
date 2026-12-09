import React from "react";
import { Link } from "react-router-dom";
import { useContent } from "../content/ContentContext";
import { safeUrl } from "../utils/format";

export function Footer() {
  const { site } = useContent().content;
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="site-footer__grid">
          <div>
            <Link to="/" className="brand" aria-label={`${site.name} home`}>
              <img src="/images/logos/bld-logo-black.png" alt="" width="38" height="38" />
              <span className="brand__text">
                <span className="brand__name">{site.name}</span>
                <span className="brand__tag">{site.tagline}</span>
              </span>
            </Link>
            <p className="site-footer__blurb">{site.footerBlurb}</p>
          </div>

          <nav aria-label="Explore">
            <h4>Explore</h4>
            <ul>
              <li><Link to="/projects">All Homes</Link></li>
              <li><Link to="/projects/custom">Custom Homes</Link></li>
              <li><Link to="/projects/production">Production Communities</Link></li>
              <li><Link to="/about">About Us</Link></li>
            </ul>
          </nav>

          <nav aria-label="Competition">
            <h4>Competition</h4>
            <ul>
              <li><Link to="/competition">NAHB Student Competition</Link></li>
              <li><a href={safeUrl(site.nahbInfoUrl)} target="_blank" rel="noopener noreferrer">NAHB Website</a></li>
              <li><a href={safeUrl(site.nahbGuidelinesUrl)} target="_blank" rel="noopener noreferrer">Competition Guidelines</a></li>
            </ul>
          </nav>

          <div>
            <h4>Contact</h4>
            <address>
              <a href={`mailto:${site.email}`}>{site.email}</a>
              {site.addressLines.map((line) => (
                <React.Fragment key={line}>
                  <br />
                  {line}
                </React.Fragment>
              ))}
            </address>
            <p style={{ marginTop: "1rem" }}>
              <Link to="/contact">Send us a message</Link>
            </p>
          </div>
        </div>

        <div className="site-footer__legal">
          <span>© {new Date().getFullYear()} {site.name}. All rights reserved.</span>
          <span>{site.legalLine}</span>
        </div>
      </div>
    </footer>
  );
}
