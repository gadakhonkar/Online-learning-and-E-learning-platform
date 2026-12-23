
// Simple front-end demo login. Not secure authentication; credentials are not verified by a server.
const isLoginPage = location.pathname.endsWith('/index.html') || location.pathname.endsWith('/');
const currentUser = () => { try { return JSON.parse(localStorage.getItem('learnxUser') || 'null'); } catch { return null; } };
if (!isLoginPage && !currentUser()) location.replace('index.html');

const loginForm = document.getElementById('loginForm');
if (loginForm) {
  loginForm.addEventListener('submit', event => {
    event.preventDefault();
    const name = document.getElementById('loginName').value.trim();
    const email = document.getElementById('loginEmail').value.trim();
    const password = document.getElementById('loginPassword').value;
    const error = document.getElementById('loginError');
    if (!name || !email || password.length < 4) {
      error.textContent = 'Please enter your name, a valid email and a password with at least 4 characters.';
      return;
    }
    localStorage.setItem('learnxUser', JSON.stringify({ name, email }));
    location.href = 'home.html';
  });
}
document.querySelectorAll('[data-logout]').forEach(button => button.addEventListener('click', () => {
  localStorage.removeItem('learnxUser');
  location.href = 'index.html';
}));

// LearnX demo application. Progress is stored locally in this browser.
const getData = () => {
  try { return JSON.parse(localStorage.getItem('learnxData')) || { courses: [], attempts: [], completedLessons: [] }; }
  catch { return { courses: [], attempts: [], completedLessons: [] }; }
};
const saveData = data => localStorage.setItem('learnxData', JSON.stringify(data));

document.querySelectorAll('.menu-toggle').forEach(btn => btn.addEventListener('click', () => {
  const nav = document.querySelector('.nav');
  const open = nav.classList.toggle('open');
  btn.setAttribute('aria-expanded', String(open));
}));

document.querySelectorAll('.enroll').forEach(btn => btn.addEventListener('click', () => {
  const data = getData(), name = btn.dataset.course;
  if (!data.courses.includes(name)) data.courses.push(name);
  saveData(data);
  btn.textContent = 'Added ✓';
  btn.disabled = true;
  alert(`${name} added to your dashboard!`);
}));

const search = document.getElementById('courseSearch');
if (search) {
  const filter = () => {
    const term = search.value.toLowerCase();
    const cards = [...document.querySelectorAll('.searchable')];
    let visible = 0;
    cards.forEach(card => {
      const show = card.dataset.title.toLowerCase().includes(term);
      card.hidden = !show; if (show) visible++;
    });
    document.getElementById('noCourses').hidden = visible !== 0;
  };
  search.addEventListener('input', filter);
  document.getElementById('levelFilter').addEventListener('change', filter);
}

if (document.getElementById('startedCount')) {
  const data = getData();
  document.getElementById('startedCount').textContent = data.courses.length;
  document.getElementById('quizCount').textContent = data.attempts.length;
  if(document.getElementById('lessonCount')) document.getElementById('lessonCount').textContent = (data.completedLessons||[]).length;
  document.getElementById('bestScore').textContent = data.attempts.length ? `${Math.max(...data.attempts.map(a => a.score))}%` : '—';
  const list = document.getElementById('enrolledList');
  list.innerHTML = data.courses.length ? data.courses.map(c => `<div class="enrolled-item"><strong>${escapeHTML(c)}</strong><small>Started · Keep learning at your pace</small></div>`).join('') : '<p class="muted">You haven’t started a course yet. Visit the Courses page to begin.</p>';
  const history = document.getElementById('quizHistory');
  history.innerHTML = data.attempts.length ? [...data.attempts].reverse().slice(0,5).map(a => `<div class="enrolled-item"><strong>${a.score}% score</strong><small>${new Date(a.date).toLocaleString()}</small></div>`).join('') : 'No quiz attempts yet.';
  document.getElementById('resetProgress').addEventListener('click', () => {
    if (confirm('Reset all LearnX demo progress on this browser?')) { localStorage.removeItem('learnxData'); location.reload(); }
  });
}
function escapeHTML(s) { return s.replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }


