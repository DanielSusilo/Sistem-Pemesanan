import React, { useState } from 'react';
import { LogOut, MapPin } from 'lucide-react';
import { PageHeader } from '../../components/shared/PageHeader.jsx';

export function SettingsPage({ api, profile, show, onProfileUpdate, logout }) {
  const [form, setForm] = useState({
    fullName: profile.full_name || '',
    phone: profile.phone || '',
    address: profile.address || '',
    latitude: profile.latitude ?? '',
    longitude: profile.longitude ?? ''
  });

  const [saving, setSaving] = useState(false);

  const getLocation = () => {
    if (!navigator.geolocation) {
      show('Browser tidak mendukung GPS.', 'error');
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setForm((current) => ({
          ...current,
          latitude: position.coords.latitude,
          longitude: position.coords.longitude
        }));
        show('Lokasi GPS berhasil diambil.');
      },
      (error) => {
        let message = 'Izin lokasi belum diberikan.';
        if (error.code === error.PERMISSION_DENIED) {
          message = 'Akses lokasi ditolak. Izinkan lokasi pada browser.';
        }
        show(message, 'error');
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
  };

  const save = async (e) => {
    e.preventDefault();

    if (!form.fullName.trim()) {
      show('Nama lengkap wajib diisi.', 'error');
      return;
    }
    if (!form.phone.trim()) {
      show('Nomor telepon wajib diisi.', 'error');
      return;
    }
    if (!form.address.trim()) {
      show('Alamat wajib diisi.', 'error');
      return;
    }

    setSaving(true);
    try {
      const updatedProfile = await api('/profile', {
        method: 'PUT',
        body: JSON.stringify({
          fullName: form.fullName.trim(),
          phone: form.phone.trim(),
          address: form.address.trim(),
          latitude: form.latitude === '' ? null : Number(form.latitude),
          longitude: form.longitude === '' ? null : Number(form.longitude)
        })
      });

      if (onProfileUpdate) {
        onProfileUpdate(updatedProfile);
      }

      setForm({
        fullName: updatedProfile.full_name || '',
        phone: updatedProfile.phone || '',
        address: updatedProfile.address || '',
        latitude: updatedProfile.latitude ?? '',
        longitude: updatedProfile.longitude ?? ''
      });

      show('Pengaturan profil berhasil disimpan.');
    } catch (error) {
      show(error.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const hasLocation = form.latitude !== '' && form.longitude !== '';

  return (
    <div className="flex flex-col p-6 gap-6">
      <PageHeader
        eyebrow="ACCOUNT SETTINGS"
        title="Pengaturan"
        description="Lengkapi biodata pelanggan yang otomatis digunakan saat checkout."
      />

      <section className="settings-grid">
        <div className="card">
          <div className="settings-avatar">
            {(form.fullName || 'P')[0].toUpperCase()}
          </div>
          <h3>Informasi Akun</h3>
          <p>
            Nama, nomor telepon, alamat, dan lokasi yang disimpan di sini akan digunakan otomatis saat checkout.
          </p>
          <div className="profile-location-hint">
            <MapPin size={15} />
            <span>Gunakan lokasi saat ini untuk menyimpan titik pemesan.</span>
          </div>

          {logout && (
            <button
              type="button"
              className="btn customer-settings-logout-btn"
              onClick={logout}
            >
              <LogOut size={16} />
              Keluar dari Akun
            </button>
          )}
        </div>

        <form className="card form-stack" onSubmit={save}>
          <label>
            Nama Lengkap
            <input
              value={form.fullName}
              onChange={(e) => setForm({ ...form, fullName: e.target.value })}
              required
            />
          </label>

          <label>
            Nomor Telepon
            <input
              type="tel"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              placeholder="08xxxxxxxxxx"
              required
            />
          </label>

          <label>
            Alamat Lengkap
            <textarea
              rows="4"
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              placeholder="Contoh: Jl. Soekarno Hatta No. 10, Semarang"
              required
            />
          </label>

          <button type="button" className="location-button" onClick={getLocation}>
            <MapPin size={15} />
            Gunakan Lokasi Saat Ini
          </button>

          {hasLocation && (
            <div className="map-location-card">
              <div className="map-location-icon">
                <MapPin size={18} />
              </div>
              <div className="map-location-info">
                <strong>Lokasi tersimpan</strong>
                <span>
                  {Number(form.latitude).toFixed(6)}, {Number(form.longitude).toFixed(6)}
                </span>
                <a
                  href={`https://www.google.com/maps?q=${form.latitude},${form.longitude}`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Lihat di Google Maps
                </a>
              </div>
            </div>
          )}

          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving ? 'Menyimpan...' : 'Simpan Pengaturan'}
          </button>
        </form>
      </section>
    </div>
  );
}
