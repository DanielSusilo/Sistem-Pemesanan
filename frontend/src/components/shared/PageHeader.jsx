import React from 'react';

export function PageHeader({ eyebrow, title, description, right }) {
  return (
    <div className="page-head">
      <div>
        <span className="eyebrow">{eyebrow}</span>
        <h2>{title}</h2>
        <p>{description}</p>
      </div>
      {right}
    </div>
  );
}
