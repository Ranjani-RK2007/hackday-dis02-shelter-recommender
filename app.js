// Map center used for the placeholder coordinates below.
// Replace with the real coordinates of your simulation area.
const MAP_CENTER = { lat: 40.7128, lng: -74.0060 };

// Synthetic shelter data (simulation only).
// lat/lng are placeholder positions near MAP_CENTER.
const shelters = [
  { name: "Riverside School Hall", zone: "A", capacity: 120, occupied: 80, distanceKm: 1.2, accessible: true,  petsAllowed: false, facilities: ["water", "toilets", "medical"], lat: 40.7180, lng: -74.0010 },
  { name: "Green Park Community Center", zone: "A", capacity: 60, occupied: 55, distanceKm: 0.8, accessible: true, petsAllowed: true, facilities: ["water", "toilets"], lat: 40.7105, lng: -74.0120 },
  { name: "Hilltop Sports Complex", zone: "B", capacity: 200, occupied: 90, distanceKm: 3.5, accessible: false, petsAllowed: true, facilities: ["water", "toilets", "kitchen"], lat: 40.7300, lng: -73.9950 },
  { name: "Central Library Hall", zone: "B", capacity: 40, occupied: 10, distanceKm: 2.0, accessible: true, petsAllowed: false, facilities: ["toilets", "medical"], lat: 40.7050, lng: -74.0080 },
  { name: "Lakeview College Gym", zone: "C", capacity: 150, occupied: 149, distanceKm: 1.5, accessible: true, petsAllowed: true, facilities: ["water", "toilets", "medical", "kitchen"], lat: 40.7220, lng: -74.0250 },
  { name: "North Town Primary School", zone: "C", capacity: 90, occupied: 30, distanceKm: 4.1, accessible: false, petsAllowed: false, facilities: ["water", "toilets"], lat: 40.7400, lng: -74.0100 },
  { name: "Eastgate Temple Hall", zone: "A", capacity: 100, occupied: 40, distanceKm: 2.7, accessible: true, petsAllowed: true, facilities: ["water", "toilets", "kitchen"], lat: 40.7150, lng: -73.9900 },
  { name: "Westfield Youth Center", zone: "B", capacity: 70, occupied: 20, distanceKm: 1.9, accessible: false, petsAllowed: false, facilities: ["toilets", "kitchen"], lat: 40.7000, lng: -74.0200 }
];

const form = document.getElementById("needs-form");
const results = document.getElementById("results");
const mapSection = document.getElementById("map-section");

let map = null;
let marker = null;
let selectedCard = null;

function scoreShelter(shelter, needs) {
  const available = shelter.capacity - shelter.occupied;

  // Hard filters: remove shelters that cannot take this group
  if (available < needs.people) return null;
  if (needs.accessible && !shelter.accessible) return null;
  if (needs.pets && !shelter.petsAllowed) return null;

  // Soft scoring: closer, more space, and more facilities score higher
  let score = 100;
  score -= shelter.distanceKm * 8;
  score += Math.min(available, 50) * 0.4;
  score += shelter.facilities.length * 5;
  if (shelter.zone === needs.zone) score += 15;

  return Math.max(0, Math.round(score));
}

function recommend(needs) {
  return shelters
    .map(s => ({ shelter: s, score: scoreShelter(s, needs) }))
    .filter(r => r.score !== null)
    .sort((a, b) => b.score - a.score)
    .slice(0, 5);
}

function showOnMap(shelter) {
  // Show the map section first so Leaflet can measure the container
  mapSection.hidden = false;

  if (!map) {
    map = L.map("map").setView([MAP_CENTER.lat, MAP_CENTER.lng], 14);
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19,
      attribution: "&copy; OpenStreetMap contributors"
    }).addTo(map);
  }

  map.invalidateSize();
  map.setView([shelter.lat, shelter.lng], 15);

  if (marker) map.removeLayer(marker);
  marker = L.marker([shelter.lat, shelter.lng]).addTo(map);
  marker.bindPopup(
    `<strong>${shelter.name}</strong><br>Zone ${shelter.zone}<br>` +
    `Available: ${shelter.capacity - shelter.occupied} of ${shelter.capacity}`
  ).openPopup();

  mapSection.scrollIntoView({ behavior: "smooth", block: "nearest" });
}

function selectCard(card, shelter) {
  if (selectedCard) selectedCard.classList.remove("selected");
  card.classList.add("selected");
  selectedCard = card;
  showOnMap(shelter);
}

function render(list) {
  results.innerHTML = "";
  selectedCard = null;

  if (list.length === 0) {
    results.innerHTML = '<li class="empty">No suitable shelters found with these needs.</li>';
    return;
  }

  list.forEach(({ shelter, score }) => {
    const available = shelter.capacity - shelter.occupied;
    const li = document.createElement("li");
    li.className = "card";
    li.tabIndex = 0;
    li.setAttribute("role", "button");
    li.setAttribute("aria-label", `Show ${shelter.name} on map`);
    li.innerHTML = `
      <h3>${shelter.name} (Zone ${shelter.zone})</h3>
      <p>Available space: ${available} of ${shelter.capacity}</p>
      <p>Distance: ${shelter.distanceKm} km</p>
      <p>Facilities: ${shelter.facilities.join(", ")}</p>
      <p class="score">Match score: ${score}</p>
    `;

    li.addEventListener("click", () => selectCard(li, shelter));
    li.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        selectCard(li, shelter);
      }
    });

    results.appendChild(li);
  });
}

form.addEventListener("submit", (event) => {
  event.preventDefault();

  const needs = {
    people: parseInt(document.getElementById("people").value, 10),
    accessible: document.getElementById("accessible").value === "yes",
    pets: document.getElementById("pets").value === "yes",
    zone: document.getElementById("zone").value
  };

  render(recommend(needs));
});
