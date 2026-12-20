
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./VoiceAssistant.css";

const languages = {
  en: {
    name: "English",
    locale: "en-IN",
    commands: {
      home: ["home", "open home"],
      browse: ["browse", "browse items", "search items", "find items"],
      lost: ["report lost", "lost item", "i lost something"],
      found: ["report found", "found item", "i found something"],
      about: ["about", "open about"],
      read: ["read page", "read this page"],
      help: ["help"],
      stop: ["stop", "stop speaking"]
    },
    responses: {
      home: "Opening the home page.",
      browse: "Opening browse items.",
      lost: "Opening report lost. You can report your missing item here.",
      found: "Opening report found. You can report an item you found here.",
      about: "Opening the about page.",
      help: "Say open home, browse items, report lost, report found, about, or read page.",
      unknown: "Sorry, I did not understand. Please say help."
    }
  },

  ta: {
    name: "தமிழ்",
    locale: "ta-IN",
    commands: {
      home: ["முகப்பு", "முகப்பு பக்கம்", "முகப்பை திற"],
      browse: ["பொருட்களை தேடு", "பொருட்களை பார்க்க", "தேடல் பக்கம்"],
      lost: ["பொருளை தொலைத்துவிட்டேன்", "தொலைந்த பொருள்", "தொலைந்த பொருளை பதிவு செய்"],
      found: ["பொருளை கண்டுபிடித்தேன்", "கிடைத்த பொருள்", "கண்டுபிடித்த பொருளை பதிவு செய்"],
      about: ["எங்களை பற்றி", "எங்களைப் பற்றி"],
      read: ["பக்கத்தை படி", "இந்த பக்கத்தை படி"],
      help: ["உதவி", "உதவி செய்"],
      stop: ["நிறுத்து", "பேசுவதை நிறுத்து"]
    },
    responses: {
      home: "முகப்பு பக்கத்தை திறக்கிறேன்.",
      browse: "பொருட்களை தேடும் பக்கத்தை திறக்கிறேன்.",
      lost: "தொலைந்த பொருளை பதிவு செய்யும் பக்கத்தை திறக்கிறேன்.",
      found: "கண்டுபிடித்த பொருளை பதிவு செய்யும் பக்கத்தை திறக்கிறேன்.",
      about: "எங்களைப் பற்றி பக்கத்தை திறக்கிறேன்.",
      help: "முகப்பு, பொருட்களை தேடு, தொலைந்த பொருளை பதிவு செய் அல்லது கிடைத்த பொருளை பதிவு செய் என்று சொல்லுங்கள்.",
      unknown: "மன்னிக்கவும். புரியவில்லை. மீண்டும் முயற்சிக்கவும்."
    }
  },

  hi: {
    name: "हिन्दी",
    locale: "hi-IN",
    commands: {
      home: ["होम", "मुख्य पृष्ठ", "होम खोलो"],
      browse: ["सामान खोजें", "वस्तुएं खोजें", "खोज पृष्ठ"],
      lost: ["मेरा सामान खो गया", "खोई हुई वस्तु", "खोई वस्तु दर्ज करें"],
      found: ["मुझे सामान मिला", "मिली हुई वस्तु", "मिली वस्तु दर्ज करें"],
      about: ["हमारे बारे में"],
      read: ["पेज पढ़ो", "यह पेज पढ़ो"],
      help: ["मदद", "सहायता"],
      stop: ["रुको", "बोलना बंद करो"]
    },
    responses: {
      home: "होम पेज खोल रहे हैं।",
      browse: "सामान खोजने का पेज खोल रहे हैं।",
      lost: "खोई हुई वस्तु दर्ज करने का पेज खोल रहे हैं।",
      found: "मिली हुई वस्तु दर्ज करने का पेज खोल रहे हैं।",
      about: "हमारे बारे में पेज खोल रहे हैं।",
      help: "होम, सामान खोजें, खोई वस्तु दर्ज करें या मिली वस्तु दर्ज करें बोलें।",
      unknown: "माफ कीजिए, मैं समझ नहीं पाया। फिर से बोलें।"
    }
  },

  te: {
    name: "తెలుగు",
    locale: "te-IN",
    commands: {
      home: ["హోమ్", "ప్రధాన పేజీ"],
      browse: ["వస్తువులను వెతకండి", "వస్తువులను చూడండి"],
      lost: ["నా వస్తువు పోయింది", "పోయిన వస్తువు నమోదు చేయండి"],
      found: ["నాకు వస్తువు దొరికింది", "దొరికిన వస్తువు నమోదు చేయండి"],
      about: ["మా గురించి"],
      read: ["పేజీ చదవండి"],
      help: ["సహాయం"],
      stop: ["ఆపండి", "మాట్లాడటం ఆపండి"]
    },
    responses: {
      home: "హోమ్ పేజీని తెరుస్తున్నాను.",
      browse: "వస్తువులను వెతికే పేజీని తెరుస్తున్నాను.",
      lost: "పోయిన వస్తువును నమోదు చేసే పేజీని తెరుస్తున్నాను.",
      found: "దొరికిన వస్తువును నమోదు చేసే పేజీని తెరుస్తున్నాను.",
      about: "మా గురించి పేజీని తెరుస్తున్నాను.",
      help: "హోమ్, వస్తువులను వెతకండి, పోయిన వస్తువును నమోదు చేయండి లేదా దొరికిన వస్తువును నమోదు చేయండి అని చెప్పండి.",
      unknown: "క్షమించండి. నాకు అర్థం కాలేదు. మళ్లీ ప్రయత్నించండి."
    }
  },

  ml: {
    name: "മലയാളം",
    locale: "ml-IN",
    commands: {
      home: ["ഹോം", "പ്രധാന പേജ്"],
      browse: ["വസ്തുക്കൾ തിരയുക", "വസ്തുക്കൾ കാണുക"],
      lost: ["എന്റെ സാധനം നഷ്ടപ്പെട്ടു", "നഷ്ടപ്പെട്ട സാധനം രജിസ്റ്റർ ചെയ്യുക"],
      found: ["എനിക്ക് ഒരു സാധനം കിട്ടി", "കിട്ടിയ സാധനം രജിസ്റ്റർ ചെയ്യുക"],
      about: ["ഞങ്ങളെക്കുറിച്ച്"],
      read: ["പേജ് വായിക്കുക"],
      help: ["സഹായം"],
      stop: ["നിർത്തുക", "സംസാരിക്കുന്നത് നിർത്തുക"]
    },
    responses: {
      home: "ഹോം പേജ് തുറക്കുന്നു.",
      browse: "വസ്തുക്കൾ തിരയാനുള്ള പേജ് തുറക്കുന്നു.",
      lost: "നഷ്ടപ്പെട്ട സാധനം റിപ്പോർട്ട് ചെയ്യാനുള്ള പേജ് തുറക്കുന്നു.",
      found: "കിട്ടിയ സാധനം റിപ്പോർട്ട് ചെയ്യാനുള്ള പേജ് തുറക്കുന്നു.",
      about: "ഞങ്ങളെക്കുറിച്ചുള്ള പേജ് തുറക്കുന്നു.",
      help: "ഹോം, വസ്തുക്കൾ തിരയുക, നഷ്ടപ്പെട്ട സാധനം റിപ്പോർട്ട് ചെയ്യുക, അല്ലെങ്കിൽ കിട്ടിയ സാധനം റിപ്പോർട്ട് ചെയ്യുക എന്ന് പറയുക.",
      unknown: "ക്ഷമിക്കണം, എനിക്ക് മനസ്സിലായില്ല. വീണ്ടും ശ്രമിക്കുക."
    }
  },

  kn: {
    name: "ಕನ್ನಡ",
    locale: "kn-IN",
    commands: {
      home: ["ಮುಖಪುಟ", "ಮುಖ್ಯ ಪುಟ"],
      browse: ["ವಸ್ತುಗಳನ್ನು ಹುಡುಕಿ", "ವಸ್ತುಗಳನ್ನು ನೋಡಿ"],
      lost: ["ನನ್ನ ವಸ್ತು ಕಳೆದುಹೋಗಿದೆ", "ಕಳೆದುಹೋದ ವಸ್ತುವನ್ನು ವರದಿ ಮಾಡಿ"],
      found: ["ನನಗೆ ವಸ್ತು ಸಿಕ್ಕಿದೆ", "ಸಿಕ್ಕಿದ ವಸ್ತುವನ್ನು ವರದಿ ಮಾಡಿ"],
      about: ["ನಮ್ಮ ಬಗ್ಗೆ"],
      read: ["ಪುಟವನ್ನು ಓದಿ"],
      help: ["ಸಹಾಯ"],
      stop: ["ನಿಲ್ಲಿಸಿ", "ಮಾತನಾಡುವುದನ್ನು ನಿಲ್ಲಿಸಿ"]
    },
    responses: {
      home: "ಮುಖಪುಟವನ್ನು ತೆರೆಯುತ್ತಿದ್ದೇನೆ.",
      browse: "ವಸ್ತುಗಳನ್ನು ಹುಡುಕುವ ಪುಟವನ್ನು ತೆರೆಯುತ್ತಿದ್ದೇನೆ.",
      lost: "ಕಳೆದುಹೋದ ವಸ್ತುವನ್ನು ವರದಿ ಮಾಡುವ ಪುಟವನ್ನು ತೆರೆಯುತ್ತಿದ್ದೇನೆ.",
      found: "ಸಿಕ್ಕಿದ ವಸ್ತುವನ್ನು ವರದಿ ಮಾಡುವ ಪುಟವನ್ನು ತೆರೆಯುತ್ತಿದ್ದೇನೆ.",
      about: "ನಮ್ಮ ಬಗ್ಗೆ ಪುಟವನ್ನು ತೆರೆಯುತ್ತಿದ್ದೇನೆ.",
      help: "ಮುಖಪುಟ, ವಸ್ತುಗಳನ್ನು ಹುಡುಕಿ, ಕಳೆದುಹೋದ ವಸ್ತುವನ್ನು ವರದಿ ಮಾಡಿ ಅಥವಾ ಸಿಕ್ಕಿದ ವಸ್ತುವನ್ನು ವರದಿ ಮಾಡಿ ಎಂದು ಹೇಳಿ.",
      unknown: "ಕ್ಷಮಿಸಿ, ನನಗೆ ಅರ್ಥವಾಗಲಿಲ್ಲ. ಮತ್ತೊಮ್ಮೆ ಪ್ರಯತ್ನಿಸಿ."
    }
  }
};

