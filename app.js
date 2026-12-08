
const $ = s => document.querySelector(s);
const box = $('#messages');
const input = $('#input');

let lang = 'both';

// Google Apps Script Web App URL
const GOOGLE_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycby66gPtt9Hb0TTXYS0QumYoaQcSwsDJ1sf8-SDe-RsO4bLwAbkeUEcuWRmyvYPUPCoIkA/exec';

function add(t, who = 'bot') {
  const d = document.createElement('div');
  d.className = 'bubble ' + who;
  d.textContent = t;
  box.appendChild(d);
  box.scrollTop = box.scrollHeight;
  return d;
}

// Local Academic Response System
function getLocalAcademicReply(message) {
  const q = String(message).toLowerCase();

  // Number Practice - Class 1
  if (/number practice|number-sense|संख्या ज्ञान|गिनती के प्रश्न/.test(q)) {
    return `🔢 CLASS 1 NUMBER PRACTICE

5 संख्या ज्ञान के प्रश्न:

1. 3 के बाद कौन-सी संख्या आती है?
2. 8 से पहले कौन-सी संख्या आती है?
3. 5 + 2 = ?
4. 9 - 3 = ?
5. 1, 2, 3, __, 5 में खाली स्थान भरिए।

उत्तरमाला:
1. 4
2. 7
3. 7
4. 6
5. 4

गतिविधि: कंकड़, बीज और संख्या कार्ड से अभ्यास कराएँ।`;
  }

  // Hindi Reading Worksheet - Class 2
  if (/worksheet|वर्कशीट|पठन वर्कशीट/.test(q)) {
    return `📄 CLASS 2 HINDI READING WORKSHEET

अपठित गद्यांश:

राम एक अच्छा बालक है। वह प्रतिदिन विद्यालय जाता है। उसे पेड़-पौधों से बहुत प्रेम है। वह रोज पौधों को पानी देता है।

प्रश्न:
1. बालक का नाम क्या है?
2. राम कहाँ जाता है?
3. राम को किससे प्रेम है?
4. वह पौधों को क्या देता है?
5. गद्यांश से दो संज्ञा शब्द लिखिए।

उत्तरमाला:
1. राम
2. विद्यालय
3. पेड़-पौधों से
4. पानी
5. राम, विद्यालय

गतिविधि: बच्चों से गद्यांश पढ़वाएँ और उत्तर लिखवाएँ।`;
  }

  // Saturday Lakshya Flow Plan
  if (/saturday|शनिवार|lakshya flow|लक्ष्य फ्लो/.test(q)) {
    return `📅 SATURDAY LAKSHYA FLOW PRACTICE PLAN

1. प्रारंभिक गतिविधि:
   बच्चों से पूर्व ज्ञान आधारित प्रश्न पूछें।

2. भाषा अभ्यास:
   अक्षर, शब्द और वाक्य पढ़ने का अभ्यास।

3. गणित अभ्यास:
   संख्या पहचान, गिनती, जोड़ और घटाव।

4. गतिविधि आधारित शिक्षण:
   TLM, संख्या कार्ड और स्थानीय सामग्री का प्रयोग।

5. व्यक्तिगत अभ्यास:
   प्रत्येक बच्चे को स्वयं कार्य करने का अवसर दें।

6. मूल्यांकन:
   मौखिक प्रश्न और छोटी वर्कशीट से समझ जाँचें।

7. उपचारात्मक सहयोग:
   कठिनाई वाले बच्चों को अतिरिक्त अभ्यास दें।

नोट: यह एक सुझावात्मक अभ्यास योजना है। इसे विद्यालय के निर्धारित Lakshya Flow और समय-सारणी के अनुसार समायोजित करें।`;
  }

  // Class 1 Practice
  if (/class 1|कक्षा 1/.test(q)) {
    return `📘 CLASS 1 PRACTICE

हिंदी:
1. अ से अनार लिखिए।
2. अपना नाम लिखिए।
3. दो अक्षर वाले पाँच शब्द पढ़िए।

गणित:
1. 1 से 20 तक गिनती लिखिए।
2. 5 + 3 = ?
3. 9 - 4 = ?

गतिविधि:
कंकड़ या बीजों से 1 से 10 तक संख्या पहचान कराइए।`;
  }

  // Class 2 Practice
  if (/class 2|कक्षा 2/.test(q)) {
    return `📗 CLASS 2 PRACTICE

हिंदी:
1. पाँच फलों के नाम लिखिए।
2. दो वाक्य पढ़कर सुनाइए।
3. चित्र देखकर तीन वाक्य बनाइए।

गणित:
1. 25 + 14 = ?
2. 48 - 23 = ?
3. 5 का पहाड़ा लिखिए।

गतिविधि:
स्थानीय वस्तुओं से जोड़ और घटाव का अभ्यास कराइए।`;
  }

  // Remedial Teaching
  if (/remedial|उपचारात्मक|पीछे चल/.test(q)) {
    return `🌱 REMEDIAL TEACHING PLAN

1. बच्चों के सीखने के स्तर की पहचान करें।
2. कठिनाई के अनुसार छोटे समूह बनाएँ।
3. प्रतिदिन 15–20 मिनट अभ्यास कराएँ।
4. TLM और स्थानीय सामग्री का उपयोग करें।
5. मौखिक एवं लिखित अभ्यास कराएँ।
6. नियमित पुनर्मूल्यांकन करें।

लक्ष्य: प्रत्येक बच्चे को उसकी आवश्यकता के अनुसार सहयोग देना।`;
  }

  // School Readiness
  if (/school readiness|विद्यालय तैयारी|चेकलिस्ट/.test(q)) {
    return `🏫 SCHOOL READINESS CHECKLIST

□ कक्षा में शिक्षण सामग्री उपलब्ध है।
□ बच्चों की उपस्थिति नियमित है।
□ भाषा एवं गणित गतिविधियाँ होती हैं।
□ बच्चों को अभ्यास का अवसर मिलता है।
□ TLM का उपयोग किया जाता है।
□ बच्चों की प्रगति का रिकॉर्ड रखा जाता है।
□ अभिभावकों से संवाद किया जाता है।

विद्यालय की वास्तविक स्थिति के अनुसार चेकलिस्ट भरें।`;
  }

  // WhatsApp Message
  if (/whatsapp|व्हाट्सएप|संदेश तैयार/.test(q)) {
    return `🌸📚 *आदरणीय शिक्षक साथियों!* 📚🌸

निपुण लक्ष्य प्राप्ति हेतु नियमित कक्षा शिक्षण, अभ्यास एवं उपचारात्मक शिक्षण सुनिश्चित करें।

🌷 प्रत्येक बच्चे की सीखने की प्रगति पर ध्यान दें।

*सादर*
*ARP MATHS | MASAULI, BARABANKI*`;
  }

  // NIPUN Preparation
  if (/nipun|निपुण/.test(q)) {
    return `🎯 NIPUN PREPARATION PLAN

1. बच्चों के वर्तमान सीखने के स्तर की पहचान करें।
2. भाषा एवं गणित के नियमित अभ्यास कराएँ।
3. गतिविधि आधारित शिक्षण अपनाएँ।
4. TLM और वर्कशीट का उपयोग करें।
5. कमजोर बच्चों के लिए अतिरिक्त सहयोग दें।
6. नियमित रूप से प्रगति की समीक्षा करें।

कक्षा एवं निर्धारित निपुण लक्ष्यों के अनुसार अभ्यास कराएँ।`;
  }

  return null;
}

