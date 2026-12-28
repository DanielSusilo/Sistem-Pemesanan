import React from 'react';

export class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      errorMessage: error?.message || 'Terjadi kesalahan saat menampilkan halaman.'
    };
  }

  componentDidCatch(error, info) {
    console.error('UI ErrorBoundary caught:', error?.message, info?.componentStack);
  }

  handleRetry = () => {
    this.setState({ hasError: false, errorMessage: '' });
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="loading-screen">
          <div className="card p-6 text-center" style={{ maxWidth: '420px', width: '90%' }}>
            <h3 className="heading" style={{ margin: '0 0 8px' }}>
              Halaman Gagal Dimuat
            </h3>
            <p className="text-body text-muted" style={{ marginBottom: '16px', fontSize: '13.5px' }}>
              {this.state.errorMessage}
            </p>
            <div style={{ display: 'flex', gap: '10px', justifyContent: 'center', flexWrap: 'wrap' }}>
              <button type="button" className="btn btn-primary" onClick={this.handleRetry}>
                Coba Lagi
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => window.location.reload()}
              >
                Muat Ulang
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
