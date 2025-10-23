# API Documentation - Healthcare Payment Processing System

## Base URL
- Development: `http://localhost:3000/api`
- Production: `https://yourdomain.com/api`

## Authentication

All API endpoints (except auth endpoints) require authentication via NextAuth.js session.

## Endpoints Overview

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| POST | `/auth/signup` | Create user account | No |
| POST | `/auth/[...nextauth]` | NextAuth.js auth | No |
| POST | `/upload` | Upload CSV file | Yes |
| GET | `/payments` | Get payment summaries | Yes |
| POST | `/payments` | Generate payment summaries | Yes |
| POST | `/emails/preview` | Generate email preview | Yes |
| POST | `/emails/send` | Send emails to providers | Yes |

---

## Authentication Endpoints

### POST `/api/auth/signup`

Create a new user account.

**Request Body:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "securepassword123"
}
```

**Response (Success):**
```json
{
  "message": "User created successfully",
  "user": {
    "id": "507f1f77bcf86cd799439011",
    "name": "John Doe",
    "email": "john@example.com"
  }
}
```

**Response (Error):**
```json
{
  "error": "User already exists with this email"
}
```

---

## Data Management Endpoints

### POST `/api/upload`

Upload and process CSV file containing visit records.

**Request:** `multipart/form-data`
- `file`: CSV file

**Response (Success):**
```json
{
  "processed": 12,
  "errors": [],
  "successes": 12,
  "failed": 0,
  "providersCreated": 2,
  "rowResults": [
    {
      "row": {...},
      "status": "ok"
    }
  ]
}
```

**Response (Error):**
```json
{
  "error": "No file uploaded"
}
```

### GET `/api/payments`

Get payment summaries for a specific date range.

**Query Parameters:**
- `start`: Start date (ISO string) - required
- `end`: End date (ISO string) - required

**Example:**
```
GET /api/payments?start=2025-01-01&end=2025-01-31
```

**Response:**
```json
{
  "periodStart": "2025-01-01T00:00:00.000Z",
  "periodEnd": "2025-01-31T00:00:00.000Z",
  "summaries": [
    {
      "id": "507f1f77bcf86cd799439011",
      "providerId": "507f1f77bcf86cd799439012",
      "providerEmail": "john.doe@provider.com",
      "totalVisits": 5,
      "totalAmount": 400,
      "emailSent": false,
      "emailSentAt": null,
      "visitDetails": [
        {
          "patientName": "Smith Mary",
          "visitDate": "2025-01-15T00:00:00.000Z",
          "task": "OASIS-E1 Start of Care",
          "amount": 80
        }
      ]
    }
  ]
}
```

### POST `/api/payments`

Generate payment summaries for a specific period.

**Request Body:**
```json
{
  "periodStart": "2025-01-01",
  "periodEnd": "2025-01-31"
}
```

**Response:**
```json
{
  "message": "Payment summaries generated successfully",
  "count": 3,
  "summaries": [...]
}
```

---

## Email Management Endpoints

### POST `/api/emails/preview`

Generate email preview for a specific provider.

**Request Body:**
```json
{
  "providerId": "507f1f77bcf86cd799439012",
  "periodStart": "2025-01-01",
  "periodEnd": "2025-01-31"
}
```

**Response:**
```json
{
  "subject": "Payment Summary for 1/1/2025 - 1/31/2025",
  "html": "<html>...</html>",
  "providerEmail": "john.doe@provider.com",
  "totalVisits": 5,
  "totalAmount": 400,
  "visitDetails": [...]
}
```

### POST `/api/emails/send`

Send emails to selected providers.

**Request Body:**
```json
{
  "providerIds": ["507f1f77bcf86cd799439011", "507f1f77bcf86cd799439012"],
  "periodStart": "2025-01-01",
  "periodEnd": "2025-01-31",
  "forceResend": false
}
```

**Parameters:**
- `providerIds`: Array of payment summary IDs
- `periodStart`: Start date (ISO string)
- `periodEnd`: End date (ISO string)
- `forceResend`: Boolean - allow resending to already-sent providers

**Response (Success):**
```json
{
  "message": "Emails sent successfully",
  "sent": 2,
  "failed": 0,
  "results": [
    {
      "providerId": "507f1f77bcf86cd799439011",
      "success": true,
      "messageId": "ethereal-message-id"
    }
  ]
}
```

**Response (Error):**
```json
{
  "error": "Provider IDs are required"
}
```

---

## Error Responses

All endpoints return consistent error responses:

**400 Bad Request:**
```json
{
  "error": "Error description",
  "details": "Additional error details"
}
```

**401 Unauthorized:**
```json
{
  "error": "Authentication required"
}
```

**500 Internal Server Error:**
```json
{
  "error": "Internal server error",
  "details": "Error details for debugging"
}
```

---

## Rate Limiting

Currently no rate limiting implemented. For production deployment, consider implementing:
- API rate limiting
- Request throttling
- IP-based restrictions

---

## CORS Configuration

CORS is configured for:
- Development: `http://localhost:3000`
- Production: Configure based on your domain

---

## Data Validation

### CSV Upload Validation
- File must be CSV format
- Required columns: Last Name, First Name, Email, Provider Email ID, Patient Name, Visit Date, Task, Visit Rate, Surcharge, Total
- Visit Date must be valid date format (MM/DD/YYYY)
- Numeric fields must be valid numbers

### Email Validation
- Provider email addresses must be valid format
- Date ranges must be valid ISO strings
- Provider IDs must exist in database

---

## Development vs Production

### Development Mode
- Uses Ethereal Email (fake SMTP)
- Detailed error logging
- CORS enabled for localhost

### Production Mode
- Real SMTP configuration required
- Error logging should be configured
- CORS restricted to production domain
- HTTPS required for security

---

## Testing the API

### Using curl

**Sign Up:**
```bash
curl -X POST http://localhost:3000/api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{"name":"Test User","email":"test@example.com","password":"password123"}'
```

**Upload CSV:**
```bash
curl -X POST http://localhost:3000/api/upload \
  -F "file=@sample.csv"
```

**Get Payment Summaries:**
```bash
curl "http://localhost:3000/api/payments?start=2025-01-01&end=2025-01-31"
```

### Using Postman

1. Import the API collection
2. Set up authentication (NextAuth.js session)
3. Test each endpoint with sample data

---

## Security Considerations

1. **Authentication**: All endpoints require valid session
2. **Input Validation**: Server-side validation for all inputs
3. **SQL Injection**: Using Mongoose ODM prevents SQL injection
4. **XSS Protection**: Input sanitization and proper content types
5. **CSRF Protection**: NextAuth.js built-in CSRF protection

---

## Monitoring & Logging

### Log Levels
- **Info**: Normal operations
- **Warn**: Non-critical issues
- **Error**: Critical errors requiring attention

### Key Metrics to Monitor
- API response times
- Error rates
- Database connection status
- Email delivery success rates
- CSV upload success rates

---

## Troubleshooting

### Common API Issues

1. **401 Unauthorized**: Check session validity
2. **400 Bad Request**: Verify request format and required fields
3. **500 Internal Server Error**: Check server logs and database connection

### Debug Mode

Enable detailed logging by setting `NODE_ENV=development` and checking:
- Browser developer console
- Server terminal output
- Database connection status
