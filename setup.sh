#!/bin/bash

# MedCare Scheduler Setup Script
# This script sets up the development environment for the MedCare Scheduler project

echo "🏥 MedCare Scheduler - Setup Script"
echo "=================================="

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js (v16 or higher) first."
    echo "   Visit: https://nodejs.org/"
    exit 1
fi

# Check Node.js version
NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -lt 16 ]; then
    echo "❌ Node.js version 16 or higher is required. Current version: $(node -v)"
    exit 1
fi

echo "✅ Node.js $(node -v) detected"

# Check if MongoDB is installed
if ! command -v mongod &> /dev/null; then
    echo "⚠️  MongoDB is not installed. Please install MongoDB first."
    echo "   Visit: https://www.mongodb.com/try/download/community"
    echo "   Or use MongoDB Atlas: https://www.mongodb.com/atlas"
    echo ""
    echo "   For macOS with Homebrew:"
    echo "   brew tap mongodb/brew"
    echo "   brew install mongodb-community"
    echo ""
    echo "   For Ubuntu/Debian:"
    echo "   wget -qO - https://www.mongodb.org/static/pgp/server-6.0.asc | sudo apt-key add -"
    echo "   echo 'deb [ arch=amd64,arm64 ] https://repo.mongodb.org/apt/ubuntu focal/mongodb-org/6.0 multiverse' | sudo tee /etc/apt/sources.list.d/mongodb-org-6.0.list"
    echo "   sudo apt-get update"
    echo "   sudo apt-get install -y mongodb-org"
    echo ""
    echo "   Continuing setup without MongoDB..."
else
    echo "✅ MongoDB detected"
    
    # Check if MongoDB is running
    if ! pgrep -x "mongod" > /dev/null; then
        echo "🔄 Starting MongoDB..."
        if command -v brew &> /dev/null; then
            # macOS with Homebrew
            brew services start mongodb/brew/mongodb-community
        else
            # Linux
            sudo systemctl start mongod
        fi
        sleep 3
    fi
    
    echo "✅ MongoDB is running"
fi

# Install dependencies
echo ""
echo "📦 Installing dependencies..."
npm install

if [ $? -ne 0 ]; then
    echo "❌ Failed to install dependencies"
    exit 1
fi

echo "✅ Dependencies installed successfully"

# Create necessary directories
echo ""
echo "📁 Creating directories..."
mkdir -p icons
mkdir -p screenshots
mkdir -p logs

echo "✅ Directories created"

# Setup MongoDB database (if MongoDB is available)
if command -v mongod &> /dev/null; then
    echo ""
    echo "🗄️  Setting up MongoDB database..."
    node mongodb-setup.js
    
    if [ $? -eq 0 ]; then
        echo "✅ MongoDB database setup completed"
    else
        echo "⚠️  MongoDB database setup failed, but continuing..."
    fi
else
    echo ""
    echo "⚠️  Skipping MongoDB setup (MongoDB not available)"
fi

# Create environment file
echo ""
echo "⚙️  Creating environment configuration..."
cat > .env << EOF
# MedCare Scheduler Environment Configuration

# Firebase Configuration
FIREBASE_API_KEY=AIzaSyBZbQlMcvo7d0_kQOZ2bPn60gYuCJMvZTY
FIREBASE_AUTH_DOMAIN=medical-e06d3.firebaseapp.com
FIREBASE_DATABASE_URL=https://medical-e06d3-default-rtdb.asia-southeast1.firebasedatabase.app
FIREBASE_PROJECT_ID=medical-e06d3
FIREBASE_STORAGE_BUCKET=medical-e06d3.firebasestorage.app
FIREBASE_MESSAGING_SENDER_ID=785379484085
FIREBASE_APP_ID=1:785379484085:web:6318e27043bb35ca1539fc
FIREBASE_MEASUREMENT_ID=G-P9Q8TES36C

# MongoDB Configuration
MONGODB_URI=mongodb://localhost:27017/medcare-scheduler
MONGODB_DB_NAME=medcare-scheduler

