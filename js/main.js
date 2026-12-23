/**
 * Walter Equipment - Website V3
 * Main JavaScript
 * Handles: Header scroll, Mobile menu, Product filter tabs,
 *          Scroll animations, Form validation (3 forms)
 */

'use strict';

// ================================================
// 1. STICKY HEADER WITH SCROLL EFFECT
// ================================================
const header = document.getElementById('header');

function handleHeaderScroll() {
    if (!header) return;
    if (window.scrollY > 50) {
        header.classList.add('scrolled');
    } else {
        header.classList.remove('scrolled');
    }
}

window.addEventListener('scroll', handleHeaderScroll, { passive: true });
handleHeaderScroll();

// ================================================
// 2. MOBILE HAMBURGER MENU
// ================================================
const hamburger = document.getElementById('hamburger');
const nav = document.getElementById('nav');
const navLinks = document.querySelectorAll('.nav-link');

function toggleMobileMenu() {
    const isOpen = hamburger.classList.contains('active');
    if (isOpen) {
        hamburger.classList.remove('active');
        hamburger.setAttribute('aria-expanded', 'false');
        nav.classList.remove('open');
        document.body.style.overflow = '';
    } else {
        hamburger.classList.add('active');
        hamburger.setAttribute('aria-expanded', 'true');
        nav.classList.add('open');
        document.body.style.overflow = 'hidden';
    }
}

function closeMobileMenu() {
    hamburger.classList.remove('active');
    hamburger.setAttribute('aria-expanded', 'false');
    nav.classList.remove('open');
    document.body.style.overflow = '';
}

if (hamburger) hamburger.addEventListener('click', toggleMobileMenu);

navLinks.forEach(link => {
    link.addEventListener('click', () => {
        if (nav.classList.contains('open')) closeMobileMenu();
    });
});

document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && nav.classList.contains('open')) closeMobileMenu();
});

// ================================================
// 3. ACTIVE NAV LINK FOR THE CURRENT PAGE
// ================================================
function setActiveNavLink() {
    const currentPage = document.documentElement.dataset.page || 'home';
    const navPage = ['mini-excavators'].includes(currentPage) ? 'products' : currentPage;
    navLinks.forEach(link => {
        link.classList.toggle('active', link.dataset.navPage === navPage);
    });
}

setActiveNavLink();

// ================================================
// 4. INTERSECTION OBSERVER — FADE-IN ANIMATIONS
// ================================================
function initScrollAnimations() {
    const animatedElements = document.querySelectorAll('.fade-in-up');
    if (!animatedElements.length) return;

    if (!('IntersectionObserver' in window)) {
        animatedElements.forEach(el => el.classList.add('visible'));
        return;
    }

    const observer = new IntersectionObserver(
        (entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    requestAnimationFrame(() => {
                        entry.target.classList.add('visible');
                    });
                    observer.unobserve(entry.target);
                }
            });
        },
        { root: null, rootMargin: '0px 0px -50px 0px', threshold: 0.08 }
    );

    animatedElements.forEach(el => observer.observe(el));
}

document.addEventListener('DOMContentLoaded', initScrollAnimations);

// ================================================
// 5. PRODUCT CATEGORY FILTER TABS
// ================================================
const categoryTabs = document.getElementById('categoryTabs');
const productsGrid = document.getElementById('productsGrid');

if (categoryTabs && productsGrid) {
    categoryTabs.addEventListener('click', (e) => {
        const tab = e.target.closest('.category-tab');
        if (!tab) return;

        const category = tab.dataset.category;

        // Update active tab
        categoryTabs.querySelectorAll('.category-tab').forEach(t => t.classList.remove('active'));
        tab.classList.add('active');

        // Filter product cards
        const cards = productsGrid.querySelectorAll('.product-card');
        cards.forEach(card => {
            const cardCategory = card.dataset.category;
            if (category === 'all' || cardCategory === category) {
                card.classList.remove('hidden');
                card.classList.add('visible');
            } else {
                card.classList.add('hidden');
            }
        });
    });
}

// ================================================
// 6. FORM VALIDATION HELPER
// ================================================
function validateField(field) {
    const value = field.value.trim();
    const fieldName = field.name;
    const parent = field.closest('.form-group');
    const errorEl = parent ? parent.querySelector('.form-error') : null;

    let isValid = true;
    let errorMsg = '';

    if (field.hasAttribute('required') && !value) {
        isValid = false;
        errorMsg = 'This field is required';
    }

    if (isValid && fieldName === 'email' && value) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(value)) {
            isValid = false;
            errorMsg = 'Please enter a valid email address';
        }
    }

    if (isValid) {
        field.classList.remove('error');
    } else {
        field.classList.add('error');
    }

    if (errorEl) errorEl.textContent = errorMsg;

    return isValid;
}

