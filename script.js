
    // ---------- Utility & state ----------
    const $ = (s, root=document) => root.querySelector(s);
    const $$ = (s, root=document) => Array.from(root.querySelectorAll(s));

    // Sample seed data (runs once)
    const seedNotes = () => {
      if(localStorage.getItem('noteslab_seed')) return;
      const now = Date.now();
      const sample = [
        {id:'n1',title:'Calculus - Useful Integrals',subject:'Mathematics',topics:['Integration','Techniques'],stream:'PCM (11th/12th)',uploader:'sample@noteslab.test',uploadedAt:now, url:null, filename:'calc_integrals.pdf'},
        {id:'n2',title:'Thermodynamics Cheatsheet',subject:'Mechanical',topics:['Thermodynamics'],stream:'Engineering',uploader:'sample@noteslab.test',uploadedAt:now, url:null, filename:'thermo_notes.pdf'},
        {id:'n3',title:'Intro to Accounting',subject:'Commerce',topics:['Accounting','Basics'],stream:'Commerce (11th/12th)',uploader:'sample@noteslab.test',uploadedAt:now, url:null, filename:'acct_intro.pdf'}
      ];
      localStorage.setItem('noteslab_notes', JSON.stringify(sample));
      localStorage.setItem('noteslab_seed','1');
    }
    seedNotes();

    // Helpers for notes storage
    const loadNotes = ()=> JSON.parse(localStorage.getItem('noteslab_notes')||'[]');
    const saveNotes = (arr)=> localStorage.setItem('noteslab_notes',JSON.stringify(arr));
    const makeId = (prefix='id')=> prefix+Math.random().toString(36).slice(2,9);

    // Current user management
    const getUser = ()=> JSON.parse(localStorage.getItem('noteslab_currentUser')||'null');
    const setUser = (u)=> { localStorage.setItem('noteslab_currentUser', JSON.stringify(u)); updateProfileUI(); }
    const signOut = ()=> { localStorage.removeItem('noteslab_currentUser'); updateProfileUI(); }

    // Download count per user per day (simple, stored in localStorage)
    const canDownload = (userEmail) => {
      if(!userEmail) return false;
      const key = 'noteslab_downloads_'+userEmail.replace(/[@.]/g,'_');
      const data = JSON.parse(localStorage.getItem(key) || '{}');
      const today = new Date().toISOString().slice(0,10);
      if(data.date !== today) return true; // reset allowed
      return (data.count||0) < 2;
    }
    const recordDownload = (userEmail) => {
      const key = 'noteslab_downloads_'+userEmail.replace(/[@.]/g,'_');
      const data = JSON.parse(localStorage.getItem(key) || '{}');
      const today = new Date().toISOString().slice(0,10);
      if(data.date !== today){ data.date=today; data.count=1; }
      else data.count=(data.count||0)+1;
      localStorage.setItem(key, JSON.stringify(data));
    }

    // UI wiring
    const tabs = {search:$('#tab-search'), upload:$('#tab-upload')};
    const uploadPanel = $('#upload-panel');
    const searchSection = $('#search-section');
    const resultsEl = $('#results');

    const showTab = (name)=>{
      if(name==='search'){
        tabs.search.classList.add('active'); tabs.upload.classList.remove('active'); uploadPanel.style.display='none'; searchSection.style.display='block';
      }else{
        tabs.upload.classList.add('active'); tabs.search.classList.remove('active'); uploadPanel.style.display='block'; searchSection.style.display='none';
      }
    }

    // tabs.search.addEventListener('click', ()=>showTab('search'));
    // tabs.upload.addEventListener('click', ()=> {showTab('upload')});

  
// Select only the tabs inside the hanging container
// Select the hanging-tabs container
const hangingContainer = document.querySelector('.hanging-tabs');
const hangingTabs = hangingContainer.querySelectorAll('.tab2');
const hangingSlider = hangingContainer.querySelector('.tab-slider');

