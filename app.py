"""Stock market value tracker — local Flask app."""

from __future__ import annotations

import json
import urllib.error
import urllib.parse
import urllib.request
from datetime import datetime, timezone
from pathlib import Path

from flask import Flask, jsonify, request, send_from_directory

app = Flask(__name__, static_folder="static", static_url_path="/static")
DATA_FILE = Path(__file__).parent / "portfolio.json"
YAHOO_CHART = (
    "https://query1.finance.yahoo.com/v8/finance/chart/"
    "{symbol}?interval=1d&range=5d"
)
USER_AGENT = "Mozilla/5.0 (compatible; StockTracker/1.0)"


def load_portfolio() -> dict:
    if DATA_FILE.exists():
        try:
            return json.loads(DATA_FILE.read_text(encoding="utf-8"))
        except (json.JSONDecodeError, OSError):
            pass
    return {"accounts": [], "updatedAt": None}


def save_portfolio(data: dict) -> None:
    DATA_FILE.write_text(
        json.dumps(data, ensure_ascii=False, indent=2),
        encoding="utf-8",
    )


def fetch_close_price(symbol: str) -> dict:
    """Fetch latest available daily close (today or previous session)."""
    symbol = symbol.strip().upper()
    if not symbol:
        raise ValueError("Empty symbol")

    url = YAHOO_CHART.format(symbol=urllib.parse.quote(symbol))
    req = urllib.request.Request(url, headers={"User-Agent": USER_AGENT})
    with urllib.request.urlopen(req, timeout=15) as resp:
        payload = json.loads(resp.read().decode("utf-8"))

    result = (payload.get("chart") or {}).get("result") or []
    if not result:
        error = (payload.get("chart") or {}).get("error")
        msg = (error or {}).get("description") if error else "No data"
        raise ValueError(msg or f"Unknown symbol: {symbol}")

    meta = result[0].get("meta") or {}
    indicators = result[0].get("indicators") or {}
    quote = (indicators.get("quote") or [{}])[0]
    closes = quote.get("close") or []
    timestamps = result[0].get("timestamp") or []

    price = None
    as_of = None
    for i in range(len(closes) - 1, -1, -1):
        c = closes[i]
        if c is not None:
            price = float(c)
            if i < len(timestamps):
                as_of = datetime.fromtimestamp(
                    timestamps[i], tz=timezone.utc
                ).strftime("%Y-%m-%d")
            break

    if price is None:
        price = meta.get("regularMarketPrice")
        if price is None:
            raise ValueError(f"No close price for {symbol}")
        price = float(price)
        as_of = datetime.now(timezone.utc).strftime("%Y-%m-%d")

    currency = meta.get("currency") or "USD"
    return {
        "symbol": symbol,
        "price": round(price, 4),
        "asOf": as_of,
        "currency": currency,
    }


@app.get("/")
def index():
    return send_from_directory("static", "index.html")


@app.get("/styles.css")
def styles_css():
    return send_from_directory("static", "styles.css")


@app.get("/app.js")
def app_js():
    return send_from_directory("static", "app.js")


@app.get("/firebase-config.js")
def firebase_config_js():
    return send_from_directory("static", "firebase-config.js")


@app.get("/api/portfolio")
def get_portfolio():
    return jsonify(load_portfolio())


@app.post("/api/portfolio")
def post_portfolio():
    data = request.get_json(force=True, silent=True)
    if not isinstance(data, dict):
        return jsonify({"error": "Invalid JSON"}), 400
    accounts = data.get("accounts")
    if not isinstance(accounts, list) or len(accounts) > 9:
        return jsonify({"error": "At most 9 accounts"}), 400
    for acc in accounts:
        holdings = acc.get("holdings") or []
        if len(holdings) > 10:
            return jsonify({"error": "At most 10 stocks per account"}), 400
    data["updatedAt"] = datetime.now(timezone.utc).isoformat()
    save_portfolio(data)
    return jsonify({"ok": True, "updatedAt": data["updatedAt"]})


@app.post("/api/prices")
def prices():
    body = request.get_json(force=True, silent=True) or {}
    symbols = body.get("symbols") or []
    if not isinstance(symbols, list):
        return jsonify({"error": "symbols must be a list"}), 400

    unique = []
    seen = set()
    for s in symbols:
        if not isinstance(s, str):
            continue
        key = s.strip().upper()
        if key and key not in seen:
            seen.add(key)
            unique.append(key)

    results = {}
    errors = {}
    for sym in unique:
        try:
            results[sym] = fetch_close_price(sym)
        except (
            urllib.error.URLError,
            urllib.error.HTTPError,
            ValueError,
            TimeoutError,
            OSError,
        ) as e:
            errors[sym] = str(e)
        except Exception as e:  # noqa: BLE001
            errors[sym] = f"Unexpected error: {e}"

    return jsonify({"prices": results, "errors": errors})


if __name__ == "__main__":
    # Use localhost in the browser URL for Google Sign-In (Firebase allows
    # "localhost" by default; "127.0.0.1" must be added under Authorized domains).
    app.run(host="127.0.0.1", port=5055, debug=True)
