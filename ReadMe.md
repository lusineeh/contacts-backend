# Contacts Backend API

A simple Contacts Management API built with Node.js and Express.

This project supports user registration and authentication and allows
authenticated users to create, view, and edit their own contacts.
Each user can only access and manage their own data.

## Features

- User registration
- User login with JWT authentication
- Create contacts
- Retrieve a user's contacts
- Edit existing contacts
- Data isolation between users

## Tech Stack

- Node.js
- Express
- JWT (jsonwebtoken)
- bcrypt
- File-based JSON storage

## Setup & Run

### Requirements
- Node.js installed

### Install dependencies
```bash
npm install
```

### Start the server
```bash
npm start
```

The server will run at:
```
http://localhost:3000
```

## API Endpoints

### Authentication

- POST `/api/auth/register`  
  Register a new user

- POST `/api/auth/login`  
  Login and receive a JWT token

### Contacts (Protected)

All contacts endpoints require an Authorization header:

```
Authorization: Bearer <token>
```

- POST `/api/contacts`  
  Create a new contact

- GET `/api/contacts`  
  Retrieve the logged-in user's contacts

- PUT `/api/contacts/:id`  
  Edit an existing contact (only if owned by the user)

## Notes

This repository includes sample test users and contacts created during
development to demonstrate functionality and verify that users cannot
access or modify other users’ data.

These users are for testing purposes only.
