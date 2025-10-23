# Database Debug Helper

## Quick Database Check Commands

### Check All Visits
```javascript
// In MongoDB shell or MongoDB Compass
db.visits.find().sort({visitDate: 1}).limit(10)
```

### Check Visits by Date Range
```javascript
// Check visits in January-February 2025
db.visits.find({
  visitDate: {
    $gte: new Date("2025-01-01"),
    $lte: new Date("2025-02-28")
  }
}).count()

// Check visits in March-October 2025
db.visits.find({
  visitDate: {
    $gte: new Date("2025-03-01"),
    $lte: new Date("2025-10-31")
  }
}).count()
```

### Check Payment Summaries
```javascript
// Check all payment summaries
db.paymentsummaries.find().sort({periodStart: 1})

// Check summaries by period
db.paymentsummaries.find({
  periodStart: { $gte: new Date("2025-01-01") },
  periodEnd: { $lte: new Date("2025-10-31") }
})
```

### Check Providers
```javascript
// Check all providers
db.providers.find()
```

## What the Fix Does

The updated `generatePaymentSummaries` function now:

1. **First**: Looks for exact period matches (existing behavior)
2. **Second**: If no exact match, looks for overlapping summaries and aggregates them
3. **Third**: If no overlapping summaries, calculates new ones from visits

This means:
- **Jan-Feb**: Shows 6 providers (exact match or aggregated)
- **Jan-Oct**: Shows 6 providers (aggregated from Jan-Feb summaries + any Mar-Oct data)
- **Mar-Oct**: Shows 2 providers (only Mar-Oct data)

## Testing the Fix

1. **Clear your browser cache** (Ctrl+Shift+R)
2. **Go to Review page**
3. **Set date range**: Jan 1, 2025 to Oct 31, 2025
4. **Click "Load Period"**
5. **Expected**: Should now show all 6 providers

## If Still Not Working

Check the server console logs for:
- "Processing period: ..."
- "Generated X payment summaries"
- "Summary details: ..."

This will show exactly what the backend is finding and returning.
