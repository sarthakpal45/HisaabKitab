# HisaabKitab 💸

**A personal finance and expense tracking application that helps you manage your money, track spending, and stay within your budget.**

HisaabKitab is a web-based finance tracker built to make everyday money management simpler. It provides a dashboard for monitoring your financial activity, tracking transactions, managing budgets, and understanding spending patterns through visual analytics.

🔗 **Live Demo:** https://spendwise-55d25.web.app

## 📸 Application Preview
<img width="1886" height="900" alt="Screenshot 2026-12-25 203528" src="https://github.com/user-attachments/assets/4a83c48b-3703-4f31-aab5-64748860f7da" />

<img width="1878" height="895" alt="image" src="https://github.com/user-attachments/assets/425fed48-d628-4b05-aa4d-428a086c1325" />
<img width="1902" height="887" alt="image" src="https://github.com/user-attachments/assets/2cd44832-345f-415c-a4e8-cb4e014058d4" />

## ✨ Features

- **Dashboard:** Get an overview of your balance, monthly income, expenses, and savings.
- **Transaction Management:** Add, edit, delete, search, and filter transactions.
- **Budget Management:** Set category-wise budgets and monitor spending.
- **Financial Analytics:** Visualize income, expenses, and spending patterns using charts.
- **User Authentication:** Secure account registration and login using Firebase Authentication.
- **Cloud Data Storage:** Store user-specific financial data using Cloud Firestore.
- **Personalization:** Manage currency and theme preferences.
- **Responsive Design:** Access the application across desktop and mobile devices.

## 🛠️ Tech Stack

| Technology | Purpose |
|---|---|
| HTML5 | Application structure |
| CSS3 | Styling and responsive UI |
| JavaScript | Application logic |
| Chart.js | Financial data visualization |
| Firebase Authentication | User authentication |
| Cloud Firestore | Database |
| Vite | Development and build tool |
| Firebase Hosting | Deployment |

## 🚀 Getting Started

### Prerequisites

- Node.js 18 or later
- npm
- A Firebase project
- Visual Studio Code (recommended)

### 1. Clone the repository

```bash
git clone https://github.com/sarthakpal45/HisaabKitab.git
```

### 2. Navigate to the project folder

```bash
cd HisaabKitab
```

### 3. Install dependencies

```bash
npm install
```

### 4. Configure Firebase

1. Create or open your Firebase project.
2. Register a Web App in Firebase.
3. Copy the Firebase configuration values.
4. Create a `.env` file using `.env.example` as the template.
5. Add the required Firebase configuration values.

**Important:** Never commit your `.env` file or private credentials to GitHub.

### 5. Configure Firebase services

- Enable Email/Password authentication.
- Create a Cloud Firestore database.
- Configure the Firestore security rules using the project's `firestore.rules` file.
- Configure authorized domains for your deployment.

### 6. Run the application

```bash
npm run dev
```

Open the local URL displayed in your terminal.

## 🏗️ Build and Deployment

To create a production build:

```bash
npm run build
```

To deploy using Firebase Hosting:

```bash
npx firebase login
npx firebase deploy --only hosting,firestore:rules
```

## 🔐 Security

HisaabKitab uses Firebase Authentication and Cloud Firestore security rules to protect user-specific financial information.

- Users can access their own financial records.
- Firestore rules restrict unauthorized access to other users' data.
- Firebase configuration is managed through environment variables.
- `.env` is excluded from version control.

## 🧪 Testing

The project includes Firestore security rules tests and application testing covering:

- Authentication and protected-page access.
- Transaction operations.
- Budget management.
- Dashboard and analytics calculations.
- User data isolation.
- Settings persistence.
- Responsive navigation.

The application has also been built and deployed using Firebase Hosting.

## 📁 Project Structure

```text
HisaabKitab/
│
├── css/
│   └── style.css
│
├── js/
│   ├── app.js
│   ├── auth.js
│   ├── firebase.js
│   ├── db.js
│   ├── dashboard.js
│   ├── transactions.js
│   ├── analytics.js
│   ├── budgets.js
│   ├── settings.js
│   └── util.js
│
├── public/
│   └── assets/
│
├── tests/
├── firestore.rules
├── firebase.json
├── package.json
├── .env.example
└── README.md
```

## ⚙️ Current Limitations

- Transactions are entered manually.
- Automatic bank and UPI transaction synchronization is not currently implemented.
- Chart.js is loaded through a CDN.
- Email verification and account deletion are not currently available.

## 🔮 Future Improvements

- Automated transaction tracking through supported financial integrations.
- More detailed financial insights.
- Improved reporting and export options.
- Additional personalization features.

## 👨‍💻 Author

**Sarthak Pal**

Second-Year Computer Engineering Student

GitHub: [@sarthakpal45](https://github.com/sarthakpal45)

---

⭐ If you find HisaabKitab interesting, consider giving the repository a star!
