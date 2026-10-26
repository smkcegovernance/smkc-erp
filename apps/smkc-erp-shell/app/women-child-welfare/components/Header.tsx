export default function Header() {
  return (
    <header className="header-section">
      <div className="container">
        <div className="header-content">
          <div className="header-mark">
            <img
              src="/assets/SMKC_NEW_LOGO_PNG.png"
              alt="SMKC Corporation Logo"
              style={{ width: 84, height: 84, objectFit: 'contain', borderRadius: '50%', background: '#fff', padding: 6, boxShadow: '0 2px 12px rgba(15,95,168,0.12)' }}
            />
          </div>
          <div className="header-text">
            <h1 className="main-title">सांगली मिरज आणि कुपवाड शहर महानगरपालिका</h1>
            <h2 className="sub-title">दिव्यांग सक्षमीकरण अभियान नोंदणी केंद्र</h2>
            <h3 className="form-title">दिव्यांग व्यक्ती नोंदणी फॉर्म</h3>
          </div>
          <div className="header-highlight-card" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
            <img
              src="/assets/SMKC_NEW_LOGO_PNG.png"
              alt="SMKC Corporation Logo"
              style={{ width: 96, height: 96, objectFit: 'contain', borderRadius: '50%', background: '#fff', padding: 8, boxShadow: '0 2px 12px rgba(15,95,168,0.12)' }}
            />
          </div>
        </div>
      </div>
    </header>
  )
}
