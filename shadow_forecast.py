import pvlib
import pandas as pd

LATITUDE = 12.9716
LONGITUDE = 77.5946
ALTITUDE = 920
TIMEZONE = "Asia/Kolkata"


def get_sun_position():
    """Get current sun position: altitude and azimuth."""
    now = pd.Timestamp.now(tz=TIMEZONE)
    location = pvlib.location.Location(LATITUDE, LONGITUDE, TIMEZONE, ALTITUDE)
    solar_pos = location.get_solarposition(now)

    altitude = round(solar_pos["elevation"].iloc[0], 2)
    azimuth = round(solar_pos["azimuth"].iloc[0], 2)

    return {
        "timestamp": now.isoformat(),
        "sun_altitude": altitude,
        "sun_azimuth": azimuth,
    }


def predict_shadow(sun_altitude):
    if sun_altitude < 0:
        return {
            "shadow_incoming": False,
            "shadow_in_minutes": None,
            "reason": "Night time - no solar generation",
        }
    elif sun_altitude < 15:
        return {
            "shadow_incoming": True,
            "shadow_in_minutes": 10,
            "reason": "Sun very low - heavy shadow risk from trees/buildings",
        }
    elif sun_altitude < 30:
        return {
            "shadow_incoming": True,
            "shadow_in_minutes": 20,
            "reason": "Sun low - moderate shadow risk",
        }
    else:
        return {
            "shadow_incoming": False,
            "shadow_in_minutes": None,
            "reason": "Sun high - minimal shadow risk",
        }


def run_shadow_forecast():
    sun = get_sun_position()
    pred = predict_shadow(sun["sun_altitude"])
    result = {**sun, **pred}

    print("Shadow Forecast:")
    print(f"Sun Altitude : {sun['sun_altitude']} degrees")
    print(f"Sun Azimuth  : {sun['sun_azimuth']} degrees")
    print(f"Shadow Risk  : {'YES' if pred['shadow_incoming'] else 'NO'}")
    print(f"Reason       : {pred['reason']}")

    return result


if __name__ == "__main__":
    run_shadow_forecast()
