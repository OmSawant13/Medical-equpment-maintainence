# MedCare Scheduler - Smart Medical Equipment Maintenance System

🏥 **A comprehensive web application for managing medical equipment maintenance in hospitals and clinics.**

## 🚀 Features

### Core Functionality
- **Equipment Management**: Register and track all medical equipment
- **Predictive Maintenance**: AI-powered scheduling based on usage patterns
- **Priority Algorithm**: Automatic task prioritization using criticality scores
- **Real-time Notifications**: Firebase Cloud Messaging integration
- **Technician Management**: Assign and track maintenance staff
- **Dashboard Analytics**: Comprehensive equipment health overview

### Key Capabilities
- ✅ **Google Sign-in Authentication** with Firebase
- ✅ **MongoDB Database** for scalable data storage
- ✅ **Responsive Design** for mobile and desktop
- ✅ **Real-time Updates** with Firebase Firestore
- ✅ **Priority-based Scheduling** algorithm
- ✅ **Equipment Health Monitoring**
- ✅ **Technician Workload Management**

## 🛠️ Technology Stack

### Frontend
- **HTML5** - Semantic markup
- **CSS3** - Modern styling with Flexbox/Grid
- **JavaScript ES6+** - Modern JavaScript features
- **Font Awesome** - Icons
- **Google Fonts** - Typography

### Backend & Database
- **Firebase Authentication** - Google Sign-in
- **Firebase Firestore** - Real-time database
- **MongoDB** - Primary database for complex queries
- **Node.js** - Server-side setup scripts

### APIs & Services
- **Firebase SDK v10** - Authentication and Firestore
- **MongoDB Driver** - Database operations
- **Firebase Cloud Messaging** - Push notifications

## 📋 Prerequisites

Before running the application, ensure you have:

1. **Node.js** (v16 or higher)
2. **MongoDB** (local installation or MongoDB Atlas)
3. **Firebase Project** with Authentication and Firestore enabled
4. **Google Cloud Console** project for OAuth

## 🚀 Quick Start

### 1. Clone and Setup
```bash
# Navigate to project directory
cd /Users/omsawant/Desktop/Kinjal2

# Install dependencies
npm install
```

