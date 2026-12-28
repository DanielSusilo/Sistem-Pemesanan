import React, { useState, useMemo, useEffect } from 'react';
import {
  Apple,
  BadgePercent,
  Banana,
  Bean,
  Beef,
  CakeSlice,
  Candy,
  Carrot,
  Check,
  ChefHat,
  Cherry,
  Citrus,
  Coffee,
  Cookie,
  CookingPot,
  Croissant,
  Crown,
  CupSoda,
  Donut,
  Droplet,
  Drumstick,
  Egg,
  Fish,
  Flame,
  GlassWater,
  Grape,
  Heart,
  IceCreamBowl,
  IceCreamCone,
  Layers,
  LayoutGrid,
  Leaf,
  Martini,
  Milk,
  Nut,
  Package,
  Pizza,
  PlusCircle,
  Popcorn,
  Salad,
  Sandwich,
  Search,
  ShoppingBag,
  Snowflake,
  Soup,
  Sparkles,
  Sprout,
  Star,
  Sun,
  Tags,
  ThermometerSun,
  Utensils,
  UtensilsCrossed,
  Wheat,
  Wine,
  X,
  Zap
} from 'lucide-react';
import {
  AvocadoIcon,
  AyamGeprekIcon,
  BellPepperIcon,
  BroccoliIcon,
  BurgerIcon,
  ButterIcon,
  CabbageIcon,
  CheeseIcon,
  ChiliIcon,
  ChipsIcon,
  CoconutIcon,
  CornIcon,
  CucumberIcon,
  EggplantIcon,
  FriedEggIcon,
  FriedOnionIcon,
  FriedRiceIcon,
  FriesIcon,
  GarlicIcon,
  HoneyJarIcon,
  IcedDrinkIcon,
  LettuceIcon,
  MangoIcon,
  MeatballIcon,
  MushroomIcon,
  NoodlesIcon,
  NuggetIcon,
  OnionIcon,
  OnionRingsIcon,
  PineappleIcon,
  PotatoIcon,
  PuddingIcon,
  RiceBowlIcon,
  SaltShakerIcon,
  SauceBottleIcon,
  SausageIcon,
  ShrimpIcon,
  SmoothieIcon,
  SpinachIcon,
  StrawberryIcon,
  TomatoIcon,
  WaffleIcon,
  WatermelonIcon
} from './components/shared/FoodSvgIcons.jsx';

export const ICON_CATEGORIES = [
  { id: 'semua', label: 'Semua' },
  { id: 'sayuran', label: 'Sayuran' },
  { id: 'buah', label: 'Buah' },
  { id: 'makanan', label: 'Makanan' },
  { id: 'minuman', label: 'Minuman' },
  { id: 'snack', label: 'Snack' },
  { id: 'topping', label: 'Topping' },
  { id: 'bahan', label: 'Bahan' },
  { id: 'umum', label: 'Umum' }
];

