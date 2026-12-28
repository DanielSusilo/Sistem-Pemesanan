import React from 'react';

function SvgBase({ size = 20, color = 'currentColor', strokeWidth = 2, className = '', children }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      {children}
    </svg>
  );
}

// A. SAYURAN
export const BroccoliIcon = (props) => (
  <SvgBase {...props}>
    <path d="M12 13v8" />
    <path d="M9 17l3-2 3 2" />
    <path d="M7 13a4 4 0 0 1 1-7.8 4.5 4.5 0 0 1 8 0A4 4 0 0 1 17 13Z" />
  </SvgBase>
);

export const EggplantIcon = (props) => (
  <SvgBase {...props}>
    <path d="M14 4c1 0 3 1 4 3" />
    <path d="M15 5l-2 2 3 1" />
    <path d="M14.5 6.5c2 2 2.5 6.5-.5 10.5-2.5 3.2-6.5 4-8.5 2s-1.2-6 2-8.5c4-3 5-6 7-4Z" />
  </SvgBase>
);

export const ChiliIcon = (props) => (
  <SvgBase {...props}>
    <path d="M16 3c1 1.5 1 3 0 4" />
    <path d="M14 7c2 0 4 1.5 4 4 0 5-5 10-12 10 2-3 4-6 4-9 0-3 2-5 4-5Z" />
  </SvgBase>
);

export const TomatoIcon = (props) => (
  <SvgBase {...props}>
    <circle cx="12" cy="14" r="7" />
    <path d="M12 7V4" />
    <path d="M9 7l3 1 3-1" />
    <path d="M8 12c0-1.5 1-2.5 2-3" />
  </SvgBase>
);

export const CornIcon = (props) => (
  <SvgBase {...props}>
    <path d="M15 4c2.5 0 4 2 4 4.5 0 4.5-4.5 9.5-9.5 11.5-2 0-3.5-1.5-3.5-3.5C8 11.5 12.5 4 15 4Z" />
    <path d="M5 19c1-4 4-6 7-7" />
    <path d="M11 8h4M9 12h5" />
  </SvgBase>
);

export const CucumberIcon = (props) => (
  <SvgBase {...props}>
    <rect x="4" y="9" width="16" height="6" rx="3" transform="rotate(-30 12 12)" />
    <path d="M9 12h.01M12 10h.01M15 12h.01" />
  </SvgBase>
);

export const LettuceIcon = (props) => (
  <SvgBase {...props}>
    <path d="M12 20c4.5 0 8-3 8-7.5 0-2-1-3.5-2.5-4.5C17 5.5 14.5 4 12 4S7 5.5 6.5 8C5 9 4 10.5 4 12.5 4 17 7.5 20 12 20Z" />
    <path d="M12 20V10" />
    <path d="M12 15l-3-2M12 13l3-2" />
  </SvgBase>
);

export const SpinachIcon = (props) => (
  <SvgBase {...props}>
    <path d="M12 21V11" />
    <path d="M12 15c-4 0-6-3-6-6.5C6 5 9 3 12 3s6 2 6 5.5c0 3.5-2 6.5-6 6.5Z" />
    <path d="M12 10l-2.5-2M12 12l2.5-2" />
  </SvgBase>
);

export const OnionIcon = (props) => (
  <SvgBase {...props}>
    <path d="M12 3v3" />
    <path d="M12 6c-4 2-7 5.5-7 9.5a7 7 0 0 0 14 0C19 11.5 16 8 12 6Z" />
    <path d="M12 6c-2 2.5-3 6-3 10.5" />
    <path d="M12 6c2 2.5 3 6 3 10.5" />
  </SvgBase>
);

export const PotatoIcon = (props) => (
  <SvgBase {...props}>
    <path d="M7 8c3-3 9-3 11 0s2 8-2 10-9 2-11-1-1-6 2-9Z" />
    <path d="M9 11h.01M14 14h.01M11 16h.01" />
  </SvgBase>
);

export const BellPepperIcon = (props) => (
  <SvgBase {...props}>
    <path d="M12 4v3" />
    <path d="M7 8c-2 0-3 2-3 5s1.5 7 4 7c1.5 0 2.5-.5 4-.5s2.5.5 4 .5c2.5 0 4-4 4-7s-1-5-3-5c-1.5 0-3 .5-5 .5S8.5 8 7 8Z" />
  </SvgBase>
);

export const MushroomIcon = (props) => (
  <SvgBase {...props}>
    <path d="M5 13a7 7 0 0 1 14 0H5Z" />
    <path d="M10 13v6a2 2 0 0 0 4 0v-6" />
    <path d="M9 9h.01M14 10h.01" />
  </SvgBase>
);

export const CabbageIcon = (props) => (
  <SvgBase {...props}>
    <circle cx="12" cy="12" r="8" />
    <path d="M7 9c2 1 4 4 4 8" />
    <path d="M17 9c-2 1-4 4-4 8" />
    <path d="M9 6c2 1 4 1 6 0" />
  </SvgBase>
);

