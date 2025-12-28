# Profile Details Enhancement - Create Account Flow

## Overview
Added comprehensive role-specific profile fields to the Create Account process to capture necessary information for Students, Instructors, and Admins.

## New Component: ProfileDetails.jsx

### Location
`src/CreateAcc/ProfileDetails.jsx`

### Features
- **Dynamic form** that adapts based on user role
- **Role-specific validation** ensures all required fields are filled
- **Responsive design** that works on all screen sizes

## Field Breakdown by Role

### 🎓 Student Profile Fields
1. **Phone Number** (Required) - Contact information
2. **Date of Birth** (Required) - Age verification
3. **Year Level** (Required) - Dropdown: 1st, 2nd, 3rd, or 4th Year
4. **Guardian Name** (Required) - Parent or guardian full name
5. **Guardian Phone** (Required) - Emergency contact

### 👨‍🏫 Instructor Profile Fields
1. **Phone Number** (Required) - Contact information
2. **Office Location** (Required) - e.g., "Room 301, IT Building"
3. **Office Hours** (Required) - e.g., "Mon-Fri: 10:00 AM - 12:00 PM"

### 🔐 Admin Profile Fields
1. **Phone Number** (Required) - Contact information
2. **Office Location** (Required) - Administrative office location
3. **Office Hours** (Required) - Availability schedule

## Updated Flow Sequence

### Previous Flow:
```
FirstName/LastName → Email → Role → SchoolYear/Semester → Dep/Course → Section → UserID → ConCode → Confirm
```

### New Flow:
```
FirstName/LastName → Email → Role → SchoolYear/Semester → Dep/Course → Section → UserID → **Profile Details** → Confirm
```

## Technical Changes

### 1. New Component Created
- `src/CreateAcc/ProfileDetails.jsx` - Role-based profile form

### 2. Modified Files

#### `src/App.jsx`
- Added import for `ProfileDetails` component
- Added routes:
  - `/section/profile-details`
  - `/onlyid/profile-details`
  - `/profile-details/confirm`

#### `src/CreateAcc/Only_ID.jsx`
- Changed navigation from `/onlyid/concode` to `/onlyid/profile-details`

#### `src/CreateAcc/Confirm.jsx`
- Enhanced payload to include all new profile fields
- Added conditional fields based on role:
  - **Student**: `dateOfBirth`, `guardianName`, `guardianPhone`, `yearLevel`
  - **Instructor/Admin**: `officeLocation`, `officeHours`
  - **All**: `phone`

## LocalStorage Keys Used

### Common Fields:
- `ca_phone` - Phone number

### Student-Specific:
- `ca_dateOfBirth` - Date of birth
- `ca_guardianName` - Guardian's full name
- `ca_guardianPhone` - Guardian's phone number
- `ca_yearLevel` - Academic year level

### Instructor/Admin-Specific:
- `ca_officeLocation` - Office room/building location
- `ca_officeHours` - Office availability hours

## Validation Rules

### Phone Number
- Required for all roles
- Format: "+63 912 345 6789"

### Date of Birth (Students only)
- Required
- HTML5 date picker

### Year Level (Students only)
- Required
- Options: 1st Year, 2nd Year, 3rd Year, 4th Year

### Guardian Information (Students only)
- Both name and phone required
- Ensures emergency contact availability

### Office Information (Instructors/Admins only)
- Both location and hours required
- Free text input for flexibility

## UI/UX Features

1. **Responsive Design**
   - Works on desktop, tablet, and mobile
   - Scrollable content for smaller screens

2. **Clear Role Indication**
   - Dynamic subtitle shows current role
   - Only relevant fields displayed

3. **Consistent Styling**
   - Matches existing Create Account theme
   - Purple card with white inputs
   - Green "NEXT" button

4. **Validation Feedback**
   - Required field validation
   - Alert messages for missing data
   - Disabled submit during loading

## Backend Considerations

The registration endpoint (`/api/auth/register`) should be updated to accept these new fields:

```javascript
// Student Payload
{
  ...baseFields,
  phone: string,
  dateOfBirth: string,
  guardianName: string,
  guardianPhone: string,
  yearLevel: string
}

// Instructor/Admin Payload
{
  ...baseFields,
  phone: string,
  officeLocation: string,
  officeHours: string
}
```

## Testing Checklist

- [ ] Student flow completes successfully
- [ ] Instructor flow completes successfully
- [ ] Admin flow completes successfully
- [ ] All validations work correctly
- [ ] Data persists in localStorage
- [ ] Backend receives all fields
- [ ] Responsive on mobile devices
- [ ] Back button works correctly

## Future Enhancements

1. **Profile Photo Upload** - Allow users to upload profile pictures
2. **Address Fields** - Add complete address information
3. **Additional Contact Methods** - Add WhatsApp, Telegram, etc.
4. **Emergency Contacts** - Multiple emergency contacts for students
5. **Specialization Fields** - For instructors to specify their expertise areas

---

**Last Updated:** October 29, 2025
**Version:** 1.0.0