export const ICON_CATALOG = [
  // A. SAYURAN
  { key: 'carrot', category: 'sayuran', label: 'Wortel', keywords: 'sayur sayuran wortel carrot oranye', component: Carrot },
  { key: 'broccoli', category: 'sayuran', label: 'Brokoli', keywords: 'sayur sayuran brokoli hijau broccoli', component: BroccoliIcon },
  { key: 'eggplant', category: 'sayuran', label: 'Terong', keywords: 'sayur sayuran terong ungu eggplant', component: EggplantIcon },
  { key: 'chili', category: 'sayuran', label: 'Cabai', keywords: 'sayur sayuran cabai cabe pedas sambal chili', component: ChiliIcon },
  { key: 'tomato', category: 'sayuran', label: 'Tomat', keywords: 'sayur sayuran tomat merah tomato', component: TomatoIcon },
  { key: 'corn', category: 'sayuran', label: 'Jagung', keywords: 'sayur sayuran jagung manis corn', component: CornIcon },
  { key: 'cucumber', category: 'sayuran', label: 'Mentimun', keywords: 'sayur sayuran timun mentimun lalapan cucumber', component: CucumberIcon },
  { key: 'lettuce', category: 'sayuran', label: 'Selada', keywords: 'sayur sayuran selada lalapan hijau lettuce', component: LettuceIcon },
  { key: 'spinach', category: 'sayuran', label: 'Bayam', keywords: 'sayur sayuran bayam kangkung daun spinach', component: SpinachIcon },
  { key: 'onion', category: 'sayuran', label: 'Bawang', keywords: 'sayur sayuran bawang bombay onion', component: OnionIcon },
  { key: 'potato', category: 'sayuran', label: 'Kentang', keywords: 'sayur sayuran kentang umbi potato', component: PotatoIcon },
  { key: 'bell-pepper', category: 'sayuran', label: 'Paprika', keywords: 'sayur sayuran paprika bell pepper', component: BellPepperIcon },
  { key: 'mushroom', category: 'sayuran', label: 'Jamur', keywords: 'sayur sayuran jamur tiram kancing mushroom', component: MushroomIcon },
  { key: 'cabbage', category: 'sayuran', label: 'Kubis', keywords: 'sayur sayuran kubis kol lalapan cabbage', component: CabbageIcon },

  // B. BUAH-BUAHAN
  { key: 'apple', category: 'buah', label: 'Apel', keywords: 'buah buahan apel merah apple', component: Apple },
  { key: 'citrus', category: 'buah', label: 'Jeruk', keywords: 'buah buahan jeruk manis peras citrus', component: Citrus },
  { key: 'lemon', category: 'buah', label: 'Lemon', keywords: 'buah buahan lemon nipis asam segar', component: Sun },
  { key: 'banana', category: 'buah', label: 'Pisang', keywords: 'buah buahan pisang kuning banana', component: Banana },
  { key: 'strawberry', category: 'buah', label: 'Stroberi', keywords: 'buah buahan stroberi strawberry berry', component: StrawberryIcon },
  { key: 'grape', category: 'buah', label: 'Anggur', keywords: 'buah buahan anggur grape', component: Grape },
  { key: 'watermelon', category: 'buah', label: 'Semangka', keywords: 'buah buahan semangka segar watermelon', component: WatermelonIcon },
  { key: 'mango', category: 'buah', label: 'Mangga', keywords: 'buah buahan mangga mango', component: MangoIcon },
  { key: 'avocado', category: 'buah', label: 'Alpukat', keywords: 'buah buahan alpukat avocado', component: AvocadoIcon },
  { key: 'pineapple', category: 'buah', label: 'Nanas', keywords: 'buah buahan nanas pineapple', component: PineappleIcon },
  { key: 'cherry', category: 'buah', label: 'Ceri', keywords: 'buah buahan ceri cherry', component: Cherry },
  { key: 'coconut', category: 'buah', label: 'Kelapa', keywords: 'buah buahan kelapa muda santan coconut', component: CoconutIcon },

  // C. MAKANAN UTAMA
  { key: 'drumstick', category: 'makanan', label: 'Ayam Goreng', keywords: 'makanan utama ayam goreng paha krispi crispy drumstick', component: Drumstick },
  { key: 'ayam-geprek', category: 'makanan', label: 'Ayam Geprek', keywords: 'makanan utama ayam geprek sambal lalapan dapoer sari', component: AyamGeprekIcon },
  { key: 'rice-bowl', category: 'makanan', label: 'Nasi Putih', keywords: 'makanan utama nasi putih hangat bowl', component: RiceBowlIcon },
  { key: 'fried-rice', category: 'makanan', label: 'Nasi Goreng', keywords: 'makanan utama nasi goreng spesial', component: FriedRiceIcon },
  { key: 'noodles', category: 'makanan', label: 'Mie', keywords: 'makanan utama mie goreng rebus bakmi ramen', component: NoodlesIcon },
  { key: 'burger', category: 'makanan', label: 'Burger', keywords: 'makanan utama burger roti daging', component: BurgerIcon },
  { key: 'pizza', category: 'makanan', label: 'Pizza', keywords: 'makanan utama pizza keju slice', component: Pizza },
  { key: 'sandwich', category: 'makanan', label: 'Sandwich', keywords: 'makanan utama sandwich roti lapis', component: Sandwich },
  { key: 'beef', category: 'makanan', label: 'Steak / Daging', keywords: 'makanan utama steak daging sapi empal beef', component: Beef },
  { key: 'fish', category: 'makanan', label: 'Ikan', keywords: 'makanan utama ikan lele nila gurame goreng bakar fish', component: Fish },
  { key: 'shrimp', category: 'makanan', label: 'Seafood / Udang', keywords: 'makanan utama seafood udang cumi krispi', component: ShrimpIcon },
  { key: 'egg', category: 'makanan', label: 'Telur', keywords: 'makanan utama telur rebus dadar balado egg', component: Egg },
  { key: 'sausage', category: 'makanan', label: 'Sosis', keywords: 'makanan utama sosis bakar goreng', component: SausageIcon },
  { key: 'meatball', category: 'makanan', label: 'Bakso', keywords: 'makanan utama bakso pentol kuah', component: MeatballIcon },
  { key: 'soup', category: 'makanan', label: 'Sup / Kuah', keywords: 'makanan utama sup soto sayur kuah soup', component: Soup },

  // D. MINUMAN
  { key: 'iced-tea', category: 'minuman', label: 'Es Teh', keywords: 'minuman es teh manis tawar dingin', component: IcedDrinkIcon },
  { key: 'orange-juice', category: 'minuman', label: 'Es Jeruk', keywords: 'minuman es jeruk segar peras', component: Martini },
  { key: 'coffee', category: 'minuman', label: 'Kopi', keywords: 'minuman kopi hitam susu latte americano coffee', component: Coffee },
  { key: 'milk', category: 'minuman', label: 'Susu', keywords: 'minuman susu murni milo creamy milk', component: Milk },
  { key: 'fruit-juice', category: 'minuman', label: 'Jus Buah', keywords: 'minuman jus buah segar alpukat mangga', component: Wine },
  { key: 'glass-water', category: 'minuman', label: 'Air Mineral', keywords: 'minuman air putih mineral dingin', component: GlassWater },
  { key: 'hot-chocolate', category: 'minuman', label: 'Cokelat', keywords: 'minuman cokelat coklat choco milo', component: Candy },
  { key: 'snowflake-drink', category: 'minuman', label: 'Minuman Dingin', keywords: 'minuman dingin es batu segar beku', component: Snowflake },
  { key: 'hot-drink', category: 'minuman', label: 'Minuman Panas', keywords: 'minuman panas hangat wedang jahe teh', component: ThermometerSun },
  { key: 'lemon-tea', category: 'minuman', label: 'Lemon Tea', keywords: 'minuman lemon tea es teh lemon', component: Sprout },
  { key: 'cupsoda', category: 'minuman', label: 'Soda', keywords: 'minuman soda cola sprite fanta softdrink cupsoda', component: CupSoda },
  { key: 'smoothie', category: 'minuman', label: 'Smoothie', keywords: 'minuman smoothie boba milkshake blended', component: SmoothieIcon },

  // E. SNACK & DESSERT
  { key: 'fries', category: 'snack', label: 'Kentang Goreng', keywords: 'snack camilan kentang goreng french fries', component: FriesIcon },
  { key: 'nugget', category: 'snack', label: 'Nugget', keywords: 'snack camilan nugget ayam krispi', component: NuggetIcon },
  { key: 'onion-rings', category: 'snack', label: 'Onion Rings', keywords: 'snack camilan onion rings bawang goreng tepung', component: OnionRingsIcon },
  { key: 'chips', category: 'snack', label: 'Keripik', keywords: 'snack camilan keripik kerupuk rempeyek', component: ChipsIcon },
  { key: 'cookie', category: 'snack', label: 'Cookies', keywords: 'snack dessert cookies biskuit kue kering', component: Cookie },
  { key: 'donut', category: 'snack', label: 'Donat', keywords: 'snack dessert donat manis donut', component: Donut },
  { key: 'cake', category: 'snack', label: 'Cake / Kue', keywords: 'snack dessert cake kue ulang tahun tart', component: CakeSlice },
  { key: 'ice-cream', category: 'snack', label: 'Ice Cream', keywords: 'snack dessert es krim cone gelato', component: IceCreamCone },
  { key: 'croissant', category: 'snack', label: 'Roti / Bakery', keywords: 'snack dessert roti bakar croissant pastry', component: Croissant },
  { key: 'waffle', category: 'snack', label: 'Waffle', keywords: 'snack dessert waffle pancake croffle', component: WaffleIcon },
  { key: 'pudding', category: 'snack', label: 'Puding', keywords: 'snack dessert puding jelly agar', component: PuddingIcon },
  { key: 'popcorn', category: 'snack', label: 'Popcorn', keywords: 'snack camilan popcorn jagung', component: Popcorn },

  // F. TOPPING & ADD ON
  { key: 'cheese', category: 'topping', label: 'Keju', keywords: 'topping add on keju parut cheddar cheese', component: CheeseIcon },
  { key: 'droplet', category: 'topping', label: 'Mayonaise', keywords: 'topping add on mayonaise saus mayo creamy', component: Droplet },
  { key: 'flame', category: 'topping', label: 'Hot Lava', keywords: 'topping add on pedas hot lava api flame', component: Flame },
  { key: 'salad', category: 'topping', label: 'Sambal Matah', keywords: 'topping add on sambal matah lalapan segar', component: Salad },
  { key: 'ketchup', category: 'topping', label: 'Saus Tomat / Sambal', keywords: 'topping add on saus tomat sambal botol kecap', component: SauceBottleIcon },
  { key: 'fried-egg', category: 'topping', label: 'Telur Ceplok', keywords: 'topping add on telur ceplok mata sapi dadar', component: FriedEggIcon },
  { key: 'extra-chicken', category: 'topping', label: 'Extra Ayam', keywords: 'topping add on extra ayam tambah potongan', component: PlusCircle },
  { key: 'extra-rice', category: 'topping', label: 'Extra Nasi', keywords: 'topping add on extra nasi tambah porsi', component: UtensilsCrossed },
  { key: 'fried-onion', category: 'topping', label: 'Bawang Goreng', keywords: 'topping add on bawang goreng taburan renyah', component: FriedOnionIcon },
  { key: 'mozzarella', category: 'topping', label: 'Mozzarella', keywords: 'topping add on keju mozzarella leleh melted', component: IceCreamBowl },

  // G. BAHAN & PELENGKAP
  { key: 'salt', category: 'bahan', label: 'Garam / Bumbu', keywords: 'bahan pelengkap garam gula penyedap bumbu', component: SaltShakerIcon },
  { key: 'wheat', category: 'bahan', label: 'Beras / Tepung', keywords: 'bahan pelengkap beras tepung terigu gandum', component: Wheat },
  { key: 'garlic', category: 'bahan', label: 'Bawang Putih', keywords: 'bahan pelengkap bawang putih garlic bumbu', component: GarlicIcon },
  { key: 'spices', category: 'bahan', label: 'Rempah / Kacang', keywords: 'bahan pelengkap rempah kacang sambal pecel', component: Bean },
  { key: 'nut', category: 'bahan', label: 'Kacang / Biji', keywords: 'bahan pelengkap kacang mente wijen', component: Nut },
  { key: 'butter', category: 'bahan', label: 'Mentega', keywords: 'bahan pelengkap mentega margarin butter', component: ButterIcon },
  { key: 'honey', category: 'bahan', label: 'Madu / Kecap', keywords: 'bahan pelengkap madu kecap manis gula cair', component: HoneyJarIcon },
  { key: 'cooking-pot', category: 'bahan', label: 'Masakan / Olahan', keywords: 'bahan pelengkap panci masak rebus tumis', component: CookingPot },

  // H. IKON UMUM
  { key: 'grid', category: 'umum', label: 'Semua Kategori', keywords: 'umum semua kategori menu grid all', component: LayoutGrid },
  { key: 'heart', category: 'umum', label: 'Favorit', keywords: 'umum favorit suka like love heart', component: Heart },
  { key: 'star', category: 'umum', label: 'Populer', keywords: 'umum populer rating bintang star', component: Star },
  { key: 'badge-percent', category: 'umum', label: 'Promo / Diskon', keywords: 'umum promo diskon hemat potongan', component: BadgePercent },
  { key: 'sparkles', category: 'umum', label: 'Menu Baru', keywords: 'umum menu baru spesial sparkles', component: Sparkles },
  { key: 'package', category: 'umum', label: 'Paket Hemat', keywords: 'umum paket hemat box kombo package', component: Package },
  { key: 'crown', category: 'umum', label: 'Best Seller', keywords: 'umum best seller terlaris juara crown', component: Crown },
  { key: 'zap', category: 'umum', label: 'Pedas Level Tinggi', keywords: 'umum pedas extra level tinggi zap', component: Zap },
  { key: 'leaf', category: 'umum', label: 'Tidak Pedas / Segar', keywords: 'umum tidak pedas daun segar original leaf', component: Leaf },
  { key: 'chef-hat', category: 'umum', label: 'Spesial Chef', keywords: 'umum chef rekomendasi koki spesial', component: ChefHat },
  { key: 'shopping-bag', category: 'umum', label: 'Keranjang', keywords: 'umum keranjang belanja pesanan bag', component: ShoppingBag },
  { key: 'utensils', category: 'umum', label: 'Peralatan Makan', keywords: 'umum peralatan makan sendok garpu paket nasi', component: Utensils },
  { key: 'layers', category: 'umum', label: 'Variasi / Komplit', keywords: 'umum variasi kelompok opsi layers', component: Layers },
  { key: 'tags', category: 'umum', label: 'Label / Tag', keywords: 'umum label tag kategori', component: Tags }
];

