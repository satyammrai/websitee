# Print & Design - Luxury Boutique E-commerce

## 🚀 PRE-FLIGHT CHECK (READ BEFORE DEPLOYING)

Your app is configured and ready. Here is your final checklist to ensure orders flow into your Google Sheet:

### 1. The Spreadsheet
- Open your Google Sheet.
- **IMPORTANT:** Leave it completely blank. Do not add headers manually. The script will create "Orders" and "System Logs" tabs for you on the first "Place Order" click.

### 2. The Apps Script
- Make sure you followed the "Deploy" steps: **New Deployment** > **Web App** > **Execute as: Me** > **Who has access: Anyone**.
- Ensure you clicked "Authorize Access" and went through the "Advanced > Go to project" steps.

### 3. Troubleshooting (If orders don't appear)
- **Check the "System Logs" tab:** If the website is talking to the sheet but something is wrong, the error message will appear here.
- **Check Deployment URL:** Ensure your URL in `App.tsx` matches your Apps Script "Web App" URL exactly.
- **CORS Errors:** If you see a CORS error in the browser console, don't worry. The script uses `no-cors` mode, which means it sends the data successfully even if the browser doesn't "see" the "Success" message back.

### 4. Direct Support
- If you need to change the notification email, update the `ownerEmail` variable in the Apps Script and **Re-deploy** (you must click 'New Deployment' or 'Edit' > 'New Version' for changes to take effect).

---
**Print & Design Studio** - *Hand-finished Luxury since 2022.*