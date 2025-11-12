# 📮 Postman Collection Setup Guide

## Quick Import for Testing

### Option 1: Manual Setup

1. Open Postman
2. Create a new Collection named "Cabinet Médical API"
3. Add an Environment with these variables:
   - `baseURL` = `http://localhost:5000`
   - `token` = (will be set automatically after login)

### Option 2: Import Collection

Create a JSON file with this structure and import it into Postman:

```json
{
  "info": {
    "name": "Cabinet Médical API",
    "schema": "https://schema.getpostman.com/json/collection/v2.1.0/collection.json"
  },
  "variable": [
    {
      "key": "baseURL",
      "value": "http://localhost:5000"
    },
    {
      "key": "token",
      "value": ""
    }
  ]
}
```

## Essential Requests to Add

### 1. Login (Get Token)

```
POST {{baseURL}}/api/auth/login
Body (JSON):
{
  "email": "admin@cabinet.com",
  "password": "admin123456"
}

Tests Tab (to auto-save token):
pm.test("Save token", function() {
    var jsonData = pm.response.json();
    pm.environment.set("token", jsonData.data.token);
});
```

### 2. Get Current User

```
GET {{baseURL}}/api/auth/me
Headers:
Authorization: Bearer {{token}}
```

### 3. Get All Patients

```
GET {{baseURL}}/api/patients
Headers:
Authorization: Bearer {{token}}
```

### 4. Create Patient

```
POST {{baseURL}}/api/patients
Headers:
Authorization: Bearer {{token}}
Content-Type: application/json

Body:
{
  "firstName": "Test",
  "lastName": "Patient",
  "dateOfBirth": "1990-01-01",
  "gender": "Homme",
  "phone": "0612345678"
}
```

### 5. Get Dashboard Stats

```
GET {{baseURL}}/api/dashboard/stats
Headers:
Authorization: Bearer {{token}}
```

## Thunder Client (VS Code)

If using Thunder Client extension:

1. Install Thunder Client from VS Code extensions
2. Create new Collection
3. Set environment variable: `baseURL` = `http://localhost:5000`
4. Add requests as shown above

## Testing Workflow

1. **Login** to get token
2. Token auto-saves to environment
3. All other requests use `{{token}}` automatically
4. Test all CRUD operations
5. Verify role-based access

## Tips

- Use folders to organize requests by feature
- Set up pre-request scripts for common operations
- Use environment variables for different stages (dev, prod)
- Save example responses for documentation

## Common Headers

All protected routes need:

```
Authorization: Bearer {{token}}
Content-Type: application/json
```

## Response Format

All responses follow this structure:

```json
{
  "success": true/false,
  "message": "...",
  "data": { ... }
}
```

Errors:

```json
{
  "success": false,
  "message": "Error message",
  "errors": [ ... ] // for validation errors
}
```
