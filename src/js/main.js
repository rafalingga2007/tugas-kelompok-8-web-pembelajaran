document.addEventListener('DOMContentLoaded', () => {
    const body = document.body;
    const menuTrigger = document.getElementById('menuTrigger');
    const drawerScrim = document.getElementById('drawerScrim');
    const navDrawer = document.getElementById('navigationDrawer');
    const drawerClose = document.getElementById('drawerClose');
    const navLinks = document.querySelectorAll('.nav-link');
    const mascotShell = document.getElementById('mascotShell');

    function toggleDrawer() {
        const isOpen = navDrawer.classList.contains('show');
        if (isOpen) {
            navDrawer.classList.remove('show');
            drawerScrim.classList.remove('show');
            menuTrigger.setAttribute('aria-expanded', 'false');
            mascotShell.classList.remove('is-open');
        } else {
            navDrawer.classList.add('show');
            drawerScrim.classList.add('show');
            menuTrigger.setAttribute('aria-expanded', 'true');
            mascotShell.classList.add('is-open');
        }
    }

    menuTrigger.addEventListener('click', toggleDrawer);
    drawerClose.addEventListener('click', toggleDrawer);
    drawerScrim.addEventListener('click', toggleDrawer);

    // ============================================================
    // AUDIO
    // ============================================================
    const audio = document.getElementById('themeAudio');
    const topVolumeControl = document.getElementById('topVolumeControl');
    const themePlayButton = document.getElementById('themePlayButton');
    const themePrevButton = document.getElementById('themePrevButton');
    const themeNextButton = document.getElementById('themeNextButton');
    const themeShuffleButton = document.getElementById('themeShuffleButton');
    const themeMusicTrack = document.getElementById('themeMusicTrack');
    const theme3Video = document.getElementById('theme3Video');
    const drawerNowPlayingTrack = document.getElementById('drawerNowPlayingTrack');
    const drawerNowPlayingStatus = document.getElementById('drawerNowPlayingStatus');

    audio.volume = Number(topVolumeControl?.value || 0.35);

    const themePlaylists = {
        happy: [
            { file: './src/asset/theme/theme-1.mp3', name: 'Nature · Track 1' },
            { file: './src/asset/theme/theme1-3.mp3', name: 'Nature · Track 2' }
        ],
        rose: [
            { file: './src/asset/theme/theme2.mp3', name: 'Blood Rose · Track 1' },
            { file: './src/asset/theme/theme2-1.mp3', name: 'Blood Rose · Track 2' },
            { file: './src/asset/theme/theme2-2.mp3', name: 'Blood Rose · Track 3' },
            { file: './src/asset/theme/theme2-3.mp3', name: 'Blood Rose · Track 4' }
        ],
        drive: [
            { file: './src/asset/theme/theme3-1.mp3', name: 'Eurobeat · Track 1' },
            { file: './src/asset/theme/theme3-2.mp3', name: 'Eurobeat · Track 2' },
            { file: './src/asset/theme/theme3-3.mp3', name: 'Eurobeat · Track 3' },
            { file: './src/asset/theme/theme3-4.mp3', name: 'Eurobeat · Track 4' },
            { file: './src/asset/theme/theme3-5.mp3', name: 'Eurobeat · Track 5' },
            { file: './src/asset/theme/theme3-6.mp3', name: 'Eurobeat · Track 6' },
            { file: './src/asset/theme/theme3-7.mp3', name: 'Eurobeat · Track 7' },
            { file: './src/asset/theme/theme3-8.mp3', name: 'Eurobeat · Track 8' },
            { file: './src/asset/theme/theme3-9.mp3', name: 'Eurobeat · Track 9' }
        ]
    };

    let currentTheme = 'none';
    let queue = [];
    let queueIndex = 0;
    let isShuffle = true;

    function shuffleArray(arr) {
        const a = arr.slice();
        for (let i = a.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [a[i], a[j]] = [a[j], a[i]];
        }
        return a;
    }

    function buildRandomQueue(theme) {
        queue = shuffleArray(themePlaylists[theme] || []);
        queueIndex = 0;
    }

    function updateTrackLabel() {
        if (!queue.length) {
            if (themeMusicTrack) themeMusicTrack.textContent = 'No Track';
            if (drawerNowPlayingTrack) drawerNowPlayingTrack.textContent = 'No Track';
            return;
        }
        const item = queue[queueIndex];
        if (themeMusicTrack) themeMusicTrack.textContent = item.name;
        if (drawerNowPlayingTrack) drawerNowPlayingTrack.textContent = item.name;
    }

    function updatePlayButtons() {
        const icon = audio.paused ? '▶' : '⏸';
        if (themePlayButton) themePlayButton.textContent = icon;
    }

    function updateDrawerStatus() {
        if (!drawerNowPlayingStatus) return;
        if (currentTheme === 'none') drawerNowPlayingStatus.textContent = 'No theme selected';
        else drawerNowPlayingStatus.textContent = audio.paused ? 'Paused' : 'Playing';
    }

    function playCurrent(autoPlay = true) {
        if (!queue.length) return;
        const item = queue[queueIndex];
        audio.src = item.file;
        audio.load();
        updateTrackLabel();
        if (autoPlay) audio.play().catch(e => console.log('Audio play failed:', e));
    }

    function nextTrack(autoPlay = true) {
        if (!queue.length) return;
        queueIndex = (queueIndex + 1) % queue.length;
        if (queueIndex === 0 && isShuffle) queue = shuffleArray(themePlaylists[currentTheme] || []);
        playCurrent(autoPlay);
    }

    function prevTrack(autoPlay = true) {
        if (!queue.length) return;
        queueIndex = (queueIndex - 1 + queue.length) % queue.length;
        playCurrent(autoPlay);
    }

    audio.addEventListener('ended', () => {
        if (currentTheme === 'none') return;
        nextTrack(true);
    });

    function setTheme(theme) {
        currentTheme = theme;
        body.setAttribute('data-theme', theme);

        document.querySelectorAll('.theme-option').forEach(o => {
            const match = o.getAttribute('data-theme-choice') === theme;
            o.classList.toggle('selected', match);
            const check = o.querySelector('.theme-check');
            if (check) check.textContent = match ? '✓' : '';
        });

        document.querySelectorAll('.theme-pick-item').forEach(i => {
            i.classList.toggle('selected', i.getAttribute('data-quick-theme') === theme);
        });

        const pickLabel = document.getElementById('themePickLabel');
        const pickNames = { none: 'No Theme', happy: 'Theme 1 · Nature', rose: 'Theme 2 · Rose', drive: 'Theme 3 · Drive' };
        if (pickLabel) pickLabel.textContent = pickNames[theme] || 'No Theme';

        const themeLabel = document.getElementById('heroThemeLabel');
        const themeNames = {
            none: 'DEFAULT THEME · NO MUSIC',
            happy: 'THEME 1 · NATURE WIND & LEAVES',
            rose: 'THEME 2 · BLOOD ROSE & CHESS',
            drive: 'THEME 3 · EUROBEAT WIND RUN'
        };
        if (themeLabel) themeLabel.textContent = themeNames[theme] || 'DEFAULT THEME';

        if (theme === 'none') {
            queue = [];
            queueIndex = 0;
            audio.pause();
            audio.removeAttribute('src');
            audio.load();
            if (themeMusicTrack) themeMusicTrack.textContent = 'No Track';
            if (drawerNowPlayingTrack) drawerNowPlayingTrack.textContent = 'No Track';
        } else {
            buildRandomQueue(theme);
            if (queue.length) playCurrent(true);
        }

        if (theme3Video) {
            if (theme === 'drive') theme3Video.play().catch(() => {});
            else theme3Video.pause();
        }

        showRandomFunFact();
        updatePlayButtons();
        updateDrawerStatus();
    }

    function togglePlay() {
        if (!queue.length) return;
        if (audio.paused) audio.play().catch(e => console.log('Audio play failed:', e));
        else audio.pause();
    }

    if (themePlayButton) themePlayButton.addEventListener('click', togglePlay);
    if (themeNextButton) themeNextButton.addEventListener('click', () => nextTrack(true));
    if (themePrevButton) themePrevButton.addEventListener('click', () => prevTrack(true));

    if (themeShuffleButton) {
        themeShuffleButton.classList.toggle('active', isShuffle);
        themeShuffleButton.setAttribute('aria-pressed', String(isShuffle));
        themeShuffleButton.addEventListener('click', () => {
            isShuffle = !isShuffle;
            themeShuffleButton.classList.toggle('active', isShuffle);
            themeShuffleButton.setAttribute('aria-pressed', String(isShuffle));
        });
    }

    audio.addEventListener('play', () => { updatePlayButtons(); updateDrawerStatus(); });
    audio.addEventListener('pause', () => { updatePlayButtons(); updateDrawerStatus(); });

    if (topVolumeControl) {
        topVolumeControl.addEventListener('input', (e) => { audio.volume = Number(e.target.value); });
    }

    // ============================================================
    // QUICK THEME PICKER
    // ============================================================
    const pickToggle = document.getElementById('themePickToggle');
    const pickMenu = document.getElementById('themePickMenu');
    if (pickToggle && pickMenu) {
        pickToggle.addEventListener('click', (e) => {
            e.stopPropagation();
            const isOpen = pickMenu.classList.contains('show');
            pickMenu.classList.toggle('show', !isOpen);
            pickToggle.setAttribute('aria-expanded', String(!isOpen));
        });
        document.addEventListener('click', (e) => {
            if (!pickMenu.contains(e.target) && !pickToggle.contains(e.target)) {
                pickMenu.classList.remove('show');
                pickToggle.setAttribute('aria-expanded', 'false');
            }
        });
        document.querySelectorAll('.theme-pick-item').forEach(item => {
            item.addEventListener('click', () => {
                setTheme(item.getAttribute('data-quick-theme'));
                pickMenu.classList.remove('show');
                pickToggle.setAttribute('aria-expanded', 'false');
            });
        });
    }

    document.querySelectorAll('.theme-option').forEach(opt => {
        opt.addEventListener('click', () => {
            setTheme(opt.getAttribute('data-theme-choice'));
            if (navDrawer.classList.contains('show')) toggleDrawer();
        });
    });

    // ============================================================
    // EFEK VISUAL THEME 1, 2, 3
    // ============================================================
    const theme1Wind = document.getElementById('theme1Wind');
    const theme1Leaves = document.getElementById('theme1Leaves');
    function buildNatureEffects() {
        if (!theme1Wind || !theme1Leaves) return;
        theme1Wind.innerHTML = '';
        for (let i = 0; i < 10; i++) {
            const line = document.createElement('div');
            line.className = 'theme1-wind-line';
            line.style.setProperty('--w-top', `${Math.random() * 90 + 5}%`);
            line.style.setProperty('--w-width', `${120 + Math.random() * 220}px`);
            line.style.setProperty('--w-height', `${2 + Math.random() * 3}px`);
            line.style.setProperty('--w-alpha', (0.15 + Math.random() * 0.3).toFixed(2));
            line.style.setProperty('--w-duration', `${6 + Math.random() * 7}s`);
            line.style.setProperty('--w-delay', `${-Math.random() * 10}s`);
            theme1Wind.appendChild(line);
        }
        theme1Leaves.innerHTML = '';
        for (let i = 0; i < 18; i++) {
            const leaf = document.createElement('div');
            const variant = Math.floor(Math.random() * 3);
            leaf.className = 'theme1-leaf' + (variant > 0 ? ` leaf-${variant + 1}` : '');
            leaf.style.setProperty('--l-left', `${Math.random() * 100}%`);
            leaf.style.setProperty('--l-size', `${10 + Math.random() * 16}px`);
            leaf.style.setProperty('--l-alpha', (0.55 + Math.random() * 0.4).toFixed(2));
            leaf.style.setProperty('--l-duration', `${7 + Math.random() * 9}s`);
            leaf.style.setProperty('--l-delay', `${-Math.random() * 15}s`);
            leaf.style.setProperty('--l-wind', `${-25 - Math.random() * 45}vw`);
            leaf.style.setProperty('--l-sway', `${10 + Math.random() * 20}vw`);
            leaf.style.setProperty('--l-spin', `${240 + Math.random() * 480}deg`);
            theme1Leaves.appendChild(leaf);
        }
    }
    buildNatureEffects();

    const themeParticles = document.getElementById('themeParticles');
    function buildRoseEffects() {
        if (!themeParticles) return;
        themeParticles.innerHTML = '';
        for (let i = 0; i < 20; i++) {
            const petal = document.createElement('div');
            const variant = Math.floor(Math.random() * 3);
            petal.className = 'rose-petal' + (variant === 1 ? ' petal-wine' : variant === 2 ? ' petal-black' : '');
            petal.style.setProperty('--left', `${Math.random() * 100}%`);
            petal.style.setProperty('--size', `${9 + Math.random() * 14}px`);
            petal.style.setProperty('--alpha', (0.55 + Math.random() * 0.4).toFixed(2));
            petal.style.setProperty('--duration', `${7 + Math.random() * 9}s`);
            petal.style.setProperty('--delay', `${-Math.random() * 15}s`);
            petal.style.setProperty('--wind', `${-20 - Math.random() * 40}vw`);
            petal.style.setProperty('--sway', `${8 + Math.random() * 18}vw`);
            petal.style.setProperty('--spin', `${240 + Math.random() * 480}deg`);
            themeParticles.appendChild(petal);
        }
    }
    buildRoseEffects();

    const theme3Wind = document.getElementById('theme3Wind');
    function buildDriveEffects() {
        if (!theme3Wind) return;
        theme3Wind.innerHTML = '';
        for (let i = 0; i < 10; i++) {
            const line = document.createElement('div');
            line.className = 'theme3-wind-line';
            line.style.setProperty('--wind-top', `${Math.random() * 90 + 5}%`);
            line.style.setProperty('--wind-width', `${140 + Math.random() * 260}px`);
            line.style.setProperty('--wind-height', `${2 + Math.random() * 3}px`);
            line.style.setProperty('--wind-alpha', (0.15 + Math.random() * 0.32).toFixed(2));
            line.style.setProperty('--wind-duration', `${5 + Math.random() * 6}s`);
            line.style.setProperty('--wind-delay', `${-Math.random() * 8}s`);
            theme3Wind.appendChild(line);
        }
    }
    buildDriveEffects();

    // ============================================================
    // FUN FACT + AUTO ROTATE
    // ============================================================
    const funFacts = [
        { title: 'Awal mula <span class="ff-highlight">SJF</span> lahir dari kebutuhan militer', body: 'Shortest Job First diperkenalkan pada awal era komputasi batch (1950-an–1960-an) ketika mainframe harus memproses banyak job. Operator ingin job singkat tidak tertahan di belakang job raksasa, sehingga aturan "yang paling pendek dulu" mulai dipakai.', tag: '#sejarah' },
        { title: 'SJF sebenarnya <span class="ff-highlight">tidak bisa diprediksi</span> tanpa ramalan', body: 'Scheduler tidak tahu burst time berikutnya sebelum proses berjalan. Karena itu sistem nyata memperkirakan BT dengan exponential averaging dari burst sebelumnya — teknik yang dipakai di banyak OS klasik.', tag: '#trik' },
        { title: 'Istilah <span class="ff-highlight">starvation</span> bukan kiasan', body: 'Dalam antrean SJF, proses panjang bisa "kelaparan" karena terus disalip proses pendek. HRN dirancang untuk menaikkan prioritas proses yang menunggu lama agar tidak terusir.', tag: '#konsep' },
        { title: 'Rumus HRN = <span class="ff-highlight">(WT + BT) / BT</span>', body: 'Semakin lama menunggu, WT membesar, sehingga rasio naik. Saat rasio proses lama melampaui proses pendek yang baru datang, proses lama akhirnya dipilih. Inilah kunci HRN mengatasi starvation.', tag: '#hrn' },
        { title: 'Gantt Chart dinamai dari <span class="ff-highlight">Henry Gantt</span>', body: 'Diagram batang waktu untuk menunjukkan urutan eksekusi proses diambil dari nama insinyur Henry Gantt (1861–1919), yang mempopulerkannya untuk manajemen proyek — jauh sebelum komputer ada.', tag: '#sejarah' },
        { title: '<span class="ff-highlight">Non-preemptive</span> = koki tidak boleh ditinggal', body: 'Begitu proses mulai memakai CPU, ia berjalan sampai selesai. Proses baru yang lebih singkat harus sabar menunggu di Ready Queue.', tag: '#konsep' },
        { title: 'Tie-breaker: <span class="ff-highlight">FCFS</span> saat BT sama', body: 'Jika dua proses punya burst time sama, SJF butuh aturan tambahan. Konvensi umum: proses dengan arrival time lebih awal (FCFS) dipilih duluan.', tag: '#trik' },
        { title: 'Linux memakai <span class="ff-highlight">CFS</span>, bukan SJF murni', body: 'Completely Fair Scheduler di Linux modern memakai red-black tree untuk melacak virtual runtime tiap task, bukan sekadar memilih burst terpendek.', tag: '#fakta' },
        { title: 'Waiting Time ≠ Turnaround Time', body: 'TAT = CT − AT (total di sistem), sedangkan WT = TAT − BT (hanya waktu menunggu). Proses yang langsung jalan punya WT = 0 meski TAT > 0.', tag: '#trik' },
        { title: '<span class="ff-highlight">Response Time</span> bukan Response Ratio', body: 'RT = ST − AT (kapan pertama kali dapat CPU). RR di HRN = (WT + BT)/BT (angka prioritas). Dua istilah mirip tapi beda total.', tag: '#konsep' },
        { title: 'CPU idle <span class="ff-highlight">bukan pemborosan</span> jika belum ada proses tiba', body: 'Jika semua proses belum arrival, CPU boleh idle. Di Gantt Chart, masa ini digambarkan blok IDLE.', tag: '#konsep' },
        { title: 'Throughput vs Fairness sering <span class="ff-highlight">tarik-menarik</span>', body: 'Mengejar throughput tinggi kadang mengorbankan keadilan. SJF unggul di rata-rata WT, tapi berisiko starvation; HRN lebih adil tapi perhitungannya lebih berat.', tag: '#fakta' }
    ];

    const funfactTitle = document.getElementById('funfactTitle');
    const funfactBody = document.getElementById('funfactBody');
    const funfactTag = document.getElementById('funfactTag');
    const funfactNextButton = document.getElementById('funfactNextButton');
    const funfactProgressBar = document.getElementById('funfactProgressBar');
    let lastFunFactIndex = -1;
    let funfactTimer = null;
    let funfactProgressTimer = null;

    function showRandomFunFact() {
        if (!funfactTitle || !funfactBody) return;
        let idx = Math.floor(Math.random() * funFacts.length);
        if (funFacts.length > 1) {
            while (idx === lastFunFactIndex) idx = Math.floor(Math.random() * funFacts.length);
        }
        lastFunFactIndex = idx;
        const ff = funFacts[idx];
        funfactTitle.innerHTML = ff.title;
        funfactBody.textContent = ff.body;
        if (funfactTag) funfactTag.textContent = ff.tag;
        startFunFactTimer();
    }

    function startFunFactTimer() {
        clearInterval(funfactTimer);
        clearInterval(funfactProgressTimer);
        if (funfactProgressBar) {
            funfactProgressBar.style.transition = 'none';
            funfactProgressBar.style.width = '0%';
        }
        const duration = 8000;
        const start = Date.now();
        funfactProgressTimer = setInterval(() => {
            const elapsed = Date.now() - start;
            const pct = Math.min(100, (elapsed / duration) * 100);
            if (funfactProgressBar) {
                funfactProgressBar.style.transition = 'none';
                funfactProgressBar.style.width = pct + '%';
            }
        }, 100);
        funfactTimer = setTimeout(() => { showRandomFunFact(); }, duration);
    }

    if (funfactNextButton) funfactNextButton.addEventListener('click', showRandomFunFact);

    // ============================================================
    // NAVIGATION
    // ============================================================
    const homePage = document.getElementById('homePage');
    const learningPage = document.getElementById('learningPage');
    const storyPage = document.getElementById('storyPage');

    function hideAllPages() {
        if (homePage) homePage.hidden = true;
        if (learningPage) learningPage.hidden = true;
        if (storyPage) storyPage.hidden = true;
        body.classList.remove('learning-active', 'story-active');
    }

    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            const action = link.getAttribute('data-action');
            hideAllPages();
            if (action === 'home') { if (homePage) homePage.hidden = false; }
            else if (action === 'learning') { if (learningPage) learningPage.hidden = false; body.classList.add('learning-active'); }
            else if (action === 'story') {
                if (storyPage) storyPage.hidden = false;
                body.classList.add('story-active');
                document.getElementById('episodeMenu').style.display = 'flex';
                document.getElementById('vnContainer').style.display = 'none';
                document.getElementById('storyFrame').src = '';
            }
            navLinks.forEach(l => l.classList.remove('active'));
            link.classList.add('active');
            if (navDrawer.classList.contains('show')) toggleDrawer();
        });
    });

    const exploreBtn = document.getElementById('exploreButton');
    if (exploreBtn) exploreBtn.addEventListener('click', () => document.querySelector('[data-action="learning"]').click());
    const learningCardBtn = document.getElementById('learningCardButton');
    if (learningCardBtn) learningCardBtn.addEventListener('click', () => document.querySelector('[data-action="learning"]').click());
    const storyCardBtn = document.getElementById('storyCardButton');
    if (storyCardBtn) storyCardBtn.addEventListener('click', () => document.querySelector('[data-action="story"]').click());
    const backHomeBtn = document.getElementById('backHomeButton');
    if (backHomeBtn) backHomeBtn.addEventListener('click', () => document.querySelector('[data-action="home"]').click());

    // ============================================================
    // LEARNING PROGRESS
    // ============================================================
    function updateHomeLearningProgress() {
        const text = document.getElementById('homeLearningProgressText');
        const fill = document.getElementById('homeLearningProgressFill');
        if (!text || !fill) return;
        let done = [];
        try { done = JSON.parse(localStorage.getItem('u_eq_lessons_done') || '[]'); } catch (e) { done = []; }
        const total = 6;
        const count = Math.min(total, done.length);
        text.textContent = `${count}/${total} bab`;
        fill.style.width = `${(count / total) * 100}%`;
    }
    updateHomeLearningProgress();
    window.addEventListener('u_eq_lesson_done', updateHomeLearningProgress);

    // ============================================================
    // STORY LOADING OVERLAY
    // ============================================================
    const storyFrame = document.getElementById('storyFrame');
    const storyLoadingOverlay = document.getElementById('storyLoadingOverlay');
    if (storyFrame) {
        storyFrame.addEventListener('load', () => {
            if (storyLoadingOverlay) setTimeout(() => storyLoadingOverlay.classList.remove('show'), 600);
        });
    }

    // ============================================================
    // MINI GAMES
    // ============================================================
    const mgModal = document.getElementById('mgModal');
    const mgModalBackdrop = document.getElementById('mgModalBackdrop');
    const mgModalClose = document.getElementById('mgModalClose');
    const mgModalTitle = document.getElementById('mgModalTitle');
    const mgModalKicker = document.getElementById('mgModalKicker');
    const mgModalBody = document.getElementById('mgModalBody');

    function openMgModal(title, kicker, renderFn) {
        mgModalTitle.textContent = title;
        mgModalKicker.textContent = kicker;
        mgModalBody.innerHTML = '';
        renderFn(mgModalBody);
        mgModal.classList.add('show');
        mgModal.setAttribute('aria-hidden', 'false');
    }
    function closeMgModal() {
        mgModal.classList.remove('show');
        mgModal.setAttribute('aria-hidden', 'true');
    }
    if (mgModalBackdrop) mgModalBackdrop.addEventListener('click', closeMgModal);
    if (mgModalClose) mgModalClose.addEventListener('click', closeMgModal);
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && mgModal.classList.contains('show')) closeMgModal();
    });

    // ============================================================
    // GAME 1: Tebak Konsep Kilat — 24 soal bank, 6 per sesi
    // ============================================================
    const quizBank = [
        {
            q: () => "Pelanggan A datang jam 0, perlu 6 menit. Pelanggan B datang jam 1, perlu 8 menit. Pakai SJF Non-Preemptive, siapa yang pertama dilayani?",
            gen: () => ({
                opts: ['A (cuma dia yang sudah datang)', 'B (datang belakangan)', 'Dua-duanya bareng', 'Tidak ada yang dilayani'],
                ans: 0,
                fb: 'Tepat! Di waktu 0 cuma A yang sudah tiba di Ready Queue. B belum boleh dipilih.'
            })
        },
        {
            q: () => "Rumus HRN itu apa sih?",
            gen: () => ({
                opts: ['(WT + BT) / BT', 'BT − WT', 'AT + BT', 'WT / AT'],
                ans: 0,
                fb: 'Bener. RR = (Waiting Time + Burst Time) / Burst Time.'
            })
        },
        {
            q: () => "Proses panjang terus disalip proses pendek sampai nggak kebagian CPU disebut apa?",
            gen: () => ({
                opts: ['Starvation', 'Deadlock', 'Thrashing', 'Spinning'],
                ans: 0,
                fb: 'Yap, namanya starvation. HRN dirancang buat ngurangi ini.'
            })
        },
        {
            q: () => "Kalau dua proses BT-nya sama, tie-breaker umumnya pakai apa?",
            gen: () => ({
                opts: ['FCFS (datang lebih awal)', 'LIFO', 'Random', 'Alphabet'],
                ans: 0,
                fb: 'Betul. Proses yang datang lebih awal dipilih duluan.'
            })
        },
        {
            q: () => "Waiting Time (WT) = ?",
            gen: () => ({
                opts: ['TAT − BT', 'CT + BT', 'ST − AT', 'AT + BT'],
                ans: 0,
                fb: 'Bener. WT = Turnaround Time − Burst Time.'
            })
        },
        {
            q: () => "Di HRN, apa yang bikin nilai RR sebuah proses makin naik?",
            gen: () => ({
                opts: ['Waiting Time makin lama', 'Burst Time makin kecil', 'Arrival Time makin awal', 'CPU makin cepat'],
                ans: 0,
                fb: 'Tepat. RR = (WT + BT)/BT, jadi WT makin besar → RR makin tinggi.'
            })
        },
        {
            q: () => "SJF Non-Preemptive artinya...",
            gen: () => ({
                opts: ['Proses jalan sampai selesai, gak bisa diganggu gugat', 'Proses bisa dihentikan di tengah jalan', 'Proses dijalankan paralel semua', 'Proses dijalankan setelah pulang sekolah'],
                ans: 0,
                fb: 'Bener. Non-preemptive = koki gak boleh ditinggal sampai pesenannya kelar.'
            })
        },
        {
            q: () => "Turnaround Time (TAT) dihitung pakai rumus...",
            gen: () => ({
                opts: ['CT − AT', 'BT + WT', 'ST + AT', 'WT − BT'],
                ans: 0,
                fb: 'Tepat. TAT = Completion Time − Arrival Time.'
            })
        },
        {
            q: () => "Complete Time (CT) kalau Start Time 5 dan BT 4 adalah...",
            gen: () => ({
                opts: ['9', '1', '20', '5'],
                ans: 0,
                fb: 'CT = ST + BT = 5 + 4 = 9.'
            })
        },
        {
            q: () => "Kalau CPU belum ada proses yang datang, sebaiknya...",
            gen: () => ({
                opts: ['Idle dulu, tunggu proses datang', 'Dipaksa kerja', 'Dimatikan', 'Dijual'],
                ans: 0,
                fb: 'Betul. CPU boleh idle kalau belum ada proses yang siap. Di Gantt Chart digambar blok IDLE.'
            })
        },
        {
            q: () => "Arrival Time (AT) itu...",
            gen: () => ({
                opts: ['Waktu proses datang ke ready queue', 'Waktu proses selesai', 'Lama proses jalan', 'Waktu proses tidur'],
                ans: 0,
                fb: 'Tepat. AT = kapan proses tiba dan siap menunggu.'
            })
        },
        {
            q: () => "Burst Time (BT) itu...",
            gen: () => ({
                opts: ['Lama proses butuh CPU', 'Waktu proses datang', 'Jumlah proses di antrean', 'Ukuran file'],
                ans: 0,
                fb: 'Bener. BT = durasi CPU yang dibutuhkan proses.'
            })
        },
        {
            q: () => "Ready Queue isinya...",
            gen: () => ({
                opts: ['Proses yang udah siap dijalankan tapi belum dapet CPU', 'Proses yang belum datang', 'Proses yang udah selesai', 'Proses yang error'],
                ans: 0,
                fb: 'Tepat. Ready Queue = antrean proses siap jalan.'
            })
        },
        {
            q: () => "Kalau SJF bikin proses panjang kelaparan, HRN bantu dengan cara...",
            gen: () => ({
                opts: ['Nambah prioritas proses yang udah lama nunggu', 'Ngehapus proses panjang', 'Ganti CPU', 'Ngasih kopi ke proses'],
                ans: 0,
                fb: 'Betul. HRN memperhitungkan waiting time biar proses lama gak terus-terusan kalah.'
            })
        },
        {
            q: () => "Algoritma yang milih proses dengan burst time paling kecil disebut...",
            gen: () => ({
                opts: ['SJF', 'HRN', 'FCFS', 'LIFO'],
                ans: 0,
                fb: 'Bener. Shortest Job First.'
            })
        },
        {
            q: () => "Algoritma yang milih proses dengan response ratio paling tinggi disebut...",
            gen: () => ({
                opts: ['HRN', 'SJF', 'FCFS', 'LIFO'],
                ans: 0,
                fb: 'Tepat. Highest Response Ratio Next.'
            })
        },
        {
            q: () => "Response Time (RT) = ?",
            gen: () => ({
                opts: ['ST − AT', 'CT − BT', 'WT + BT', 'AT − ST'],
                ans: 0,
                fb: 'Bener. RT = Start Time − Arrival Time.'
            })
        },
        {
            q: () => "Kalau proses A datang jam 0 BT 5, proses B datang jam 2 BT 1, pakai SJF Non-Preemptive, siapa yang jalan dulu?",
            gen: () => ({
                opts: ['A, karena cuma dia yang udah datang jam 0', 'B, karena BT-nya lebih kecil', 'Dua-duanya bareng', 'B, karena datang belakangan'],
                ans: 0,
                fb: 'Tepat! Jam 0 cuma A yang ada di ready queue. B belum boleh dipilih.'
            })
        },
        {
            q: () => "Kalau proses A BT 3 dan proses B BT 7, siapa yang dipilih SJF kalau dua-duanya udah siap?",
            gen: () => ({
                opts: ['A', 'B', 'Dua-duanya', 'Tidak ada'],
                ans: 0,
                fb: 'Bener. SJF pilih BT paling kecil, yaitu A.'
            })
        },
        {
            q: () => "Yang bikin HRN beda dari SJF adalah...",
            gen: () => ({
                opts: ['HRN pakai waiting time juga, SJF cuma lihat BT', 'HRN lebih cepat', 'HRN gak butuh CPU', 'HRN cuma buat game'],
                ans: 0,
                fb: 'Tepat. HRN = (WT + BT) / BT, jadi WT ikut dihitung.'
            })
        },
        {
            q: () => "Rumus rata-rata waiting time adalah...",
            gen: () => ({
                opts: ['Jumlah WT / jumlah proses', 'Jumlah BT / jumlah CPU', 'Jumlah proses × WT', 'WT terbesar − WT terkecil'],
                ans: 0,
                fb: 'Bener. Rata-rata = total nilai ÷ banyak proses.'
            })
        },
        {
            q: () => "Kalau semua proses punya BT sama dan AT sama, SJF butuh...",
            gen: () => ({
                opts: ['Tie-breaker', 'Restart komputer', 'CPU tambahan', 'Doa'],
                ans: 0,
                fb: 'Betul. Tie-breaker biasanya FCFS atau urutan soal.'
            })
        },
        {
            q: () => "SJF Non-Preemptive: kalau proses baru datang dengan BT lebih kecil saat proses lain lagi jalan, maka...",
            gen: () => ({
                opts: ['Proses baru nunggu sampai proses yang jalan selesai', 'Proses baru langsung nyerobot CPU', 'Proses lama dihapus', 'CPU meledak'],
                ans: 0,
                fb: 'Tepat. Non-preemptive = gak bisa diserobot di tengah jalan.'
            })
        },
        {
            q: () => "Kalau ditanya 'proses mana yang paling cepat selesai?', algoritma yang paling cocok dipakai sebagai contoh adalah...",
            gen: () => ({
                opts: ['SJF', 'FCFS', 'LIFO', 'Random'],
                ans: 0,
                fb: 'Bener. SJF suka yang cepat selesai.'
            })
        }
    ];

    function renderQuiz(container) {
        const picked = shuffleArray(quizBank).slice(0, 6).map(item => {
            const gen = item.gen();
            const optsShuffled = shuffleArray(gen.opts.map((o, i) => ({ text: o, correct: i === gen.ans })));
            return { q: item.q(), opts: optsShuffled, fb: gen.fb };
        });

        let idx = 0;
        let score = 0;

        function draw() {
            if (idx >= picked.length) {
                container.innerHTML = `
                    <div class="mg-narration">Skor kamu: <strong>${score}/${picked.length}</strong>. ${score === picked.length ? 'Gila sih, jago banget!' : score >= 4 ? 'Lumayan, udah paham dasarnya.' : 'Belum badak, coba lagi ya.'}</div>
                    <div class="mg-actions">
                        <button class="mg-btn primary" id="mgQuizRestart">Main Lagi</button>
                        <button class="mg-btn" id="mgQuizClose">Tutup</button>
                    </div>`;
                document.getElementById('mgQuizRestart').onclick = () => renderQuiz(container);
                document.getElementById('mgQuizClose').onclick = closeMgModal;
                return;
            }
            const item = picked[idx];
            container.innerHTML = `
                <div class="mg-narration">Bro, warung kopi digital lagi rame. Koki (CPU) cuma satu, pesanan numpuk. Jawab cepat biar gak kacau!</div>
                <div class="mg-q">Soal ${idx + 1}/${picked.length}: ${item.q}</div>
                <div class="mg-opts" id="mgQuizOpts"></div>
                <div class="mg-feedback" id="mgQuizFb"></div>
                <div class="mg-actions" id="mgQuizActions"></div>`;
            const optsEl = document.getElementById('mgQuizOpts');
            const fbEl = document.getElementById('mgQuizFb');
            const actionsEl = document.getElementById('mgQuizActions');
            item.opts.forEach(opt => {
                const btn = document.createElement('button');
                btn.className = 'mg-opt';
                btn.textContent = opt.text;
                btn.onclick = () => {
                    optsEl.querySelectorAll('button').forEach(b => b.disabled = true);
                    if (opt.correct) {
                        btn.classList.add('correct');
                        score++;
                        fbEl.className = 'mg-feedback good';
                        fbEl.textContent = item.fb;
                    } else {
                        btn.classList.add('wrong');
                        const correctBtn = [...optsEl.children].find(b => item.opts.find(o => o.text === b.textContent)?.correct);
                        if (correctBtn) correctBtn.classList.add('correct');
                        fbEl.className = 'mg-feedback bad';
                        fbEl.textContent = 'Kurang tepat. ' + item.fb;
                    }
                    const nextBtn = document.createElement('button');
                    nextBtn.className = 'mg-btn primary';
                    nextBtn.textContent = idx === picked.length - 1 ? 'Lihat Skor' : 'Lanjut →';
                    nextBtn.onclick = () => { idx++; draw(); };
                    actionsEl.appendChild(nextBtn);
                };
                optsEl.appendChild(btn);
            });
        }
        draw();
    }

    // ============================================================
    // GAME 2: Susun Gantt Chart
    // ============================================================
    function generateRandomProcs(n = 4) {
        const procs = [];
        for (let i = 0; i < n; i++) {
            procs.push({
                id: 'P' + (i + 1),
                at: i === 0 ? 0 : Math.floor(Math.random() * 4),
                bt: 2 + Math.floor(Math.random() * 7)
            });
        }
        return procs;
    }

    function solveSJF(procs) {
        const remaining = procs.map(p => ({ ...p }));
        const order = [];
        let time = 0;
        while (remaining.length) {
            const arrived = remaining.filter(p => p.at <= time);
            if (!arrived.length) {
                time = Math.min(...remaining.map(p => p.at));
                continue;
            }
            arrived.sort((a, b) => a.bt - b.bt || a.at - b.at || a.id.localeCompare(b.id));
            const chosen = arrived[0];
            order.push({ id: chosen.id, start: time, end: time + chosen.bt, bt: chosen.bt });
            time += chosen.bt;
            remaining.splice(remaining.findIndex(p => p.id === chosen.id), 1);
        }
        return order;
    }

    function renderGanttGame(container) {
        const procs = generateRandomProcs(4);
        const solution = solveSJF(procs);
        const correctOrder = solution.map(s => s.id);
        const slotCount = procs.length;
        let slots = Array(slotCount).fill(null);

        function draw() {
            container.innerHTML = `
                <div class="mg-narration">Koki lagi sibuk banget. Ada ${slotCount} pesanan yang udah siap. Susun urutannya pakai aturan SJF Non-Preemptive. Ingat: cek AT dulu sebelum bandingin BT!</div>
                <table class="mg-table">
                    <tr><th>Proses</th><th>AT</th><th>BT</th></tr>
                    ${procs.map(p => `<tr><td>${p.id}</td><td>${p.at}</td><td>${p.bt}</td></tr>`).join('')}
                </table>
                <div class="mg-slots" id="mgSlots" style="grid-template-columns:repeat(${slotCount},minmax(0,1fr))"></div>
                <div class="mg-cards" id="mgCards"></div>
                <div class="mg-feedback" id="mgGanttFb"></div>
                <div class="mg-actions">
                    <button class="mg-btn primary" id="mgGanttCheck">Cek Urutan</button>
                    <button class="mg-btn" id="mgGanttReset">Reset</button>
                    <button class="mg-btn" id="mgGanttNew">Soal Baru</button>
                </div>`;
            const slotsEl = document.getElementById('mgSlots');
            const cardsEl = document.getElementById('mgCards');
            slotsEl.innerHTML = '';
            slots.forEach((s, i) => {
                const div = document.createElement('div');
                div.className = 'mg-slot' + (s ? ' filled' : '');
                div.textContent = s || `Slot ${i + 1}`;
                slotsEl.appendChild(div);
            });
            cardsEl.innerHTML = '';
            shuffleArray(procs).forEach(p => {
                const btn = document.createElement('button');
                btn.className = 'mg-card-proc' + (slots.includes(p.id) ? ' used' : '');
                btn.textContent = `${p.id} (AT ${p.at}, BT ${p.bt})`;
                btn.onclick = () => {
                    const emptyIdx = slots.indexOf(null);
                    if (emptyIdx !== -1) {
                        slots[emptyIdx] = p.id;
                        draw();
                    }
                };
                cardsEl.appendChild(btn);
            });
            document.getElementById('mgGanttCheck').onclick = () => {
                const fb = document.getElementById('mgGanttFb');
                if (slots.includes(null)) {
                    fb.className = 'mg-feedback bad';
                    fb.textContent = 'Slot masih ada yang kosong, isi dulu semua.';
                    return;
                }
                if (slots.join(',') === correctOrder.join(',')) {
                    fb.className = 'mg-feedback good';
                    fb.textContent = `Mantap! Urutan benar: ${solution.map(s => s.id).join(' → ')}. Rincian: ` + solution.map(s => `${s.id} (BT ${s.bt}, selesai t=${s.end})`).join(', ');
                } else {
                    fb.className = 'mg-feedback bad';
                    fb.textContent = 'Belum tepat. Hint: di waktu 0 cek siapa yang sudah tiba, lalu pilih BT terkecil dari yang tersedia.';
                }
            };
            document.getElementById('mgGanttReset').onclick = () => { slots = Array(slotCount).fill(null); draw(); };
            document.getElementById('mgGanttNew').onclick = () => renderGanttGame(container);
        }
        draw();
    }

    // ============================================================
    // GAME 3: Hitungan Cepat HRN
    // ============================================================
    function renderHrnGame(container) {
        const n = 3;
        const procs = [];
        for (let i = 0; i < n; i++) {
            procs.push({
                id: 'P' + (i + 1),
                at: i === 0 ? 0 : Math.floor(Math.random() * 3) + 1,
                bt: 2 + Math.floor(Math.random() * 6)
            });
        }
        const currentTime = 1 + Math.max(...procs.map(p => p.at)) + Math.floor(Math.random() * 2);
        const ready = procs.filter(p => p.at <= currentTime).map(p => {
            const wt = currentTime - p.at;
            const raw = (wt + p.bt) / p.bt;
            return { ...p, wt, raw };
        });
        const winner = ready.reduce((a, b) => (a.raw >= b.raw ? a : b));

        container.innerHTML = `
            <div class="mg-narration">HRN mode aktif! Waktu sekarang t=${currentTime}. Hitung Response Ratio tiap proses (2 desimal), terus pilih siapa yang dapet CPU duluan.</div>
            <table class="mg-table">
                <tr><th>Proses</th><th>AT</th><th>BT</th><th>WT saat t=${currentTime}</th><th>RR (isi)</th></tr>
                ${ready.map(p => `<tr>
                    <td>${p.id}</td><td>${p.at}</td><td>${p.bt}</td><td>${p.wt}</td>
                    <td><input class="mg-rr-input" data-id="${p.id}" type="number" step="0.01" style="width:80px;padding:6px;border-radius:6px;border:1px solid var(--panel-border);background:rgba(0,0,0,.22);color:var(--text)"></td>
                </tr>`).join('')}
            </table>
            <div class="mg-q">Setelah dihitung, siapa yang RR-nya paling tinggi?</div>
            <div class="mg-opts" id="mgHrnOpts">
                ${shuffleArray(ready).map(p => `<button class="mg-opt" data-ans="${p.id}">${p.id}</button>`).join('')}
            </div>
            <div class="mg-feedback" id="mgHrnFb"></div>
            <div class="mg-actions">
                <button class="mg-btn primary" id="mgHrnCheck">Cek Jawaban</button>
                <button class="mg-btn" id="mgHrnNew">Soal Baru</button>
            </div>`;
        const fb = document.getElementById('mgHrnFb');
        document.getElementById('mgHrnCheck').onclick = () => {
            let allOk = true;
            container.querySelectorAll('.mg-rr-input').forEach(inp => {
                const p = ready.find(x => x.id === inp.dataset.id);
                const val = parseFloat(inp.value);
                const ok = Math.abs(val - p.raw) < 0.02;
                inp.style.borderColor = ok ? '#80d4a5' : '#e28b9b';
                if (!ok) allOk = false;
            });
            if (!allOk) {
                fb.className = 'mg-feedback bad';
                fb.textContent = 'Ada hitungan yang belum tepat. Rumusnya RR = (WT + BT) / BT.';
                return;
            }
            fb.className = 'mg-feedback good';
            fb.textContent = 'Hitungan RR benar semua! Sekarang pilih pemenangnya di bawah.';
        };
        container.querySelectorAll('#mgHrnOpts .mg-opt').forEach(btn => {
            btn.onclick = () => {
                container.querySelectorAll('#mgHrnOpts .mg-opt').forEach(b => b.disabled = true);
                if (btn.dataset.ans === winner.id) {
                    btn.classList.add('correct');
                    fb.className = 'mg-feedback good';
                    fb.textContent = `Bener! ${winner.id} punya RR tertinggi (${winner.raw.toFixed(2)}), jadi dia yang dipilih HRN.`;
                } else {
                    btn.classList.add('wrong');
                    const correctBtn = container.querySelector(`#mgHrnOpts .mg-opt[data-ans="${winner.id}"]`);
                    if (correctBtn) correctBtn.classList.add('correct');
                    fb.className = 'mg-feedback bad';
                    fb.textContent = `Belum tepat. ${winner.id} RR-nya ${winner.raw.toFixed(2)} paling tinggi.`;
                }
            };
        });
        document.getElementById('mgHrnNew').onclick = () => renderHrnGame(container);
    }

    // ============================================================
    // GAME 4: Detektif Starvation — 14 skenario, 4 per sesi
    // ============================================================
    const detectiveBank = [
        {
            text: "Ada laporan aneh: si P9 udah nunggu 2 jam tapi belum dilayani. Tiap kali mau dilayani, selalu datang P kecil BT 1–2. Algoritma apa yang mungkin dipakai?",
            opts: ["SJF", "FCFS", "LIFO", "Random"],
            ans: 0,
            fb: "Tepat! SJF selalu pilih BT terpendek, jadi P9 (BT panjang) terus disalip."
        },
        {
            text: "Kalau mau lebih adil buat P9 yang udah lama nunggu, ganti ke algoritma apa?",
            opts: ["HRN", "SJF", "FCFS", "Round Robin"],
            ans: 0,
            fb: "Bener. HRN naikin prioritas proses yang waiting time-nya makin besar."
        },
        {
            text: "Apa yang terjadi sama nilai Response Ratio si P9 kalau makin lama menunggu?",
            opts: ["Naik terus", "Turun terus", "Tetap", "Hilang"],
            ans: 0,
            fb: "Yap! WT makin besar → RR makin tinggi → akhirnya P9 bisa menang."
        },
        {
            text: "Kalau semua proses punya BT sama persis dan datang bareng, algoritma SJF bakal bingung. Solusinya?",
            opts: ["Tie-breaker FCFS", "Ganti CPU", "Tambah RAM", "Hapus proses"],
            ans: 0,
            fb: "Betul. Tie-breaker FCFS (datang lebih awal) dipakai saat BT sama."
        },
        {
            text: "SJF bisa bikin starvation. Kenapa HRN lebih aman dari itu?",
            opts: ["Karena HRN memperhitungkan waiting time", "Karena HRN lebih cepat", "Karena HRN pakai CPU ganda", "Karena HRN tidak pakai antrean"],
            ans: 0,
            fb: "Tepat. HRN menaikkan prioritas proses yang sudah lama menunggu."
        },
        {
            text: "Si P5 udah nunggu 10 menit. BT-nya 5. Berapa Response Ratio-nya?",
            opts: ["3,0", "2,0", "1,5", "0,5"],
            ans: 0,
            fb: "RR = (10 + 5) / 5 = 3,0. Gede banget, dia bakal dipilih HRN."
        },
        {
            text: "Kamu lihat antrean: proses A BT 2, B BT 9, C BT 4, semua udah datang. Kalau pakai SJF, siapa yang jalan dulu?",
            opts: ["A", "B", "C", "B dan C bareng"],
            ans: 0,
            fb: "SJF pilih BT terkecil, A (BT 2)."
        },
        {
            text: "Proses X sudah jalan 4 menit, tiba-tiba datang proses Y dengan BT lebih kecil. Di SJF Non-Preemptive, apa yang terjadi?",
            opts: ["X lanjut sampai selesai, Y nunggu", "Y langsung nyerobot CPU", "X dihentikan paksa", "Y dihapus dari sistem"],
            ans: 0,
            fb: "Non-preemptive = gak boleh nyerobot. Y sabar nunggu dulu."
        },
        {
            text: "Kenapa Waiting Time tidak sama dengan Turnaround Time?",
            opts: ["Karena WT cuma waktu nunggu, TAT total dari datang sampai selesai", "Karena WT lebih besar dari TAT", "Karena WT pakai detik, TAT pakai menit", "Karena TAT cuma untuk HRN"],
            ans: 0,
            fb: "TAT = CT − AT (total di sistem), WT = TAT − BT (cuma nunggu)."
        },
        {
            text: "Kalau CPU idle padahal ada proses di sistem, tapi prosesnya belum arrival, itu...",
            opts: ["Wajar, belum boleh dijalankan", "Bug sistem operasi", "Tanda CPU rusak", "Kesalahan scheduler"],
            ans: 0,
            fb: "Wajar. Scheduler gak boleh paksa proses yang belum tiba."
        },
        {
            text: "Di Gantt Chart, blok IDLE artinya...",
            opts: ["CPU gak ngapa-ngapain karena belum ada proses siap", "CPU error", "Proses selesai semua", "CPU dipakai proses rahasia"],
            ans: 0,
            fb: "Betul. IDLE = CPU menganggur, biasanya karena belum ada proses arrival."
        },
        {
            text: "Kenapa SJF disebut 'optimal' dalam rata-rata waiting time?",
            opts: ["Karena selalu pilih BT terkecil dulu, jadi rata-rata nunggu kecil", "Karena SJF gak butuh CPU", "Karena SJF paling adil", "Karena SJF pakai rumus HRN"],
            ans: 0,
            fb: "Tepat. SJF meminimalkan rata-rata WT, tapi kurang adil buat proses panjang."
        },
        {
            text: "Kalau kamu mau algoritma yang gak bikin proses panjang kelaparan, pilih...",
            opts: ["HRN", "SJF murni", "LIFO", "Random"],
            ans: 0,
            fb: "Bener. HRN memperhitungkan waiting time, jadi proses panjang punya kesempatan."
        },
        {
            text: "Proses A: AT 0, BT 4. Proses B: AT 2, BT 2. Pakai SJF Non-Preemptive, urutannya?",
            opts: ["A → B", "B → A", "Barengan", "A → IDLE → B"],
            ans: 0,
            fb: "Jam 0 cuma A yang siap, jadi A jalan dulu (0–4), baru B (4–6)."
        }
    ];

    function renderDetectiveGame(container) {
        const steps = shuffleArray(detectiveBank).slice(0, 4).map(item => ({
            ...item,
            opts: shuffleArray(item.opts.map((o, i) => ({ text: o, correct: i === item.ans })))
        }));
        let idx = 0;
        function draw() {
            if (idx >= steps.length) {
                container.innerHTML = `
                    <div class="mg-narration">Kasus selesai, Detektif! SJF cepat tapi bisa bikin starvation, HRN lebih adil karena memperhitungkan waktu tunggu.</div>
                    <div class="mg-actions">
                        <button class="mg-btn primary" id="mgDetRestart">Main Lagi</button>
                        <button class="mg-btn" id="mgDetClose">Tutup</button>
                    </div>`;
                document.getElementById('mgDetRestart').onclick = () => renderDetectiveGame(container);
                document.getElementById('mgDetClose').onclick = closeMgModal;
                return;
            }
            const s = steps[idx];
            container.innerHTML = `
                <div class="mg-narration">Skenario ${idx + 1}/${steps.length}</div>
                <div class="mg-q">${s.text}</div>
                <div class="mg-opts" id="mgDetOpts"></div>
                <div class="mg-feedback" id="mgDetFb"></div>
                <div class="mg-actions" id="mgDetActions"></div>`;
            const optsEl = document.getElementById('mgDetOpts');
            const fbEl = document.getElementById('mgDetFb');
            const actionsEl = document.getElementById('mgDetActions');
            s.opts.forEach(opt => {
                const btn = document.createElement('button');
                btn.className = 'mg-opt';
                btn.textContent = opt.text;
                btn.onclick = () => {
                    optsEl.querySelectorAll('button').forEach(b => b.disabled = true);
                    if (opt.correct) {
                        btn.classList.add('correct');
                        fbEl.className = 'mg-feedback good';
                        fbEl.textContent = s.fb;
                    } else {
                        btn.classList.add('wrong');
                        const correctBtn = [...optsEl.children].find(b => s.opts.find(o => o.text === b.textContent)?.correct);
                        if (correctBtn) correctBtn.classList.add('correct');
                        fbEl.className = 'mg-feedback bad';
                        fbEl.textContent = 'Belum tepat. ' + s.fb;
                    }
                    const nextBtn = document.createElement('button');
                    nextBtn.className = 'mg-btn primary';
                    nextBtn.textContent = idx === steps.length - 1 ? 'Selesai' : 'Lanjut →';
                    nextBtn.onclick = () => { idx++; draw(); };
                    actionsEl.appendChild(nextBtn);
                };
                optsEl.appendChild(btn);
            });
        }
        draw();
    }

    // ============================================================
    // GAME 5: Simulasi Warung CPU
    // ============================================================
    function renderWarungGame(container) {
        let algo = 'SJF';
        let time = 0;
        let queue = [];
        let served = [];
        let running = false;
        let timer = null;
        let procCounter = 1;
        let waitingTotal = 0;
        let servedCount = 0;
        const targetServed = 8;

        function spawnProcess() {
            queue.push({
                id: 'P' + procCounter++,
                at: time,
                bt: Math.floor(Math.random() * 5) + 2,
                wt: 0
            });
        }

        function pickNext() {
            if (!queue.length) return null;
            if (algo === 'SJF') {
                let best = 0;
                for (let i = 1; i < queue.length; i++) if (queue[i].bt < queue[best].bt) best = i;
                return queue.splice(best, 1)[0];
            } else {
                let best = 0, bestRR = -1;
                queue.forEach((p, i) => {
                    const rr = (p.wt + p.bt) / p.bt;
                    if (rr > bestRR) { bestRR = rr; best = i; }
                });
                return queue.splice(best, 1)[0];
            }
        }

        function drawUI() {
            container.innerHTML = `
                <div class="mg-narration">Kamu manajer warung kopi digital. Tiap beberapa detik ada pelanggan (proses) datang. Pilih algoritma, lihat antrean bergerak real-time. Switch algoritma kapan aja!</div>
                <div class="mg-actions" style="margin-bottom:8px">
                    <button class="mg-btn ${algo === 'SJF' ? 'primary' : ''}" id="mgWarungSJF">SJF Mode</button>
                    <button class="mg-btn ${algo === 'HRN' ? 'primary' : ''}" id="mgWarungHRN">HRN Mode</button>
                    <button class="mg-btn primary" id="mgWarungStart">${running ? 'Pause' : 'Mulai'}</button>
                    <button class="mg-btn" id="mgWarungReset">Reset</button>
                </div>
                <div class="mg-q">Antrean saat ini (t=${time}):</div>
                <div class="mg-warung-queue" id="mgWarungQueue"></div>
                <div class="mg-q">Sudah dilayani: ${servedCount}/${targetServed} proses · Total WT: ${waitingTotal}</div>
                <div class="mg-warung-log" id="mgWarungLog">${served.slice(-8).map(s => `<div>✅ ${s.id} (BT ${s.bt}) selesai di t=${s.done}, WT=${s.wt}</div>`).join('') || '<div>Belum ada proses selesai.</div>'}</div>
            `;
            const qEl = document.getElementById('mgWarungQueue');
            qEl.innerHTML = queue.map(p => `<div class="mg-wq-item">${p.id} · BT ${p.bt} · WT ${p.wt}</div>`).join('') || '<span style="font-size:11px;color:var(--muted)">Kosong</span>';
            document.getElementById('mgWarungSJF').onclick = () => { algo = 'SJF'; drawUI(); };
            document.getElementById('mgWarungHRN').onclick = () => { algo = 'HRN'; drawUI(); };
            document.getElementById('mgWarungStart').onclick = () => {
                running = !running;
                if (running) {
                    if (timer) clearInterval(timer);
                    timer = setInterval(tick, 900);
                } else {
                    clearInterval(timer);
                }
                drawUI();
            };
            document.getElementById('mgWarungReset').onclick = () => {
                clearInterval(timer);
                running = false;
                time = 0; queue = []; served = []; procCounter = 1; waitingTotal = 0; servedCount = 0;
                drawUI();
            };
        }

        function tick() {
            time++;
            if (Math.random() < 0.7) spawnProcess();
            queue.forEach(p => p.wt++);
            if (queue.length) {
                const p = pickNext();
                if (p) {
                    const doneTime = time + p.bt;
                    served.push({ id: p.id, bt: p.bt, wt: p.wt, done: doneTime });
                    waitingTotal += p.wt;
                    servedCount++;
                    time = doneTime;
                    queue.forEach(q => q.wt += p.bt);
                }
            }
            if (servedCount >= targetServed) {
                clearInterval(timer);
                running = false;
            }
            drawUI();
        }

        drawUI();
    }

    // ============================================================
    // MINIGAME TRIGGER
    // ============================================================
    document.querySelectorAll('.minigame-card').forEach(card => {
        card.addEventListener('click', () => {
            const game = card.dataset.game;
            if (game === 'quiz') openMgModal('Tebak Konsep Kilat', 'U=C ARCADE · QUIZ', renderQuiz);
            else if (game === 'gantt') openMgModal('Susun Gantt Chart', 'U=C ARCADE · PUZZLE', renderGanttGame);
            else if (game === 'hrn') openMgModal('Hitungan Cepat HRN', 'U=C ARCADE · KALKULASI', renderHrnGame);
            else if (game === 'detective') openMgModal('Detektif Starvation', 'U=C ARCADE · NARATIF', renderDetectiveGame);
            else if (game === 'warung') openMgModal('Simulasi Warung CPU', 'U=C ARCADE · SIMULASI', renderWarungGame);
        });
    });

    // ============================================================
    // INIT
    // ============================================================
    setTheme('none');
    showRandomFunFact();
});