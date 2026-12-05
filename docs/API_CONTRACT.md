# API Contract - SKILLIFY Backend REST Services

This document defines the REST API contract between the **Skillify Frontend** and the **Spring Boot / Node.js Backend**.

## Base URL
`http://localhost:8080/api`

---

## 1. Authentication Endpoints

### `POST /auth/login`
Authenticates an employee using their ID/Email and password.

- **Request Body:**
  ```json
  {
    "identifier": "159838", // Email or Employee ID
    "password": "user123"
  }
  ```
- **Response (200 OK):**
  ```json
  {
    "token": "jwt-bearer-token-string",
    "user": {
      "id": "159838",
      "name": "Shreyasi Dey",
      "email": "shreyasi.dey@skillify.com",
      "role": "ADMIN", // ADMIN | MANAGER | EMPLOYEE
      "department": "Human Resources",
      "designation": "HR Director & Admin",
      "manager": "Executive Board",
      "joinedDate": "2021-03-15",
      "avatar": "https://..."
    }
  }
  ```

---

## 2. Skills Endpoints

### `GET /skills`
Retrieves a list of skills.

- **Query Parameters:** `userId` (optional)
- **Response (200 OK):**
  ```json
  [
    {
      "id": "s1",
      "employeeId": "160122",
      "name": "React",
      "category": "Programming Languages",
      "proficiency": "Expert", // Beginner | Intermediate | Advanced | Expert
      "yearsOfExperience": 4,
      "lastUsed": "2026-12-01",
      "notes": "Core frontend tech stack"
    }
  ]
  ```

---

## 3. Certifications Endpoints

### `GET /certifications`
Retrieves a list of certifications.

- **Query Parameters:** `userId` (optional)
- **Response (200 OK):**
  ```json
  [
    {
      "id": "c1",
      "employeeId": "160122",
      "name": "Microsoft Azure Fundamentals",
      "issuingOrganisation": "Microsoft",
      "credentialId": "AZ-900-88492",
      "issueDate": "2024-01-15",
      "expiryDate": "2027-01-15",
      "proofUrl": "/sample-cert.pdf",
      "status": "Completed"
    }
  ]
  ```
