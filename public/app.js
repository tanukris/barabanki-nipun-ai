
const $ = s => document.querySelector(s);
const box = $('#messages');
const input = $('#input');

let lang = 'both';

// Cloudflare Worker API endpoint
const CHAT_ENDPOINT = '/api/chat';

function add(t, who = 'bot') {
  const d = document.createElement('div');
  d.className = 'bubble ' + who;
  d.textContent = t;
  box.appendChild(d);
  box.scrollTop = box.scrollHeight;
  return d;
}

// January 2027 NIPUN assessment roster (public fields only; no phone numbers)
let rosterPromise;
async function getRosterReply(message) {
  try {
    rosterPromise ||= fetch('./roster.csv').then(async res => {
      if (!res.ok) throw new Error('Roster unavailable');
      const raw = await res.text();
      const lines = raw.trim().split(/\r?\n/).slice(1);
      return lines.map(line => {
        const [visitDate, team, schoolName, udise, member1, member2] = line.split('|');
        return { visitDate, teamNo: Number(team), schoolName, udise, teamMembers: [member1, member2] };
      });
    });
    const schools = await rosterPromise;
    const toAsciiDigits = value => String(value || '').replace(/[०-९]/g, digit => String('०१२३४५६७८९'.indexOf(digit)));
    const q = toAsciiDigits(message).toLowerCase();
    const normalize = value => toAsciiDigits(value).toLowerCase().replace(/[^a-z0-9\u0900-\u097f]/g, '');
    const teamMatch = q.match(/(?:team|टीम)\s*(?:(?:no\.?|number|नंबर|संख्या)\s*)?(\d{2,3})/i);
    const udiseMatch = q.match(/\b0?\d{10,11}\b/);
    // Accept ISO, numeric, English and Hindi dates, including Devanagari digits.
    const dateMatch = q.match(/(?:2027[-/ .]0?1[-/ .](22|27)|(22|27)[-/ .](?:0?1|jan(?:uary)?|जनवरी)[,./ -]*(?:2027)?|(?:jan(?:uary)?|जनवरी)[,./ -]*(22|27)(?:[,./ -]*2027)?)/i);
    // Match a known school name even when the user does not write "school" or "roster".
    const qKey = normalize(q);
    const hasKnownSchool = schools.some(s => {
      const key = normalize(s.schoolName).replace(/^(?:ps|compositeschool|primaryschool)/, '');
      return key.length >= 5 && qKey.includes(key);
    });
    const explicitRosterIntent = /\b(roster|roaster|schedule|timetable|team|teams|member|members|name|names|udise|visit|assessment|date|january|jan)\b|टीम|सदस्य|नाम|यूडाइस|रोस्टर|रॉस्टर|निर्धारित\s*तिथि|मूल्यांकन|आकलन|तिथि|तारीख|किस दिन|कब जाना|जाएगा|जाएगी|जनवरी/i.test(q);
    const rosterIntent = Boolean(teamMatch || udiseMatch || dateMatch || hasKnownSchool || explicitRosterIntent);    
    if (!rosterIntent) return null;

    // If a user asks multiple roster questions in one message, answer each independently.
    if (teamMatch && udiseMatch && dateMatch) {
      const day = dateMatch[1] || dateMatch[2] || dateMatch[3];
      const teamRows = schools.filter(s => s.teamNo === Number(teamMatch[1]));
      const udiseRows = schools.filter(s => s.udise === udiseMatch[0].padStart(11, '0'));
      const dateRows = schools.filter(s => s.visitDate.endsWith('-' + day));
      const formatRows = rows => rows.map(s =>
        '• ' + s.schoolName + ' | UDISE: ' + s.udise + ' | Date: ' + s.visitDate +
        ' | Team ' + s.teamNo + ' | Members: ' + s.teamMembers.join(', ')
      );
      const section = (heading, rows, limit = 25) =>
        heading + '\n' + (rows.length ? formatRows(rows).slice(0, limit).join('\n') : 'कोई रिकॉर्ड नहीं मिला।') +
        (rows.length > limit ? '\nऔर ' + (rows.length - limit) + ' रिकॉर्ड हैं।' : '');
      return '📋 NIPUN ASSESSMENT ROSTER — MASAULI, JANUARY 2027\n\n' +
        section('1. Team ' + teamMatch[1] + ' — सभी स्कूल', teamRows) + '\n\n' +
        section('2. UDISE ' + udiseMatch[0] + ' — स्कूल/टीम', udiseRows) + '\n\n' +
        section('3. ' + day + ' January 2027 — assessment schools', dateRows) +
        '\n\nSource: Datewise NIPUN Assessment Roster. Team members’ names only; phone numbers are not displayed.';
    }

    // Broad roster questions should return the complete date/team overview.
    if (!teamMatch && !udiseMatch && !dateMatch && !hasKnownSchool) {
      const byTeam = new Map();
      schools.forEach(s => {
        const key = String(s.teamNo);
        if (!byTeam.has(key)) byTeam.set(key, { teamNo: s.teamNo, visitDate: s.visitDate, schools: [], members: s.teamMembers });
        byTeam.get(key).schools.push(s.schoolName);
      });
      const dateCounts = new Map();
      schools.forEach(s => dateCounts.set(s.visitDate, (dateCounts.get(s.visitDate) || 0) + 1));
      const dateSummary = [...dateCounts.entries()].sort((a,b) => a[0].localeCompare(b[0]))
        .map(([date,count]) => '• ' + date + ' — ' + count + ' विद्यालय');
      const teamSummary = [...byTeam.values()].sort((a,b) => a.teamNo-b.teamNo)
        .map(t => '• Team ' + t.teamNo + ' | Date: ' + t.visitDate + ' | Schools: ' + t.schools.join(', ') + ' | Members: ' + t.members.join(', '));
      return '📋 MASAULI NIPUN ASSESSMENT ROSTER — JANUARY 2027\n\nAssessment dates:\n' +
        dateSummary.join('\n') + '\n\nTeam-wise schools and members:\n' + teamSummary.join('\n') +
        '\n\nSource: Datewise NIPUN Assessment Roster.';
    }

    let matches = schools;
    if (dateMatch) {
      const day = dateMatch[1] || dateMatch[2] || dateMatch[3];
      matches = matches.filter(s => s.visitDate.endsWith('-' + day));
    }
    if (teamMatch) {
      matches = matches.filter(s => s.teamNo === Number(teamMatch[1]));
    }
    if (udiseMatch) {
      const code = udiseMatch[0].padStart(11, '0');
      matches = matches.filter(s => s.udise === code);
    }

    // Also honor school-name terms when a date/team/UDISE is included in the same question.
    const stopWords = new Set([
      'roster','roaster','assessment','schedule','timetable','nipun','team','teams','school','schools','composite','primary','visit','date','january','jan','2027','udise','code','number','no','id','details','all','list','पूरी','निर्धारित','सभी','जनवरी','लिए','उनके','उनका','उनकी','सबھی','sabhi','sab','saare','saari',
      'the','for','of','at','on','in','to','and','please','tell','show','who','which','what','about','members','member','name','names','naam','teacher','teachers','staff','information','info',
      'hai','hain','ho','ka','ki','ke','ko','mein','me','se','par','kaun','kya','si','wala','wali','batao','bataye','batayiye','aur','bata','bataiye',
      'में','का','की','के','को','से','पर','और','है','हैं','हूँ','हो','नाम','नामों','सदस्य','सदस्यों','शिक्षक','शिक्षकों','दिखाएं','दिखाइए','नंबर','संख्या','बताएं','बताइए','बताना','पूछने','पूछा','कौन','कौनसी','कौनसा','किस','सी','विद्यालय','विद्यालयों','स्कूल','स्कूलों','टीम','निपुण','सभी','सूची','सारी','समस्त'
    ]);
    const tokens = q.split(/[^a-z0-9\u0900-\u097f]+/)
      .filter(w => (w.length > 2 || /^[12]$/.test(w)) && !stopWords.has(w) && normalize(w).length > 0 && !/^\d+$/.test(w) || /^[12]$/.test(w) && !stopWords.has(w));
    if (tokens.length) {
      matches = matches.filter(s => {
        const school = normalize(s.schoolName);
        return tokens.every(w => school.includes(normalize(w)));
      });
    }
    if (!matches.length) return 'इस नाम/UDISE/Team Number/तारीख के लिए January 2027 roster में रिकॉर्ड नहीं मिला। कृपया spelling या number जाँचें।';
    // Date-only queries can legitimately return the full assessment day (107 records).
    // Keep the normal cap for narrower team/UDISE/school lookups.
    const displayLimit = dateMatch && !teamMatch && !udiseMatch ? 150 : 25;
    const lines = matches.slice(0, displayLimit).map(s =>
      '• ' + s.schoolName + ' | UDISE: ' + s.udise + ' | Date: ' + s.visitDate +
      ' | Team ' + s.teamNo + ' | Members: ' + s.teamMembers.join(', ')
    );
    const more = matches.length > displayLimit ? '\nShowing first ' + displayLimit + ' of ' + matches.length + ' matching school records.' : '';
    return '📋 NIPUN ASSESSMENT ROSTER — MASAULI, JANUARY 2027\n' +
      lines.join('\n') + more +
      '\n\nSource: Datewise NIPUN Assessment Roster. Team members’ names only; phone numbers are not displayed.';
  } catch (e) {
    console.error('Roster lookup failed:', e);
    return null;
  }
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

  // AI Worksheet requests bypass local worksheets and go to Gemini
  if (/ai worksheet|ai.*वर्कशीट|ai से.*वर्कशीट|gemini worksheet|एआई वर्कशीट|जेमिनी से वर्कशीट/.test(q)) {
    return null;
  }

  // Ready-made rotating Class 2 Hindi Worksheets
  if (/worksheet|वर्कशीट|पठन वर्कशीट/.test(q)) {
    const worksheets = [
      `📄 WORKSHEET 1 – CLASS 2 HINDI

गद्यांश:
रवि के पास एक सुंदर बगीचा है। बगीचे में गुलाब और गेंदे के फूल हैं। रवि प्रतिदिन पौधों को पानी देता है।

प्रश्न:
1. रवि के पास क्या है?
2. बगीचे में कौन-कौन से फूल हैं?
3. रवि पौधों को क्या देता है?
4. बगीचे में आपको कौन-सा फूल पसंद है?`,

      `📄 WORKSHEET 2 – CLASS 2 HINDI

गद्यांश:
सीमा रोज सुबह जल्दी उठती है। वह अपने विद्यालय जाती है। उसे पढ़ना और चित्र बनाना बहुत पसंद है।

प्रश्न:
1. सीमा कब उठती है?
2. सीमा कहाँ जाती है?
3. सीमा को क्या पसंद है?
4. आप विद्यालय में क्या सीखते हैं?`,

      `📄 WORKSHEET 3 – CLASS 2 HINDI

गद्यांश:
एक पेड़ पर मीठे आम लगे थे। बच्चे पेड़ के नीचे खेल रहे थे। माली ने बच्चों को आम बाँटकर दिए।

प्रश्न:
1. पेड़ पर कौन-से फल लगे थे?
2. बच्चे कहाँ खेल रहे थे?
3. बच्चों को आम किसने दिए?
4. आम का रंग कैसा होता है?`,

      `📄 WORKSHEET 4 – CLASS 2 HINDI

गद्यांश:
मोहन के घर एक छोटी बिल्ली है। बिल्ली दूध पीती है और गेंद से खेलती है। मोहन उसे बहुत प्यार करता है।

प्रश्न:
1. मोहन के घर कौन है?
2. बिल्ली क्या पीती है?
3. बिल्ली किससे खेलती है?
4. आप किस जानवर को पसंद करते हैं?`
    ];

    const key = 'masauliWorksheetIndex';
    const index = Number(sessionStorage.getItem(key) || 0);
    const reply = worksheets[index % worksheets.length];

    sessionStorage.setItem(key, String((index + 1) % worksheets.length));

    return reply + '\n\n📚 अगली वर्कशीट के लिए Worksheet बटन फिर दबाएँ।';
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

  // Detailed or multi-day remedial plans must go to Gemini.
  // Keep the short local fallback only for broad, non-specific remedial requests.
  const asksStructuredRemedialPlan =
    /remedial|उपचारात्मक|पीछे चल/.test(q) &&
    /(\b\d+\s*[- ]?day|\bthree\s+days?\b|\bthree-day\b|तीन\s*दिन|3\s*दिन|दिनों\s*की|दिन\s*की\s*(?:योजना|प्लान)|विस्तृत\s*(?:योजना|प्लान)|प्रत्येक\s*दिन|हर\s*दिन|assessment|मूल्यांकन|मूल्यांकन\s*भी|t l m|\btlm\b)/i.test(q);
  if (asksStructuredRemedialPlan) return null;

  // Remedial Teaching — concise fallback for general requests only.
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

  // Specific NIPUN learning-outcome questions must go to Gemini,
  // rather than being intercepted by the generic preparation-plan fallback.
  if (/निपुण|nipun/.test(q) &&
      /गणितीय दक्षता|गणितीय क्षमता|गणित की दक्षता|math(?:ematical)? competencies|numeracy outcomes|learning outcomes|अपेक्षित दक्षता|अपेक्षित गणित|कक्षा\s*[1-5]|class\s*[1-5]/i.test(q)) {
    return null;
  }

  // Only explicit preparation-plan requests use the local fallback.
  // Factual, policy and assessment questions go to Gemini.
  if (/(nipun|निपुण)/.test(q) && /(preparation|तैयारी|अभ्यास योजना|तैयारी योजना|prepare)/i.test(q)) {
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

// Gemini connection through the Netlify serverless function
async function askGemini(message) {
  const response = await fetch(CHAT_ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message })
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.reply || 'AI सेवा से उत्तर प्राप्त नहीं हुआ।');
  }
  return data;
}