const EMOJI_TO_KEY = {
  '🔥': 'flame',
  '🔥🔥': 'flame',
  '🔥🔥🔥': 'zap',
  '🌶': 'chili',
  '🌶️': 'chili',
  '🌿': 'leaf',
  '🧀': 'cheese',
  '🥛': 'droplet',
  '🌋': 'flame',
  '🥚': 'egg',
  '🧋': 'cupsoda',
  '🍊': 'citrus',
  '🍋': 'lemon',
  '🍗': 'drumstick',
  '✨': 'sparkles',
  '🚫': 'layers',
  '🥕': 'carrot',
  '🥦': 'broccoli',
  '🍅': 'tomato',
  '🍎': 'apple',
  '🍌': 'banana',
  '🍇': 'grape',
  '🍓': 'strawberry',
  '🍉': 'watermelon',
  '🥭': 'mango',
  '🥑': 'avocado',
  '🍍': 'pineapple',
  '🍔': 'burger',
  '🍕': 'pizza',
  '🍜': 'noodles',
  '🍚': 'rice-bowl',
  '🍟': 'fries',
  '☕': 'coffee',
  '🍦': 'ice-cream'
};

const ALIAS_TO_KEY = {
  layoutgrid: 'grid',
  plus: 'plus-circle',
  addon: 'plus-circle',
  bowl: 'utensils',
  cup: 'cupsoda',
  soda: 'cupsoda',
  'cup-soda': 'cupsoda',
  cakeslice: 'cake',
  tag: 'tags',
  flames: 'zap',
  'sambal-matah': 'salad',
  'hot-lava': 'flame',
  mayonaise: 'droplet',
  telur: 'egg',
  nasi: 'rice-bowl',
  mie: 'noodles'
};

