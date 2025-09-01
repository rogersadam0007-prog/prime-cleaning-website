// Prime Cleaning Group - Website JavaScript
// Mobile menu, contact form functionality, and PWA features

document.addEventListener('DOMContentLoaded', function() {
    // Mobile Navigation Menu Toggle
    const hamburger = document.querySelector('.hamburger');
    const navMenu = document.querySelector('.nav-menu');

    hamburger.addEventListener('click', function() {
        hamburger.classList.toggle('active');
        navMenu.classList.toggle('active');
    });

    // Close mobile menu when clicking on a nav link
    document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', function() {
            hamburger.classList.remove('active');
            navMenu.classList.remove('active');
        });
    });

    // Smooth scrolling for anchor links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                const offsetTop = target.offsetTop - 80; // Account for fixed header
                window.scrollTo({
                    top: offsetTop,
                    behavior: 'smooth'
                });
            }
        });
    });

    // Header background change on scroll
    const header = document.querySelector('.header');
    window.addEventListener('scroll', function() {
        if (window.scrollY > 100) {
            header.style.background = 'rgba(255, 255, 255, 0.98)';
            header.style.boxShadow = '0 4px 6px -1px rgba(0, 0, 0, 0.1)';
        } else {
            header.style.background = 'rgba(255, 255, 255, 0.95)';
            header.style.boxShadow = '0 1px 2px 0 rgba(0, 0, 0, 0.05)';
        }
    });

    // Contact Form Handling
    const contactForm = document.getElementById('quoteForm');
    if (contactForm) {
        contactForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            // Get form data
            const formData = new FormData(this);
            const formValues = Object.fromEntries(formData);
            
            // Validate required fields
            if (!formValues.name || !formValues.email || !formValues.service) {
                showNotification('Please fill in all required fields.', 'error');
                return;
            }
            
            // Email validation
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(formValues.email)) {
                showNotification('Please enter a valid email address.', 'error');
                return;
            }
            
            // Show loading state
            const submitButton = this.querySelector('button[type="submit"]');
            const originalButtonText = submitButton.textContent;
            submitButton.textContent = 'Sending...';
            submitButton.disabled = true;
            
            // Simulate form submission (replace with actual form handling)
            setTimeout(() => {
                // Create email content
                const emailContent = createEmailContent(formValues);
                
                // Open email client with pre-filled content
                const emailUrl = `mailto:ragto@primecleaninggroup.online?subject=Quote Request from ${formValues.name}&body=${encodeURIComponent(emailContent)}`;
                window.location.href = emailUrl;
                
                // Reset form and button
                contactForm.reset();
                submitButton.textContent = originalButtonText;
                submitButton.disabled = false;
                
                showNotification('Quote request prepared! Your email client will open with the details.', 'success');
            }, 1000);
        });
    }

    // Animation on scroll
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }
        });
    }, observerOptions);

    // Observe service cards and other elements
    document.querySelectorAll('.service-card, .about-feature, .contact-item').forEach(el => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(30px)';
        el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        observer.observe(el);
    });

    // Counter animation for stats
    function animateCounters() {
        const counters = document.querySelectorAll('.stat-number');
        counters.forEach(counter => {
            const target = parseInt(counter.textContent.replace(/[^\d]/g, ''));
            const duration = 2000;
            const increment = target / (duration / 16);
            let current = 0;
            
            const updateCounter = () => {
                if (current < target) {
                    current += increment;
                    if (counter.textContent.includes('+')) {
                        counter.textContent = Math.floor(current) + '+';
                    } else if (counter.textContent.includes('%')) {
                        counter.textContent = Math.floor(current) + '%';
                    } else {
                        counter.textContent = Math.floor(current);
                    }
                    requestAnimationFrame(updateCounter);
                } else {
                    counter.textContent = counter.textContent.includes('+') ? target + '+' :
                                         counter.textContent.includes('%') ? target + '%' : target;
                }
            };
            
            updateCounter();
        });
    }

    // Trigger counter animation when about section is visible
    const aboutSection = document.querySelector('.about');
    if (aboutSection) {
        const aboutObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    animateCounters();
                    aboutObserver.unobserve(entry.target);
                }
            });
        }, { threshold: 0.5 });
        
        aboutObserver.observe(aboutSection);
    }
});