// B. BUAH-BUAHAN
export const WatermelonIcon = (props) => (
  <SvgBase {...props}>
    <path d="M4 13a8 8 0 0 0 16 0H4Z" />
    <path d="M7 13a5 5 0 0 0 10 0" />
    <path d="M10 15h.01M14 15h.01M12 17h.01" />
  </SvgBase>
);

export const StrawberryIcon = (props) => (
  <SvgBase {...props}>
    <path d="M12 4l-2 2h4l-2-2Z" />
    <path d="M6.5 9c0-2 2.5-3 5.5-3s5.5 1 5.5 3c0 5-3.5 11-5.5 11S6.5 14 6.5 9Z" />
    <path d="M10 11h.01M14 11h.01M12 14h.01" />
  </SvgBase>
);

export const MangoIcon = (props) => (
  <SvgBase {...props}>
    <path d="M14 4c1 0 2 .5 2 2" />
    <path d="M15 6c3 1 4 4.5 3 8.5-1 4-4.5 6.5-8 6.5-3 0-4.5-2-3.5-4.5C7.5 14 10 12 10 9c0-2.5 2.5-3 5-3Z" />
  </SvgBase>
);

export const AvocadoIcon = (props) => (
  <SvgBase {...props}>
    <path d="M12 3c-2.5 0-4 3-5 6.5C6 13 6 17 8.5 19.5a5 5 0 0 0 7 0C18 17 18 13 17 9.5 16 6 14.5 3 12 3Z" />
    <circle cx="12" cy="14.5" r="2.5" />
  </SvgBase>
);

export const PineappleIcon = (props) => (
  <SvgBase {...props}>
    <path d="M12 3l-2 4h4l-2-4Z" />
    <path d="M8 5l2 3M16 5l-2 3" />
    <rect x="7" y="8" width="10" height="12" rx="5" />
    <path d="M8 12l8 4M16 12l-8 4" />
  </SvgBase>
);

export const CoconutIcon = (props) => (
  <SvgBase {...props}>
    <circle cx="12" cy="13" r="7" />
    <circle cx="12" cy="13" r="3.5" />
    <path d="M10 6l1-2M14 6l-1-2" />
  </SvgBase>
);

// C. MAKANAN UTAMA
export const AyamGeprekIcon = (props) => (
  <SvgBase {...props}>
    <path d="M6 15a6 6 0 0 1 11.5-2.5c1.5.5 2.5 2 2 3.5-.5 1.5-2 2-3.5 1.5H8a3 3 0 0 1-2-2.5Z" />
    <path d="M9 10l2-4 2 3 2-3 1 4" />
  </SvgBase>
);

export const RiceBowlIcon = (props) => (
  <SvgBase {...props}>
    <path d="M4 12h16a8 8 0 0 1-16 0Z" />
    <path d="M6 12c0-3 2.5-5 6-5s6 2 6 5" />
    <path d="M9 9h.01M12 8h.01M15 9h.01" />
  </SvgBase>
);

export const FriedRiceIcon = (props) => (
  <SvgBase {...props}>
    <path d="M3 13h18a9 9 0 0 1-18 0Z" />
    <path d="M6 13c1-3 3-5 6-5s5 2 6 5" />
    <path d="M9 10l1 1M14 10l-1 1M12 17v3" />
  </SvgBase>
);

export const NoodlesIcon = (props) => (
  <SvgBase {...props}>
    <path d="M4 13h16a8 8 0 0 1-16 0Z" />
    <path d="M7 13V6M10 13V5M13 13V6" />
    <path d="M6 5h12M6 8l12-1" />
  </SvgBase>
);

export const BurgerIcon = (props) => (
  <SvgBase {...props}>
    <path d="M5 10a7 7 0 0 1 14 0H5Z" />
    <path d="M4 13h16" />
    <path d="M5 16h14v1a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3v-1Z" />
  </SvgBase>
);

export const ShrimpIcon = (props) => (
  <SvgBase {...props}>
    <path d="M16 5c-4 0-8 3-8 7.5 0 3 2 5.5 5 5.5 2 0 3.5-1 3.5-2.5S15 13 13 13" />
    <path d="M16 5l3-1M16 5l2 2" />
    <path d="M9 16l-2 2M11 18l-1 2" />
  </SvgBase>
);

export const SausageIcon = (props) => (
  <SvgBase {...props}>
    <path d="M7 17c-2-2-2-5.5 0-7.5l3-3c2-2 5.5-2 7.5 0s2 5.5 0 7.5l-3 3c-2 2-5.5 2-7.5 0Z" />
    <path d="M9 11l4 4M11 9l4 4" />
  </SvgBase>
);

export const MeatballIcon = (props) => (
  <SvgBase {...props}>
    <circle cx="9" cy="10" r="3.5" />
    <circle cx="15.5" cy="11" r="3" />
    <circle cx="12" cy="16" r="3.5" />
    <path d="M4 18c2 2 14 2 16 0" />
  </SvgBase>
);

