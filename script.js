class FollowAnalyzer {
    constructor() {
        this.followingData = [];
        this.followersData = [];
        this.initializeEventListeners();
    }

    initializeEventListeners() {
        const followingFileInput = document.getElementById('followingFile');
        const followersFileInput = document.getElementById('followersFile');
        const analyzeBtn = document.getElementById('analyzeBtn');

        followingFileInput.addEventListener('change', (e) => this.handleFileUpload(e, 'following'));
        followersFileInput.addEventListener('change', (e) => this.handleFileUpload(e, 'followers'));
        analyzeBtn.addEventListener('click', () => this.analyzeData());
    }

    async handleFileUpload(event, type) {
        const file = event.target.files[0];
        if (!file) return;

        try {
            const text = await this.readFileAsText(file);
            const users = this.parseUserList(text);

            if (type === 'following') {
                this.followingData = users;
                this.showFilePreview('followingPreview', users, file.name);
            } else {
                this.followersData = users;
                this.showFilePreview('followersPreview', users, file.name);
            }

            this.updateAnalyzeButton();
        } catch (error) {
            console.error('Dosya okuma hatası:', error);
            alert('Dosya okunamadı. Lütfen geçerli bir txt dosyası seçin.');
        }
    }

    readFileAsText(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = (e) => resolve(e.target.result);
            reader.onerror = (e) => reject(e);
            reader.readAsText(file);
        });
    }

    parseUserList(text) {
        // Satır satır oku ve boş satırları temizle
        return text
            .split('\n')
            .map(line => line.trim())
            .filter(line => line.length > 0)
            .map(line => line.replace(/^[0-9]+\.\s*/, '')) // Numaralandırma varsa kaldır
            .filter(line => line.length > 0);
    }

    showFilePreview(elementId, users, fileName) {
        const previewElement = document.getElementById(elementId);
        const previewText = users.length > 0 ?
            `📄 ${fileName}\n👥 ${users.length} kullanıcı yüklendi\n\nİlk 5 kullanıcı:\n${users.slice(0, 5).join('\n')}${users.length > 5 ? '\n...' : ''}` :
            '❌ Dosya boş veya geçersiz';

        previewElement.textContent = previewText;
    }

    updateAnalyzeButton() {
        const analyzeBtn = document.getElementById('analyzeBtn');
        const canAnalyze = this.followingData.length > 0 && this.followersData.length > 0;

        analyzeBtn.disabled = !canAnalyze;
        analyzeBtn.textContent = canAnalyze ? '🔍 Analiz Et' : '📁 Her iki dosyayı da yükleyin';
    }

    analyzeData() {
        if (this.followingData.length === 0 || this.followersData.length === 0) {
            alert('Lütfen her iki dosyayı da yükleyin.');
            return;
        }

        // Sizi takip etmeyenler (siz takip ediyorsunuz ama onlar sizi takip etmiyor)
        const notFollowingBack = this.followingData.filter(user =>
            !this.followersData.includes(user)
        );

        // Sizi takip edenler (onlar sizi takip ediyor ama siz onları takip etmiyorsunuz)
        const notFollowingThem = this.followersData.filter(user =>
            !this.followingData.includes(user)
        );

        this.displayResults(notFollowingBack, notFollowingThem);
    }

    displayResults(notFollowingBack, notFollowingThem) {
        const resultsSection = document.getElementById('results');
        const notFollowingBackElement = document.getElementById('notFollowingBack');
        const notFollowingThemElement = document.getElementById('notFollowingThem');
        const notFollowingCountElement = document.getElementById('notFollowingCount');
        const notFollowingThemCountElement = document.getElementById('notFollowingThemCount');

        // Sonuçları temizle
        notFollowingBackElement.innerHTML = '';
        notFollowingThemElement.innerHTML = '';

        // Sizi takip etmeyenler
        if (notFollowingBack.length > 0) {
            notFollowingBack.forEach(user => {
                const userElement = document.createElement('div');
                userElement.className = 'user-item';
                userElement.textContent = user;
                notFollowingBackElement.appendChild(userElement);
            });
        } else {
            const noDataElement = document.createElement('div');
            noDataElement.className = 'user-item';
            noDataElement.textContent = '🎉 Tüm takip ettikleriniz sizi de takip ediyor!';
            noDataElement.style.textAlign = 'center';
            noDataElement.style.fontStyle = 'italic';
            notFollowingBackElement.appendChild(noDataElement);
        }

        // Sizi takip edenler
        if (notFollowingThem.length > 0) {
            notFollowingThem.forEach(user => {
                const userElement = document.createElement('div');
                userElement.className = 'user-item';
                userElement.textContent = user;
                notFollowingThemElement.appendChild(userElement);
            });
        } else {
            const noDataElement = document.createElement('div');
            noDataElement.className = 'user-item';
            noDataElement.textContent = '🎉 Tüm takipçilerinizi zaten takip ediyorsunuz!';
            noDataElement.style.textAlign = 'center';
            noDataElement.style.fontStyle = 'italic';
            notFollowingThemElement.appendChild(noDataElement);
        }

        // Sayıları güncelle
        notFollowingCountElement.textContent = notFollowingBack.length;
        notFollowingThemCountElement.textContent = notFollowingThem.length;

        // Sonuçları göster
        resultsSection.style.display = 'grid';
        resultsSection.scrollIntoView({ behavior: 'smooth' });

        // Özet bilgi göster
        this.showSummary(notFollowingBack.length, notFollowingThem.length);
    }

    showSummary(notFollowingBackCount, notFollowingThemCount) {
        const totalFollowing = this.followingData.length;
        const totalFollowers = this.followersData.length;

        let summaryMessage = `📊 Analiz Tamamlandı!\n\n`;
        summaryMessage += `👥 Takip Ettikleriniz: ${totalFollowing} kişi\n`;
        summaryMessage += `👤 Takipçileriniz: ${totalFollowers} kişi\n\n`;

        if (notFollowingBackCount > 0) {
            summaryMessage += `❌ ${notFollowingBackCount} kişi sizi takip etmiyor\n`;
        }

        if (notFollowingThemCount > 0) {
            summaryMessage += `✅ ${notFollowingThemCount} kişi sizi takip ediyor ama siz onları takip etmiyorsunuz\n`;
        }

        if (notFollowingBackCount === 0 && notFollowingThemCount === 0) {
            summaryMessage += `🎉 Mükemmel! Tüm takipçilerinizle karşılıklı takipleşiyorsunuz!`;
        }

        console.log(summaryMessage);
    }
}

// Uygulamayı başlat
document.addEventListener('DOMContentLoaded', () => {
    new FollowAnalyzer();
});