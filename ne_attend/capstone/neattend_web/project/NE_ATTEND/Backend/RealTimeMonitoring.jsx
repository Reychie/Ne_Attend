<?php
class RealTimeMonitoring {
    private $db;
    private $meetIntegration;

    public function __construct($database, $googleMeetIntegration) {
        $this->db = $database;
        $this->meetIntegration = $googleMeetIntegration;
    }

    // Start session monitoring
    public function startSessionMonitoring($sessionId) {
        $query = "UPDATE sessions SET status = 'ongoing' WHERE session_id = ?";
        $stmt = $this->db->prepare($query);
        $stmt->execute([$sessionId]);

        // Start periodic monitoring
        while (true) {
            $this->meetIntegration->trackAttendance($sessionId);
            sleep(30); // Check every 30 seconds
        }
    }

    // Get current session status
    public function getCurrentSessionStatus($sessionId) {
        $query = "SELECT 
                    u.first_name,
                    u.last_name,
                    a.join_time,
                    a.duration,
                    a.status
                 FROM attendance a
                 JOIN users u ON a.user_id = u.user_id
                 WHERE a.session_id = ?
                 ORDER BY a.join_time DESC";
        
        $stmt = $this->db->prepare($query);
        $stmt->execute([$sessionId]);
        return $stmt->fetchAll(PDO::FETCH_ASSOC);
    }
}