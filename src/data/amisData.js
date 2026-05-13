// AMIS — Agricultural Marketing Information System mock data.
// Daily commodity prices, arrivals, and 30-day price history per market.

const { markets, commodities, priceBaseline } = require('./markets');

function gaussian(mean, sd) {
  const u = 1 - Math.random();
  const v = Math.random();
  const z = Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
  return mean + z * sd;
}

// 30-day price history per (market, commodity)
function generateHistory() {
  const series = {};
  const today = new Date();
  markets.forEach(m => {
    commodities.forEach(c => {
      const base = priceBaseline[c];
      const points = [];
      let last = base.mean;
      for (let d = 29; d >= 0; d--) {
        // Random walk with mean reversion
        last = last + gaussian(0, base.sd * 0.4) + (base.mean - last) * 0.2;
        const date = new Date(today.getTime() - d * 24 * 3600 * 1000);
        points.push({
          date: date.toISOString().slice(0, 10),
          min: +(last * 0.95).toFixed(2),
          max: +(last * 1.06).toFixed(2),
          modal: +last.toFixed(2),
          arrivals_kg: Math.round(15_000 + Math.random() * 80_000)
        });
      }
      series[`${m.id}|${c}`] = points;
    });
  });
  return series;
}

const history = generateHistory();

function todaySnapshot() {
  const out = [];
  markets.forEach(m => {
    commodities.forEach(c => {
      const series = history[`${m.id}|${c}`];
      const today = series[series.length - 1];
      const yest = series[series.length - 2];
      out.push({
        market_id: m.id,
        market_name: m.name,
        commodity: c,
        modal_pkr: today.modal,
        min_pkr: today.min,
        max_pkr: today.max,
        arrivals_kg: today.arrivals_kg,
        change_pct: +(((today.modal - yest.modal) / yest.modal) * 100).toFixed(2)
      });
    });
  });
  return out;
}

function commodityHistory(marketId, commodity) {
  return history[`${marketId}|${commodity}`] || [];
}

function priceLeaderboard(commodity) {
  return markets.map(m => {
    const series = history[`${m.id}|${commodity}`];
    return { market_id: m.id, market_name: m.name, modal_pkr: series[series.length - 1].modal };
  }).sort((a, b) => a.modal_pkr - b.modal_pkr);
}

module.exports = { todaySnapshot, commodityHistory, priceLeaderboard, commodities };
