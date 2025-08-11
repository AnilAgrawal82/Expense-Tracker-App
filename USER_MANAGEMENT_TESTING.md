# User Management Testing Guide

This document outlines how to test all the enhanced user management features in the Financial App.

## Prerequisites

1. Start the development server: `npm run dev`
2. Open the app in your browser (usually http://localhost:5173)
3. Navigate to Settings → User Management

## Features to Test

### 1. Enhanced User Interface

#### Search Functionality
- **Test**: Type names or email addresses in the search box
- **Expected**: Users list filters in real-time
- **Validation**: Only matching users should appear

#### Sorting Options
- **Test**: Use the sort dropdown to test different options:
  - Newest First (default)
  - Oldest First
  - Name A-Z
  - Name Z-A
  - Email A-Z
  - Email Z-A
- **Expected**: Users list reorders based on selection
- **Validation**: Order should change immediately

#### User Selection
- **Test**: Click checkboxes next to individual users
- **Expected**: Users get selected/deselected
- **Validation**: 
  - Selected count appears in bulk actions bar
  - "Select All" checkbox reflects current state

#### Bulk Actions
- **Test**: Select multiple users and use bulk delete
- **Expected**: Confirmation dialog appears, selected users get deleted
- **Validation**: Users removed from list and localStorage

### 2. Create User Modal

#### Opening Modal
- **Test**: Click "Add User" button
- **Expected**: Modal opens with empty form
- **Validation**: Form fields are empty and focused

#### Form Validation
- **Test**: Try submitting with missing fields
- **Expected**: Alert shows "Please fill in all fields"
- **Validation**: Form doesn't submit with incomplete data

#### Duplicate Email Prevention
- **Test**: Try creating user with existing email
- **Expected**: Alert shows "Email already exists"
- **Validation**: Duplicate user not created

#### Successful Creation
- **Test**: Fill all fields with valid, unique data
- **Expected**: User created, modal closes, new user appears in list
- **Validation**: User saved to localStorage and visible immediately

### 3. User Statistics

#### Individual User Stats
- **Test**: Check stats shown for each user (expenses, budgets, reminders)
- **Expected**: Shows current counts from localStorage
- **Validation**: Numbers reflect actual data in the app

#### Global Statistics
- **Test**: Check stats cards at the top (Total Users, Latest Registration, Security)
- **Expected**: Accurate counts and information
- **Validation**: Total Users matches actual count

### 4. Export Functionality

#### Export Data
- **Test**: Click "Export" button
- **Expected**: JSON file downloads with user data
- **Validation**: 
  - File contains user data without passwords
  - Includes metadata (export timestamp, user count)
  - File named with current date

### 5. Password Management

#### Password Visibility Toggle
- **Test**: Click eye/eye-off icons next to passwords
- **Expected**: Password switches between hidden (dots) and visible
- **Validation**: All passwords start hidden, toggle works per user

### 6. User Deletion

#### Individual Delete
- **Test**: Click delete button for a specific user
- **Expected**: User removed immediately
- **Validation**: 
  - User removed from localStorage
  - If current user deleted, forced logout occurs

#### Clear All Users
- **Test**: Click "Clear All Users" button
- **Expected**: Confirmation dialog, all users deleted, forced logout
- **Validation**: localStorage cleared, app returns to login

### 7. Refresh Functionality

#### Data Refresh
- **Test**: Click "Refresh" button
- **Expected**: User list reloads from localStorage
- **Validation**: Any external changes to localStorage are reflected

## Sample Test Data

### Create Test Users
Create these users to test search and sorting:

1. **User 1**
   - Name: Alice Johnson
   - Email: alice@example.com
   - Password: test123

2. **User 2**
   - Name: Bob Smith
   - Email: bob@example.com
   - Password: test456

3. **User 3**
   - Name: Charlie Brown
   - Email: charlie@example.com
   - Password: test789

4. **User 4**
   - Name: Diana Prince
   - Email: diana@example.com
   - Password: test000

### Search Test Cases
- Search "alice" → Should show Alice Johnson
- Search "@example" → Should show all users
- Search "Smith" → Should show Bob Smith
- Search "xyz" → Should show no users

### Sort Test Cases
- Name A-Z → Alice, Bob, Charlie, Diana
- Name Z-A → Diana, Charlie, Bob, Alice
- Email A-Z → alice@, bob@, charlie@, diana@
- Newest First → Latest created user first

## Security Notes

- **Password Storage**: Passwords are visible in this demo for testing purposes
- **Local Storage**: All data stored locally in browser
- **Production Warning**: Security information panel explains demo limitations

## Troubleshooting

### Common Issues
1. **Users not appearing**: Check browser console for errors
2. **Export not working**: Ensure browser allows downloads
3. **Modal not opening**: Check for JavaScript errors
4. **Search not working**: Verify input field is focused

### Browser Compatibility
- **Chrome/Edge**: Full functionality
- **Firefox**: Full functionality
- **Safari**: Full functionality
- **Mobile browsers**: Responsive design adapts

## Success Criteria

All features should work as described with:
- ✅ No console errors
- ✅ Smooth interactions
- ✅ Data persistence
- ✅ Responsive design
- ✅ Proper validation
- ✅ Security warnings displayed

## Next Steps

After testing, consider:
1. Performance optimization for large user lists
2. Advanced filtering options
3. User role management
4. Audit logs
5. Backend integration