function setupFormValidation(formEl, submitBtnId) {
    if (!formEl) return;

    const submitBtn = document.getElementById(submitBtnId);

    // Real-time validation
    const fields = formEl.querySelectorAll('input:not([type="hidden"]), select, textarea');
    fields.forEach(field => {
        field.addEventListener('blur', () => validateField(field));
        field.addEventListener('input', () => {
            if (field.classList.contains('error')) {
                field.classList.remove('error');
                const parent = field.closest('.form-group');
                const errorEl = parent ? parent.querySelector('.form-error') : null;
                if (errorEl) errorEl.textContent = '';
            }
        });
    });

    // Form submission
    formEl.addEventListener('submit', async (e) => {
        e.preventDefault();

        const allFields = formEl.querySelectorAll('input:not([type="hidden"]), select, textarea');
        let isFormValid = true;

        allFields.forEach(field => {
            if (!validateField(field)) isFormValid = false;
        });

        if (!isFormValid) {
            const firstError = formEl.querySelector('.error');
            if (firstError) firstError.focus();
            return;
        }

        // Show loading
        const btnText = submitBtn.querySelector('.btn-text');
        const btnLoading = submitBtn.querySelector('.btn-loading');
        btnText.style.display = 'none';
        btnLoading.style.display = 'inline-flex';
        submitBtn.disabled = true;

        // Continue with the form's configured POST action. FormSubmit emails
        // the submission and redirects to the site's confirmation page.
        formEl.submit();
    });
}

// Initialize the two public forms
setupFormValidation(document.getElementById('applyForm'), 'appSubmitBtn');
setupFormValidation(document.getElementById('contactForm'), 'submitBtn');

// Retain product context without rendering untrusted HTML.
const query = new URLSearchParams(location.search);
const category = query.get('category');
if (categoryTabs && category) {
    Array.from(categoryTabs.querySelectorAll('button')).find(t => t.dataset.category === category)?.click();
}
const product = query.get('product')?.slice(0, 180);
const contact = document.getElementById('contactForm');
if (product && contact) {
    const select = contact.querySelector('#product');
    if (![...select.options].some(item => item.value === product)) select.add(new Option(product, product));
    select.value = product;
}
if (contact) {
    const select = contact.querySelector('#product');
    const hint = contact.querySelector('#parts-hint');
    const showHint = () => {
        if (hint) hint.hidden = !(select.value === 'parts' || /\(WE[0-9]+\)/i.test(select.value));
    };
    select.addEventListener('change', showHint);
    showHint();
}

// Keep approved campaign labels for this tab only. No contact fields stored.
const fields = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content'];
try {
    if (query.has('utm_source')) {
        fields.forEach(key => {
            const value = query.get(key);
            sessionStorage.removeItem(key);
            if (value && /^[a-z0-9_-]{1,80}$/i.test(value)) sessionStorage.setItem(key, value);
        });
    }
    for (const form of document.querySelectorAll('form[method="POST"]')) {
        fields.forEach(key => {
            const value = sessionStorage.getItem(key);
            if (value) form.append(Object.assign(document.createElement('input'), {type:'hidden', name:key, value}));
        });
    }
} catch { /* Storage can be disabled. Forms still work. */ }

// 7. SMOOTH SCROLL
// ================================================
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        const targetId = this.getAttribute('href');
        if (targetId === '#') return;

        const targetEl = document.querySelector(targetId);
        if (targetEl) {
            e.preventDefault();
            const headerHeight = header ? header.offsetHeight : 72;
            const targetPosition = targetEl.getBoundingClientRect().top + window.scrollY - headerHeight - 16;

            window.scrollTo({
                top: targetPosition,
                behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'
            });
        }
    });
});

// ================================================
// 8. DEBOUNCED RESIZE
// ================================================
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        clearTimeout(timeout);
        timeout = setTimeout(() => func(...args), wait);
    };
}

window.addEventListener(
    'resize',
    debounce(() => {
        if (window.innerWidth > 768 && nav.classList.contains('open')) {
            closeMobileMenu();
        }
    }, 200),
    { passive: true }
);

const estimator = document.getElementById('margin');
if (estimator) {
    const dollars = new Intl.NumberFormat('en-US', { style:'currency', currency:'USD' });
    estimator.addEventListener('input', () => {
        const [cost, prep, resale] = Array.from(estimator.querySelectorAll('input'), node => node.valueAsNumber);
        const profit = resale - cost - prep;
        estimator.querySelector('output').value = cost >= 0 && prep >= 0 && resale > 0 && Number.isFinite(profit)
            ? dollars.format(profit) + ' per unit · ' + (100 * profit / resale).toFixed(1) + '% margin'
            : 'Enter valid costs and a positive resale price.';
    });
}