// Utility Functions
function createEmailContent(formData) {
    let content = `Hello,\n\nI would like to request a quote for cleaning services.\n\n`;
    content += `Name: ${formData.name}\n`;
    content += `Email: ${formData.email}\n`;
    if (formData.phone) content += `Phone: ${formData.phone}\n`;
    content += `Service Type: ${getServiceDisplayName(formData.service)}\n`;
    if (formData.property) content += `Property Size: ${getPropertyDisplayName(formData.property)}\n`;
    if (formData.message) content += `\nAdditional Details:\n${formData.message}\n`;
    content += `\nThank you for your time. I look forward to hearing from you.\n\nBest regards,\n${formData.name}`;
    
    return content;
}

function getServiceDisplayName(value) {
    const services = {
        'residential': 'Residential Cleaning',
        'commercial': 'Commercial Cleaning',
        'deep': 'Deep Cleaning',
        'windows': 'Window Cleaning',
        'construction': 'Post-Construction Cleaning',
        'eco': 'Eco-Friendly Cleaning'
    };
    return services[value] || value;
}

function getPropertyDisplayName(value) {
    const properties = {
        'small': 'Small (1-2 bedrooms)',
        'medium': 'Medium (3-4 bedrooms)',
        'large': 'Large (5+ bedrooms)',
        'commercial-small': 'Small Office',
        'commercial-large': 'Large Commercial'
    };
    return properties[value] || value;
}

function showNotification(message, type) {
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.textContent = message;
    
    // Style the notification
    notification.style.cssText = `
        position: fixed;
        top: 100px;
        right: 20px;
        padding: 1rem 1.5rem;
        border-radius: 0.5rem;
        color: white;
        font-weight: 500;
        z-index: 10000;
        transform: translateX(100%);
        transition: transform 0.3s ease;
        max-width: 300px;
        word-wrap: break-word;
    `;
    
    // Set background color based on type
    if (type === 'success') {
        notification.style.background = 'linear-gradient(90deg, #10b981 0%, #06d6a0 100%)';
    } else if (type === 'error') {
        notification.style.background = 'linear-gradient(90deg, #ef4444 0%, #f87171 100%)';
    }
    
    // Add to document
    document.body.appendChild(notification);
    
    // Animate in
    setTimeout(() => {
        notification.style.transform = 'translateX(0)';
    }, 100);
    
    // Remove after 5 seconds
    setTimeout(() => {
        notification.style.transform = 'translateX(100%)';
        setTimeout(() => {
            if (notification.parentNode) {
                notification.parentNode.removeChild(notification);
            }
        }, 300);
    }, 5000);
}

// Loading animation for page
window.addEventListener('load', function() {
    document.body.style.opacity = '0';
    document.body.style.transition = 'opacity 0.5s ease';
    
    setTimeout(() => {
        document.body.style.opacity = '1';
    }, 100);
});

// Service card hover effects
document.addEventListener('DOMContentLoaded', function() {
    const serviceCards = document.querySelectorAll('.service-card');
    
    serviceCards.forEach(card => {
        card.addEventListener('mouseenter', function() {
            this.style.transform = 'translateY(-8px) scale(1.02)';
        });
        
        card.addEventListener('mouseleave', function() {
            this.style.transform = 'translateY(0) scale(1)';
        });
    });
});

// PWA - Progressive Web App Features
let deferredPrompt;
let installButton;

// Service Worker Registration
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('/sw.js')
            .then((registration) => {
                console.log('Prime Cleaning PWA: Service Worker registered successfully:', registration.scope);
                
                // Check for updates
                registration.addEventListener('updatefound', () => {
                    const newWorker = registration.installing;
                    newWorker.addEventListener('statechange', () => {
                        if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
                            // New update available
                            showUpdateNotification();
                        }
                    });
                });
            })
            .catch((error) => {
                console.log('Prime Cleaning PWA: Service Worker registration failed:', error);
            });
    });
}

// PWA Install Prompt
window.addEventListener('beforeinstallprompt', (e) => {
    console.log('Prime Cleaning PWA: Install prompt available');
    // Prevent the mini-infobar from appearing on mobile
    e.preventDefault();
    // Stash the event so it can be triggered later
    deferredPrompt = e;
    // Show install options
    showInstallOptions();
});

// Handle successful app installation
window.addEventListener('appinstalled', () => {
    console.log('Prime Cleaning PWA: App installed successfully');
    hideInstallOptions();
    showNotification('Prime Cleaning app installed! You can now access it from your home screen.', 'success');
    deferredPrompt = null;
});

