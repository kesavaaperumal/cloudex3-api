# Firebase Connection Troubleshooting Guide

## Quick Start

1. **Start the local server:**
   - Double-click `start-server.bat` OR
   - Open terminal and run: `python -m http.server 8000`

2. **Test Firebase connection:**
   - Open: http://localhost:8000/test-firebase.html
   - This will test your Firebase connection and show detailed logs

3. **Open the main application:**
   - Open: http://localhost:8000

## Common Issues and Solutions

### 1. "Module not found" or CORS errors
**Problem:** ES6 modules don't work with `file://` protocol
**Solution:** Always use a local server (http://localhost:8000)

### 2. Firebase connection fails
**Symptoms:** 
- Console shows Firebase errors
- Data doesn't load
- Forms don't submit

**Solutions:**
1. **Check internet connection**
2. **Verify Firebase configuration:**
   - Open `firebase-config.js`
   - Ensure all config values are correct
   - Check if your Firebase project exists

3. **Check Firestore rules:**
   ```javascript
   rules_version = '2';
   service cloud.firestore {
     match /databases/{database}/documents {
       match /{document=**} {
         allow read, write: if true; // For development only
       }
     }
   }
   ```

4. **Enable Firestore in Firebase Console:**
   - Go to https://console.firebase.google.com/
   - Select your project
   - Go to Firestore Database
   - Click "Create database"

### 3. Data not displaying
**Check:**
1. Open browser console (F12)
2. Look for error messages
3. Check if collections exist in Firebase Console
4. Verify collection names match code (students, rooms, payments, maintenance)

### 4. Forms not working
**Check:**
1. Modal opens correctly
2. Form fields have correct `name` attributes
3. Console shows form submission logs
4. Firebase write permissions are enabled

## Testing Steps

### Step 1: Basic Connection Test
```javascript
// Open browser console and run:
import { db } from './firebase-config.js';
console.log('Database:', db);
```

### Step 2: Manual Data Test
```javascript
// Add test data manually:
import { collection, addDoc } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
import { db } from './firebase-config.js';

addDoc(collection(db, 'students'), {
  name: 'Test Student',
  room: '101',
  contact: '1234567890',
  status: 'active'
}).then(docRef => {
  console.log('Document written with ID: ', docRef.id);
});
```

### Step 3: Read Data Test
```javascript
import { collection, getDocs } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
import { db } from './firebase-config.js';

getDocs(collection(db, 'students')).then(querySnapshot => {
  querySnapshot.forEach(doc => {
    console.log(doc.id, ' => ', doc.data());
  });
});
```

## Firebase Console Setup

1. **Go to Firebase Console:** https://console.firebase.google.com/
2. **Create/Select Project**
3. **Enable Firestore:**
   - Click "Firestore Database"
   - Click "Create database"
   - Choose "Start in test mode" (for development)
   - Select location

4. **Set up Security Rules (for development):**
   ```javascript
   rules_version = '2';
   service cloud.firestore {
     match /databases/{database}/documents {
       match /{document=**} {
         allow read, write: if true;
       }
     }
   }
   ```

5. **Get Configuration:**
   - Go to Project Settings (gear icon)
   - Scroll to "Your apps"
   - Click "Web app" or add new web app
   - Copy the config object to `firebase-config.js`

## Browser Requirements

- **Chrome:** ✅ Recommended
- **Firefox:** ✅ Works
- **Safari:** ✅ Works
- **Edge:** ✅ Works
- **Internet Explorer:** ❌ Not supported

## Network Requirements

- **Internet connection required** for Firebase
- **HTTPS/HTTP required** for ES6 modules (not file://)
- **Port 8000** should be available for local server

## Debug Mode

Add this to your browser console for detailed logging:
```javascript
localStorage.setItem('debug', 'true');
location.reload();
```

## Getting Help

1. **Check browser console** for error messages
2. **Use the test page:** http://localhost:8000/test-firebase.html
3. **Check Firebase Console** for data and rules
4. **Verify network connectivity**

## Production Deployment

For production deployment:
1. **Update Firebase security rules**
2. **Add authentication**
3. **Use environment variables for config**
4. **Enable HTTPS**
5. **Add proper error handling**