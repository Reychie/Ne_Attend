# 🚀 Quick Start Guide - New Features

## Getting Started in 5 Minutes

### 1️⃣ Start Your Servers

**Terminal 1 - Backend:**
```bash
cd Backend
node server.js
```
✅ Server should start on `http://localhost:8000`

**Terminal 2 - Frontend:**
```bash
npm run dev
```
✅ App should start on `http://localhost:5173` (or your configured port)

---

### 2️⃣ Navigate to New Features

#### For Instructors:
After logging in as an instructor, you'll see new navigation options:

1. **ASSIGNMENTS** 📝
   - Create assignments for students
   - Set due dates, points, and types
   - Track submission counts

2. **GRADEBOOK** 📚  
   - View student submissions
   - Grade with points and feedback
   - Export grades to CSV

3. **ANALYTICS** 📊
   - View class performance metrics
   - See submission trends
   - Track student progress

4. **ANNOUNCEMENTS** 📢
   - Post class announcements
   - Set priority levels
   - Pin important updates

#### For Students:
After logging in as a student, you'll see:

1. **ASSIGNMENTS** ✍️
   - View all assignments
   - Submit your work
   - Track your grades

2. **ANNOUNCEMENTS** 📬
   - Read instructor announcements
   - See priority updates
   - Track unread messages

---

### 3️⃣ Try These Common Tasks

#### Create Your First Assignment (Instructor):
1. Click "ASSIGNMENTS" in sidebar
2. Click "CREATE ASSIGNMENT" button
3. Fill in:
   - Title: "Week 1 Essay"
   - Description: "Write about..."
   - Due Date: Select date
   - Points: 100
   - Type: Essay
4. Click "Create"
5. ✅ Assignment created!

#### Submit an Assignment (Student):
1. Click "ASSIGNMENTS" in sidebar
2. Find the assignment card
3. Click "SUBMIT" button
4. Enter your submission text
5. Click "Submit Assignment"
6. ✅ Submission sent!

#### Grade a Submission (Instructor):
1. Click "GRADEBOOK" in sidebar
2. Select assignment from dropdown
3. Click "Grade" button on a submission
4. Enter grade (e.g., 85)
5. Add feedback (optional)
6. Click "Submit Grade"
7. ✅ Grade saved!

#### Post an Announcement (Instructor):
1. Click "ANNOUNCEMENTS" in sidebar
2. Click "POST ANNOUNCEMENT"
3. Fill in title and content
4. Set priority level
5. Click "Post"
6. ✅ Announcement posted!

---

### 4️⃣ Key Features

| Feature | Instructor | Student |
|---------|-----------|---------|
| **Assignments** | Create, Edit, Delete | View, Submit |
| **Grading** | Grade with feedback, Export CSV | View grades |
| **Analytics** | Class metrics, Charts | (Coming soon) |
| **Announcements** | Post, Edit, Delete | Read, Mark as read |

---

### 5️⃣ Understanding the Interface

#### Color Codes:
- 🟢 **Green (#7CFC00)** - Success, Active
- 🟡 **Yellow (#FFD600)** - Warning, Edit action
- 🔴 **Red (#ff4136)** - Danger, Delete, Urgent
- 🔵 **Purple (#201B51)** - Primary actions
- 📊 **Blue (#2196F3)** - Information

#### Status Indicators:
**Assignments:**
- `Active` - Currently available
- `Closed` - No longer accepting submissions
- `Draft` - Not yet published

**Submissions:**
- `Pending` - Not yet submitted
- `Submitted` - Awaiting grade
- `Graded` - Complete with grade
- `Late` - Submitted after deadline
- `Overdue` - Missed deadline

---

### 6️⃣ Pro Tips

1. **Export Grades:** Click "Export CSV" in Gradebook for easy reporting
2. **Filter Assignments:** Use status filters to find what you need quickly
3. **Pin Announcements:** Pin important announcements to keep them at top
4. **Priority Levels:** Use urgent priority for time-sensitive announcements
5. **Statistics:** Student assignment page shows helpful stats at top

---

### 7️⃣ Troubleshooting

**Issue:** Can't see new pages
- ✅ **Fix:** Make sure you're logged in as the correct role (instructor/student)

**Issue:** "Failed to fetch" errors
- ✅ **Fix:** Check that backend server is running on port 8000

**Issue:** Changes not showing
- ✅ **Fix:** Refresh the page or restart the dev server

**Issue:** Can't create assignment
- ✅ **Fix:** Ensure all required fields (*) are filled

---

### 8️⃣ API Endpoints (For Testing)

#### Test with curl or Postman:

**Create Assignment:**
```bash
POST http://localhost:8000/api/assignments
Content-Type: application/json

{
  "title": "Test Assignment",
  "description": "Test description",
  "dueDate": "2025-12-31",
  "points": 100,
  "type": "Essay",
  "instructorId": "YOUR_INSTRUCTOR_ID"
}
```

**Get Instructor Analytics:**
```bash
GET http://localhost:8000/api/analytics/instructor/YOUR_INSTRUCTOR_ID
```

---

### 9️⃣ Next Steps

After mastering the basics:

1. **Explore Analytics** - View detailed performance metrics
2. **Try Bulk Actions** - Grade multiple submissions
3. **Use Filters** - Find specific assignments or submissions
4. **Export Data** - Download gradebook as CSV

---

### 🔟 Need Help?

**Check the Documentation:**
- `IMPLEMENTATION_SUMMARY.md` - Complete technical details
- `FEATURES_COMPLETED.md` - What's implemented
- `enhance-student.plan.md` - Original plan

**Common Questions:**

**Q: How do I add file uploads to assignments?**
A: Currently supports text submissions. File upload can be added using multer middleware on backend.

**Q: Can students edit submissions?**
A: Yes! Students can resubmit before the due date.

**Q: How do I bulk grade?**
A: Currently grade individually. Bulk grading can be added as an enhancement.

**Q: Can I schedule announcements?**
A: Backend supports it (expiresAt field). Frontend can be enhanced for this.

---

## 🎉 You're Ready!

Start by creating your first assignment or posting an announcement. The interface is intuitive and follows consistent patterns throughout.

**Happy Teaching & Learning!** 📚✨

---

**Quick Recap:**
1. ✅ Backend running on :8000
2. ✅ Frontend running on :5173
3. ✅ Login as instructor or student
4. ✅ Navigate to new features in sidebar
5. ✅ Start creating and managing content

---

*Last Updated: Current Implementation*

