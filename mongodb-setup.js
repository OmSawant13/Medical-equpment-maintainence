// MongoDB Setup Script for MedCare Scheduler
// This script sets up the database schema and initial data

const { MongoClient } = require('mongodb');

// MongoDB connection string - replace with your actual connection string
const MONGODB_URI = 'mongodb://localhost:27017/medcare-scheduler';
const DB_NAME = 'medcare-scheduler';

// Database collections schema
const COLLECTIONS = {
    EQUIPMENT: 'equipment',
    MAINTENANCE: 'maintenance',
    TECHNICIANS: 'technicians',
    USERS: 'users',
    NOTIFICATIONS: 'notifications'
};

// Equipment schema
const equipmentSchema = {
    name: String,
    model: String,
    serialNumber: String,
    department: String,
    purchaseDate: Date,
    lastMaintenanceDate: Date,
    maintenanceInterval: Number, // in days
    criticalityScore: Number, // 1-10
    conditionStatus: String, // 'Excellent', 'Fair', 'Poor'
    usageFrequency: Number, // times per day
    location: String,
    vendor: String,
    warrantyExpiry: Date,
    createdAt: Date,
    updatedAt: Date,
    createdBy: String, // user ID
    isActive: Boolean
};

// Maintenance schema
const maintenanceSchema = {
    equipmentId: String,
    equipmentName: String,
    technicianId: String,
    technicianName: String,
    scheduledDate: Date,
    dueDate: Date,
    completedDate: Date,
    priority: String, // 'urgent', 'scheduled', 'routine'
    status: String, // 'pending', 'in-progress', 'completed', 'cancelled'
    maintenanceType: String, // 'preventive', 'corrective', 'emergency'
    description: String,
    notes: String,
    partsUsed: Array,
    cost: Number,
    createdAt: Date,
    updatedAt: Date,
    createdBy: String
};

// Technician schema
const technicianSchema = {
    name: String,
    email: String,
    phone: String,
    specialization: String,
    experience: Number, // years
    skills: Array,
    availability: String, // 'available', 'busy', 'unavailable'
    currentTasks: Array,
    rating: Number,
    createdAt: Date,
    updatedAt: Date,
    isActive: Boolean
};

// User schema
const userSchema = {
    uid: String, // Firebase UID
    email: String,
    displayName: String,
    photoURL: String,
    role: String, // 'admin', 'technician', 'manager'
    department: String,
    permissions: Array,
    createdAt: Date,
    lastLogin: Date,
    isActive: Boolean
};

// Notification schema
const notificationSchema = {
    userId: String,
    title: String,
    message: String,
    type: String, // 'maintenance', 'urgent', 'reminder', 'system'
    priority: String, // 'high', 'medium', 'low'
    isRead: Boolean,
    equipmentId: String,
    maintenanceId: String,
    createdAt: Date,
    readAt: Date
};

// Sample data
const sampleEquipment = [{
        name: "Ventilator - ICU-1",
        model: "Drager Evita V300",
        serialNumber: "DRG-EV300-001",
        department: "ICU",
        purchaseDate: new Date("2022-01-15"),
        lastMaintenanceDate: new Date("2024-01-15"),
        maintenanceInterval: 90,
        criticalityScore: 10,
        conditionStatus: "Excellent",
        usageFrequency: 24,
        location: "ICU Room 1",
        vendor: "Drager Medical",
        warrantyExpiry: new Date("2025-01-15"),
        createdAt: new Date(),
        updatedAt: new Date(),
        createdBy: "admin",
        isActive: true
    },
    {
        name: "X-Ray Machine",
        model: "Siemens Mobilett Mira Max",
        serialNumber: "SIE-MMM-002",
        department: "Radiology",
        purchaseDate: new Date("2021-06-20"),
        lastMaintenanceDate: new Date("2024-01-10"),
        maintenanceInterval: 180,
        criticalityScore: 8,
        conditionStatus: "Fair",
        usageFrequency: 12,
        location: "Radiology Room 2",
        vendor: "Siemens Healthineers",
        warrantyExpiry: new Date("2024-06-20"),
        createdAt: new Date(),
        updatedAt: new Date(),
        createdBy: "admin",
        isActive: true
    },
    {
        name: "ECG Machine",
        model: "GE MAC 5500 HD",
        serialNumber: "GE-MAC5500-003",
        department: "Cardiology",
        purchaseDate: new Date("2023-03-10"),
        lastMaintenanceDate: new Date("2024-01-05"),
        maintenanceInterval: 120,
        criticalityScore: 7,
        conditionStatus: "Excellent",
        usageFrequency: 8,
        location: "Cardiology Lab",
        vendor: "GE Healthcare",
        warrantyExpiry: new Date("2026-03-10"),
        createdAt: new Date(),
        updatedAt: new Date(),
        createdBy: "admin",
        isActive: true
    }
];

