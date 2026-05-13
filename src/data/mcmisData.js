// MCMIS — Market Committee Management Information System mock data.
// Tracks staff attendance, committee finances, infrastructure status, and revenue collection per market.

const { markets } = require('./markets');
const { staffUsers } = require('../auth');

const positions = ['Inspector', 'Auctioneer', 'Cashier', 'Weighbridge Op.', 'Security', 'Committee Sec.'];

function generateStaff() {
  const out = [];
  markets.forEach(m => {
    const count = 8 + Math.floor(Math.random() * 6);
    for (let i = 0; i < count; i++) {
      const present = Math.random() < 0.88;
      out.push({
        id: `${m.id}-EMP-${String(i + 1).padStart(3, '0')}`,
        market_id: m.id,
        market_name: m.name,
        name: pickName(),
        position: positions[Math.floor(Math.random() * positions.length)],
        cnic: randomCnic(),
        contact: `+92-3${Math.floor(Math.random() * 90 + 10)}-${Math.floor(Math.random() * 9000000 + 1000000)}`,
        present_today: present,
        punch_in: present ? randomMorningTime() : null,
        attendance_30d_pct: Math.round(80 + Math.random() * 20)
      });
    }
  });
  return out;
}

function pickName() {
  const first = ['Muhammad', 'Ahmad', 'Ali', 'Hassan', 'Imran', 'Bilal', 'Usman', 'Tariq', 'Saqib', 'Rizwan', 'Waseem', 'Khalid'];
  const last = ['Khan', 'Ahmed', 'Butt', 'Cheema', 'Gilani', 'Iqbal', 'Mahmood', 'Rashid', 'Sheikh', 'Yousaf', 'Bashir'];
  return first[Math.floor(Math.random() * first.length)] + ' ' + last[Math.floor(Math.random() * last.length)];
}

function randomCnic() {
  return `${30 + Math.floor(Math.random() * 7)}${Math.floor(Math.random() * 900 + 100)}-${Math.floor(Math.random() * 9000000 + 1000000)}-${Math.floor(Math.random() * 9)}`;
}

function randomMorningTime() {
  const h = 7 + Math.floor(Math.random() * 3);
  const m = Math.floor(Math.random() * 60);
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

function generateFinances() {
  return markets.map(m => {
    const revenue_monthly = Math.round((800_000 + Math.random() * 2_500_000));
    const expenses_monthly = Math.round(revenue_monthly * (0.55 + Math.random() * 0.2));
    return {
      market_id: m.id,
      market_name: m.name,
      revenue_monthly_pkr: revenue_monthly,
      expenses_monthly_pkr: expenses_monthly,
      net_monthly_pkr: revenue_monthly - expenses_monthly,
      fee_collection_rate_pct: Math.round(70 + Math.random() * 28),
      pending_dues_pkr: Math.round(Math.random() * 600_000),
      infrastructure_score: +(2 + Math.random() * 3).toFixed(1) // out of 5
    };
  });
}

function generateInfraIssues() {
  const types = [
    { type: 'Weighbridge calibration overdue', severity: 'high' },
    { type: 'CCTV camera offline', severity: 'medium' },
    { type: 'Boundary wall repair needed', severity: 'low' },
    { type: 'Auction shed roof leak', severity: 'medium' },
    { type: 'Drainage clogged', severity: 'low' },
    { type: 'Generator non-functional', severity: 'high' },
    { type: 'Cold storage unit faulty', severity: 'high' }
  ];
  const issues = [];
  markets.forEach(m => {
    const count = Math.floor(Math.random() * 4);
    for (let i = 0; i < count; i++) {
      const t = types[Math.floor(Math.random() * types.length)];
      issues.push({
        id: `INF-${m.id}-${i + 1}`,
        market_id: m.id,
        market_name: m.name,
        ...t,
        reported_at: new Date(Date.now() - Math.random() * 30 * 24 * 3600 * 1000).toISOString().slice(0, 10),
        status: Math.random() < 0.4 ? 'open' : Math.random() < 0.5 ? 'in_progress' : 'resolved'
      });
    }
  });
  return issues;
}

const staff = generateStaff();
const finances = generateFinances();
const infraIssues = generateInfraIssues();

module.exports = { staff, finances, infraIssues };
