/**
 * EasyManager Portfolio - Main JavaScript
 * Modular and clean JavaScript implementation
 */

// App Namespace
const EasyManager = {
    // Configuration
    config: {
        scrollThreshold: 100,
        animationOffset: 100,
        debounceDelay: 250,
        storageKey: 'easymanager_preferences'
    },

    // State
    state: {
        isMenuOpen: false,
        isScrolled: false,
        activeSection: null,
        animations: new Set(),
        observers: new Map()
    },

    // Initialize app
    init() {
        this.cacheElements();
        this.bindEvents();
        this.initNavigation();
        this.initAnimations();
        this.initForm();
        this.initPerformanceOptimizations();
        console.log('EasyManager Portfolio initialized');
    },

    // Cache DOM elements
    cacheElements() {
        this.elements = {
            header: document.querySelector('.header'),
            navToggle: document.querySelector('.nav-toggle'),
            navMenu: document.querySelector('.nav-menu'),
            navLinks: document.querySelectorAll('.nav-link'),
            contactForm: document.getElementById('contactForm'),
            animatedElements: document.querySelectorAll('.fade-in, .slide-in-left, .slide-in-right'),
            planCards: document.querySelectorAll('.plan-card'),
            moduleItems: document.querySelectorAll('.module-item'),
            featureCards: document.querySelectorAll('.feature-card')
        };
    },

    // Bind event listeners
    bindEvents() {
        // Navigation toggle
        if (this.elements.navToggle) {
            this.elements.navToggle.addEventListener('click', () => this.toggleMenu());
        }

        // Navigation links
        this.elements.navLinks.forEach(link => {
            link.addEventListener('click', (e) => this.handleNavClick(e));
        });

        // Scroll events
        window.addEventListener('scroll', this.debounce(() => this.handleScroll(), this.config.debounceDelay));
        window.addEventListener('resize', this.debounce(() => this.handleResize(), this.config.debounceDelay));

        // Form submission
        if (this.elements.contactForm) {
            this.elements.contactForm.addEventListener('submit', (e) => this.handleFormSubmit(e));
        }

        // Plan selection
        this.elements.planCards.forEach(card => {
            const cta = card.querySelector('.plan-cta');
            if (cta) {
                cta.addEventListener('click', () => this.selectPlan(card));
            }
        });

        // Keyboard navigation
        document.addEventListener('keydown', (e) => this.handleKeyboard(e));

        // Touch gestures for mobile
        this.initTouchGestures();
    },

    // Navigation functionality
    initNavigation() {
        // Set active navigation based on scroll position
        this.updateActiveSection();
        
        // Smooth scroll for anchor links
        document.querySelectorAll('a[href^="#"]').forEach(anchor => {
            anchor.addEventListener('click', (e) => {
                const targetId = anchor.getAttribute('href').substring(1);
                const targetElement = document.getElementById(targetId);
                
                if (targetElement) {
                    e.preventDefault();
                    this.smoothScrollTo(targetElement);
                }
            });
        });
    },

    // Toggle mobile menu
    toggleMenu() {
        this.state.isMenuOpen = !this.state.isMenuOpen;
        
        if (this.elements.navMenu) {
            this.elements.navMenu.classList.toggle('active');
        }
        
        if (this.elements.navToggle) {
            this.elements.navToggle.setAttribute('aria-expanded', this.state.isMenuOpen);
        }

        // Prevent body scroll when menu is open
        document.body.style.overflow = this.state.isMenuOpen ? 'hidden' : '';
    },

    // Handle navigation clicks
    handleNavClick(e) {
        const link = e.target.closest('.nav-link');
        if (!link) return;

        // Close mobile menu if open
        if (this.state.isMenuOpen) {
            this.toggleMenu();
        }

        // Update active state
        this.elements.navLinks.forEach(navLink => {
            navLink.classList.remove('active');
        });
        link.classList.add('active');
    },

    // Handle scroll events
    handleScroll() {
        const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
        
        // Header scroll state
        if (scrollTop > this.config.scrollThreshold) {
            if (!this.state.isScrolled) {
                this.state.isScrolled = true;
                this.elements.header?.classList.add('scrolled');
            }
        } else {
            if (this.state.isScrolled) {
                this.state.isScrolled = false;
                this.elements.header?.classList.remove('scrolled');
            }
        }

        // Update active section
        this.updateActiveSection();

        // Trigger animations
        this.triggerAnimations();
    },

    // Handle resize events
    handleResize() {
        // Close mobile menu on resize to desktop
        if (window.innerWidth > 768 && this.state.isMenuOpen) {
            this.toggleMenu();
        }

        // Re-trigger animations for new viewport
        this.triggerAnimations();
    },

    // Update active navigation section
    updateActiveSection() {
        const sections = document.querySelectorAll('section[id]');
        const scrollPos = window.pageYOffset + 100;

        let currentSection = '';
        sections.forEach(section => {
            const sectionTop = section.offsetTop;
            const sectionHeight = section.offsetHeight;
            
            if (scrollPos >= sectionTop && scrollPos < sectionTop + sectionHeight) {
                currentSection = section.getAttribute('id');
            }
        });

        if (currentSection && currentSection !== this.state.activeSection) {
            this.state.activeSection = currentSection;
            this.updateNavigationActive(currentSection);
        }
    },

    // Update navigation active state
    updateNavigationActive(sectionId) {
        this.elements.navLinks.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href') === `#${sectionId}`) {
                link.classList.add('active');
            }
        });
    },

    // Initialize animations
    initAnimations() {
        // Set up Intersection Observer for animations
        if ('IntersectionObserver' in window) {
            const animationObserver = new IntersectionObserver(
                (entries) => {
                    entries.forEach(entry => {
                        if (entry.isIntersecting) {
                            entry.target.classList.add('visible');
                            this.state.animations.add(entry.target);
                        }
                    });
                },
                {
                    threshold: 0.1,
                    rootMargin: '50px'
                }
            );

            this.elements.animatedElements.forEach(element => {
                animationObserver.observe(element);
            });

            this.state.observers.set('animation', animationObserver);
        } else {
            // Fallback for older browsers
            this.triggerAnimations();
        }
    },

    // Trigger animations manually
    triggerAnimations() {
        this.elements.animatedElements.forEach(element => {
            const rect = element.getBoundingClientRect();
            const isVisible = rect.top < window.innerHeight - this.config.animationOffset;
            
            if (isVisible && !this.state.animations.has(element)) {
                element.classList.add('visible');
                this.state.animations.add(element);
            }
        });
    },

    // Smooth scroll to element
    smoothScrollTo(target, duration = 800) {
        const targetTop = target.offsetTop - 80; // Account for fixed header
        const startTop = window.pageYOffset;
        const distance = targetTop - startTop;
        let startTime = null;

        const animation = (currentTime) => {
            if (startTime === null) startTime = currentTime;
            const timeElapsed = currentTime - startTime;
            const progress = Math.min(timeElapsed / duration, 1);
            
            // Easing function
            const easeInOutQuad = progress < 0.5 
                ? 2 * progress * progress 
                : 1 - Math.pow(-2 * progress + 2, 2) / 2;
            
            window.scrollTo(0, startTop + distance * easeInOutQuad);
            
            if (timeElapsed < duration) {
                requestAnimationFrame(animation);
            }
        };

        requestAnimationFrame(animation);
    },

    // Initialize contact form
    initForm() {
        if (!this.elements.contactForm) return;

        // Add form validation
        const inputs = this.elements.contactForm.querySelectorAll('input, select, textarea');
        inputs.forEach(input => {
            input.addEventListener('blur', () => this.validateField(input));
            input.addEventListener('input', () => this.clearFieldError(input));
        });

        // Load saved form data
        this.loadFormData();
    },

    // Handle form submission
    handleFormSubmit(e) {
        e.preventDefault();
        
        if (!this.validateForm()) {
            this.showFormError('Por favor, completa todos los campos requeridos correctamente.');
            return;
        }

        // Show loading state
        this.showFormLoading();

        // Simulate form submission (replace with actual implementation)
        setTimeout(() => {
            this.showFormSuccess();
            this.saveFormData();
            this.elements.contactForm.reset();
        }, 2000);
    },

    // Validate individual field
    validateField(field) {
        const isValid = this.checkFieldValidity(field);
        
        if (!isValid) {
            this.showFieldError(field);
        } else {
            this.clearFieldError(field);
        }
        
        return isValid;
    },

    // Check field validity
    checkFieldValidity(field) {
        if (field.hasAttribute('required') && !field.value.trim()) {
            return false;
        }
        
        if (field.type === 'email') {
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            return emailRegex.test(field.value);
        }
        
        return true;
    },

    // Show field error
    showFieldError(field) {
        field.classList.add('error');
        
        let errorElement = field.parentNode.querySelector('.field-error');
        if (!errorElement) {
            errorElement = document.createElement('span');
            errorElement.className = 'field-error';
            field.parentNode.appendChild(errorElement);
        }
        
        if (field.hasAttribute('required') && !field.value.trim()) {
            errorElement.textContent = 'Este campo es requerido';
        } else if (field.type === 'email') {
            errorElement.textContent = 'Ingresa un email válido';
        } else {
            errorElement.textContent = 'Campo inválido';
        }
    },

    // Clear field error
    clearFieldError(field) {
        field.classList.remove('error');
        const errorElement = field.parentNode.querySelector('.field-error');
        if (errorElement) {
            errorElement.remove();
        }
    },

    // Validate entire form
    validateForm() {
        const inputs = this.elements.contactForm.querySelectorAll('input[required], select[required], textarea[required]');
        let isValid = true;
        
        inputs.forEach(input => {
            if (!this.validateField(input)) {
                isValid = false;
            }
        });
        
        return isValid;
    },

    // Show form loading state
    showFormLoading() {
        const submitBtn = this.elements.contactForm.querySelector('button[type="submit"]');
        if (submitBtn) {
            submitBtn.disabled = true;
            submitBtn.textContent = 'Enviando...';
            submitBtn.classList.add('loading');
        }
    },

    // Show form success message
    showFormSuccess() {
        const submitBtn = this.elements.contactForm.querySelector('button[type="submit"]');
        if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.textContent = 'Mensaje Enviado';
            submitBtn.classList.add('success');
        }

        // Show success notification
        this.showNotification('¡Mensaje enviado con éxito! Nos pondremos en contacto pronto.', 'success');

        // Reset button after delay
        setTimeout(() => {
            if (submitBtn) {
                submitBtn.textContent = 'Enviar Mensaje';
                submitBtn.classList.remove('loading', 'success');
            }
        }, 3000);
    },

    // Show form error
    showFormError(message) {
        this.showNotification(message, 'error');
    },

    // Show notification
    showNotification(message, type = 'info') {
        // Remove existing notifications
        const existingNotification = document.querySelector('.notification');
        if (existingNotification) {
            existingNotification.remove();
        }

        // Create notification element
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.textContent = message;
        notification.setAttribute('role', 'alert');
        
        // Add to page
        document.body.appendChild(notification);

        // Trigger animation
        setTimeout(() => notification.classList.add('show'), 100);

        // Auto remove
        setTimeout(() => {
            notification.classList.remove('show');
            setTimeout(() => notification.remove(), 300);
        }, 5000);
    },

    // Save form data to localStorage
    saveFormData() {
        const formData = new FormData(this.elements.contactForm);
        const data = {};
        
        formData.forEach((value, key) => {
            if (value.trim()) {
                data[key] = value;
            }
        });
        
        localStorage.setItem(this.config.storageKey, JSON.stringify(data));
    },

    // Load form data from localStorage
    loadFormData() {
        const savedData = localStorage.getItem(this.config.storageKey);
        if (!savedData) return;

        try {
            const data = JSON.parse(savedData);
            Object.keys(data).forEach(key => {
                const field = this.elements.contactForm.querySelector(`[name="${key}"]`);
                if (field) {
                    field.value = data[key];
                }
            });
        } catch (e) {
            console.warn('Could not load saved form data:', e);
        }
    },

    // Handle plan selection
    selectPlan(planCard) {
        // Remove previous selections
        this.elements.planCards.forEach(card => {
            card.classList.remove('selected');
        });

        // Add selection to clicked plan
        planCard.classList.add('selected');

        // Get plan name
        const planName = planCard.querySelector('.plan-title').textContent;
        
        // Update form if it exists
        const planSelect = document.getElementById('plan');
        if (planSelect) {
            const planValue = planName.toLowerCase().includes('básico') ? 'basico' : 'premium';
            planSelect.value = planValue;
        }

        // Scroll to contact form
        const contactSection = document.getElementById('contact');
        if (contactSection) {
            this.smoothScrollTo(contactSection);
        }

        // Show notification
        this.showNotification(`Has seleccionado el plan ${planName}`, 'success');
        
        // Track analytics event
        this.trackEvent('plan_selected', {
            plan_name: planName,
            plan_type: planName.toLowerCase().includes('básico') ? 'basic' : 'premium'
        });
    },

    // Handle keyboard navigation
    handleKeyboard(e) {
        // Escape key closes mobile menu
        if (e.key === 'Escape' && this.state.isMenuOpen) {
            this.toggleMenu();
        }

        // Tab navigation enhancement
        if (e.key === 'Tab') {
            // Add focus styles for better accessibility
            document.body.classList.add('keyboard-navigation');
        }
    },

    // Initialize touch gestures
    initTouchGestures() {
        let touchStartX = 0;
        let touchEndX = 0;

        document.addEventListener('touchstart', (e) => {
            touchStartX = e.changedTouches[0].screenX;
        }, { passive: true });

        document.addEventListener('touchend', (e) => {
            touchEndX = e.changedTouches[0].screenX;
            this.handleSwipeGesture(touchStartX, touchEndX);
        }, { passive: true });
    },

    // Handle swipe gestures
    handleSwipeGesture(startX, endX) {
        const swipeThreshold = 50;
        const diff = startX - endX;

        // Swipe right to open menu (from left edge)
        if (diff < -swipeThreshold && startX < 50 && !this.state.isMenuOpen) {
            this.toggleMenu();
        }

        // Swipe left to close menu
        if (diff > swipeThreshold && this.state.isMenuOpen) {
            this.toggleMenu();
        }
    },

    // Performance optimizations
    initPerformanceOptimizations() {
        // Lazy load images when they come into view
        if ('IntersectionObserver' in window) {
            const imageObserver = new IntersectionObserver(
                (entries) => {
                    entries.forEach(entry => {
                        if (entry.isIntersecting) {
                            const img = entry.target;
                            if (img.dataset.src) {
                                img.src = img.dataset.src;
                                img.removeAttribute('data-src');
                                imageObserver.unobserve(img);
                            }
                        }
                    });
                },
                {
                    rootMargin: '50px'
                }
            );

            document.querySelectorAll('img[data-src]').forEach(img => {
                imageObserver.observe(img);
            });

            this.state.observers.set('images', imageObserver);
        }

        // Preload critical resources
        this.preloadCriticalResources();
    },

    // Preload critical resources
    preloadCriticalResources() {
        const criticalResources = [
            // Add any critical resources that should be preloaded
        ];

        criticalResources.forEach(resource => {
            const link = document.createElement('link');
            link.rel = 'preload';
            link.href = resource.url;
            link.as = resource.type;
            document.head.appendChild(link);
        });
    },

    // Debounce utility
    debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    },

    // Throttle utility
    throttle(func, limit) {
        let inThrottle;
        return function() {
            const args = arguments;
            const context = this;
            if (!inThrottle) {
                func.apply(context, args);
                inThrottle = true;
                setTimeout(() => inThrottle = false, limit);
            }
        };
    },

    // Analytics tracking (placeholder)
    trackEvent(eventName, properties = {}) {
        // Placeholder for analytics implementation
        console.log('Event tracked:', eventName, properties);
        
        // Example implementation:
        // if (typeof gtag !== 'undefined') {
        //     gtag('event', eventName, properties);
        // }
    },

    // Cleanup method
    destroy() {
        // Clean up observers
        this.state.observers.forEach(observer => {
            observer.disconnect();
        });

        // Remove event listeners
        window.removeEventListener('scroll', this.handleScroll);
        window.removeEventListener('resize', this.handleResize);

        // Reset state
        this.state.animations.clear();
        this.state.observers.clear();
    }
};

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    EasyManager.init();
});

// Initialize immediately if DOM is already loaded
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => EasyManager.init());
} else {
    EasyManager.init();
}

// Export for global access
window.EasyManager = EasyManager;
