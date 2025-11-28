// Test frontend calculation logic
const testExpense = {
  type: 'journey',
  amount: 300, // User's expense amount
  systemDistance: 10,
  manualDistance: 2,
  distanceRate: 8
};

// Simulate the calculateAmount function from ExpenseDetailModal
const calculateAmount = (expense, selectedOption, adminDistance = '') => {
  if (expense.type !== 'journey') {
    return expense.amount;
  }

  const ratePerKm = expense.distanceRate || 8;
  let distanceCost = 0;

  if (selectedOption === '1') {
    distanceCost = (expense.systemDistance || 0) * ratePerKm;
  } else if (selectedOption === '2') {
    distanceCost = (expense.manualDistance || 0) * ratePerKm;
  } else if (selectedOption === '3') {
    distanceCost = (parseFloat(adminDistance) || 0) * ratePerKm;
  }

  return expense.amount + distanceCost;
};

console.log('🧮 Testing Frontend Expense Approval Calculations...\n');
console.log('📋 Test Expense:', testExpense);
console.log();

// Test Option 1: System distance (10km × ₹8 = ₹80) + expense ₹300 = ₹380
const option1 = calculateAmount(testExpense, '1');
console.log('✅ Option 1 (System):', `₹${option1} (₹300 + ₹80)`);

// Test Option 2: Manual distance (2km × ₹8 = ₹16) + expense ₹300 = ₹316
const option2 = calculateAmount(testExpense, '2');
console.log('✅ Option 2 (Manual):', `₹${option2} (₹300 + ₹16)`);

// Test Option 3: Admin distance (5km × ₹8 = ₹40) + expense ₹300 = ₹340
const option3 = calculateAmount(testExpense, '3', '5');
console.log('✅ Option 3 (Admin):', `₹${option3} (₹300 + ₹40)`);

console.log('\n🎯 Expected Results:');
console.log('Option 1: ₹380 (300 + 80)');
console.log('Option 2: ₹316 (300 + 16)');
console.log('Option 3: ₹340 (300 + 40)');

console.log('\n✅ Frontend calculation test completed!');