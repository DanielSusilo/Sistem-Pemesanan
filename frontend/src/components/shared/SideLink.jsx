import React from 'react';
import { NavLink } from 'react-router-dom';
import { prefetchRoute } from '../../utils/routePrefetch.js';

export function SideLink({ to, icon, text, end, onClick }) {
  return (
    <NavLink
      to={to}
      end={end}
      onClick={onClick}
      onMouseEnter={() => prefetchRoute(to)}
      onFocus={() => prefetchRoute(to)}
      onTouchStart={() => prefetchRoute(to)}
      className={({ isActive }) => `side-link ${isActive ? 'active' : ''}`}
    >
      {React.cloneElement(icon, { size: 17 })}
      <span>{text}</span>
    </NavLink>
  );
}
