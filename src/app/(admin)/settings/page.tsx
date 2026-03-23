import Header from '@/components/Header'

export default function SettingsPage() {
  return (
    <>
      <Header title="Settings" subtitle="Platform configuration & plan management" />
      <main className="main-content page-enter">
        <div className="chart-grid">
          <div className="data-panel" style={{ margin: 0 }}>
            <div className="panel-header"><div className="panel-title">Platform Settings</div></div>
            <div style={{ padding: '20px' }}>
              <div className="form-group">
                <label className="form-label">Business Name</label>
                <input className="form-input" defaultValue="AI Munim" />
              </div>
              <div className="form-group">
                <label className="form-label">WhatsApp Bot Number</label>
                <input className="form-input" defaultValue="+91 98765 43210" />
              </div>
              <div className="form-group">
                <label className="form-label">Daily Report Cron Time</label>
                <input className="form-input" defaultValue="21:00 (9 PM IST)" />
              </div>
              <div className="form-group">
                <label className="form-label">Default Trial Duration (Days)</label>
                <input className="form-input" type="number" defaultValue={7} />
              </div>
              <div className="form-group">
                <label className="form-label">AI Model</label>
                <select className="form-select">
                  <option>GPT-4</option>
                  <option>GPT-4 Turbo</option>
                  <option>GPT-3.5 Turbo</option>
                </select>
              </div>
              <button className="btn btn-primary">Save Settings</button>
            </div>
          </div>

          <div className="data-panel" style={{ margin: 0 }}>
            <div className="panel-header"><div className="panel-title">Subscription Plans</div></div>
            <div style={{ overflowX: 'auto' }}>
              <table>
                <thead><tr><th>Plan</th><th>Price/Month</th><th>Features</th></tr></thead>
                <tbody>
                  <tr><td><span className="badge badge-trial">Free</span></td><td className="font-mono">₹0</td><td>30 days trial, basic features</td></tr>
                  <tr><td><span className="badge badge-basic">Basic</span></td><td className="font-mono">₹499</td><td>Reports, Udhar, Stock</td></tr>
                  <tr><td><span className="badge badge-pro">Pro</span></td><td className="font-mono">₹999</td><td>All features + Excel + Multi-user</td></tr>
                </tbody>
              </table>
            </div>
            <div className="panel-header" style={{ borderTop: '1px solid var(--border)', marginTop: 0 }}>
              <div className="panel-title">Feature Flags (JSONB)</div>
            </div>
            <div style={{ padding: '16px', fontFamily: "'Space Mono', monospace", fontSize: '12px', color: 'var(--text-secondary)', background: 'var(--bg-secondary)', margin: '0 16px 16px', borderRadius: 'var(--radius-sm)' }}>
              {`{
  "reports": true,
  "udhar": true,
  "stock": true,
  "excel_export": false,
  "multi_user": false,
  "employee_mgmt": false
}`}
            </div>
          </div>
        </div>
      </main>
    </>
  )
}
