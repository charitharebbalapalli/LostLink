
import { useEffect, useRef, useState } from "react";
import "./VoiceFormFiller.css";

const languages = {
  English: {
    locale: "en-IN",
    questions: [
      "What is the item name?",
      "Please describe the item.",
      "Which category does the item belong to? Electronics, Documents, Accessories, Bags, Keys, or Others?",
      "Which country?",
      "Which state?",
      "Which district?",
      "Which city?",
      "Which area?",
      "Any nearby landmark? You can say skip.",
      "On which date did you find the item? Please say year, month and day.",
      "What is your name?",
      "What is your email address? Say at for @ and dot for a full stop.",
      "What is your ten digit contact phone number?"
    ],
    done: "All details have been collected successfully."
  },

  Tamil: {
    locale: "ta-IN",
    questions: [
      "பொருளின் பெயர் என்ன?",
      "பொருளைப் பற்றி விவரிக்கவும்.",
      "பொருளின் வகை என்ன? Electronics, Documents, Accessories, Bags, Keys அல்லது Others என்று கூறவும்.",
      "எந்த நாடு?",
      "எந்த மாநிலம்?",
      "எந்த மாவட்டம்?",
      "எந்த நகரம்?",
      "எந்த பகுதி?",
      "அருகிலுள்ள அடையாளம் ஏதாவது உள்ளதா? இல்லையெனில் skip என்று கூறவும்.",
      "பொருளைக் கண்டெடுத்த தேதி என்ன? ஆண்டு, மாதம், நாள் என்று கூறவும்.",
      "உங்கள் பெயர் என்ன?",
      "உங்கள் மின்னஞ்சல் முகவரி என்ன?",
      "உங்கள் பத்து இலக்க தொலைபேசி எண் என்ன?"
    ],
    done: "அனைத்து விவரங்களும் பெறப்பட்டன."
  },

  Hindi: {
    locale: "hi-IN",
    questions: [
      "वस्तु का नाम क्या है?",
      "कृपया वस्तु का विवरण बताएं।",
      "वस्तु किस श्रेणी में आती है? Electronics, Documents, Accessories, Bags, Keys या Others बताएं।",
      "कौन सा देश?",
      "कौन सा राज्य?",
      "कौन सा जिला?",
      "कौन सा शहर?",
      "कौन सा क्षेत्र?",
      "कोई नजदीकी पहचान बताएं। नहीं तो skip कहें।",
      "आपको यह वस्तु किस तारीख को मिली? साल, महीना और दिन बताएं।",
      "आपका नाम क्या है?",
      "आपका ईमेल पता क्या है?",
      "आपका दस अंकों का फोन नंबर क्या है?"
    ],
    done: "सभी जानकारी सफलतापूर्वक प्राप्त हो गई है।"
  },

  Telugu: {
    locale: "te-IN",
    questions: [
      "వస్తువు పేరు ఏమిటి?",
      "దయచేసి వస్తువు గురించి వివరించండి.",
      "వస్తువు ఏ కేటగిరీకి చెందుతుంది? Electronics, Documents, Accessories, Bags, Keys లేదా Others అని చెప్పండి.",
      "ఏ దేశం?",
      "ఏ రాష్ట్రం?",
      "ఏ జిల్లా?",
      "ఏ నగరం?",
      "ఏ ప్రాంతం?",
      "దగ్గరలో ఏదైనా గుర్తు ఉందా? లేకపోతే skip అని చెప్పండి.",
      "ఈ వస్తువు మీకు ఏ తేదీన దొరికింది? సంవత్సరం, నెల, రోజు చెప్పండి.",
      "మీ పేరు ఏమిటి?",
      "మీ ఇమెయిల్ చిరునామా ఏమిటి?",
      "మీ పది అంకెల ఫోన్ నంబర్ ఏమిటి?"
    ],
    done: "అన్ని వివరాలు విజయవంతంగా సేకరించబడ్డాయి."
  },

  Malayalam: {
    locale: "ml-IN",
    questions: [
      "വസ്തുവിന്റെ പേര് എന്താണ്?",
      "ദയവായി വസ്തുവിനെക്കുറിച്ച് വിവരിക്കുക.",
      "വസ്തു ഏത് വിഭാഗത്തിലാണ്? Electronics, Documents, Accessories, Bags, Keys അല്ലെങ്കിൽ Others എന്ന് പറയുക.",
      "ഏത് രാജ്യം?",
      "ഏത് സംസ്ഥാനം?",
      "ഏത് ജില്ല?",
      "ഏത് നഗരം?",
      "ഏത് പ്രദേശം?",
      "അടുത്തുള്ള ഒരു അടയാളം ഉണ്ടോ? ഇല്ലെങ്കിൽ skip എന്ന് പറയുക.",
      "വസ്തു കണ്ടെത്തിയ തീയതി എന്താണ്? വർഷം, മാസം, ദിവസം പറയുക.",
      "നിങ്ങളുടെ പേര് എന്താണ്?",
      "നിങ്ങളുടെ ഇമെയിൽ വിലാസം എന്താണ്?",
      "നിങ്ങളുടെ പത്ത് അക്ക ഫോൺ നമ്പർ എന്താണ്?"
    ],
    done: "എല്ലാ വിവരങ്ങളും വിജയകരമായി ശേഖരിച്ചു."
  },

  Kannada: {
    locale: "kn-IN",
    questions: [
      "ವಸ್ತುವಿನ ಹೆಸರು ಏನು?",
      "ದಯವಿಟ್ಟು ವಸ್ತುವಿನ ಬಗ್ಗೆ ವಿವರಿಸಿ.",
      "ವಸ್ತು ಯಾವ ವರ್ಗಕ್ಕೆ ಸೇರಿದೆ? Electronics, Documents, Accessories, Bags, Keys ಅಥವಾ Others ಎಂದು ಹೇಳಿ.",
      "ಯಾವ ದೇಶ?",
      "ಯಾವ ರಾಜ್ಯ?",
      "ಯಾವ ಜಿಲ್ಲೆ?",
      "ಯಾವ ನಗರ?",
      "ಯಾವ ಪ್ರದೇಶ?",
      "ಹತ್ತಿರದ ಗುರುತು ಏನಾದರೂ ಇದೆಯೇ? ಇಲ್ಲದಿದ್ದರೆ skip ಎಂದು ಹೇಳಿ.",
      "ವಸ್ತು ಸಿಕ್ಕ ದಿನಾಂಕ ಯಾವುದು? ವರ್ಷ, ತಿಂಗಳು ಮತ್ತು ದಿನ ಹೇಳಿ.",
      "ನಿಮ್ಮ ಹೆಸರು ಏನು?",
      "ನಿಮ್ಮ ಇಮೇಲ್ ವಿಳಾಸ ಏನು?",
      "ನಿಮ್ಮ ಹತ್ತು ಅಂಕಿಯ ಫೋನ್ ಸಂಖ್ಯೆ ಏನು?"
    ],
    done: "ಎಲ್ಲಾ ವಿವರಗಳನ್ನು ಯಶಸ್ವಿಯಾಗಿ ಸಂಗ್ರಹಿಸಲಾಗಿದೆ."
  }
};

