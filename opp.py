
from flask import Flask, jsonify
from flask_cors import CORS
import joblib


app = Flask(__name__)
CORS(app) # This is the "Key" that lets your HTML enter
brain = joblib.load('aqi_model.pkl')
@app.route('/predict/<int:last_aqi>')
def predict(last_aqi):
   # Logic: Today's AQI * Our learned factor + the average drift
    prediction = (last_aqi * brain['factor']) + brain['intercept']
    # Recommendation logic
    best_time = "Morning (6 AM)" if last_aqi < 150 else "Evening (8 PM)"
    print(f">>> Received AQI {last_aqi} from Website. Sending back {prediction}")
    return jsonify({
        "predicted_aqi": round(prediction, 1),
        "best_time": best_time
    })

if __name__ == '__main__':
    print("----------------------------------------------")
    print("PYTHON BACKEND IS LIVE!")
    print("Keep this window open. Do not close it.")
    print("----------------------------------------------")
    app.run(port=5000)

