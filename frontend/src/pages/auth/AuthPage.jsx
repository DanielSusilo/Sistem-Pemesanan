import React, { useState } from 'react';
import { CheckCircle2, Eye, EyeOff } from 'lucide-react';
import { API_BASE_URL } from '../../services/apiClient.js';

export function AuthPage({ onLogin, show, initialTab = 'login' }) {
  const [tab, setTab] = useState(initialTab);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [unconfirmedEmail, setUnconfirmedEmail] = useState('');
  const [resending, setResending] = useState(false);
  const [forgotMode, setForgotMode] = useState(false);
  const [resetSending, setResetSending] = useState(false);

  const handleForgotPassword = async (e) => {
    e.preventDefault();
    const cleanEmail = email.trim().toLowerCase();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!cleanEmail || !emailRegex.test(cleanEmail)) {
      show('Masukkan alamat email yang valid untuk reset kata sandi.', 'error');
      return;
    }
    setResetSending(true);
    try {
      const r = await fetch(`${API_BASE_URL}/auth/forgot-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: cleanEmail })
      });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(d.error || 'Gagal mengirim tautan reset kata sandi.');
      show(d.message || 'Tautan reset kata sandi telah dikirim ke email Anda.', 'success');
      setForgotMode(false);
    } catch (err) {
      show(err.message, 'error');
    } finally {
      setResetSending(false);
    }
  };

  const handleResendVerification = async () => {
    if (!unconfirmedEmail) return;
    setResending(true);
    try {
      const r = await fetch(`${API_BASE_URL}/auth/resend-verification`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: unconfirmedEmail })
      });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error || 'Gagal mengirim ulang email verifikasi.');
      show(
        d.message ||
          `Tautan verifikasi telah dikirim ulang ke ${unconfirmedEmail}. Silakan periksa inbox/spam email Anda.`,
        'success'
      );
    } catch (err) {
      show(err.message, 'error');
    } finally {
      setResending(false);
    }
  };

  const submit = async (e) => {
    e.preventDefault();
    const cleanEmail = email.trim().toLowerCase();
    const cleanFullName = fullName.trim();

    if (!cleanEmail || !password) {
      show('Silakan lengkapi email dan kata sandi.', 'error');
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(cleanEmail)) {
      show('Format email tidak valid. Gunakan format seperti nama@gmail.com.', 'error');
      return;
    }

    if (tab === 'register') {
      if (cleanFullName.length < 2) {
        show('Nama lengkap minimal 2 karakter.', 'error');
        return;
      }
      if (password.length < 8 || !/[A-Za-z]/.test(password) || !/[0-9]/.test(password)) {
        show('Kata sandi minimal 8 karakter dan wajib mengandung kombinasi huruf dan angka.', 'error');
        return;
      }
      if (password !== confirmPassword) {
        show('Kata sandi dan konfirmasi kata sandi tidak sama.', 'error');
        return;
      }
    }

    setLoading(true);
    try {
      const endpoint = tab === 'login' ? '/auth/login' : '/auth/signup';
      const body =
        tab === 'login'
          ? { email: cleanEmail, password }
          : { fullName: cleanFullName, email: cleanEmail, password };

      let r;
      try {
        r = await fetch(`${API_BASE_URL}${endpoint}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(body)
        });
      } catch {
        throw new Error('Gagal terhubung ke server autentikasi. Periksa koneksi atau deployment backend.');
      }

      const d = await r.json().catch(() => ({}));

      if (!r.ok) {
        if (d.code === 'email_not_confirmed') {
          setUnconfirmedEmail(cleanEmail);
        }
        throw new Error(
          d.error ||
            (r.status >= 500
              ? 'Server autentikasi sedang bermasalah. Silakan coba beberapa saat lagi.'
              : 'Proses autentikasi gagal.')
        );
      }

      if (tab === 'register') {
        if (d.session?.access_token && d.profile) {
          show(d.message || 'Pendaftaran berhasil! Selamat datang di Ayam Geprek Dapoer Sari.');
          onLogin(d.session, d.profile);
        } else if (d.requiresEmailVerification) {
          show(
            d.message || 'Pendaftaran berhasil! Silakan periksa email Anda untuk verifikasi sebelum masuk.',
            'warning'
          );
          setTab('login');
          setPassword('');
          setConfirmPassword('');
        } else {
          show(d.message || 'Pendaftaran berhasil! Silakan masuk dengan akun Anda.');
          setTab('login');
          setPassword('');
          setConfirmPassword('');
        }
      } else {
        if (!d.session?.access_token) {
          throw new Error('Login gagal: token sesi tidak diterima dari server.');
        }
        if (!d.profile?.id) {
          throw new Error('Login berhasil, tetapi data profil pengguna tidak ditemukan.');
        }
        onLogin(d.session, d.profile);
      }
    } catch (err) {
      show(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page-container">
      <div className="auth-hero-side">
        <div className="auth-hero-bg" />
        <div className="auth-hero-overlay" />

        <div className="auth-hero-content">
          <div className="flex items-center gap-3">
            <div className="brand-logo-box" style={{ background: '#FFFFFF' }}>
              <img
                src="/logo-dapoersari.png"
                alt="Ayam Geprek Dapoer Sari"
                className="brand-logo-image"
              />
            </div>
            <div>
              <strong style={{ color: '#FFFFFF', fontSize: '18px', display: 'block', fontFamily: 'var(--font-heading)' }}>
                Ayam Geprek Dapoer Sari
              </strong>
              <span style={{ color: 'var(--accent)', fontSize: '12px', fontWeight: 600 }}>
                Cepat • Enak • Praktis
              </span>
            </div>
          </div>

          <div>
            <span className="eyebrow light" style={{ color: '#F97316', fontSize: '13px', fontWeight: 800 }}>
              CITA RASA NUSANTARA
            </span>
            <h1 style={{ color: '#FFFFFF', fontSize: '38px', lineHeight: 1.2, margin: '8px 0 16px', fontWeight: 800 }}>
              Pedasnya Pas,<br />
              Gurihnya Nendang,<br />
              Favorit Semua Generasi! 🍗🔥
            </h1>
            <p style={{ color: 'rgba(255,255,255,0.85)', fontSize: '15px', maxWidth: '440px', lineHeight: 1.6 }}>
              Pesan menu ayam geprek renyah dengan aneka variasi sambal, topping lezat, dan minuman segar langsung dari genggaman Anda.
            </p>
          </div>

          <div className="flex items-center gap-4 pt-4 border-t" style={{ borderColor: 'rgba(255,255,255,0.15)' }}>
            <div className="flex items-center gap-2 text-white" style={{ fontSize: '13px' }}>
              <CheckCircle2 size={16} style={{ color: 'var(--accent)' }} /> Pesan Cepat & Mudah
            </div>
            <div className="flex items-center gap-2 text-white" style={{ fontSize: '13px' }}>
              <CheckCircle2 size={16} style={{ color: 'var(--accent)' }} /> Bebas Pilih Variasi
            </div>
            <div className="flex items-center gap-2 text-white" style={{ fontSize: '13px' }}>
              <CheckCircle2 size={16} style={{ color: 'var(--accent)' }} /> Pantau Status Realtime
            </div>
          </div>
        </div>
      </div>

      <div className="auth-form-side">
        <div className="auth-card-panel">
          <div className="flex items-center gap-3 mb-6" style={{ display: 'flex' }}>
            <div className="brand-logo-box brand-logo-wrapper" style={{ width: '46px', height: '46px', minWidth: '46px', background: '#FFFFFF' }}>
              <img src="/logo-dapoersari.png" alt="Ayam Geprek Dapoer Sari" className="brand-logo-image brand-logo" />
            </div>
            <div>
              <strong style={{ fontSize: '16px', fontFamily: 'var(--font-heading)' }}>
                Ayam Geprek Dapoer Sari
              </strong>
              <span className="text-caption" style={{ color: 'var(--accent)', fontWeight: 600, display: 'block' }}>
                Order & Cashier Portal
              </span>
            </div>
          </div>

          <div className="auth-tabs">
            <button
              type="button"
              className={`auth-tab-btn ${tab === 'login' ? 'active' : ''}`}
              onClick={() => setTab('login')}
            >
              Masuk
            </button>
            <button
              type="button"
              className={`auth-tab-btn ${tab === 'register' ? 'active' : ''}`}
              onClick={() => setTab('register')}
            >
              Daftar Akun
            </button>
          </div>

          <div className="mb-4">
            <h2 className="heading" style={{ fontSize: '22px', margin: 0 }}>
              {tab === 'login' ? 'Selamat Datang Kembali 👋' : 'Mulai Pesan Favoritmu 🍗'}
            </h2>
            <p className="text-caption text-muted mt-1">
              {tab === 'login'
                ? 'Masukkan email dan kata sandi akun Anda untuk melanjutkan.'
                : 'Lengkapi formulir di bawah ini untuk membuat akun baru.'}
            </p>
          </div>

          {unconfirmedEmail && tab === 'login' && (
            <div className="card p-3 mb-4" style={{ background: '#FFFBEB', border: '1px solid #FDE68A', borderRadius: '12px' }}>
              <div style={{ fontSize: '13px', color: '#92400E', lineHeight: 1.5 }}>
                <strong style={{ display: 'block', marginBottom: '4px' }}>⚠️ Verifikasi Email Diperlukan</strong>
                <p style={{ margin: '0 0 10px 0', fontSize: '12px', color: '#78350F' }}>
                  Akun Anda (<b>{unconfirmedEmail}</b>) terdaftar sebagai <b>Customer</b>, tetapi email belum dikonfirmasi di Supabase. Periksa kotak masuk/spam email Anda, atau klik tombol di bawah untuk kirim ulang tautan verifikasi.
                </p>
                <button
                  type="button"
                  className="btn btn-secondary"
                  style={{ fontSize: '12px', padding: '6px 14px', background: '#FFFFFF', borderColor: '#F59E0B', color: '#B45309', fontWeight: 600 }}
                  onClick={handleResendVerification}
                  disabled={resending}
                >
                  {resending ? 'Mengirim...' : '📧 Kirim Ulang Tautan Verifikasi'}
                </button>
              </div>
            </div>
          )}

          {tab === 'register' && (
            <div className="flex items-center gap-2 mb-4 p-2 px-3" style={{ background: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: '10px', fontSize: '12.5px' }}>
              <span style={{ color: '#16A34A', fontWeight: 700, whiteSpace: 'nowrap' }}>● 1 Peran:</span>
              <span style={{ color: '#475569' }}>Akun yang didaftarkan terdeteksi sebagai <b>Pelanggan (Customer)</b> saja.</span>
            </div>
          )}

          <form onSubmit={forgotMode ? handleForgotPassword : submit} className="form-stack">
            {tab === 'register' && !forgotMode && (
              <label>
                Nama Lengkap
                <input
                  type="text"
                  placeholder="Contoh: Budi Santoso"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  required
                  autoFocus
                />
              </label>
            )}

            <label>
              Alamat Email
              <input
                type="email"
                placeholder="nama@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoFocus={tab === 'login'}
              />
            </label>

            {!forgotMode && (
              <label>
                Kata Sandi
                <div className="password-input-wrap">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    placeholder={tab === 'register' ? 'Minimal 8 karakter (huruf & angka)' : 'Masukkan kata sandi'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                  <button
                    type="button"
                    className="password-toggle-btn"
                    onClick={() => setShowPassword((prev) => !prev)}
                    tabIndex={-1}
                    aria-label={showPassword ? 'Sembunyikan sandi' : 'Tampilkan sandi'}
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </label>
            )}

            {tab === 'login' && !forgotMode && (
              <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '-4px' }}>
                <button
                  type="button"
                  onClick={() => setForgotMode(true)}
                  style={{ background: 'none', border: 'none', color: 'var(--accent)', fontSize: '12.5px', fontWeight: 600, cursor: 'pointer' }}
                >
                  Lupa kata sandi?
                </button>
              </div>
            )}

            {tab === 'register' && !forgotMode && (
              <label>
                Konfirmasi Kata Sandi
                <div className="password-input-wrap">
                  <input
                    type={showConfirmPassword ? 'text' : 'password'}
                    placeholder="Ulangi kata sandi Anda"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required
                  />
                  <button
                    type="button"
                    className="password-toggle-btn"
                    onClick={() => setShowConfirmPassword((prev) => !prev)}
                    tabIndex={-1}
                    aria-label={showConfirmPassword ? 'Sembunyikan konfirmasi sandi' : 'Tampilkan konfirmasi sandi'}
                  >
                    {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </label>
            )}

            <button
              type="submit"
              className="btn btn-primary w-full mt-3"
              style={{ minHeight: '48px', fontSize: '15px' }}
              disabled={loading || resetSending}
            >
              {forgotMode
                ? (resetSending ? 'Mengirim Tautan...' : 'Kirim Tautan Reset Kata Sandi')
                : loading
                  ? 'Memproses...'
                  : tab === 'login'
                    ? 'Masuk ke Akun'
                    : 'Daftar Sekarang'}
            </button>

            {forgotMode && (
              <button
                type="button"
                className="btn btn-secondary w-full"
                onClick={() => setForgotMode(false)}
              >
                Kembali ke Login
              </button>
            )}
          </form>

          <div className="text-center mt-6 pt-4 border-t" style={{ fontSize: '13px', color: 'var(--muted)' }}>
            {tab === 'login' ? (
              <span>
                Belum memiliki akun?{' '}
                <button
                  type="button"
                  onClick={() => setTab('register')}
                  style={{ background: 'none', border: 'none', color: 'var(--accent)', fontWeight: 700, cursor: 'pointer' }}
                >
                  Daftar di sini
                </button>
              </span>
            ) : (
              <span>
                Sudah memiliki akun?{' '}
                <button
                  type="button"
                  onClick={() => setTab('login')}
                  style={{ background: 'none', border: 'none', color: 'var(--accent)', fontWeight: 700, cursor: 'pointer' }}
                >
                  Masuk di sini
                </button>
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
