// Chart Variables
let tempChart;
let humidityChart;
let ammoniaChart;

const MAX_DATAPOINTS = 10;
let labels = [];
let tempData = [];
let humidityData = [];
let ammoniaData = [];

// DOM Elements
const tempValueEl = document.getElementById('temp-value');
const humidityValueEl = document.getElementById('humidity-value');
const ammoniaValueEl = document.getElementById('ammonia-value');
const statusCardEl = document.getElementById('status-card');
const statusTextEl = document.getElementById('status-text');
const itemSelectorEl = document.getElementById('item-selector');

// Config State
let itemProfiles = [];
let currentProfile = null;


// Initialize Charts
function initCharts() {
    const ctxTemp = document.getElementById('tempChart').getContext('2d');
    const ctxHumidity = document.getElementById('humidityChart').getContext('2d');
    const ctxAmmonia = document.getElementById('ammoniaChart').getContext('2d');

    // Make charts fit our dark modern theme
    Chart.defaults.color = '#8b949e';
    Chart.defaults.font.family = "'Inter', sans-serif";

    tempChart = new Chart(ctxTemp, {
        type: 'line',
        data: {
            labels: labels,
            datasets: [{
                label: 'Temperature (°C)',
                data: tempData,
                borderColor: '#58a6ff',
                backgroundColor: 'rgba(88, 166, 255, 0.2)',
                borderWidth: 2,
                tension: 0.4,
                fill: true,
                pointBackgroundColor: '#58a6ff'
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                y: {
                    beginAtZero: false,
                    suggestedMin: 0,
                    suggestedMax: 15,
                    grid: { color: '#30363d' }
                },
                x: {
                    grid: { display: false }
                }
            },
            plugins: {
                legend: { display: false },
                tooltip: {
                    mode: 'index',
                    intersect: false,
                }
            }
        }
    });

    humidityChart = new Chart(ctxHumidity, {
        type: 'line',
        data: {
            labels: labels,
            datasets: [{
                label: 'Humidity (%)',
                data: humidityData,
                borderColor: '#2ea043',
                backgroundColor: 'rgba(46, 160, 67, 0.2)',
                borderWidth: 2,
                tension: 0.4,
                fill: true,
                pointBackgroundColor: '#2ea043'
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                y: {
                    beginAtZero: false,
                    suggestedMin: 40,
                    suggestedMax: 100,
                    grid: { color: '#30363d' }
                },
                x: {
                    grid: { display: false }
                }
            },
            plugins: {
                legend: { display: false },
                tooltip: {
                    mode: 'index',
                    intersect: false,
                }
            }
        }
    });

    ammoniaChart = new Chart(ctxAmmonia, {
        type: 'line',
        data: {
            labels: labels,
            datasets: [{
                label: 'Ammonia (ppm)',
                data: ammoniaData,
                borderColor: '#d29922',
                backgroundColor: 'rgba(210, 153, 34, 0.2)',
                borderWidth: 2,
                tension: 0.4,
                fill: true,
                pointBackgroundColor: '#d29922'
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                y: {
                    beginAtZero: true,
                    suggestedMax: 50,
                    grid: { color: '#30363d' }
                },
                x: {
                    grid: { display: false }
                }
            },
            plugins: {
                legend: { display: false },
                tooltip: {
                    mode: 'index',
                    intersect: false,
                }
            }
        }
    });
}

// Generate Random Data based on Profile limits
function generateData() {
    // defaults if no profile loaded
    if (!currentProfile) {
        return {
            temp: 4.0, humidity: 60.0, ammonia: 5.0,
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
        };
    }

    const isSpike = Math.random() > 0.8; 
    
    // Simulate staying within range usually
    let temp = currentProfile.min_temp + (Math.random() * (currentProfile.max_temp - currentProfile.min_temp));
    let humidity = currentProfile.min_humidity + (Math.random() * (currentProfile.max_humidity - currentProfile.min_humidity));
    let ammonia = (Math.random() * currentProfile.max_nh3); // up to max safe

    // Danger spike condition
    if (isSpike) {
        temp += 3; // push above max_temp
    }

    return {
        temp: parseFloat(temp.toFixed(1)),
        humidity: parseFloat(humidity.toFixed(1)),
        ammonia: parseFloat(ammonia.toFixed(1)),
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
    };
}

// Update Dashboard Output
function updateDashboard() {
    if (!currentProfile) return; // wait till loaded

    const data = generateData();

    // 1. Update DOM texts
    tempValueEl.textContent = data.temp;
    humidityValueEl.textContent = data.humidity;
    ammoniaValueEl.textContent = data.ammonia;

    // 2. Condition: strictly outside min/max bounds -> "DANGER", Else -> "SAFE"
    const isTempSafe = data.temp >= currentProfile.min_temp && data.temp <= currentProfile.max_temp;
    const isHumiditySafe = data.humidity >= currentProfile.min_humidity && data.humidity <= currentProfile.max_humidity;
    const isAmmoniaSafe = data.ammonia <= currentProfile.max_nh3;

    if (!isTempSafe || !isHumiditySafe || !isAmmoniaSafe) {
        statusCardEl.classList.remove('safe');
        statusCardEl.classList.add('danger');
        statusTextEl.textContent = 'DANGER';
    } else {
        statusCardEl.classList.remove('danger');
        statusCardEl.classList.add('safe');
        statusTextEl.textContent = 'SAFE';
    }

    // 3. Update Arrays dynamically
    labels.push(data.time);
    tempData.push(data.temp);
    humidityData.push(data.humidity);
    ammoniaData.push(data.ammonia);

    if (labels.length > MAX_DATAPOINTS) {
        labels.shift();
        tempData.shift();
        humidityData.shift();
        ammoniaData.shift();
    }

    // 4. Update the actual charts visually
    tempChart.update();
    humidityChart.update();
    ammoniaChart.update();
}

// Function to load the data config
function loadItemData() {
    try {
        // Load directly from the globally defined variable in data.js to avoid CORS entirely
        itemProfiles = typeof itemProfilesData !== 'undefined' ? itemProfilesData : [];
        
        if (!itemProfiles || itemProfiles.length === 0) {
            throw new Error("No data found. Ensure const itemProfilesData is defined in data.js.");
        }

        itemSelectorEl.innerHTML = '';
        itemProfiles.forEach((item, index) => {
            const opt = document.createElement('option');
            opt.value = index;
            opt.textContent = item.fruit;
            itemSelectorEl.appendChild(opt);
        });

        if (itemProfiles.length > 0) {
            currentProfile = itemProfiles[0];
            updateDashboard();
        }

        itemSelectorEl.addEventListener('change', (e) => {
            const index = e.target.value;
            currentProfile = itemProfiles[index];
            updateDashboard();
        });

    } catch (e) {
        console.error("Deep Error Details:", e);
        itemSelectorEl.innerHTML = `<option value="">Error: ${e.message}</option>`;
    }
}

// Bootstrap
initCharts();
loadItemData();
setInterval(updateDashboard, 15000); // 15 seconds periodic refresh
