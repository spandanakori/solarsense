import numpy as np
import pandas as pd
from xgboost import XGBRegressor
from sklearn.model_selection import train_test_split
from sklearn.metrics import mean_absolute_error
import pickle

# ── Step 1: Generate Fake Training Data ─────────────────────
def generate_training_data(samples=1000):
    """
    Create realistic fake solar sensor data to train our model.
    No real dataset needed — we simulate it!
    """
    np.random.seed(42)

    sunlight    = np.random.uniform(0, 100, samples)
    temperature = 25 + 0.3 * sunlight + np.random.normal(0, 3, samples)
    dust_level  = np.random.uniform(0.1, 0.9, samples)
    hour        = np.random.randint(6, 19, samples)  # daylight hours only

    # Efficiency formula — this mimics real solar physics
    # High sun + low dust + low temp = high efficiency
    efficiency = (
    0.8 * sunlight
    - 0.1 * temperature
    - 15 * dust_level
    - 0.5 * np.abs(hour - 12)
    + np.random.normal(0, 3, samples)
)

    # Clip between 0 and 100
    efficiency = np.clip(efficiency, 0, 100)

    df = pd.DataFrame({
        "sunlight":      sunlight,
        "temperature":   temperature,
        "dust_level":    dust_level,
        "hour":          hour,
        "efficiency":    efficiency
    })

    return df

# ── Step 2: Train the Model ──────────────────────────────────
def train_model():
    print("🔧 Generating training data...")
    df = generate_training_data(1000)

    # Features (inputs) and target (what we predict)
    X = df[["sunlight", "temperature", "dust_level", "hour"]]
    y = df["efficiency"]

    # Split into train and test
    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=42
    )

    print("🧠 Training XGBoost model...")
    model = XGBRegressor(n_estimators=100, learning_rate=0.1, random_state=42)
    model.fit(X_train, y_train)

    # Check accuracy
    predictions = model.predict(X_test)
    mae = mean_absolute_error(y_test, predictions)
    print(f"✅ Model trained! Accuracy error: {round(mae, 2)}% (lower is better)")

    # Save model so Flask can load it
    with open("solar_model.pkl", "wb") as f:
        pickle.dump(model, f)
    print("💾 Model saved as solar_model.pkl")

    return model

# ── Step 3: Predict Efficiency ───────────────────────────────
def predict_efficiency(sunlight, temperature, dust_level, hour):
    """
    Given sensor readings → predict efficiency %
    This is what Medha's Flask API will call
    """
    # Load saved model
    with open("solar_model.pkl", "rb") as f:
        model = pickle.load(f)

    input_data = pd.DataFrame([{
        "sunlight":    sunlight,
        "temperature": temperature,
        "dust_level":  dust_level,
        "hour":        hour
    }])

    efficiency = model.predict(input_data)[0]
    efficiency = round(float(np.clip(efficiency, 0, 100)), 2)

    # Decide redistribution action
    if efficiency < 40:
        action = "🔴 CRITICAL — Reroute ALL surplus to this zone immediately"
    elif efficiency < 60:
        action = "🟡 WARNING — Reroute partial surplus from healthy zones"
    elif efficiency < 80:
        action = "🟢 STABLE — Monitor only, no redistribution needed"
    else:
        action = "✅ OPTIMAL — Zone has surplus, share with others"

    result = {
        "predicted_efficiency": efficiency,
        "action": action,
        "surplus": efficiency > 80
    }

    print(f"\n⚡ Prediction Result:")
    print(f"   Efficiency : {efficiency}%")
    print(f"   Action     : {action}")

    return result

# ── Run directly to test ─────────────────────────────────────
if __name__ == "__main__":
    # Train the model first
    train_model()

    print("\n--- Testing Predictions ---")

    # Test 1: Good conditions
    print("\n🌞 Test 1 — Good conditions (high sun, low dust):")
    predict_efficiency(sunlight=85, temperature=30, dust_level=0.2, hour=12)

    # Test 2: Bad conditions
    print("\n🌑 Test 2 — Bad conditions (low sun, high dust):")
    predict_efficiency(sunlight=20, temperature=38, dust_level=0.8, hour=17)

    # Test 3: Critical
    print("\n⚠️  Test 3 — Critical conditions:")
    predict_efficiency(sunlight=10, temperature=40, dust_level=0.9, hour=18)