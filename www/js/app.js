document.addEventListener("DOMContentLoaded", initApp);
document.addEventListener("deviceready", function () {
  console.log("Cordova device ready");
});

async function initApp() {
  await openDB();

  const authView = document.getElementById("authView");
  const dashboardView = document.getElementById("dashboardView");

  const loginPanel = document.getElementById("loginPanel");
  const registerPanel = document.getElementById("registerPanel");
  const showRegisterBtn = document.getElementById("showRegisterBtn");
  const showLoginBtn = document.getElementById("showLoginBtn");

  const loginForm = document.getElementById("loginForm");
  const registerForm = document.getElementById("registerForm");
  const profileForm = document.getElementById("profileForm");
  const locationForm = document.getElementById("locationForm");
  const editLocationForm = document.getElementById("editLocationForm");

  const logoutBtn = document.getElementById("logoutBtn");
  const refreshLocationsBtn = document.getElementById("refreshLocationsBtn");

  const registerPicture = document.getElementById("registerPicture");
  const registerPreview = document.getElementById("registerPreview");

  const profilePicture = document.getElementById("profilePicture");
  const profilePreview = document.getElementById("profilePreview");

  const locationImage = document.getElementById("locationImage");
  const locationPreview = document.getElementById("locationPreview");

  const editLocationImage = document.getElementById("editLocationImage");
  const editLocationPreview = document.getElementById("editLocationPreview");

  const topbarProfileImage = document.getElementById("topbarProfileImage");
  const topbarProfileName = document.getElementById("topbarProfileName");

  const openProfileModalBtn = document.getElementById("openProfileModalBtn");
  const openProfileDeleteBtn = document.getElementById("openProfileDeleteBtn");

  const profileModal = document.getElementById("profileModal");
  const locationEditModal = document.getElementById("locationEditModal");
  const confirmModal = document.getElementById("confirmModal");

  const confirmTitle = document.getElementById("confirmTitle");
  const confirmMessage = document.getElementById("confirmMessage");
  const confirmOkBtn = document.getElementById("confirmOkBtn");
  const confirmCancelBtn = document.getElementById("confirmCancelBtn");

  const profileModalAvatar = document.getElementById("profileModalAvatar");
  const profileModalDisplayName = document.getElementById("profileModalDisplayName");
  const profileModalDisplayUsername = document.getElementById("profileModalDisplayUsername");

  const startInput = document.getElementById("startInput");
  const startSuggestions = document.getElementById("startSuggestions");
  const destinationInput = document.getElementById("destinationInput");
  const destinationSuggestions = document.getElementById("destinationSuggestions");

  const currentLocationBtn = document.getElementById("currentLocationBtn");
  const getRouteBtn = document.getElementById("getRouteBtn");
  const clearRouteBtn = document.getElementById("clearRouteBtn");
  const mapStatus = document.getElementById("mapStatus");
  const poiButtons = document.querySelectorAll(".poi-btn");

  const loadingOverlay = document.getElementById("loadingOverlay");
  const loadingTitle = document.getElementById("loadingTitle");
  const loadingMessage = document.getElementById("loadingMessage");

  let currentProfileImageBase64 = "";
  let currentLocationImageBase64 = "";
  let currentEditLocationImageBase64 = "";
  let confirmAction = null;

  let map = null;
  let startPosition = null;
  let destinationPosition = null;
  let startMarker = null;
  let destinationMarker = null;
  let routingControl = null;
  let poiLayer = null;

  let startSuggestionTimer = null;
  let destinationSuggestionTimer = null;

  let lastPoiRequestAt = 0;
  const poiCache = new Map();

  const DEFAULT_IMAGE =
    "data:image/svg+xml;utf8," +
    encodeURIComponent(`
      <svg xmlns="http://www.w3.org/2000/svg" width="600" height="400">
        <rect width="100%" height="100%" fill="#e2e8f0"/>
        <text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle"
          font-family="Arial" font-size="28" fill="#64748b">No Image</text>
      </svg>
    `);

  showRegisterBtn.addEventListener("click", function () {
    loginPanel.classList.add("hidden");
    registerPanel.classList.remove("hidden");
  });

  showLoginBtn.addEventListener("click", function () {
    registerPanel.classList.add("hidden");
    loginPanel.classList.remove("hidden");
  });

  registerPicture.addEventListener("change", async function () {
    const file = this.files[0];
    const base64 = await fileToBase64(file);
    showImagePreview(registerPreview, base64);
  });

  profilePicture.addEventListener("change", async function () {
    const file = this.files[0];
    currentProfileImageBase64 = await fileToBase64(file);
    showImagePreview(profilePreview, currentProfileImageBase64);
    showImagePreview(profileModalAvatar, currentProfileImageBase64);
  });

  locationImage.addEventListener("change", async function () {
    const file = this.files[0];
    currentLocationImageBase64 = await fileToBase64(file);
    showImagePreview(locationPreview, currentLocationImageBase64);
    showToast("Location image replaced.", "info");
  });

  editLocationImage.addEventListener("change", async function () {
    const file = this.files[0];
    currentEditLocationImageBase64 = await fileToBase64(file);
    showImagePreview(editLocationPreview, currentEditLocationImageBase64);
  });

  setupSuggestionInput(startInput, startSuggestions, "start");
  setupSuggestionInput(destinationInput, destinationSuggestions, "destination");

  document.addEventListener("click", function (e) {
    if (!startSuggestions.contains(e.target) && e.target !== startInput) {
      hideSuggestions(startSuggestions);
    }
    if (!destinationSuggestions.contains(e.target) && e.target !== destinationInput) {
      hideSuggestions(destinationSuggestions);
    }
  });

  loginForm.addEventListener("submit", async function (e) {
    e.preventDefault();

    const username = document.getElementById("loginUsername").value.trim();
    const password = document.getElementById("loginPassword").value;

    try {
      await loginUser(username, password);
      loginForm.reset();
      showToast("Login successful.", "success");
      await renderAppState();
    } catch (err) {
      showToast(err, "error");
    }
  });

  registerForm.addEventListener("submit", async function (e) {
    e.preventDefault();

    const fullname = document.getElementById("registerFullname").value.trim();
    const username = document.getElementById("registerUsername").value.trim();
    const password = document.getElementById("registerPassword").value;
    const file = registerPicture.files[0];
    const pictureBase64 = await fileToBase64(file);

    try {
      await registerUser(fullname, username, password, pictureBase64);
      registerForm.reset();
      showImagePreview(registerPreview, "");
      registerPanel.classList.add("hidden");
      loginPanel.classList.remove("hidden");
      showToast("Registration successful. You may now log in.", "success");
    } catch (err) {
      showToast(err, "error");
    }
  });

  profileForm.addEventListener("submit", async function (e) {
    e.preventDefault();

    const user = await getCurrentUser();
    if (!user) {
      showToast("No logged-in user found.", "error");
      return;
    }

    const fullname = document.getElementById("profileFullname").value.trim();
    const username = document.getElementById("profileUsername").value.trim();
    const password = document.getElementById("profilePassword").value;

    try {
      await updateProfile(
        user.user_id,
        fullname,
        username,
        password,
        currentProfileImageBase64 || user.profile_image || ""
      );

      closeModal(profileModal);
      showToast("Profile updated successfully.", "success");
      await renderAppState();
    } catch (err) {
      showToast(err, "error");
    }
  });

  locationForm.addEventListener("submit", async function (e) {
    e.preventDefault();

    const user = await getCurrentUser();
    if (!user) {
      showToast("Please log in first.", "error");
      return;
    }

    const location = document.getElementById("locationName").value.trim();
    const latitude = document.getElementById("latitude").value;
    const longitude = document.getElementById("longitude").value;
    const description = document.getElementById("locationDescription").value.trim();

    if (latitude === "" || longitude === "") {
      showToast("Latitude and longitude are required.", "error");
      return;
    }

    try {
      await saveLocation({
        user_id: user.user_id,
        location,
        latitude,
        longitude,
        description,
        image_path: currentLocationImageBase64 || "",
        created_at: new Date().toISOString(),
      });

      clearAddLocationForm();
      showToast("Location added successfully.", "success");
      await renderLocations();
    } catch (err) {
      showToast(err, "error");
    }
  });

  editLocationForm.addEventListener("submit", async function (e) {
    e.preventDefault();

    const user = await getCurrentUser();
    if (!user) {
      showToast("Please log in first.", "error");
      return;
    }

    const location_id = document.getElementById("editLocationId").value;
    const location = document.getElementById("editLocationName").value.trim();
    const latitude = document.getElementById("editLatitude").value;
    const longitude = document.getElementById("editLongitude").value;
    const description = document.getElementById("editLocationDescription").value.trim();

    try {
      const existingLocation = await getLocationById(location_id);

      if (!existingLocation) {
        showToast("Location not found.", "error");
        return;
      }

      await saveLocation({
        location_id: existingLocation.location_id,
        user_id: user.user_id,
        location,
        latitude,
        longitude,
        description,
        image_path: currentEditLocationImageBase64 || existingLocation.image_path || "",
        created_at: existingLocation.created_at,
      });

      closeModal(locationEditModal);
      showToast("Location updated successfully.", "success");
      await renderLocations();
    } catch (err) {
      showToast(err, "error");
    }
  });

  logoutBtn.addEventListener("click", async function () {
    logoutUser();
    clearMapState();
    showToast("Logged out successfully.", "info");
    await renderAppState();
  });

  refreshLocationsBtn.addEventListener("click", async function () {
    await renderLocations();
    showToast("Location list refreshed.", "info");
  });

  openProfileModalBtn.addEventListener("click", async function () {
    await fillProfileModal();
    openModal(profileModal);
  });

  openProfileDeleteBtn.addEventListener("click", async function () {
    const user = await getCurrentUser();
    if (!user) return;

    showConfirmModal(
      "Delete Account",
      "Are you sure you want to delete your profile and all your saved locations?",
      async function () {
        try {
          await deleteProfile(user.user_id);
          closeModal(confirmModal);
          clearMapState();
          showToast("Account deleted successfully.", "success");
          await renderAppState();
        } catch (err) {
          showToast(err, "error");
        }
      }
    );
  });

  currentLocationBtn.addEventListener("click", async function () {
    try {
      showLoading("Getting Current Location", "Fetching your current GPS position...");
      await getCurrentLocation(true);
      showToast("Current location selected as start location.", "success");
    } catch (err) {
      showToast(err, "error");
    } finally {
      hideLoading();
    }
  });

  getRouteBtn.addEventListener("click", async function () {
    try {
      const startText = startInput.value.trim();
      const destinationText = destinationInput.value.trim();

      if (!destinationText) {
        showToast("Please enter a destination.", "error");
        return;
      }

      showLoading("Getting Route", "Searching locations, drawing route, and filling up the form...");

      if (!startPosition) {
        if (startText) {
          startPosition = await geocodePlace(startText);
          setStartMarker(startPosition.lat, startPosition.lon, startPosition.shortName);
        } else {
          await getCurrentLocation(true);
        }
      }

      destinationPosition = await geocodePlace(destinationText);
      destinationInput.value = destinationPosition.fullName;
      hideSuggestions(destinationSuggestions);

      setDestinationMarker(destinationPosition.lat, destinationPosition.lon, destinationPosition.shortName);
      map.setView([destinationPosition.lat, destinationPosition.lon], 16);
      drawRoute();
      autoFillLocationForm(destinationPosition);
      updateMapStatus(`Route ready from ${startPosition.fullName || startPosition.shortName} to ${destinationPosition.fullName}.`);

      setTimeout(async () => {
        await captureMapPreviewToLocationImage();
      }, 1000);

      showToast("Route loaded and destination auto-filled.", "success");
    } catch (err) {
      showToast(err.message || err, "error");
    } finally {
      setTimeout(hideLoading, 600);
    }
  });

  clearRouteBtn.addEventListener("click", function () {
    clearRouteOnly();
    setPoiButtonsInactive();
    updateMapStatus("Route cleared. You can search again or choose a new start location.");
    showToast("Route cleared.", "info");
  });

  poiButtons.forEach((btn) => {
    btn.addEventListener("click", async function () {
      const category = this.dataset.category;

      try {
        if (!destinationPosition) {
          showToast("Please set a destination first before loading nearby places.", "error");
          return;
        }

        showLoading(
          `Loading ${capitalize(category)}s`,
          `Zooming to destination and highlighting nearby ${category}s...`
        );

        await loadNearbyPOIs(category);
        setPoiButtonsActive(this);
        showToast(`${capitalize(category)}s nearby highlighted.`, "success");
      } catch (err) {
        showToast(err.message || err, "error");
      } finally {
        setTimeout(hideLoading, 500);
      }
    });
  });

  document.querySelectorAll("[data-close]").forEach((btn) => {
    btn.addEventListener("click", function () {
      const modalId = this.getAttribute("data-close");
      const modal = document.getElementById(modalId);
      if (modal) closeModal(modal);
    });
  });

  confirmCancelBtn.addEventListener("click", function () {
    closeModal(confirmModal);
  });

  confirmOkBtn.addEventListener("click", async function () {
    if (typeof confirmAction === "function") {
      await confirmAction();
    }
  });

  function setupSuggestionInput(inputEl, suggestionsEl, mode) {
    inputEl.addEventListener("input", function () {
      const query = this.value.trim();

      if (mode === "start") clearTimeout(startSuggestionTimer);
      if (mode === "destination") clearTimeout(destinationSuggestionTimer);

      if (query.length < 2) {
        hideSuggestions(suggestionsEl);
        return;
      }

      const timer = setTimeout(async () => {
        try {
          const results = await fetchPlaceSuggestions(query);
          renderSuggestions(results, suggestionsEl, mode);
        } catch {
          hideSuggestions(suggestionsEl);
        }
      }, 300);

      if (mode === "start") startSuggestionTimer = timer;
      if (mode === "destination") destinationSuggestionTimer = timer;
    });

    inputEl.addEventListener("focus", function () {
      const query = this.value.trim();
      if (query.length >= 2) {
        const timer = setTimeout(async () => {
          try {
            const results = await fetchPlaceSuggestions(query);
            renderSuggestions(results, suggestionsEl, mode);
          } catch {
            hideSuggestions(suggestionsEl);
          }
        }, 120);

        if (mode === "start") startSuggestionTimer = timer;
        if (mode === "destination") destinationSuggestionTimer = timer;
      }
    });
  }

  async function renderAppState() {
    const user = await getCurrentUser();

    if (!user) {
      authView.classList.remove("hidden");
      dashboardView.classList.add("hidden");

      loginPanel.classList.remove("hidden");
      registerPanel.classList.add("hidden");

      loginForm.reset();
      registerForm.reset();
      showImagePreview(registerPreview, "");
      clearAddLocationForm();
      return;
    }

    authView.classList.add("hidden");
    dashboardView.classList.remove("hidden");

    const profilePic = user.profile_image || DEFAULT_IMAGE;
    topbarProfileName.textContent = user.fullname;
    topbarProfileImage.src = profilePic;
    topbarProfileImage.style.display = "block";

    currentProfileImageBase64 = user.profile_image || "";

    initMap();
    setTimeout(() => {
      if (map) map.invalidateSize();
    }, 150);

    await renderLocations();
  }

  async function renderLocations() {
    const user = await getCurrentUser();
    const listEl = document.getElementById("locationList");

    if (!user) {
      listEl.innerHTML = "";
      return;
    }

    const locations = await getLocationsByUser(user.user_id);

    if (!locations.length) {
      listEl.innerHTML = `
        <div class="empty-state">
          <p class="muted">No GIS locations yet. Add your first location above.</p>
        </div>
      `;
      return;
    }

    listEl.innerHTML = locations.map((loc) => `
      <div class="entity-card">
        <img src="${loc.image_path || DEFAULT_IMAGE}" alt="Location Image" />
        <div class="entity-card-content">
          <h3>${escapeHtml(loc.location)}</h3>
          <p class="location-coords">
            Latitude: ${Number(loc.latitude).toFixed(6)} | Longitude: ${Number(loc.longitude).toFixed(6)}
          </p>
          <p>${escapeHtml(loc.description || "")}</p>
          <div class="entity-actions">
            <button class="btn primary edit-location-btn" data-id="${loc.location_id}" type="button">Edit</button>
            <button class="btn danger delete-location-btn" data-id="${loc.location_id}" type="button">Delete</button>
          </div>
        </div>
      </div>
    `).join("");

    document.querySelectorAll(".edit-location-btn").forEach((btn) => {
      btn.addEventListener("click", async function () {
        const id = this.getAttribute("data-id");
        await openEditLocationModal(id);
      });
    });

    document.querySelectorAll(".delete-location-btn").forEach((btn) => {
      btn.addEventListener("click", async function () {
        const id = this.getAttribute("data-id");

        showConfirmModal(
          "Delete Location",
          "Are you sure you want to delete this location?",
          async function () {
            try {
              await deleteLocation(id);
              closeModal(confirmModal);
              showToast("Location deleted successfully.", "success");
              await renderLocations();
            } catch (err) {
              showToast(err, "error");
            }
          }
        );
      });
    });
  }

  async function fillProfileModal() {
    const user = await getCurrentUser();
    if (!user) return;

    const profilePic = user.profile_image || DEFAULT_IMAGE;

    profileModalDisplayName.textContent = user.fullname || "-";
    profileModalDisplayUsername.textContent = user.username || "-";

    document.getElementById("profileFullname").value = user.fullname || "";
    document.getElementById("profileUsername").value = user.username || "";
    document.getElementById("profilePassword").value = user.password || "";

    currentProfileImageBase64 = user.profile_image || "";
    showImagePreview(profilePreview, currentProfileImageBase64 || profilePic);
    showImagePreview(profileModalAvatar, currentProfileImageBase64 || profilePic);
  }

  async function openEditLocationModal(id) {
    const loc = await getLocationById(id);

    if (!loc) {
      showToast("Location not found.", "error");
      return;
    }

    document.getElementById("editLocationId").value = loc.location_id;
    document.getElementById("editLocationName").value = loc.location || "";
    document.getElementById("editLatitude").value = loc.latitude;
    document.getElementById("editLongitude").value = loc.longitude;
    document.getElementById("editLocationDescription").value = loc.description || "";

    currentEditLocationImageBase64 = loc.image_path || "";
    showImagePreview(editLocationPreview, currentEditLocationImageBase64 || DEFAULT_IMAGE);

    openModal(locationEditModal);
  }

  function clearAddLocationForm() {
    locationForm.reset();
    currentLocationImageBase64 = "";
    showImagePreview(locationPreview, "");
  }

  function openModal(modal) {
    modal.classList.remove("hidden");
  }

  function closeModal(modal) {
    modal.classList.add("hidden");

    if (modal === profileModal) {
      profileForm.reset();
      currentProfileImageBase64 = "";
      showImagePreview(profilePreview, "");
      showImagePreview(profileModalAvatar, "");
    }

    if (modal === locationEditModal) {
      editLocationForm.reset();
      currentEditLocationImageBase64 = "";
      showImagePreview(editLocationPreview, "");
    }

    if (modal === confirmModal) {
      confirmAction = null;
    }
  }

  function showConfirmModal(title, message, actionFn) {
    confirmTitle.textContent = title;
    confirmMessage.textContent = message;
    confirmAction = actionFn;
    openModal(confirmModal);
  }

  function showToast(message, type = "info") {
    const container = document.getElementById("toastContainer");
    const toast = document.createElement("div");

    toast.className = `toast ${type}`;
    toast.textContent = message;

    container.appendChild(toast);

    setTimeout(() => {
      toast.remove();
    }, 2600);
  }

  function showLoading(title = "Loading...", message = "Please wait.") {
    loadingTitle.textContent = title;
    loadingMessage.textContent = message;
    loadingOverlay.classList.remove("hidden");
  }

  function hideLoading() {
    loadingOverlay.classList.add("hidden");
  }

  function escapeHtml(text) {
    if (text == null) return "";
    return String(text)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }

  function updateMapStatus(message) {
    if (mapStatus) mapStatus.textContent = message;
  }

  function initMap() {
    if (map) return;

    map = L.map("map").setView([8.4542, 123.8045], 13);

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "&copy; OpenStreetMap contributors",
      maxZoom: 19,
      crossOrigin: true
    }).addTo(map);

    poiLayer = L.layerGroup().addTo(map);

    map.on("click", async function (e) {
      const { lat, lng } = e.latlng;

      try {
        showLoading("Selecting Destination", "Resolving the address you tapped on the map...");

        const reverse = await reverseGeocode(lat, lng);
        destinationPosition = {
          shortName: reverse.shortName,
          fullName: reverse.fullName,
          lat: Number(lat.toFixed(6)),
          lon: Number(lng.toFixed(6))
        };

        destinationInput.value = destinationPosition.fullName;
        setDestinationMarker(destinationPosition.lat, destinationPosition.lon, destinationPosition.shortName);
        map.setView([destinationPosition.lat, destinationPosition.lon], 16);
        autoFillLocationForm(destinationPosition);
        updateMapStatus(`Selected destination: ${destinationPosition.fullName}`);

        setTimeout(async () => {
          await captureMapPreviewToLocationImage();
        }, 500);
      } catch {
        destinationPosition = {
          shortName: `${Number(lat.toFixed(6))}, ${Number(lng.toFixed(6))}`,
          fullName: `${Number(lat.toFixed(6))}, ${Number(lng.toFixed(6))}`,
          lat: Number(lat.toFixed(6)),
          lon: Number(lng.toFixed(6))
        };

        destinationInput.value = destinationPosition.fullName;
        setDestinationMarker(destinationPosition.lat, destinationPosition.lon, destinationPosition.shortName);
        map.setView([destinationPosition.lat, destinationPosition.lon], 16);
        autoFillLocationForm(destinationPosition);
      } finally {
        hideLoading();
      }
    });
  }

  async function getCurrentLocation(assignToStart = false) {
    return new Promise((resolve, reject) => {
      navigator.geolocation.getCurrentPosition(
        async function (position) {
          const lat = position.coords.latitude;
          const lon = position.coords.longitude;

          const coords = {
            lat: Number(lat.toFixed(6)),
            lon: Number(lon.toFixed(6))
          };

          if (assignToStart) {
            try {
              const reverse = await reverseGeocode(coords.lat, coords.lon);
              startPosition = {
                shortName: reverse.shortName,
                fullName: reverse.fullName,
                lat: coords.lat,
                lon: coords.lon
              };
            } catch {
              startPosition = {
                shortName: "Current Location",
                fullName: `Current Location (${coords.lat}, ${coords.lon})`,
                lat: coords.lat,
                lon: coords.lon
              };
            }

            startInput.value = startPosition.fullName;
            setStartMarker(startPosition.lat, startPosition.lon, startPosition.shortName);
            map.setView([startPosition.lat, startPosition.lon], 15);
            updateMapStatus(`Start location set to: ${startPosition.fullName}`);
            resolve(startPosition);
            return;
          }

          resolve(coords);
        },
        function (err) {
          reject(err.message || "Failed to get current location.");
        },
        {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 0
        }
      );
    });
  }

  async function fetchPlaceSuggestions(query) {
    const url = `https://nominatim.openstreetmap.org/search?format=jsonv2&limit=6&q=${encodeURIComponent(query)}`;
    const res = await fetch(url, { headers: { Accept: "application/json" } });

    if (!res.ok) throw new Error("Failed to load suggestions.");

    const data = await res.json();

    return (data || []).map((item) => ({
      shortName: shortPlaceName(item.display_name),
      fullName: item.display_name,
      lat: Number(parseFloat(item.lat).toFixed(6)),
      lon: Number(parseFloat(item.lon).toFixed(6))
    }));
  }

  function renderSuggestions(items, container, mode) {
    if (!items.length) {
      hideSuggestions(container);
      return;
    }

    container.innerHTML = items.map((item, index) => `
      <div class="suggestion-item" data-index="${index}">
        <div class="suggestion-title">${escapeHtml(item.shortName)}</div>
        <div class="suggestion-sub">${escapeHtml(item.fullName)}</div>
      </div>
    `).join("");

    container.classList.remove("hidden");

    const nodes = container.querySelectorAll(".suggestion-item");
    nodes.forEach((node, index) => {
      node.addEventListener("click", function () {
        const item = items[index];

        if (mode === "start") {
          startPosition = item;
          startInput.value = item.fullName;
          setStartMarker(item.lat, item.lon, item.shortName);
          map.setView([item.lat, item.lon], 15);
          updateMapStatus(`Start location selected: ${item.fullName}`);
        } else {
          destinationPosition = item;
          destinationInput.value = item.fullName;
          setDestinationMarker(item.lat, item.lon, item.shortName);
          map.setView([item.lat, item.lon], 16);
          autoFillLocationForm(item);
          updateMapStatus(`Destination selected: ${item.fullName}`);
        }

        hideSuggestions(container);
      });
    });
  }

  function hideSuggestions(container) {
    container.innerHTML = "";
    container.classList.add("hidden");
  }

  async function geocodePlace(query) {
    const url = `https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&q=${encodeURIComponent(query)}`;
    const res = await fetch(url, { headers: { Accept: "application/json" } });

    if (!res.ok) throw new Error("Failed to search location.");

    const data = await res.json();
    if (!data || !data.length) throw new Error("Location not found.");

    const item = data[0];

    return {
      shortName: shortPlaceName(item.display_name),
      fullName: item.display_name,
      lat: Number(parseFloat(item.lat).toFixed(6)),
      lon: Number(parseFloat(item.lon).toFixed(6))
    };
  }

  async function reverseGeocode(lat, lon) {
    const url = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${encodeURIComponent(lat)}&lon=${encodeURIComponent(lon)}`;
    const res = await fetch(url, { headers: { Accept: "application/json" } });

    if (!res.ok) throw new Error("Reverse geocoding failed.");

    const data = await res.json();
    const fullName = data.display_name || `${lat}, ${lon}`;

    return {
      shortName: shortPlaceName(fullName),
      fullName
    };
  }

  function shortPlaceName(displayName) {
    if (!displayName) return "Selected Location";
    const parts = displayName.split(",").map((p) => p.trim()).filter(Boolean);
    if (parts.length >= 2) return `${parts[0]}, ${parts[1]}`;
    return parts[0] || displayName;
  }

  function setStartMarker(lat, lon, name) {
    if (startMarker) map.removeLayer(startMarker);

    startMarker = L.marker([lat, lon])
      .addTo(map)
      .bindPopup(`Start: ${name}`)
      .openPopup();
  }

  function setDestinationMarker(lat, lon, name) {
    if (destinationMarker) map.removeLayer(destinationMarker);

    destinationMarker = L.marker([lat, lon])
      .addTo(map)
      .bindPopup(`Destination: ${name}`)
      .openPopup();
  }

  function autoFillLocationForm(destination) {
    document.getElementById("locationName").value = destination.fullName || destination.shortName || "";
    document.getElementById("latitude").value = destination.lat ?? "";
    document.getElementById("longitude").value = destination.lon ?? "";
  }

  function drawRoute() {
    if (!startPosition || !destinationPosition) return;

    if (routingControl) {
      map.removeControl(routingControl);
    }

    routingControl = L.Routing.control({
      waypoints: [
        L.latLng(startPosition.lat, startPosition.lon),
        L.latLng(destinationPosition.lat, destinationPosition.lon)
      ],
      routeWhileDragging: false,
      addWaypoints: false,
      draggableWaypoints: false,
      fitSelectedRoutes: true,
      showAlternatives: false,
      createMarker: function () {
        return null;
      }
    }).addTo(map);
  }

  async function captureMapPreviewToLocationImage() {
    try {
      const mapEl = document.getElementById("map");
      const canvas = await html2canvas(mapEl, {
        useCORS: true,
        allowTaint: false,
        backgroundColor: "#ffffff",
        logging: false,
        scale: 1
      });

      currentLocationImageBase64 = canvas.toDataURL("image/png");
      showImagePreview(locationPreview, currentLocationImageBase64);
      showToast("Map preview auto-filled as location image.", "info");
    } catch {
      showToast("Map preview could not be captured. You may still upload an image manually.", "info");
    }
  }

  async function fetchOverpassWithRetry(query) {
    const tryFetch = async () => {
      const res = await fetch("https://overpass-api.de/api/interpreter", {
        method: "POST",
        body: query
      });

      if (res.status === 429) {
        throw new Error("Too many nearby-place requests. Please wait a few seconds and try again.");
      }

      if (res.status === 504) {
        throw new Error("Overpass timed out.");
      }

      if (!res.ok) {
        throw new Error("Failed to load nearby places.");
      }

      return res.json();
    };

    try {
      return await tryFetch();
    } catch (err) {
      if (String(err.message).includes("timed out")) {
        await new Promise((resolve) => setTimeout(resolve, 1200));
        return await tryFetch();
      }
      throw err;
    }
  }

  async function loadNearbyPOIs(category) {
    if (!map) throw new Error("Map is not ready.");
    if (!destinationPosition) throw new Error("Please set a destination first.");

    map.setView([destinationPosition.lat, destinationPosition.lon], 17);

    const now = Date.now();
    if (now - lastPoiRequestAt < 2500) {
      throw new Error("Please wait a moment before requesting nearby places again.");
    }
    lastPoiRequestAt = now;

    const center = destinationPosition;
    const cacheKey = `${category}:${center.lat.toFixed(3)}:${center.lon.toFixed(3)}`;

    poiLayer.clearLayers();

    if (poiCache.has(cacheKey)) {
      renderPoiMarkers(category, poiCache.get(cacheKey));
      updateMapStatus(`${capitalize(category)}s nearby highlighted around the destination.`);
      return;
    }

    let queryBlock = "";

    if (category === "school") {
      queryBlock = `
        node["amenity"="school"](around:1000,${center.lat},${center.lon});
        way["amenity"="school"](around:1000,${center.lat},${center.lon});
        relation["amenity"="school"](around:1000,${center.lat},${center.lon});
      `;
    } else if (category === "hospital") {
      queryBlock = `
        node["amenity"="hospital"](around:1000,${center.lat},${center.lon});
        way["amenity"="hospital"](around:1000,${center.lat},${center.lon});
        relation["amenity"="hospital"](around:1000,${center.lat},${center.lon});
      `;
    } else if (category === "hotel") {
      queryBlock = `
        node["tourism"="hotel"](around:1000,${center.lat},${center.lon});
        way["tourism"="hotel"](around:1000,${center.lat},${center.lon});
        relation["tourism"="hotel"](around:1000,${center.lat},${center.lon});
      `;
    } else {
      throw new Error("Unsupported category.");
    }

    const query = `
      [out:json][timeout:12];
      (
        ${queryBlock}
      );
      out center 15;
    `;

    const data = await fetchOverpassWithRetry(query);
    const elements = data.elements || [];

    if (!elements.length) {
      throw new Error(`No nearby ${category}s found around the destination.`);
    }

    poiCache.set(cacheKey, elements);
    renderPoiMarkers(category, elements);
    updateMapStatus(`${capitalize(category)}s nearby highlighted around the destination.`);
  }

  function renderPoiMarkers(category, elements) {
    const icon = createPoiIcon(category);

    elements.forEach((item) => {
      const lat = item.lat || (item.center && item.center.lat);
      const lon = item.lon || (item.center && item.center.lon);
      if (lat == null || lon == null) return;

      const name =
        (item.tags && (item.tags.name || item.tags.operator || item.tags.brand)) ||
        capitalize(category);

      L.marker([lat, lon], { icon })
        .addTo(poiLayer)
        .bindPopup(name);
    });
  }

  function createPoiIcon(category) {
    let emoji = "📍";
    let className = "poi-school";

    if (category === "school") {
      emoji = "🏫";
      className = "poi-school";
    } else if (category === "hospital") {
      emoji = "🏥";
      className = "poi-hospital";
    } else if (category === "hotel") {
      emoji = "🏨";
      className = "poi-hotel";
    }

    return L.divIcon({
      className: "",
      html: `<div class="poi-marker ${className}">${emoji}</div>`,
      iconSize: [38, 38],
      iconAnchor: [19, 38],
      popupAnchor: [0, -30]
    });
  }

  function setPoiButtonsActive(activeBtn) {
    poiButtons.forEach((btn) => btn.classList.remove("active"));
    activeBtn.classList.add("active");
  }

  function setPoiButtonsInactive() {
    poiButtons.forEach((btn) => btn.classList.remove("active"));
    if (poiLayer) poiLayer.clearLayers();
  }

  function capitalize(text) {
    if (!text) return "";
    return text.charAt(0).toUpperCase() + text.slice(1);
  }

  function clearRouteOnly() {
    if (routingControl) {
      map.removeControl(routingControl);
      routingControl = null;
    }

    if (startMarker) {
      map.removeLayer(startMarker);
      startMarker = null;
    }

    if (destinationMarker) {
      map.removeLayer(destinationMarker);
      destinationMarker = null;
    }

    startPosition = null;
    destinationPosition = null;

    hideSuggestions(startSuggestions);
    hideSuggestions(destinationSuggestions);

    startInput.value = "";
    destinationInput.value = "";
  }

  function clearMapState() {
    clearRouteOnly();
    setPoiButtonsInactive();
    updateMapStatus("Type a start and destination, then click Get Route. You can also use your current location as the start point.");
  }

  await renderAppState();
}