async function registerUser(fullname, username, password, pictureBase64) {
  const store = await getObjectStore("users", "readwrite");

  return new Promise((resolve, reject) => {
    const index = store.index("username");
    const req = index.get(username.trim());

    req.onsuccess = function () {
      if (req.result) {
        reject("Username already exists.");
        return;
      }

      const user = {
        fullname: fullname.trim(),
        username: username.trim(),
        password: password,
        profile_image: pictureBase64 || "",
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };

      const addReq = store.add(user);

      addReq.onsuccess = function () {
        resolve("User registered successfully.");
      };

      addReq.onerror = function () {
        reject("Failed to register user.");
      };
    };

    req.onerror = function () {
      reject("Error checking username.");
    };
  });
}

async function loginUser(username, password) {
  const store = await getObjectStore("users", "readonly");

  return new Promise((resolve, reject) => {
    const index = store.index("username");
    const req = index.get(username.trim());

    req.onsuccess = function () {
      const user = req.result;

      if (!user || user.password !== password) {
        reject("Invalid username or password.");
        return;
      }

      localStorage.setItem("currentUser", JSON.stringify(user));
      resolve("Login successful.");
    };

    req.onerror = function () {
      reject("Login failed.");
    };
  });
}

async function getCurrentUser() {
  const user = localStorage.getItem("currentUser");
  return user ? JSON.parse(user) : null;
}

function logoutUser() {
  localStorage.removeItem("currentUser");
}