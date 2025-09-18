# 💧 Fluid Intake Monitor

A modern, responsive web application for monitoring daily fluid intake with bilingual support (Indonesian/English), theme switching, and comprehensive accessibility features.

## ✨ Features

- 🌍 **Bilingual Support**: Indonesian and English language switching
- 🌙 **Theme Switching**: Light and dark mode with smooth transitions
- 📱 **Mobile-First Design**: Fully responsive across all device sizes
- ♿ **Accessibility**: WCAG compliant with keyboard navigation and screen reader support
- 📊 **Visual Feedback**: Interactive progress bars and animated result displays
- 🎯 **User-Friendly Units**: Uses milliliters (mL) for intuitive input
- ⚡ **Real-time Validation**: Instant form validation with helpful error messages
- 🔄 **Auto-retry**: Robust API error handling with automatic retry mechanism

## 🏗️ Project Structure

```
fluid-intake-monitor/
├── backend/                    # Django REST API
│   ├── venv/                  # Python virtual environment
│   ├── fluid_monitor/         # Django project settings
│   ├── api/                   # API app with models, views, serializers
│   │   ├── models.py          # FluidIntake & UserPreferences models
│   │   ├── views.py           # API endpoints
│   │   ├── serializers.py     # Data serialization
│   │   ├── services.py        # Business logic
│   │   └── tests.py           # Comprehensive test suite
│   ├── manage.py
│   └── requirements.txt
├── frontend/                   # React frontend
│   ├── src/
│   │   ├── components/        # React components
│   │   │   ├── Header.js      # App header with theme/language toggles
│   │   │   ├── FluidIntakeForm.js  # Main input form
│   │   │   ├── ResultDisplay.js    # Animated results display
│   │   │   ├── ThemeToggle.js # Theme switching component
│   │   │   ├── LanguageToggle.js  # Language switching component
│   │   │   └── __tests__/     # Comprehensive component tests
│   │   ├── contexts/          # React contexts
│   │   │   ├── LanguageContext.js  # Language state management
│   │   │   └── ThemeContext.js     # Theme state management
│   │   ├── services/          # API service functions
│   │   │   ├── api.js         # API client with retry logic
│   │   │   └── __tests__/     # Service tests (unit & integration)
│   │   ├── styles/            # CSS modules
│   │   │   ├── themes.css     # Theme variables
│   │   │   └── *.css          # Component-specific styles
│   │   └── utils/             # Utility functions
│   │       ├── messages.js    # Bilingual message system
│   │       └── __tests__/     # Utility tests
│   ├── public/
│   └── package.json
├── package.json               # Root package.json with dev scripts
├── .gitignore                 # Comprehensive gitignore
└── README.md
```

## 🚀 Quick Start

### Automated Development Setup (Recommended)

**Single command to start both servers:**

```bash
npm run dev
```

This will automatically:

- ✅ Activate Python virtual environment
- ✅ Start Django backend at `http://127.0.0.1:8000`
- ✅ Start React frontend at `http://localhost:3000`
- ✅ Run both servers concurrently

### Available Scripts

```bash
npm run dev          # Start both backend and frontend
npm run dev:backend  # Start Django backend only
npm run dev:frontend # Start React frontend only
npm run test         # Run frontend tests
npm run build        # Build for production
npm install:all      # Install all dependencies
```

### Option 2: Manual Setup

#### Backend (Django)

1. **Navigate to backend directory:**

   ```bash
   cd backend
   ```

2. **Activate virtual environment:**

   ```bash
   # Windows
   venv\Scripts\activate

   # macOS/Linux
   source venv/bin/activate
   ```

3. **Install dependencies:**

   ```bash
   pip install -r requirements.txt
   ```

4. **Run migrations:**

   ```bash
   python manage.py migrate
   ```

5. **Start development server:**
   ```bash
   python manage.py runserver 127.0.0.1:8000
   ```

#### Frontend (React)

1. **Navigate to frontend directory:**

   ```bash
   cd frontend
   ```

2. **Install dependencies:**

   ```bash
   npm install
   ```

3. **Start development server:**
   ```bash
   npm start
   ```

### 🌐 Access Points

- **Frontend**: http://localhost:3000
- **Backend API**: http://127.0.0.1:8000/api/
- **API Health Check**: http://127.0.0.1:8000/api/health/

## 📡 API Endpoints

### Core Endpoints

- `GET /api/health/` - Health check endpoint
- `POST /api/fluid-intake/` - Submit fluid intake data
- `GET /api/fluid-intake/` - Get fluid intake history
- `GET /api/fluid-intake/latest/` - Get latest fluid intake entry
- `POST /api/preferences/` - Set user preferences (language, theme)
- `GET /api/preferences/` - Get user preferences

### Request/Response Examples

**Submit Fluid Intake:**

```json
POST /api/fluid-intake/
{
  "target_amount": 2000,
  "actual_amount": 1500
}

Response:
{
  "id": 1,
  "target_amount": 2000.0,
  "actual_amount": 1500.0,
  "created_at": "2025-09-18T10:30:00Z"
}
```

**Set Preferences:**

```json
POST /api/preferences/
{
  "language": "en",
  "theme": "dark"
}
```

## 🧪 Testing

### Backend Tests

```bash
cd backend
python manage.py test api.tests -v 2
```

