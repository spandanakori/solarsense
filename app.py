from flask import Flask, jsonify
from flask_cors import CORS
from sensor_simulator import simulate_all_zones
from shadow_forecast import run_shadow_forecast
from ml_model import predict_efficiency
import datetime

app = Flask(__name__)
CORS(app)  # allows React frontend to talk to Flask

# ── Route 1: All sensor data for all 6 zones ─────────────────
@app.route('/api/panel-data', methods=['GET'])
def get_panel_data():
    """
    Main endpoint — returns everything in one call
    This is what the dashboard fetches every 5 seconds
    """
    # Get live sensor readings
    zones = simulate_all_zones()

    # Get shadow forecast
    shadow = run_shadow_forecast()

    # Run ML prediction for each zone
    for zone in zones:
        prediction = predict_efficiency(
            sunlight    = zone["sunlight"],
            temperature = zone["temperature"],
            dust_level  = zone["dust_level"],
            hour        = zone["hour"]
        )
        zone["predicted_efficiency"] = prediction["predicted_efficiency"]
        zone["action"]               = prediction["action"]
        zone["surplus"]              = prediction["surplus"]

    return jsonify({
        "timestamp":       datetime.datetime.now().isoformat(),
        "shadow_forecast": shadow,
        "zones":           zones
    })

# ── Route 2: Just shadow forecast ────────────────────────────
@app.route('/api/shadow', methods=['GET'])
def get_shadow():
    return jsonify(run_shadow_forecast())

# ── Route 3: Health check ─────────────────────────────────────
@app.route('/api/health', methods=['GET'])
def health():
    return jsonify({"status": "SolarIQ backend is running ✅"})

# ── Start server ──────────────────────────────────────────────
if __name__ == "__main__":
    print("🚀 SolarIQ backend starting...")
    print("📡 API running at http://localhost:5000")
    print("🔗 Endpoints:")
    print("   http://localhost:5000/api/panel-data")
    print("   http://localhost:5000/api/shadow")
    print("   http://localhost:5000/api/health")
    app.run(debug=True, port=5000)