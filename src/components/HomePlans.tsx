import React from "react";
import type { Project } from "../utils/parseMarkdown";

type Plan = NonNullable<Project["homeDesigns"]>[number];

/** "2,200 sq ft (+ optional 1,000 sq ft loft)" -> { main: "2,200", note: "+ optional 1,000 sq ft loft" } */
function splitSquareFeet(value: string) {
  const [head, ...rest] = value.split(/\s*\(/);
  return {
    main: head.replace(/\s*(sq\.?\s*ft\.?|SF)\s*$/i, "").trim(),
    note: rest.join("(").replace(/\)\s*$/, "").trim(),
  };
}

function PlanCard({ plan }: { plan: Plan }) {
  const area = splitSquareFeet(plan.sqft);

  return (
    <article className="plan">
      {plan.imageUrl && (
        <div className="plan__media">
          <img src={plan.imageUrl} alt={`${plan.name} floor plan rendering`} loading="lazy" />
        </div>
      )}
      <div className="plan__body">
        {plan.type && <span className="plan__type">{plan.type}</span>}
        <h3>{plan.name}</h3>

        <dl className="plan__specs">
          {plan.bedrooms && (
            <div>
              <dt>Bedrooms</dt>
              <dd>{plan.bedrooms}</dd>
            </div>
          )}
          {plan.bathrooms && (
            <div>
              <dt>Bathrooms</dt>
              <dd>{plan.bathrooms}</dd>
            </div>
          )}
          {area.main && (
            <div>
              <dt>Square feet</dt>
              <dd>
                {area.main}
                {area.note && <span className="plan__note">{area.note}</span>}
              </dd>
            </div>
          )}
        </dl>

        {plan.stats && plan.stats.length > 0 && (
          <dl className="plan__facts">
            {plan.stats.map((stat) => (
              <div key={`${stat.label}-${stat.value}`}>
                <dt>{stat.label}</dt>
                <dd>{stat.value}</dd>
              </div>
            ))}
          </dl>
        )}

        {plan.description && <p className="plan__desc">{plan.description}</p>}
      </div>
    </article>
  );
}

export function HomePlans({ plans }: { plans: Plan[] }) {
  return (
    <div className="plans">
      {plans.map((plan) => (
        <PlanCard key={plan.name} plan={plan} />
      ))}
    </div>
  );
}