**Test Coverage:**

- ✅ 25 backend tests (100% passing)
- ✅ Model validation and business logic
- ✅ API endpoints and error handling
- ✅ Service layer functionality

### Frontend Tests

```bash
npm run test
```

**Test Coverage:**

- ✅ Component rendering and interactions
- ✅ Context providers (Theme, Language)
- ✅ API service functions (unit & integration)
- ✅ Form validation and error handling
- ✅ Accessibility compliance
- ✅ Utility functions and message system

## 📱 Mobile Responsiveness

The application is fully responsive across all device sizes:

### Supported Breakpoints

- 📱 **Mobile**: 320px - 479px (iPhone SE, small Android)
- 📱 **Large Mobile**: 480px - 767px (iPhone 12/13/14, large Android)
- 📟 **Tablet**: 768px - 1023px (iPad, Android tablets)
- 💻 **Desktop**: 1024px+ (Laptops, desktops)

### Mobile Features

- **Touch-optimized**: 48px minimum touch targets
- **iOS-friendly**: Prevents zoom on input focus
- **Responsive layout**: Single column on mobile, multi-column on desktop
- **Optimized typography**: Scales appropriately for each screen size

## 🎨 Design System

### Color Themes

- **Light Theme**: Clean whites and soft grays
- **Dark Theme**: Deep blues and comfortable contrasts
- **Accent Colors**: Green-to-blue gradient system

### Typography

- **Primary Font**: System font stack for optimal performance
- **Responsive Scaling**: Fluid typography across breakpoints
- **Accessibility**: High contrast ratios (WCAG AA compliant)

## 🌍 Internationalization

### Supported Languages

- 🇮🇩 **Indonesian (Bahasa Indonesia)** - Default
- 🇺🇸 **English** - Secondary

### Features

- **Dynamic Language Switching**: No page reload required
- **Persistent Preferences**: Language choice saved to localStorage
- **Complete Translation**: All UI text, messages, and validation errors
- **RTL Ready**: CSS logical properties for future RTL support

## ♿ Accessibility Features

### WCAG 2.1 AA Compliance

- **Keyboard Navigation**: Full keyboard accessibility
- **Screen Reader Support**: Proper ARIA labels and roles
- **Focus Management**: Visible focus indicators
- **Color Contrast**: Meets AA standards (4.5:1 ratio)
- **Touch Targets**: Minimum 44px for all interactive elements

### Accessibility Tools

- **Skip Links**: Jump to main content
- **Semantic HTML**: Proper heading hierarchy
- **Form Labels**: Associated labels for all inputs
- **Error Handling**: Clear, descriptive error messages

## 🔧 Technology Stack

### Backend

- **Framework**: Django 4.2.7
- **API**: Django REST Framework 3.14.0
- **Database**: SQLite (development), PostgreSQL ready
- **Testing**: Django TestCase with 25 comprehensive tests
- **CORS**: django-cors-headers for frontend integration

### Frontend

- **Framework**: React 19.1.1
- **HTTP Client**: Axios 1.12.2 with retry logic
- **Testing**: React Testing Library, Jest
- **Build Tool**: Create React App
- **Styling**: CSS3 with CSS Custom Properties

### Development Tools

- **Automation**: Concurrently for running both servers with single command
- **Package Management**: Root package.json with unified scripts
- **Version Control**: Comprehensive .gitignore for clean repository
- **Hot Reload**: Both frontend and backend support hot reload

## 📊 Performance

### Optimization Features

- **Lazy Loading**: Components load on demand
- **CSS Optimization**: Minimal, efficient stylesheets
- **API Caching**: Intelligent request caching
- **Error Recovery**: Automatic retry with exponential backoff
- **Mobile Performance**: Optimized for mobile devices

## 🚀 Production Deployment

### Frontend (Vercel/Netlify)

```bash
cd frontend
npm run build
# Deploy dist/ folder
```

### Backend (Railway/Heroku)

- Configure environment variables
- Set up PostgreSQL database
- Update CORS settings for production domain

### Environment Variables

```env
# Backend
DEBUG=False
ALLOWED_HOSTS=your-domain.com
DATABASE_URL=postgresql://...

# Frontend
REACT_APP_API_URL=https://your-api-domain.com/api
```

## 📈 Recent Updates

### v2.1.0 - Final Production Release

- ✅ **Clean Development Workflow**: Single `npm run dev` command
- ✅ **Repository Cleanup**: Removed unnecessary files and folders
- ✅ **Production Ready**: Clean UI without development artifacts
- ✅ **Comprehensive Testing**: Full test coverage for all components

### v2.0.0 - Major Unit Conversion Update

- ✅ **Units Changed**: Liters → Milliliters for better UX
- ✅ **Mobile Optimization**: Complete responsive redesign
- ✅ **API Test Removed**: Clean production interface
- ✅ **Performance**: Improved loading and animation performance

### Key Improvements

- **Streamlined Development**: One command starts everything
- **Clean Repository**: Professional file structure
- **User-Friendly Input**: 2000mL instead of 2.0L
- **Better Validation**: Minimum 100mL instead of 0.1L
- **Touch Optimization**: Larger buttons and inputs on mobile
- **Production Ready**: No development tools visible to end users

## Made By Daffa Haidar😎

## 📄 License

This project is licensed under the MIT License.
