"use strict";

const recordings = [
  ["Jingle Bells", "", "en", "United States", 9],
  ["Twinkle, Twinkle, Little Star", "", "en", "English nursery rhyme", 6],
  ["Ode to Joy", "An die Freude", "de", "Germany", 16],
  ["Frère Jacques", "", "fr", "France", 17],
  ["London Bridge Is Falling Down", "", "en", "United Kingdom", 16],
  ["Mo Li Hua", "茉莉花", "zh", "China", 18],
  ["Sakura Sakura", "さくら さくら", "ja", "Japan", 14],
  ["Aegukga", "애국가", "ko", "South Korea", 9],
  ["Jana Gana Mana", "जन गण मन", "hi", "India", 10],
  ["Aankhein Khuli", "आँखें खुली", "hi", "India · Hindi film music", 13],
  ["Waltzing Matilda", "", "en", "Australia", 16],
  ["Lamma Bada Yatathanna", "لما بدا يتثنى", "ar", "Arabic classical music", 15]
];

const messages = {
  en: ["12 recordings from the demo", "The Butterfly Jukebox", "Pick a song to hear the sound produced by a butterfly wing.", "Player language", "Select a song", "Choose from the list below", "Selected track", "Now playing", "Could not play this recording. Please try again.", "Recorded from a wing illuminated by a modulated LED. Playback levels have been adjusted for easier listening."],
  zh: ["12 段现场演示录音", "蝴蝶点歌台", "选一首歌，听听蝴蝶翅膀发出的声音。", "播放器语言", "请选择歌曲", "点击下方曲目", "已选择", "正在播放", "播放失败，请重试。", "这些声音由调制 LED 照射下的蝴蝶翅膀发出。录音已调整播放音量。"],
  ja: ["デモの録音・全12曲", "チョウのジュークボックス", "曲を選んで、チョウの翅から出る音を聴いてみましょう。", "プレーヤーの言語", "曲を選択", "下のリストから曲を選んでください", "選択中の曲", "再生中", "再生できませんでした。もう一度お試しください。", "変調したLED光を当てたチョウの翅から出た音を録音しました。再生音量を調整しています。"],
  ko: ["시연 녹음 12곡", "나비 주크박스", "곡을 골라 나비 날개가 내는 소리를 들어 보세요.", "플레이어 언어", "곡을 선택하세요", "아래 목록에서 곡을 골라 주세요", "선택한 곡", "재생 중", "재생할 수 없습니다. 다시 시도해 주세요.", "변조된 LED 빛을 받은 나비 날개의 소리를 녹음했습니다. 재생 음량을 조정했습니다."],
  fr: ["12 enregistrements de la démo", "Le juke-box du papillon", "Choisissez un morceau pour écouter le son produit par une aile de papillon.", "Langue du lecteur", "Choisir un morceau", "Choisissez dans la liste ci-dessous", "Morceau sélectionné", "En cours de lecture", "Impossible de lire cet enregistrement. Réessayez.", "Les sons ont été enregistrés sur une aile éclairée par une LED modulée. Le volume de lecture a été ajusté."],
  de: ["12 Aufnahmen aus der Demo", "Die Schmetterlings-Jukebox", "Wählen Sie ein Lied und hören Sie, wie ein Schmetterlingsflügel klingt.", "Sprache des Players", "Lied auswählen", "Wählen Sie ein Lied aus der Liste", "Ausgewähltes Lied", "Wird abgespielt", "Die Aufnahme konnte nicht abgespielt werden. Versuchen Sie es erneut.", "Die Töne stammen von einem Flügel, der mit moduliertem LED-Licht beleuchtet wurde. Die Lautstärke wurde angepasst."],
  hi: ["डेमो की 12 रिकॉर्डिंग", "तितली का ज्यूकबॉक्स", "एक धुन चुनें और तितली के पंख से निकली आवाज़ सुनें।", "प्लेयर की भाषा", "धुन चुनें", "नीचे की सूची से चुनें", "चुनी हुई धुन", "अभी बज रही है", "रिकॉर्डिंग नहीं चल सकी। फिर से कोशिश करें।", "यह आवाज़ बदलती LED रोशनी से तितली के पंख में पैदा हुई। सुनने के लिए आवाज़ का स्तर बदला गया है।"],
  ar: ["١٢ تسجيلاً من العرض", "مشغّل ألحان الفراشة", "اختر لحناً لتسمع الصوت الذي يصدره جناح الفراشة.", "لغة المشغّل", "اختر لحناً", "اختر من القائمة أدناه", "اللحن المحدد", "يُشغّل الآن", "تعذّر تشغيل التسجيل. حاول مرة أخرى.", "سُجّل الصوت من جناح أُضيء بضوء LED متغيّر الشدة. عُدّل مستوى الصوت لتسهيل الاستماع."]
};