// D. MINUMAN
export const IcedDrinkIcon = (props) => (
  <SvgBase {...props}>
    <path d="M7 8h10l-1.5 12h-7L7 8Z" />
    <path d="M12 8V3l3-1" />
    <rect x="9.5" y="11" width="3" height="3" rx="0.5" />
  </SvgBase>
);

export const SmoothieIcon = (props) => (
  <SvgBase {...props}>
    <path d="M7 10h10l-1.5 10h-7L7 10Z" />
    <path d="M7 10a5 5 0 0 1 10 0" />
    <path d="M13 5l2-2" />
  </SvgBase>
);

// E. SNACK & DESSERT
export const FriesIcon = (props) => (
  <SvgBase {...props}>
    <path d="M6 11h12l-1.5 9h-9L6 11Z" />
    <path d="M8 11V5h2v6M11 11V4h2v7M14 11V6h2v5" />
  </SvgBase>
);

export const NuggetIcon = (props) => (
  <SvgBase {...props}>
    <path d="M6 12c0-3 2-5 5-5 2 0 3 1 5 2 2 1 3 3 2 5-1 3-4 4-7 4-3 0-5-2-5-6Z" />
    <path d="M10 11h.01M13 14h.01" />
  </SvgBase>
);

export const OnionRingsIcon = (props) => (
  <SvgBase {...props}>
    <circle cx="10" cy="11" r="5" />
    <circle cx="10" cy="11" r="2" />
    <circle cx="15" cy="14" r="5" />
    <circle cx="15" cy="14" r="2" />
  </SvgBase>
);

export const ChipsIcon = (props) => (
  <SvgBase {...props}>
    <path d="M6 6h12l-1 14H7L6 6Z" />
    <path d="M7 6l2-2h6l2 2" />
    <circle cx="12" cy="13" r="2.5" />
  </SvgBase>
);

export const WaffleIcon = (props) => (
  <SvgBase {...props}>
    <rect x="4" y="4" width="16" height="16" rx="4" />
    <path d="M9 4v16M15 4v16M4 9h16M4 15h16" />
  </SvgBase>
);

export const PuddingIcon = (props) => (
  <SvgBase {...props}>
    <path d="M5 18h14" />
    <path d="M6 18l1.5-8h9L18 18" />
    <path d="M7.5 10c1 1.5 2 1.5 3 0s2-1.5 3 0 2 1.5 3 0" />
    <circle cx="12" cy="7" r="1.5" />
  </SvgBase>
);

// F. TOPPING & ADD ON
export const CheeseIcon = (props) => (
  <SvgBase {...props}>
    <path d="M4 12l14-6 2 6v7H4v-7Z" />
    <circle cx="9" cy="15" r="1.5" />
    <circle cx="15" cy="14" r="1.5" />
    <circle cx="12" cy="17" r="1" />
  </SvgBase>
);

export const SauceBottleIcon = (props) => (
  <SvgBase {...props}>
    <path d="M11 3h2l1 3h-4l1-3Z" />
    <rect x="8" y="8" width="8" height="12" rx="2" />
    <path d="M10 6h4v2h-4z" />
    <path d="M10 13h4" />
  </SvgBase>
);

export const FriedEggIcon = (props) => (
  <SvgBase {...props}>
    <path d="M6 13c-1.5-3 1-7 5-7 3.5 0 6 1.5 7 4.5 1 2.5-.5 6.5-4 7.5-3.5 1-6.5-2-8-5Z" />
    <circle cx="12" cy="12" r="2.5" />
  </SvgBase>
);

export const FriedOnionIcon = (props) => (
  <SvgBase {...props}>
    <path d="M5 15c2-4 5-6 7-6s5 2 7 6" />
    <path d="M7 18c2-2 8-2 10 0" />
    <path d="M9 12l2-2M13 10l2 2M11 14l2-1" />
  </SvgBase>
);

// G. BAHAN & PELENGKAP
export const SaltShakerIcon = (props) => (
  <SvgBase {...props}>
    <path d="M9 7a3 3 0 0 1 6 0H9Z" />
    <path d="M8 7h8l1 12H7L8 7Z" />
    <path d="M11 12h2M12 11v2" />
  </SvgBase>
);

export const GarlicIcon = (props) => (
  <SvgBase {...props}>
    <path d="M12 3v3" />
    <path d="M12 6c-4 1-7 4.5-7 8.5 0 3 2.5 5 7 5s7-2 7-5c0-4-3-7.5-7-8.5Z" />
    <path d="M12 6v13.5" />
  </SvgBase>
);

export const HoneyJarIcon = (props) => (
  <SvgBase {...props}>
    <path d="M8 5h8v3H8z" />
    <rect x="6" y="8" width="12" height="12" rx="3" />
    <path d="M9 13h6M10 16h4" />
  </SvgBase>
);

export const ButterIcon = (props) => (
  <SvgBase {...props}>
    <path d="M4 16h16v3H4z" />
    <path d="M6 16v-5l4-2h6l2 2v5" />
    <path d="M10 9v7" />
  </SvgBase>
);
