# Simple MFA — Email-based Two Factor Authentication

## Setup (3 steps)

### 1. Install
```
npm install
```

### 2. Edit .env with your Gmail App Password
```
GMAIL_USER=phanphucchanh06102006@gmail.com
GMAIL_APP_PASSWORD=wmco oalw yesc ufdb
SESSION_SECRET=alice-secret-123
PORT=3000
```

Get App Password: https://myaccount.google.com/apppasswords

### 3. Run
```
node server.js
```

Open: http://localhost:3000

## Login credentials
| Email | Password |
|---|---|
| phanphucchanh06102006@gmail.com | 1234 |
| alice@shop.com | 1234 |
| test@test.com | 1234 |

## How it works
1. User enters email + password → server sends 6-digit code to email
2. User enters the code → server verifies it
3. Success or Failure page shown

## Note
If Gmail is not configured, the dev code is shown directly on screen for testing.
