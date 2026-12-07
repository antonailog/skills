/**
 * 合同首页 SVG 样张（对应原作 public/demo/documents/page-1.png 的精确百分比坐标）
 * viewBox 612x792 (US Letter):
 * - customerRegion:  x=29.79% (182), y=18.93% (150), w=13.97% (85), h=2.2% (17)
 * - agreementRegion: x=29.79% (182), y=24.84% (197), w=12.50% (77), h=2.2% (17)
 * - paymentRegion:   x=32.47% (199), y=63.01% (499), w=5.53%  (34), h=2.14% (17)
 * - lateFeeRegion:   x=32.47% (199), y=68.76% (545), w=10.11% (62), h=2.14% (17)
 */

const CONTRACT_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 612 792" width="612" height="792">
  <rect width="612" height="792" fill="#ffffff"/>
  <rect x="44" y="40" width="524" height="712" fill="none" stroke="#f1f5f9" stroke-width="1"/>
  <text x="56" y="84" font-family="ui-serif, Georgia, serif" font-size="22" font-weight="700" fill="#0f172a">MASTER SERVICES AGREEMENT</text>
  <text x="56" y="106" font-family="ui-sans-serif, system-ui, sans-serif" font-size="10.5" fill="#64748b">Effective Date: November 1, 2026  •  Confidential Commercial Terms</text>
  <line x1="56" y1="122" x2="556" y2="122" stroke="#e2e8f0" stroke-width="1.2"/>

  <text x="56" y="163" font-family="ui-sans-serif, system-ui, sans-serif" font-size="11.5" font-weight="600" fill="#475569">Customer:</text>
  <text x="184" y="163" font-family="ui-sans-serif, system-ui, sans-serif" font-size="11.5" font-weight="600" fill="#0f172a">Northstar Labs</text>

  <text x="56" y="186" font-family="ui-sans-serif, system-ui, sans-serif" font-size="11.5" font-weight="600" fill="#475569">Provider:</text>
  <text x="184" y="186" font-family="ui-sans-serif, system-ui, sans-serif" font-size="11.5" fill="#334155">Tinkerers Software Inc., San Francisco, CA</text>

  <text x="56" y="210" font-family="ui-sans-serif, system-ui, sans-serif" font-size="11.5" font-weight="600" fill="#475569">Agreement No.:</text>
  <text x="184" y="210" font-family="ui-monospace, monospace" font-size="11" font-weight="600" fill="#0f172a">MSA-2026-0418</text>

  <text x="56" y="252" font-family="ui-sans-serif, system-ui, sans-serif" font-size="12.5" font-weight="700" fill="#0f172a">1. Scope of Services</text>
  <text x="56" y="274" font-family="ui-sans-serif, system-ui, sans-serif" font-size="10.5" fill="#334155">Provider shall deliver the hosted software platform, API integrations, and implementation</text>
  <text x="56" y="291" font-family="ui-sans-serif, system-ui, sans-serif" font-size="10.5" fill="#334155">milestones described in each executed Statement of Work (SOW). All deliverables remain</text>
  <text x="56" y="308" font-family="ui-sans-serif, system-ui, sans-serif" font-size="10.5" fill="#334155">subject to the service level commitments set forth in Schedule B of this Agreement.</text>

  <text x="56" y="346" font-family="ui-sans-serif, system-ui, sans-serif" font-size="12.5" font-weight="700" fill="#0f172a">2. Confidentiality &amp; Security</text>
  <text x="56" y="368" font-family="ui-sans-serif, system-ui, sans-serif" font-size="10.5" fill="#334155">Each party agrees to protect Confidential Information using at least the same degree of</text>
  <text x="56" y="385" font-family="ui-sans-serif, system-ui, sans-serif" font-size="10.5" fill="#334155">care it uses for its own proprietary records, and in no event less than reasonable care.</text>
  <text x="56" y="402" font-family="ui-sans-serif, system-ui, sans-serif" font-size="10.5" fill="#334155">SOC 2 Type II audit summaries are available to Customer annually upon written request.</text>

  <text x="56" y="446" font-family="ui-sans-serif, system-ui, sans-serif" font-size="12.5" font-weight="700" fill="#0f172a">3. Fees &amp; Billing Schedule</text>
  <text x="56" y="468" font-family="ui-sans-serif, system-ui, sans-serif" font-size="10.5" fill="#334155">Subscription fees are invoiced quarterly in advance based on active workspace seats.</text>

  <rect x="56" y="486" width="500" height="84" rx="6" fill="#f8fafc" stroke="#e2e8f0" stroke-width="1"/>
  <text x="72" y="512" font-family="ui-sans-serif, system-ui, sans-serif" font-size="11" font-weight="600" fill="#475569">Payment Window:</text>
  <text x="200" y="512" font-family="ui-sans-serif, system-ui, sans-serif" font-size="11" font-weight="700" fill="#0f172a">Net 30</text>
  <text x="242" y="512" font-family="ui-sans-serif, system-ui, sans-serif" font-size="10.5" fill="#64748b">from invoice receipt date via ACH or wire</text>

  <line x1="72" y1="530" x2="540" y2="530" stroke="#e2e8f0" stroke-width="1"/>

  <text x="72" y="557" font-family="ui-sans-serif, system-ui, sans-serif" font-size="11" font-weight="600" fill="#475569">Late Payment Fee:</text>
  <text x="200" y="557" font-family="ui-sans-serif, system-ui, sans-serif" font-size="11" font-weight="700" fill="#0f172a">1.5% / mo</text>
  <text x="272" y="557" font-family="ui-sans-serif, system-ui, sans-serif" font-size="10.5" fill="#64748b">on undisputed overdue balances past 15 days</text>

  <text x="56" y="616" font-family="ui-sans-serif, system-ui, sans-serif" font-size="12.5" font-weight="700" fill="#0f172a">4. Term &amp; Renewal</text>
  <text x="56" y="638" font-family="ui-sans-serif, system-ui, sans-serif" font-size="10.5" fill="#334155">This Agreement commences on the Effective Date for an initial twelve (12) month term</text>
  <text x="56" y="655" font-family="ui-sans-serif, system-ui, sans-serif" font-size="10.5" fill="#334155">and automatically renews unless either party gives written notice 30 days prior to end.</text>

  <line x1="56" y1="718" x2="556" y2="718" stroke="#e2e8f0" stroke-width="1"/>
  <text x="56" y="738" font-family="ui-sans-serif, system-ui, sans-serif" font-size="9.5" fill="#94a3b8">Master Services Agreement — Northstar Labs</text>
  <text x="518" y="738" font-family="ui-sans-serif, system-ui, sans-serif" font-size="9.5" fill="#94a3b8">Page 1 of 3</text>
</svg>`

export const pageImage = `data:image/svg+xml;utf8,${encodeURIComponent(CONTRACT_SVG)}`

export const customerRegion = {
  x: 0.2979,
  y: 0.1893,
  width: 0.1397,
  height: 0.022,
}

export const agreementRegion = {
  x: 0.2979,
  y: 0.2484,
  width: 0.125,
  height: 0.022,
}

export const paymentRegion = {
  x: 0.3247,
  y: 0.6301,
  width: 0.0553,
  height: 0.0214,
}
