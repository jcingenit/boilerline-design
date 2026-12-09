import React from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, ArrowRight } from "lucide-react";
import { PageHead } from "../components/PageHead";

const criteria = [
  { title: "Sustainability", text: "Energy efficiency and environmental impact" },
  { title: "Affordability", text: "Cost-effective design and construction" },
  { title: "Innovation", text: "Creative solutions and technology integration" },
  { title: "Livability", text: "Comfort, functionality, and user experience" },
];

const timeline = [
  { title: "Fall Semester", text: "Team formation, concept development, and initial design phase" },
  { title: "Spring Semester", text: "Construction, refinement, and testing of the project" },
  { title: "Competition Week", text: "Final presentations, judging, and awards ceremony" },
];

const NAHB_COMPETITION = "https://www.nahb.org/why-nahb/types-of-membership/student-chapter-membership/student-competition";
const NAHB_GUIDELINES =
  "https://www.nahb.org/why-nahb/types-of-membership/student-chapter-membership/student-competition/nahb-student-competition-four-year-programs-custom";

export function CompetitionPage() {
  return (
    <>
      <PageHead
        eyebrow="Competition"
        title="NAHB Student Competition"
        intro="Competing at the highest level of student housing design and innovation."
      />

      <section className="section">
        <div className="container split">
          <div className="prose">
            <h2>About the competition</h2>
            <p>
              The National Association of Home Builders (NAHB) Student Competition challenges university teams to design
              and build innovative, affordable housing solutions that address real-world challenges.
            </p>
            <p>
              Teams from across the nation compete in categories including sustainability, affordability, innovation,
              and livability. The competition provides students with hands-on experience in all aspects of home
              construction and design.
            </p>
            <p>
              Boiler Line Design has consistently earned recognition in this prestigious competition, demonstrating
              Purdue's commitment to excellence in engineering and sustainable design.
            </p>
          </div>
          <figure className="figure">
            <img
              src="/images/projects/production/glenrock.jpg"
              alt="Aerial view of Glenrock, our 2023–2024 competition entry in Summerlin West, Nevada"
              loading="lazy"
            />
            <figcaption>Glenrock, our 2023–2024 competition entry.</figcaption>
          </figure>
        </div>
      </section>

      <section className="section section--tint" aria-labelledby="criteria-title">
        <div className="container">
          <div className="section-head">
            <span className="eyebrow">How designs are judged</span>
            <h2 id="criteria-title">Competition categories</h2>
          </div>
          <ul className="criteria">
            {criteria.map((item) => (
              <li key={item.title}>
                <h3>{item.title}</h3>
                <p>{item.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="section">
        <div className="container split" style={{ alignItems: "start" }}>
          <div>
            <h2 style={{ marginBottom: "2rem" }}>Competition timeline</h2>
            <ol className="timeline">
              {timeline.map((step) => (
                <li key={step.title}>
                  <h3>{step.title}</h3>
                  <p>{step.text}</p>
                </li>
              ))}
            </ol>
          </div>
          <div>
            <h2 style={{ marginBottom: "2rem" }}>Resources</h2>
            <ul className="resources">
              <li>
                <a href={NAHB_COMPETITION} target="_blank" rel="noopener noreferrer">
                  NAHB Competition Information <ArrowUpRight aria-hidden="true" />
                </a>
              </li>
              <li>
                <a href={NAHB_GUIDELINES} target="_blank" rel="noopener noreferrer">
                  Competition Guidelines <ArrowUpRight aria-hidden="true" />
                </a>
              </li>
              <li>
                <Link to="/contact">
                  Join Our Team <ArrowRight aria-hidden="true" />
                </Link>
              </li>
            </ul>
          </div>
        </div>
      </section>
    </>
  );
}
