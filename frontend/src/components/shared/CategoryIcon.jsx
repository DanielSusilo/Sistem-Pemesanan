import { renderAppIcon } from '../../IconPicker.jsx';

export function CategoryIcon({ icon, name, size = 16, className = '' }) {
  return renderAppIcon(icon, { size, className, fallbackName: name });
}
