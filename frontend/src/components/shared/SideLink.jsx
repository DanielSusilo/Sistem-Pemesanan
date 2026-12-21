import React from 'react';
import { NavLink } from 'react-router-dom';

export function SideLink({ to, icon, text, end, onClick }) {
  return (
    <NavLink
      to={to}
      end={end}
      onClick={onClick}
      className={({ isActive }) => `side-link ${isActive ? 'active' : ''}`}
    >
      {React.cloneElement(icon, { size: 17 })}
      <span>{text}</span>
    </NavLink>
  );
}
