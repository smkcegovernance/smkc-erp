export default function SWRHeader() {
  return (
    <header className="header-section">
      <div className="container">
        <div className="header-content">
          <div className="header-mark" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <img
              src="/assets/SMKC_NEW_LOGO_PNG.png"
              alt="SMKC Corporation Logo"
              style={{ width: 72, height: 72, objectFit: 'contain', borderRadius: '50%', background: '#fff', padding: 6, boxShadow: '0 2px 12px rgba(15,95,168,0.12)' }}
            />
          </div>
          <div className="header-text">
            <h1 className="main-title">सांगली मिरज आणि कुपवाड शहर महानगरपालिका</h1>
            <h2 className="sub-title">महिला व बालकल्याण विभाग</h2>
            <h3 className="form-title">एकल महिला साक्षमीकरण कार्यक्रम अंतर्गत नोंदणी</h3>
          </div>
        </div>
      </div>
    </header>
  )
}
