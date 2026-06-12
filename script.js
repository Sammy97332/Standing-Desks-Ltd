let slideIndex = 0;
let timerInterval;
let timerSeconds = 1800;
let postureReminderInterval;

document.addEventListener('DOMContentLoaded', function() {
    initializeModal();
    initializeHamburgerMenu();
    initializeSlideshow();
    initializeSearch();
    updateBasketCount();

    if (window.location.pathname.includes('basket.html')) {
        displayBasket();
    }

    const contactForm = document.getElementById('contactForm');
    if (contactForm) {
        contactForm.addEventListener('submit', handleContactForm);
    }
});

function initializeModal() {
    const modal = document.getElementById('welcomeModal');
    if (modal) {
        modal.style.display = 'block';

        const closeBtn = document.querySelector('.close');
        if (closeBtn) {
            closeBtn.onclick = function() {
                modal.style.display = 'none';
            };
        }

        window.onclick = function(event) {
            if (event.target === modal) {
                modal.style.display = 'none';
            }
        };

        setTimeout(function() {
            modal.style.display = 'none';
        }, 5000);
    }
}

function initializeHamburgerMenu() {
    const hamburger = document.querySelector('.hamburger');
    const navLinks = document.querySelector('.nav-links');

    if (hamburger && navLinks) {
        hamburger.addEventListener('click', function() {
            navLinks.classList.toggle('active');
        });

        document.querySelectorAll('.nav-links a').forEach(link => {
            link.addEventListener('click', function() {
                navLinks.classList.remove('active');
            });
        });
    }
}

function initializeSlideshow() {
    const slides = document.querySelectorAll('.slide');
    if (slides.length > 0) {
        showSlide(0);
        setInterval(() => {
            slideIndex++;
            showSlide(slideIndex);
        }, 5000);
    }
}

function showSlide(n) {
    const slides = document.querySelectorAll('.slide');
    if (slides.length === 0) return;

    if (n >= slides.length) {
        slideIndex = 0;
        n = 0;
    }
    if (n < 0) {
        slideIndex = slides.length - 1;
        n = slides.length - 1;
    }

    slides.forEach(slide => {
        slide.classList.remove('active');
    });

    slides[n].classList.add('active');
}

function changeSlide(direction) {
    slideIndex += direction;
    showSlide(slideIndex);
}

function initializeSearch() {
    const searchBox = document.getElementById('searchBox');
    const searchResults = document.getElementById('searchResults');

    if (searchBox && searchResults) {
        const products = [
            { name: 'Premium Electric Desk', price: 499, page: 'rising-desks.html' },
            { name: 'Laptop Riser Pro', price: 89, page: 'rising-desks.html' },
            { name: 'Manual Converter', price: 199, page: 'rising-desks.html' },
            { name: 'Executive Standing Desk', price: 699, page: 'rising-desks.html' },
            { name: 'Budget Standing Desk', price: 159, page: 'rising-desks.html' },
            { name: 'Compact Electric Riser', price: 349, page: 'rising-desks.html' },
            { name: 'L-Shaped Standing Desk', price: 799, page: 'rising-desks.html' },
            { name: 'Portable Desk Stand', price: 69, page: 'rising-desks.html' },
            { name: 'Bamboo Laptop Stand', price: 55, page: 'rising-desks.html' }
        ];

        searchBox.addEventListener('input', function(e) {
            const searchTerm = e.target.value.toLowerCase();

            if (searchTerm.length < 2) {
                searchResults.style.display = 'none';
                return;
            }

            const filtered = products.filter(product =>
                product.name.toLowerCase().includes(searchTerm)
            );

            if (filtered.length > 0) {
                searchResults.innerHTML = filtered.map(product => `
                    <div class="search-result-item" onclick="window.location.href='${product.page}'">
                        <strong>${product.name}</strong><br>
                        <span style="color: var(--success);">$${product.price}</span>
                    </div>
                `).join('');
                searchResults.style.display = 'block';
            } else {
                searchResults.innerHTML = '<div class="search-result-item">No products found</div>';
                searchResults.style.display = 'block';
            }
        });

        document.addEventListener('click', function(e) {
            if (!searchBox.contains(e.target) && !searchResults.contains(e.target)) {
                searchResults.style.display = 'none';
            }
        });
    }
}

function addToBasket(productName, price) {
    let basket = JSON.parse(localStorage.getItem('basket')) || [];

    const existingItem = basket.find(item => item.name === productName);

    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        basket.push({
            name: productName,
            price: price,
            quantity: 1
        });
    }

    localStorage.setItem('basket', JSON.stringify(basket));
    updateBasketCount();

    alert(`${productName} added to basket!`);
}

function updateBasketCount() {
    const basket = JSON.parse(localStorage.getItem('basket')) || [];
    const totalItems = basket.reduce((sum, item) => sum + item.quantity, 0);

    const basketCountElements = document.querySelectorAll('#basket-count');
    basketCountElements.forEach(element => {
        element.textContent = totalItems;
    });
}