// Main AI Chat
async function ask(t, options = {}) {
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
    // A School Directory selection is a verified local record; answer from it directly.
    if (options.source === 'school-directory' && options.schoolRecord) {
      const s = options.schoolRecord;
      p.textContent = [
        '🏫 विद्यालय की उपलब्ध जानकारी',
        'विद्यालय का नाम: ' + s.name,
        'UDISE कोड: ' + s.udise,
        'विद्यालय का प्रकार: ' + (s.type === 'PS' ? 'Primary School (PS)' : s.type),
        'क्षेत्र: ' + s.area,
        'विकास खंड: ' + s.block,
        'जनपद: ' + s.district,
        '',
        'नोट: यह जानकारी स्थानीय inbuilt school directory से ली गई है।'
      ].join('\n');
      return;
    }
// School Directory button requests must bypass roster matching.
const rosterReply = options.source === 'school-directory' ? null : await getRosterReply(t);
if (rosterReply) {
  p.textContent = rosterReply;
  return;
}
const localReply = getLocalAcademicReply(t);

if (localReply) {
  p.textContent = localReply;
  return;
}
    const x = await askGemini(message);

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
  let activeFilter = 'all';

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
      (activeFilter === 'all' || s.type === activeFilter) &&
      (!query ||
        s.name.toLowerCase().includes(query) ||
        s.udise.includes(query) ||
        s.type.toLowerCase().includes(query))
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

        const record = schools.find(s =>
          String(s.udise) === String(code) &&
          String(s.name).toLowerCase() === String(school).toLowerCase()
        );

        if (!record) {
          add('विद्यालय का रिकॉर्ड स्थानीय डेटाबेस में नहीं मिला।', 'assistant');
          return;
        }

        const schoolDetails = [
          'विद्यालय का नाम: ' + record.name,
          'UDISE कोड: ' + record.udise,
          'विद्यालय का प्रकार: ' + (record.type === 'PS' ? 'Primary School (PS)' : record.type),
          'क्षेत्र: ' + record.area,
          'विकास खंड: ' + record.block,
          'जनपद: ' + record.district
        ].join('\\n');

        ask(
          'इस विद्यालय के उपलब्ध स्थानीय डेटाबेस रिकॉर्ड को स्पष्ट रूप से प्रस्तुत करें। कोई अतिरिक्त छात्र संख्या, शिक्षक विवरण, फोन नंबर या अन्य अपुष्ट जानकारी न जोड़ें।\\n\\n' + schoolDetails,
          { source: 'school-directory', schoolRecord: record }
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

  document.querySelectorAll('.school-filter').forEach(button => {
    button.addEventListener('click', () => {
      activeFilter = button.dataset.filter || 'all';
      document.querySelectorAll('.school-filter').forEach(tab => {
        const selected = tab === button;
        tab.classList.toggle('active', selected);
        tab.setAttribute('aria-pressed', String(selected));
      });
      render(search.value);
    });
  });
})();
