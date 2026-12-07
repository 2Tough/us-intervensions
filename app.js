const state = {
  allEvents: [],
  filteredEvents: [],
  currentIndex: -1,
  markersLayer: null,
  map: null,
};

const dom = {
  searchInput: document.getElementById("searchInput"),
  eraFilter: document.getElementById("eraFilter"),
  regionFilter: document.getElementById("regionFilter"),
  typeFilter: document.getElementById("typeFilter"),
  resetFiltersBtn: document.getElementById("resetFiltersBtn"),
  counterText: document.getElementById("counterText"),
  eventYear: document.getElementById("eventYear"),
  eventRegion: document.getElementById("eventRegion"),
  eventType: document.getElementById("eventType"),
  eventCountry: document.getElementById("eventCountry"),
  eventSummary: document.getElementById("eventSummary"),
  prevBtn: document.getElementById("prevBtn"),
  randomBtn: document.getElementById("randomBtn"),
  nextBtn: document.getElementById("nextBtn"),
};

function initMap() {
  state.map = L.map("map", {
    center: [20, 0],
    zoom: 2,
    minZoom: 2,
    worldCopyJump: true,
  });

  L.tileLayer(
    "https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}",
    {
      attribution: "Tiles © Esri — Esri, DeLorme, NAVTEQ",
      maxZoom: 16,
    }
  ).addTo(state.map);

  state.markersLayer = L.layerGroup().addTo(state.map);
}

function matchesEra(yearStart, era) {
  if (era === "all") return true;
  if (era === "19th") return yearStart < 1900;
  if (era === "imperial") return yearStart >= 1900 && yearStart <= 1945;
  if (era === "coldwar") return yearStart >= 1946 && yearStart <= 1991;
  if (era === "postcoldwar") return yearStart >= 1992;
  return true;
}

function renderMarkers() {
  state.markersLayer.clearLayers();

  state.filteredEvents.forEach((item, index) => {
    const isActive = index === state.currentIndex;
    const marker = L.circleMarker(item.coords, {
      radius: isActive ? 9 : 6,
      fillColor: isActive ? "#fbbf24" : "#e11d48",
      color: "#ffffff",
      weight: isActive ? 2 : 1,
      opacity: 0.9,
      fillOpacity: 0.85,
    });

    marker.bindPopup(
      `<strong>${item.yearDisplay} — ${item.country}</strong><br>${item.summary}`
    );

    marker.on("click", () => selectEvent(index, false));
    marker.addTo(state.markersLayer);
  });
}

function selectEvent(index, flyToLocation = true) {
  if (state.filteredEvents.length === 0) {
    dom.eventYear.textContent = "—";
    dom.eventRegion.textContent = "No results";
    dom.eventType.textContent = "—";
    dom.eventCountry.textContent = "No matching interventions";
    dom.eventSummary.textContent = "Try adjusting or resetting your search filters.";
    dom.prevBtn.disabled = true;
    dom.nextBtn.disabled = true;
    dom.randomBtn.disabled = true;
    return;
  }

  state.currentIndex = (index + state.filteredEvents.length) % state.filteredEvents.length;
  const item = state.filteredEvents[state.currentIndex];

  dom.eventYear.textContent = item.yearDisplay;
  dom.eventRegion.textContent = item.region;
  dom.eventType.textContent = item.type;
  dom.eventCountry.textContent = item.country;
  dom.eventSummary.textContent = item.summary;

  const singleResult = state.filteredEvents.length <= 1;
  dom.prevBtn.disabled = singleResult;
  dom.nextBtn.disabled = singleResult;
  dom.randomBtn.disabled = singleResult;

  dom.counterText.textContent = `Showing ${state.currentIndex + 1} of ${state.filteredEvents.length} events`;

  const url = new URL(window.location);
  url.searchParams.set("event", item.id);
  window.history.replaceState({}, "", url);

  renderMarkers();

  if (flyToLocation && item.coords) {
    state.map.flyTo(item.coords, 5, { duration: 1.1 });
  }
}

function selectRandomEvent() {
  const total = state.filteredEvents.length;
  if (total <= 1) return;

  let nextIndex = state.currentIndex;
  while (nextIndex === state.currentIndex) {
    nextIndex = Math.floor(Math.random() * total);
  }
  selectEvent(nextIndex, true);
}

function applyFilters(preserveEventId = null) {
  const query = dom.searchInput.value.trim().toLowerCase();
  const era = dom.eraFilter.value;
  const region = dom.regionFilter.value;
  const type = dom.typeFilter.value;

  state.filteredEvents = state.allEvents.filter((item) => {
    const matchesQuery =
      !query ||
      item.country.toLowerCase().includes(query) ||
      item.summary.toLowerCase().includes(query) ||
      item.yearDisplay.toLowerCase().includes(query);

    return (
      matchesQuery &&
      matchesEra(item.yearStart, era) &&
      (region === "all" || item.region === region) &&
      (type === "all" || item.type === type)
    );
  });

  if (state.filteredEvents.length === 0) {
    dom.counterText.textContent = "0 events found";
    renderMarkers();
    selectEvent(-1, false);
    return;
  }

  let initialIndex = Math.floor(Math.random() * state.filteredEvents.length);
  if (preserveEventId) {
    const foundIndex = state.filteredEvents.findIndex((e) => e.id === preserveEventId);
    if (foundIndex !== -1) initialIndex = foundIndex;
  }

  selectEvent(initialIndex, true);
}

function bindEvents() {
  dom.searchInput.addEventListener("input", () => applyFilters());
  dom.eraFilter.addEventListener("change", () => applyFilters());
  dom.regionFilter.addEventListener("change", () => applyFilters());
  dom.typeFilter.addEventListener("change", () => applyFilters());

  dom.resetFiltersBtn.addEventListener("click", () => {
    dom.searchInput.value = "";
    dom.eraFilter.value = "all";
    dom.regionFilter.value = "all";
    dom.typeFilter.value = "all";
    applyFilters();
  });

  dom.prevBtn.addEventListener("click", () => selectEvent(state.currentIndex - 1, true));
  dom.nextBtn.addEventListener("click", () => selectEvent(state.currentIndex + 1, true));
  dom.randomBtn.addEventListener("click", selectRandomEvent);

  document.addEventListener("keydown", (e) => {
    if (["INPUT", "SELECT"].includes(document.activeElement.tagName)) return;

    if (e.code === "Space") {
      e.preventDefault();
      selectRandomEvent();
    } else if (e.code === "ArrowRight") {
      selectEvent(state.currentIndex + 1, true);
    } else if (e.code === "ArrowLeft") {
      selectEvent(state.currentIndex - 1, true);
    }
  });
}

async function init() {
  initMap();
  bindEvents();

  try {
    const response = await fetch("data/interventions.json");
    if (!response.ok) throw new Error("Failed to load dataset");
    state.allEvents = await response.json();

    const params = new URLSearchParams(window.location.search);
    const sharedEventId = params.get("event");
    applyFilters(sharedEventId);
  } catch (error) {
    console.error(error);
    dom.eventCountry.textContent = "Unable to load dataset";
    dom.eventSummary.textContent =
      "Run this project using a local web server (e.g., VS Code Live Server) or GitHub Pages.";
  }
}

init();