function displayBasket() {
    const basket = JSON.parse(localStorage.getItem('basket')) || [];
    const basketItemsList = document.getElementById('basketItemsList');

    if (basket.length === 0) {
        basketItemsList.innerHTML = '<p style="text-align: center; color: var(--text-light); padding: 2rem;">Your basket is empty</p>';
        updateBasketSummary(0, 0, 0, 0);
        return;
    }

    basketItemsList.innerHTML = basket.map((item, index) => `
        <div class="basket-item">
            <div class="basket-item-info">
                <h3>${item.name}</h3>
                <p>Price: $${item.price}</p>
            </div>
            <div class="basket-item-actions">
                <div class="quantity-controls">
                    <button onclick="updateQuantity(${index}, -1)">-</button>
                    <span style="padding: 0 1rem;">${item.quantity}</span>
                    <button onclick="updateQuantity(${index}, 1)">+</button>
                </div>
                <button class="remove-button" onclick="removeFromBasket(${index})">Remove</button>
            </div>
        </div>
    `).join('');

    const subtotal = basket.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const shipping = subtotal > 500 ? 0 : 50;
    const tax = subtotal * 0.15;
    const total = subtotal + shipping + tax;

    updateBasketSummary(subtotal, shipping, tax, total);
}

function updateBasketSummary(subtotal, shipping, tax, total) {
    document.getElementById('subtotal').textContent = `$${subtotal.toFixed(2)}`;
    document.getElementById('shipping').textContent = shipping === 0 ? 'Free' : `$${shipping.toFixed(2)}`;
    document.getElementById('tax').textContent = `$${tax.toFixed(2)}`;
    document.getElementById('total').textContent = `$${total.toFixed(2)}`;
}

function updateQuantity(index, change) {
    let basket = JSON.parse(localStorage.getItem('basket')) || [];

    basket[index].quantity += change;

    if (basket[index].quantity <= 0) {
        basket.splice(index, 1);
    }

    localStorage.setItem('basket', JSON.stringify(basket));
    updateBasketCount();
    displayBasket();
}

function removeFromBasket(index) {
    let basket = JSON.parse(localStorage.getItem('basket')) || [];
    basket.splice(index, 1);
    localStorage.setItem('basket', JSON.stringify(basket));
    updateBasketCount();
    displayBasket();
}

function clearBasket() {
    if (confirm('Are you sure you want to clear your basket?')) {
        localStorage.removeItem('basket');
        updateBasketCount();
        displayBasket();
    }
}

function checkout() {
    const basket = JSON.parse(localStorage.getItem('basket')) || [];

    if (basket.length === 0) {
        alert('Your basket is empty!');
        return;
    }

    alert('Thank you for your order! This is a demo, so no actual payment will be processed.');
    localStorage.removeItem('basket');
    updateBasketCount();
    displayBasket();
}

