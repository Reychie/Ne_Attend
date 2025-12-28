<?php
class AttendanceTracker {
    private $db;

    public function __construct($database) {
        $this->db = $database;
    }

    // Update attendance status
    public function updateAttendance($sessionId, $userId, $joinTime, $duration) {
        $query = "INSERT OR REPLACE INTO attendance (session_id, user_id, join_time, duration, status)
                 VALUES (?, ?, ?, ?, 
                 CASE 
                    WHEN (SELECT COUNT(*) FROM attendance WHERE session_id = ? AND user_id = ?) > 0 
                    THEN (SELECT status FROM attendance WHERE session_id = ? AND user_id = ?)
                    ELSE 'present'
                 END)";
        
        $stmt = $this->db->prepare($query);
        $stmt->execute([$sessionId, $userId, $joinTime, $duration, $sessionId, $userId, $sessionId, $userId]);
    }

    // Mark absences
    public function markAbsences($sessionId) {
        $query = "INSERT INTO attendance (session_id, user_id, status)
                 SELECT s.session_id, gm.user_id, 'absent'
                 FROM sessions s
                 JOIN group_members gm ON s.group_id = gm.group_id
                 LEFT JOIN attendance a ON s.session_id = a.session_id 
                    AND gm.user_id = a.user_id
                 WHERE s.session_id = ? AND a.attendance_id IS NULL";
        
        $stmt = $this->db->prepare($query);
        $stmt->execute([$sessionId]);
    }

    // Get attendance summary
    public function getAttendanceSummary($groupId) {
        $query = "SELECT 
                    u.first_name, 
                    u.last_name,
                    COUNT(CASE WHEN a.status = 'present' THEN 1 END) as present_count,
                    COUNT(CASE WHEN a.status = 'late' THEN 1 END) as late_count,
                    COUNT(CASE WHEN a.status = 'absent' THEN 1 END) as absent_count
                 FROM users u
                 JOIN group_members gm ON u.user_id = gm.user_id
                 LEFT JOIN attendance a ON u.user_id = a.user_id
                 WHERE gm.group_id = ?
                 GROUP BY u.user_id";
        
        $stmt = $this->db->prepare($query);
        $stmt->execute([$groupId]);
        return $stmt->fetchAll(PDO::FETCH_ASSOC);
    }
}