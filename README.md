# 📱 Activity 24 - GIS Mobile Application (Cordova)

## 📌 Project Overview

This is a Cordova-based mobile application that implements a GIS system with the following features:

* User Registration (no email required)
* Login and Logout
* User Profile (with image update)
* CRUD operations for Locations (with image)
* IndexedDB database (offline storage)
* Leaflet Map integration
* Geolocation (current location)
* Route navigation
* Nearby POIs (schools, hospitals, hotels)
* Camera / Image upload support

---

## 🛠️ Technologies Used

* Apache Cordova
* IndexedDB
* JavaScript / HTML / CSS
* Leaflet.js (Map)
* Cordova Plugins:

  * Geolocation
  * Camera
  * File

---

## 📂 Project Structure

```
activity24mobile/
├── www/        # Main Cordova app
├── docs/       # Published web version (GitHub Pages)
├── config.xml
├── package.json
```

---

## 🚀 How to Run the App (Mobile - APK Build)

### 1️⃣ Install Requirements

Make sure you have installed:

* Node.js
* Java JDK (17+)
* Android Studio / SDK
* Cordova

Install Cordova globally:
```bash
npm install -g cordova
```

---

### 2️⃣ Clone the Repository

```bash
git clone https://github.com/HexAllain-Guirigay-NMSC/Act24.git
cd Act24
```

---

### 3️⃣ Install Dependencies

```bash
npm install
```

---

### 4️⃣ Add Android Platform

```bash
cordova platform add android
```

---

### 5️⃣ Build APK

```bash
cordova build android
```

---

### 6️⃣ Locate APK File

After build, the APK can be found at:

```
platforms/android/app/build/outputs/apk/debug/app-debug.apk
```

---

## 🌐 Run in Browser (Published Version)

You can access the live demo here:

👉 **https://hexallain-guirigay-nmsc.github.io/Act24/**

Note:

* Camera features may not work fully in browser
* File storage behaves differently than mobile

---

## 📱 Features Demonstrated

* ✔ CRUD with Image (Locations)
* ✔ IndexedDB usage
* ✔ User Profile Management
* ✔ Map + Routing + Geolocation
* ✔ Mobile Camera Integration

---

## ⚠️ Notes

* The APK version is the full mobile implementation
* The GitHub Pages version is for demonstration only
* Some plugins (Camera/File) are limited in browser

---

## 👨‍💻 Author

* Hex Allain J. Guirigay

---

## 📎 Submission Includes

* GitHub Repository
* Published Page Link
* APK File