export function resolveIconEntry(iconKey, fallbackName = '') {
  const raw = String(iconKey || '').trim();
  if (raw && EMOJI_TO_KEY[raw]) {
    return ICON_CATALOG.find((i) => i.key === EMOJI_TO_KEY[raw]) || ICON_CATALOG[ICON_CATALOG.length - 3];
  }

  const normalized = raw.toLowerCase();
  const mappedKey = ALIAS_TO_KEY[normalized] || normalized;
  const direct = ICON_CATALOG.find((i) => i.key === mappedKey);
  if (direct) return direct;

  const n = String(fallbackName || '').toLowerCase();
  if (n === 'semua') return ICON_CATALOG.find((i) => i.key === 'grid');
  if (n.includes('geprek')) return ICON_CATALOG.find((i) => i.key === 'ayam-geprek');
  if (n.includes('ayam')) return ICON_CATALOG.find((i) => i.key === 'drumstick');
  if (n.includes('sayur') || n.includes('lalap')) return ICON_CATALOG.find((i) => i.key === 'lettuce');
  if (n.includes('wortel')) return ICON_CATALOG.find((i) => i.key === 'carrot');
  if (n.includes('brokoli')) return ICON_CATALOG.find((i) => i.key === 'broccoli');
  if (n.includes('cabai') || n.includes('cabe')) return ICON_CATALOG.find((i) => i.key === 'chili');
  if (n.includes('tomat')) return ICON_CATALOG.find((i) => i.key === 'tomato');
  if (n.includes('jamur')) return ICON_CATALOG.find((i) => i.key === 'mushroom');
  if (n.includes('buah') || n.includes('apel')) return ICON_CATALOG.find((i) => i.key === 'apple');
  if (n.includes('jeruk')) return ICON_CATALOG.find((i) => i.key === 'citrus');
  if (n.includes('lemon')) return ICON_CATALOG.find((i) => i.key === 'lemon');
  if (n.includes('teh')) return ICON_CATALOG.find((i) => i.key === 'iced-tea');
  if (n.includes('minum')) return ICON_CATALOG.find((i) => i.key === 'cupsoda');
  if (n.includes('kopi')) return ICON_CATALOG.find((i) => i.key === 'coffee');
  if (n.includes('nasi goreng')) return ICON_CATALOG.find((i) => i.key === 'fried-rice');
  if (n.includes('nasi')) return ICON_CATALOG.find((i) => i.key === 'rice-bowl');
  if (n.includes('mie')) return ICON_CATALOG.find((i) => i.key === 'noodles');
  if (n.includes('bakso')) return ICON_CATALOG.find((i) => i.key === 'meatball');
  if (n.includes('sosis')) return ICON_CATALOG.find((i) => i.key === 'sausage');
  if (n.includes('kentang')) return ICON_CATALOG.find((i) => i.key === 'fries');
  if (n.includes('tidak pedas')) return ICON_CATALOG.find((i) => i.key === 'leaf');
  if (n.includes('extra pedas')) return ICON_CATALOG.find((i) => i.key === 'zap');
  if (n.includes('pedas') || n.includes('lava')) return ICON_CATALOG.find((i) => i.key === 'flame');
  if (n.includes('mozzarella')) return ICON_CATALOG.find((i) => i.key === 'mozzarella');
  if (n.includes('keju')) return ICON_CATALOG.find((i) => i.key === 'cheese');
  if (n.includes('mayo')) return ICON_CATALOG.find((i) => i.key === 'droplet');
  if (n.includes('matah')) return ICON_CATALOG.find((i) => i.key === 'salad');
  if (n.includes('telur')) return ICON_CATALOG.find((i) => i.key === 'egg');
  if (n.includes('snack') || n.includes('camilan') || n.includes('cemil')) return ICON_CATALOG.find((i) => i.key === 'cookie');
  if (n.includes('dessert') || n.includes('kue')) return ICON_CATALOG.find((i) => i.key === 'cake');
  if (n.includes('add on') || n.includes('addon') || n.includes('tambahan')) {
    return ICON_CATALOG.find((i) => i.key === 'plus-circle');
  }
  return ICON_CATALOG.find((i) => i.key === 'utensils');
}

