import { useEffect, useRef, useState } from "react";

type RecordingState = "idle" | "recording" | "ready" | "error";

export function VoiceStudio() {
  const [state, setState] = useState<RecordingState>("idle");
  const [seconds, setSeconds] = useState(0);
  const [audioUrl, setAudioUrl] = useState("");
  const [error, setError] = useState("");
  const recorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const stopTimer = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = null;
  };

  const stopRecording = () => {
    stopTimer();
    if (recorderRef.current?.state === "recording") recorderRef.current.stop();
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
  };

  useEffect(() => {
    return () => {
      stopTimer();
      if (recorderRef.current?.state === "recording") recorderRef.current.stop();
      streamRef.current?.getTracks().forEach((track) => track.stop());
      if (audioUrl) URL.revokeObjectURL(audioUrl);
    };
  }, [audioUrl]);

  const startRecording = async () => {
    setError("");
    setSeconds(0);
    if (audioUrl) {
      URL.revokeObjectURL(audioUrl);
      setAudioUrl("");
    }
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") {
      setState("error");
      setError("Voice recording is not supported in this browser.");
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      chunksRef.current = [];
      const recorder = new MediaRecorder(stream);
      recorderRef.current = recorder;
      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) chunksRef.current.push(event.data);
      };
      recorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: recorder.mimeType || "audio/webm" });
        if (blob.size > 0) {
          setAudioUrl(URL.createObjectURL(blob));
          setState("ready");
        }
      };
      recorder.start();
      setState("recording");
      let elapsed = 0;
      timerRef.current = setInterval(() => {
        elapsed += 1;
        setSeconds(elapsed);
        if (elapsed >= 15) stopRecording();
      }, 1000);
    } catch {
      streamRef.current?.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
      setState("error");
      setError("Microphone access was not available. You can allow access in your browser settings and try again.");
    }
  };

  return (
    <div className="voice-studio">
      <div className="voice-studio-topline">
        <span>Browser voice preview</span>
        <span>00:{String(seconds).padStart(2, "0")} / 00:15</span>
      </div>
      <div className={`waveform ${state === "recording" ? "is-recording" : ""}`} aria-hidden="true">
        {[12, 24, 18, 36, 52, 28, 42, 66, 48, 74, 56, 34, 62, 44, 70, 38, 54, 30, 42, 22, 14].map((height, index) => (
          <span key={index} style={{ height }} />
        ))}
      </div>

      {state !== "ready" && (
        <div className={`record-control ${state === "recording" ? "is-recording" : ""}`}>
          <div className="record-progress" style={{ transform: `scaleX(${seconds / 15})` }} aria-hidden="true" />
          {state === "recording" ? (
            <button type="button" onClick={stopRecording} className="record-button">
              Stop recording
            </button>
          ) : (
            <button type="button" onClick={startRecording} className="record-button">
              {state === "error" ? "Try recording again" : "Record a voice wish"}
            </button>
          )}
        </div>
      )}

      {state === "ready" && audioUrl && (
        <div className="recording-ready">
          <audio controls src={audioUrl} aria-label="Your recorded voice wish" />
          <button type="button" className="text-button" onClick={startRecording}>Record another</button>
        </div>
      )}
      {error && <p className="form-error" role="alert">{error}</p>}
      <p className="voice-privacy">Your preview stays in this tab and disappears when you leave.</p>
    </div>
  );
}
