                        //nw code from 175


// // Add this helper function to your script.js
// // function updateGauge(aqi) {
// //     const fill = document.getElementById('aqi-fill');
// //     const status = document.getElementById('aqi-status');
    
// //     // Convert AQI to rotation (0 to 500 AQI maps to 0 to 180 degrees)
// //     let rotation = Math.min(aqi / 300, 1) * 0.5; 
// //     fill.style.transform = `rotate(${rotation}turn)`;

// //     if(aqi <= 50) { status.innerText = "Good"; fill.style.background = "#2ecc71"; }
// //     else if(aqi <= 100) { status.innerText = "Moderate"; fill.style.background = "#f1c40f"; }
// //     else { status.innerText = "Unhealthy"; fill.style.background = "#e74c3c"; }
// // }

// // Call updateGauge(aqi) inside your existing fetchAQI function!



// function updateGauge(aqi) {
//     const fill = document.getElementById('aqi-fill');
//     const status = document.getElementById('aqi-status');
    
//     // 1. Calculate rotation: 0 AQI = 0deg, 300+ AQI = 180deg
//     // We use 'turn' units: 0.5 turn = 180 degrees
//     let percentage = Math.min(aqi / 300, 1); 
//     let rotation = percentage * 0.5; 
    
//     fill.style.transform = `rotate(${rotation}turn)`;

//     // 2. Update Colors based on severity
//     if(aqi <= 50) { 
//         status.innerText = "Good"; 
//         fill.style.background = "#2ecc71"; // Green
//     } else if(aqi <= 100) { 
//         status.innerText = "Moderate"; 
//         fill.style.background = "#f1c40f"; // Yellow
//     } else if(aqi <= 200) { 
//         status.innerText = "Unhealthy"; 
//         fill.style.background = "#e67e22"; // Orange
//     } else { 
//         status.innerText = "Hazardous"; 
//         fill.style.background = "#e74c3c"; // Red
//     }
// }





const map = L.map('map').setView([20.5937, 78.9629], 5);
L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png').addTo(map);

const API_TOKEN = '61f8b647db6018a690b7bd3ce1fe67eff38a8154'; 
const PYTHON_BACKEND_URL = "https://aqi-backend-4mdp.onrender.com";
let currentMarker = null; // To keep track of the marker

// --- FEATURE: USE MY LOCATION WITH FLY ANIMATION ---
function getLocation() {
    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(position => {
            const lat = position.coords.latitude;
            const lon = position.coords.longitude;
            
            // Fly to location
            map.flyTo([lat, lon], 13, { animate: true, duration: 2 });
            fetchAQI(lat, lon);
        });
    } else {
        alert("Geolocation is not supported by this browser.");
    }
}

// --- FEATURE: SEARCH CITY WITH FLY ANIMATION ---
async function searchCity() {
    const city = document.getElementById('cityInput').value;
    if (!city) return alert("Please enter a city name");

    const geoRes = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${city}`);
    const geoData = await geoRes.json();

    if (geoData.length > 0) {
        const lat = parseFloat(geoData[0].lat);
        const lon = parseFloat(geoData[0].lon);
        
        map.flyTo([lat, lon], 12, { animate: true, duration: 2 });
        fetchAQI(lat, lon);
    } else {
        alert("City not found!");
    }
}

// --- CORE: FETCH & UPDATE UI ---
// async function fetchAQI(lat, lon) {
//     try {
//         const response = await fetch(`https://api.waqi.info/feed/geo:${lat};${lon}/?token=${API_TOKEN}`);
//         const data = await response.json();
        
//         if (data.status === "ok") {
//             const aqi = data.data.aqi;
//             document.getElementById('aqi-value').innerText = aqi;
            
//             updateHealthAdvice(aqi);
//             addHeatmapMarker(lat, lon, aqi);
//             getPrediction(aqi);
//         }
//     } catch (err) {
//         console.error("API Error:", err);
//     }
// }

// --- FEATURE: HEATMAP MARKER ---
function addHeatmapMarker(lat, lon, aqi) {
    // Remove old marker if it exists
    if (currentMarker) map.removeLayer(currentMarker);

    let color = "#00e400"; // Good
    if (aqi > 50) color = "#ffff00";  // Moderate
    if (aqi > 100) color = "#ff7e00"; // Unhealthy
    if (aqi > 200) color = "#ff0000"; // Hazardous

    // Create a "Heatmap" circle
    currentMarker = L.circle([lat, lon], {
        color: color,
        fillColor: color,
        fillOpacity: 0.4,
        radius: 1500 // Size of the "heat" area
    }).addTo(map).bindPopup(`<b>Current AQI: ${aqi}</b>`).openPopup();
}

function updateHealthAdvice(aqi) {
    let advice = "Air quality is good. Great day for a walk!";
    if(aqi > 100) advice = "Pollution is high. Wear a mask and limit outdoor time.";
    if(aqi > 200) advice = "Extremely unhealthy! Stay indoors with air purifiers.";
    document.getElementById('health-advice').innerText = advice;
}

// --- BRIDGE: CALL PYTHON ---


async function getPrediction(currentAqi) {
    try {
        const res = await fetch(`${PYTHON_BACKEND_URL}/predict/${currentAqi}`);
        const data = await res.json();
        
        // Update the Forecast
        document.getElementById('pred-value').innerText = data.predicted_aqi;
        
        // FIX: Update the Best Time
        if (data.best_time) {
            document.getElementById('best-time').innerText = data.best_time;
        }
    } catch (error) {
        console.error("Prediction failed:", error);
        document.getElementById('pred-value').innerText = "Offline";
        document.getElementById('best-time').innerText = "N/A";
    }
}
















// --- CORE: FETCH & UPDATE UI ---
async function fetchAQI(lat, lon) {
    try {
        const response = await fetch(`https://api.waqi.info/feed/geo:${lat};${lon}/?token=${API_TOKEN}`);
        const data = await response.json();
        
        if (data.status === "ok") {
            const aqi = data.data.aqi;
            document.getElementById('aqi-value').innerText = aqi;
            
            // 🔥 ADD THIS LINE BELOW TO START THE ANIMATION
            updateGauge(aqi); 
            
            updateHealthAdvice(aqi);
            addHeatmapMarker(lat, lon, aqi);
            getPrediction(aqi);
        }
    } catch (err) {
        console.error("API Error:", err);
    }
}

// Keep your updateGauge function exactly as is at the bottom of the file
function updateGauge(aqi) {
    const fill = document.getElementById('aqi-fill');
    const status = document.getElementById('aqi-status');
    
    let percentage = Math.min(aqi / 300, 1); 
    let rotation = percentage * 0.5; 
    
    fill.style.transform = `rotate(${rotation}turn)`;

    if(aqi <= 50) { 
        status.innerText = "Good"; 
        fill.style.background = "#2ecc71"; 
    } else if(aqi <= 100) { 
        status.innerText = "Moderate"; 
        fill.style.background = "#f1c40f"; 
    } else if(aqi <= 200) { 
        status.innerText = "Unhealthy"; 
        fill.style.background = "#e67e22"; 
    } else { 
        status.innerText = "Hazardous"; 
        fill.style.background = "#e74c3c"; 
    }
}