export function renderAppIcon(iconKey, { size = 18, color, className = '', fallbackName = '' } = {}) {
  const entry = resolveIconEntry(iconKey, fallbackName);
  const Comp = entry?.component || Utensils;
  return <Comp size={size} color={color} className={className} strokeWidth={2} />;
}

export function IconPreview({ icon, label, size = 24, active = true }) {
  const entry = resolveIconEntry(icon, label);
  return (
    <div className="icon-preview-box">
      <div
        className="icon-preview-circle"
        style={{
          background: active ? '#FFF7ED' : '#F1F5F9',
          color: active ? '#F97316' : '#64748B',
          border: `1px solid ${active ? '#FED7AA' : '#E5E7EB'}`
        }}
      >
        {renderAppIcon(icon, { size, fallbackName: label })}
      </div>
      <div style={{ minWidth: 0 }}>
        <strong style={{ display: 'block', fontSize: '13.5px', color: '#111827' }}>
          {label || entry?.label || 'Ikon Terpilih'}
        </strong>
        <span style={{ fontSize: '11.5px', color: '#64748B' }}>
          Ikon Terpilih: {entry?.label} ({entry?.key})
        </span>
      </div>
    </div>
  );
}

export function IconGrid({ icons, selectedKey, onSelect }) {
  return (
    <div className="icon-picker-grid">
      {icons.map((item) => {
        const Comp = item.component;
        const isSelected = selectedKey === item.key;
        return (
          <button
            key={item.key}
            type="button"
            className={`icon-picker-item ${isSelected ? 'selected' : ''}`}
            onClick={() => onSelect(item.key)}
            title={item.label}
          >
            {isSelected && (
              <span className="icon-picker-check" aria-hidden="true">
                <Check size={10} color="#FFFFFF" strokeWidth={3} />
              </span>
            )}
            <Comp
              size={22}
              color={isSelected ? '#F97316' : '#64748B'}
              strokeWidth={2}
            />
            <span className="icon-picker-item-label">{item.label}</span>
          </button>
        );
      })}
    </div>
  );
}