# Application Configuration
PORT=3000
NODE_ENV=development
EOF

echo "✅ Environment file created (.env)"

# Create startup script
echo ""
echo "🚀 Creating startup script..."
cat > start.sh << 'EOF'
#!/bin/bash

# MedCare Scheduler Startup Script

echo "🏥 Starting MedCare Scheduler..."

# Check if MongoDB is running
if command -v mongod &> /dev/null && ! pgrep -x "mongod" > /dev/null; then
    echo "🔄 Starting MongoDB..."
    if command -v brew &> /dev/null; then
        brew services start mongodb/brew/mongodb-community
    else
        sudo systemctl start mongod
    fi
    sleep 3
fi

# Start the application
echo "🌐 Starting web server on http://localhost:3000"
npm start
EOF

chmod +x start.sh
echo "✅ Startup script created (start.sh)"

# Create development script
echo ""
echo "🔧 Creating development script..."
cat > dev.sh << 'EOF'
#!/bin/bash

# MedCare Scheduler Development Script

echo "🏥 Starting MedCare Scheduler in development mode..."

# Start MongoDB if not running
if command -v mongod &> /dev/null && ! pgrep -x "mongod" > /dev/null; then
    echo "🔄 Starting MongoDB..."
    if command -v brew &> /dev/null; then
        brew services start mongodb/brew/mongodb-community
    else
        sudo systemctl start mongod
    fi
    sleep 3
fi

# Start the development server
echo "🌐 Starting development server on http://localhost:3000"
npm run dev
EOF

chmod +x dev.sh
echo "✅ Development script created (dev.sh)"

# Create icons directory with placeholder
echo ""
echo "🎨 Setting up icons..."
cat > icons/README.md << 'EOF'
# Icons Directory

This directory should contain the following icon files for the PWA:

- icon-72x72.png
- icon-96x96.png
- icon-128x128.png
- icon-144x144.png
- icon-152x152.png
- icon-192x192.png
- icon-384x384.png
- icon-512x512.png

You can generate these icons using tools like:
- https://realfavicongenerator.net/
- https://www.favicon-generator.org/
- https://favicon.io/

The icons should represent medical equipment or a hospital theme.
EOF

echo "✅ Icons directory setup completed"

# Create screenshots directory with placeholder
echo ""
echo "📸 Setting up screenshots..."
cat > screenshots/README.md << 'EOF'
# Screenshots Directory

This directory should contain screenshots for the PWA manifest:

- desktop-dashboard.png (1280x720) - Admin Dashboard
- mobile-technician.png (375x667) - Technician Mobile Interface

These screenshots will be used in app stores and PWA installations.
EOF

echo "✅ Screenshots directory setup completed"

# Final instructions
echo ""
echo "🎉 MedCare Scheduler Setup Complete!"
echo "===================================="
echo ""
echo "📋 Next Steps:"
echo "1. Update Firebase configuration in index.html with your project details"
echo "2. Configure MongoDB connection string in .env file"
echo "3. Add icon files to the icons/ directory"
echo "4. Add screenshot files to the screenshots/ directory"
echo ""
echo "🚀 To start the application:"
echo "   ./start.sh"
echo ""
echo "🔧 To start in development mode:"
echo "   ./dev.sh"
echo ""
echo "📱 Access the application:"
echo "   - Admin Dashboard: http://localhost:3000"
echo "   - Technician Portal: http://localhost:3000/technician.html"
echo ""
echo "🔐 Authentication:"
echo "   - Sign in with Google (Firebase Authentication required)"
echo "   - Make sure to enable Google Sign-in in Firebase Console"
echo ""
echo "📊 Database:"
echo "   - MongoDB for complex queries and data storage"
echo "   - Firebase Firestore for real-time updates"
echo ""
echo "📚 Documentation:"
echo "   - README.md contains detailed setup instructions"
echo "   - Check package.json for available scripts"
echo ""
echo "🆘 Support:"
echo "   - Check the README.md for troubleshooting"
echo "   - Ensure all prerequisites are installed"
echo ""
echo "Happy coding! 🏥✨"