// Add click listeners for this specific section only
hangingTabs.forEach((tab, index) => {
  tab.addEventListener('click', () => {
    hangingTabs.forEach(t => t.classList.remove('active'));
    tab.classList.add('active');
    
    // Move slider only in this container
    hangingSlider.style.transform = `translateX(${index * 100}%)`;

    // Show/hide corresponding panels
    if(tab.id === 'tab-search'){
      $('#search-section').style.display='block';
      $('#upload-panel').style.display='none';
    } else {
      $('#search-section').style.display='none';
      $('#upload-panel').style.display='block';
    }
  });
});


    // Mobile menu
    $('#mob-btn').addEventListener('click', ()=> { document.querySelector('.dropdown').classList.toggle('open'); })

    // Login modal controls
    const loginBackdrop = $('#login-backdrop');
    const loginModal = $('#login-modal');
    const openLogin = ()=>{ loginBackdrop.style.display='flex'; setTimeout(()=> loginModal.classList.add('show'),10); }
    const closeLogin = ()=>{ loginModal.classList.remove('show'); setTimeout(()=> loginBackdrop.style.display='none',260); }

    $('#login-btn').addEventListener('click', openLogin);
    $('#open-login').addEventListener('click', openLogin);
    $('#modal-cancel').addEventListener('click', ()=> { closeLogin(); });

    // login option tabs inside modal
    const optEmail = $('#login-option-email'), optPhone = $('#login-option-phone'), optGit = $('#login-option-github');
    const fe = $('#form-email'), fp = $('#form-phone'), fg = $('#form-github');
    const switchLoginTab = (which)=>{
      [optEmail,optPhone,optGit].forEach(n=>n.classList.remove('active'));
      [fe,fp,fg].forEach(n=>n.style.display='none');
      if(which==='email'){ optEmail.classList.add('active'); fe.style.display='block'; }
      if(which==='phone'){ optPhone.classList.add('active'); fp.style.display='block'; }
      if(which==='git'){ optGit.classList.add('active'); fg.style.display='block'; }
    }
    optEmail.addEventListener('click', ()=>switchLoginTab('email'));
    optPhone.addEventListener('click', ()=>switchLoginTab('phone'));
    optGit.addEventListener('click', ()=>switchLoginTab('git'));

    // Login validations
    $('#login-submit').addEventListener('click', ()=>{
      const name = $('#login-name').value.trim();
      const email = $('#login-email').value.trim();
      if(!name || !email){ alert('Please enter both name and email.'); return; }
      // basic email check
      if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)){ alert('Please enter a valid email address.'); return; }
      setUser({name, email, provider:'email'});
      closeLogin();
    });

    $('#login-submit-phone').addEventListener('click', ()=>{
      const name = $('#login-name-phone').value.trim();
      const phone = $('#login-phone').value.trim();
      if(!name || !phone){ alert('Please enter both name and phone.'); return; }
      setUser({name, email:phone+'@phone.local', provider:'phone'});
      closeLogin();
    });

    $('#login-submit-git').addEventListener('click', ()=>{
      const gh = $('#login-github').value.trim();
      if(!gh){ alert('Please enter your GitHub username (required).'); return; }
      // GitHub "sign-in" simulated here. In production you'd use OAuth.
      setUser({name:gh, email:gh+'@github.local', provider:'github'});
      closeLogin();
    });

    // Cancel buttons in login
    $('#login-cancel').addEventListener('click', ()=> closeLogin());
    $('#login-cancel-phone').addEventListener('click', ()=> closeLogin());
    $('#login-cancel-git').addEventListener('click', ()=> closeLogin());

    // Update profile UI
    function updateProfileUI(){
      const u = getUser();
      if(u){
        $('#avatar').textContent = (u.name||'U').slice(0,2).toUpperCase();
        $('#user-name').textContent = u.name;
        $('#user-email').textContent = u.email;
        $('#open-login').style.display='none';
        $('#signout-btn').style.display='inline-block';
      }else{
        $('#avatar').textContent='?';
        $('#user-name').textContent='Guest';
        $('#user-email').textContent='Not signed in';
        $('#open-login').style.display='inline-block';
        $('#signout-btn').style.display='none';
      }
    }
    $('#signout-btn').addEventListener('click', ()=>{ signOut(); alert('Signed out'); });

    updateProfileUI();

    // Render notes
    function renderNotes(list){
      resultsEl.innerHTML='';
      if(!list.length){ resultsEl.innerHTML='<div class="muted">No notes found.</div>'; return; }
      list.forEach(n=>{
        const el = document.createElement('div'); el.className='note';
        el.innerHTML = `<div><h4>${escapeHtml(n.title)}</h4><div class='meta'>${escapeHtml(n.subject)} • ${escapeHtml(n.stream)}</div></div>
          <div class='muted'>Topics: ${escapeHtml((n.topics||[]).join(', '))}</div>
          <div class='actions'>
            <button class='btn' data-id='${n.id}' data-action='view'>View</button>
            <button class='btn primary' data-id='${n.id}' data-action='download'>Download</button>
          </div>`;
        resultsEl.appendChild(el);
      })
    }

    function escapeHtml(s){
  return String(s || '').replace(/[&<>"']/g, function(m){
    return {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;'
    }[m];
  });
}

    // Initial render
    renderNotes(loadNotes());

    // Search behavior
    $('#search-btn').addEventListener('click', ()=>{
      const q = $('#q').value.trim().toLowerCase();
      const subject = $('#subject').value.trim().toLowerCase();
      const stream = $('#stream').value;
      const notes = loadNotes().filter(n=>{
        if(q){ const hay = (n.title+' '+(n.topics||[]).join(' ')+' '+n.subject).toLowerCase(); if(!hay.includes(q)) return false; }
        if(subject && n.subject.toLowerCase().indexOf(subject)===-1) return false;
        if(stream && stream!=='' && n.stream!==stream) return false;
        return true;
      });
      renderNotes(notes);
    });

    // Click handlers for view/download
    resultsEl.addEventListener('click', (e)=>{
      const btn = e.target.closest('button'); if(!btn) return;
      const id = btn.dataset.id; const action = btn.dataset.action;
      const note = loadNotes().find(x=>x.id===id);
      if(!note) return;
      if(action==='view'){
        // show preview (if url present) or alert
        if(note.url){ window.open(note.url,'_blank'); }
        else alert('Preview not available for this sample note. Use download.');
      }
      if(action==='download'){
        const u = getUser();
        if(!u){ // show login popup with animation
          openLogin();
          loginModal.classList.add('pop');
          // subtle hint
          return;
        }
        // check download limit
        if(!canDownload(u.email)){
          alert('Download limit reached: You can download up to 2 notes per day in the free plan.');
          return;
        }
        // if note has url we download that, else we simulate download by creating blob from text
        if(note.url){
          // real file
          recordDownload(u.email);
          window.open(note.url,'_blank');
        }else{
          // simulate file download
          const blob = new Blob([`Note: ${note.title}\nSubject: ${note.subject}\nTopics: ${(note.topics||[]).join(', ')}`], {type:'text/plain'});
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a'); a.href=url; a.download = note.filename || (note.title.replace(/\s+/g,'_')+'.txt'); document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(url);
          recordDownload(u.email);
          alert('Downloaded (simulated). Downloads today: check your account activity.');
        }
      }
    });

    // Upload handling
    $('#upload-form').addEventListener('submit', (ev)=>{
      ev.preventDefault();
      const u = getUser(); if(!u){ openLogin(); return; }
      const title = $('#note-title').value.trim();
      const subject = $('#note-subject').value.trim();
      const topics = $('#note-topics').value.trim().split(',').map(s=>s.trim()).filter(Boolean);
      const stream = $('#note-stream').value;
      const fileIn = $('#note-file');
      if(!title||!subject||!topics.length||!stream||!fileIn.files.length){ alert('Please fill all required fields and choose a file.'); return; }
      const file = fileIn.files[0];
      // In a real app, upload file to Firebase Storage here (see comment below)
      // For this prototype, store metadata in localStorage and store a temporary object URL for immediate download/preview
      const id = makeId('n');
      const reader = new FileReader();
      reader.onload = (e)=>{
        const arr = loadNotes();
        const objUrl = URL.createObjectURL(new Blob([e.target.result]));
        const note = {id, title, subject, topics, stream, uploadedAt:Date.now(), uploader:u.email, filename:file.name, url:objUrl};
        arr.unshift(note);
        saveNotes(arr);
        alert('Upload recorded locally. In a production build the file would be sent to Firebase Storage.');
        // reset form
        $('#upload-form').reset();
        showTab('search');
        renderNotes(loadNotes());
      };
      // read as array buffer
      reader.readAsArrayBuffer(file);
    });
    $('#cancel-upload').addEventListener('click', ()=>{ $('#upload-form').reset(); });

    // New note button goes to upload
