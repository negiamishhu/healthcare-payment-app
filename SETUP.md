# Setup Guide - Healthcare Payment Processing System

## Quick Start Checklist

### ✅ Prerequisites
- [ ] Node.js 18+ installed
- [ ] MongoDB running (local or Atlas)
- [ ] Git repository cloned

### ✅ Installation Steps

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Create Environment File**
   ```bash
   cp .env.example .env.local
   ```

3. **Configure Environment Variables**
   Edit `.env.local` with your settings:
   ```env
   MONGODB_URI=mongodb://localhost:27017/healthcare-payments
   NEXTAUTH_SECRET=your-secret-key-here
   NEXTAUTH_URL=http://localhost:3000
   FROM_EMAIL=noreply@healthcare-payments.com
   ```

4. **Start Development Server**
   ```bash
   npm run dev
   ```

5. **Access Application**
   Open http://localhost:3000 in your browser

### ✅ First-Time Setup

1. **Create Account**
   - Go to http://localhost:3000/signup
   - Create your admin account

2. **Upload Sample Data**
   - Go to Upload page
   - Use sample CSV from `/public/csv/sample_valid.csv`

3. **Test Payment Review**
   - Go to Review page
   - Set date range covering your uploaded data
   - Click "Load Period"

### ✅ Verification Checklist

- [ ] Application starts without errors
- [ ] Can create user account
- [ ] Can login successfully
- [ ] Can upload CSV file
- [ ] Can view payment summaries
- [ ] Can send test emails (check server logs for preview URLs)

## Environment Variables Reference

| Variable | Required | Description | Example |
|----------|----------|-------------|---------|
| `MONGODB_URI` | Yes | MongoDB connection string | `mongodb://localhost:27017/healthcare-payments` |
| `NEXTAUTH_SECRET` | Yes | Random secret for JWT signing | `your-secret-key-here` |
| `NEXTAUTH_URL` | Yes | Application URL | `http://localhost:3000` |
| `FROM_EMAIL` | Yes | Default sender email | `noreply@healthcare-payments.com` |
| `SMTP_HOST` | No | SMTP server for production | `smtp.gmail.com` |
| `SMTP_PORT` | No | SMTP port | `587` |
| `SMTP_USER` | No | SMTP username | `your-email@gmail.com` |
| `SMTP_PASS` | No | SMTP password/app password | `your-app-password` |

## Sample CSV Format

```csv
Last Name,First Name,Email,Provider Email ID,Patient Name,Visit Date,Task,Visit Rate,Surcharge,Total
DOE,JOHN,john.doe@provider.com,john.doe@payments.com,Smith Mary,01/15/2025,OASIS-E1 Start of Care,80,0,80
SMITH,JANE,jane.smith@provider.com,jane.smith@payments.com,Johnson Bob,01/16/2025,Routine Visit,60,10,70
```

## Common Issues & Solutions

### Issue: "Loading..." in Review Page
**Solution**: 
- Check CSV upload was successful
- Verify visit dates are in MM/DD/YYYY format
- Ensure MongoDB connection is working

### Issue: Email Not Sending
**Solution**:
- For development: Check server logs for Ethereal preview URLs
- For production: Verify SMTP settings in `.env.local`

### Issue: Database Connection Failed
**Solution**:
- Verify MongoDB is running
- Check `MONGODB_URI` format
- Ensure database permissions

## Production Deployment Notes

1. **Environment Variables**
   - Use strong, unique secrets
   - Configure real SMTP for email sending
   - Use MongoDB Atlas or secure MongoDB instance

2. **Security**
   - Enable HTTPS
   - Use environment-specific configurations
   - Regular secret rotation

3. **Performance**
   - Enable database indexing
   - Configure proper MongoDB connection pooling
   - Monitor application performance

## Support

For technical issues:
1. Check this setup guide
2. Review application logs
3. Verify environment configuration
4. Test with sample data first