const fields = [
  "title",
  "description",
  "category",
  "country",
  "state",
  "district",
  "city",
  "area",
  "landmark",
  "date_reported",
  "contact_name",
  "contact_email",
  "contact_phone"
];

const MAX_ATTEMPTS = 3;

function cleanAnswer(field, answer) {
  let value = answer.trim();

  if (field === "landmark" && value.toLowerCase().includes("skip")) {
    return "";
  }

  if (field === "category") {
    const categories = [
      "Electronics",
      "Documents",
      "Accessories",
      "Bags",
      "Keys",
      "Others"
    ];

    const match = categories.find(category =>
      value.toLowerCase().includes(category.toLowerCase())
    );

    return match || value;
  }

  if (field === "contact_email") {
    value = value
      .toLowerCase()
      .replace(/\s+at\s+/gi, "@")
      .replace(/\s+dot\s+/gi, ".")
      .replace(/\s/g, "");

    return value;
  }

  if (field === "contact_phone") {
    return value.replace(/\D/g, "").slice(0, 10);
  }

  if (field === "date_reported") {
    const dateMatch = value.match(
      /\b(20\d{2})[-/.](\d{1,2})[-/.](\d{1,2})\b/
    );

    if (dateMatch) {
      const [, year, month, day] = dateMatch;
      return `${year}-${month.padStart(2, "0")}-${day.padStart(2, "0")}`;
    }

    return value;
  }

  return value;
}