// Gemini connection through JSONP
function askGeminiJSONP(message) {
  return new Promise((resolve, reject) => {
    const callbackName =
      'nipunCallback_' + Date.now() + '_' +
      Math.floor(Math.random() * 100000);

    const script = document.createElement('script');
    let finished = false;

    const cleanup = () => {
      if (finished) return;
      finished = true;
      clearTimeout(timer);
      script.remove();
      delete window[callbackName];
    };

    window[callbackName] = data => {
      cleanup();
      resolve(data);
    };

    script.onerror = () => {
      cleanup();
      reject(new Error('Google Apps Script connection failed.'));
    };

    const timer = setTimeout(() => {
      cleanup();
      reject(new Error('उत्तर आने में अधिक समय लग रहा है। कृपया पुनः प्रयास करें।'));
    }, 90000);

    const params = new URLSearchParams({
      callback: callbackName,
      message: message
    });

    script.src = GOOGLE_SCRIPT_URL + '?' + params.toString();
    script.async = true;
    document.head.appendChild(script);
  });
}

// Main AI Chat
async function ask(t) {
  if (!t.trim()) return;

  add(t, 'user');
  input.value = '';
  input.style.height = 'auto';

  const p = add('उत्तर तैयार हो रहा है… / Preparing your answer…');
  $('#send').disabled = true;

  try {
    const languageInstruction =
      lang === 'hi'
        ? 'कृपया केवल हिंदी में उत्तर दें।'
        : 'कृपया हिंदी और English दोनों में उत्तर दें।';

    const message = t + '\n\n' + languageInstruction;
const localReply = getLocalAcademicReply(t);

if (localReply) {
  p.textContent = localReply;
  return;
}
    const x = await askGeminiJSONP(message);

    if (!x || x.error) {
      throw new Error(x && x.error ? x.error : 'Invalid server response');
    }

    p.textContent =
      x.reply || 'उत्तर खाली मिला। कृपया पुनः प्रयास करें।';

  } catch (e) {
    p.textContent =
      '⚠️ उत्तर प्राप्त नहीं हो सका।\n' +
      (e.message || 'कृपया कुछ देर बाद पुनः प्रयास करें।');
  } finally {
    $('#send').disabled = false;
    box.scrollTop = box.scrollHeight;
  }
}

