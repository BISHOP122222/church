# Grace Church Frontend

A modern, interactive church management system built with React, Vite, and Tailwind CSS.

## 🎨 Design Philosophy

- **White-dominant theme** with minimal accent colors
- **Clean and modern** interface
- **Responsive design** for all devices
- **Accessible** and user-friendly

## 🚀 Quick Start

### Prerequisites

- Node.js 18+ 
- npm or yarn

### Installation

```bash
# Install dependencies
npm install

# Start development server
npm run dev
```

The app will be available at `http://localhost:5173`

## 📜 Available Scripts

### Development
```bash
npm run dev          # Start development server
npm run preview      # Preview production build
```

### Build & Deploy
```bash
npm run build        # Build for production
npm run build:prod   # Lint + Build for production
npm run start        # Start production server
```

### Code Quality
```bash
npm run lint         # Run ESLint
npm run lint:fix     # Fix ESLint issues
npm run test         # Run tests
npm run type-check   # Type checking (when TypeScript is added)
```

### Maintenance
```bash
npm run clean        # Clean build artifacts
npm run install:clean # Clean install dependencies
npm run ci           # Full CI pipeline (lint + build + test)
```

## 🏗️ Project Structure

```
frontend/
├── src/
│   ├── components/     # Reusable UI components
│   ├── pages/         # Page components
│   ├── hooks/         # Custom React hooks
│   ├── utils/         # Utility functions
│   ├── assets/        # Static assets
│   ├── App.jsx        # Main app component
│   ├── main.jsx       # App entry point
│   └── index.css      # Global styles (Tailwind)
├── public/            # Public assets
├── .github/           # GitHub Actions workflows
├── tailwind.config.js # Tailwind configuration
├── postcss.config.js  # PostCSS configuration
└── package.json       # Dependencies and scripts
```

## 🎨 Styling

This project uses **Tailwind CSS** with a custom white-dominant theme:

### Color Palette
- **Primary**: Gray tones (50-900)
- **Accent**: Warm yellow/gold tones
- **Background**: White and light grays
- **Text**: Dark grays for readability

### Custom Components
- `.btn-primary` - Primary action buttons
- `.btn-secondary` - Secondary action buttons  
- `.card` - Content containers
- `.input-field` - Form inputs

## 🔧 Configuration

### Tailwind CSS
Custom colors and fonts are defined in `tailwind.config.js`:

```javascript
colors: {
  primary: { /* Gray scale */ },
  accent: { /* Warm tones */ }
}
```

### Build Tools
- **Vite** - Fast build tool and dev server
- **PostCSS** - CSS processing
- **ESLint** - Code linting

## 🚀 Deployment

### GitHub Actions CI/CD
The project includes automated CI/CD with GitHub Actions:

1. **On Push/PR**: Runs lint, build, and tests
2. **On Main Branch**: Deploys to GitHub Pages

### Manual Deployment
```bash
npm run build
# Deploy the `dist/` folder to your hosting service
```

## 📱 Features

### Current Features
- ✅ Responsive navigation
- ✅ Hero section with call-to-action
- ✅ About section with church values
- ✅ Service times display
- ✅ Contact information
- ✅ Mobile-friendly design

### Planned Features
- 🔄 User authentication
- 🔄 Event management
- 🔄 Live streaming integration
- 🔄 Prayer request system
- 🔄 Online giving
- 🔄 Member directory
- 🔄 Sermon archive

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Run tests and linting
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 🆘 Support

For support, email: info@gracechurch.com
