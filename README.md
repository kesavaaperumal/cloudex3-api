# Smart Hostel Management System

A modern web-based hostel management system with Firebase backend integration.

## Features

- **Student Management**: Add, edit, and delete student records
- **Room Management**: Track room availability and assignments
- **Payment Tracking**: Record and manage rent payments
- **Maintenance Requests**: Submit and track maintenance issues
- **Dashboard Analytics**: Real-time statistics and reports
- **Responsive Design**: Works on desktop and mobile devices

## Firebase Integration

This application uses Firebase Firestore as the backend database. The integration includes:

### Collections Structure

1. **students** - Student information
   - name, room, contact, status, email, checkIn, createdAt

2. **rooms** - Room information
   - number, type, rent, status, student, createdAt

3. **payments** - Payment records
   - student, room, amount, date, status, method, createdAt

4. **maintenance** - Maintenance requests
   - room, issue, description, priority, status, date, createdAt

### Setup Instructions

1. **Firebase Project Setup**:
   - Create a Firebase project at [Firebase Console](https://console.firebase.google.com/)
   - Enable Firestore Database
   - Set up security rules for your collections

2. **Configuration**:
   - The Firebase configuration is already set up in `firebase-config.js`
   - Update the configuration with your own Firebase project details if needed

3. **Security Rules** (for Firestore):
   ```javascript
   rules_version = '2';
   service cloud.firestore {
     match /databases/{database}/documents {
       match /{document=**} {
         allow read, write: if true; // For development - make more restrictive for production
       }
     }
   }
   ```

## Getting Started

1. **Clone or download the project files**
2. **Start a local server:**
   - Double-click `start-server.bat` OR
   - Run: `python -m http.server 8000`
3. **Setup demo data (optional):**
   - Open: http://localhost:8000/setup-demo-data.html
   - Click "Setup Demo Data" to add sample students and data
4. **Access the login page:**
   - Open: http://localhost:8000/login.html

## Login Credentials

### Admin Login
- **Username:** admin
- **Password:** admin123
- **Access:** Full hostel management system

### Student Login
After setting up demo data, you can use any of these:
- **Student ID:** Rahul Kumar | **Password:** 123456
- **Student ID:** Priya Singh | **Password:** 123456
- **Student ID:** Amit Patel | **Password:** 123456
- **Student ID:** Sneha Sharma | **Password:** 123456
- **Student ID:** Vikash Gupta | **Password:** 123456

**Note:** Students can also login using their full name as Student ID.

The application will automatically:
- Connect to Firebase Firestore
- Load existing data from the database
- Display real-time statistics on the dashboard
- Allow you to add, edit, and delete records

## Usage

### Adding Students
1. Click "Add New Student" button
2. Fill in the student details
3. Submit the form
4. The student will be saved to Firebase and displayed in the table

### Managing Rooms
1. Navigate to the "Rooms" section
2. View all rooms with their current status
3. Add new rooms using the "Add New Room" button
4. Edit or delete existing rooms

### Recording Payments
1. Go to the "Payments" section
2. Click "Record Payment" to add new payment entries
3. Select the student and enter payment details
4. Payments are automatically saved to Firebase

### Maintenance Requests
1. Navigate to "Maintenance" section
2. Submit new maintenance requests
3. Track the status of existing requests
4. All requests are stored in Firebase

## Technical Details

### Frontend Technologies
- HTML5, CSS3, JavaScript (ES6+)
- Font Awesome for icons
- Google Fonts (Poppins)

### Backend Technologies
- Firebase Firestore (NoSQL database)
- Firebase SDK v12.0.0

### Key Features
- Real-time data synchronization
- Offline capability (with Firebase caching)
- Automatic data validation
- Error handling and user notifications
- Responsive design for all devices

## File Structure

```
hostel-management-system/
├── index.html          # Main HTML file
├── styles.css          # CSS styles
├── script.js           # Main JavaScript file
├── firebase-config.js  # Firebase configuration
└── README.md          # This file
```

## Browser Compatibility

- Chrome (recommended)
- Firefox
- Safari
- Edge

## Development Notes

- The application uses ES6 modules for Firebase integration
- All database operations are asynchronous
- Error handling is implemented for all Firebase operations
- The dashboard updates automatically when data changes

## Security Considerations

For production use, consider:
- Implementing proper Firebase security rules
- Adding user authentication
- Restricting access based on user roles
- Implementing data validation on the server side
- Using environment variables for sensitive configuration

## Support

If you encounter any issues:
1. Check the browser console for error messages
2. Verify your Firebase configuration
3. Ensure you have an active internet connection
4. Check that your Firebase project has Firestore enabled

## License

This project is open source and available under the MIT License. 