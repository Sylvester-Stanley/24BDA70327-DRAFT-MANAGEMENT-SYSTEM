# Experiment: Draft Management System (with Mock API Asynchronous Simulation)

This repository contains a professional and academic-focused implementation of a **Draft Management System** built with **React.js (v19)**, **Vite**, **Tailwind CSS (v4)**, and **Lucide React Icons**.

The application is structured to fulfill the requirements of Course Outcomes **CO2 (BT2 - Understand)** and **CO3 (BT3 - Apply)**, allowing students to learn state management, client-side persistence, and asynchronous visual feedback patterns.

---

## 📋 Table of Contents
1. [Core Features](#-core-features)
2. [Academic Outcomes Mapped](#-academic-outcomes-mapped)
3. [Prerequisites](#%EF%B8%8F-prerequisites)
4. [Step-by-Step Local Hosting Instructions](#-step-by-step-local-hosting-instructions)
5. [Code Architecture Breakdown](#-code-architecture-breakdown)
    - [State Definition (CRUD)](#1-state-definition-crud)
    - [Mock Database Simulation (`src/mockApi.js`)](#2-mock-database-simulation-srcmockapijs)
6. [Testing Asynchronous Workflows](#-testing-asynchronous-workflows)
7. [Academic Report & Viva Preparation](#-academic-report--viva-preparation)

---

## ✨ Core Features

- **Full CRUD Support:** Users can **Create**, **Read**, **Update**, and **Delete** post drafts within a beautiful dashboard.
- **Dynamic Frontend State:** Track forms, counts, searches, filter categories, and sorting schemas inside unified React Hooks.
- **Mock Asynchronous Layer:** A dedicated simulated backend with adjustable network latency slider (0ms - 3000ms) to inspect how the UI reacts (loading spinners, disabled actions) to server delays.
- **Local Storage Persistence:** Keeps data preserved even when the page is hard refreshed.
- **Error Interception Simulator:** Toggle-able "Simulate Server Error" mode to test `try-catch` blocks and user error warnings.
- **Live Text Stats:** Real-time word counting, character count, and estimated reading time on the editor body.
- **Printable Lab Report Generator:** Direct PDF/Print compilation containing your dynamic draft metrics, code extracts, and academic discussion!
- **Viva Preparation Hub:** Inline questions and answers explaining core frontend engineering concepts.

---

## 🎯 Academic Outcomes Mapped

*   **CO2 - BT2 (Understand):** Understand variables in the memory store (`React State`) acting as the absolute single source of truth for UI renders.
*   **CO3 - BT3 (Apply):** Writing asynchronous workflows that coordinate loading states, disabled submission inputs, and robust error exceptions.

---

## ⚙️ Prerequisites

Ensure you have the following installed on your machine:
- **Node.js** (v18 or higher recommended)
- **npm** (v9 or higher)
- A browser (Chrome, Edge, Firefox, Safari)
- Code Editor (VS Code recommended)

---

## 🚀 Step-by-Step Local Hosting Instructions

To download and run this experiment locally on your computer, follow these simple steps:

### Step 1: Open Your Terminal
Open command prompt (CMD), terminal, or Git Bash.

### Step 2: Extract or Clone the Project
If you have downloaded the project ZIP file:
1. Extract the folder onto your computer.
2. In your terminal, navigate into the directory:
   ```bash
   cd path/to/draft-manager
   ```

### Step 3: Install Dependencies
Run the following command to install the required node modules (including Vite, React, Tailwind CSS, and Lucide icons):
```bash
npm install
```

### Step 4: Run the Development Server
Launch the application on your local network:
```bash
npm run dev
```

### Step 5: Open in Your Browser
The terminal will display a local link (typically `http://localhost:5173/`). Click it or copy-paste it into your web browser.
*   **Congratulations!** You are now running the Draft Management System on your localhost! 🎉

---

## 🛠️ Code Architecture Breakdown

The project structure is minimal and optimized for speed and clarity:
```text
draft-manager/
├── src/
│   ├── assets/          # Standard images/resources
│   ├── App.jsx          # Main App Component (UI, Forms, Lists, Viva tabs)
│   ├── index.css        # CSS Entrypoint (imports Tailwind v4)
│   ├── main.jsx         # Mounts React Virtual DOM
│   └── mockApi.js       # Asynchronous localStorage communication wrapper
├── index.html           # Document wrapper
├── vite.config.js       # Vite configuration (integrates @tailwindcss/vite)
└── package.json         # Dependency manifest
```

### 1. State Definition (CRUD)
The application leverages multiple React state nodes to control forms and listings:
- **`drafts`**: Holds the master array representing active records in memory.
- **`formData`**: Binds the active inputs (Title, Body, Category, Tags, Status) bidirectionally.
- **`editingId`**: Tells the application whether a user is adding a new post (`null`) or updating an existing ID.
- **`loading` / `actionLoading`**: Ensures double submissions are locked during async cycles.

### 2. Mock Database Simulation (`src/mockApi.js`)
To simulate server communication patterns, database transactions return simulated native Promises:
```javascript
// Simulated Latency Delay Wrapper
const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

export const mockApi = {
  latency: 800,
  shouldFail: false,

  async getDrafts() {
    await delay(this.latency);
    if (this.shouldFail) {
      throw new Error('500 Server Connection Failed!');
    }
    const data = localStorage.getItem('drafts');
    return data ? JSON.parse(data) : INITIAL_SEED;
  }
};
```

---

## 🧪 Testing Asynchronous Workflows

The dashboard provides a dedicated **Simulation Controls Banner** to test client-server mechanics:
1.  **Observing Latency:** Set the slider to `1500ms`. Create a draft and click "Save as Draft". Notice that the button turns into *"Simulating Save..."* and displays a loading spinner, illustrating asynchronous blockades.
2.  **Observing Error Handling:** Turn on the *"Simulate Server Error"* toggle. Try editing or deleting a draft. The UI triggers a graceful warning toaster notification using a `try/catch` wrapper, verifying safe execution pathways.
3.  **Reset Database:** Press the *"Reset Mock DB"* button to restore default initial templates if local storage gets cluttered.

---

## 📝 Academic Report & Viva Preparation

To print or submit your report:
1.  Go to the **Viva & Lab Manual** tab inside the application.
2.  Review key questions on virtual DOMs, localStorage limits, and sync vs async threads.
3.  Click **"Generate & Print Report"** to open a beautifully styled print manifest filled with your active statistics, code snippets, and results. You can print directly or save it as a PDF!