const get = (id) => document.getElementById(id);
const audio = get("audio");
const teaser = get("teaser");
const player = get("player-section");
const language = get("language");
const error = get("audio-error");
let selected = -1;
let locale = "en";
const buttons = [];

function updatePlayer() {
  const text = messages[locale];
  const playing = selected >= 0 && !audio.paused && !audio.ended;
  player.classList.toggle("playing", playing);
  get("current-label").textContent = text[selected === -1 ? 4 : playing ? 7 : 6];
  const track = recordings[selected];
  get("current-title").textContent = track ? (track[2] === locale && track[1] ? track[1] : track[0]) : text[5];
  buttons.forEach((button, index) => {
    const active = index === selected && playing;
    button.setAttribute("aria-pressed", String(active));
    button.firstElementChild.textContent = active ? "Ⅱ" : "▶";
  });
}

function showError() {
  error.textContent = messages[locale][8];
  error.hidden = false;
}

async function playTrack(index) {
  error.hidden = true;
  if (selected === index && !audio.paused && !audio.ended) {
    audio.pause();
    return;
  }
  if (selected !== index || audio.error) {
    selected = index;
    audio.src = "" + String(index + 1).padStart(2, "0") + ".mp3";
  }
  if (audio.ended) audio.currentTime = 0;
  updatePlayer();
  try {
    await audio.play();
  } catch (err) {
    if (selected === index && err.name !== "AbortError") showError();
  }
}

function updateLanguage() {
  locale = language.value;
  player.lang = locale;
  player.dir = locale === "ar" ? "rtl" : "ltr";
  for (const [index, id] of ["listen-kicker", "listen-title", "listen-intro", "language-label"].entries()) {
    get(id).textContent = messages[locale][index];
  }
  get("listen-note").textContent = messages[locale][9];
  if (!error.hidden) showError();
  updatePlayer();
}

for (const [index, [title, original, lang, source, length]] of recordings.entries()) {
  const item = document.createElement("li");
  const button = document.createElement("button");
  button.type = "button";
  button.className = "track";
  button.setAttribute("aria-pressed", "false");

  const icon = document.createElement("span");
  icon.className = "playicon";
  icon.setAttribute("aria-hidden", "true");
  icon.textContent = "▶";

  const details = document.createElement("span");
  const name = document.createElement("bdi");
  name.className = "track-name";
  name.lang = original ? lang : "en";
  name.textContent = original || title;
  const description = document.createElement("span");
  description.className = "track-meta";
  description.lang = "en";
  description.textContent = original && original !== title ? title + " · " + source : source;
  details.append(name, description);

  const duration = document.createElement("span");
  duration.className = "track-time";
  duration.dir = "ltr";
  duration.textContent = "0:" + String(length).padStart(2, "0");

  button.append(icon, details, duration);
  button.addEventListener("click", () => playTrack(index));
  item.append(button);
  get("tracks").append(item);
  buttons.push(button);
}

language.addEventListener("change", updateLanguage);
for (const event of ["play", "pause", "ended"]) audio.addEventListener(event, updatePlayer);
audio.addEventListener("play", () => teaser.pause());
teaser.addEventListener("play", () => audio.pause());
audio.addEventListener("error", showError);

get("copy").addEventListener("click", async (event) => {
  const button = event.currentTarget;
  const citation = get("citation-text");
  try {
    await navigator.clipboard.writeText(citation.textContent);
    button.textContent = "Copied";
  } catch {
    const range = document.createRange();
    range.selectNodeContents(citation);
    window.getSelection().removeAllRanges();
    window.getSelection().addRange(range);
    button.textContent = "Citation selected";
  }
});

updateLanguage();