const lessonCatalogue={
"Python Fundamentals":[["Meet Python","What Python is used for and how to run a first program."],["Variables and data types","Store strings, numbers and boolean values."],["Conditions","Make decisions with if, elif and else."],["Loops","Repeat instructions with for and while loops."],["Lists and functions","Organize data and reuse code."]],
"HTML & CSS Basics":[["How webpages work","Understand HTML structure and browser rendering."],["HTML elements","Use headings, paragraphs, links, images and lists."],["Forms","Build simple forms with inputs and buttons."],["CSS styling","Apply colours, spacing, borders and typography."],["Responsive layouts","Use flexible layouts and media queries."]],
"C Programming":[["Introduction to C","Understand source code, compilation and main()."],["Variables and operators","Work with data types and expressions."],["Decision making","Use if, else and switch statements."],["Loops and arrays","Repeat tasks and store collections."],["Functions","Break a program into reusable functions."]],
"JavaScript Essentials":[["JavaScript on the web","Learn how scripts add behaviour to pages."],["Variables and values","Use let, const, strings and numbers."],["Conditions and loops","Control program flow."],["DOM basics","Select and update webpage elements."],["Events","Respond to clicks and form actions."]],
"C++ Foundations":[["Getting started","Explore the structure of a C++ program."],["Variables and input","Store values and read user input."],["Conditions","Use decision statements."],["Loops","Repeat a block of code."],["Functions","Create reusable blocks of code."]],
"Digital Study Skills":[["Set a study goal","Turn a broad goal into a small achievable task."],["Organize digital notes","Keep course notes clear and searchable."],["Plan a study session","Use focused sessions and short breaks."],["Study safely online","Protect personal information and evaluate sources."]]};
const lessonSelect=document.getElementById('lessonCourse');
if(lessonSelect){
 const params=new URLSearchParams(location.search); if(lessonCatalogue[params.get('course')]) lessonSelect.value=params.get('course');
 const filterLessons=()=>{const term=(document.getElementById('lessonSearch').value||'').toLowerCase();document.querySelectorAll('.lesson-item').forEach(x=>x.hidden=!x.dataset.search.includes(term));};
 const renderLessons=()=>{const course=lessonSelect.value,d=getData();document.getElementById('lessonCourseTitle').textContent=course;const list=document.getElementById('lessonList');list.innerHTML='';
 lessonCatalogue[course].forEach((lesson,i)=>{const id=course+'::'+i,done=(d.completedLessons||[]).includes(id),item=document.createElement('article');item.className='lesson-item';item.dataset.search=(lesson[0]+' '+lesson[1]).toLowerCase();
 const num=document.createElement('span');num.className='lesson-number';num.textContent=String(i+1).padStart(2,'0');const body=document.createElement('div'),h=document.createElement('h3'),p=document.createElement('p');h.textContent=lesson[0];p.textContent=lesson[1];body.append(h,p);
 const b=document.createElement('button');b.className='lesson-done'+(done?' done':'');b.textContent=done?'Completed ✓':'Mark complete';b.addEventListener('click',()=>{const x=getData();x.completedLessons=x.completedLessons||[];x.completedLessons=x.completedLessons.includes(id)?x.completedLessons.filter(v=>v!==id):[...x.completedLessons,id];saveData(x);renderLessons();});item.append(num,body,b);list.appendChild(item);});filterLessons();};
 lessonSelect.addEventListener('change',renderLessons);document.getElementById('lessonSearch').addEventListener('input',filterLessons);renderLessons();
}

const questions = [
  {q:'Which HTML element is used to create a hyperlink?', a:['<link>','<a>','<href>','<url>'], correct:1, why:'The anchor element <a> creates a hyperlink.'},
  {q:'Which CSS property changes the text colour?', a:['font-style','background','color','text-size'], correct:2, why:'The color property sets the foreground colour of text.'},
  {q:'Which Python keyword defines a function?', a:['func','define','function','def'], correct:3, why:'Python uses the def keyword to define a function.'},
  {q:'Which symbol commonly ends a statement in C?', a:['; ',':','.',','], correct:0, why:'A semicolon terminates most C statements.'},
  {q:'Which language is commonly used to add interactivity to webpages?', a:['HTML','JavaScript','SQL','XML'], correct:1, why:'JavaScript adds behaviour and interactivity to webpages.'}
];
let qIndex = 0, score = 0, answered = false;
const qText = document.getElementById('questionText');
if (qText) {
  const number = document.getElementById('questionNumber'), answers = document.getElementById('answers');
  const feedback = document.getElementById('feedback'), next = document.getElementById('nextQuestion');
  const progress = document.getElementById('quizProgress'), liveScore = document.getElementById('liveScore');
  function renderQuestion() {
    answered = false;
    const q = questions[qIndex];
    number.textContent = `QUESTION ${qIndex+1} OF ${questions.length}`;
    qText.textContent = q.q; feedback.textContent = ''; next.disabled = true;
    next.textContent = qIndex === questions.length-1 ? 'See my result →' : 'Next question →';
    progress.style.width = `${qIndex/questions.length*100}%`;
    answers.innerHTML = '';
    q.a.forEach((answer,i) => {
      const b = document.createElement('button'); b.className = 'answer-option'; b.textContent = answer;
      b.addEventListener('click', () => choose(i,b)); answers.appendChild(b);
    });
  }
  function choose(i, button) {
    if (answered) return; answered = true;
    const q = questions[qIndex], buttons = [...answers.children];
    buttons.forEach((b,n) => { b.disabled = true; if(n===q.correct)b.classList.add('correct'); });
    if (i === q.correct) { score++; feedback.textContent = `✓ ${q.why}`; feedback.style.color = '#239b69'; }
    else { button.classList.add('wrong'); feedback.textContent = `Not quite. ${q.why}`; feedback.style.color = '#c05d5d'; }
    liveScore.textContent = `Score: ${score}`; next.disabled = false;
  }
  next.addEventListener('click', () => {
    if (!answered) return;
    if (qIndex < questions.length-1) { qIndex++; renderQuestion(); }
    else {
      const percent = Math.round(score/questions.length*100), data = getData();
      data.attempts.push({score:percent,date:new Date().toISOString()}); saveData(data);
      qText.textContent = 'Challenge completed!';
      answers.innerHTML = ''; feedback.textContent = '';
      progress.style.width = '100%'; number.textContent = 'YOUR RESULT';
      next.hidden = true;
      const result = document.getElementById('quizResult'); result.hidden = false;
      result.innerHTML = `<strong>You scored ${score} out of ${questions.length} (${percent}%).</strong><p>${percent >= 80 ? 'Great work! Keep building your skills.' : 'Good practice! Review the topics and try again.'}</p><a class="text-link" href="dashboard.html">View dashboard →</a>`;
    }
  });
  renderQuestion();
}