export default function VoiceFormFiller({ onFill }) {
  const [selectedLanguage, setSelectedLanguage] = useState("English");
  const [isRunning, setIsRunning] = useState(false);
  const [questionNumber, setQuestionNumber] = useState(0);
  const [status, setStatus] = useState("Select a language and start voice filling.");
  const [attemptNumber, setAttemptNumber] = useState(0);

  const recognitionRef = useRef(null);
  const timerRef = useRef(null);
  const runningRef = useRef(false);
  const currentQuestionRef = useRef(0);
  const attemptRef = useRef(0);

  const clearTimer = () => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  };

  const stopRecognition = () => {
    if (recognitionRef.current) {
      const recognition = recognitionRef.current;

      recognition.onresult = null;
      recognition.onerror = null;
      recognition.onend = null;
      recognition.onstart = null;

      try {
        recognition.abort();
      } catch (error) {
        console.log("Recognition already stopped.");
      }

      recognitionRef.current = null;
    }
  };

  const stopVoiceFilling = () => {
    runningRef.current = false;
    setIsRunning(false);

    clearTimer();
    stopRecognition();

    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }

    setStatus("Voice form filling stopped.");
  };

  const retryQuestion = (index, message) => {
    if (!runningRef.current) return;

    clearTimer();
    stopRecognition();

    attemptRef.current += 1;
    setAttemptNumber(attemptRef.current);

    if (attemptRef.current >= MAX_ATTEMPTS) {
      runningRef.current = false;
      setIsRunning(false);
      setStatus(`${message} Maximum attempts reached. You can restart voice filling.`);
      return;
    }

    setStatus(
      `${message} Retrying (${attemptRef.current + 1}/${MAX_ATTEMPTS})...`
    );

    timerRef.current = setTimeout(() => {
      if (runningRef.current) {
        askQuestion(index);
      }
    }, 1200);
  };

  const askQuestion = (index) => {
    if (!runningRef.current) return;

    clearTimer();
    stopRecognition();

    if (index >= fields.length) {
      runningRef.current = false;
      setIsRunning(false);
      setQuestionNumber(fields.length + 1);
      setStatus(languages[selectedLanguage].done);

      const doneMessage = new SpeechSynthesisUtterance(
        languages[selectedLanguage].done
      );

      doneMessage.lang = languages[selectedLanguage].locale;
      window.speechSynthesis.speak(doneMessage);
      return;
    }

    currentQuestionRef.current = index;
    setQuestionNumber(index + 1);

    const question = languages[selectedLanguage].questions[index];

    setStatus(`Speaking question ${index + 1}...`);

    const utterance = new SpeechSynthesisUtterance(question);
    utterance.lang = languages[selectedLanguage].locale;
    utterance.rate = 0.9;

    utterance.onend = () => {
      if (!runningRef.current) return;

      // Wait briefly before activating the microphone.
      clearTimer();

      timerRef.current = setTimeout(() => {
        if (!runningRef.current) return;

        const SpeechRecognition =
          window.SpeechRecognition || window.webkitSpeechRecognition;

        if (!SpeechRecognition) {
          runningRef.current = false;
          setIsRunning(false);
          setStatus("Speech recognition is not supported. Please use Google Chrome.");
          return;
        }

        const recognition = new SpeechRecognition();
        recognitionRef.current = recognition;

        recognition.lang = languages[selectedLanguage].locale;
        recognition.continuous = false;
        recognition.interimResults = false;
        recognition.maxAlternatives = 1;

        let receivedResult = false;

        recognition.onstart = () => {
          if (runningRef.current) {
            setStatus(`🎤 Listening... Please answer question ${index + 1}.`);
          }
        };

        recognition.onresult = (event) => {
          if (!runningRef.current || receivedResult) return;

          receivedResult = true;

          const answer = event.results[0][0].transcript;
          const field = fields[index];
          const cleaned = cleanAnswer(field, answer);

          if (!cleaned && field !== "landmark") {
            retryQuestion(index, "I could not understand that answer.");
            return;
          }

          if (field === "contact_phone" && cleaned.length !== 10) {
            retryQuestion(index, "Please provide a valid 10 digit phone number.");
            return;
          }

          if (
            field === "contact_email" &&
            !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleaned)
          ) {
            retryQuestion(index, "Please provide a valid email address.");
            return;
          }

          if (typeof onFill === "function") {
            onFill(field, cleaned);
          }

          setStatus(
            `Successfully filled ${field.replaceAll("_", " ")}: ${cleaned || "Skipped"}`
          );

          stopRecognition();

          attemptRef.current = 0;
          setAttemptNumber(0);

          clearTimer();

          timerRef.current = setTimeout(() => {
            if (runningRef.current) {
              askQuestion(index + 1);
            }
          }, 1000);
        };

        recognition.onerror = (event) => {
          if (!runningRef.current) return;

          if (
            event.error === "not-allowed" ||
            event.error === "service-not-allowed"
          ) {
            runningRef.current = false;
            setIsRunning(false);
            setStatus("Microphone permission denied. Allow microphone access in Chrome settings.");
            return;
          }

          if (event.error === "no-speech") {
            retryQuestion(index, "No speech detected. Please speak clearly.");
            return;
          }

          if (event.error === "audio-capture") {
            runningRef.current = false;
            setIsRunning(false);
            setStatus("Microphone not detected. Check your microphone connection.");
            return;
          }

          retryQuestion(index, "Could not recognize your voice. Please try again.");
        };

        recognition.onend = () => {
          if (!runningRef.current) return;

          if (recognitionRef.current === recognition) {
            recognitionRef.current = null;

            if (!receivedResult) {
              retryQuestion(
                index,
                "Listening ended before an answer was received."
              );
            }
          }
        };

        try {
          recognition.start();
          setStatus("🎤 Starting microphone...");
        } catch (error) {
          recognitionRef.current = null;
          retryQuestion(index, "Could not start the microphone. Please try again.");
        }
      }, 500);
    };

    utterance.onerror = () => {
      if (runningRef.current) {
        retryQuestion(index, "Could not speak the question.");
      }
    };

    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utterance);
  };

  const startVoiceFilling = () => {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setStatus("Your browser does not support voice recognition. Please use Google Chrome.");
      return;
    }

    if (!window.isSecureContext) {
      setStatus("Please open LostLink using localhost or HTTPS for microphone access.");
      return;
    }

    clearTimer();
    stopRecognition();

    window.speechSynthesis.cancel();

    runningRef.current = true;
    setIsRunning(true);

    currentQuestionRef.current = 0;
    attemptRef.current = 0;

    setQuestionNumber(0);
    setAttemptNumber(0);

    setStatus("Starting voice form filling...");

    askQuestion(0);
  };

  const retryCurrentQuestion = () => {
    if (!runningRef.current) return;

    attemptRef.current = 0;
    setAttemptNumber(0);

    askQuestion(currentQuestionRef.current);
  };

  useEffect(() => {
    return () => {
      runningRef.current = false;
      clearTimer();
      stopRecognition();

      if ("speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  return (
    <div className="voice-form-filler">

      <div className="voice-header">
        <h3>🎙️ Voice Form Assistant</h3>
        <p>Fill in the found item details using your voice.</p>
      </div>

      <div className="voice-language-section">
        <label htmlFor="voice-language">Choose Your Language</label>

        <select
          id="voice-language"
          value={selectedLanguage}
          onChange={(e) => {
            if (isRunning) return;
            setSelectedLanguage(e.target.value);
          }}
          disabled={isRunning}
        >
          {Object.keys(languages).map((language) => (
            <option key={language} value={language}>
              {language}
            </option>
          ))}
        </select>
      </div>

      <div className="voice-progress">
        <div className="voice-progress-info">
          <span>Form Progress</span>
          <span>
            {Math.min(questionNumber, fields.length)} / {fields.length}
          </span>
        </div>

        <div className="voice-progress-track">
          <div
            className="voice-progress-fill"
            style={{
              width: `${Math.min(
                (questionNumber / fields.length) * 100,
                100
              )}%`
            }}
          />
        </div>
      </div>

      <div className="voice-status">
        <strong>Status:</strong>
        <p>{status}</p>
        {isRunning && (
          <small>Attempt: {attemptNumber + 1} / {MAX_ATTEMPTS}</small>
        )}
      </div>

      <div className="voice-buttons">

        <button
          type="button"
          className="start-voice-btn"
          onClick={startVoiceFilling}
          disabled={isRunning}
        >
          🎤 Start Voice Form Filling
        </button>

        <button
          type="button"
          className="retry-voice-btn"
          onClick={retryCurrentQuestion}
          disabled={!isRunning}
        >
          🔄 Retry Current Question
        </button>

        <button
          type="button"
          className="stop-voice-btn"
          onClick={stopVoiceFilling}
          disabled={!isRunning}
        >
          ⏹ Stop
        </button>

      </div>

      <div className="voice-note">
        <p>
          💡 Speak clearly after the question finishes. Your answers
          will automatically appear in the form.
        </p>
      </div>

    </div>
  );
}