### 2. Firebase Configuration
1. Create a Firebase project at [Firebase Console](https://console.firebase.google.com)
2. Enable Authentication with Google provider
3. Enable Firestore Database
4. Update the Firebase configuration in `index.html`:
```javascript
const firebaseConfig = {
    apiKey: "YOUR_API_KEY",
    authDomain: "YOUR_PROJECT.firebaseapp.com",
    databaseURL: "https://YOUR_PROJECT.firebasedatabase.app",
    projectId: "YOUR_PROJECT_ID",
    storageBucket: "YOUR_PROJECT.appspot.com",
    messagingSenderId: "YOUR_SENDER_ID",
    appId: "YOUR_APP_ID"
};
```

### 3. MongoDB Setup
```bash
# Start MongoDB (if running locally)
mongod

# Setup database schema and sample data
npm run setup-db
```

### 4. Run the Application
```bash
# Start development server
npm run dev

# Or use the start script
npm start
```

The application will be available at `http://localhost:3000`

## 📊 Database Schema

### Equipment Collection
```javascript
{
    name: String,
    model: String,
    serialNumber: String,
    department: String,
    purchaseDate: Date,
    lastMaintenanceDate: Date,
    maintenanceInterval: Number, // days
    criticalityScore: Number, // 1-10
    conditionStatus: String, // 'Excellent', 'Fair', 'Poor'
    usageFrequency: Number,
    location: String,
    vendor: String,
    warrantyExpiry: Date
}
```

### Maintenance Collection
```javascript
{
    equipmentId: String,
    equipmentName: String,
    technicianId: String,
    scheduledDate: Date,
    dueDate: Date,
    priority: String, // 'urgent', 'scheduled', 'routine'
    status: String, // 'pending', 'in-progress', 'completed'
    maintenanceType: String,
    description: String,
    cost: Number
}
```

### Technician Collection
```javascript
{
    name: String,
    email: String,
    phone: String,
    specialization: String,
    experience: Number, // years
    skills: Array,
    availability: String,
    rating: Number
}
```

## 🧠 Priority Algorithm

The system uses a sophisticated priority calculation algorithm:

```javascript
function calculatePriority(equipment) {
    let priorityScore = 0;
    
    // Days until maintenance
    if (daysUntilMaintenance <= 0) priorityScore += 100;
    else if (daysUntilMaintenance <= 7) priorityScore += 80;
    
    // Criticality score (1-10)
    priorityScore += equipment.criticalityScore * 5;
    
    // Condition status
    if (equipment.conditionStatus === 'Poor') priorityScore += 30;
    
    // Usage frequency
    priorityScore += Math.min(equipment.usageFrequency * 2, 20);
    
    return priorityScore >= 100 ? 'urgent' : 
           priorityScore >= 70 ? 'scheduled' : 'routine';
}
```

## 📱 User Interface

### Dashboard
- **Equipment Overview**: Total equipment count and status
- **Urgent Maintenance**: Critical tasks requiring immediate attention
- **Scheduled Maintenance**: Upcoming maintenance tasks
- **Completed Tasks**: Monthly completion statistics

### Equipment Management
- **Add/Edit Equipment**: Comprehensive equipment registration
- **Department Filtering**: Organize by ICU, Radiology, Emergency, etc.
- **Condition Tracking**: Monitor equipment health status
- **Maintenance History**: Complete service records

### Maintenance Scheduling
- **Priority-based Queue**: Automatic task prioritization
- **Technician Assignment**: Skill-based task allocation
- **Status Tracking**: Real-time maintenance progress
- **Filter Options**: View by status, priority, or technician

### Technician Interface
- **Task Assignment**: View assigned maintenance tasks
- **Skill Management**: Track specializations and experience
- **Availability Status**: Update work availability
- **Performance Metrics**: Track completion rates and ratings

## 🔧 Configuration

### Firebase Setup
1. **Authentication**: Enable Google Sign-in provider
2. **Firestore Rules**: Configure security rules
3. **Cloud Messaging**: Setup push notifications
4. **Analytics**: Enable Firebase Analytics

### MongoDB Configuration
```javascript
// Update connection string in mongodb-setup.js
const MONGODB_URI = 'mongodb://localhost:27017/medcare-scheduler';
```

## 🚀 Deployment

### Production Setup
1. **Firebase Hosting**: Deploy to Firebase Hosting
2. **MongoDB Atlas**: Use cloud MongoDB instance
3. **Environment Variables**: Configure production settings
4. **SSL Certificate**: Enable HTTPS

### Docker Deployment
```dockerfile
FROM node:16-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
EXPOSE 3000
CMD ["npm", "start"]
```

## 📈 Performance Optimization

- **Database Indexing**: Optimized queries with proper indexes
- **Caching Strategy**: Firebase caching for real-time updates
- **Lazy Loading**: Progressive loading of equipment data
- **Image Optimization**: Compressed equipment images
- **CDN Integration**: Fast content delivery

## 🔒 Security Features

- **Authentication**: Firebase Google Sign-in
- **Authorization**: Role-based access control
- **Data Validation**: Input sanitization and validation
- **HTTPS**: Secure data transmission
- **Database Security**: MongoDB access controls

## 🧪 Testing

### Manual Testing
1. **Authentication Flow**: Test Google Sign-in
2. **Equipment CRUD**: Add, edit, delete equipment
3. **Maintenance Scheduling**: Create and complete tasks
4. **Priority Algorithm**: Verify task prioritization
5. **Responsive Design**: Test on mobile devices

### Automated Testing
```bash
# Run tests (when implemented)
npm test

# Run linting
npm run lint
```

## 📊 Analytics & Reporting

- **Equipment Health**: Track equipment condition trends
- **Maintenance Costs**: Monitor service expenses
- **Technician Performance**: Analyze completion rates
- **Predictive Insights**: Forecast maintenance needs
- **Department Analytics**: Department-wise equipment status

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🆘 Support

For support and questions:
- **Documentation**: Check this README
- **Issues**: Create GitHub issues
- **Email**: support@medcare-scheduler.com

## 🔮 Future Enhancements

- **Mobile App**: Native iOS/Android applications
- **IoT Integration**: Real-time equipment monitoring
- **AI Predictions**: Machine learning for failure prediction
- **Vendor Management**: Service provider integration
- **Compliance Tracking**: Regulatory requirement monitoring
- **Multi-language**: Internationalization support

---

**MedCare Scheduler** - Revolutionizing medical equipment maintenance with smart technology! 🏥✨