const sampleTechnicians = [{
        name: "John Smith",
        email: "john.smith@hospital.com",
        phone: "+1-555-0123",
        specialization: "ICU Equipment",
        experience: 8,
        skills: ["Ventilators", "Monitors", "Defibrillators"],
        availability: "available",
        currentTasks: [],
        rating: 4.8,
        createdAt: new Date(),
        updatedAt: new Date(),
        isActive: true
    },
    {
        name: "Sarah Johnson",
        email: "sarah.johnson@hospital.com",
        phone: "+1-555-0124",
        specialization: "Radiology Equipment",
        experience: 12,
        skills: ["X-Ray Machines", "CT Scanners", "MRI Machines"],
        availability: "available",
        currentTasks: [],
        rating: 4.9,
        createdAt: new Date(),
        updatedAt: new Date(),
        isActive: true
    },
    {
        name: "Mike Wilson",
        email: "mike.wilson@hospital.com",
        phone: "+1-555-0125",
        specialization: "General",
        experience: 15,
        skills: ["General Equipment", "Preventive Maintenance", "Emergency Repairs"],
        availability: "available",
        currentTasks: [],
        rating: 4.7,
        createdAt: new Date(),
        updatedAt: new Date(),
        isActive: true
    }
];

// Database setup function
async function setupDatabase() {
    let client;

    try {
        console.log('Connecting to MongoDB...');
        client = new MongoClient(MONGODB_URI);
        await client.connect();

        const db = client.db(DB_NAME);
        console.log(`Connected to database: ${DB_NAME}`);

        // Create collections with validation
        await createCollections(db);

        // Insert sample data
        await insertSampleData(db);

        // Create indexes for better performance
        await createIndexes(db);

        console.log('Database setup completed successfully!');

    } catch (error) {
        console.error('Error setting up database:', error);
        throw error;
    } finally {
        if (client) {
            await client.close();
        }
    }
}

// Create collections with validation
async function createCollections(db) {
    console.log('Creating collections...');

    // Equipment collection
    await db.createCollection(COLLECTIONS.EQUIPMENT, {
        validator: {
            $jsonSchema: {
                bsonType: "object",
                required: ["name", "model", "serialNumber", "department", "criticalityScore"],
                properties: {
                    name: { bsonType: "string" },
                    model: { bsonType: "string" },
                    serialNumber: { bsonType: "string" },
                    department: { bsonType: "string" },
                    criticalityScore: { bsonType: "int", minimum: 1, maximum: 10 },
                    conditionStatus: {
                        bsonType: "string",
                        enum: ["Excellent", "Fair", "Poor"]
                    }
                }
            }
        }
    });

    // Maintenance collection
    await db.createCollection(COLLECTIONS.MAINTENANCE, {
        validator: {
            $jsonSchema: {
                bsonType: "object",
                required: ["equipmentId", "priority", "status"],
                properties: {
                    priority: {
                        bsonType: "string",
                        enum: ["urgent", "scheduled", "routine"]
                    },
                    status: {
                        bsonType: "string",
                        enum: ["pending", "in-progress", "completed", "cancelled"]
                    }
                }
            }
        }
    });

    // Technicians collection
    await db.createCollection(COLLECTIONS.TECHNICIANS, {
        validator: {
            $jsonSchema: {
                bsonType: "object",
                required: ["name", "email", "specialization"],
                properties: {
                    email: { bsonType: "string", pattern: "^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}$" },
                    specialization: { bsonType: "string" },
                    experience: { bsonType: "int", minimum: 0 }
                }
            }
        }
    });

    // Users collection
    await db.createCollection(COLLECTIONS.USERS);

    // Notifications collection
    await db.createCollection(COLLECTIONS.NOTIFICATIONS);

    console.log('Collections created successfully!');
}