$('#new-note-btn').addEventListener('click', ()=> {
  // Show upload panel
  $('#search-section').style.display = 'none';
  $('#upload-panel').style.display = 'block';

  // Update hanging tabs
  const hangingTabs = document.querySelectorAll('.hanging-tabs .tab2');
  const hangingSlider = document.querySelector('.hanging-tabs .tab-slider');

  hangingTabs.forEach(t => t.classList.remove('active'));
  hangingTabs[1].classList.add('active'); // second tab = upload

 

// Set slider width to match one tab
hangingSlider.style.width = `${100 / hangingTabs.length}%`;

  // Move slider
  // For upload tab (index 1)
hangingSlider.style.transform = `translateX(${2 * 100 / hangingTabs.length}%)`;

});

    // Attempting to download when logged out opens modal - implemented in download handler above

    // Small extra: clicking profile nav scrolls to right column
    $('#nav-profile').addEventListener('click', (e)=>{ e.preventDefault(); window.scrollTo({top:document.querySelector('.right').offsetTop-20, behavior:'smooth'}); });

    // Simple accessibility: pressing Escape closes modal
    document.addEventListener('keydown', (e)=>{ if(e.key==='Escape') closeLogin(); });

    // ---------- Firebase placeholder (commented) ----------
    /*
    // To enable real uploads, add Firebase SDK scripts to the page head (compat or modular) and paste your config below.
    // Example (modular):
    // import { initializeApp } from 'https://www.gstatic.com/firebasejs/9.23.0/firebase-app.js'
    // import { getStorage, ref, uploadBytes, getDownloadURL } from 'https://www.gstatic.com/firebasejs/9.23.0/firebase-storage.js'

    const firebaseConfig = {
      // REPLACE with your config
      apiKey: "FIREBASE_API_KEY",
      authDomain: "YOUR_PROJECT.firebaseapp.com",
      projectId: "YOUR_PROJECT_ID",
      storageBucket: "YOUR_PROJECT.appspot.com",
      messagingSenderId: "...",
      appId: "..."
    };
    // initializeApp(firebaseConfig);
    // use storage APIs to upload file and get a download URL, then save that URL into the note object before saving to localStorage
    */

    // End of file
