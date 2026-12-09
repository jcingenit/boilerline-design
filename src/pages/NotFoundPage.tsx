import React from "react";
import { Link } from "react-router-dom";

export function NotFoundPage() {
  return (
    <section className="not-found">
      <div className="container">
        <span className="not-found__code">404</span>
        <h1>Page not found</h1>
        <p>Sorry, we couldn't find the page you're looking for. It may have moved, or the address may be mistyped.</p>
        <div className="button-row">
          <Link to="/" className="btn">
            Back to Home
          </Link>
          <Link to="/projects" className="btn btn--secondary">
            Browse Our Homes
          </Link>
        </div>
      </div>
    </section>
  );
}
