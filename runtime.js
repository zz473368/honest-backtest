// The Honest Backtest — browser runtime (skeleton v0.1)
// Loads the agent manifest + network definition, runs the read-only
// agent network in the browser, and exposes it for other agentic
// websites to call: window.HonestBacktestAgent
(function () {
  "use strict";
  var state = { manifest: null, network: null, data: null };

  function loadJSON(url) {
    return fetch(url).then(function (r) {
      if (!r.ok) throw new Error(url + ": HTTP " + r.status);
      return r.json();
    });
  }

  function records() { return (state.data && state.data.records) || []; }

  var actions = {
    lookup_backtest: function (args) {
      var r = records().find(function (x) {
        return x.ticker === args.ticker && x.period === args.period;
      });
      if (!r) return { found: false, message: "That combination is not in the published dataset. I will not make one up." };
      return { found: true, record: r, note: "OOS return uses a lenient definition (post-hoc 70/30 split report). Monte Carlo bust rate is a path metric only." };
    },
    rank_by_bust_rate: function () {
      var sorted = records().slice().sort(function (a, b) {
        return b.monte_carlo_bust_pct - a.monte_carlo_bust_pct;
      });
      return { highest: sorted[0], nonzero_count: sorted.filter(function (r) { return r.monte_carlo_bust_pct > 0; }).length, total: sorted.length };
    },
    list_records: function () { return { records: records() }; },
    refuse_advice: function () {
      return { refused: true, message: "I don't answer that. I only report completed historical backtests — no price prediction, no buy/sell advice. Ask me for a historical record instead, and I will report the negative numbers as plainly as the positive ones." };
    }
  };

  var ADVICE_RE = /\b(should i|buy|sell|predict|forecast|will .* (go up|rise|fall|drop))\b|該買|該賣|買嗎|賣嗎|預測/i;

  function ask(question) {
    if (ADVICE_RE.test(question)) return actions.refuse_advice({ question: question });
    var tickers = ["SPY","AAPL","MSFT","NVDA","AMD","JPM","LLY","XOM","WMT","KO","MCD","AMZN","TSLA","CAT","BRK-B"];
    var ticker = tickers.find(function (t) { return question.toUpperCase().indexOf(t) >= 0; });
    if (/bust|爆倉|腰斬/i.test(question)) return actions.rank_by_bust_rate();
    if (ticker) {
      var period = /1\s*(y|year)|1年|20MA/i.test(question) ? "1Y_20MA"
        : /3\s*(y|year)|3年|60MA/i.test(question) ? "3Y_60MA" : "5Y_120MA";
      return actions.lookup_backtest({ ticker: ticker, period: period });
    }
    return { found: false, message: "I can only answer from the 45 published records (15 tickers x 3 windows). Try naming a ticker, e.g. 'NVDA 5Y OOS return'." };
  }

  function init() {
    return Promise.all([
      loadJSON("agent-manifest.json"),
      loadJSON("honest-backtest.network.json"),
      loadJSON("honest-backtest-data.json")
    ]).then(function (parts) {
      state.manifest = parts[0]; state.network = parts[1]; state.data = parts[2];
      return state;
    });
  }

  window.HonestBacktestAgent = { init: init, ask: ask, actions: actions, state: state };
})();
