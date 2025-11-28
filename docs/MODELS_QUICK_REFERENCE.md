# Models Quick Reference Guide

## Import Models

```javascript
const { User, Expense, Journey, Advance, Audit, MonthLock } = require('./models');
// or
const User = require('./models/User');
```

---

## User Model

### Create User
```javascript
const user = new User({
  email: 'john@example.com',
  password: 'password123', // Will be auto-hashed
  name: 'John Doe',
  employeeId: 'EMP001',
  role: 'user', // or 'admin'
  bankDetails: {
    accountNumber: '1234567890',
    ifscCode: 'HDFC0001234',
    bankName: 'HDFC Bank',
    accountHolderName: 'John Doe'
  },
  upiId: 'john@paytm'
});
await user.save();
```

### Verify Password
```javascript
const isMatch = await user.comparePassword('password123');
```

### Find Active Users
```javascript
const activeUsers = await User.findActive();
```

---

## Expense Model

### Create Journey Expense
```javascript
const expense = new Expense({
  userId: user._id,
  type: 'journey',
  journeyId: journey._id,
  startCoordinates: { latitude: 18.5204, longitude: 73.8567 },
  endCoordinates: { latitude: 18.5642, longitude: 73.7769 },
  systemDistance: 12.5,
  manualDistance: 13.0,
  description: 'Client visit to Pune office',
  amount: 100, // 12.5 km × ₹8
  distanceRate: 8,
  attachments: [{
    url: 'https://cloudinary.com/...',
    filename: 'proof.jpg',
    fileType: 'image/jpeg'
  }],
  status: 'pending'
});
await expense.save();
```

### Get Variance
```javascript
const variance = expense.variancePercentage; // 4%
const category = expense.varianceCategory; // 'low'
```

### Approve Expense
```javascript
expense.status = 'approved';
expense.approvedOption = 1; // 1=system, 2=manual, 3=admin
expense.approvedAmount = expense.systemDistance * expense.distanceRate;
expense.approvedBy = adminUser._id;
expense.approvedAt = new Date();
await expense.save();
```

---

## Journey Model

### Start Journey
```javascript
const journey = new Journey({
  userId: user._id,
  startCoordinates: { latitude: 18.5204, longitude: 73.8567 },
  startAddress: 'Pune, Maharashtra',
  startTimestamp: new Date(),
  status: 'active'
});
await journey.save();
```

### Complete Journey
```javascript
await journey.complete(
  { latitude: 18.5642, longitude: 73.7769 },
  'Mumbai, Maharashtra',
  12.5 // calculated distance in km
);
```

### Find Active Journey
```javascript
const activeJourney = await Journey.findActiveJourney(user._id);
```

---

## Advance Model

### Add Advance
```javascript
const advance = new Advance({
  userId: user._id,
  amount: 5000,
  date: new Date(),
  proofUrl: 'https://cloudinary.com/receipt.pdf',
  notes: 'Monthly advance',
  addedBy: adminUser._id,
  paymentMethod: 'bank_transfer',
  transactionReference: 'TXN123456'
});
await advance.save();
```

### Get Total Advances
```javascript
const total = await Advance.getTotalForUser(user._id);
```

### Get Month Advances
```javascript
const advances = await Advance.getByMonth(user._id, 2025, 11);
```

---

## Audit Model

### Create Audit Log
```javascript
await Audit.log({
  action: 'expense_approved',
  performedBy: adminUser._id,
  targetExpense: expense._id,
  targetUser: user._id,
  changes: {
    status: { from: 'pending', to: 'approved' },
    approvedAmount: 100
  },
  reason: 'Approved with system distance',
  ipAddress: req.ip,
  userAgent: req.headers['user-agent'],
  severity: 'medium'
});
```

### Get User Activity
```javascript
const activity = await Audit.getUserActivity(user._id, 50);
```

### Get Expense History
```javascript
const history = await Audit.getExpenseHistory(expense._id);
```

---

## MonthLock Model

### Lock Month
```javascript
const summary = {
  totalExpenses: 25,
  totalApproved: 20,
  totalRejected: 3,
  totalPending: 2,
  totalAmount: 15000,
  totalAdvances: 10000,
  closingBalance: -5000
};

const lock = await MonthLock.createLock(
  user._id,
  2025,
  11,
  adminUser._id,
  summary,
  'Month closed successfully'
);
```

### Check if Month is Locked
```javascript
const isLocked = await MonthLock.isMonthLocked(user._id, 2025, 11);
```

### Unlock Month
```javascript
await lock.unlock(adminUser._id, 'Reopening for corrections');
```

---

## Common Queries

### Get User's Pending Expenses
```javascript
const pending = await Expense.find({
  userId: user._id,
  status: 'pending'
}).sort({ date: -1 });
```

### Get Expenses by Variance
```javascript
const expenses = await Expense.find({
  type: 'journey',
  status: 'pending'
}).lean();

const highVariance = expenses.filter(e => {
  const variance = Math.abs(e.manualDistance - e.systemDistance) / e.systemDistance * 100;
  return variance > 20;
});
```

### Calculate User Balance
```javascript
const totalAdvances = await Advance.getTotalForUser(user._id);
const approvedExpenses = await Expense.find({
  userId: user._id,
  status: 'approved'
});
const totalExpenses = approvedExpenses.reduce((sum, e) => sum + e.approvedAmount, 0);
const balance = totalAdvances - totalExpenses;
```

### Get Month Summary
```javascript
const startDate = new Date(2025, 10, 1); // November 2025
const endDate = new Date(2025, 10, 30, 23, 59, 59);

const expenses = await Expense.find({
  userId: user._id,
  date: { $gte: startDate, $lte: endDate }
});

const advances = await Advance.find({
  userId: user._id,
  date: { $gte: startDate, $lte: endDate }
});
```

---

## Populate Examples

### Expense with User
```javascript
const expense = await Expense.findById(id)
  .populate('userId', 'name email employeeId')
  .populate('approvedBy', 'name email');
```

### Journey with User
```javascript
const journey = await Journey.findById(id)
  .populate('userId', 'name email')
  .populate('expenseId');
```

### Audit with All References
```javascript
const audit = await Audit.findById(id)
  .populate('performedBy', 'name email role')
  .populate('targetUser', 'name email')
  .populate('targetExpense', 'type amount status');
```