// Show install button
function showInstallButton() {
    if (installButton || !deferredPrompt) return;
    
    // Create install button
    installButton = document.createElement('div');
    installButton.className = 'pwa-install-button';
    installButton.innerHTML = `
        <div class="install-content">
            <div class="install-icon">📱</div>
            <div class="install-text">
                <strong>Install Prime Cleaning App</strong>
                <p>Get quick access to our services</p>
            </div>
            <button class="install-btn btn btn-primary">Install</button>
            <button class="install-close">&times;</button>
        </div>
    `;
    
    // Style the install button
    installButton.style.cssText = `
        position: fixed;
        bottom: 20px;
        left: 20px;
        right: 20px;
        max-width: 400px;
        margin: 0 auto;
        background: white;
        border-radius: 12px;
        box-shadow: 0 10px 25px rgba(0,0,0,0.15);
        z-index: 10000;
        padding: 1rem;
        border: 1px solid #e5e7eb;
        transform: translateY(100px);
        transition: transform 0.3s ease;
    `;
    
    // Add event listeners
    const installBtn = installButton.querySelector('.install-btn');
    const closeBtn = installButton.querySelector('.install-close');
    
    installBtn.addEventListener('click', installApp);
    closeBtn.addEventListener('click', hideInstallButton);
    
    // Add to page
    document.body.appendChild(installButton);
    
    // Animate in
    setTimeout(() => {
        installButton.style.transform = 'translateY(0)';
    }, 100);
}

// Hide install button
function hideInstallButton() {
    if (installButton) {
        installButton.style.transform = 'translateY(100px)';
        setTimeout(() => {
            if (installButton.parentNode) {
                installButton.parentNode.removeChild(installButton);
            }
            installButton = null;
        }, 300);
    }
}

// Install the app
function installApp() {
    if (deferredPrompt) {
        // Show the install prompt
        deferredPrompt.prompt();
        
        // Wait for the user to respond to the prompt
        deferredPrompt.userChoice.then((choiceResult) => {
            if (choiceResult.outcome === 'accepted') {
                console.log('Prime Cleaning PWA: User accepted the install prompt');
            } else {
                console.log('Prime Cleaning PWA: User dismissed the install prompt');
                hideInstallButton();
            }
            deferredPrompt = null;
        });
    }
}

// Show update notification
function showUpdateNotification() {
    const updateNotification = document.createElement('div');
    updateNotification.className = 'update-notification';
    updateNotification.innerHTML = `
        <div class="update-content">
            <strong>New version available!</strong>
            <p>Click to update Prime Cleaning app</p>
            <button class="update-btn btn btn-primary">Update Now</button>
        </div>
    `;
    
    updateNotification.style.cssText = `
        position: fixed;
        top: 80px;
        right: 20px;
        background: white;
        border-radius: 8px;
        box-shadow: 0 8px 20px rgba(0,0,0,0.15);
        z-index: 10000;
        padding: 1rem;
        border-left: 4px solid #3b82f6;
        max-width: 300px;
        transform: translateX(100%);
        transition: transform 0.3s ease;
    `;
    
    const updateBtn = updateNotification.querySelector('.update-btn');
    updateBtn.addEventListener('click', () => {
        // Skip waiting and reload
        if (navigator.serviceWorker.controller) {
            navigator.serviceWorker.controller.postMessage({ type: 'SKIP_WAITING' });
        }
        window.location.reload();
    });
    
    document.body.appendChild(updateNotification);
    
    setTimeout(() => {
        updateNotification.style.transform = 'translateX(0)';
    }, 100);
    
    // Auto-hide after 10 seconds
    setTimeout(() => {
        updateNotification.style.transform = 'translateX(100%)';
        setTimeout(() => {
            if (updateNotification.parentNode) {
                updateNotification.parentNode.removeChild(updateNotification);
            }
        }, 300);
    }, 10000);
}

// Add PWA status indicator
function addPWAStatusIndicator() {
    if (window.matchMedia('(display-mode: standalone)').matches || 
        window.navigator.standalone === true) {
        // Running as PWA
        document.documentElement.classList.add('pwa-mode');
        console.log('Prime Cleaning PWA: Running in app mode');
        
        // Add PWA-specific styles
        const pwaStyles = document.createElement('style');
        pwaStyles.textContent = `
            .pwa-mode .header {
                padding-top: env(safe-area-inset-top);
            }
            .pwa-mode .hero {
                padding-top: calc(8rem + env(safe-area-inset-top));
            }
        `;
        document.head.appendChild(pwaStyles);
    }
}

// Initialize PWA features
document.addEventListener('DOMContentLoaded', addPWAStatusIndicator);

