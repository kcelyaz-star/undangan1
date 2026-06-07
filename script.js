// script.js - Wedding Invitation Interactive Logic & GSAP Animations

// Wait for DOM to be fully loaded
document.addEventListener('DOMContentLoaded', () => {
  
  // Register GSAP ScrollTrigger Plugin
  gsap.registerPlugin(ScrollTrigger);

  // --- 0. URL Parameter Personalization & Welcome Screen ---
  const urlParams = new URLSearchParams(window.location.search);
  const guestNameParam = urlParams.get('to');
  const guestNameEl = document.getElementById('guest-name');
  if (guestNameEl && guestNameParam) {
    guestNameEl.innerText = guestNameParam.trim();
  }

  // --- 1. Target Wedding Date & Countdown Timer ---
  // Set wedding date: October 18, 2026 at 09:00:00 (LocalDate)
  const targetDate = new Date('October 18, 2026 09:00:00').getTime();

  function updateCountdown() {
    const now = new Date().getTime();
    const difference = targetDate - now;

    const daysEl = document.getElementById('days');
    const hoursEl = document.getElementById('hours');
    const minutesEl = document.getElementById('minutes');
    const secondsEl = document.getElementById('seconds');

    if (difference <= 0) {
      // If date has passed
      document.querySelector('.countdown-box').innerHTML = `
        <div class="countdown-title" style="margin-bottom: 0; font-size: 1.2rem; color: var(--color-gold-dark);">
          ✨ The Big Day is Here! Ilyas & Meysarah are Married! ✨
        </div>
      `;
      return;
    }

    // Calculations for days, hours, minutes and seconds
    const days = Math.floor(difference / (1000 * 60 * 60 * 24));
    const hours = Math.floor((difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((difference % (1000 * 60)) / 1000);

    // Update DOM
    if (daysEl) daysEl.innerText = String(days).padStart(2, '0');
    if (hoursEl) hoursEl.innerText = String(hours).padStart(2, '0');
    if (minutesEl) minutesEl.innerText = String(minutes).padStart(2, '0');
    if (secondsEl) secondsEl.innerText = String(seconds).padStart(2, '0');
  }

  // Initial call and run interval
  updateCountdown();
  setInterval(updateCountdown, 1000);

  // --- 2. High-Performance Falling Sakura Petals (HTML5 Canvas) ---
  const canvas = document.getElementById('sakura-canvas');
  if (canvas) {
    const ctx = canvas.getContext('2d');
    let petals = [];
    const maxPetals = 45; // Perfect balance between visual density and high performance
    
    // Mouse tracking for wind interaction
    let mouseX = null;
    let mouseY = null;

    window.addEventListener('mousemove', (e) => {
      if (window.innerWidth <= 992) {
        mouseX = null;
        mouseY = null;
        return;
      }
      mouseX = e.clientX;
      mouseY = e.clientY;
    });

    window.addEventListener('mouseleave', () => {
      mouseX = null;
      mouseY = null;
    });

    // Resize canvas dynamically
    function resizeCanvas() {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    }
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    // SakuraPetal class definitions
    class SakuraPetal {
      constructor(isInitial = false) {
        this.reset(isInitial);
      }

      reset(isInitial = false) {
        this.x = Math.random() * canvas.width;
        // Spawn from the top (above viewport) or scatter vertically on initial load
        this.y = isInitial ? Math.random() * canvas.height : -20 - Math.random() * 100;
        this.size = Math.random() * 12 + 8; // size range: 8px to 20px
        this.speedY = Math.random() * 1.2 + 0.8; // gentle falling speed
        this.speedX = Math.random() * 0.4 - 0.2; // slight horizontal drift
        this.swaySpeed = Math.random() * 0.015 + 0.008; 
        this.swayWidth = Math.random() * 25 + 10; 
        this.swayPhase = Math.random() * Math.PI * 2; 
        // 3D rotation simulation parameters
        this.rotation = Math.random() * Math.PI * 2;
        this.rotationSpeed = Math.random() * 0.02 - 0.01;
        this.rotationX = Math.random() * Math.PI;
        this.rotationXSpeed = Math.random() * 0.03 + 0.01;
        
        // Sakura soft pink colors
        this.color = [
          'rgba(255, 209, 221, ', // Soft Sakura Pink
          'rgba(255, 182, 193, ', // Light Pink
          'rgba(255, 192, 203, ', // Pink
          'rgba(255, 228, 225, '  // Misty Rose
        ][Math.floor(Math.random() * 4)];
        this.opacity = Math.random() * 0.55 + 0.25; 
        this.currentOpacity = this.opacity;
        this.fadeThreshold = canvas.height * 0.8; // start fading out in the bottom 20%
      }

      update() {
        this.y += this.speedY;
        this.x += this.speedX;
        this.swayPhase += this.swaySpeed;
        this.xOffset = Math.sin(this.swayPhase) * this.swayWidth;
        
        // Interactive wind effect pushing petals away from mouse cursor
        if (mouseX !== null && mouseY !== null) {
          const currentActualX = this.x + this.xOffset;
          const dx = currentActualX - mouseX;
          const dy = this.y - mouseY;
          const dist = Math.sqrt(dx * dx + dy * dy);
          
          if (dist < 140) {
            const force = (140 - dist) / 140; // 0 (far) to 1 (close)
            const angle = Math.atan2(dy, dx);
            
            // Push velocity
            this.x += Math.cos(angle) * force * 4.5;
            this.y += Math.sin(angle) * force * 2.5;
            
            // Speed up rotation/tumble inside wind force
            this.rotation += (Math.random() > 0.5 ? 1 : -1) * force * 0.12;
            this.rotationX += force * 0.15;
          }
        }

        this.rotation += this.rotationSpeed;
        this.rotationX += this.rotationXSpeed;

        // Fading out near the bottom
        if (this.y > this.fadeThreshold) {
          this.currentOpacity = Math.max(0, (1 - (this.y - this.fadeThreshold) / (canvas.height - this.fadeThreshold)) * this.opacity);
        } else {
          this.currentOpacity = this.opacity;
        }

        // Reset petal when it drifts off screen bottom, becomes invisible, or drifts off left/right edges
        if (this.y > canvas.height + 20 || this.currentOpacity <= 0 || this.x + this.xOffset < -30 || this.x + this.xOffset > canvas.width + 30) {
          this.reset(false);
        }
      }

      draw() {
        ctx.save();
        ctx.translate(this.x + this.xOffset, this.y);
        ctx.rotate(this.rotation);
        
        // Simulate 3D flipping by scaling the Y coordinate according to rotationX
        const scaleX = 1;
        const scaleY = Math.sin(this.rotationX);
        ctx.scale(scaleX, scaleY);
        
        ctx.beginPath();
        ctx.fillStyle = `${this.color}${this.currentOpacity})`;
        
        // Draw realistic Sakura Petal shape with notch at top, centered at (0, 0)
        ctx.moveTo(0, 0);
        ctx.bezierCurveTo(-this.size/2, -this.size/3, -this.size/2, -this.size, 0, -this.size);
        ctx.bezierCurveTo(this.size/2, -this.size, this.size/2, -this.size/3, 0, 0);
        
        ctx.fill();
        ctx.restore();
      }
    }

    // Populate initial petals
    for (let i = 0; i < maxPetals; i++) {
      petals.push(new SakuraPetal(true));
    }

    // Render loop
    function animateSakura() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      for (let i = 0; i < petals.length; i++) {
        petals[i].update();
        petals[i].draw();
      }
      
      requestAnimationFrame(animateSakura);
    }
    
    requestAnimationFrame(animateSakura);
  }


  // --- 3. Hero Entrance Animations ---
  function playHeroEntrance() {
    const heroTL = gsap.timeline();

    heroTL.from('.hero-frame', {
      opacity: 0,
      scale: 0.95,
      duration: 1.5,
      ease: "power2.out"
    })
    .from('.hero-wreath', {
      opacity: 0,
      scale: 0.6,
      duration: 1.2,
      ease: "back.out(1.7)"
    }, "-=1.0")
    .from('.hero-subtitle-top', {
      opacity: 0,
      y: 20,
      duration: 0.8,
      ease: "power2.out"
    }, "-=0.8")
    .from('.hero-couple-names', {
      opacity: 0,
      y: 40,
      duration: 1.2,
      ease: "power3.out"
    }, "-=0.6")
    .from('.hero-subtitle-bottom', {
      opacity: 0,
      y: 20,
      duration: 1.0,
      ease: "power2.out"
    }, "-=0.8")
    .from('.hero-date', {
      opacity: 0,
      y: 15,
      duration: 0.8,
      ease: "power2.out"
    }, "-=0.6");
  }


  // --- 4. Scroll Reveal Animations (GSAP ScrollTrigger) ---

  // Helper: split h2 text into word spans for staggered reveal
  function splitHeaderWords() {
    document.querySelectorAll('.section-header h2').forEach(h2 => {
      const words = h2.textContent.trim().split(/\s+/);
      h2.innerHTML = words.map(w => `<span class="word" style="display:inline-block">${w}</span>`).join(' ');
    });
  }
  splitHeaderWords();

  // Section Headers — scale + word stagger
  gsap.utils.toArray('.section-header').forEach(header => {
    gsap.from(header, {
      opacity: 0,
      scale: 0.92,
      duration: 1.2,
      ease: "power3.out",
      scrollTrigger: {
        trigger: header,
        start: "top 85%",
        toggleActions: "play reset play reset"
      }
    });
    const words = header.querySelectorAll('.word');
    if (words.length) {
      gsap.from(words, {
        opacity: 0,
        y: 20,
        stagger: 0.05,
        duration: 0.7,
        ease: "power2.out",
        scrollTrigger: {
          trigger: header,
          start: "top 82%",
          toggleActions: "play reset play reset"
        }
      });
    }
  });

  // Couple Section — clip-path circle reveal + portrait zoom
  const coupleCardsTimeline = gsap.timeline({
    scrollTrigger: {
      trigger: '.couple-cards-container',
      start: "top 80%",
      toggleActions: "play reset play reset",
      onLeave: () => {
        document.querySelectorAll('.couple-card').forEach(card => card.classList.remove('animated'));
      },
      onLeaveBack: () => {
        document.querySelectorAll('.couple-card').forEach(card => card.classList.remove('animated'));
      }
    },
    onComplete: () => {
      document.querySelectorAll('.couple-card').forEach(card => card.classList.add('animated'));
    }
  });
  coupleCardsTimeline.from('.couple-card', {
    opacity: 0,
    y: 50,
    duration: 1.2,
    stagger: 0.3,
    ease: "power3.out"
  })
  .from('.couple-ampersand', {
    opacity: 0,
    scale: 0.2,
    rotation: 180,
    duration: 1.0,
    ease: "back.out(2)"
  }, "-=0.8")
  .from('.couple-image', {
    scale: 1.2,
    duration: 2,
    ease: "power2.out"
  }, "-=1.4");

  // Quote container scale reveal
  gsap.from('.quote-container', {
    opacity: 0,
    scale: 0.8,
    filter: 'blur(6px)',
    duration: 1.2,
    ease: "back.out(1.7)",
    scrollTrigger: {
      trigger: '.quote-container',
      start: "top 85%",
      toggleActions: "play reset play reset"
    }
  });

  // Countdown box scale-up
  gsap.from('.countdown-box', {
    opacity: 0,
    scale: 0.9,
    y: 30,
    duration: 1.2,
    ease: "power3.out",
    scrollTrigger: {
      trigger: '.countdown-box',
      start: "top 85%",
      toggleActions: "play reset play reset"
    }
  });

  // Event Cards — stagger with bounce
  gsap.from('.event-card', {
    opacity: 0,
    y: 80,
    duration: 1.2,
    stagger: 0.25,
    ease: "back.out(1.2)",
    scrollTrigger: {
      trigger: '.events-grid',
      start: "top 80%",
      toggleActions: "play reset play reset",
      onLeave: () => {
        document.querySelectorAll('.event-card').forEach(card => card.classList.remove('animated'));
      },
      onLeaveBack: () => {
        document.querySelectorAll('.event-card').forEach(card => card.classList.remove('animated'));
      }
    },
    onComplete: () => {
      document.querySelectorAll('.event-card').forEach(card => card.classList.add('animated'));
    }
  });

  // Timeline items — alternating slide + rotation
  gsap.utils.toArray('.timeline-item').forEach((item, i) => {
    const direction = i % 2 === 0 ? -1 : 1;
    gsap.from(item, {
      opacity: 0,
      x: direction * 80,
      rotation: direction * 5,
      duration: 1,
      ease: "power3.out",
      scrollTrigger: {
        trigger: item,
        start: "top 85%",
        toggleActions: "play reset play reset"
      }
    });
  });

  // Gallery items — staggered pop with random rotation
  gsap.from('.gallery-item', {
    opacity: 0,
    scale: 0.7,
    y: 40,
    rotation: () => gsap.utils.random(-8, 8, 1),
    duration: 1,
    stagger: 0.1,
    ease: "back.out(1.4)",
    scrollTrigger: {
      trigger: '.gallery-grid',
      start: "top 85%",
      toggleActions: "play reset play reset"
    }
  });

  // RSVP Form & Wishes Board Staggered Reveal
  if (document.querySelector('.rsvp-wishes-wrapper')) {
    // 1. Reveal background card containers
    gsap.from(['.rsvp-card', '.wishes-card'], {
      opacity: 0,
      y: 40,
      duration: 1.2,
      stagger: 0.2,
      ease: "power3.out",
      scrollTrigger: {
        trigger: '.rsvp-wishes-wrapper',
        start: "top 80%",
        toggleActions: "play reset play reset"
      }
    });

    // 2. Stagger reveal form inputs inside RSVP card (including wrapped submit button)
    gsap.from('.rsvp-card .form-group', {
      opacity: 0,
      y: 15,
      stagger: 0.08,
      duration: 0.8,
      ease: "power2.out",
      scrollTrigger: {
        trigger: '.rsvp-card',
        start: "top 78%",
        toggleActions: "play reset play reset"
      }
    });

    // 3. Stagger reveal headings and wishes container inside wishes card
    gsap.from('.wishes-card h3, .wishes-card .wishes-subtitle, .wishes-card .wishes-wall', {
      opacity: 0,
      y: 15,
      stagger: 0.08,
      duration: 0.8,
      ease: "power2.out",
      scrollTrigger: {
        trigger: '.wishes-card',
        start: "top 78%",
        toggleActions: "play reset play reset"
      }
    });
  }

  // Gift cards stagger
  gsap.from('.gift-card', {
    opacity: 0,
    y: 60,
    scale: 0.9,
    duration: 1,
    stagger: 0.2,
    ease: "power3.out",
    scrollTrigger: {
      trigger: '.gift-cards-container',
      start: "top 95%",
      toggleActions: "play reset play reset",
      onLeave: () => {
        document.querySelectorAll('.gift-card').forEach(card => card.classList.remove('animated'));
      },
      onLeaveBack: () => {
        document.querySelectorAll('.gift-card').forEach(card => card.classList.remove('animated'));
      }
    },
    onComplete: () => {
      document.querySelectorAll('.gift-card').forEach(card => card.classList.add('animated'));
    }
  });

  // --- Parallax: slow-motion wreath elements ---
  gsap.utils.toArray('.hero-wreath, .footer-wreath').forEach(el => {
    gsap.to(el, {
      y: () => -el.offsetHeight * 0.15,
      ease: "none",
      scrollTrigger: {
        trigger: el.closest('section') || el.parentElement,
        start: "top bottom",
        end: "bottom top",
        scrub: 1
      }
    });
  });


  // --- 5. Background Music Logic & Welcome Screen Control ---
  // Beautiful acoustic royalty-free piano instrumental (Rain by Keys of Moon)
  const audio = new Audio("assets/wedding-music.mp3");
  audio.loop = true;
  audio.volume = 0.5; // Moderate volume

  const musicBtn = document.getElementById('music-toggle');
  const musicWave = document.getElementById('music-wave');
  const musicIcon = musicBtn ? musicBtn.querySelector('i') : null;
  
  let isPlaying = false;

  function toggleMusic() {
    if (!musicBtn || !audio) return;
    
    if (isPlaying) {
      audio.pause();
      if (musicIcon) musicIcon.className = 'fas fa-music';
      if (musicWave) musicWave.classList.remove('active');
      isPlaying = false;
    } else {
      audio.play().then(() => {
        if (musicIcon) musicIcon.className = 'fas fa-pause';
        if (musicWave) musicWave.classList.add('active');
        isPlaying = true;
      }).catch(err => {
        console.log("Audio play blocked by browser autoplay settings. Waiting for interaction.", err);
      });
    }
  }

  if (musicBtn) {
    musicBtn.addEventListener('click', (e) => {
      e.stopPropagation(); // Stop general click from toggling
      toggleMusic();
    });
  }

  // Welcome Screen Button trigger to start music & reveal cover
  const openBtn = document.getElementById('btn-open-invitation');
  const welcomeScreen = document.getElementById('welcome-screen');

  if (openBtn && welcomeScreen) {
    openBtn.addEventListener('click', () => {
      // Start music
      audio.play().then(() => {
        if (musicIcon) musicIcon.className = 'fas fa-pause';
        if (musicWave) musicWave.classList.add('active');
        isPlaying = true;
      }).catch(err => {
        console.log("Audio play failed on click", err);
      });

      // Animate out welcome screen and unlock scroll
      welcomeScreen.classList.add('hide');
      document.body.classList.remove('scroll-locked');
      
      // Play premium synthesized Japanese wind chime (Furin)
      playFurinChime();

      // Play traditional Shoji sliding doors transition
      const shojiTransition = document.getElementById('shoji-transition');
      if (shojiTransition) {
        // Activate overlay
        shojiTransition.classList.add('active');
        
        // Dynamically create 25 Sakura petals inside the transition container
        const petalCount = 25;
        for (let i = 0; i < petalCount; i++) {
          const petal = document.createElement('div');
          petal.className = 'shoji-petal';
          // Start them near the center split line but random vertical positions
          petal.style.top = `${20 + Math.random() * 60}%`;
          petal.style.left = '50%';
          shojiTransition.appendChild(petal);
        }

        // Target elements
        const leftDoor = shojiTransition.querySelector('.shoji-left');
        const rightDoor = shojiTransition.querySelector('.shoji-right');
        const seal = shojiTransition.querySelector('.shoji-seal');
        const glow = shojiTransition.querySelector('.shoji-glow');
        const petals = shojiTransition.querySelectorAll('.shoji-petal');

        // GSAP Timeline for cinematic transition
        const transitionTL = gsap.timeline({
          onComplete: () => {
            // Clean up transition container
            shojiTransition.classList.remove('active');
            shojiTransition.style.display = 'none';
          }
        });

        // 1. Initial State
        gsap.set(leftDoor, { xPercent: 0, rotateY: 0 });
        gsap.set(rightDoor, { xPercent: 0, rotateY: 0 });
        gsap.set(seal, { opacity: 1, scale: 1 });
        gsap.set(glow, { opacity: 0, scaleY: 0 });
        gsap.set(petals, { opacity: 0, scale: 0, x: 0, y: 0 });

        // 2. Timeline Sequence
        transitionTL
          // Fade welcome screen
          .to(welcomeScreen, { 
            opacity: 0, 
            duration: 0.6, 
            ease: "power2.out",
            onComplete: () => {
              welcomeScreen.classList.add('hide');
            }
          })
          
          // Light beam sparks in the split line
          .to(glow, { opacity: 1, scaleY: 1, duration: 0.5, ease: "power3.in" }, "-=0.3")
          
          // Seal fades out
          .to(seal, { opacity: 0, scale: 0.8, duration: 0.6, ease: "power2.in" }, "-=0.2")
          
          // Doors swing open in 3D space
          .to(leftDoor, { rotateY: -105, xPercent: -50, duration: 2.4, ease: "power3.inOut" }, "-=0.3")
          .to(rightDoor, { rotateY: 105, xPercent: 50, duration: 2.4, ease: "power3.inOut" }, "<")
          
          // Glow line scale-ups and fades out simultaneously as doors open
          .to(glow, { opacity: 0, scaleY: 1.8, duration: 1.2, ease: "power2.out" }, "<")
          
          // Sakura petals burst out from the center split and float downwards
          .to(petals, {
            opacity: () => 0.5 + Math.random() * 0.5,
            x: () => (Math.random() - 0.5) * window.innerWidth * 0.9,
            y: () => 150 + Math.random() * 300,
            rotation: () => Math.random() * 720 - 360,
            scale: () => 0.6 + Math.random() * 0.8,
            duration: () => 1.8 + Math.random() * 1.2,
            stagger: 0.02,
            ease: "power2.out"
          }, "-=2.0")
          
          // Play main hero entrance animations (zoom-in depth effect on the hero section)
          .add(() => {
            gsap.fromTo('#hero .hero-content', 
              { scale: 0.92, opacity: 0 },
              { scale: 1, opacity: 1, duration: 1.8, ease: "power3.out" }
            );
            playHeroEntrance();
          }, "-=1.6");
      } else {
        // Fallback if Shoji HTML is missing
        welcomeScreen.classList.add('hide');
        setTimeout(() => {
          playHeroEntrance();
        }, 800);
      }
    });
  } else {
    // If no welcome screen exists, play animations on window load and unlock scroll
    window.addEventListener('load', () => {
      document.body.classList.remove('scroll-locked');
      playHeroEntrance();
    });
  }


  // --- 6. RSVP Interactivity ---
  const attendanceRadios = document.querySelectorAll('input[name="attendance"]');
  const guestsGroup = document.getElementById('guests-group');
  const guestsSelect = document.getElementById('rsvp-guests');
  const rsvpForm = document.getElementById('rsvp-form');

  attendanceRadios.forEach(radio => {
    radio.addEventListener('change', (e) => {
      if (e.target.value === 'yes') {
        guestsGroup.classList.add('show');
        guestsSelect.setAttribute('required', 'true');
      } else {
        guestsGroup.classList.remove('show');
        guestsSelect.removeAttribute('required');
        guestsSelect.value = "1"; // Reset to default
      }
    });
  });


  // --- 7. Wishes Guestbook Wall (LocalStorage & Dynamic Rendering) ---
  const wishesWall = document.getElementById('wishes-wall');
  
  // Default mockup wishes to start with
  const defaultWishes = [
    {
      name: "Siti Rahma & Keluarga",
      attendance: "yes",
      wishes: "Selamat menempuh hidup baru Ilyas dan Meysarah! Semoga pernikahannya penuh berkah, menjadi keluarga yang sakinah, mawaddah, warahmah. Aamiin yaa rabbal 'aalamiin.",
      timestamp: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString() // 4 hours ago
    },
    {
      name: "Budi Santoso",
      attendance: "yes",
      wishes: "Barakallahu lakuma wa baraka 'alaikuma wa jama'a bainakuma fii khoir. Selamat ya bro Ilyas! Lancar sampai hari H yaa. See you there!",
      timestamp: new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString() // 12 hours ago
    },
    {
      name: "Nadia Amalia",
      attendance: "no",
      wishes: "Happy wedding Mey & Ilyas! 💖 Sedih banget belum bisa hadir langsung karena masih di luar kota. Semoga dilancarkan seluruh prosesinya, bahagia selalu untuk kalian berdua!",
      timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString() // 1 day ago
    }
  ];

  // Helper to format dates relatively (or clean date string)
  function formatRelativeTime(dateString) {
    if (!dateString) return '';
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return '';
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / (1000 * 60));
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    if (diffMins < 1) return 'Baru saja';
    if (diffMins < 60) return `${diffMins} menit lalu`;
    if (diffHours < 24) return `${diffHours} jam lalu`;
    if (diffDays === 1) return 'Kemarin';
    
    // Fallback to normal date format
    return date.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
  }

  // Load and render wishes
  function renderWishes() {
    if (!wishesWall) return;

    // Get wishes from localStorage, or set defaults if empty
    let wishes = JSON.parse(localStorage.getItem('wedding_wishes'));
    
    if (!wishes || wishes.length === 0) {
      wishes = defaultWishes;
      localStorage.setItem('wedding_wishes', JSON.stringify(wishes));
    }

    // Sort wishes descending (newest first)
    wishes.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

    wishesWall.innerHTML = '';

    wishes.forEach(item => {
      const wishItem = document.createElement('div');
      wishItem.className = 'wish-item';
      
      const badgeClass = item.attendance === 'yes' ? 'attending' : 'absent';
      const badgeText = item.attendance === 'yes' ? 'Hadir' : 'Berhalangan';

      wishItem.innerHTML = `
        <div class="wish-header">
          <span class="wish-name">${escapeHTML(item.name)}</span>
          <span class="wish-badge ${badgeClass}">${badgeText}</span>
        </div>
        <p class="wish-text">"${escapeHTML(item.wishes)}"</p>
        <span class="wish-timestamp">${formatRelativeTime(item.timestamp)}</span>
      `;
      wishesWall.appendChild(wishItem);
    });
  }

  // Simple HTML Escaper for security
  function escapeHTML(str) {
    if (!str) return '';
    return String(str).replace(/[&<>'"]/g, 
      tag => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        "'": '&#39;',
        '"': '&quot;'
      }[tag] || tag)
    );
  }

  // WhatsApp RSVP Config (Ganti nomor di sini dengan nomor WhatsApp Anda, sertakan kode negara tanpa tanda '+')
  const rsvpWhatsappNumber = "628123456789";

  // Handle Form Submission
  if (rsvpForm) {
    rsvpForm.addEventListener('submit', (e) => {
      e.preventDefault();

      const name = document.getElementById('rsvp-name').value.trim();
      const attendance = document.querySelector('input[name="attendance"]:checked').value;
      const wishes = document.getElementById('rsvp-wishes').value.trim();
      const guests = attendance === 'yes' ? document.getElementById('rsvp-guests').value : "0";

      if (!name || !wishes) {
        alert("Harap lengkapi nama dan ucapan Anda.");
        return;
      }

      // Create new wish object
      const newWish = {
        name: name,
        attendance: attendance,
        wishes: wishes,
        guests: guests,
        timestamp: new Date().toISOString()
      };

      // Read, append and write to localstorage
      let wishesList = JSON.parse(localStorage.getItem('wedding_wishes')) || [];
      wishesList.unshift(newWish); // prepend
      localStorage.setItem('wedding_wishes', JSON.stringify(wishesList));

      // Reset form fields
      rsvpForm.reset();
      guestsGroup.classList.remove('show');
      guestsSelect.removeAttribute('required');

      // Re-render wishes list
      renderWishes();

      // Smooth scroll to the wishes wall on submit so they see their post
      wishesWall.scrollIntoView({ behavior: 'smooth', block: 'nearest' });

      // Trigger a beautiful GSAP spring popup animation on the first wish item
      const firstWish = wishesWall.querySelector('.wish-item');
      if (firstWish) {
        gsap.fromTo(firstWish,
          { 
            opacity: 0, 
            scale: 0.7, 
            y: -30, 
            backgroundColor: 'rgba(212, 175, 55, 0.15)',
            boxShadow: '0 0 25px rgba(212, 175, 55, 0.4)'
          },
          { 
            opacity: 1, 
            scale: 1, 
            y: 0, 
            backgroundColor: 'rgba(255, 255, 255, 0.55)',
            boxShadow: '0 4px 15px rgba(46, 43, 42, 0.02)',
            duration: 1.2, 
            ease: "back.out(1.7)",
            clearProps: "transform,backgroundColor,boxShadow"
          }
        );
      }

      // Format WhatsApp Message
      const attendanceText = attendance === 'yes' ? `Hadir (${guests} orang)` : 'Berhalangan Hadir';
      const waMessage = `Assalamu'alaikum,\n\nBerikut konfirmasi kehadiran (RSVP) saya untuk pernikahan *Ilyas & Meysarah*:\n\n` +
                        `*Nama*: ${name}\n` +
                        `*Kehadiran*: ${attendanceText}\n` +
                        `*Ucapan & Doa*: "${wishes}"\n\n` +
                        `Terima kasih!`;
      
      const waUrl = `https://wa.me/${rsvpWhatsappNumber}?text=${encodeURIComponent(waMessage)}`;
      
      // Delay slightly for visual feedback before opening WhatsApp tab
      setTimeout(() => {
        window.open(waUrl, '_blank');
      }, 1000);
    });
  }

  // Initial render of wishes on load
  renderWishes();


  // --- 8. Gallery Lightbox Logic ---
  const galleryItems = document.querySelectorAll('.gallery-item');
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxClose = document.getElementById('lightbox-close');

  if (galleryItems && lightbox && lightboxImg) {
    galleryItems.forEach(item => {
      item.addEventListener('click', () => {
        const imgSrc = item.querySelector('img').getAttribute('src');
        lightboxImg.setAttribute('src', imgSrc);
        
        // Show lightbox and animate in
        lightbox.classList.add('active');
        
        // GSAP animate the image scale
        gsap.fromTo(lightboxImg, 
          { scale: 0.8, opacity: 0 },
          { scale: 1, opacity: 1, duration: 0.4, ease: "back.out(1.2)" }
        );
      });
    });

    // Close lightbox functions
    function closeLightbox() {
      gsap.to(lightboxImg, {
        scale: 0.8,
        opacity: 0,
        duration: 0.3,
        ease: "power2.in",
        onComplete: () => {
          lightbox.classList.remove('active');
        }
      });
    }

    if (lightboxClose) {
      lightboxClose.addEventListener('click', closeLightbox);
    }
    
    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox || e.target.id === 'lightbox-img-wrapper') {
        closeLightbox();
      }
    });
    
    // Escape key closes lightbox
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && lightbox.classList.contains('active')) {
        closeLightbox();
      }
    });
  }

  // --- 9. Maps Modal Logic ---
  const mapModalBtns = document.querySelectorAll('.btn-map-modal');
  const mapsModal = document.getElementById('maps-modal');
  const mapsModalIframe = document.getElementById('maps-modal-iframe');
  const mapsModalClose = document.getElementById('maps-modal-close');

  if (mapModalBtns && mapsModal && mapsModalIframe) {
    mapModalBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        const query = btn.getAttribute('data-map');
        mapsModalIframe.src = `https://maps.google.com/maps?q=${query}&output=embed`;
        mapsModal.classList.add('active');
        gsap.fromTo(mapsModalIframe,
          { scale: 0.9, opacity: 0 },
          { scale: 1, opacity: 1, duration: 0.4, ease: "back.out(1.2)" }
        );
      });
    });

    function closeMapsModal() {
      gsap.to(mapsModalIframe, {
        scale: 0.9,
        opacity: 0,
        duration: 0.3,
        ease: "power2.in",
        onComplete: () => {
          mapsModal.classList.remove('active');
          mapsModalIframe.src = '';
        }
      });
    }

    if (mapsModalClose) {
      mapsModalClose.addEventListener('click', closeMapsModal);
    }

    mapsModal.addEventListener('click', (e) => {
      if (e.target === mapsModal) {
        closeMapsModal();
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && mapsModal.classList.contains('active')) {
        closeMapsModal();
      }
    });
  }

  // --- 10. Clipboard Copy Functionality ---
  const copyButtons = document.querySelectorAll('.btn-copy');
  const toast = document.getElementById('toast-notification');
  const toastMessage = document.getElementById('toast-message');
  let toastTimeout;
  
  if (copyButtons && toast && toastMessage) {
    copyButtons.forEach(button => {
      button.addEventListener('click', () => {
        const account = button.getAttribute('data-account');
        const bank = button.getAttribute('data-bank');
        
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(account).then(() => {
            showToast(`Nomor rekening ${bank} berhasil disalin!`);
          }).catch(err => {
            fallbackCopyText(account, bank);
          });
        } else {
          fallbackCopyText(account, bank);
        }
      });
    });
  }
  
  function showToast(message) {
    if (!toast) return;
    toastMessage.innerText = message;
    toast.classList.add('show');
    
    clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => {
      toast.classList.remove('show');
    }, 3000);
  }
  
  function fallbackCopyText(text, bank) {
    const textArea = document.createElement("textarea");
    textArea.value = text;
    textArea.style.position = "fixed"; // Avoid scrolling to bottom
    document.body.appendChild(textArea);
    textArea.focus();
    textArea.select();
    
    try {
      const successful = document.execCommand('copy');
      if (successful) {
        showToast(`Nomor rekening ${bank} berhasil disalin!`);
      } else {
        showToast("Gagal menyalin nomor rekening.");
      }
    } catch (err) {
      showToast("Tidak didukung oleh browser Anda.");
    }
    
    document.body.removeChild(textArea);
  }

  // --- 11. Admin RSVP Panel (via ?admin=true) ---
  const urlParamsAdmin = new URLSearchParams(window.location.search);
  const adminPanel = document.getElementById('admin-panel');
  const adminTbody = document.getElementById('admin-tbody');
  const adminCount = document.getElementById('admin-count');
  const btnExport = document.getElementById('btn-export-rsvp');
  const btnCloseAdmin = document.getElementById('btn-close-admin');

  if (urlParamsAdmin.get('admin') === 'true' && adminPanel) {
    adminPanel.classList.add('active');
    renderAdminTable();
  }

  function renderAdminTable() {
    if (!adminTbody) return;
    const wishes = JSON.parse(localStorage.getItem('wedding_wishes')) || [];
    adminTbody.innerHTML = '';
    let hadirCount = 0;

    wishes.forEach((item, index) => {
      const badge = item.attendance === 'yes' ? '<span class="badge-hadir">Hadir</span>' : '<span class="badge-berhalangan">Berhalangan</span>';
      const guests = item.attendance === 'yes' ? (item.guests || '1') : '-';
      const time = new Date(item.timestamp).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' });

      if (item.attendance === 'yes') {
        hadirCount += parseInt(item.guests || 1);
      }

      const tr = document.createElement('tr');
      tr.innerHTML = `<td>${index + 1}</td><td>${escapeHTML(item.name)}</td><td>${badge}</td><td>${guests}</td><td>"${escapeHTML(item.wishes)}"</td><td>${time}</td>`;
      adminTbody.appendChild(tr);
    });

    if (adminCount) {
      adminCount.textContent = `${hadirCount} tamu (${wishes.length} RSVP)`;
    }
  }

  if (btnExport && adminTbody) {
    btnExport.addEventListener('click', () => {
      const wishes = JSON.parse(localStorage.getItem('wedding_wishes')) || [];
      let text = '=== Data RSVP Undangan ===\n';
      text += `Diekspor pada: ${new Date().toLocaleString('id-ID')}\n\n`;
      wishes.forEach((item, i) => {
        const attendance = item.attendance === 'yes' ? 'Hadir' : 'Berhalangan';
        const guests = item.attendance === 'yes' ? item.guests || '1' : '-';
        text += `${i + 1}. ${item.name} | ${attendance} | Tamu: ${guests} | "${item.wishes}"\n`;
      });
      navigator.clipboard.writeText(text).then(() => {
        showToast('Data RSVP berhasil disalin!');
      }).catch(() => {
        showToast('Gagal menyalin data.');
      });
    });
  }

  if (btnCloseAdmin && adminPanel) {
    btnCloseAdmin.addEventListener('click', () => {
      adminPanel.classList.remove('active');
    });
  }

  // --- 3D Parallax Tilt Cards Effect ---
  function init3DTiltCards() {
    const cards = document.querySelectorAll('.couple-card, .event-card, .gift-card');
    
    cards.forEach(card => {
      // Inject gold foil sheen reflection overlay dynamically
      const shine = document.createElement('div');
      shine.className = 'card-shine';
      card.appendChild(shine);

      // Find internal components to apply parallax translation to
      const coupleImg = card.querySelector('.couple-image');
      const instaBtn = card.querySelector('.instagram-btn');
      const eventIcon = card.querySelector('.event-icon-circle');
      const eventBtn = card.querySelector('.btn-gold');
      const giftChip = card.querySelector('.card-chip');
      const giftHeaderIcon = card.querySelector('.gift-card-header i');
      const qrisImg = card.querySelector('.qris-image');

      card.addEventListener('mouseenter', () => {
        if (window.innerWidth <= 992) return;
        // Remove class .animated to disable the CSS transitions for smoother GSAP update
        card.classList.remove('animated');
      });

      card.addEventListener('mousemove', (e) => {
        if (window.innerWidth <= 992) return;
        
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        
        // Normalize mouse coordinates to range [-0.5, 0.5] relative to center of card
        const xPercent = (x / rect.width) - 0.5;
        const yPercent = (y / rect.height) - 0.5;

        // Set max rotation degrees
        const maxTilt = 10;
        const rotateX = -yPercent * maxTilt;
        const rotateY = xPercent * maxTilt;

        // Calculate card lift: lift card up by 10px on hover
        const yLift = -10;

        // Animate card tilt
        gsap.to(card, {
          rotateX: rotateX,
          rotateY: rotateY,
          y: yLift,
          transformPerspective: 1000,
          duration: 0.25,
          ease: "power2.out",
          overwrite: "auto"
        });

        // Update gold foil reflection sheen tracking cursor
        gsap.set(shine, {
          background: `radial-gradient(circle 200px at ${x}px ${y}px, rgba(212, 175, 55, 0.35) 0%, rgba(212, 175, 55, 0) 80%)`,
          opacity: 1
        });

        // Apply depth parallax translations on child elements
        if (coupleImg) {
          gsap.to(coupleImg, { x: xPercent * 16, y: yPercent * 16, duration: 0.25, ease: "power2.out", overwrite: "auto" });
        }
        if (instaBtn) {
          gsap.to(instaBtn, { x: -xPercent * 10, y: -yPercent * 10, duration: 0.25, ease: "power2.out", overwrite: "auto" });
        }
        if (eventIcon) {
          gsap.to(eventIcon, { x: xPercent * 15, y: yPercent * 15, duration: 0.25, ease: "power2.out", overwrite: "auto" });
        }
        if (eventBtn) {
          gsap.to(eventBtn, { x: -xPercent * 8, y: -yPercent * 8, duration: 0.25, ease: "power2.out", overwrite: "auto" });
        }
        if (giftChip) {
          gsap.to(giftChip, { x: xPercent * 14, y: yPercent * 14, duration: 0.25, ease: "power2.out", overwrite: "auto" });
        }
        if (giftHeaderIcon) {
          gsap.to(giftHeaderIcon, { x: -xPercent * 6, y: -yPercent * 6, duration: 0.25, ease: "power2.out", overwrite: "auto" });
        }
        if (qrisImg) {
          gsap.to(qrisImg, { x: xPercent * 12, y: yPercent * 12, duration: 0.25, ease: "power2.out", overwrite: "auto" });
        }
      });

      card.addEventListener('mouseleave', () => {
        if (window.innerWidth <= 992) return;
        
        // Reset tilt and translations back to initial values
        gsap.to(card, {
          rotateX: 0,
          rotateY: 0,
          y: 0,
          duration: 0.4,
          ease: "power2.out",
          overwrite: "auto",
          onComplete: () => {
            // Restore CSS transitions after GSAP reset finishes
            card.classList.add('animated');
          }
        });

        // Fade out gold foil sheen reflection
        gsap.to(shine, {
          opacity: 0,
          duration: 0.4,
          ease: "power2.out"
        });

        // Reset child elements
        if (coupleImg) gsap.to(coupleImg, { x: 0, y: 0, duration: 0.4, ease: "power2.out", overwrite: "auto" });
        if (instaBtn) gsap.to(instaBtn, { x: 0, y: 0, duration: 0.4, ease: "power2.out", overwrite: "auto" });
        if (eventIcon) gsap.to(eventIcon, { x: 0, y: 0, duration: 0.4, ease: "power2.out", overwrite: "auto" });
        if (eventBtn) gsap.to(eventBtn, { x: 0, y: 0, duration: 0.4, ease: "power2.out", overwrite: "auto" });
        if (giftChip) gsap.to(giftChip, { x: 0, y: 0, duration: 0.4, ease: "power2.out", overwrite: "auto" });
        if (giftHeaderIcon) gsap.to(giftHeaderIcon, { x: 0, y: 0, duration: 0.4, ease: "power2.out", overwrite: "auto" });
        if (qrisImg) gsap.to(qrisImg, { x: 0, y: 0, duration: 0.4, ease: "power2.out", overwrite: "auto" });
      });
    });

    // Reset layout transforms if window is resized to mobile width dynamically
    window.addEventListener('resize', () => {
      if (window.innerWidth <= 992) {
        cards.forEach(card => {
          gsap.set(card, { rotateX: 0, rotateY: 0, y: 0, clearProps: "transform,y" });
          const coupleImg = card.querySelector('.couple-image');
          const instaBtn = card.querySelector('.instagram-btn');
          const eventIcon = card.querySelector('.event-icon-circle');
          const eventBtn = card.querySelector('.btn-gold');
          const giftChip = card.querySelector('.card-chip');
          const giftHeaderIcon = card.querySelector('.gift-card-header i');
          const qrisImg = card.querySelector('.qris-image');
          const shine = card.querySelector('.card-shine');
          
          if (coupleImg) gsap.set(coupleImg, { x: 0, y: 0, clearProps: "all" });
          if (instaBtn) gsap.set(instaBtn, { x: 0, y: 0, clearProps: "all" });
          if (eventIcon) gsap.set(eventIcon, { x: 0, y: 0, clearProps: "all" });
          if (eventBtn) gsap.set(eventBtn, { x: 0, y: 0, clearProps: "all" });
          if (giftChip) gsap.set(giftChip, { x: 0, y: 0, clearProps: "all" });
          if (giftHeaderIcon) gsap.set(giftHeaderIcon, { x: 0, y: 0, clearProps: "all" });
          if (qrisImg) gsap.set(qrisImg, { x: 0, y: 0, clearProps: "all" });
          if (shine) gsap.set(shine, { opacity: 0, clearProps: "all" });
          
          card.classList.add('animated');
        });
      }
    });
  }

  // Initialize Tilt
  init3DTiltCards();

  // --- Scroll Progress Tracking ---
  function initScrollProgress() {
    const progressBar = document.getElementById('scroll-progress-bar');
    const scrollPetal = document.getElementById('scroll-petal');
    if (!progressBar || !scrollPetal) return;

    window.addEventListener('scroll', () => {
      const winScroll = document.documentElement.scrollTop || document.body.scrollTop;
      const height = document.documentElement.scrollHeight - document.documentElement.clientHeight;
      const scrolled = height > 0 ? (winScroll / height) * 100 : 0;
      
      gsap.to(progressBar, { width: `${scrolled}%`, duration: 0.1, ease: "none", overwrite: "auto" });
      gsap.to(scrollPetal, { left: `${scrolled}%`, rotation: scrolled * 3.6, duration: 0.1, ease: "none", overwrite: "auto" });
    });
  }
  initScrollProgress();



  // --- Gold Dust Particles on Wreath Hover ---
  function initWreathGoldDust() {
    const wreaths = document.querySelectorAll('.hero-wreath, .footer-wreath, .welcome-wreath, .shoji-seal-icon');
    
    wreaths.forEach(wreath => {
      wreath.addEventListener('mousemove', (e) => {
        if (window.innerWidth <= 992) return;
        
        // Generate 1-2 particles per mousemove step
        const numParticles = Math.random() > 0.5 ? 2 : 1;
        for (let i = 0; i < numParticles; i++) {
          createGoldParticle(e.clientX, e.clientY);
        }
      });
    });

    function createGoldParticle(x, y) {
      const particle = document.createElement('div');
      particle.className = 'gold-particle';
      document.body.appendChild(particle);

      // Add slight random offset to spawn point around cursor
      const offsetX = (Math.random() - 0.5) * 12;
      const offsetY = (Math.random() - 0.5) * 12;

      gsap.set(particle, {
        x: x + offsetX - 4,
        y: y + offsetY - 4,
        scale: gsap.utils.random(0.4, 1.2),
        opacity: gsap.utils.random(0.65, 0.95)
      });

      // Particle path: float outwards and upwards
      const angle = Math.random() * Math.PI * 2;
      const distance = gsap.utils.random(15, 55);
      const destX = x + Math.cos(angle) * distance;
      const destY = y - gsap.utils.random(25, 75); // float upward

      gsap.to(particle, {
        x: destX,
        y: destY,
        opacity: 0,
        rotation: gsap.utils.random(-360, 360),
        scale: 0.1,
        duration: gsap.utils.random(0.8, 1.4),
        ease: "power2.out",
        onComplete: () => {
          particle.remove();
        }
      });
    }
  }
  initWreathGoldDust();

  // --- Web Audio Synthesized Japanese Furin (Wind Chime) ---
  function playFurinChime() {
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return;
      const ctx = new AudioContext();
      
      // Crystalline glass Furin bell harmonic triad frequencies
      const frequencies = [880, 1320, 1760, 2200];
      const now = ctx.currentTime;
      
      frequencies.forEach((freq, index) => {
        const osc = ctx.createOscillator();
        const gainNode = ctx.createGain();
        
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now);
        // Crystalline slow frequency pitch sway
        osc.frequency.linearRampToValueAtTime(freq + (Math.random() - 0.5) * 15, now + 2.5);
        
        gainNode.gain.setValueAtTime(0, now);
        // Ultra-sharp chime bell attack
        gainNode.gain.linearRampToValueAtTime(index === 0 ? 0.08 : 0.04, now + 0.015);
        // Exponential decay for high metal/glass ring
        gainNode.gain.exponentialRampToValueAtTime(0.0001, now + (3.0 - index * 0.5));
        
        osc.connect(gainNode);
        gainNode.connect(ctx.destination);
        
        osc.start(now);
        osc.stop(now + 3.0);
      });
    } catch (e) {
      console.log("Web Audio Furin chime failed to synthesize", e);
    }
  }

  // --- Floating Back-to-Top Button ---
  function initBackToTop() {
    const btnBackToTop = document.getElementById('btn-back-to-top');
    if (!btnBackToTop) return;

    // Show/hide button on scroll
    window.addEventListener('scroll', () => {
      const scrollY = window.scrollY || window.pageYOffset;
      if (scrollY > 600) {
        btnBackToTop.classList.add('show');
      } else {
        btnBackToTop.classList.remove('show');
      }
    });

    // Scroll back to top smoothly when clicked
    btnBackToTop.addEventListener('click', () => {
      window.scrollTo({
        top: 0,
        behavior: 'smooth'
      });
    });
  }
  initBackToTop();
});

// --- WhatsApp Share ---
const whatsappBtn = document.getElementById('btn-whatsapp-share');
if (whatsappBtn) {
  whatsappBtn.addEventListener('click', () => {
    const text = `Assalamu'alaikum,\n\nSaya mengundang Bapak/Ibu/Saudara/i untuk hadir di acara pernikahan kami:\n\n*Ilyas & Meysarah*\n\n📅 Minggu, 18 Oktober 2026\n📍 Masjid Ramlie Musofa & Ballroom Sunter Lake Hotel, Jakarta\n\nLink undangan: ${window.location.href}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank');
  });
}

// Hide preloader after everything (images, fonts, CDN libs) fully loads
window.addEventListener('load', () => {
  const preloader = document.getElementById('preloader');
  if (preloader) {
    setTimeout(() => {
      preloader.classList.add('hide');
    }, 600);
  }
});
