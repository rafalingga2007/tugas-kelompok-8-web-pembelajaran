document.addEventListener('DOMContentLoaded', () => {
    const lessonContent = document.getElementById('lessonContent');
    const lessonNavBtns = [...document.querySelectorAll('.lesson-nav-btn')];

    // Warna selalu konsisten untuk proses yang sama di seluruh Gantt Chart.
    const ganttColors = {
        P1: ['#ef4444', '#ffffff'], // merah
        P2: ['#facc15', '#292524'], // kuning
        P3: ['#22c55e', '#052e16'], // hijau
        P4: ['#3b82f6', '#ffffff'], // biru
        P5: ['#a78bfa', '#1e1b4b']  // ungu, jika dibutuhkan
    };

    function ganttChart(title, segments) {
        const total = segments.reduce((sum, item) => sum + (item.end - item.start), 0);
        const blocks = segments.map(item => {
            const duration = item.end - item.start;
            const [background, color] = item.idle ? ['#e5e7eb', '#475569'] : (ganttColors[item.process] || ['#64748b', '#fff']);
            return `<div class="gantt-block ${item.idle ? 'gantt-idle' : ''}" style="--grow:${duration};--process-color:${background};background:${background};color:${color}" title="${item.start} sampai ${item.end}">${item.idle ? 'IDLE' : item.process}</div>`;
        }).join('');
        const ticks = segments.map((item, index) => {
            const duration = item.end - item.start;
            return `<span style="--grow:${duration}">${item.end}</span>`;
        }).join('');
        const legend = Object.entries(ganttColors).slice(0, 4).map(([name, colors]) =>
            `<span class="gantt-legend-item"><i style="background:${colors[0]}"></i>${name}</span>`
        ).join('');
        return `
            <div class="gantt-wrap">
                <div class="gantt-label">${title}</div>
                <div class="gantt-row">${blocks}</div>
                <div class="gantt-scale"><span class="gantt-start">${segments[0].start}</span>${ticks}</div>
                <div class="gantt-legend">${legend}</div>
                <p class="gantt-caption">Setiap warna menunjukkan proses yang berbeda. Lebar blok menggambarkan lamanya proses menggunakan CPU. Angka di bawah blok menunjukkan waktu selesai pada batas tersebut.</p>
            </div>`;
    }

    const materiData = {
        overview: `
            <div class="lesson-eyebrow">BAGIAN 00 · PENGANTAR</div>
            <h2 class="lesson-title">Mengenal Penjadwalan Proses</h2>
            <p class="lesson-lead">Saat komputer digunakan, beberapa program dapat meminta layanan prosesor dalam waktu yang berdekatan. Contohnya, pengguna membuka browser, memutar musik, mengunduh berkas, dan menjalankan aplikasi pengolah dokumen. Program-program tersebut tidak benar-benar menggunakan satu inti CPU secara bersamaan pada saat yang persis sama. Sistem operasi perlu mengatur giliran agar setiap proses memperoleh kesempatan menggunakan CPU. Pengaturan inilah yang disebut <strong>penjadwalan proses (process scheduling)</strong>.</p>

            <h3>Apa yang dimaksud dengan proses?</h3>
            <p>Program adalah kumpulan instruksi yang disimpan, sedangkan proses adalah program yang sedang dijalankan dan dikelola oleh sistem operasi. Ketika sebuah aplikasi dibuka, sistem operasi menyiapkan proses beserta informasi yang dibutuhkan untuk menjalankannya. Proses dapat berada dalam beberapa keadaan, misalnya sedang berjalan, siap menunggu giliran CPU, atau menunggu suatu operasi seperti membaca berkas.</p>
            <p>Dalam materi ini, perhatian kita terutama pada <strong>ready queue</strong>, yaitu antrean proses yang sudah siap dijalankan tetapi belum mendapatkan CPU. CPU hanya dapat menjalankan proses sesuai kapasitas pemroses yang tersedia. Karena itu, sistem operasi harus menentukan proses mana yang memperoleh giliran berikutnya.</p>

            <h3>Mengapa CPU Scheduling diperlukan?</h3>
            <p>Bayangkan sebuah loket pelayanan yang hanya memiliki satu petugas. Ada beberapa orang datang dengan kebutuhan yang berbeda. Sebagian hanya membutuhkan waktu sebentar, sedangkan sebagian lainnya membutuhkan waktu lebih lama. Petugas harus mengikuti aturan tertentu untuk menentukan siapa yang dilayani terlebih dahulu. CPU scheduling memiliki persoalan yang mirip: CPU merupakan sumber daya yang digunakan proses, ready queue adalah antreannya, dan scheduler adalah bagian sistem operasi yang menentukan proses berikutnya.</p>
            <p>Tanpa aturan penjadwalan, penggunaan CPU akan sulit diatur. Sistem operasi perlu menjaga agar CPU tidak menganggur ketika ada proses yang siap, mengurangi waktu tunggu, memberikan tanggapan yang baik, dan menghindari keadaan ketika suatu proses terus-menerus tidak mendapatkan giliran.</p>

            <h3>Tujuan dan kriteria penjadwalan</h3>
            <div class="lesson-grid">
                <div class="lesson-card"><h4>Utilisasi CPU</h4><p>Mengupayakan agar CPU tetap sibuk mengerjakan proses ketika terdapat pekerjaan yang siap dijalankan.</p></div>
                <div class="lesson-card"><h4>Throughput</h4><p>Jumlah proses yang dapat diselesaikan dalam suatu interval waktu. Semakin banyak proses selesai, semakin tinggi throughput.</p></div>
                <div class="lesson-card"><h4>Turnaround Time</h4><p>Total waktu sejak proses tiba sampai proses selesai. Sistem biasanya berusaha memperkecil rata-ratanya.</p></div>
                <div class="lesson-card"><h4>Waiting Time</h4><p>Total waktu proses menunggu di ready queue sebelum memperoleh CPU.</p></div>
                <div class="lesson-card"><h4>Response Time</h4><p>Waktu dari proses tiba sampai proses pertama kali mulai menggunakan CPU.</p></div>
                <div class="lesson-card"><h4>Fairness</h4><p>Memberikan kesempatan yang wajar kepada proses agar tidak ada proses yang terus-menerus diabaikan.</p></div>
            </div>

            <h3>Peran scheduler dan ready queue</h3>
            <p><strong>Scheduler</strong> menentukan proses yang akan dijalankan dari proses-proses yang sudah siap. Proses yang belum tiba belum boleh dipilih. Setelah proses terpilih selesai menggunakan CPU, scheduler kembali memeriksa antrean dan menentukan proses berikutnya sesuai algoritma yang digunakan.</p>
            <p>Urutan proses yang dipilih dapat digambarkan menggunakan <strong>Gantt Chart</strong>. Diagram ini berbentuk garis waktu: setiap blok mewakili proses yang sedang menggunakan CPU, sedangkan angka pada batas blok menunjukkan waktu mulai atau selesai proses.</p>

            <h3>Preemptive dan Non-Preemptive</h3>
            <div class="lesson-grid">
                <div class="lesson-card"><div class="card-symbol">▣</div><h4>Non-Preemptive</h4><p>Ketika sebuah proses sudah memperoleh CPU, proses tersebut akan terus berjalan sampai CPU burst-nya selesai atau proses berhenti karena menunggu operasi lain. Kedatangan proses baru tidak langsung menghentikan proses yang sedang berjalan.</p></div>
                <div class="lesson-card"><div class="card-symbol">↯</div><h4>Preemptive</h4><p>Sistem operasi dapat menghentikan sementara proses yang sedang berjalan, menyimpannya, lalu memberikan CPU kepada proses lain. Pengambilalihan dapat terjadi karena aturan prioritas atau sisa waktu eksekusi.</p></div>
            </div>
            <div class="lesson-callout warning"><strong>Fokus pembelajaran</strong><p>Materi ini membahas SJF Non-Preemptive dan HRN. Keduanya memilih proses ketika CPU tersedia, lalu membiarkan proses terpilih menyelesaikan CPU burst-nya sebelum memilih proses berikutnya.</p></div>

            <h3>Istilah penting dalam soal penjadwalan</h3>
            <div class="lesson-table-wrap"><table class="lesson-table">
                <tr><th>Istilah</th><th>Singkatan</th><th>Makna</th></tr>
                <tr><td>Arrival Time</td><td>AT</td><td>Waktu ketika proses tiba dan masuk ke ready queue.</td></tr>
                <tr><td>Burst Time</td><td>BT</td><td>Lama waktu CPU yang dibutuhkan proses untuk menyelesaikan CPU burst.</td></tr>
                <tr><td>Start Time</td><td>ST</td><td>Waktu ketika proses mulai memperoleh CPU.</td></tr>
                <tr><td>Completion Time</td><td>CT</td><td>Waktu ketika proses selesai dieksekusi.</td></tr>
                <tr><td>Turnaround Time</td><td>TAT</td><td>Total waktu sejak proses tiba sampai selesai.</td></tr>
                <tr><td>Waiting Time</td><td>WT</td><td>Total waktu yang dihabiskan untuk menunggu di ready queue.</td></tr>
                <tr><td>Response Time</td><td>RT</td><td>Waktu dari proses tiba sampai pertama kali mulai menggunakan CPU.</td></tr>
            </table></div>

            <h3>Rumus yang akan sering digunakan</h3>
            <div class="formula-box"><div class="formula">CT = ST + BT</div><small>Waktu selesai sama dengan waktu mulai ditambah durasi eksekusi.</small></div>
            <div class="formula-box"><div class="formula">TAT = CT − AT</div><small>Kurangi completion time dengan arrival time untuk memperoleh total waktu proses berada di sistem.</small></div>
            <div class="formula-box"><div class="formula">WT = TAT − BT</div><small>Waktu total di sistem dikurangi waktu yang benar-benar digunakan CPU menghasilkan waktu tunggu.</small></div>
            <div class="formula-box"><div class="formula">RT = ST − AT</div><small>Selisih waktu pertama kali mulai menggunakan CPU dengan waktu kedatangan.</small></div>
            <div class="formula-box"><div class="formula">Rata-rata = jumlah seluruh nilai / jumlah proses</div><small>Gunakan rumus ini untuk mencari average waiting time maupun average turnaround time.</small></div>
            <div class="lesson-callout"><strong>Asumsi contoh perhitungan</strong><p>Setiap proses memiliki satu CPU burst, tidak ada operasi I/O di tengah eksekusi, dan biaya perpindahan proses (context switch) diabaikan. Jika soal menggunakan satuan milidetik, seluruh hasil juga dalam milidetik.</p></div>
        `,

        sjf_teori: `
            <div class="lesson-eyebrow">BAGIAN 01 · SJF NON-PREEMPTIVE</div>
            <h2 class="lesson-title">Shortest Job First</h2>
            <p class="lesson-lead"><strong>Shortest Job First (SJF)</strong> adalah algoritma penjadwalan CPU yang memilih proses dengan <strong>burst time paling kecil</strong> dari seluruh proses yang sudah tiba dan siap dijalankan. Burst time menunjukkan berapa lama sebuah proses membutuhkan CPU untuk menyelesaikan pekerjaannya pada contoh soal.</p>
            <p>Prinsipnya dapat dibayangkan seperti antrean di tempat fotokopi. Ada beberapa pelanggan yang sudah menunggu dan setiap pekerjaan memiliki perkiraan durasi berbeda. Jika petugas menggunakan aturan pekerjaan paling singkat terlebih dahulu, pekerjaan yang hanya membutuhkan beberapa halaman dapat diselesaikan sebelum pekerjaan yang membutuhkan waktu lama. Setelah satu pekerjaan selesai, petugas kembali melihat siapa saja yang masih menunggu dan memilih pekerjaan terpendek berikutnya.</p>
            <p>Dalam komputer, scheduler melakukan hal serupa. Namun, scheduler tidak boleh memilih proses yang belum tiba. Karena itu, SJF tidak berarti mencari burst time terkecil dari semua proses tanpa memperhatikan arrival time. Yang dibandingkan hanya proses yang sudah berada di ready queue pada saat CPU tersedia.</p>

            <h3>Bagaimana SJF Non-Preemptive bekerja?</h3>
            <ol>
                <li><strong>Periksa waktu saat ini.</strong> Scheduler melihat waktu ketika CPU tersedia untuk memilih proses baru.</li>
                <li><strong>Periksa proses yang telah tiba.</strong> Hanya proses dengan AT kurang dari atau sama dengan waktu saat ini yang boleh dipertimbangkan.</li>
                <li><strong>Bandingkan burst time.</strong> Scheduler melihat nilai BT semua proses yang sudah siap.</li>
                <li><strong>Pilih BT paling kecil.</strong> Proses dengan durasi CPU paling pendek menjadi proses berikutnya.</li>
                <li><strong>Jalankan sampai selesai.</strong> Karena non-preemptive, proses yang sedang berjalan tidak dihentikan hanya karena proses lain datang.</li>
                <li><strong>Ulangi pemilihan.</strong> Setelah CPU tersedia kembali, scheduler memperbarui daftar proses yang siap dan memilih BT terkecil berikutnya.</li>
            </ol>
            <div class="lesson-callout warning"><strong>Contoh situasi yang sering membuat keliru</strong><p>Misalnya P1 mulai berjalan pada waktu 0 dan membutuhkan 6 satuan waktu. P4 datang pada waktu 3 dengan BT hanya 2. Walaupun P4 lebih pendek, P4 tidak dapat mengambil CPU dari P1 karena algoritma yang digunakan adalah SJF Non-Preemptive. P4 baru dipertimbangkan setelah P1 selesai.</p></div>

            <h3>Bagaimana jika dua proses memiliki burst time sama?</h3>
            <p>Jika dua proses yang siap memiliki BT yang sama, perlu aturan pemecah seri (tie-breaker). Dalam contoh pembelajaran ini, gunakan urutan kedatangan lebih dahulu atau FCFS. Artinya, proses yang datang lebih awal dipilih. Jika arrival time juga sama, ikuti urutan proses yang diberikan pada soal, kecuali soal menetapkan aturan lain.</p>

            <h3>Tujuan utama SJF</h3>
            <p>SJF dikenal karena dapat menghasilkan rata-rata waiting time yang rendah apabila burst time diketahui dengan tepat. Pekerjaan singkat tidak harus menunggu di belakang pekerjaan panjang, sehingga sejumlah proses dapat selesai lebih cepat. Akan tetapi, hasil tersebut tidak berarti setiap proses akan memiliki waktu tunggu yang kecil. Proses yang durasinya panjang justru dapat menunggu lama jika proses-proses pendek terus datang.</p>

            <h3>Kelebihan dan kekurangan</h3>
            <div class="lesson-grid">
                <div class="lesson-card"><div class="card-symbol">✓</div><h4>Kelebihan</h4><ul><li>Dapat memperkecil rata-rata waiting time.</li><li>Proses singkat mendapat kesempatan selesai lebih awal.</li><li>Aturan pemilihan mudah dipahami dan diterapkan pada contoh sederhana.</li></ul></div>
                <div class="lesson-card"><div class="card-symbol">!</div><h4>Kekurangan</h4><ul><li>Scheduler membutuhkan informasi atau perkiraan burst time.</li><li>Proses panjang berisiko mengalami starvation jika proses pendek terus berdatangan.</li><li>Proses yang sudah berjalan tidak dapat langsung digantikan oleh proses baru yang lebih singkat.</li></ul></div>
            </div>
            <h3>Hal yang perlu diingat</h3>
            <p>Kunci mengerjakan SJF Non-Preemptive adalah memeriksa arrival time terlebih dahulu, baru membandingkan burst time. Jangan langsung mengurutkan seluruh proses berdasarkan BT dari yang terkecil, karena proses yang belum tiba belum boleh dipilih. Setelah proses dipilih, biarkan proses tersebut selesai sebelum menentukan pilihan berikutnya.</p>
        `,

        sjf_hitung: `
            <div class="lesson-eyebrow">BAGIAN 02 · CONTOH PERHITUNGAN SJF</div>
            <h2 class="lesson-title">Menyusun Gantt Chart SJF</h2>
            <p class="lesson-lead">Sekarang kita akan menerapkan aturan SJF Non-Preemptive pada sebuah soal. Jangan langsung mencari hasil akhirnya. Ikuti proses pemilihan satu per satu agar terlihat mengapa suatu proses dipilih dan bagaimana waktu mulai serta waktu selesainya diperoleh.</p>
            <h3>Data proses</h3>
            <p>Terdapat empat proses. AT menunjukkan waktu kedatangan, sedangkan BT menunjukkan lama waktu CPU yang dibutuhkan setiap proses.</p>
            <div class="lesson-table-wrap"><table class="lesson-table"><tr><th>Proses</th><th>Arrival Time (AT)</th><th>Burst Time (BT)</th></tr><tr><td>P1</td><td>0</td><td>6</td></tr><tr><td>P2</td><td>1</td><td>8</td></tr><tr><td>P3</td><td>2</td><td>7</td></tr><tr><td>P4</td><td>3</td><td>3</td></tr></table></div>
            <h3>Langkah 1 — waktu 0</h3>
            <p>Pada waktu 0, baru P1 yang tiba. P2 baru datang pada waktu 1, P3 pada waktu 2, dan P4 pada waktu 3. Karena proses lain belum tiba, scheduler tidak memiliki pilihan lain selain menjalankan P1. P1 mulai pada waktu 0 dan membutuhkan 6 satuan waktu.</p>
            <div class="lesson-callout"><strong>Hasil langkah 1</strong><p>P1 berjalan dari waktu 0 sampai 6. Pada saat P1 sedang berjalan, P2, P3, dan P4 datang. Ketiganya masuk ke ready queue, tetapi tidak dapat mengambil alih CPU.</p></div>
            <h3>Langkah 2 — waktu 6</h3>
            <p>Pada waktu 6, P1 selesai. Sekarang P2, P3, dan P4 sudah tiba. Bandingkan burst time mereka: P2 membutuhkan 8, P3 membutuhkan 7, dan P4 membutuhkan 3. Nilai paling kecil adalah 3, sehingga P4 dipilih. P4 mulai pada waktu 6 dan selesai setelah 3 satuan waktu, yaitu pada waktu 9.</p>
            <h3>Langkah 3 — waktu 9</h3>
            <p>P4 selesai pada waktu 9. Proses yang belum dijalankan adalah P2 dan P3. P2 memiliki BT 8, sedangkan P3 memiliki BT 7. Karena 7 lebih kecil daripada 8, P3 dipilih. P3 berjalan dari waktu 9 sampai waktu 16.</p>
            <h3>Langkah 4 — waktu 16</h3>
            <p>Setelah P3 selesai, hanya P2 yang tersisa. Tidak ada proses lain yang perlu dibandingkan. P2 menggunakan CPU selama 8 satuan waktu, mulai pada waktu 16 dan selesai pada waktu 24.</p>
            <h3>Urutan dan Gantt Chart</h3>
            <p>Dengan demikian, urutan eksekusinya adalah <strong>P1 → P4 → P3 → P2</strong>. Warna pada diagram dibuat konsisten: P1 merah, P2 kuning, P3 hijau, dan P4 biru. Warna tidak menentukan prioritas; warna hanya membantu membedakan proses pada diagram.</p>
            ${ganttChart('GANTT CHART · SJF NON-PREEMPTIVE', [{process:'P1',start:0,end:6},{process:'P4',start:6,end:9},{process:'P3',start:9,end:16},{process:'P2',start:16,end:24}])}
            <h3>Menghitung Start Time dan Completion Time</h3>
            <p><strong>Start Time (ST)</strong> diambil dari waktu ketika blok proses dimulai. <strong>Completion Time (CT)</strong> diambil dari batas akhir blok. Maka P1 memiliki ST 0 dan CT 6; P4 memiliki ST 6 dan CT 9; P3 memiliki ST 9 dan CT 16; sedangkan P2 memiliki ST 16 dan CT 24.</p>
            <h3>Menghitung Turnaround Time</h3>
            <div class="formula-box"><div class="formula">TAT = CT − AT</div><small>Turnaround time mengukur total waktu sejak proses datang hingga proses selesai, termasuk waktu menunggu dan waktu eksekusi.</small></div>
            <ul><li><strong>P1:</strong> TAT = 6 − 0 = 6.</li><li><strong>P2:</strong> TAT = 24 − 1 = 23.</li><li><strong>P3:</strong> TAT = 16 − 2 = 14.</li><li><strong>P4:</strong> TAT = 9 − 3 = 6.</li></ul>
            <h3>Menghitung Waiting Time</h3>
            <div class="formula-box"><div class="formula">WT = TAT − BT</div><small>Waiting time adalah bagian dari turnaround time yang tidak digunakan untuk mengeksekusi proses.</small></div>
            <ul><li><strong>P1:</strong> WT = 6 − 6 = 0. P1 langsung berjalan ketika tiba, sehingga tidak menunggu.</li><li><strong>P2:</strong> WT = 23 − 8 = 15. P2 menunggu cukup lama karena dijalankan paling akhir.</li><li><strong>P3:</strong> WT = 14 − 7 = 7.</li><li><strong>P4:</strong> WT = 6 − 3 = 3.</li></ul>
            <h3>Tabel hasil akhir</h3>
            <div class="lesson-table-wrap"><table class="lesson-table"><tr><th>Proses</th><th>AT</th><th>BT</th><th>ST</th><th>CT</th><th>TAT</th><th>WT</th></tr><tr><td>P1</td><td>0</td><td>6</td><td>0</td><td>6</td><td>6</td><td>0</td></tr><tr><td>P2</td><td>1</td><td>8</td><td>16</td><td>24</td><td>23</td><td>15</td></tr><tr><td>P3</td><td>2</td><td>7</td><td>9</td><td>16</td><td>14</td><td>7</td></tr><tr><td>P4</td><td>3</td><td>3</td><td>6</td><td>9</td><td>6</td><td>3</td></tr><tr><td colspan="5"><strong>Jumlah</strong></td><td><strong>49</strong></td><td><strong>25</strong></td></tr></table></div>
            <h3>Menghitung rata-rata</h3>
            <p>Untuk memperoleh rata-rata, jumlahkan nilai setiap proses kemudian bagi dengan jumlah proses, yaitu empat.</p>
            <div class="lesson-grid"><div class="lesson-card"><h4>Average Turnaround Time</h4><p>(6 + 23 + 14 + 6) / 4 = 49 / 4 = <strong>12,25</strong></p></div><div class="lesson-card"><h4>Average Waiting Time</h4><p>(0 + 15 + 7 + 3) / 4 = 25 / 4 = <strong>6,25</strong></p></div></div>
            <div class="lesson-callout success"><strong>Kesimpulan contoh SJF</strong><p>Urutan proses adalah P1 → P4 → P3 → P2. Rata-rata turnaround time sebesar 12,25 dan rata-rata waiting time sebesar 6,25 satuan waktu. Perhatikan bahwa P2 memiliki waktu tunggu paling besar karena proses tersebut memiliki burst time lebih panjang dan dipilih setelah proses lain selesai.</p></div>
            <h3>Kesalahan yang perlu dihindari</h3>
            <ul><li>Memilih proses yang belum tiba hanya karena BT-nya paling kecil.</li><li>Menghentikan proses yang sedang berjalan ketika proses lebih pendek datang, padahal algoritmanya non-preemptive.</li><li>Menganggap waiting time sama dengan completion time. Gunakan rumus WT = TAT − BT.</li><li>Menghitung rata-rata dengan membagi jumlah nilai dengan jumlah satuan waktu, bukan jumlah proses.</li></ul>
        `,

        hrn_teori: `
            <div class="lesson-eyebrow">BAGIAN 03 · HRN</div>
            <h2 class="lesson-title">Highest Response Ratio Next</h2>
            <p class="lesson-lead"><strong>Highest Response Ratio Next (HRN)</strong>, yang juga sering disebut HRRN, adalah algoritma penjadwalan CPU yang memilih proses berdasarkan nilai <strong>response ratio</strong> paling tinggi. Berbeda dari SJF yang hanya membandingkan burst time, HRN mempertimbangkan dua hal sekaligus: berapa lama proses telah menunggu dan berapa lama proses membutuhkan CPU.</p>
            <p>Bayangkan dua orang menunggu di loket. Orang pertama memiliki urusan singkat tetapi baru saja datang. Orang kedua memiliki urusan lebih lama, tetapi sudah menunggu jauh lebih lama. Jika petugas hanya memilih urusan paling singkat, orang kedua mungkin terus tertunda. HRN mencoba menyeimbangkan kedua keadaan tersebut dengan menaikkan nilai prioritas proses seiring bertambahnya waktu tunggu.</p>
            <h3>Rumus Response Ratio</h3>
            <div class="formula-box"><div class="formula">RR = (WT + BT) / BT</div><small>RR = 1 + (WT / BT). WT adalah waiting time pada saat scheduler melakukan pemilihan, sedangkan BT adalah burst time proses.</small></div>
            <p>Nilai response ratio tidak menggunakan waiting time yang tetap sejak awal. Scheduler menghitung berapa lama setiap proses sudah menunggu pada waktu pemilihan berlangsung. Karena itu, nilai RR dapat berubah ketika waktu berjalan.</p>
            <h3>Memahami rumus melalui contoh sederhana</h3>
            <p>Misalkan sebuah proses memiliki BT sebesar 4 satuan waktu dan telah menunggu selama 4 satuan waktu. Nilai response ratio-nya adalah (4 + 4) / 4 = 2. Jika proses itu menunggu lebih lama, misalnya 8 satuan waktu, maka RR menjadi (8 + 4) / 4 = 3. Nilai tersebut meningkat karena waiting time bertambah.</p>
            <p>Perlu diingat bahwa response ratio bukan sekadar waktu respons (response time/RT). Dalam HRN, response ratio adalah angka prioritas yang dihitung menggunakan waiting time dan burst time. Jangan tertukar antara istilah RR dan RT.</p>
            <h3>Cara kerja HRN</h3>
            <ol><li><strong>Tunggu sampai CPU tersedia.</strong> Scheduler melakukan pemilihan ketika proses sebelumnya selesai.</li><li><strong>Periksa proses yang telah tiba.</strong> Proses yang belum mencapai arrival time tidak ikut dihitung.</li><li><strong>Hitung waiting time.</strong> Untuk setiap proses yang siap, WT = waktu saat pemilihan − AT.</li><li><strong>Hitung response ratio.</strong> Masukkan WT dan BT ke rumus RR = (WT + BT) / BT.</li><li><strong>Bandingkan nilai RR.</strong> Proses dengan RR tertinggi dipilih.</li><li><strong>Jalankan sampai selesai.</strong> HRN pada materi ini bersifat non-preemptive.</li><li><strong>Hitung ulang.</strong> Setelah CPU tersedia lagi, nilai RR seluruh proses yang masih menunggu dihitung ulang.</li></ol>
            <h3>Mengapa prioritas HRN disebut dinamis?</h3>
            <p>Prioritas disebut dinamis karena nilai response ratio tidak selalu sama. Setiap satuan waktu tambahan yang dilewati proses dalam antrean akan menambah waiting time-nya. Akibatnya, nilai RR dapat meningkat. Proses yang sebelumnya belum terpilih bisa menjadi proses dengan RR tertinggi pada pemilihan berikutnya.</p>
            <h3>Hubungan HRN dengan starvation</h3>
            <p><strong>Starvation</strong> adalah keadaan ketika suatu proses menunggu sangat lama karena proses lain terus-menerus dipilih. SJF memiliki potensi masalah ini karena proses dengan BT paling pendek selalu diutamakan. Jika proses-proses pendek terus berdatangan, proses yang panjang bisa tertunda.</p>
            <p>HRN berusaha mengurangi risiko tersebut. Ketika proses lama menunggu, nilai WT/BT-nya bertambah sehingga response ratio meningkat. Pada akhirnya, proses yang telah lama menunggu dapat mengalahkan proses yang baru datang walaupun burst time-nya lebih panjang. Namun, HRN tidak menjamin semua kondisi bebas dari penundaan; algoritma ini hanya memberi mekanisme yang lebih memperhatikan lamanya waktu tunggu.</p>
            <h3>Kelebihan dan kekurangan</h3>
            <div class="lesson-grid"><div class="lesson-card"><div class="card-symbol">✓</div><h4>Kelebihan</h4><ul><li>Memperhitungkan burst time dan waiting time sekaligus.</li><li>Prioritas proses meningkat seiring bertambahnya waktu tunggu.</li><li>Dapat mengurangi risiko starvation dibandingkan kebijakan yang hanya mengutamakan proses pendek.</li><li>Tetap menggunakan aturan non-preemptive yang relatif mudah diikuti dalam Gantt Chart.</li></ul></div><div class="lesson-card"><div class="card-symbol">!</div><h4>Kekurangan</h4><ul><li>Scheduler perlu menghitung ulang response ratio setiap kali memilih proses.</li><li>Perhitungannya lebih kompleks daripada sekadar membandingkan BT.</li><li>Proses yang sedang berjalan tetap tidak dapat diambil alih karena HRN bersifat non-preemptive.</li><li>Hasilnya bergantung pada data arrival time dan burst time.</li></ul></div></div>
            <div class="lesson-callout"><strong>Catatan sumber</strong><p>Bagian HRN merupakan materi pelengkap di luar pembahasan khusus SJF pada PPT perkuliahan yang diberikan. Materi ini disusun untuk melengkapi Learning Space dan menjelaskan konsep HRN secara bertahap.</p></div>
        `,

        hrn_hitung: `
            <div class="lesson-eyebrow">BAGIAN 04 · CONTOH PERHITUNGAN HRN</div>
            <h2 class="lesson-title">Menghitung Response Ratio dan Gantt Chart</h2>
            <p class="lesson-lead">Pada bagian ini, kita akan menentukan urutan proses menggunakan HRN. Berbeda dengan SJF, kita tidak cukup hanya melihat burst time. Setiap kali CPU selesai menjalankan sebuah proses, kita harus menghitung waiting time dan response ratio proses-proses yang masih menunggu.</p>
            <h3>Data proses</h3>
            <div class="lesson-table-wrap"><table class="lesson-table"><tr><th>Proses</th><th>Arrival Time (AT)</th><th>Burst Time (BT)</th></tr><tr><td>P1</td><td>0</td><td>4</td></tr><tr><td>P2</td><td>1</td><td>7</td></tr><tr><td>P3</td><td>2</td><td>3</td></tr><tr><td>P4</td><td>3</td><td>5</td></tr></table></div>
            <h3>Langkah 1 — pemilihan pada waktu 0</h3>
            <p>Pada waktu 0, hanya P1 yang sudah tiba. P2, P3, dan P4 belum masuk ke ready queue. Oleh sebab itu P1 langsung dipilih. P1 memiliki BT 4, sehingga mulai berjalan pada waktu 0 dan selesai pada waktu 4.</p>
            <div class="lesson-callout"><strong>Hasil langkah 1</strong><p>P1 berjalan dari 0 sampai 4. Ketika P1 selesai, P2, P3, dan P4 sudah tiba dan sedang menunggu. Sekarang scheduler harus menghitung RR ketiganya.</p></div>
            <h3>Langkah 2 — pemilihan pada waktu 4</h3>
            <p>Hitung waiting time dengan mengurangi waktu saat ini (4) dengan arrival time masing-masing proses. Setelah WT diketahui, masukkan ke rumus response ratio.</p>
            <div class="formula-box"><div class="formula">RR = (WT + BT) / BT</div><small>Contoh untuk P2: WT = 4 − 1 = 3, sehingga RR = (3 + 7) / 7 = 10/7 ≈ 1,43.</small></div>
            <div class="lesson-table-wrap"><table class="lesson-table"><tr><th>Proses</th><th>AT</th><th>BT</th><th>WT saat t=4</th><th>Perhitungan RR</th><th>RR</th></tr><tr><td>P2</td><td>1</td><td>7</td><td>4 − 1 = 3</td><td>(3 + 7) / 7</td><td>1,43</td></tr><tr><td>P3</td><td>2</td><td>3</td><td>4 − 2 = 2</td><td>(2 + 3) / 3</td><td>1,67</td></tr><tr><td>P4</td><td>3</td><td>5</td><td>4 − 3 = 1</td><td>(1 + 5) / 5</td><td>1,20</td></tr></table></div>
            <p>Bandingkan ketiga nilai tersebut. P2 memiliki RR sekitar 1,43, P3 sekitar 1,67, dan P4 sebesar 1,20. Nilai tertinggi adalah P3. Maka P3 dipilih, bukan karena BT-nya saja, melainkan karena hasil perbandingan response ratio-nya paling tinggi. P3 berjalan dari waktu 4 sampai waktu 7.</p>
            <h3>Langkah 3 — pemilihan pada waktu 7</h3>
            <p>Pada waktu 7, P3 selesai. Proses yang masih menunggu adalah P2 dan P4. Waiting time harus dihitung ulang karena waktu pemilihan sudah berubah. P2 telah menunggu selama 7 − 1 = 6 satuan waktu. P4 telah menunggu selama 7 − 3 = 4 satuan waktu.</p>
            <div class="lesson-table-wrap"><table class="lesson-table"><tr><th>Proses</th><th>AT</th><th>BT</th><th>WT saat t=7</th><th>Perhitungan RR</th><th>RR</th></tr><tr><td>P2</td><td>1</td><td>7</td><td>7 − 1 = 6</td><td>(6 + 7) / 7</td><td>1,86</td></tr><tr><td>P4</td><td>3</td><td>5</td><td>7 − 3 = 4</td><td>(4 + 5) / 5</td><td>1,80</td></tr></table></div>
            <p>Nilai P2 sekitar 1,86, sedangkan P4 sebesar 1,80. Karena 1,86 lebih tinggi daripada 1,80, P2 dipilih. P2 berjalan selama 7 satuan waktu, dari waktu 7 sampai waktu 14.</p>
            <h3>Langkah 4 — pemilihan pada waktu 14</h3>
            <p>Setelah P2 selesai, hanya P4 yang tersisa. Karena tidak ada proses lain untuk dibandingkan, P4 langsung dijalankan. P4 mulai pada waktu 14 dan selesai setelah 5 satuan waktu, yaitu pada waktu 19.</p>
            <h3>Urutan dan Gantt Chart HRN</h3>
            <p>Urutan eksekusi yang diperoleh adalah <strong>P1 → P3 → P2 → P4</strong>. Ingat bahwa HRN memilih response ratio tertinggi pada setiap titik pemilihan. Warna proses tetap sama dengan diagram SJF agar mudah dibandingkan.</p>
            ${ganttChart('GANTT CHART · HRN', [{process:'P1',start:0,end:4},{process:'P3',start:4,end:7},{process:'P2',start:7,end:14},{process:'P4',start:14,end:19}])}
            <h3>Menghitung CT, TAT, dan WT</h3>
            <p>Seperti pada SJF, completion time diambil dari batas akhir setiap blok pada Gantt Chart. Setelah itu, hitung TAT menggunakan CT − AT dan WT menggunakan TAT − BT.</p>
            <ul><li><strong>P1:</strong> CT = 4, TAT = 4 − 0 = 4, WT = 4 − 4 = 0.</li><li><strong>P2:</strong> CT = 14, TAT = 14 − 1 = 13, WT = 13 − 7 = 6.</li><li><strong>P3:</strong> CT = 7, TAT = 7 − 2 = 5, WT = 5 − 3 = 2.</li><li><strong>P4:</strong> CT = 19, TAT = 19 − 3 = 16, WT = 16 − 5 = 11.</li></ul>
            <div class="lesson-table-wrap"><table class="lesson-table"><tr><th>Proses</th><th>AT</th><th>BT</th><th>ST</th><th>CT</th><th>TAT</th><th>WT</th></tr><tr><td>P1</td><td>0</td><td>4</td><td>0</td><td>4</td><td>4</td><td>0</td></tr><tr><td>P2</td><td>1</td><td>7</td><td>7</td><td>14</td><td>13</td><td>6</td></tr><tr><td>P3</td><td>2</td><td>3</td><td>4</td><td>7</td><td>5</td><td>2</td></tr><tr><td>P4</td><td>3</td><td>5</td><td>14</td><td>19</td><td>16</td><td>11</td></tr><tr><td colspan="5"><strong>Jumlah</strong></td><td><strong>38</strong></td><td><strong>19</strong></td></tr></table></div>
            <h3>Menghitung rata-rata</h3>
            <div class="lesson-grid"><div class="lesson-card"><h4>Average Turnaround Time</h4><p>(4 + 13 + 5 + 16) / 4 = 38 / 4 = <strong>9,5</strong></p></div><div class="lesson-card"><h4>Average Waiting Time</h4><p>(0 + 6 + 2 + 11) / 4 = 19 / 4 = <strong>4,75</strong></p></div></div>
            <div class="lesson-callout success"><strong>Kesimpulan contoh HRN</strong><p>Urutan proses adalah P1 → P3 → P2 → P4. Rata-rata turnaround time sebesar 9,5 dan rata-rata waiting time sebesar 4,75 satuan waktu. Pada setiap pemilihan setelah P1, keputusan dibuat berdasarkan response ratio tertinggi.</p></div>
            <h3>Membaca hasil HRN dengan benar</h3>
            <p>Perhatikan bahwa pada waktu 4, P3 dipilih karena RR-nya paling tinggi. Pada waktu 7, P2 dipilih karena nilai RR-nya telah meningkat menjadi sekitar 1,86 dan lebih tinggi daripada P4. Ini menunjukkan mengapa RR harus dihitung ulang ketika CPU tersedia. Jangan menggunakan nilai RR dari waktu 4 untuk pemilihan pada waktu 7.</p>
        `,

        perbandingan: `
            <div class="lesson-eyebrow">BAGIAN 05 · RANGKUMAN</div>
            <h2 class="lesson-title">Membandingkan SJF dan HRN</h2>
            <p class="lesson-lead">SJF Non-Preemptive dan HRN sama-sama memilih proses ketika CPU tersedia, kemudian menjalankan proses terpilih sampai selesai. Perbedaan utamanya adalah dasar yang digunakan untuk menentukan proses berikutnya.</p>
            <div class="lesson-table-wrap"><table class="lesson-table"><tr><th>Aspek</th><th>SJF Non-Preemptive</th><th>HRN</th></tr><tr><td>Dasar pemilihan</td><td>Burst time paling kecil.</td><td>Response ratio paling tinggi.</td></tr><tr><td>Rumus</td><td>Membandingkan BT.</td><td>RR = (WT + BT) / BT.</td></tr><tr><td>Waiting time</td><td>Tidak menjadi komponen langsung dalam prioritas.</td><td>Menjadi komponen utama dalam response ratio.</td></tr><tr><td>Perubahan prioritas</td><td>Ditentukan oleh BT proses yang siap saat CPU tersedia.</td><td>RR dihitung ulang dan dapat meningkat saat proses menunggu.</td></tr><tr><td>Strategi</td><td>Non-preemptive.</td><td>Non-preemptive.</td></tr><tr><td>Potensi masalah</td><td>Proses panjang dapat menunggu lama jika proses pendek terus datang.</td><td>Mengurangi risiko starvation dengan memperhitungkan waktu tunggu.</td></tr></table></div>
            <h3>Bagaimana memilih proses pada masing-masing algoritma?</h3>
            <div class="lesson-grid"><div class="lesson-card"><h4>Jika menggunakan SJF</h4><p>Periksa proses yang sudah tiba, lalu pilih proses dengan burst time paling kecil. Waktu tunggu tidak dimasukkan ke rumus prioritas SJF.</p></div><div class="lesson-card"><h4>Jika menggunakan HRN</h4><p>Periksa proses yang sudah tiba, hitung waiting time setiap proses, hitung response ratio, lalu pilih nilai RR tertinggi.</p></div></div>
            <h3>Ringkasan langkah mengerjakan soal</h3>
            <ol><li>Catat AT dan BT semua proses dari soal.</li><li>Mulai dari waktu kedatangan paling awal. Jika CPU belum memiliki proses siap, perhatikan kemungkinan CPU idle.</li><li>Pada saat CPU tersedia, periksa hanya proses yang sudah tiba.</li><li>Untuk SJF, bandingkan BT. Untuk HRN, hitung WT dan RR.</li><li>Tentukan proses berikutnya dan gambar blok Gantt Chart sesuai durasi BT.</li><li>Ulangi sampai semua proses selesai.</li><li>Gunakan Gantt Chart untuk mencari ST dan CT.</li><li>Hitung TAT, WT, lalu rata-ratanya.</li></ol>
            <h3>Latihan mandiri</h3>
            <p>Gunakan data berikut untuk berlatih. Kerjakan SJF Non-Preemptive terlebih dahulu, kemudian ulangi dengan HRN. Perhatikan bahwa urutan proses bisa berbeda karena aturan pemilihannya berbeda.</p>
            <div class="lesson-table-wrap"><table class="lesson-table"><tr><th>Proses</th><th>AT</th><th>BT</th></tr><tr><td>A</td><td>0</td><td>7</td></tr><tr><td>B</td><td>2</td><td>4</td></tr><tr><td>C</td><td>3</td><td>2</td></tr><tr><td>D</td><td>5</td><td>5</td></tr></table></div>
            <ol><li>Tentukan proses pertama yang dijalankan dan jelaskan alasannya.</li><li>Buat Gantt Chart untuk SJF Non-Preemptive.</li><li>Hitung CT, TAT, WT, rata-rata TAT, dan rata-rata WT.</li><li>Ulangi pemilihan menggunakan HRN. Tunjukkan perhitungan response ratio pada setiap titik pemilihan.</li><li>Bandingkan urutan dan rata-rata hasil kedua algoritma.</li></ol>
            <div class="lesson-callout success"><strong>Inti yang harus diingat</strong><p>SJF bertanya: “Proses siap mana yang membutuhkan CPU paling singkat?” HRN bertanya: “Proses siap mana yang memiliki response ratio paling tinggi setelah waktu tunggunya diperhitungkan?” Jika dua pertanyaan ini dipahami, dasar pemilihan kedua algoritma akan jauh lebih mudah dibedakan.</p></div>
        `
    };

    function showLesson(lessonId) {
        if (!materiData[lessonId] || !lessonContent) return;
        lessonContent.innerHTML = materiData[lessonId];
        lessonNavBtns.forEach(btn => {
            const active = btn.dataset.lesson === lessonId;
            btn.classList.toggle('active', active);
            if (active) btn.setAttribute('aria-current', 'page');
            else btn.removeAttribute('aria-current');
        });
        // Mulai dari bagian atas materi setiap kali pengguna berpindah bab.
        const panel = document.querySelector('.lesson-panel');
        if (panel) panel.scrollTop = 0;
    }

    lessonNavBtns.forEach(btn => btn.addEventListener('click', () => showLesson(btn.dataset.lesson)));
    showLesson('overview');
});
