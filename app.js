import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.2/firebase-app.js";
import { getDatabase, ref, onValue, set } from "https://www.gstatic.com/firebasejs/10.7.2/firebase-database.js";

// Configuración Firebase
const firebaseConfig = {
  apiKey: "AIzaSyCDTMmiFj5sQrFUac_VHOrQb70hhhpGjwY",
  authDomain: "proyectoarduino-ab861.firebaseapp.com",
  databaseURL: "https://proyectoarduino-ab861-default-rtdb.firebaseio.com",
  projectId: "proyectoarduino-ab861",
  storageBucket: "proyectoarduino-ab861.firebasestorage.app",
  messagingSenderId: "506117706658",
  appId: "1:506117706658:web:d1501d6a56da5b23ffd8fb",
  measurementId: "G-WJG1XCE4LY"
};

// Inicializa Firebase
const app = initializeApp(firebaseConfig);
const db = getDatabase(app);

// Referencias
const tempRef = ref(db, "Temperatura");
const humRef = ref(db, "Humedad");
const lightRef = ref(db, "Luz");
const ledRef = ref(db, "ledValue");

// Variables globales
let ledState = "0";

// DOM elements
const tempEl = document.getElementById("temp");
const humEl = document.getElementById("hum");
const lightEl = document.getElementById("light");
const ledBtn = document.getElementById("led-btn");

// Control LED
onValue(ledRef, (snapshot) => {
  ledState = snapshot.val();
  ledBtn.textContent = ledState === "1" ? "Apagar LED" : "Encender LED";
  console.log("Datos recibidos:", ledState);
  
});

ledBtn.addEventListener("click", () => {
  const newState = ledState === "1" ? "0" : "1";
  set(ledRef, newState);
});

// Configuración de gráficos
const maxPoints = 20;
const timeLabels = [];

const tempData = [];
const humData = [];
const lightData = [];

const createChart = (ctx, label, color, data) => new Chart(ctx, {
  type: "line",
  data: {
    labels: timeLabels,
    datasets: [{
      label,
      data,
      borderColor: color,
      borderWidth: 2,
      tension: 0.2,
      pointRadius: 0
    }]
  },
  options: {
    animation: false,
    scales: {
      y: { beginAtZero: true },
      x: { display: false }
    },
    plugins: { legend: { labels: { color: "#fff" } } }
  }
});

// Inicializa gráficos
const tempChart = createChart(document.getElementById("tempChart"), "Temperatura (°C)", "#ff6384", tempData);
const humChart = createChart(document.getElementById("humChart"), "Humedad (%)", "#36a2eb", humData);
const lightChart = createChart(document.getElementById("lightChart"), "Luz", "#ffcd56", lightData);

// Actualiza datos y gráficas
const updateChart = (chart, value, dataArray) => {
  const now = new Date().toLocaleTimeString().split(" ")[0];
  if (timeLabels.length >= maxPoints) {
    timeLabels.shift();
    dataArray.shift();
  }
  timeLabels.push(now);
  dataArray.push(value);
  chart.update();
};

// Lectura en tiempo real
onValue(tempRef, (snapshot) => {
  const val = snapshot.val();
  tempEl.innerText = val;
  updateChart(tempChart, val, tempData);
});

onValue(humRef, (snapshot) => {
  const val = snapshot.val();
  humEl.innerText = val;
  updateChart(humChart, val, humData);
});

onValue(lightRef, (snapshot) => {
  const val = snapshot.val();
  lightEl.innerText = val;
  updateChart(lightChart, val, lightData);
});
