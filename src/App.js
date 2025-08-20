import React, { useState, useEffect } from "react";
import {
  Play,
  Pause,
  Square,
  Calendar,
  Clock,
  Zap,
  MapPin,
  Download,
  Settings,
} from "lucide-react";

const JoggingTracker = () => {
  const [isRunning, setIsRunning] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [time, setTime] = useState(0);
  const [distance, setDistance] = useState(0);
  const [userWeight, setUserWeight] = useState(70);
  const [sessions, setSessions] = useState([]);
  const [showSettings, setShowSettings] = useState(false);
  const [reminderTime, setReminderTime] = useState("07:00");
  const [reminderDays, setReminderDays] = useState([
    "Monday",
    "Wednesday",
    "Friday",
  ]);

  // Timer effect
  useEffect(() => {
    let interval = null;
    if (isRunning && !isPaused) {
      interval = setInterval(() => {
        setTime((time) => time + 1);
        // Simulate distance increase (adjust based on average speed)
        setDistance((distance) => distance + 0.002); // ~7.2 km/h average
      }, 1000);
    } else {
      clearInterval(interval);
    }
    return () => clearInterval(interval);
  }, [isRunning, isPaused]);

  // Calculate calories burned (METs formula)
  const calculateCalories = (timeInSeconds, weightInKg) => {
    const hours = timeInSeconds / 3600;
    const MET = 8; // MET value for jogging
    return Math.round(MET * weightInKg * hours);
  };

  // Format time display
  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs
      .toString()
      .padStart(2, "0")}`;
  };

  // Start jogging
  const startJogging = () => {
    setIsRunning(true);
    setIsPaused(false);
  };

  // Pause jogging
  const pauseJogging = () => {
    setIsPaused(!isPaused);
  };

  // Stop and save session
  const stopJogging = () => {
    if (time > 0) {
      const session = {
        id: Date.now(),
        date: new Date().toLocaleString("id-ID"),
        duration: time,
        distance: distance.toFixed(2),
        calories: calculateCalories(time, userWeight),
        pace: time > 0 ? (time / 60 / distance).toFixed(2) : 0,
      };
      setSessions([session, ...sessions]);

      // Add to Google Calendar
      addToGoogleCalendar(session);
    }

    setIsRunning(false);
    setIsPaused(false);
    setTime(0);
    setDistance(0);
  };

  // Add session to Google Calendar
  const addToGoogleCalendar = (session) => {
    const title = encodeURIComponent(`Jogging Session - ${session.distance}km`);
    const details = encodeURIComponent(
      `Durasi: ${formatTime(session.duration)}\n` +
        `Jarak: ${session.distance} km\n` +
        `Kalori: ${session.calories} kal\n` +
        `Pace: ${session.pace} min/km`
    );
    const startTime = new Date();
    const endTime = new Date(startTime.getTime() + session.duration * 1000);

    const googleCalendarUrl = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${title}&dates=${
      startTime.toISOString().replace(/[-:]/g, "").split(".")[0]
    }Z/${
      endTime.toISOString().replace(/[-:]/g, "").split(".")[0]
    }Z&details=${details}`;

    window.open(googleCalendarUrl, "_blank");
  };

  // Set jogging reminders
  const setReminders = () => {
    reminderDays.forEach((day) => {
      const title = encodeURIComponent("Waktu Jogging! 🏃‍♂️");
      const details = encodeURIComponent(
        "Jangan lupa jogging hari ini untuk menjaga kesehatan!"
      );

      // Calculate next occurrence of the day
      const today = new Date();
      const dayNames = [
        "Sunday",
        "Monday",
        "Tuesday",
        "Wednesday",
        "Thursday",
        "Friday",
        "Saturday",
      ];
      const targetDay = dayNames.indexOf(day);
      const daysUntilTarget = (targetDay + 7 - today.getDay()) % 7;
      const reminderDate = new Date(
        today.getTime() + daysUntilTarget * 24 * 60 * 60 * 1000
      );

      const [hours, minutes] = reminderTime.split(":");
      reminderDate.setHours(parseInt(hours), parseInt(minutes), 0, 0);

      const startTime =
        reminderDate.toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";
      const endTime =
        new Date(reminderDate.getTime() + 30 * 60 * 1000)
          .toISOString()
          .replace(/[-:]/g, "")
          .split(".")[0] + "Z";

      const googleCalendarUrl = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${title}&dates=${startTime}/${endTime}&details=${details}&recur=RRULE:FREQ=WEEKLY`;

      window.open(googleCalendarUrl, "_blank");
    });
  };

  // Export sessions to text file
  const exportSessions = () => {
    let content = "LAPORAN JOGGING\n";
    content += "================\n\n";

    sessions.forEach((session, index) => {
      content += `Sesi ${index + 1}\n`;
      content += `Tanggal: ${session.date}\n`;
      content += `Durasi: ${formatTime(session.duration)}\n`;
      content += `Jarak: ${session.distance} km\n`;
      content += `Kalori: ${session.calories} kal\n`;
      content += `Pace: ${session.pace} min/km\n`;
      content += "------------------------\n";
    });

    const totalDistance = sessions.reduce(
      (sum, session) => sum + parseFloat(session.distance),
      0
    );
    const totalCalories = sessions.reduce(
      (sum, session) => sum + session.calories,
      0
    );
    const totalTime = sessions.reduce(
      (sum, session) => sum + session.duration,
      0
    );

    content += `\nRINGKASAN TOTAL:\n`;
    content += `Total Sesi: ${sessions.length}\n`;
    content += `Total Jarak: ${totalDistance.toFixed(2)} km\n`;
    content += `Total Waktu: ${formatTime(totalTime)}\n`;
    content += `Total Kalori: ${totalCalories} kal\n`;

    const blob = new Blob([content], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "laporan-jogging.txt";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const currentCalories = calculateCalories(time, userWeight);

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-400 via-blue-500 to-purple-600 p-4">
      <div className="max-w-md mx-auto bg-white rounded-2xl shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-green-500 to-blue-600 p-6 text-white">
          <div className="flex justify-between items-center">
            <h1 className="text-2xl font-bold">Jogging Tracker</h1>
            <Settings
              className="w-6 h-6 cursor-pointer"
              onClick={() => setShowSettings(!showSettings)}
            />
          </div>
        </div>

        {/* Settings Panel */}
        {showSettings && (
          <div className="p-4 bg-gray-50 border-b">
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Berat Badan (kg)
                </label>
                <input
                  type="number"
                  value={userWeight}
                  onChange={(e) => setUserWeight(Number(e.target.value))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Waktu Pengingat
                </label>
                <input
                  type="time"
                  value={reminderTime}
                  onChange={(e) => setReminderTime(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Hari Pengingat
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    "Monday",
                    "Tuesday",
                    "Wednesday",
                    "Thursday",
                    "Friday",
                    "Saturday",
                    "Sunday",
                  ].map((day) => (
                    <label key={day} className="flex items-center">
                      <input
                        type="checkbox"
                        checked={reminderDays.includes(day)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setReminderDays([...reminderDays, day]);
                          } else {
                            setReminderDays(
                              reminderDays.filter((d) => d !== day)
                            );
                          }
                        }}
                        className="mr-2"
                      />
                      <span className="text-sm">{day}</span>
                    </label>
                  ))}
                </div>
              </div>

              <button
                onClick={setReminders}
                className="w-full bg-green-500 text-white py-2 px-4 rounded-lg hover:bg-green-600 transition-colors flex items-center justify-center"
              >
                <Calendar className="w-4 h-4 mr-2" />
                Set Pengingat Google Calendar
              </button>
            </div>
          </div>
        )}

        {/* Main Timer Display */}
        <div className="p-6">
          <div className="text-center mb-8">
            <div className="text-6xl font-mono font-bold text-gray-800 mb-4">
              {formatTime(time)}
            </div>

            {/* Stats Row */}
            <div className="grid grid-cols-3 gap-4 mb-6">
              <div className="bg-blue-50 p-3 rounded-xl">
                <MapPin className="w-5 h-5 text-blue-600 mx-auto mb-1" />
                <div className="text-sm text-gray-600">Jarak</div>
                <div className="font-bold text-blue-600">
                  {distance.toFixed(2)} km
                </div>
              </div>

              <div className="bg-red-50 p-3 rounded-xl">
                <Zap className="w-5 h-5 text-red-600 mx-auto mb-1" />
                <div className="text-sm text-gray-600">Kalori</div>
                <div className="font-bold text-red-600">
                  {currentCalories} kal
                </div>
              </div>

              <div className="bg-green-50 p-3 rounded-xl">
                <Clock className="w-5 h-5 text-green-600 mx-auto mb-1" />
                <div className="text-sm text-gray-600">Pace</div>
                <div className="font-bold text-green-600">
                  {distance > 0 ? (time / 60 / distance).toFixed(1) : "0.0"}{" "}
                  min/km
                </div>
              </div>
            </div>

            {/* Control Buttons */}
            <div className="flex justify-center space-x-4">
              {!isRunning ? (
                <button
                  onClick={startJogging}
                  className="bg-green-500 hover:bg-green-600 text-white px-8 py-4 rounded-full flex items-center font-semibold transition-colors"
                >
                  <Play className="w-5 h-5 mr-2" />
                  Mulai
                </button>
              ) : (
                <>
                  <button
                    onClick={pauseJogging}
                    className="bg-yellow-500 hover:bg-yellow-600 text-white px-6 py-4 rounded-full flex items-center font-semibold transition-colors"
                  >
                    <Pause className="w-5 h-5 mr-2" />
                    {isPaused ? "Lanjut" : "Pause"}
                  </button>

                  <button
                    onClick={stopJogging}
                    className="bg-red-500 hover:bg-red-600 text-white px-6 py-4 rounded-full flex items-center font-semibold transition-colors"
                  >
                    <Square className="w-5 h-5 mr-2" />
                    Stop
                  </button>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Session History */}
        {sessions.length > 0 && (
          <div className="border-t bg-gray-50">
            <div className="p-4">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-semibold">Riwayat Jogging</h3>
                <button
                  onClick={exportSessions}
                  className="bg-blue-500 text-white px-3 py-2 rounded-lg hover:bg-blue-600 transition-colors flex items-center text-sm"
                >
                  <Download className="w-4 h-4 mr-1" />
                  Export
                </button>
              </div>

              <div className="space-y-3 max-h-64 overflow-y-auto">
                {sessions.slice(0, 5).map((session) => (
                  <div
                    key={session.id}
                    className="bg-white p-3 rounded-lg shadow-sm"
                  >
                    <div className="flex justify-between items-start">
                      <div>
                        <div className="font-medium text-gray-800">
                          {session.date}
                        </div>
                        <div className="text-sm text-gray-600">
                          {formatTime(session.duration)} • {session.distance} km
                          • {session.calories} kal
                        </div>
                      </div>
                      <button
                        onClick={() => addToGoogleCalendar(session)}
                        className="text-green-600 hover:text-green-800"
                      >
                        <Calendar className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {sessions.length > 5 && (
                <div className="text-center mt-3 text-sm text-gray-500">
                  dan {sessions.length - 5} sesi lainnya...
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default JoggingTracker;
