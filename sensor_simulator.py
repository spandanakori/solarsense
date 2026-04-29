import numpy as np
import datetime

# ── Panel Setup ──────────────────────────────────────────────
# Simulating 10 zones for our village microgrid

ZONES = ["Zone A", "Zone B", "Zone C", "Zone D", "Zone E", 
         "Zone F", "Zone G", "Zone H", "Zone I", "Zone J"]

def get_current_hour():
    return datetime.datetime.now().hour

def simulate_single_panel(zone_name, hour=None):
    """
    Generate realistic sensor readings for one solar panel zone
    """
    if hour is None:
        hour = get_current_hour()

    # Sunlight follows bell curve — peaks at noon
    sun_intensity = max(0, 100 * np.sin(np.pi * max(0, hour - 6) / 12))
    sunlight = max(0, np.random.normal(sun_intensity, 5))

    # Temperature rises with sunlight
    temperature = 25 + 0.3 * sunlight + np.random.normal(0, 2)

    # Dust builds up randomly
    dust_level = round(np.random.uniform(0.1, 0.8), 2)

    # Energy output depends on all three
    energy_output = (
        sunlight * (1 - 0.002 * temperature) * (1 - 0.3 * dust_level)
    )
    energy_output = round(max(0, energy_output + np.random.normal(0, 2)), 2)

    # Randomly inject a shadow event (10% chance)
    shadow_event = np.random.random() < 0.1
    if shadow_event:
        energy_output = round(energy_output * 0.3, 2)  # 70% drop
        sunlight = round(sunlight * 0.3, 2)

    return {
        "zone":          zone_name,
        "timestamp":     datetime.datetime.now().isoformat(),
        "hour":          hour,
        "sunlight":      round(sunlight, 2),
        "temperature":   round(temperature, 2),
        "dust_level":    dust_level,
        "energy_output": energy_output,
        "shadow_event":  shadow_event
    }

def simulate_all_zones():
    """
    Simulate all 10 zones at once
    This is what Flask API will call every 5 seconds
    """
    hour = get_current_hour()
    readings = [simulate_single_panel(zone, hour) for zone in ZONES]

    print(f"\n📡 Sensor Reading — {datetime.datetime.now().strftime('%H:%M:%S')}")
    for r in readings:
        shadow_tag = "⚠️ SHADOW!" if r["shadow_event"] else "✅"
        print(f"   {r['zone']}: {r['energy_output']} kW | "
              f"Temp: {r['temperature']:.1f}°C | "
              f"Dust: {r['dust_level']} | {shadow_tag}")

    return readings

# ── Run directly to test ─────────────────────────────────────
if __name__ == "__main__":
    import time
    print("🔄 Starting sensor simulation (every 5 seconds)...\n")
    while True:
        simulate_all_zones()
        time.sleep(5)