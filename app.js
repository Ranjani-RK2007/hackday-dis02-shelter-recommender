// Synthetic shelter data (simulation only)
const shelters = [
  { name: "Riverside School Hall", zone: "A", capacity: 120, occupied: 80, distanceKm: 1.2, accessible: true,  petsAllowed: false, facilities: ["water", "toilets", "medical"] },
  { name: "Green Park Community Center", zone: "A", capacity: 60, occupied: 55, distanceKm: 0.8, accessible: true, petsAllowed: true, facilities: ["water", "toilets"] },
  { name: "Hilltop Sports Complex", zone: "B", capacity: 200, occupied: 90, distanceKm: 3.5, accessible: false, petsAllowed: true, facilities: ["water", "toilets", "kitchen"] },
  { name: "Central Library Hall", zone: "B", capacity: 40, occupied: 10, distanceKm: 2.0, accessible: true, petsAllowed: false, facilities: ["toilets", "medical"] },
  { name: "Lakeview College Gym", zone: "C", capacity: 150, occupied: 149, distanceKm: 1.5, accessible: true, petsAllowed: true, facilities: ["water", "toilets", "medical", "kitchen"] },
  { name: "North Town Primary School", zone: "C", capacity: 90, occupied: 30, distanceKm: 4.1, accessible: false, petsAllowed: false, facilities: ["water", "toilets"] },
  { name: "Eastgate Temple Hall", zone: "A", capacity: 100, occupied: 40, distanceKm: 2.7, accessible: true, petsAllowed: true, facilities: ["water", "toilets", "kitchen"] },
  { name: "Westfield Youth Center", zone: "B", capacity: 70, occupied: 20, distanceKm: 1.9, accessible: false, petsAllowed: false, facilities: ["toilets", "kitchen"] }
];

const form = document.getElementById("needs-form");
const results = document.getElementById("results");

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

function render(list) {
  results.innerHTML = "";

  if (list.length === 0) {
    results.innerHTML = '<li class="empty">No suitable shelters found with these needs.</li>';
    return;
  }

  list.forEach(({ shelter, score }) => {
    const available = shelter.capacity - shelter.occupied;
    const li = document.createElement("li");
    li.className = "card";
    li.innerHTML = `
      <h3>${shelter.name} (Zone ${shelter.zone})</h3>
      <p>Available space: ${available} of ${shelter.capacity}</p>
      <p>Distance: ${shelter.distanceKm} km</p>
      <p>Facilities: ${shelter.facilities.join(", ")}</p>
      <p class="score">Match score: ${score}</p>
    `;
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
