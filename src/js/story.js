document.addEventListener('DOMContentLoaded', () => {
    const episodeMenu = document.getElementById('episodeMenu');
    const vnContainer = document.getElementById('vnContainer');
    const storyFrame = document.getElementById('storyFrame');
    const backToEpisodeMenuBtn = document.getElementById('backToEpisodeMenu');
    const currentEpisodeTitle = document.getElementById('currentEpisodeTitle');
    const storyCardButton = document.getElementById('storyCardButton');

    const episodeTitles = {
        'prolog': 'Prolog',
        'eps1': 'Episode 1: Pengenalan Sistem Operasi',
        'eps2': 'Episode 2: SJF Scheduling',
        'eps3': 'Episode 3: HRN Scheduling'
    };

    // ==========================================
    // FUNGSI UNTUK MEMULAI EPISODE
    // Dipanggil dari HTML onclick="mulaiEpisode('...')"
    // ==========================================
window.mulaiEpisode = function(episodeName) {
    window.episode_target = episodeName;
    episodeMenu.style.display = 'none';
    vnContainer.style.display = 'block';
    currentEpisodeTitle.textContent = episodeTitles[episodeName] || 'Story Mode';

    const vol = document.getElementById('volumeControl')?.value || 0.35;
    storyFrame.src = `./vn/index.html?episode=${episodeName}&vol=${vol}`;
};

    // ==========================================
    // FUNGSI YANG DIPANGGIL DARI REN'PY (main.rpy)
    // window.parent.kembaliKeMenuWeb()
    // ==========================================
    window.kembaliKeMenuWeb = function() {
        vnContainer.style.display = 'none';
        episodeMenu.style.display = 'flex';
        storyFrame.src = '';
        window.episode_target = '';
    };

    // ==========================================
    // Tombol di Home: reset ke menu episode dulu
    // ==========================================
    if (storyCardButton) {
        storyCardButton.addEventListener('click', () => {
            vnContainer.style.display = 'none';
            episodeMenu.style.display = 'flex';
            storyFrame.src = '';
        });
    }

    // ==========================================
    // Tombol kembali ke menu pilihan episode (dari dalam VN)
    // ==========================================
    if (backToEpisodeMenuBtn) {
        backToEpisodeMenuBtn.addEventListener('click', () => {
            vnContainer.style.display = 'none';
            episodeMenu.style.display = 'flex';
            storyFrame.src = '';
        });
    }

    // ==========================================
    // Tombol kembali ke Home (dari dalam VN)
    // ==========================================
    const btnInside = document.getElementById('storyBackHomeButton');
    if (btnInside) {
        btnInside.addEventListener('click', () => {
            storyFrame.src = '';
            window.episode_target = '';
            document.querySelector('[data-action="home"]').click();
        });
    }

    // ==========================================
    // Tombol kembali ke Home (dari menu episode)
    // ID di HTML: storyBackHomeButtonMenu
    // ==========================================
    const btnMenuHome = document.getElementById('storyBackHomeButtonMenu');
    if (btnMenuHome) {
        btnMenuHome.addEventListener('click', () => {
            document.querySelector('[data-action="home"]').click();
        });
    }

    // ==========================================
    // Tombol "Buka Learning Space" dari dalam VN
    // ==========================================
    const storyToLearningBtn = document.getElementById('storyToLearningButton');
    if (storyToLearningBtn) {
        storyToLearningBtn.addEventListener('click', () => {
            storyFrame.src = '';
            window.episode_target = '';
            document.querySelector('[data-action="learning"]').click();
        });
    }
});