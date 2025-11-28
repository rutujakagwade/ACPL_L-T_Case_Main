# FieldX Database Schema

## Entity Relationship Diagram

```
┌─────────────────────────────────────────────────────────────────────────┐
│                              USER (Employee)                             │
├─────────────────────────────────────────────────────────────────────────┤
│ _id: ObjectId (PK)                                                      │
│ email: String (unique)                                                  │
│ password: String (hashed)                                               │
│ role: String (admin/user)                                               │
│ name: String                                                            │
│ employeeId: String (unique)                                             │
│ bankDetails: Object                                                     │
│ upiId: String                                                           │
│ advanceBalance: Number                                                  │
│ isActive: Boolean                                                       │
│ lastLogin: Date                                                         │
│ createdAt, updatedAt: Date                                              │
└─────────────────────────────────────────────────────────────────────────┘
         │                    │                    │                    │
         │                    │                    │                    │
         ▼                    ▼                    ▼                    ▼
┌──────────────────┐  ┌──────────────────┐  ┌──────────────────┐  ┌──────────────────┐
│    EXPENSE       │  │    JOURNEY       │  │    ADVANCE       │  │   MONTH LOCK     │
├──────────────────┤  ├──────────────────┤  ├──────────────────┤  ├──────────────────┤
│ _id: ObjectId    │  │ _id: ObjectId    │  │ _id: ObjectId    │  │ _id: ObjectId    │
│ userId: Ref(User)│  │ userId: Ref(User)│  │ userId: Ref(User)│  │ userId: Ref(User)│
│ journeyId: Ref   │  │ startCoords: Obj │  │ amount: Number   │  │ month: Number    │
│ type: String     │  │ endCoords: Obj   │  │ date: Date       │  │ year: Number     │
│ systemDistance   │  │ startAddress     │  │ proofUrl: String │  │ isLocked: Bool   │
│ manualDistance   │  │ endAddress       │  │ notes: String    │  │ closedBy: Ref    │
│ adminDistance    │  │ startTimestamp   │  │ addedBy: Ref     │  │ closedAt: Date   │
│ gpsOffline: Bool │  │ endTimestamp     │  │ paymentMethod    │  │ summary: Object  │
│ description      │  │ status: String   │  │ status: String   │  │ notes: String    │
│ amount: Number   │  │ gpsOffline: Bool │  │ createdAt        │  │ createdAt        │
│ attachments: []  │  │ calculatedDist   │  │ updatedAt        │  │ updatedAt        │
│ status: String   │  │ expenseId: Ref   │  └──────────────────┘  └──────────────────┘
│ approvedOption   │  │ createdAt        │
│ approvedAmount   │  │ updatedAt        │
│ approvedBy: Ref  │  └──────────────────┘
│ approvedAt       │           │
│ adminNotes       │           │
│ createdAt        │           │
│ updatedAt        │           │
└──────────────────┘           │
         │                     │
         │                     │
         └─────────────────────┘
                   │
                   ▼
         ┌──────────────────┐
         │      AUDIT       │
         ├──────────────────┤
         │ _id: ObjectId    │
         │ action: String   │
         │ performedBy: Ref │
         │ targetUser: Ref  │
         │ targetExpense    │
         │ targetJourney    │
         │ targetAdvance    │
         │ changes: Object  │
         │ previousValues   │
         │ newValues        │
         │ reason: String   │
         │ ipAddress        │
         │ userAgent        │
         │ timestamp: Date  │
         │ severity: String │
         │ status: String   │
         │ createdAt        │
         │ updatedAt        │
         └──────────────────┘
```

## Relationships

### User → Expense (One-to-Many)
- One user can have many expenses
- `Expense.userId` references `User._id`
- `Expense.approvedBy` references `User._id` (admin)

### User → Journey (One-to-Many)
- One user can have many journeys
- `Journey.userId` references `User._id`

### Journey → Expense (One-to-One)
- One journey creates one expense
- `Expense.journeyId` references `Journey._id`
- `Journey.expenseId` references `Expense._id`

### User → Advance (One-to-Many)
- One user can receive many advances
- `Advance.userId` references `User._id`
- `Advance.addedBy` references `User._id` (admin)

### User → MonthLock (One-to-Many)
- One user can have many month locks
- `MonthLock.userId` references `User._id`
- `MonthLock.closedBy` references `User._id` (admin)

### All Entities → Audit (Many-to-Many)
- Audit tracks changes to all entities
- `Audit.performedBy` references `User._id`
- `Audit.targetUser` references `User._id`
- `Audit.targetExpense` references `Expense._id`
- `Audit.targetJourney` references `Journey._id`
- `Audit.targetAdvance` references `Advance._id`

## Indexes Summary

### User
- `email` (unique)
- `employeeId` (unique)
- `role, isActive` (compound)
- `createdAt`

### Expense
- `userId, date` (compound)
- `userId, status` (compound)
- `status, date` (compound)
- `type, status` (compound)
- `createdAt`

### Journey
- `userId, startTimestamp` (compound)
- `userId, status` (compound)
- `status, createdAt` (compound)
- `expenseId`

### Advance
- `userId, date` (compound)
- `userId, status` (compound)
- `addedBy, createdAt` (compound)
- `status, date` (compound)
- `createdAt`

### Audit
- `performedBy, timestamp` (compound)
- `action, timestamp` (compound)
- `targetUser, timestamp` (compound)
- `targetExpense, timestamp` (compound)
- `timestamp`
- `severity, timestamp` (compound)

### MonthLock
- `userId, year, month` (compound, unique)
- `userId, isLocked` (compound)
- `year, month` (compound)
- `closedAt`

## Data Flow

1. **User Registration/Login**
   - Admin creates User
   - User logs in → Audit log created

2. **Journey Tracking**
   - User starts Journey → GPS coordinates captured
   - User ends Journey → Distance calculated via Google Maps API
   - Journey creates Expense automatically
   - Audit log created

3. **Expense Submission**
   - User creates Expense (non-journey)
   - Attachments uploaded to Cloudinary
   - Expense status: pending
   - Audit log created

4. **Approval Workflow**
   - Admin reviews Expense
   - Admin selects distance option (1/2/3)
   - Expense status: approved/rejected
   - User.advanceBalance updated
   - Audit log created

5. **Advance Payment**
   - Admin adds Advance
   - User.advanceBalance increased
   - Audit log created

6. **Month Closure**
   - Admin locks month for user
   - MonthLock created with summary
   - No more changes allowed for that month
   - Audit log created

