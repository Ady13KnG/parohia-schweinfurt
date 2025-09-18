let currentDate = new Date();
const luni = [
  "Ianuarie","Februarie","Martie","Aprilie","Mai","Iunie",
  "Iulie","August","Septembrie","Octombrie","Noiembrie","Decembrie"
];

// ----------------------
// Toggle "Program slujbe"
// ----------------------
const linkProgram = document.getElementById('link-program');
let programVisible = false;

linkProgram.addEventListener('click', (e) => {
  e.preventDefault();
  const centerContent = document.getElementById('center-content');

  if (!programVisible) {
    centerContent.innerHTML = `
      <h2>Program slujbe</h2>
      <img src="prsj.jpg" alt="Program slujbe" class="program-image">
    `;
    programVisible = true;
  } else {
    centerContent.innerHTML = `<p></p>`;
    programVisible = false;
  }
});

// ----------------------
// Algoritm Paște Ortodox
// ----------------------
function calculeazaPaste(an) {
  // Algoritm Meeus adaptat pentru calendarul iulian
  let a = an % 19;
  let b = an % 4;
  let c = an % 7;
  let d = (19 * a + 15) % 30;
  let e = (2 * b + 4 * c + 6 * d + 6) % 7;
  let zi = d + e + 13; // dată în calendarul iulian (martie)
  
  // Transformare în lună/zi (iulian)
  let luna, ziua;
  if (zi > 31) {
    ziua = zi - 31;
    luna = 3; // aprilie (iulian)
  } else {
    ziua = zi;
    luna = 2; // martie (iulian)
  }

  // Conversie în calendar gregorian (+13 zile pentru sec. XX–XXI)
  let dataJuliana = new Date(an, luna, ziua);
  dataJuliana.setDate(dataJuliana.getDate() + 13);

  return {
    day: dataJuliana.getDate(),
    month: dataJuliana.getMonth(),
    date: dataJuliana
  };
}

// ----------------------
// Sărbători fixe
// ----------------------
const sarbatoriFixe = {
  "0-1": "Sf. Vasile cel Mare",
  "0-6": "Boboteaza",
  "0-7": "Sf. Ioan Botezătorul",
  "0-14": "Sf. Grigorie",
  "1-2": "Sf. Teodora",
  "2-25": "Buna Vestire",
  "3-23": "Sf. Gheorghe",
  "4-1": "Sf. Ioan cel Nou",
  "8-14": "Sf. Parascheva",
  "11-25": "Nașterea Domnului",
  "11-26": "Soborul Maicii Domnului",
  "11-27": "Sf. Ștefan"
};

// ----------------------
// Generare sărbători an
// ----------------------
function getSarbatori(an) {
  let toate = { ...sarbatoriFixe };
  let paste = calculeazaPaste(an);

  toate[`${paste.month}-${paste.day}`] = "Învierea Domnului (Paști)";

  // Lăsatul Secului (7 săptămâni înainte de Paște)
  let lasatul = new Date(paste.date);
  lasatul.setDate(lasatul.getDate() - 49);
  toate[`${lasatul.getMonth()}-${lasatul.getDate()}`] = "Lăsatul Secului";

  // Înălțarea Domnului (39 zile după Paște)
  let inaltarea = new Date(paste.date);
  inaltarea.setDate(inaltarea.getDate() + 39);
  toate[`${inaltarea.getMonth()}-${inaltarea.getDate()}`] = "Înălțarea Domnului";

  // Rusaliile (49 zile după Paște)
  let rusalii = new Date(paste.date);
  rusalii.setDate(rusalii.getDate() + 49);
  toate[`${rusalii.getMonth()}-${rusalii.getDate()}`] = "Rusaliile";

  return toate;
}

// ----------------------
// Calendar
// ----------------------
function generateCalendar() {
  const luna = currentDate.getMonth();
  const an = currentDate.getFullYear();
  const ziuaAzi = currentDate.getDate();
  const sarbatori = getSarbatori(an);

  let html = `<div class="nav-month">
                <button id="prevMonth">← Luna precedentă</button>
                <span>${luni[luna]} ${an}</span>
                <button id="nextMonth">Luna următoare →</button>
              </div>`;

  html += "<table><tr>";
  const zileSapt = ["Lu","Ma","Mi","Jo","Vi","Sa","Du"];
  for (let zi of zileSapt) html += `<th>${zi}</th>`;
  html += "</tr><tr>";

  let firstDay = new Date(an, luna, 1).getDay();
  if (firstDay === 0) firstDay = 7;
  let col = 1;
  for (let i = 1; i < firstDay; i++) { html += "<td></td>"; col++; }

  let daysInMonth = new Date(an, luna + 1, 0).getDate();
  for (let d = 1; d <= daysInMonth; d++) {
    let key = `${luna}-${d}`;
    let clasa = [];
    if (d === ziuaAzi &&
        luna === new Date().getMonth() &&
        an === new Date().getFullYear()) {
      clasa.push("today");
    }
    if (sarbatori[key]) clasa.push("holiday");

    let tooltip = sarbatori[key] || "";
    html += `<td class="${clasa.join(" ")}" data-day="${d}" title="${tooltip}">${d}</td>`;
    if (col % 7 === 0) html += "</tr><tr>";
    col++;
  }
  html += "</tr></table>";
  document.getElementById("calendar").innerHTML = html;

  // Lista sărbători din luna curentă
  let lista = "<h3>Sărbători în această lună:</h3><ul>";
  let exista = false;
  for (let d = 1; d <= daysInMonth; d++) {
    let key = `${luna}-${d}`;
    if (sarbatori[key]) {
      exista = true;
      lista += `<li><span>${d} ${luni[luna]}</span> – ${sarbatori[key]}</li>`;
    }
  }
  if (!exista) lista += "<li>Nicio sărbătoare în această lună.</li>";
  lista += "</ul>";
  document.getElementById("holidays-list").innerHTML = lista;

  updateTodayInfo(ziuaAzi, sarbatori);

  // Click pe zi
  document.querySelectorAll("#calendar td[data-day]").forEach(td => {
    td.addEventListener("click", () => {
      const ziSelectata = parseInt(td.getAttribute("data-day"));
      updateTodayInfo(ziSelectata, sarbatori);
    });
  });

  // Navigare luni
  document.getElementById("prevMonth").addEventListener("click", () => {
    currentDate.setMonth(currentDate.getMonth() - 1);
    generateCalendar();
  });
  document.getElementById("nextMonth").addEventListener("click", () => {
    currentDate.setMonth(currentDate.getMonth() + 1);
    generateCalendar();
  });
}

// ----------------------
// Afișare informații zi
// ----------------------
function updateTodayInfo(zi, sarbatori) {
  const luna = currentDate.getMonth();
  const key = `${luna}-${zi}`;
  let infoText = sarbatori[key]
    ? `Sărbătoare: ${sarbatori[key]}`
    : "Această zi nu are sărbători.";
  document.getElementById("today-info").innerHTML = `<h3>Ziua selectată:</h3><p>${infoText}</p>`;
}

// ----------------------
// Inițializare calendar
// ----------------------
generateCalendar();
