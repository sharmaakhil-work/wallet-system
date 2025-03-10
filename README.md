# 🏦 Wallet System Application



A **full-stack wallet management system** that allows users to create wallets, perform transactions (credit/debit), and export transaction history. Built with **Node.js, Express, MongoDB**, and a **Bootstrap-based frontend**.



## **📸 Screenshots**
| **Wallet Setup** | **Transactions Page** | **Export CSV Progress** |
|-----------------|----------------------|------------------------|
| <img width="1792" alt="Screenshot 2025-03-11 at 1 01 40 AM" src="https://github.com/user-attachments/assets/46039288-09f7-41d9-846b-90eb8150a127" /> | <img width="1792" alt="Screenshot 2025-03-11 at 1 01 20 AM" src="https://github.com/user-attachments/assets/7a7f8e9c-902a-4a49-8855-4bd89903da04" /> | <img width="1792" alt="Screenshot 2025-03-11 at 1 01 15 AM" src="https://github.com/user-attachments/assets/f038871c-bfc5-45c5-9515-09df5e08f839" /> |



## **🛠 Features**
✅ **Wallet Creation** – Create and manage wallets with an initial balance.  
✅ **Transactions (Credit/Debit)** – Perform transactions securely with validation.  
✅ **Transaction History** – View all wallet transactions with sorting & filtering.  
✅ **CSV Export** – Export all transactions.  
✅ **RESTful API** – Fully structured API with endpoints for transactions and wallets.  



## **📂 Folder Structure **

```
wallet-system/
├── config/ # Database and environment config 
├── controllers/ # API request handlers 
├── middlewares/ # Rate limiters to prevent from DOS
├── models/ # Mongoose models 
├── paylods/ # Building entities for response
├── routes/ # API routes 
├── services/ # Business logic 
│── views/ # Frontend UI components 
│ ├── components/ # Reusable UI components 
│ ├── css/ # Reusable UI components 
│ ├── helpers/ # Reusable methods to perform common repetitive tasks
│ ├── index.html # Wallet setup page HTML 
│ ├── index.js # Wallet setup page javascript
│ ├── transactions.html # Transactions page HTML
│ ├── transactions.js # Transactions page javascript 
│── README.md # Project documentation 
│── package.json # Dependencies and scripts
├── server.js # Main server file
```

---

## **🚀 Installation & Setup**
### **1️⃣ Clone the Repository**

```sh
git clone https://github.com/your-username/wallet-system.git
cd wallet-system

2️⃣ **Install Dependencies**
sh
Copy
Edit
npm install
3️⃣ **Set Up Environment Variables**
Create a .env file in the root directory and add:

ini
Copy
Edit
PORT=5000
MONGO_URI=mongodb+srv://your-mongodb-uri

4️⃣ **Start the Server**
sh
Copy
Edit
node server.js
```


Your application will now be running at:
👉 http://localhost:5000




## 📌 API Endpoints

### 🏦 Wallet Management



#### 🔹 Create a New Wallet


**Endpoint:**  

`POST /setup`

**Request Body:**

```json
{
  "name": "John Doe",
  "balance": 1000,
}
```
**Response:**

```json
{
  "id": "67cf46733ed311d4f4a5c0ba",
  "balance": 1000,
  "name": "John Doe",
  "date": "2025-03-10T20:07:15.693Z",
  "transactionId": "67cf46733ed311d4f4a5c0bc"
}
```
## **📸 Screenshots**

<img width="1000" alt="Screenshot 2025-03-11 at 1 39 49 AM" src="https://github.com/user-attachments/assets/04d20484-296f-4872-8756-190e52e6cabb" />




#### 🔹 Get Wallet


**Endpoint:**  

`GET /wallets/:walletId`

**Response:**

```json
{
    "id": "67cf48cc3ed311d4f4a5c0c2",
    "balance": 1000,
    "name": "John Doe",
    "date": "2025-03-10T20:17:16.622Z"
}
```


## **📸 Screenshots**

<img width="1357" alt="Screenshot 2025-03-11 at 1 47 59 AM" src="https://github.com/user-attachments/assets/dd067a6f-98b6-4368-9bae-9126c8d24ae3" />


---

### 💰 Transaction Management


#### 🔹 Add a Transaction



**Endpoint:** 

`POST /transact/:walletId`

**Request Body:**

```json
{
  "amount": 200.50,
  "description": "Payment Received"
}
```
**Response:**

```json
{
  "transactionId": "txn456",
  "walletId": "wallet123",
  "amount": 200.50,
  "balance": 700.75,
  "description": "Payment Received",
  "date": "2025-03-11T12:00:00Z"
}
```

## **📸 Screenshots**

<img width="1352" alt="Screenshot 2025-03-11 at 1 51 15 AM" src="https://github.com/user-attachments/assets/6d7bde8f-ac0e-476c-aefe-511dd9fa0437" />



#### 🔹 Fetch All Transactions (Paginated)
**Endpoint:**  
`/transactions?skip=0&walletId=67ccd4be09ebfb99598de92d&limit=10&sort_by=amount&sort_order=desc`

**Response:**
```json
{
  "totalRecords": 50,
  "transactions": [
    {
      "transactionId": "txn456",
      "amount": 200.50,
      "balance": 700.75,
      "description": "Payment Received",
      "date": "2025-03-11T12:00:00Z"
    },
    {
      "transactionId": "txn457",
      "amount": -50.00,
      "balance": 650.75,
      "description": "Shopping",
      "date": "2025-03-10T15:30:00Z"
    }
  ]
}
```
## **📸 Screenshots**
<img width="1000" alt="Screenshot 2025-03-11 at 1 42 12 AM" src="https://github.com/user-attachments/assets/dbb816f2-0986-4aad-b1da-798f18bea9f9" />

