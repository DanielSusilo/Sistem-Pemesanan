import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { Link } from 'react-router-dom';
import { IconPickerField, renderAppIcon } from './IconPicker.jsx';
import {
  ArrowLeft,
  ChevronRight,
  ChevronDown,
  Plus,
  Pencil,
  Trash2,
  X,
  Layers,
  Sparkles,
  Check,
  Utensils,
  Search,
  CheckSquare,
  Square,
  Filter,
  Flame,
  CheckCircle2,
  XCircle,
  HelpCircle,
  Info,
  RefreshCw,
  AlertCircle
} from 'lucide-react';

const money = (n) =>
  new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0
  }).format(Number(n || 0));

function CategoryDropdown({ value, onChange, categories = [] }) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  const selectedCategory = categories.find((c) => String(c.id) === String(value));
  const selectedLabel = value === 'all' || !selectedCategory ? 'Semua Kategori' : selectedCategory.name;

  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    }
    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const allOptions = [{ id: 'all', name: 'Semua Kategori' }, ...categories];

  const handleTriggerKeyDown = (e) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      if (!isOpen) {
        setIsOpen(true);
        return;
      }
      const currentIdx = allOptions.findIndex((o) => String(o.id) === String(value));
      const nextIdx =
        e.key === 'ArrowDown'
          ? (currentIdx + 1) % allOptions.length
          : (currentIdx - 1 + allOptions.length) % allOptions.length;
      onChange(allOptions[nextIdx].id);
    }
  };

  return (
    <div ref={dropdownRef} style={{ position: 'relative', width: '100%' }}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        onKeyDown={handleTriggerKeyDown}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        style={{
          width: '100%',
          height: '46px',
          background: '#FFFFFF',
          border: '1.5px solid ' + (isOpen ? '#F97316' : '#E5E7EB'),
          borderRadius: '10px',
          padding: '0 14px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          cursor: 'pointer',
          outline: 'none',
          boxShadow: isOpen ? '0 0 0 3px rgba(249, 115, 22, 0.15)' : 'none',
          transition: 'all 0.15s ease'
        }}
      >
        <span
          style={{
            fontSize: '13px',
            fontWeight: 500,
            color: '#111827',
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis'
          }}
        >
          {selectedLabel}
        </span>
        <ChevronDown
          size={16}
          style={{
            color: '#6B7280',
            transform: isOpen ? 'rotate(180deg)' : 'none',
            transition: 'transform 0.2s ease',
            flexShrink: 0,
            marginLeft: '8px'
          }}
        />
      </button>

      {isOpen && (
        <ul className="cat-dropdown-menu" role="listbox">
          <li
            className={`cat-dropdown-item ${value === 'all' ? 'active' : ''}`}
            onClick={() => {
              onChange('all');
              setIsOpen(false);
            }}
            role="option"
            aria-selected={value === 'all'}
          >
            <span>Semua Kategori</span>
            {value === 'all' && <Check size={16} style={{ color: '#F97316', flexShrink: 0 }} />}
          </li>
          {categories.map((c) => {
            const isSelected = String(c.id) === String(value);
            return (
              <li
                key={c.id}
                className={`cat-dropdown-item ${isSelected ? 'active' : ''}`}
                onClick={() => {
                  onChange(c.id);
                  setIsOpen(false);
                }}
                role="option"
                aria-selected={isSelected}
              >
                <span>{c.name}</span>
                {isSelected && <Check size={16} style={{ color: '#F97316', flexShrink: 0 }} />}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

export function CashierVariations({ api, show }) {
  // Main data state
  const [groups, setGroups] = useState(() => api.getCached('/cashier/variations') || []);
  const [menuList, setMenuList] = useState(() => api.getCached('/menu') || []);
  const [categoriesList, setCategoriesList] = useState(() => api.getCached('/categories') || []);

  // Loading & error states
  const [initialLoading, setInitialLoading] = useState(() => !api.getCached('/cashier/variations'));
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [loadError, setLoadError] = useState(null);
  const [saving, setSaving] = useState(false);

  // Filter & Search states
  const [activeTab, setActiveTab] = useState('all'); // 'all' | 'add_ons' | 'spice_level' | 'toppings' | 'side_menus'
  const [searchQuery, setSearchQuery] = useState('');

  // Group modal state
  const [groupModalOpen, setGroupModalOpen] = useState(false);
  const [editingGroup, setEditingGroup] = useState(null);
  const [groupForm, setGroupForm] = useState({
    name: '',
    description: '',
    icon: 'layers',
    type: 'single',
    required: false,
    status: 'active',
    sortOrder: 1
  });

  // Option modal state
  const [optionModalOpen, setOptionModalOpen] = useState(false);
  const [activeGroupId, setActiveGroupId] = useState(null);
  const [editingOption, setEditingOption] = useState(null);
  const [optionForm, setOptionForm] = useState({
    name: '',
    icon: '✨',
    image_url: '',
    price: 0,
    desc: '',
    status: 'active',
    sortOrder: 1,
    productIds: []
  });

  // Product selector helper inside option modal
  const [productSearch, setProductSearch] = useState('');
  const [productCategoryFilter, setProductCategoryFilter] = useState('all');

  // Delete modal state
  const [deleteConfirm, setDeleteConfirm] = useState(null);

  /**
   * Load variations and menu products from backend.
   * isInitial: true for first mount (shows skeleton), false for background sync (keeps UI intact).
   */
  const loadAll = useCallback(async (isInitial = false) => {
    const hasCachedGroups = Boolean(api.getCached('/cashier/variations'));
    if (isInitial && !hasCachedGroups) {
      setInitialLoading(true);
    } else {
      setIsRefreshing(true);
    }
    setLoadError(null);

    try {
      const [varData, menuData, catData] = await Promise.all([
        isInitial
          ? api.swr('/cashier/variations', { onUpdate: (d) => Array.isArray(d) && setGroups(d) })
          : api('/cashier/variations', { skipCache: true }),
        api.swr('/menu', { onUpdate: (m) => Array.isArray(m) && m.length > 0 && setMenuList(m) }).catch(() => []),
        api.swr('/categories', { onUpdate: (c) => Array.isArray(c) && c.length > 0 && setCategoriesList(c) }).catch(() => [])
      ]);

      if (Array.isArray(varData)) {
        setGroups(varData);
      }
      if (Array.isArray(menuData) && menuData.length > 0) {
        setMenuList(menuData);
      }
      if (Array.isArray(catData) && catData.length > 0) {
        setCategoriesList(catData);
      }
    } catch (err) {
      setLoadError(err.message || 'Gagal memuat data variasi menu.');
      if (isInitial) {
        show(err.message, 'error');
      }
    } finally {
      setInitialLoading(false);
      setIsRefreshing(false);
    }
  }, [api, show]);

  useEffect(() => {
    loadAll(true);
  }, [loadAll]);

  // Product map for quick lookup
  const productMap = useMemo(() => {
    const map = new Map();
    menuList.forEach((m) => {
      map.set(m.id, m);
    });
    return map;
  }, [menuList]);

  /* =========================================================
     GROUP ACTIONS
  ========================================================= */
  const openAddGroup = () => {
    setEditingGroup(null);
    setGroupForm({
      name: '',
      description: '',
      icon: 'layers',
      type: 'single',
      required: false,
      status: 'active',
      sortOrder: groups.length + 1
    });
    setGroupModalOpen(true);
  };

  const openEditGroup = (g) => {
    setEditingGroup(g);
    setGroupForm({
      name: g.name,
      description: g.description || '',
      icon: g.icon || (g.id === 'spice_level' ? 'flame' : g.id === 'add_ons' ? 'plus-circle' : g.id === 'side_menus' ? 'cupsoda' : 'layers'),
      type: g.type || 'single',
      required: Boolean(g.required),
      status: g.status || 'active',
      sortOrder: g.sortOrder ?? 1
    });
    setGroupModalOpen(true);
  };

  const saveGroup = async (e) => {
    e.preventDefault();
    if (!groupForm.name.trim()) {
      show('Nama kelompok variasi wajib diisi.', 'error');
      return;
    }
    setSaving(true);
    try {
      const payload = {
        id: editingGroup ? editingGroup.id : undefined,
        name: groupForm.name.trim(),
        description: groupForm.description.trim(),
        icon: groupForm.icon || 'layers',
        type: groupForm.type,
        required: groupForm.required,
        status: groupForm.status,
        sortOrder: Number(groupForm.sortOrder) || 1
      };

      const result = await api('/cashier/variations/group', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      // Optimistically update groups in state so UI never empties out
      if (result && result.id) {
        setGroups((prev) => {
          const idx = prev.findIndex((g) => g.id === result.id);
          if (idx >= 0) {
            const next = [...prev];
            next[idx] = { ...next[idx], ...result };
            return next;
          }
          return [...prev, result];
        });
      }

      show(`Kelompok "${payload.name}" berhasil disimpan.`);
      setGroupModalOpen(false);

      // Background sync to ensure full consistency
      loadAll(false);
    } catch (err) {
      show(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  /* =========================================================
     OPTION ACTIONS (ADD ON & VARIATION)
  ========================================================= */
  const openAddOption = (groupId) => {
    setActiveGroupId(groupId);
    setEditingOption(null);
    setProductSearch('');
    setProductCategoryFilter('all');
    const grp = groups.find((g) => g.id === groupId);
    const count = grp?.options?.length || 0;

    // Default: for chicken-centric add-ons, suggest chicken products if available
    const defaultProductIds = [];
    menuList.forEach((m) => {
      if (m.categories?.name === 'Ayam Geprek') {
        defaultProductIds.push(m.id);
      }
    });

    setOptionForm({
      name: '',
      icon: groupId === 'add_ons' ? 'plus-circle' : groupId === 'spice_level' ? 'flame' : 'sparkles',
      image_url: '',
      price: 0,
      desc: '',
      status: 'active',
      sortOrder: count + 1,
      productIds: defaultProductIds
    });
    setOptionModalOpen(true);
  };

  const openAddAddOnShortcut = () => {
    let addOnsGroup = groups.find((g) => g.id === 'add_ons');
    if (!addOnsGroup) {
      addOnsGroup = groups.find((g) => g.name.toLowerCase().includes('add on'));
    }
    if (addOnsGroup) {
      openAddOption(addOnsGroup.id);
    } else if (groups.length > 0) {
      openAddOption(groups[0].id);
    } else {
      openAddGroup();
    }
  };

  const openEditOption = (groupId, opt) => {
    setActiveGroupId(groupId);
    setEditingOption(opt);
    setProductSearch('');
    setProductCategoryFilter('all');
    setOptionForm({
      name: opt.name,
      icon: opt.icon || 'sparkles',
      image_url: opt.image_url || '',
      price: opt.price || 0,
      desc: opt.desc || '',
      status: opt.status || 'active',
      sortOrder: opt.sortOrder ?? 1,
      productIds: Array.isArray(opt.productIds) ? [...opt.productIds] : []
    });
    setOptionModalOpen(true);
  };

  const toggleOptionStatus = async (groupId, optId) => {
    try {
      const res = await api(`/cashier/variations/group/${groupId}/option/${optId}/toggle`, {
        method: 'PATCH'
      });
      if (res?.option) {
        setGroups((prev) =>
          prev.map((g) => {
            if (g.id !== groupId) return g;
            return {
              ...g,
              options: (g.options || []).map((o) => (o.id === optId ? res.option : o))
            };
          })
        );
        show(`Status opsi berhasil diubah ke ${res.option.status === 'active' ? 'Aktif' : 'Nonaktif'}.`);
      } else {
        loadAll(false);
      }
    } catch (err) {
      show(err.message, 'error');
    }
  };

  const saveOption = async (e) => {
    e.preventDefault();
    if (!optionForm.name.trim()) {
      show('Nama opsi / Add On wajib diisi.', 'error');
      return;
    }
    setSaving(true);
    try {
      const payload = {
        id: editingOption ? editingOption.id : undefined,
        name: optionForm.name.trim(),
        icon: optionForm.icon.trim() || 'sparkles',
        image_url: optionForm.image_url.trim() || null,
        price: Number(optionForm.price) || 0,
        desc: optionForm.desc.trim(),
        status: optionForm.status,
        sortOrder: Number(optionForm.sortOrder) || 1,
        productIds: optionForm.productIds
      };

      const result = await api(`/cashier/variations/group/${activeGroupId}/option`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      // Optimistically update option in local state so page never goes blank!
      if (result && result.id) {
        setGroups((prev) =>
          prev.map((g) => {
            if (g.id !== activeGroupId) return g;
            const existingOpts = g.options || [];
            const idx = existingOpts.findIndex((o) => o.id === result.id);
            let nextOpts;
            if (idx >= 0) {
              nextOpts = [...existingOpts];
              nextOpts[idx] = result;
            } else {
              nextOpts = [...existingOpts, result];
            }
            return { ...g, options: nextOpts };
          })
        );
      }

      show(`Opsi "${payload.name}" berhasil disimpan.`);
      setOptionModalOpen(false);

      // Background re-fetch to ensure fresh data without flashing
      loadAll(false);
    } catch (err) {
      show(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  /* =========================================================
     PRODUCT CHECKBOX HELPERS
  ========================================================= */
  const filteredProductsForModal = useMemo(() => {
    return menuList.filter((m) => {
      const matchCat =
        productCategoryFilter === 'all' ||
        String(m.category_id) === String(productCategoryFilter);
      const matchSearch =
        !productSearch.trim() ||
        m.name.toLowerCase().includes(productSearch.toLowerCase());
      return matchCat && matchSearch;
    });
  }, [menuList, productCategoryFilter, productSearch]);

  const toggleProductSelection = (productId) => {
    setOptionForm((prev) => {
      const exists = prev.productIds.includes(productId);
      return {
        ...prev,
        productIds: exists
          ? prev.productIds.filter((id) => id !== productId)
          : [...prev.productIds, productId]
      };
    });
  };

  const selectAllFilteredProducts = () => {
    const idsToAdd = filteredProductsForModal.map((m) => m.id);
    setOptionForm((prev) => ({
      ...prev,
      productIds: Array.from(new Set([...prev.productIds, ...idsToAdd]))
    }));
  };

  const deselectAllFilteredProducts = () => {
    const idsToRemove = new Set(filteredProductsForModal.map((m) => m.id));
    setOptionForm((prev) => ({
      ...prev,
      productIds: prev.productIds.filter((id) => !idsToRemove.has(id))
    }));
  };

  /* =========================================================
     DELETE CONFIRMATION
  ========================================================= */
  const confirmDelete = async () => {
    if (!deleteConfirm) return;
    setSaving(true);
    try {
      if (deleteConfirm.type === 'group') {
        await api(`/cashier/variations/group/${deleteConfirm.groupId}`, {
          method: 'DELETE'
        });
        setGroups((prev) => prev.filter((g) => g.id !== deleteConfirm.groupId));
        show(`Kelompok "${deleteConfirm.name}" berhasil dihapus.`);
      } else {
        await api(
          `/cashier/variations/group/${deleteConfirm.groupId}/option/${deleteConfirm.optId}`,
          { method: 'DELETE' }
        );
        setGroups((prev) =>
          prev.map((g) => {
            if (g.id !== deleteConfirm.groupId) return g;
            return {
              ...g,
              options: (g.options || []).filter((o) => o.id !== deleteConfirm.optId)
            };
          })
        );
        show(`Opsi "${deleteConfirm.name}" berhasil dihapus.`);
      }
      setDeleteConfirm(null);
      loadAll(false);
    } catch (err) {
      show(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  // Filter groups according to activeTab
  const visibleGroups = useMemo(() => {
    let list = groups;
    if (activeTab !== 'all') {
      list = groups.filter((g) => g.id === activeTab);
    }
    return list;
  }, [groups, activeTab]);

  // Total option count across all groups
  const totalOptionsCount = useMemo(() => {
    return groups.reduce((acc, g) => acc + (g.options?.length || 0), 0);
  }, [groups]);

  return (
    <div className="flex flex-col p-4 md:p-6 gap-6" style={{ maxWidth: '1280px', margin: '0 auto', width: '100%' }}>
      {/* =========================================================
         BREADCRUMB & HEADER ACTION BAR
      ========================================================= */}
      <div className="flex flex-col gap-2">
        <nav className="breadcrumb-nav flex items-center flex-wrap gap-1.5 text-xs text-muted">
          <Link to="/kasir" className="breadcrumb-link">Dashboard</Link>
          <ChevronRight size={14} className="text-muted" />
          <Link to="/kasir/menu" className="breadcrumb-link">Kelola Menu</Link>
          <ChevronRight size={14} className="text-muted" />
          <span className="breadcrumb-current">Variasi & Add On</span>
        </nav>

        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mt-1">
          <div className="flex items-center gap-3">
            <Link
              to="/kasir/menu"
              className="btn btn-secondary"
              style={{ padding: '8px 12px', fontSize: '13px', display: 'inline-flex', alignItems: 'center', gap: '6px' }}
            >
              <ArrowLeft size={16} /> Kembali
            </Link>
            <div>
              <span className="eyebrow" style={{ fontSize: '11px', letterSpacing: '0.06em' }}>
                PENGATURAN PRODUK
              </span>
              <h1 className="heading" style={{ fontSize: '24px', margin: 0, fontWeight: 800 }}>
                Kelola Variasi Menu
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2.5 flex-wrap w-full sm:w-auto">
            <button
              type="button"
              className="btn btn-primary"
              onClick={openAddAddOnShortcut}
              style={{
                backgroundColor: '#F97316',
                borderColor: '#F97316',
                whiteSpace: 'nowrap',
                fontWeight: 700,
                padding: '9px 16px'
              }}
            >
              <Plus size={16} /> + Tambah Add On
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={openAddGroup}
              style={{ whiteSpace: 'nowrap', padding: '9px 14px' }}
            >
              <Layers size={16} /> Tambah Kelompok
            </button>
          </div>
        </div>
      </div>

      {/* =========================================================
         NAVBAR TABS (100% UTUH, TIDAK TERPOTONG)
      ========================================================= */}
      <div className="flex flex-col gap-3">
        {/* Row 1: Uncut Horizontal Scrollable Group Tabs */}
        <div className="var-tab-nav">
          <button
            type="button"
            className={`var-tab-btn ${activeTab === 'all' ? 'active' : ''}`}
            onClick={() => setActiveTab('all')}
          >
            <span>Semua Variasi</span>
            <span
              style={{
                fontSize: '11px',
                padding: '1px 7px',
                borderRadius: '999px',
                background: activeTab === 'all' ? 'rgba(255,255,255,0.2)' : '#F1F5F9',
                color: activeTab === 'all' ? '#FFFFFF' : '#475569'
              }}
            >
              {totalOptionsCount}
            </span>
          </button>

          {groups.map((g) => {
            const isActive = activeTab === g.id;
            const isAddOn = g.id === 'add_ons';
            const optCount = g.options?.length || 0;
            return (
              <button
                key={g.id}
                type="button"
                className={`var-tab-btn ${isAddOn ? 'addon-tab' : ''} ${isActive ? 'active' : ''}`}
                onClick={() => setActiveTab(g.id)}
              >
                <span>{g.name}</span>
                <span
                  style={{
                    fontSize: '11px',
                    padding: '1px 7px',
                    borderRadius: '999px',
                    background: isActive
                      ? 'rgba(255,255,255,0.25)'
                      : isAddOn ? '#FDBA74' : '#F1F5F9',
                    color: isActive
                      ? '#FFFFFF'
                      : isAddOn ? '#7C2D12' : '#475569',
                    fontWeight: 700
                  }}
                >
                  {optCount}
                </span>
              </button>
            );
          })}
        </div>

        {/* Row 2: Search, Filter Information & Refresh Control */}
        <div className="flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-3 pt-1">
          <div className="relative flex-1" style={{ maxWidth: '420px' }}>
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              className="input w-full"
              style={{ paddingLeft: '34px', fontSize: '13px', height: '38px', borderRadius: '10px' }}
              placeholder="Cari variasi, Add On, atau keterangan..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
              >
                <X size={14} />
              </button>
            )}
          </div>

          <div className="flex items-center justify-between sm:justify-end gap-3 text-xs text-muted">
            <span>
              Menampilkan <strong>{visibleGroups.length}</strong> kelompok variasi
            </span>

            <button
              type="button"
              className="btn btn-secondary"
              style={{ padding: '6px 10px', fontSize: '12px', display: 'inline-flex', alignItems: 'center', gap: '5px' }}
              onClick={() => loadAll(false)}
              disabled={isRefreshing}
              title="Perbarui data terbaru dari database"
            >
              <RefreshCw size={13} className={isRefreshing ? 'animate-spin text-orange-500' : ''} />
              <span>{isRefreshing ? 'Menyinkronkan...' : 'Sinkronkan'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* =========================================================
         CONDITION 1: INITIAL SKELETON LOADING
      ========================================================= */}
      {initialLoading && groups.length === 0 && (
        <div className="flex flex-col gap-6">
          {[1, 2].map((n) => (
            <div key={n} className="card p-5" style={{ background: '#FFFFFF', border: '1px solid var(--border)', borderRadius: '14px' }}>
              <div className="flex justify-between items-center pb-4 border-b">
                <div className="flex items-center gap-3">
                  <div className="var-skeleton-box" style={{ width: '44px', height: '44px', borderRadius: '12px' }} />
                  <div className="flex flex-col gap-2">
                    <div className="var-skeleton-box" style={{ width: '160px', height: '18px' }} />
                    <div className="var-skeleton-box" style={{ width: '220px', height: '12px' }} />
                  </div>
                </div>
                <div className="var-skeleton-box" style={{ width: '120px', height: '32px' }} />
              </div>
              <div className="flex flex-col gap-3 mt-4">
                {[1, 2, 3].map((row) => (
                  <div key={row} className="flex items-center justify-between py-2 border-b">
                    <div className="flex items-center gap-3">
                      <div className="var-skeleton-box" style={{ width: '36px', height: '36px', borderRadius: '8px' }} />
                      <div className="var-skeleton-box" style={{ width: '140px', height: '16px' }} />
                    </div>
                    <div className="var-skeleton-box" style={{ width: '80px', height: '16px' }} />
                    <div className="var-skeleton-box" style={{ width: '100px', height: '24px' }} />
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* =========================================================
         CONDITION 2: ERROR STATE (WITH RETRY BUTTON)
      ========================================================= */}
      {loadError && groups.length === 0 && !initialLoading && (
        <div
          className="card p-8 text-center flex flex-col items-center justify-center gap-3"
          style={{ background: '#FFF1F2', border: '1px solid #FECDD3', borderRadius: '16px' }}
        >
          <div
            style={{
              width: '48px',
              height: '48px',
              borderRadius: '50%',
              background: '#FEE2E2',
              color: '#DC2626',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            <AlertCircle size={26} />
          </div>
          <div>
            <h3 style={{ fontSize: '18px', fontWeight: 700, margin: 0, color: '#991B1B' }}>
              Gagal Memuat Variasi Menu
            </h3>
            <p style={{ fontSize: '13px', color: '#B91C1C', marginTop: '4px' }}>
              {loadError}
            </p>
          </div>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => loadAll(true)}
            style={{ backgroundColor: '#DC2626', borderColor: '#DC2626', marginTop: '6px' }}
          >
            <RefreshCw size={14} /> Coba Lagi
          </button>
        </div>
      )}

      {/* =========================================================
         CONDITION 3: GROUPS LIST (DATA TERSEDIA)
      ========================================================= */}
      {groups.length > 0 && (
        <div className="flex flex-col gap-6">
          {visibleGroups.map((group) => {
            const isGroupActive = group.status !== 'inactive';
            const isAddOnGroup = group.id === 'add_ons';

            // Filter options by search query
            const filteredOptions = (group.options || []).filter((opt) => {
              if (!searchQuery.trim()) return true;
              const q = searchQuery.toLowerCase();
              return (
                opt.name.toLowerCase().includes(q) ||
                (opt.desc && opt.desc.toLowerCase().includes(q))
              );
            });

            return (
              <div
                key={group.id}
                className="card p-4 md:p-5"
                style={{
                  background: '#FFFFFF',
                  border: isAddOnGroup ? '2px solid #FDBA74' : '1px solid var(--border)',
                  borderRadius: '16px',
                  boxShadow: isAddOnGroup ? '0 4px 14px rgba(249, 115, 22, 0.08)' : '0 1px 3px rgba(0,0,0,0.04)'
                }}
              >
                {/* Group Header */}
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 pb-4 border-b">
                  <div className="flex items-center gap-3">
                    <div
                      style={{
                        width: '44px',
                        height: '44px',
                        borderRadius: '12px',
                        background: isAddOnGroup ? '#FFF7ED' : 'var(--accent-soft)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontWeight: 800,
                        fontSize: '20px',
                        flexShrink: 0,
                        color: isGroupActive ? '#F97316' : '#64748B'
                      }}
                    >
                      {renderAppIcon(group.icon, {
                        size: 20,
                        color: isGroupActive ? '#F97316' : '#64748B',
                        fallbackName: group.name
                      })}
                    </div>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <strong style={{ fontSize: '17px', color: '#111827' }}>{group.name}</strong>
                        {isGroupActive ? (
                          <span className="cat-badge-active" style={{ fontSize: '11px', padding: '2px 8px' }}>
                            ● Aktif
                          </span>
                        ) : (
                          <span className="cat-badge-inactive" style={{ fontSize: '11px', padding: '2px 8px' }}>
                            ● Nonaktif
                          </span>
                        )}
                        <span
                          style={{
                            fontSize: '11px',
                            padding: '2px 8px',
                            borderRadius: '999px',
                            background: group.type === 'multiple' ? '#EFF6FF' : '#F1F5F9',
                            color: group.type === 'multiple' ? '#2563EB' : '#475569',
                            fontWeight: 600
                          }}
                        >
                          {group.type === 'multiple' ? 'Pilihan Jamak (Multi)' : 'Pilihan Tunggal (Single)'}
                        </span>
                        {group.required ? (
                          <span className="variation-required-badge" style={{ fontSize: '10px' }}>Wajib</span>
                        ) : (
                          <span className="variation-optional-badge" style={{ fontSize: '10px' }}>Opsional</span>
                        )}
                      </div>
                      {group.description && (
                        <p className="text-caption text-muted mt-1">{group.description}</p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 flex-wrap">
                    <button
                      type="button"
                      className="btn btn-secondary"
                      style={{ padding: '6px 12px', fontSize: '12px' }}
                      onClick={() => openEditGroup(group)}
                    >
                      <Pencil size={13} /> Edit Kelompok
                    </button>
                    <button
                      type="button"
                      className="btn btn-secondary"
                      style={{ padding: '6px 12px', fontSize: '12px', color: 'var(--danger)' }}
                      onClick={() => setDeleteConfirm({ type: 'group', groupId: group.id, name: group.name })}
                    >
                      <Trash2 size={13} /> Hapus
                    </button>
                    <button
                      type="button"
                      className="btn btn-primary"
                      style={{
                        padding: '6px 14px',
                        fontSize: '12px',
                        backgroundColor: isAddOnGroup ? '#F97316' : undefined,
                        borderColor: isAddOnGroup ? '#F97316' : undefined
                      }}
                      onClick={() => openAddOption(group.id)}
                    >
                      <Plus size={13} /> {isAddOnGroup ? '+ Tambah Add On' : '+ Tambah Opsi'}
                    </button>
                  </div>
                </div>

                {/* DESKTOP TABLE VIEW (md & up) */}
                <div className="table-scroll mt-3 var-desktop-table">
                  <table className="table" style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead>
                      <tr style={{ background: '#F8FAFC', borderBottom: '1px solid #E2E8F0' }}>
                        <th style={{ width: '60px', padding: '10px 12px' }}>Foto/Icon</th>
                        <th style={{ padding: '10px 12px' }}>Nama {isAddOnGroup ? 'Add On' : 'Opsi'}</th>
                        <th style={{ padding: '10px 12px' }}>Harga Tambahan</th>
                        <th style={{ padding: '10px 12px' }}>Produk yang Menggunakan</th>
                        <th style={{ padding: '10px 12px' }}>Status</th>
                        <th style={{ width: '140px', textAlign: 'right', padding: '10px 12px' }}>Aksi</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredOptions.map((opt) => {
                        const isOptActive = opt.status !== 'inactive';
                        const assignedIds = Array.isArray(opt.productIds) ? opt.productIds : [];
                        const isAssignedToAll = assignedIds.length === 0;

                        return (
                          <tr key={opt.id} style={{ borderBottom: '1px solid #F1F5F9' }}>
                            {/* Icon / Image */}
                            <td style={{ padding: '10px 12px', verticalAlign: 'middle' }}>
                              <div
                                style={{
                                  width: '38px',
                                  height: '38px',
                                  borderRadius: '8px',
                                  background: '#FFF7ED',
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  overflow: 'hidden',
                                  fontSize: '20px'
                                }}
                              >
                                {opt.image_url ? (
                                  <img
                                    src={opt.image_url}
                                    alt={opt.name}
                                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                                  />
                                ) : (
                                  renderAppIcon(opt.icon, {
                                    size: 19,
                                    color: isOptActive ? '#F97316' : '#64748B',
                                    fallbackName: opt.name
                                  })
                                )}
                              </div>
                            </td>

                            {/* Name & Desc */}
                            <td style={{ padding: '10px 12px', verticalAlign: 'middle' }}>
                              <div className="flex flex-col">
                                <strong style={{ fontSize: '14px', color: '#111827' }}>{opt.name}</strong>
                                {opt.desc ? (
                                  <span className="text-caption text-muted" style={{ fontSize: '12px' }}>
                                    {opt.desc}
                                  </span>
                                ) : (
                                  <span className="text-caption text-muted" style={{ fontSize: '11px', color: '#9CA3AF' }}>
                                    Urutan: {opt.sortOrder ?? 1}
                                  </span>
                                )}
                              </div>
                            </td>

                            {/* Price */}
                            <td style={{ padding: '10px 12px', verticalAlign: 'middle' }}>
                              {Number(opt.price) > 0 ? (
                                <strong style={{ color: '#F97316', fontSize: '14px' }}>
                                  +{money(opt.price)}
                                </strong>
                              ) : (
                                <span style={{ color: '#16A34A', fontWeight: 600, fontSize: '13px' }}>
                                  Gratis (Rp0)
                                </span>
                              )}
                            </td>

                            {/* Products Assigned */}
                            <td style={{ padding: '10px 12px', verticalAlign: 'middle' }}>
                              {isAssignedToAll ? (
                                <span
                                  style={{
                                    fontSize: '12px',
                                    padding: '3px 8px',
                                    borderRadius: '6px',
                                    background: '#F1F5F9',
                                    color: '#475569',
                                    fontWeight: 500
                                  }}
                                >
                                  Semua Produk
                                </span>
                              ) : (
                                <div className="flex flex-col gap-1">
                                  <span
                                    style={{
                                      fontSize: '12px',
                                      padding: '3px 8px',
                                      borderRadius: '6px',
                                      background: '#FEF3C7',
                                      color: '#B45309',
                                      fontWeight: 600,
                                      width: 'fit-content'
                                    }}
                                  >
                                    {assignedIds.length} Produk
                                  </span>
                                  <span
                                    className="text-caption text-muted"
                                    style={{
                                      fontSize: '11px',
                                      maxWidth: '220px',
                                      whiteSpace: 'nowrap',
                                      overflow: 'hidden',
                                      textOverflow: 'ellipsis'
                                    }}
                                  >
                                    {assignedIds
                                      .map((id) => productMap.get(id)?.name || `#${id}`)
                                      .slice(0, 3)
                                      .join(', ')}
                                    {assignedIds.length > 3 && ` +${assignedIds.length - 3} lainnya`}
                                  </span>
                                </div>
                              )}
                            </td>

                            {/* Status Quick Toggle */}
                            <td style={{ padding: '10px 12px', verticalAlign: 'middle' }}>
                              <button
                                type="button"
                                onClick={() => toggleOptionStatus(group.id, opt.id)}
                                title="Klik untuk mengubah status aktif/nonaktif"
                                style={{ border: 'none', background: 'transparent', cursor: 'pointer', padding: 0 }}
                              >
                                {isOptActive ? (
                                  <span className="cat-badge-active" style={{ fontSize: '12px', padding: '3px 10px' }}>
                                    ● Aktif
                                  </span>
                                ) : (
                                  <span className="cat-badge-inactive" style={{ fontSize: '12px', padding: '3px 10px' }}>
                                    ○ Nonaktif
                                  </span>
                                )}
                              </button>
                            </td>

                            {/* Actions */}
                            <td style={{ textAlign: 'right', padding: '10px 12px', verticalAlign: 'middle' }}>
                              <div className="row-actions" style={{ justifyContent: 'flex-end', gap: '6px' }}>
                                <button
                                  type="button"
                                  className="btn btn-secondary"
                                  style={{ padding: '5px 10px', fontSize: '12px' }}
                                  onClick={() => openEditOption(group.id, opt)}
                                >
                                  <Pencil size={12} /> Edit
                                </button>
                                <button
                                  type="button"
                                  className="btn btn-danger"
                                  style={{ padding: '5px 8px', fontSize: '12px' }}
                                  onClick={() =>
                                    setDeleteConfirm({
                                      type: 'option',
                                      groupId: group.id,
                                      optId: opt.id,
                                      name: opt.name
                                    })
                                  }
                                >
                                  <Trash2 size={12} />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}

                      {filteredOptions.length === 0 && (
                        <tr>
                          <td colSpan={6} style={{ textAlign: 'center', padding: '24px', color: 'var(--muted)' }}>
                            {searchQuery
                              ? `Tidak ada opsi yang cocok dengan "${searchQuery}".`
                              : 'Belum ada opsi pada kelompok ini. Klik tombol Tambah di atas.'}
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>

                {/* MOBILE CARD VIEW (< md, Zero Horizontal Overflow) */}
                <div className="var-mobile-cards gap-3 mt-3">
                  {filteredOptions.map((opt) => {
                    const isOptActive = opt.status !== 'inactive';
                    const assignedIds = Array.isArray(opt.productIds) ? opt.productIds : [];
                    const isAssignedToAll = assignedIds.length === 0;

                    return (
                      <div
                        key={opt.id}
                        className="p-3 rounded-xl border border-gray-100 flex flex-col gap-2.5"
                        style={{ background: '#FAFAFA' }}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2.5">
                            <span
                              style={{
                                width: '34px',
                                height: '34px',
                                borderRadius: '8px',
                                background: '#FFF7ED',
                                display: 'inline-flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                flexShrink: 0
                              }}
                            >
                              {renderAppIcon(opt.icon, {
                                size: 18,
                                color: isOptActive ? '#F97316' : '#64748B',
                                fallbackName: opt.name
                              })}
                            </span>
                            <div>
                              <strong style={{ fontSize: '14px', color: '#111827', display: 'block' }}>
                                {opt.name}
                              </strong>
                              {opt.desc && (
                                <span className="text-caption text-muted" style={{ fontSize: '11px' }}>
                                  {opt.desc}
                                </span>
                              )}
                            </div>
                          </div>
                          <div>
                            {Number(opt.price) > 0 ? (
                              <strong style={{ color: '#F97316', fontSize: '13px' }}>
                                +{money(opt.price)}
                              </strong>
                            ) : (
                              <span style={{ color: '#16A34A', fontWeight: 600, fontSize: '12px' }}>
                                Gratis
                              </span>
                            )}
                          </div>
                        </div>

                        <div className="flex items-center justify-between gap-2 pt-2 border-t border-gray-100 text-xs">
                          <div>
                            {isAssignedToAll ? (
                              <span style={{ fontSize: '11px', color: '#64748B' }}>Semua Produk</span>
                            ) : (
                              <span
                                style={{
                                  fontSize: '11px',
                                  padding: '2px 7px',
                                  borderRadius: '6px',
                                  background: '#FEF3C7',
                                  color: '#B45309',
                                  fontWeight: 600
                                }}
                              >
                                {assignedIds.length} Produk
                              </span>
                            )}
                          </div>

                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => toggleOptionStatus(group.id, opt.id)}
                              style={{ border: 'none', background: 'transparent', cursor: 'pointer', padding: 0 }}
                            >
                              {isOptActive ? (
                                <span className="cat-badge-active" style={{ fontSize: '11px', padding: '2px 7px' }}>
                                  ● Aktif
                                </span>
                              ) : (
                                <span className="cat-badge-inactive" style={{ fontSize: '11px', padding: '2px 7px' }}>
                                  ○ Nonaktif
                                </span>
                              )}
                            </button>

                            <button
                              type="button"
                              className="btn btn-secondary"
                              style={{ padding: '4px 8px', fontSize: '11px' }}
                              onClick={() => openEditOption(group.id, opt)}
                            >
                              <Pencil size={11} /> Edit
                            </button>

                            <button
                              type="button"
                              className="btn btn-danger"
                              style={{ padding: '4px 7px', fontSize: '11px' }}
                              onClick={() =>
                                setDeleteConfirm({
                                  type: 'option',
                                  groupId: group.id,
                                  optId: opt.id,
                                  name: opt.name
                                })
                              }
                            >
                              <Trash2 size={11} />
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}

                  {filteredOptions.length === 0 && (
                    <div className="p-4 text-center text-muted" style={{ fontSize: '13px' }}>
                      {searchQuery
                        ? `Tidak ada opsi cocok dengan "${searchQuery}".`
                        : 'Belum ada opsi pada kelompok ini.'}
                    </div>
                  )}
                </div>
              </div>
            );
          })}

          {visibleGroups.length === 0 && !initialLoading && (
            <div className="card p-8 text-center text-muted flex flex-col items-center justify-center gap-3">
              <p>Tidak ada kelompok variasi yang cocok dengan filter atau pencarian aktif.</p>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => {
                  setActiveTab('all');
                  setSearchQuery('');
                }}
              >
                Reset Filter & Pencarian
              </button>
            </div>
          )}
        </div>
      )}

      {/* =========================================================
         CONDITION 4: EMPTY STATE (DATA BENAR-BENAR KOSONG)
      ========================================================= */}
      {groups.length === 0 && !initialLoading && !loadError && (
        <div className="card p-8 text-center text-muted flex flex-col items-center justify-center gap-3">
          <Layers size={32} className="text-orange-500" />
          <h3 style={{ fontSize: '18px', fontWeight: 700, margin: 0, color: '#111827' }}>
            Belum Ada Variasi Menu
          </h3>
          <p style={{ fontSize: '13px', color: '#64748B' }}>
            Mulai dengan menambahkan kelompok variasi seperti Level Pedas, Topping, atau Add On.
          </p>
          <button
            type="button"
            className="btn btn-primary"
            onClick={openAddGroup}
            style={{ backgroundColor: '#F97316', borderColor: '#F97316' }}
          >
            <Plus size={16} /> Tambah Kelompok Variasi
          </button>
        </div>
      )}

      {/* =========================================================
         MODAL 1: ADD / EDIT GROUP
      ========================================================= */}
      {groupModalOpen && (
        <div className="cat-modal-backdrop" onClick={() => setGroupModalOpen(false)}>
          <div className="var-modal-dialog" onClick={(e) => e.stopPropagation()}>
            {/* STICKY HEADER */}
            <div className="var-modal-header">
              <div>
                <span className="eyebrow" style={{ fontSize: '10.5px' }}>
                  {editingGroup ? 'PERBARUI KELOMPOK' : 'TAMBAH KELOMPOK BARU'}
                </span>
                <h3 className="heading" style={{ fontSize: '18px', margin: 0, fontWeight: 700 }}>
                  {editingGroup ? 'Edit Kelompok Variasi' : 'Tambah Kelompok Variasi'}
                </h3>
              </div>
              <button
                type="button"
                className="btn-icon"
                onClick={() => setGroupModalOpen(false)}
                aria-label="Tutup"
              >
                <X size={18} />
              </button>
            </div>

            {/* SCROLLABLE BODY */}
            <form id="group-form" onSubmit={saveGroup} className="var-modal-body form-stack">
              <label>
                Nama Kelompok Variasi
                <input
                  type="text"
                  value={groupForm.name}
                  onChange={(e) => setGroupForm({ ...groupForm, name: e.target.value })}
                  placeholder="Contoh: Level Pedas, Topping, Add On, Minuman..."
                  required
                />
              </label>

              <label>
                Keterangan / Subjudul (Opsional)
                <input
                  type="text"
                  value={groupForm.description}
                  onChange={(e) => setGroupForm({ ...groupForm, description: e.target.value })}
                  placeholder="Contoh: Tambah topping favoritmu / Mau sekalian minum?"
                />
              </label>

              <IconPickerField
                label="Ikon Variasi"
                value={groupForm.icon}
                targetName={groupForm.name || 'Kelompok Variasi'}
                onChange={(iconKey) => setGroupForm((prev) => ({ ...prev, icon: iconKey }))}
                modalTitle="Pilih Ikon Kelompok Variasi"
              />

              <label>
                Jenis Pilihan Pelanggan
                <select
                  value={groupForm.type}
                  onChange={(e) => setGroupForm({ ...groupForm, type: e.target.value })}
                >
                  <option value="single">Pilihan Tunggal (Hanya boleh pilih 1 opsi)</option>
                  <option value="multiple">Pilihan Jamak (Boleh pilih lebih dari 1 opsi / Add On)</option>
                </select>
              </label>

              <label className="check-row">
                <input
                  type="checkbox"
                  checked={groupForm.required}
                  onChange={(e) => setGroupForm({ ...groupForm, required: e.target.checked })}
                />
                Wajib dipilih pelanggan sebelum tambah ke keranjang
              </label>

              <label className="check-row">
                <input
                  type="checkbox"
                  checked={groupForm.status === 'active'}
                  onChange={(e) => setGroupForm({ ...groupForm, status: e.target.checked ? 'active' : 'inactive' })}
                />
                Status aktif (tampil di pilihan variasi pelanggan)
              </label>

              <label>
                Urutan Tampilan
                <input
                  type="number"
                  min="1"
                  value={groupForm.sortOrder}
                  onChange={(e) => setGroupForm({ ...groupForm, sortOrder: e.target.value })}
                />
              </label>
            </form>

            {/* STICKY FOOTER (ALWAYS VISIBLE) */}
            <div className="var-modal-footer">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setGroupModalOpen(false)}
                disabled={saving}
              >
                Batal
              </button>
              <button
                type="submit"
                form="group-form"
                className="btn btn-primary"
                disabled={saving}
                style={{ backgroundColor: '#F97316', borderColor: '#F97316' }}
              >
                {saving ? 'Menyimpan...' : 'Simpan Kelompok'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================
         MODAL 2: ADD / EDIT OPTION (DILENGKAPI PILIH PRODUK)
      ========================================================= */}
      {optionModalOpen && (
        <div className="cat-modal-backdrop" onClick={() => setOptionModalOpen(false)}>
          <div className="var-modal-dialog" onClick={(e) => e.stopPropagation()}>
            {/* STICKY HEADER */}
            <div className="var-modal-header">
              <div>
                <span className="eyebrow" style={{ fontSize: '10.5px' }}>
                  {editingOption ? 'PERBARUI OPSI' : 'TAMBAH OPSI BARU'}
                </span>
                <h3 className="heading" style={{ fontSize: '18px', margin: 0, fontWeight: 700 }}>
                  {editingOption ? 'Edit Add On / Opsi Variasi' : 'Tambah Add On / Opsi Baru'}
                </h3>
              </div>
              <button
                type="button"
                className="btn-icon"
                onClick={() => setOptionModalOpen(false)}
                aria-label="Tutup"
              >
                <X size={18} />
              </button>
            </div>

            {/* SCROLLABLE FORM BODY */}
            <form id="option-form" onSubmit={saveOption} className="var-modal-body form-stack">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label>
                  Nama Add On / Opsi
                  <input
                    type="text"
                    value={optionForm.name}
                    onChange={(e) => setOptionForm({ ...optionForm, name: e.target.value })}
                    placeholder="Contoh: Keju, Mayonaise, Hot Lava..."
                    required
                  />
                </label>

                <label>
                  Harga Tambahan (Rp)
                  <input
                    type="number"
                    min="0"
                    step="500"
                    value={optionForm.price}
                    onChange={(e) => setOptionForm({ ...optionForm, price: e.target.value })}
                    placeholder="0 untuk gratis"
                  />
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <IconPickerField
                  label="Ikon Variasi"
                  value={optionForm.icon}
                  targetName={optionForm.name || 'Opsi Variasi'}
                  onChange={(iconKey) => setOptionForm((prev) => ({ ...prev, icon: iconKey }))}
                  modalTitle="Pilih Ikon Variasi"
                />

                <label>
                  Urutan Tampilan
                  <input
                    type="number"
                    min="1"
                    value={optionForm.sortOrder}
                    onChange={(e) => setOptionForm({ ...optionForm, sortOrder: e.target.value })}
                  />
                </label>
              </div>

              <label>
                URL Gambar / Foto (Opsional)
                <input
                  type="url"
                  value={optionForm.image_url}
                  onChange={(e) => setOptionForm({ ...optionForm, image_url: e.target.value })}
                  placeholder="https://... (opsional)"
                />
              </label>

              <label>
                Deskripsi Singkat (Opsional)
                <input
                  type="text"
                  value={optionForm.desc}
                  onChange={(e) => setOptionForm({ ...optionForm, desc: e.target.value })}
                  placeholder="Contoh: Taburan keju cheddar parut melimpah"
                />
              </label>

              <label className="check-row">
                <input
                  type="checkbox"
                  checked={optionForm.status === 'active'}
                  onChange={(e) =>
                    setOptionForm({ ...optionForm, status: e.target.checked ? 'active' : 'inactive' })
                  }
                />
                Status aktif (tersedia untuk dipilih customer)
              </label>

              {/* SELEKSI PRODUK DENGAN PENCARIAN & FILTER */}
              <div
                className="p-4 rounded-xl mt-1"
                style={{ background: '#F8FAFC', border: '1px solid #E2E8F0' }}
              >
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 mb-2.5">
                  <div>
                    <strong style={{ fontSize: '13.5px', color: '#0F172A', display: 'block' }}>
                      Produk yang Dapat Menggunakan Add On
                    </strong>
                    <span className="text-caption text-muted" style={{ fontSize: '11.5px' }}>
                      Tentukan menu yang diperbolehkan menampilkan pilihan Add On ini.
                    </span>
                  </div>
                  <span
                    style={{
                      fontSize: '11px',
                      fontWeight: 700,
                      padding: '3px 9px',
                      borderRadius: '999px',
                      background: optionForm.productIds.length > 0 ? '#FEF3C7' : '#F1F5F9',
                      color: optionForm.productIds.length > 0 ? '#B45309' : '#64748B'
                    }}
                  >
                    Dipilih: {optionForm.productIds.length} dari {menuList.length} produk
                  </span>
                </div>

                {/* Filters Row */}
                <div
                  style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    gap: '10px',
                    alignItems: 'flex-end',
                    marginBottom: '12px'
                  }}
                >
                  <div style={{ flex: '1 1 200px', minWidth: '180px' }}>
                    <span
                      style={{
                        display: 'block',
                        fontSize: '11.5px',
                        fontWeight: 600,
                        color: '#475569',
                        marginBottom: '4px'
                      }}
                    >
                      Cari Produk
                    </span>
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
                        className="input"
                        style={{
                          paddingLeft: '36px',
                          paddingRight: '12px',
                          fontSize: '13px',
                          height: '46px',
                          width: '100%',
                          borderRadius: '10px',
                          background: '#FFFFFF',
                          border: '1.5px solid #E5E7EB',
                          color: '#111827',
                          boxSizing: 'border-box'
                        }}
                        placeholder="Cari nama menu..."
                        value={productSearch}
                        onChange={(e) => setProductSearch(e.target.value)}
                      />
                    </div>
                  </div>

                  <div style={{ flex: '1 1 190px', minWidth: '170px' }}>
                    <span
                      style={{
                        display: 'block',
                        fontSize: '11.5px',
                        fontWeight: 600,
                        color: '#475569',
                        marginBottom: '4px'
                      }}
                    >
                      Filter Kategori
                    </span>
                    <CategoryDropdown
                      value={productCategoryFilter}
                      onChange={setProductCategoryFilter}
                      categories={categoriesList}
                    />
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', height: '46px' }}>
                    <button
                      type="button"
                      className="btn btn-secondary"
                      style={{ padding: '0 12px', height: '46px', fontSize: '12px', whiteSpace: 'nowrap' }}
                      onClick={selectAllFilteredProducts}
                    >
                      Pilih Semua
                    </button>
                    <button
                      type="button"
                      className="btn btn-secondary"
                      style={{ padding: '0 12px', height: '46px', fontSize: '12px', whiteSpace: 'nowrap' }}
                      onClick={deselectAllFilteredProducts}
                    >
                      Batal Semua
                    </button>
                  </div>
                </div>

                {/* Product Checkboxes Box */}
                <div
                  style={{
                    maxHeight: '200px',
                    overflowY: 'auto',
                    border: '1px solid #CBD5E1',
                    borderRadius: '8px',
                    background: '#FFFFFF',
                    padding: '6px'
                  }}
                >
                  {filteredProductsForModal.map((product) => {
                    const isChecked = optionForm.productIds.includes(product.id);
                    return (
                      <div
                        key={product.id}
                        onClick={() => toggleProductSelection(product.id)}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '10px',
                          padding: '6px 10px',
                          borderRadius: '6px',
                          cursor: 'pointer',
                          background: isChecked ? '#FFF7ED' : 'transparent',
                          transition: 'background 0.12s ease'
                        }}
                      >
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => {}}
                          style={{ cursor: 'pointer', width: '16px', height: '16px' }}
                        />
                        <div
                          style={{
                            width: '26px',
                            height: '26px',
                            borderRadius: '6px',
                            background: '#F1F5F9',
                            overflow: 'hidden',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontSize: '13px',
                            flexShrink: 0
                          }}
                        >
                          {product.image_url ? (
                            <img
                              src={product.image_url}
                              alt={product.name}
                              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                            />
                          ) : (
                            '🍗'
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <span
                            style={{
                              fontSize: '12.5px',
                              fontWeight: isChecked ? 600 : 500,
                              color: isChecked ? '#9A3412' : '#1E293B',
                              display: 'block',
                              whiteSpace: 'nowrap',
                              overflow: 'hidden',
                              textOverflow: 'ellipsis'
                            }}
                          >
                            {product.name}
                          </span>
                        </div>
                        <span style={{ fontSize: '11px', color: '#64748B' }}>
                          {product.categories?.name || 'Menu'}
                        </span>
                        <span style={{ fontSize: '11.5px', fontWeight: 600, color: '#334155' }}>
                          {money(product.price)}
                        </span>
                      </div>
                    );
                  })}

                  {filteredProductsForModal.length === 0 && (
                    <div className="p-4 text-center text-muted" style={{ fontSize: '12px' }}>
                      Tidak ada produk ditemukan.
                    </div>
                  )}
                </div>
              </div>
            </form>

            {/* STICKY FOOTER (ALWAYS VISIBLE AT BOTTOM) */}
            <div className="var-modal-footer">
              <span className="text-caption text-muted hidden sm:inline" style={{ fontSize: '11.5px', marginRight: 'auto' }}>
                Perubahan langsung diterapkan ke produk terpilih.
              </span>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setOptionModalOpen(false)}
                disabled={saving}
              >
                Batal
              </button>
              <button
                type="submit"
                form="option-form"
                className="btn btn-primary"
                disabled={saving}
                style={{ backgroundColor: '#F97316', borderColor: '#F97316', fontWeight: 700 }}
              >
                {saving ? 'Menyimpan...' : 'Simpan Perubahan'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================
         MODAL 3: DELETE CONFIRMATION
      ========================================================= */}
      {deleteConfirm && (
        <div className="cat-modal-backdrop" onClick={() => setDeleteConfirm(null)}>
          <div className="var-modal-dialog" style={{ maxWidth: '440px' }} onClick={(e) => e.stopPropagation()}>
            <div className="var-modal-header" style={{ borderBottom: 'none', paddingBottom: 0 }}>
              <div className="flex items-center gap-3">
                <div
                  style={{
                    width: '42px',
                    height: '42px',
                    borderRadius: '50%',
                    background: '#FEE2E2',
                    color: 'var(--danger)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0
                  }}
                >
                  <Trash2 size={20} />
                </div>
                <div>
                  <h3 className="heading" style={{ fontSize: '17px', margin: 0, fontWeight: 700 }}>
                    Hapus {deleteConfirm.type === 'group' ? 'Kelompok' : 'Add On / Opsi'}?
                  </h3>
                  <span className="text-caption text-muted" style={{ fontSize: '12px' }}>
                    {deleteConfirm.name}
                  </span>
                </div>
              </div>
              <button
                type="button"
                className="btn-icon"
                onClick={() => setDeleteConfirm(null)}
                aria-label="Tutup"
              >
                <X size={18} />
              </button>
            </div>

            <div className="var-modal-body" style={{ padding: '16px 20px' }}>
              <p className="text-body" style={{ color: 'var(--text-muted)', fontSize: '13.5px', lineHeight: 1.5 }}>
                Apakah Anda yakin ingin menghapus <strong>"{deleteConfirm.name}"</strong>? Tindakan ini tidak dapat dibatalkan.
              </p>
            </div>

            <div className="var-modal-footer">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setDeleteConfirm(null)}
                disabled={saving}
              >
                Batal
              </button>
              <button
                type="button"
                className="btn btn-danger"
                onClick={confirmDelete}
                disabled={saving}
              >
                {saving ? 'Menghapus...' : 'Ya, Hapus'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
