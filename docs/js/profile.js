async function updateProfile(userId, fullname, username, password, pictureBase64) {
  const store = await getObjectStore("users", "readwrite");

  return new Promise((resolve, reject) => {
    const index = store.index("username");
    const usernameReq = index.get(username.trim());

    usernameReq.onsuccess = function () {
      const existingUser = usernameReq.result;

      if (existingUser && existingUser.user_id !== userId) {
        reject("Username is already used by another account.");
        return;
      }

      const getReq = store.get(Number(userId));

      getReq.onsuccess = function () {
        const user = getReq.result;

        if (!user) {
          reject("User not found.");
          return;
        }

        user.fullname = fullname.trim();
        user.username = username.trim();
        user.password = password;
        user.profile_image = pictureBase64 || user.profile_image || "";
        user.updated_at = new Date().toISOString();

        const putReq = store.put(user);

        putReq.onsuccess = function () {
          localStorage.setItem("currentUser", JSON.stringify(user));
          resolve("Profile updated successfully.");
        };

        putReq.onerror = function () {
          reject("Failed to update profile.");
        };
      };

      getReq.onerror = function () {
        reject("Failed to load user.");
      };
    };

    usernameReq.onerror = function () {
      reject("Failed to validate username.");
    };
  });
}

async function deleteProfile(userId) {
  const userStore = await getObjectStore("users", "readwrite");
  const locationStore = await getObjectStore("locations", "readwrite");

  return new Promise((resolve, reject) => {
    const locationIndex = locationStore.index("user_id");
    const getLocationsReq = locationIndex.getAll(Number(userId));

    getLocationsReq.onsuccess = function () {
      const locations = getLocationsReq.result || [];

      const deleteUserReq = userStore.delete(Number(userId));

      deleteUserReq.onsuccess = function () {
        if (!locations.length) {
          localStorage.removeItem("currentUser");
          resolve("Profile deleted successfully.");
          return;
        }

        let completed = 0;
        let failed = false;

        locations.forEach((loc) => {
          const delReq = locationStore.delete(Number(loc.location_id));

          delReq.onsuccess = function () {
            completed++;
            if (completed === locations.length && !failed) {
              localStorage.removeItem("currentUser");
              resolve("Profile and related locations deleted successfully.");
            }
          };

          delReq.onerror = function () {
            if (!failed) {
              failed = true;
              reject("Failed to delete related locations.");
            }
          };
        });
      };

      deleteUserReq.onerror = function () {
        reject("Failed to delete user profile.");
      };
    };

    getLocationsReq.onerror = function () {
      reject("Failed to load related locations.");
    };
  });
}