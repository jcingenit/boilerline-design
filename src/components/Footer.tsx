import React from "react";
import { Link } from "react-router-dom";

const NAHB_COMPETITION = "https://www.nahb.org/why-nahb/types-of-membership/student-chapter-membership/student-competition";
const NAHB_GUIDELINES =
  "https://www.nahb.org/why-nahb/types-of-membership/student-chapter-membership/student-competition/nahb-student-competition-four-year-programs-custom";

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="site-footer__grid">
          <div>
            <Link to="/" className="brand" aria-label="Boiler Line Design home">
              <img src="/images/logos/bld-logo-black.png" alt="" width="38" height="38" />
              <span className="brand__text">
                <span className="brand__name">Boiler Line Design</span>
                <span className="brand__tag">Purdue University</span>
              </span>
            </Link>
            <p className="site-footer__blurb">
              Building innovative housing solutions for tomorrow's challenges.
            </p>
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
              <li><a href={NAHB_COMPETITION} target="_blank" rel="noopener noreferrer">NAHB Website</a></li>
              <li><a href={NAHB_GUIDELINES} target="_blank" rel="noopener noreferrer">Competition Guidelines</a></li>
            </ul>
          </nav>

          <div>
            <h4>Contact</h4>
            <address>
              <a href="mailto:info@boilerbuild.org">info@boilerbuild.org</a>
              <br />
              Purdue University
              <br />
              West Lafayette, IN 47907
            </address>
            <p style={{ marginTop: "1rem" }}>
              <Link to="/contact">Send us a message</Link>
            </p>
          </div>
        </div>

        <div className="site-footer__legal">
          <span>© {new Date().getFullYear()} Boiler Line Design. All rights reserved.</span>
          <span>A Purdue University student organization</span>
        </div>
      </div>
    </footer>
  );
}