// Chat form
$('#form').addEventListener('submit', e => {
  e.preventDefault();
  ask(input.value);
});

// Suggested questions
document.querySelectorAll('[data-en]').forEach(b => {
  b.addEventListener('click', () => {
    ask(lang === 'hi' ? b.dataset.hi : b.dataset.en);
  });
});

// Clear conversation
$('#clear').onclick = () => {
  box.innerHTML = '';
  add('नई बातचीत शुरू करें। / Start a new conversation.');
};

// Language toggle
$('#lang').onclick = () => {
  lang = lang === 'hi' ? 'both' : 'hi';

  $('#lang').textContent =
    lang === 'hi' ? 'English' : 'हिंदी';

  $('#headline').innerHTML =
    lang === 'hi'
      ? 'हर बच्चा सीखे।<br><em>हर शिक्षक आगे बढ़े।</em>'
      : 'Every child learns.<br><em>Every teacher leads.</em>';

  $('#sub').textContent =
    lang === 'hi'
      ? 'NIPUN Assessment की तैयारी, कक्षा अभ्यास और शिक्षक सहयोग के लिए आपका डिजिटल साथी।'
      : 'Your bilingual companion for NIPUN Assessment preparation, classroom practice and teacher support.';
};

// Auto resize input
input.addEventListener('input', () => {
  input.style.height = 'auto';
  input.style.height =
    Math.min(input.scrollHeight, 100) + 'px';
});

// Inbuilt Masauli school database search
(async () => {
  const search = $('#schoolSearch');
  const results = $('#schoolResults');
  let schools = [];

  try {
    const res = await fetch('./schools.json');

    if (!res.ok) {
      throw Error('Database file unavailable');
    }

    schools = await res.json();

  } catch (e) {
    results.innerHTML =
      '<p class="directory-loading">विद्यालय डेटा लोड नहीं हो पाया।</p>';
    return;
  }

  const counts = {
    ps: schools.filter(s => s.type === 'PS').length,
    comp: schools.filter(s => s.type === 'Composite').length
  };

  function render(q = '') {
    let query = q.trim().toLowerCase();

    let found = schools.filter(s =>
      !query ||
      s.name.toLowerCase().includes(query) ||
      s.udise.includes(query) ||
      s.type.toLowerCase().includes(query)
    ).slice(0, 30);

    if (!found.length) {
      results.innerHTML =
        '<p class="directory-loading">कोई विद्यालय नहीं मिला / No school found.</p>';
      return;
    }

    results.innerHTML = found.map(s => `
      <article class="school-card">
        <div>
          <b>${escapeHTML(s.name)}</b>
          <small>
            ${escapeHTML(s.type === 'PS'
              ? 'Primary School (PS)'
              : 'Composite School')} · ${escapeHTML(s.area)}
          </small>
          <small>
            UDISE: <strong>${escapeHTML(s.udise)}</strong>
          </small>
        </div>
        <button class="school-ask"
          data-school="${escapeHTML(s.name)}"
          data-code="${escapeHTML(s.udise)}">
          AI से पूछें
        </button>
      </article>
    `).join('');

    results.querySelectorAll('.school-ask').forEach(btn => {
      btn.onclick = () => {
        const school = btn.dataset.school;
        const code = btn.dataset.code;

        ask(
          `विद्यालय ${school} (UDISE ${code}) के बारे में उपलब्ध inbuilt database के आधार पर जानकारी दें।`
        );
      };
    });
  }

  function escapeHTML(v) {
    return String(v).replace(/[&<>"']/g, c => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;'
    }[c]));
  }

  render();

  search.addEventListener('input', () => {
    render(search.value);
  });
})();