export function IconPickerModal({
  isOpen,
  value,
  targetName,
  title = 'Pilih Ikon',
  onSelect,
  onClose
}) {
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState('semua');
  const [draftKey, setDraftKey] = useState(() => resolveIconEntry(value, targetName).key);

  useEffect(() => {
    if (isOpen) {
      setSearch('');
      setActiveCategory('semua');
      setDraftKey(resolveIconEntry(value, targetName).key);
    }
  }, [isOpen, value, targetName]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return ICON_CATALOG.filter((item) => {
      const matchesCat = activeCategory === 'semua' || item.category === activeCategory;
      if (!matchesCat) return false;
      if (!q) return true;
      return (
        item.label.toLowerCase().includes(q) ||
        item.key.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.keywords.toLowerCase().includes(q)
      );
    });
  }, [search, activeCategory]);

  if (!isOpen) return null;

  return (
    <div className="review-modal-backdrop" style={{ zIndex: 100005 }} onClick={onClose}>
      <div
        className="review-modal-panel"
        style={{ maxWidth: '760px', width: '96vw', maxHeight: '90vh' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '16px 20px',
            borderBottom: '1px solid #E5E7EB'
          }}
        >
          <div>
            <span className="eyebrow" style={{ fontSize: '11px' }}>
              KOLEKSI {ICON_CATALOG.length} IKON
            </span>
            <h3 className="heading" style={{ margin: 0, fontSize: '18px' }}>{title}</h3>
          </div>
          <button type="button" className="btn-icon" onClick={onClose} aria-label="Tutup">
            <X size={18} />
          </button>
        </div>

        <div
          style={{
            padding: '16px 20px',
            overflowY: 'auto',
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            gap: '12px'
          }}
        >
          {/* Search */}
          <div style={{ position: 'relative' }}>
            <Search
              size={15}
              style={{
                position: 'absolute',
                left: '12px',
                top: '50%',
                transform: 'translateY(-50%)',
                color: '#94A3B8',
                pointerEvents: 'none'
              }}
            />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari sayuran, buah, makanan, minuman..."
              style={{
                width: '100%',
                height: '44px',
                padding: '0 14px 0 38px',
                borderRadius: '10px',
                border: '1.5px solid #E5E7EB',
                fontSize: '13.5px',
                boxSizing: 'border-box'
              }}
            />
          </div>

          {/* Category Tabs */}
          <div className="icon-picker-tabs" role="tablist" aria-label="Kategori Ikon">
            {ICON_CATEGORIES.map((cat) => {
              const isAct = activeCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  role="tab"
                  aria-selected={isAct}
                  className={`icon-picker-tab ${isAct ? 'active' : ''}`}
                  onClick={() => setActiveCategory(cat.id)}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>

          {/* Grid */}
          {filtered.length > 0 ? (
            <IconGrid icons={filtered} selectedKey={draftKey} onSelect={setDraftKey} />
          ) : (
            <div style={{ padding: '28px', textAlign: 'center', color: '#64748B', fontSize: '13.5px' }}>
              Tidak ada ikon yang cocok.
            </div>
          )}

          {/* Preview */}
          <div>
            <span style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#475569', marginBottom: '6px' }}>
              Ikon Terpilih
            </span>
            <IconPreview icon={draftKey} label={targetName} size={26} active />
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'flex-end',
            gap: '10px',
            padding: '14px 20px',
            borderTop: '1px solid #E5E7EB',
            background: '#F8FAFC'
          }}
        >
          <button type="button" className="btn btn-secondary" onClick={onClose}>
            Batal
          </button>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => {
              onSelect(draftKey);
              onClose();
            }}
          >
            Gunakan Ikon
          </button>
        </div>
      </div>
    </div>
  );
}

