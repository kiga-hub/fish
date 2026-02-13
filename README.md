# 🐟 Fish Care App

A modern full-stack application for fish identification, care guides, and category management. Built with Go backend and React frontend for an intuitive user experience.

![Go](https://img.shields.io/badge/Go-00ADD8?style=for-the-badge&logo=go&logoColor=white)
![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=for-the-badge&logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)

## 📸 Screenshots

![Fish Care App Screenshot](docs/fish.PNG)

## ✨ Features

- **Fish Identification**: Upload images to identify fish species using AI-powered recognition
- **Care Guides**: Comprehensive care instructions for different fish types
- **Category Management**: Browse and manage fish categories
- **Responsive Design**: Modern UI built with React and Tailwind CSS
- **Fast Backend**: High-performance Go server with Gin framework

## 🛠 Tech Stack

### Backend
- **Go** - Primary backend language
- **Gin** - Web framework for Go
- **SQLite** - Database for data persistence
- **Node.js/Express** - Mock API server for development

### Frontend
- **React** - UI library
- **TypeScript** - Type-safe JavaScript
- **Vite** - Build tool and dev server
- **Tailwind CSS** - Utility-first CSS framework
- **React Router** - Client-side routing
- **Recharts** - Data visualization

## 🚀 Installation

### Prerequisites
- Go 1.24+
- Node.js 18+
- npm or yarn

### Clone the Repository
```bash
git clone <repository-url>
cd fish
```

### Backend Setup
```bash
cd backend
go mod tidy
go run cmd/server/main.go
```

The Go server will start on `http://localhost:8080` (or configured port).

### Frontend Setup
```bash
cd frontend
npm install
npm run dev
```

The frontend will be available at `http://localhost:5173`.

### Optional: Mock API Server
If using the Node.js mock server:
```bash
cd backend
npm install
npm start
```

This starts the Express server on `http://localhost:3001`.

## 📖 Usage

1. Start the backend server
2. Start the frontend development server
3. Open your browser to `http://localhost:5173`
4. Upload fish images for identification
5. Browse care guides and categories

## 🔌 API Endpoints

### Categories
- `GET /api/categories` - Get all fish categories

### Care Guides
- `GET /api/care/:fish` - Get care guide for specific fish

### Identification
- `POST /api/identify` - Upload image for fish identification

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the ISC License - see the [LICENSE](LICENSE) file for details.

## 📞 Contact

For questions or support, please open an issue on GitHub.

---

*Built with ❤️ for fish enthusiasts*</content>
<parameter name="filePath">/home/workspace/fish/README.md