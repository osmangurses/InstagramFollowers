// Ana sayfa JavaScript
document.addEventListener('DOMContentLoaded', function() {
    console.log('Instagram Takipçi Takipçi uygulaması yüklendi');

    // URL'deki hata parametrelerini kontrol et
    checkUrlErrors();

    // Instagram giriş formu
    const loginForm = document.getElementById('instagram-login-form');
    const loadingOverlay = document.getElementById('loading-overlay');
    const loginBtn = document.getElementById('login-btn');
    const loginText = document.getElementById('login-text');

    if (loginForm) {
        loginForm.addEventListener('submit', async function(e) {
            e.preventDefault();

            const username = document.getElementById('username').value;
            const password = document.getElementById('password').value;

            if (!username || !password) {
                alert('Lütfen kullanıcı adı ve şifre giriniz');
                return;
            }

            // Loading durumunu göster
            showLoading();

            try {
                console.log('🔐 Instagram girişi deneniyor...');

                const response = await fetch('/api/instagram-login', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({ username, password })
                });

                const data = await response.json();

                if (data.success) {
                    console.log('✅ Instagram girişi başarılı');
                    // Dashboard'a yönlendir
                    window.location.href = '/dashboard';
                } else {
                    console.log('❌ Instagram girişi başarısız');
                    hideLoading();
                    alert('Giriş başarısız. Kullanıcı adı ve şifrenizi kontrol edin.');
                }
            } catch (error) {
                console.error('Instagram giriş hatası:', error);
                hideLoading();
                alert('Bir hata oluştu. Lütfen tekrar deneyin.');
            }
        });
    }

    // Loading fonksiyonları
    function showLoading() {
        if (loadingOverlay) {
            loadingOverlay.style.display = 'flex';
        }
        if (loginBtn) {
            loginBtn.disabled = true;
        }
        if (loginText) {
            loginText.textContent = 'Giriş Yapılıyor...';
        }
    }

    function hideLoading() {
        if (loadingOverlay) {
            loadingOverlay.style.display = 'none';
        }
        if (loginBtn) {
            loginBtn.disabled = false;
        }
        if (loginText) {
            loginText.textContent = 'Instagram ile Giriş Yap';
        }
    }

    // Demo modunu kontrol et
    checkDemoMode();
});

// URL'deki hata parametrelerini kontrol et
function checkUrlErrors() {
    const urlParams = new URLSearchParams(window.location.search);
    const error = urlParams.get('error');

    if (error) {
        const errorNotice = document.getElementById('error-notice');
        const errorMessage = document.getElementById('error-message');

        if (errorNotice && errorMessage) {
            let message = 'Bir hata oluştu';

            switch (error) {
                case 'no_code':
                    message = 'Instagram giriş kodu alınamadı. Lütfen tekrar deneyin.';
                    break;
                case 'callback_error':
                    message = 'Instagram giriş işlemi sırasında bir hata oluştu.';
                    break;
                default:
                    message = 'Bilinmeyen bir hata oluştu.';
            }

            errorMessage.textContent = message;
            errorNotice.style.display = 'block';
        }
    }
}

// Instagram ile direkt giriş
async function openInstagramLogin() {
    console.log('🌐 Instagram direkt giriş başlatılıyor...');

    try {
        // Loading göster
        showLoading();

        console.log('📡 Backend\'e istek gönderiliyor...');

        // Backend'e istek gönder
        const response = await fetch('/api/instagram-direct-login', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            }
        });

        console.log('📥 Response alındı:', response.status, response.statusText);

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();
        console.log('📋 Response data:', data);

        if (data.success) {
            console.log('✅ Instagram OAuth URL alındı:', data.redirectUrl);
            // Instagram OAuth sayfasını aç
            window.location.href = data.redirectUrl;

        } else {
            console.error('❌ Backend hatası:', data.message);
            alert('Instagram giriş sayfası açılamadı. Lütfen tekrar deneyin.');
        }

    } catch (error) {
        console.error('Instagram direkt giriş hatası:', error);
        console.error('Hata detayları:', error.message);
        alert('Bir hata oluştu. Lütfen tekrar deneyin.');
    } finally {
        hideLoading();
    }
}

// Instagram giriş durumunu kontrol et
async function checkInstagramLoginStatus() {
    try {
        const response = await fetch('/api/instagram-login-status');
        const data = await response.json();

        if (data.success && data.loggedIn) {
            // Giriş başarılı, dashboard'a yönlendir
            window.location.href = '/dashboard';
        } else {
            // Giriş henüz yapılmamış, 5 saniye sonra tekrar kontrol et
            setTimeout(checkInstagramLoginStatus, 5000);
        }
    } catch (error) {
        console.error('Giriş durumu kontrol hatası:', error);
    }
}

// Manuel giriş formunu göster
function showManualLogin() {
    console.log('📝 Manuel giriş formu gösteriliyor...');

    // Giriş seçeneklerini gizle
    const loginOptions = document.querySelector('.login-options');
    if (loginOptions) {
        loginOptions.style.display = 'none';
    }

    // Manuel giriş formunu göster
    const loginForm = document.getElementById('instagram-login-form');
    if (loginForm) {
        loginForm.style.display = 'block';
    }
}

// Giriş seçeneklerini göster
function showLoginOptions() {
    console.log('🔙 Giriş seçenekleri gösteriliyor...');

    // Manuel giriş formunu gizle
    const loginForm = document.getElementById('instagram-login-form');
    if (loginForm) {
        loginForm.style.display = 'none';
    }

    // Giriş seçeneklerini göster
    const loginOptions = document.querySelector('.login-options');
    if (loginOptions) {
        loginOptions.style.display = 'block';
    }
}

// Demo modunu kontrol et
async function checkDemoMode() {
    try {
        const response = await fetch('/api/user');
        const user = await response.json();

        if (user.username === 'demo_user') {
            // Demo modunda çalışıyor
            const demoNotice = document.getElementById('demo-notice');

            if (demoNotice) {
                demoNotice.style.display = 'block';
            }

            console.log('🎯 Demo modunda çalışıyor');
        }
    } catch (error) {
        console.log('Demo mod kontrolü yapılamadı:', error);
    }
}