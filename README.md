# Crypto Price Ticker & Alerts — browser extension

Live crypto price in your toolbar badge, a watchlist of up to 30 coins and desktop price alerts
for BTC, ETH, SOL, TON, DOGE, XRP and hundreds of other USDT pairs. No account, no tracking, no remote code.

- **Firefox Add-ons:** https://addons.mozilla.org/firefox/addon/crypto-price-ticker-alerts/
- Landing page & privacy policy: https://crypto-alerts-bot.pages.dev/extension/

## Features
- Price of the selected coin in the toolbar badge, refreshed every minute (public Binance / OKX market data)
- Watchlist of up to 30 coins with current prices
- Alerts "above / below price" → desktop notification
- Need alerts on your phone? The popup links to the free [Telegram price alert bot](https://t.me/crypto_price_alerts_777_bot?start=github)

## Build
```
python3 build.py   # icons + dist/crypto-ticker-<version>.zip (Manifest V3, Firefox/Chrome/Edge)
```

## Related
- [Crypto DCA calculator](https://crypto-dca-calculator.pages.dev/) — backtest dollar-cost averaging for 28 coins
- [crypto-weekly-prices](https://github.com/kraiwen23/crypto-weekly-prices) — open weekly price dataset
- [telegram-stars-bot-boilerplate](https://github.com/kraiwen23/telegram-stars-bot-boilerplate) — Cloudflare Workers + D1 starter for Telegram Stars payments

MIT License.