export function IconPickerField({
  label = 'Ikon',
  value,
  targetName,
  onChange,
  modalTitle = 'Pilih Ikon'
}) {
  const [open, setOpen] = useState(false);
  const resolved = resolveIconEntry(value, targetName);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
      <span style={{ fontSize: '13px', fontWeight: 600, color: '#111827' }}>{label}</span>
      <div className="icon-picker-field-row">
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0 }}>
          <div
            style={{
              width: '40px',
              height: '40px',
              borderRadius: '10px',
              background: '#FFF7ED',
              border: '1px solid #FED7AA',
              color: '#F97316',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0
            }}
          >
            {renderAppIcon(value, { size: 20, fallbackName: targetName })}
          </div>
          <div style={{ minWidth: 0 }}>
            <strong style={{ display: 'block', fontSize: '13px', color: '#111827' }}>
              {resolved?.label || 'Ikon'}
            </strong>
            <span style={{ fontSize: '11.5px', color: '#64748B' }}>
              key: {resolved?.key}
            </span>
          </div>
        </div>
        <button
          type="button"
          className="btn btn-secondary"
          style={{ padding: '8px 12px', fontSize: '12.5px', flexShrink: 0 }}
          onClick={() => setOpen(true)}
        >
          Pilih Ikon
        </button>
      </div>

      <IconPickerModal
        isOpen={open}
        value={value}
        targetName={targetName}
        title={modalTitle}
        onSelect={onChange}
        onClose={() => setOpen(false)}
      />
    </div>
  );
}
