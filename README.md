# Personal Finance Assistant

A full-stack web application designed to help users track, manage, and visualize their financial activities. This application allows users to register, log their income and expenses, and gain insights into their spending habits through interactive charts and summaries.


---

## Features

- **User Authentication:** Secure user registration and login system using JWT (JSON Web Tokens) for session management.
- **Transaction Management:** Full CRUD (Create, Read, Update, Delete) functionality for income and expense transactions.
- **Interactive Dashboard:** A clean, single-page dashboard to view and manage all financial data.
- **Data Visualization:**
    - **Financial Summary:** At-a-glance cards for Total Income, Total Expenses, and current Balance.
    - **Income vs. Expenses Chart:** A bar chart comparing total income and expenses.
    - **Expenses by Category:** A doughnut and horizontal bar chart to visualize spending categories.
    - **Recent Activity:** A line chart showing daily or weekly spending trends.
- **Filtering:** Filter transactions by a specific date range.
- **Receipt Scanning (OCR):** Upload an image of a receipt to automatically parse and pre-fill the transaction amount and date using Tesseract.js.

---

## Tech Stack

### Backend
- **Runtime:** Node.js
- **Framework:** Express.js
- **Database:** PostgreSQL
- **ORM:** Prisma
- **Authentication:** `bcrypt` (for password hashing), `jsonwebtoken` (for JWTs)
- **File Handling:** `multer` (for file uploads), `tesseract.js` (for OCR)

### Frontend
- **Framework:** React (with Vite)
- **Styling:** Tailwind CSS
- **Routing:** React Router DOM
- **API Communication:** Axios
- **Charting:** Chart.js with `react-chartjs-2`
- **Notifications:** React Hot Toast

---

## Getting Started

Follow these instructions to get a copy of the project up and running on your local machine for development and testing purposes.

### Prerequisites

- **Node.js** (v18 or later recommended)
- **NPM** or Yarn
- **PostgreSQL** database server

### Installation & Setup

1.  **Clone the repository:**
    ```bash
    git clone <your-repo-url>
    cd <your-repo-folder>
    ```

2.  **Backend Setup:**
    - Navigate to the server directory:
        ```bash
        cd server
        ```
    - Install the dependencies:
        ```bash
        npm install
        ```
    - Create a `.env` file in the `server` directory. Copy the contents of `.env.example` below into it and fill in your database credentials and a JWT secret.
    - Run the database migration to create the necessary tables:
        ```bash
        npx prisma migrate dev
        ```

3.  **Frontend Setup:**
    - Navigate to the frontend directory from the root folder:
        ```bash
        cd frontend
        ```
    - Install the dependencies:
        ```bash
        npm install
        ```

---

## Environment Variables

You must create a `.env` file in the `server` directory with the following variables:

```env
# .env.example

# URL for your PostgreSQL database connection
DATABASE_URL="postgresql://YOUR_USER:YOUR_PASSWORD@localhost:5432/personal_finance"

# A random, secret string for signing JSON Web Tokens
JWT_SECRET="YOUR_SUPER_SECRET_KEY"
