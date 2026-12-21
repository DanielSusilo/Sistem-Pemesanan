import React from 'react';

export function Empty({ title, text, icon }) {
  return (
    <div className="empty-box">
      <div>
        {icon && React.cloneElement(icon, { size: 28 })}
      </div>
      <h3>{title}</h3>
      <p>{text}</p>
    </div>
  );
}