// Insert sample data
async function insertSampleData(db) {
    console.log('Inserting sample data...');

    // Insert sample equipment
    if (await db.collection(COLLECTIONS.EQUIPMENT).countDocuments() === 0) {
        await db.collection(COLLECTIONS.EQUIPMENT).insertMany(sampleEquipment);
        console.log('Sample equipment data inserted');
    }

    // Insert sample technicians
    if (await db.collection(COLLECTIONS.TECHNICIANS).countDocuments() === 0) {
        await db.collection(COLLECTIONS.TECHNICIANS).insertMany(sampleTechnicians);
        console.log('Sample technician data inserted');
    }

    console.log('Sample data insertion completed!');
}

// Create indexes for better performance
async function createIndexes(db) {
    console.log('Creating indexes...');

    // Equipment indexes
    await db.collection(COLLECTIONS.EQUIPMENT).createIndex({ "serialNumber": 1 }, { unique: true });
    await db.collection(COLLECTIONS.EQUIPMENT).createIndex({ "department": 1 });
    await db.collection(COLLECTIONS.EQUIPMENT).createIndex({ "criticalityScore": -1 });
    await db.collection(COLLECTIONS.EQUIPMENT).createIndex({ "lastMaintenanceDate": 1 });

    // Maintenance indexes
    await db.collection(COLLECTIONS.MAINTENANCE).createIndex({ "equipmentId": 1 });
    await db.collection(COLLECTIONS.MAINTENANCE).createIndex({ "technicianId": 1 });
    await db.collection(COLLECTIONS.MAINTENANCE).createIndex({ "dueDate": 1 });
    await db.collection(COLLECTIONS.MAINTENANCE).createIndex({ "priority": 1, "status": 1 });

    // Technician indexes
    await db.collection(COLLECTIONS.TECHNICIANS).createIndex({ "email": 1 }, { unique: true });
    await db.collection(COLLECTIONS.TECHNICIANS).createIndex({ "specialization": 1 });
    await db.collection(COLLECTIONS.TECHNICIANS).createIndex({ "availability": 1 });

    // User indexes
    await db.collection(COLLECTIONS.USERS).createIndex({ "uid": 1 }, { unique: true });
    await db.collection(COLLECTIONS.USERS).createIndex({ "role": 1 });

    // Notification indexes
    await db.collection(COLLECTIONS.NOTIFICATIONS).createIndex({ "userId": 1 });
    await db.collection(COLLECTIONS.NOTIFICATIONS).createIndex({ "isRead": 1 });
    await db.collection(COLLECTIONS.NOTIFICATIONS).createIndex({ "createdAt": -1 });

    console.log('Indexes created successfully!');
}

// Priority calculation algorithm
function calculateMaintenancePriority(equipment) {
    const today = new Date();
    const lastMaintenance = new Date(equipment.lastMaintenanceDate);
    const nextMaintenance = new Date(lastMaintenance);
    nextMaintenance.setDate(nextMaintenance.getDate() + equipment.maintenanceInterval);

    const daysUntilMaintenance = Math.ceil((nextMaintenance - today) / (1000 * 60 * 60 * 24));

    // Calculate priority score based on multiple factors
    let priorityScore = 0;

    // Days until maintenance (higher score for overdue)
    if (daysUntilMaintenance <= 0) {
        priorityScore += 100; // Overdue
    } else if (daysUntilMaintenance <= 7) {
        priorityScore += 80; // Due within a week
    } else if (daysUntilMaintenance <= 30) {
        priorityScore += 60; // Due within a month
    }

    // Criticality score (1-10)
    priorityScore += equipment.criticalityScore * 5;

    // Condition status
    if (equipment.conditionStatus === 'Poor') {
        priorityScore += 30;
    } else if (equipment.conditionStatus === 'Fair') {
        priorityScore += 15;
    }

    // Usage frequency (higher usage = higher priority)
    priorityScore += Math.min(equipment.usageFrequency * 2, 20);

    // Determine priority level
    if (priorityScore >= 100) {
        return 'urgent';
    } else if (priorityScore >= 70) {
        return 'scheduled';
    } else {
        return 'routine';
    }
}

// Export functions for use in other modules
module.exports = {
    setupDatabase,
    calculateMaintenancePriority,
    COLLECTIONS,
    equipmentSchema,
    maintenanceSchema,
    technicianSchema,
    userSchema,
    notificationSchema
};

// Run setup if this file is executed directly
if (require.main === module) {
    setupDatabase()
        .then(() => {
            console.log('Database setup completed successfully!');
            process.exit(0);
        })
        .catch((error) => {
            console.error('Database setup failed:', error);
            process.exit(1);
        });
}