function handleContactForm(e) {
    e.preventDefault();

    const firstName = document.getElementById('firstName').value.trim();
    const lastName = document.getElementById('lastName').value.trim();
    const email = document.getElementById('email').value.trim();

    let isValid = true;

    document.getElementById('firstNameError').textContent = '';
    document.getElementById('lastNameError').textContent = '';
    document.getElementById('emailError').textContent = '';

    if (firstName === '') {
        document.getElementById('firstNameError').textContent = 'First name is required';
        isValid = false;
    } else if (firstName.length < 2) {
        document.getElementById('firstNameError').textContent = 'First name must be at least 2 characters';
        isValid = false;
    }

    if (lastName === '') {
        document.getElementById('lastNameError').textContent = 'Last name is required';
        isValid = false;
    } else if (lastName.length < 2) {
        document.getElementById('lastNameError').textContent = 'Last name must be at least 2 characters';
        isValid = false;
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (email === '') {
        document.getElementById('emailError').textContent = 'Email is required';
        isValid = false;
    } else if (!emailPattern.test(email)) {
        document.getElementById('emailError').textContent = 'Please enter a valid email address';
        isValid = false;
    }

    if (isValid) {
        alert('Thank you for contacting us! We will get back to you within 24 hours.');
        e.target.reset();
    }
}

function playPauseVideo() {
    const video = document.getElementById('healthVideo');
    if (video) {
        if (video.paused) {
            video.play();
        } else {
            video.pause();
        }
    }
}

function playPauseAudio() {
    const audio = document.getElementById('healthAudio');
    if (audio) {
        if (audio.paused) {
            audio.play();
        } else {
            audio.pause();
        }
    }
}

function calculateDeskHeight() {
    const height = parseFloat(document.getElementById('userHeight').value);
    const result = document.getElementById('deskHeightResult');

    if (!height || height < 100 || height > 250) {
        result.innerHTML = '<p style="color: var(--error);">Please enter a valid height between 100-250 cm</p>';
        return;
    }

    const sittingHeight = Math.round(height * 0.45);
    const standingHeight = Math.round(height * 0.65);

    result.innerHTML = `
        <p><strong>Recommended Desk Heights:</strong></p>
        <p>Sitting: ${sittingHeight} cm</p>
        <p>Standing: ${standingHeight} cm</p>
    `;
}

function startTimer() {
    if (timerInterval) return;

    timerInterval = setInterval(() => {
        timerSeconds--;
        updateTimerDisplay();

        if (timerSeconds <= 0) {
            clearInterval(timerInterval);
            timerInterval = null;
            alert('Time to switch positions!');
            timerSeconds = 1800;
            updateTimerDisplay();
        }
    }, 1000);
}

function pauseTimer() {
    if (timerInterval) {
        clearInterval(timerInterval);
        timerInterval = null;
    }
}

function resetTimer() {
    pauseTimer();
    timerSeconds = 1800;
    updateTimerDisplay();
}

function updateTimerDisplay() {
    const minutes = Math.floor(timerSeconds / 60);
    const seconds = timerSeconds % 60;
    const display = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    const timerDisplay = document.getElementById('timerDisplay');
    if (timerDisplay) {
        timerDisplay.textContent = display;
    }
}

function calculateCalories() {
    const hours = parseFloat(document.getElementById('hoursStanding').value);
    const weight = parseFloat(document.getElementById('userWeight').value);
    const result = document.getElementById('caloriesResult');

    if (!hours || !weight || hours < 0 || weight < 0) {
        result.innerHTML = '<p style="color: var(--error);">Please enter valid values</p>';
        return;
    }

    const caloriesPerHour = 0.15 * weight;
    const totalCalories = Math.round(caloriesPerHour * hours);
    const weeklyCalories = Math.round(totalCalories * 5);
    const yearlyCalories = Math.round(totalCalories * 250);

    result.innerHTML = `
        <p><strong>Estimated Extra Calories Burned:</strong></p>
        <p>Daily: ${totalCalories} calories</p>
        <p>Weekly (5 days): ${weeklyCalories} calories</p>
        <p>Yearly (50 weeks): ${yearlyCalories} calories</p>
    `;
}

function startPostureReminder() {
    const interval = parseInt(document.getElementById('reminderInterval').value);
    const status = document.getElementById('reminderStatus');

    if (!interval || interval < 5 || interval > 120) {
        status.innerHTML = '<p style="color: var(--error);">Please enter an interval between 5-120 minutes</p>';
        return;
    }

    if (postureReminderInterval) {
        clearInterval(postureReminderInterval);
    }

    postureReminderInterval = setInterval(() => {
        alert('Posture Check! Remember to:\n- Keep your screen at eye level\n- Maintain straight posture\n- Relax your shoulders');
    }, interval * 60 * 1000);

    status.innerHTML = `<p style="color: var(--success);">Reminders active every ${interval} minutes</p>`;
}

function stopPostureReminder() {
    if (postureReminderInterval) {
        clearInterval(postureReminderInterval);
        postureReminderInterval = null;
        document.getElementById('reminderStatus').innerHTML = '<p>Reminders stopped</p>';
    }
}

function compareProducts() {
    const product1 = document.getElementById('product1').value;
    const product2 = document.getElementById('product2').value;
    const result = document.getElementById('comparisonResult');

    if (!product1 || !product2) {
        result.innerHTML = '<p style="color: var(--error);">Please select two products to compare</p>';
        return;
    }

    const products = {
        'Premium Electric Desk': { price: 499, type: 'Electric', height: 'Adjustable', warranty: '5 years' },
        'Laptop Riser Pro': { price: 89, type: 'Manual', height: 'Fixed positions', warranty: '2 years' },
        'Manual Converter': { price: 199, type: 'Manual', height: 'Crank adjustable', warranty: '3 years' },
        'Executive Standing Desk': { price: 699, type: 'Electric', height: 'Memory presets', warranty: '7 years' },
        'Budget Standing Desk': { price: 159, type: 'Gas spring', height: 'Manual adjust', warranty: '1 year' },
        'Compact Electric Riser': { price: 349, type: 'Electric', height: 'Button control', warranty: '3 years' }
    };

    const p1 = products[product1];
    const p2 = products[product2];

    result.innerHTML = `
        <table style="width: 100%; border-collapse: collapse;">
            <tr style="border-bottom: 1px solid var(--accent-color);">
                <th style="text-align: left; padding: 0.5rem;">Feature</th>
                <th style="text-align: left; padding: 0.5rem;">${product1}</th>
                <th style="text-align: left; padding: 0.5rem;">${product2}</th>
            </tr>
            <tr>
                <td style="padding: 0.5rem;">Price</td>
                <td style="padding: 0.5rem;">$${p1.price}</td>
                <td style="padding: 0.5rem;">$${p2.price}</td>
            </tr>
            <tr>
                <td style="padding: 0.5rem;">Type</td>
                <td style="padding: 0.5rem;">${p1.type}</td>
                <td style="padding: 0.5rem;">${p2.type}</td>
            </tr>
            <tr>
                <td style="padding: 0.5rem;">Height Control</td>
                <td style="padding: 0.5rem;">${p1.height}</td>
                <td style="padding: 0.5rem;">${p2.height}</td>
            </tr>
            <tr>
                <td style="padding: 0.5rem;">Warranty</td>
                <td style="padding: 0.5rem;">${p1.warranty}</td>
                <td style="padding: 0.5rem;">${p2.warranty}</td>
            </tr>
        </table>
    `;
}
