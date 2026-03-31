const DB_NAME = "activity24_gis_db";
const DB_VERSION = 1;

let dbInstance = null;

function openDB() {
  return new Promise((resolve, reject) => {
    if (dbInstance) {
      resolve(dbInstance);
      return;
    }

    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = function (event) {
      const db = event.target.result;

      if (!db.objectStoreNames.contains("users")) {
        const userStore = db.createObjectStore("users", {
          keyPath: "user_id",
          autoIncrement: true,
        });
        userStore.createIndex("username", "username", { unique: true });
      }

      if (!db.objectStoreNames.contains("locations")) {
        const locationStore = db.createObjectStore("locations", {
          keyPath: "location_id",
          autoIncrement: true,
        });

        locationStore.createIndex("user_id", "user_id", { unique: false });
        locationStore.createIndex("latitude", "latitude", { unique: false });
        locationStore.createIndex("longitude", "longitude", { unique: false });
      }
    };

    request.onsuccess = function (event) {
      dbInstance = event.target.result;
      resolve(dbInstance);
    };

    request.onerror = function () {
      reject(request.error);
    };
  });
}

async function getObjectStore(storeName, mode = "readonly") {
  const db = await openDB();
  return db.transaction(storeName, mode).objectStore(storeName);
}

function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    if (!file) {
      resolve("");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject("Failed to read file.");
    reader.readAsDataURL(file);
  });
}

function showImagePreview(imgEl, src) {
  if (src) {
    imgEl.src = src;
    imgEl.style.display = "block";
  } else {
    imgEl.removeAttribute("src");
    imgEl.style.display = "none";
  }
}