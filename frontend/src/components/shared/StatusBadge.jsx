import React from 'react';
import { labels } from '../../utils/orderHelpers.js';

export function Status({ status }) {
  return (
    <span className={`status-chip ${status}`}>
      {labels[status] || status}
    </span>
  );
}

export function StatusActive({ active }) {
  return (
    <span className={`active-chip ${active ? 'on' : 'off'}`}>
      {active ? 'Aktif' : 'Nonaktif'}
    </span>
  );
}