// Handle offline status
window.addEventListener('online', () => {
    showNotification('You\'re back online! Prime Cleaning app is fully functional.', 'success');
});

window.addEventListener('offline', () => {
    showNotification('You\'re offline. Some features may be limited until connection is restored.', 'error');
});

// PWA sharing (if supported)
if (navigator.share) {
    // Add share functionality to service cards
    document.addEventListener('DOMContentLoaded', function() {
        const serviceCards = document.querySelectorAll('.service-card');
        serviceCards.forEach(card => {
            const shareBtn = document.createElement('button');
            shareBtn.textContent = 'Share';
            shareBtn.className = 'share-btn';
            shareBtn.style.cssText = `
                position: absolute;
                top: 1rem;
                right: 1rem;
                background: rgba(59, 130, 246, 0.1);
                border: 1px solid #3b82f6;
                color: #3b82f6;
                padding: 0.5rem;
                border-radius: 6px;
                font-size: 0.8rem;
                cursor: pointer;
                opacity: 0;
                transition: opacity 0.3s ease;
            `;
            
            card.addEventListener('mouseenter', () => {
                shareBtn.style.opacity = '1';
            });
            
            card.addEventListener('mouseleave', () => {
                shareBtn.style.opacity = '0';
            });
            
            shareBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                const serviceTitle = card.querySelector('.service-title').textContent;
                navigator.share({
                    title: `${serviceTitle} - Prime Cleaning Group`,
                    text: `Check out our ${serviceTitle.toLowerCase()} services!`,
                    url: window.location.href
                });
            });
            
            card.style.position = 'relative';
            card.appendChild(shareBtn);
        });
    });
}

// Show install options (both banner and hero button)
function showInstallOptions() {
    if (!deferredPrompt) return;
    
    // Show install banner
    showInstallBanner();
    
    // Show hero install button
    showHeroInstallButton();
}

// Hide install options
function hideInstallOptions() {
    hideInstallBanner();
    hideHeroInstallButton();
    hideInstallButton(); // Also hide the floating install button if present
}

// Show install banner
function showInstallBanner() {
    const installBanner = document.getElementById('installBanner');
    if (installBanner && deferredPrompt) {
        installBanner.style.display = 'block';
        document.body.classList.add('banner-visible');
        
        // Animate banner in
        setTimeout(() => {
            installBanner.classList.add('show');
        }, 100);
        
        // Set up event listeners
        const installBannerBtn = document.getElementById('installBannerBtn');
        const closeBannerBtn = document.getElementById('closeBannerBtn');
        
        if (installBannerBtn) {
            installBannerBtn.addEventListener('click', installApp);
        }
        
        if (closeBannerBtn) {
            closeBannerBtn.addEventListener('click', hideInstallBanner);
        }
    }
}

// Hide install banner
function hideInstallBanner() {
    const installBanner = document.getElementById('installBanner');
    if (installBanner) {
        installBanner.classList.remove('show');
        document.body.classList.remove('banner-visible');
        
        setTimeout(() => {
            installBanner.style.display = 'none';
        }, 300);
    }
}

// Show hero install button
function showHeroInstallButton() {
    const heroInstallBtn = document.getElementById('installAppBtn');
    if (heroInstallBtn && deferredPrompt) {
        heroInstallBtn.style.display = 'inline-flex';
        heroInstallBtn.addEventListener('click', installApp);
    }
}

// Hide hero install button
function hideHeroInstallButton() {
    const heroInstallBtn = document.getElementById('installAppBtn');
    if (heroInstallBtn) {
        heroInstallBtn.style.display = 'none';
    }
}

console.log('Prime Cleaning PWA: App features loaded successfully');

// Parallax effect for hero section
window.addEventListener('scroll', function() {
    const scrolled = window.pageYOffset;
    const hero = document.querySelector('.hero');
    const heroLogo = document.querySelector('.hero-logo');
    
    if (hero && heroLogo) {
        const rate = scrolled * -0.5;
        heroLogo.style.transform = `translateY(${rate}px)`;
    }
});

// Form field focus effects
document.addEventListener('DOMContentLoaded', function() {
    const formInputs = document.querySelectorAll('input, select, textarea');
    
    formInputs.forEach(input => {
        input.addEventListener('focus', function() {
            this.parentElement.style.transform = 'translateY(-2px)';
            this.parentElement.style.transition = 'transform 0.2s ease';
        });
        
        input.addEventListener('blur', function() {
            this.parentElement.style.transform = 'translateY(0)';
        });
    });
});