function VoiceAssistant() {
  const navigate = useNavigate();

  const [language, setLanguage] = useState("en");
  const [listening, setListening] = useState(false);
  const [message, setMessage] = useState(
    "Welcome to LostLink. Choose your language and speak."
  );

  const selectedLanguage = languages[language];

  const speak = (text) => {
    if (!("speechSynthesis" in window)) {
      setMessage("Speech output is not supported in this browser.");
      return;
    }

    window.speechSynthesis.cancel();

    const speech = new SpeechSynthesisUtterance(text);
    speech.lang = selectedLanguage.locale;
    speech.rate = 0.85;
    speech.pitch = 1;

    const voices = window.speechSynthesis.getVoices();
    const matchingVoice = voices.find(
      (voice) =>
        voice.lang.toLowerCase().startsWith(language)
    );

    if (matchingVoice) {
      speech.voice = matchingVoice;
    }

    window.speechSynthesis.speak(speech);
    setMessage(text);
  };

  const handleCommand = (command) => {
    const text = command.toLowerCase().trim();
    const commands = selectedLanguage.commands;
    const responses = selectedLanguage.responses;

    if (commands.stop.some((word) => text.includes(word))) {
      window.speechSynthesis.cancel();
      setMessage("Speech stopped.");
      return;
    }

    if (commands.home.some((word) => text.includes(word))) {
      navigate("/");
      speak(responses.home);
    } else if (commands.browse.some((word) => text.includes(word))) {
      navigate("/browse");
      speak(responses.browse);
    } else if (commands.lost.some((word) => text.includes(word))) {
      navigate("/report-lost");
      speak(responses.lost);
    } else if (commands.found.some((word) => text.includes(word))) {
      navigate("/report-found");
      speak(responses.found);
    } else if (commands.about.some((word) => text.includes(word))) {
      navigate("/about");
      speak(responses.about);
    } else if (commands.read.some((word) => text.includes(word))) {
      const pageText = document.body.innerText;
      speak(pageText.slice(0, 1200));
    } else if (commands.help.some((word) => text.includes(word))) {
      speak(responses.help);
    } else {
      speak(responses.unknown);
    }
  };

  const startListening = () => {
    const SpeechRecognition =
      window.SpeechRecognition ||
      window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setMessage(
        "Speech recognition is unavailable in this browser. Try a supported browser such as Chrome."
      );
      return;
    }

    window.speechSynthesis.cancel();

    const recognition = new SpeechRecognition();

    recognition.lang = selectedLanguage.locale;
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.maxAlternatives = 3;

    recognition.onstart = () => {
      setListening(true);
      setMessage("Listening... Please speak.");
    };

    recognition.onresult = (event) => {
      const command = event.results[0][0].transcript;
      setMessage("You said: " + command);
      handleCommand(command);
    };

    recognition.onerror = (event) => {
      setListening(false);
      setMessage("Voice recognition error: " + event.error);
    };

    recognition.onend = () => {
      setListening(false);
    };

    try {
      recognition.start();
    } catch (error) {
      setListening(false);
      setMessage("Could not start microphone. Please try again.");
    }
  };

  const changeLanguage = (event) => {
    const newLanguage = event.target.value;
    setLanguage(newLanguage);
    window.speechSynthesis.cancel();

    setMessage(
      "Language changed to " + languages[newLanguage].name
    );
  };

  return (
    <div className="voice-assistant">
      <div className="voice-panel">
        <h3>LostLink Voice Assistant</h3>

        <label htmlFor="voice-language">
          Select your language
        </label>

        <select
          id="voice-language"
          value={language}
          onChange={changeLanguage}
        >
          {Object.entries(languages).map(([code, lang]) => (
            <option key={code} value={code}>
              {lang.name}
            </option>
          ))}
        </select>

        <p aria-live="polite">{message}</p>

        <button
          type="button"
          className="voice-button"
          onClick={startListening}
          disabled={listening}
        >
          {listening ? "Listening..." : "🎤 Speak to LostLink"}
        </button>

        <button
          type="button"
          className="voice-read-button"
          onClick={() =>
            speak(selectedLanguage.responses.help)
          }
        >
          🔊 Hear Instructions
        </button>

        <button
          type="button"
          className="voice-stop-button"
          onClick={() => {
            window.speechSynthesis.cancel();
            setMessage("Speech stopped.");
          }}
        >
          Stop Speaking
        </button>
      </div>
    </div>
  );
}

export default VoiceAssistant;
