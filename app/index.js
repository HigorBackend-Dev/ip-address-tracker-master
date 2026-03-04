const input = document.getElementById("ip-input");
const ipEl = document.getElementById("IPAddress");
const locationEl = document.getElementById("Location");
const timezoneEl = document.getElementById("Timezone");
const ispEl = document.getElementById("ISP");

const API_KEY = "at_eJaatuh74sP1XLzq8Pq43LQ9KJqzS";

// --- MAP SETUP ---
const map = L.map("map", { zoomControl: false }).setView([0, 0], 2);

L.control.zoom({ position: "bottomright" }).addTo(map);

L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
  attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
}).addTo(map);

const markerIcon = L.icon({
  iconUrl: "../images/icon-location.svg",
  iconSize: [46, 56],
  iconAnchor: [23, 56]
});

let marker = null;

function updateMap(lat, lng) {
  if (marker) {
    marker.setLatLng([lat, lng]);
  } else {
    marker = L.marker([lat, lng], { icon: markerIcon }).addTo(map);
  }
  map.setView([lat, lng], 13);
}

// --- UI UPDATE ---
function updateUI(data) {
  ipEl.textContent = data.ip;

  const city = data.location.city || "";
  const region = data.location.region || "";
  const postal = data.location.postalCode || "";
  locationEl.textContent = [city, region, postal].filter(Boolean).join(", ");

  timezoneEl.textContent = `UTC ${data.location.timezone}`;
  ispEl.textContent = data.isp;

  if (data.location.lat !== undefined && data.location.lng !== undefined) {
    updateMap(data.location.lat, data.location.lng);
  }
}

// --- VALIDATION ---
function isValidIP(value) {
  const ipPattern = /^((25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)\.){3}(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)$/;
  return ipPattern.test(value);
}

function isValidDomain(value) {
  const domainPattern = /^(?:[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?\.)+[a-zA-Z]{2,}$/;
  return domainPattern.test(value);
}

// --- FETCH ---
function fetchData(query) {
  const base = `https://geo.ipify.org/api/v2/country,city?apiKey=${API_KEY}`;
  let url;

  if (!query) {
    url = base; // no query = auto-detect user's own IP
  } else if (isValidIP(query)) {
    url = `${base}&ipAddress=${query}`;
  } else if (isValidDomain(query)) {
    url = `${base}&domain=${query}`;
  } else {
    alert("Please enter a valid IP address or domain (e.g. 8.8.8.8 or google.com).");
    return;
  }

  fetch(url)
    .then(response => response.json())
    .then(data => {
      if (data.code) {
        alert(`API error: ${data.messages}`);
        return;
      }
      updateUI(data);
    })
    .catch(error => console.error("Error fetching data:", error));
}

// --- EVENTS ---
document.getElementById("form").addEventListener("submit", function (event) {
  event.preventDefault();
  fetchData(input.value.trim());
});

// Auto-load user's own IP on page start
fetchData("");
