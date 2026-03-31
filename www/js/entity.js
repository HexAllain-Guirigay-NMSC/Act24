async function saveLocation(locationData) {
  const store = await getObjectStore("locations", "readwrite");

  return new Promise((resolve, reject) => {
    const payload = {
      location_id: locationData.location_id ? Number(locationData.location_id) : undefined,
      user_id: Number(locationData.user_id),
      location: locationData.location.trim(),
      description: locationData.description ? locationData.description.trim() : "",
      latitude: Number(locationData.latitude),
      longitude: Number(locationData.longitude),
      image_path: locationData.image_path || "",
      created_at: locationData.created_at || new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    let req;

    if (payload.location_id) {
      req = store.put(payload);
    } else {
      delete payload.location_id;
      req = store.add(payload);
    }

    req.onsuccess = function () {
      resolve("Location saved successfully.");
    };

    req.onerror = function () {
      reject("Failed to save location.");
    };
  });
}

async function getLocationsByUser(userId) {
  const store = await getObjectStore("locations", "readonly");

  return new Promise((resolve, reject) => {
    const index = store.index("user_id");
    const req = index.getAll(Number(userId));

    req.onsuccess = function () {
      const locations = req.result || [];
      locations.sort((a, b) => (b.location_id || 0) - (a.location_id || 0));
      resolve(locations);
    };

    req.onerror = function () {
      reject("Failed to load locations.");
    };
  });
}

async function getLocationById(id) {
  const store = await getObjectStore("locations", "readonly");

  return new Promise((resolve, reject) => {
    const req = store.get(Number(id));

    req.onsuccess = function () {
      resolve(req.result || null);
    };

    req.onerror = function () {
      reject("Failed to load location.");
    };
  });
}

async function deleteLocation(id) {
  const store = await getObjectStore("locations", "readwrite");

  return new Promise((resolve, reject) => {
    const req = store.delete(Number(id));

    req.onsuccess = function () {
      resolve("Location deleted successfully.");
    };

    req.onerror = function () {
      reject("Failed to delete location.");
    };
  });
}