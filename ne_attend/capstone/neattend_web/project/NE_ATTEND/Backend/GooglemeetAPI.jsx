<?php
// Google Meet API Integration
require_once 'vendor/autoload.php';

class GoogleMeetIntegration {
    private $client;
    private $service;

    public function __construct() {
        $this->client = new Google_Client();
        $this->client->setAuthConfig('credentials.json');
        $this->client->addScope(Google_Service_Calendar::CALENDAR);
        $this->service = new Google_Service_Calendar($this->client);
    }

    // Create Google Meet session
    public function createMeeting($groupId, $title, $startTime, $duration) {
        $event = new Google_Service_Calendar_Event([
            'summary' => $title,
            'start' => ['dateTime' => $startTime],
            'end' => ['dateTime' => date('c', strtotime($startTime . ' + ' . $duration . ' minutes'))],
            'conferenceData' => [
                'createRequest' => [
                    'requestId' => uniqid(),
                    'conferenceSolutionKey' => ['type' => 'hangoutsMeet']
                ]
            ]
        ]);

        $event = $this->service->events->insert('primary', $event, ['conferenceDataVersion' => 1]);
        return $event->hangoutLink;
    }

    // Monitor attendance
    public function trackAttendance($sessionId) {
        // Connect to Google Meet API
        $participants = $this->service->meetings->participants->list($sessionId);
        
        foreach ($participants as $participant) {
            $this->updateAttendance(
                $sessionId,
                $participant->userId,
                $participant->joinTime,
                $participant->duration
            );
        }
    }
}