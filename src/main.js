// Access GSAP, ScrollTrigger, and Lenis from window CDN globals
const gsap = window.gsap;
const ScrollTrigger = window.ScrollTrigger;
const Lenis = window.Lenis;

if (gsap && ScrollTrigger) {
  gsap.registerPlugin(ScrollTrigger);
}

// 1. Initialize Lenis Smooth Scroll
const lenis = new Lenis({
  duration: 1.2,
  easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
  smoothWheel: true,
});

lenis.on('scroll', ScrollTrigger.update);

gsap.ticker.add((time) => {
  lenis.raf(time * 1000);
});

gsap.ticker.lagSmoothing(0);

// 2. Setup Canvas & Context
const canvas = document.getElementById('hero-canvas');
const context = canvas.getContext('2d');

const frameCount = 300;

// Multi-path fallback resolution for compatibility with VS Code Live Server, Vite dev server, and production builds
const getFrameUrl = (index, attempt = 0) => {
  const num = (index + 1).toString().padStart(3, '0');
  const filename = `ezgif-frame-${num}.png`;
  if (attempt === 0) return `./public/frames/${filename}`;
  if (attempt === 1) return `./frames/${filename}`;
  return `/frames/${filename}`;
};

const images = [];
const frameInfo = { frame: 0 };

// Render function
const render = () => {
  const img = images[frameInfo.frame];
  if (!img) return;

  if (img.complete && img.naturalWidth !== 0) {
    const windowWidth = window.innerWidth;
    const windowHeight = window.innerHeight;

    // Calculate aspect ratio cover
    const hRatio = windowWidth / img.naturalWidth;
    const vRatio = windowHeight / img.naturalHeight;
    const ratio = Math.max(hRatio, vRatio);

    const drawWidth = img.naturalWidth * ratio;
    const drawHeight = img.naturalHeight * ratio;
    const centerShiftX = (windowWidth - drawWidth) / 2;
    const centerShiftY = (windowHeight - drawHeight) / 2;

    context.clearRect(0, 0, canvas.width, canvas.height);
    context.drawImage(img, centerShiftX, centerShiftY, drawWidth, drawHeight);
  }
};

// Handle window resizing
const resizeCanvas = () => {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  render();
};

// Preloader logic
const loaderOverlay = document.getElementById('loader');
const loaderCounter = document.getElementById('loader-counter');
const loaderBarFill = document.getElementById('loader-bar-fill');
let loadedCount = 0;
let isLoaderFinished = false;

const finishLoading = () => {
  if (isLoaderFinished) return;
  isLoaderFinished = true;

  // Slide loader out smoothly using GSAP
  const tl = gsap.timeline({
    onComplete: () => {
      if (loaderOverlay) {
        loaderOverlay.style.display = 'none';
      }
    }
  });

  tl.to('.loader-content', {
    opacity: 0,
    y: -20,
    duration: 0.4,
    ease: 'power2.out'
  })
  .to(loaderOverlay, {
    yPercent: -100,
    duration: 0.8,
    ease: 'power4.inOut',
    onComplete: () => {
      updateHeroText(0);
    }
  }, '-=0.1');
};

const updateLoaderProgress = () => {
  loadedCount++;
  const percent = Math.min(100, Math.round((loadedCount / frameCount) * 100));

  if (loaderCounter) {
    loaderCounter.textContent = percent;
  }
  if (loaderBarFill) {
    loaderBarFill.style.width = `${percent}%`;
  }

  if (loadedCount >= frameCount) {
    setTimeout(finishLoading, 200);
  }
};

// Preload images with smart path fallback
const preloadImages = () => {
  for (let i = 0; i < frameCount; i++) {
    const img = new Image();
    let isCounted = false;

    const handleLoad = () => {
      if (!isCounted) {
        isCounted = true;
        updateLoaderProgress();
      }
      if (i === frameInfo.frame) {
        render();
      }
    };

    img.onload = handleLoad;

    let attempt = 0;
    img.onerror = () => {
      if (attempt < 2) {
        attempt++;
        img.src = getFrameUrl(i, attempt);
      } else {
        if (!isCounted) {
          isCounted = true;
          updateLoaderProgress();
        }
        console.error(`Failed to load frame ${i + 1}`);
      }
    };

    img.src = getFrameUrl(i, 0);

    if (img.complete && img.naturalWidth !== 0) {
      handleLoad();
    }

    images.push(img);
  }
};

// // Handle Hero Text Steps Reveal depending on frame progress
const updateHeroText = (progress) => {
  const heroSteps = Array.from(document.querySelectorAll('.hero-step'));
  if (heroSteps.length === 0) return;

  // Map progress (0.0 to 1.0) into 5 steps
  let activeIndex = 0;
  if (progress < 0.20) {
    activeIndex = 0;
  } else if (progress < 0.40) {
    activeIndex = 1;
  } else if (progress < 0.60) {
    activeIndex = 2;
  } else if (progress < 0.80) {
    activeIndex = 3;
  } else {
    activeIndex = 4;
  }

  heroSteps.forEach((step, idx) => {
    if (idx === activeIndex) {
      step.classList.add('active');
    } else {
      step.classList.remove('active');
    }
  });
};

// Interactive Particle Animation for "Crafting cinematic web experiences"
const initParticleText = () => {
  const canvas = document.getElementById('particle-text-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let particles = [];
  const mouse = { x: null, y: null, radius: 95 };
  let width = 0;
  let height = 0;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);

    class Particle {
    constructor(x, y, color) {
      this.originX = x;
      this.originY = y;
      // Start slightly offset for a sleek assembly
      this.x = x + (Math.random() - 0.5) * 80;
      this.y = y + (Math.random() - 0.5) * 80;
      this.vx = 0;
      this.vy = 0;
      this.color = color;
      this.baseRadius = 1.65;
      this.radius = this.baseRadius;
      this.density = (Math.random() * 22) + 12;
      this.friction = 0.85;
      this.ease = 0.095;
      this.phase = Math.random() * Math.PI * 2;
    }

    draw(context) {
      context.fillStyle = this.color;
      context.beginPath();
      context.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
      context.closePath();
      context.fill();
    }

    update(time) {
      // Gentle harmonic idle breathing float
      const idleWaveY = Math.sin(time * 0.002 + this.originX * 0.015 + this.phase) * 0.6;
      const targetOriginY = this.originY + idleWaveY;

      // Mouse repulsion physics
      if (mouse.x !== null && mouse.y !== null) {
        const dx = mouse.x - this.x;
        const dy = mouse.y - this.y;
        const distance = Math.hypot(dx, dy);

        if (distance < mouse.radius && distance > 0) {
          const force = (mouse.radius - distance) / mouse.radius;
          const forceX = (dx / distance) * force * this.density * 0.8;
          const forceY = (dy / distance) * force * this.density * 0.8;

          this.vx -= forceX;
          this.vy -= forceY;
          this.radius = this.baseRadius * 1.5;
        } else {
          this.radius += (this.baseRadius - this.radius) * 0.12;
        }
      } else {
        this.radius += (this.baseRadius - this.radius) * 0.12;
      }

      // Spring-back to origin
      this.vx += (this.originX - this.x) * this.ease;
      this.vy += (targetOriginY - this.y) * this.ease;

      this.vx *= this.friction;
      this.vy *= this.friction;

      this.x += this.vx;
      this.y += this.vy;
    }
  }

  const buildParticles = () => {
    const rect = canvas.getBoundingClientRect();
    width = rect.width;
    height = rect.height;
    if (width <= 0 || height <= 0) {
      width = Math.min(window.innerWidth * 0.95, 1100);
      height = 220;
    }

    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const offCanvas = document.createElement('canvas');
    offCanvas.width = width;
    offCanvas.height = height;
    const offCtx = offCanvas.getContext('2d');

    const isNarrow = width < 600;
    const fontSize = isNarrow 
      ? Math.max(Math.min(width * 0.09, 44), 30) 
      : Math.max(Math.min(width * 0.068, 68), 42);

    offCtx.font = `900 ${fontSize}px "Space Grotesk", sans-serif`;
    offCtx.textAlign = 'center';
    offCtx.textBaseline = 'middle';

    const lines = ['Crafting cinematic', 'web experiences'];

    const lineHeight = fontSize * 1.2;
    const totalTextHeight = lines.length * lineHeight;
    const startY = (height - totalTextHeight) / 2 + lineHeight / 2;

    lines.forEach((line, i) => {
      const y = startY + i * lineHeight;
      offCtx.fillStyle = '#ffffff';
      offCtx.fillText(line, width / 2, y);
    });

    const imgData = offCtx.getImageData(0, 0, width, height);
    const data = imgData.data;
    particles = [];

    // Dense 2px grid for crisp, solid readability
    const gap = isNarrow ? 3 : 2;

    for (let y = 0; y < height; y += gap) {
      for (let x = 0; x < width; x += gap) {
        const index = (y * width + x) * 4;
        const alpha = data[index + 3];
        if (alpha > 110) {
          const ratioX = x / width;
          let color = '#ffffff';
          if (ratioX < 0.35) {
            color = '#fcfcfc';
          } else if (ratioX < 0.70) {
            color = '#38bdf8';
          } else {
            color = '#818cf8';
          }
          particles.push(new Particle(x, y, color));
        }
      }
    }
  };

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => buildParticles());
  } else {
    buildParticles();
  }

  // Mouse & Touch Tracking
  const updateMousePos = (clientX, clientY) => {
    const rect = canvas.getBoundingClientRect();
    mouse.x = clientX - rect.left;
    mouse.y = clientY - rect.top;
  };

  canvas.addEventListener('mousemove', (e) => {
    updateMousePos(e.clientX, e.clientY);
  });

  canvas.addEventListener('mouseleave', () => {
    mouse.x = null;
    mouse.y = null;
  });

  // Touch Support
  canvas.addEventListener('touchmove', (e) => {
    if (e.touches.length > 0) {
      updateMousePos(e.touches[0].clientX, e.touches[0].clientY);
    }
  }, { passive: true });

  canvas.addEventListener('touchend', () => {
    mouse.x = null;
    mouse.y = null;
  });

  // Click / Tap impulse explosion
  canvas.addEventListener('click', (e) => {
    const rect = canvas.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const clickY = e.clientY - rect.top;

    particles.forEach(p => {
      const dx = p.x - clickX;
      const dy = p.y - clickY;
      const dist = Math.hypot(dx, dy);
      if (dist < 160 && dist > 0) {
        const impulse = (160 - dist) / 160;
        p.vx += (dx / dist) * impulse * 20;
        p.vy += (dy / dist) * impulse * 20;
      }
    });
  });

  // Resize handler
  let resizeTimer;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      buildParticles();
    }, 150);
  });

  // Animation Loop
  const loop = (time) => {
    ctx.clearRect(0, 0, width, height);

    for (let i = 0; i < particles.length; i++) {
      particles[i].update(time);
      particles[i].draw(ctx);
    }

    requestAnimationFrame(loop);
  };

  requestAnimationFrame(loop);
};

// Interactive Liquid Tilt Effect on Cards
const initLiquidTilt = () => {
  const cards = document.querySelectorAll('.glass-card');
  
  cards.forEach((card) => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      
      const centerX = rect.width / 2;
      const centerY = rect.height / 2;
      
      const rotateX = ((y - centerY) / centerY) * -6; // max 6 deg tilt
      const rotateY = ((x - centerX) / centerX) * 6;

      gsap.to(card, {
        rotateX: rotateX,
        rotateY: rotateY,
        transformPerspective: 1000,
        duration: 0.4,
        ease: 'power2.out',
      });
    });

    card.addEventListener('mouseleave', () => {
      gsap.to(card, {
        rotateX: 0,
        rotateY: 0,
        duration: 0.7,
        ease: 'power3.out',
      });
    });
  });
};

// Animated Stats Counters
const initStatsCounter = () => {
  const statNumbers = document.querySelectorAll('.stat-number');

  statNumbers.forEach((stat) => {
    const target = parseInt(stat.getAttribute('data-target'), 10);
    
    ScrollTrigger.create({
      trigger: stat,
      start: 'top 85%',
      onEnter: () => {
        gsap.to(stat, {
          innerText: target,
          duration: 2,
          snap: { innerText: 1 },
          ease: 'power3.out',
        });
      },
      once: true,
    });
  });
};

// Back to Top smooth scroll
const initBackToTop = () => {
  const btn = document.getElementById('back-to-top');
  if (btn) {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      lenis.scrollTo(0, { duration: 1.5 });
    });
  }
};

// Initialize Animations & ScrollTriggers
const init = () => {
  resizeCanvas();
  window.addEventListener('resize', resizeCanvas);

  preloadImages();

  // 1. Hero Pinned Frame Scrub Animation & Zoom Effect
  const heroTimeline = gsap.timeline({
    scrollTrigger: {
      trigger: '.hero-scroll-track',
      start: 'top top',
      end: 'bottom bottom',
      scrub: 0.5,
      onUpdate: (self) => {
        render();
        updateHeroText(self.progress);
      },
    },
  });

  // Scrub frame count
  heroTimeline.to(frameInfo, {
    frame: frameCount - 1,
    snap: 'frame',
    ease: 'none',
  }, 0);

  // Subtle zoom effect on frames canvas
  heroTimeline.to(canvas, {
    scale: 1.15,
    ease: 'none',
  }, 0);

  // 2. Liquid Glass Controlled Section Reveal Animations
  const sections = document.querySelectorAll('.section');

  sections.forEach((section) => {
    const title = section.querySelector('.section-title');
    const tag = section.querySelector('.section-tag');
    const cards = section.querySelectorAll('.glass-card, .skill-pill');

    if (tag) {
      gsap.fromTo(tag, 
        { opacity: 0, x: -30 },
        {
          opacity: 1,
          x: 0,
          duration: 0.7,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: section,
            start: 'top 80%',
          }
        }
      );
    }

    if (title) {
      gsap.fromTo(title, 
        { opacity: 0, y: 40 },
        {
          opacity: 1,
          y: 0,
          duration: 0.8,
          ease: 'power4.out',
          scrollTrigger: {
            trigger: section,
            start: 'top 78%',
          }
        }
      );
    }

    if (cards.length > 0) {
      gsap.fromTo(cards, 
        { opacity: 0, y: 50, scale: 0.96 },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: 0.8,
          stagger: 0.12,
          ease: 'power4.out',
          scrollTrigger: {
            trigger: section,
            start: 'top 75%',
          }
        }
      );
    }
  });

  initParticleText();
  initLiquidTilt();
  initStatsCounter();
  initBackToTop();
  initShaderBackground();

  ScrollTrigger.refresh();
};

// 3. WebGL Mesh Drift Fluid Shader Background (paul-s-gradient)
const initShaderBackground = () => {
  const canvas = document.getElementById('shader-canvas');
  if (!canvas) return;
  const gl = canvas.getContext('webgl', { antialias: false, alpha: true });
  if (!gl) return;

  const VERT = `attribute vec2 a_position;
void main() {
  gl_Position = vec4(a_position, 0.0, 1.0);
}`;

  const FRAG = `#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif

uniform vec3 u_colors[8];
uniform vec4 u_scene;      // resolution.xy, time, colour count
uniform vec4 u_shape;      // scale, intensity, paramA, warp
uniform vec4 u_surface;    // detail, contrast, brightness, saturation
uniform vec4 u_finish;     // hue, vignette, blur, grain
uniform vec4 u_transform;  // seed, rotation, drift, OKLab toggle
uniform vec4 u_space;      // offset.xy, pointer.xy
uniform vec4 u_cursor;

#define u_resolution u_scene.xy
#define u_time u_scene.z
#define u_colorCount u_scene.w
#define u_scale u_shape.x
#define u_intensity u_shape.y
#define u_paramA u_shape.z
#define u_warp u_shape.w
#define u_detail u_surface.x
#define u_contrast u_surface.y
#define u_brightness u_surface.z
#define u_saturation u_surface.w
#define u_hue u_finish.x
#define u_vignette u_finish.y
#define u_blur u_finish.z
#define u_grain u_finish.w
#ifdef GL_FRAGMENT_PRECISION_HIGH
#define u_seed u_transform.x
#else
#define u_seed mod(u_transform.x, 31.0)
#endif
#define u_rotate u_transform.y
#define u_drift u_transform.z
#define u_oklab u_transform.w
#define u_offset u_space.xy
#define u_mouse u_space.zw
#define u_cursorPresence u_cursor.x
#define u_cursorEffect u_cursor.y
#define u_cursorStrength u_cursor.z
#define u_cursorRadius u_cursor.w

float hash21(vec2 p) {
#ifndef GL_FRAGMENT_PRECISION_HIGH
  p = mod(p, 31.0);
#endif
  p = fract(p * vec2(234.34, 435.345));
  p += dot(p, p + 34.23);
  return fract(p.x * p.y);
}

float grainHash(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash21(i), hash21(i + vec2(1.0, 0.0)), u.x),
    mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), u.x),
    u.y);
}

float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 5; i++) {
    v += a * noise(p);
    p = p * 2.03 + vec2(17.0, 9.2);
    a *= 0.5;
  }
  return v;
}

vec3 srgbToLinear(vec3 c) {
  return mix(c / 12.92, pow((c + 0.055) / 1.055, vec3(2.4)),
    step(0.04045, c));
}
vec3 linearToSrgb(vec3 c) {
  return mix(c * 12.92, 1.055 * pow(max(c, vec3(0.0)), vec3(1.0 / 2.4)) - 0.055,
    step(0.0031308, c));
}
vec3 linToOklab(vec3 c) {
  float l = 0.4122214708 * c.r + 0.5363325363 * c.g + 0.0514459929 * c.b;
  float m = 0.2119034982 * c.r + 0.6806995451 * c.g + 0.1073969566 * c.b;
  float s = 0.0883024619 * c.r + 0.2817188376 * c.g + 0.6299787005 * c.b;
  l = pow(max(l, 0.0), 1.0 / 3.0);
  m = pow(max(m, 0.0), 1.0 / 3.0);
  s = pow(max(s, 0.0), 1.0 / 3.0);
  return vec3(
    0.2104542553 * l + 0.7936177850 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.4285922050 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.8086757660 * s);
}
vec3 oklabToLin(vec3 c) {
  float l = c.x + 0.3963377774 * c.y + 0.2158037573 * c.z;
  float m = c.x - 0.1055613458 * c.y - 0.0638541728 * c.z;
  float s = c.x - 0.0894841775 * c.y - 1.2914855480 * c.z;
  l = l * l * l; m = m * m * m; s = s * s * s;
  return vec3(
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s);
}
vec3 mixColour(vec3 a, vec3 b, float t) {
  if (u_oklab > 0.5) {
    vec3 la = linToOklab(srgbToLinear(a));
    vec3 lb = linToOklab(srgbToLinear(b));
    return clamp(linearToSrgb(oklabToLin(mix(la, lb, t))), 0.0, 1.0);
  }
  return mix(a, b, t);
}

vec3 palette(float x) {
  float n = max(u_colorCount - 1.0, 1.0);
  float f = clamp(x, 0.0, 1.0) * n;
  vec3 col = u_colors[0];
  for (int i = 0; i < 7; i++) {
    if (float(i) < n)
      col = mixColour(col, u_colors[i + 1],
        smoothstep(0.0, 1.0, clamp(f - float(i), 0.0, 1.0)));
  }
  return col;
}

vec3 shade(vec2 uv, vec2 p, float t) {
  vec3 acc = u_colors[0] * 0.15;
  float total = 0.15;
  for (int i = 0; i < 8; i++) {
    if (float(i) >= u_colorCount) break;
    float fi = float(i);
    vec2 c = vec2(
      sin(t * (0.21 + fi * 0.071) + fi * 2.4 + u_seed),
      cos(t * (0.17 + fi * 0.093) + fi * 1.7)) * (0.45 + u_intensity * 0.35);
    float w = exp(-dot(p - c, p - c) * 6.0);
    acc += u_colors[i] * w;
    total += w;
  }
  return acc / total;
}

void main() {
  vec2 uv = gl_FragCoord.xy / u_resolution.xy;
  vec2 screenUv = uv;
  vec2 p = (gl_FragCoord.xy - 0.5 * u_resolution.xy)
    / min(u_resolution.x, u_resolution.y);
  float cursorMask = 0.0;

  if (u_cursorPresence > 0.001) {
    vec2 cursor = (0.5 * u_mouse * u_resolution.xy)
      / min(u_resolution.x, u_resolution.y);
    vec2 cursorDelta = p - cursor;
    if (u_cursorEffect < 0.5) {
      p += cursor * u_cursorPresence * u_cursorStrength * 0.55;
    } else {
      float cursorDistance = length(cursorDelta);
      vec2 cursorDirection = cursorDelta / max(cursorDistance, 0.0001);
      cursorMask = u_cursorPresence
        * (1.0 - smoothstep(0.0, u_cursorRadius, cursorDistance));
      if (u_cursorEffect < 1.5) {
        p -= cursorDirection * cursorMask * u_cursorStrength * 0.24;
      } else if (u_cursorEffect < 2.5) {
        float cursorAngle = cursorMask * u_cursorStrength * 2.2;
        float cc = cos(cursorAngle), cs = sin(cursorAngle);
        p = cursor + mat2(cc, -cs, cs, cc) * cursorDelta;
      } else if (u_cursorEffect < 3.5) {
        float ripple = sin(
          cursorDistance / max(u_cursorRadius, 0.001) * 18.0 - u_time * 5.0);
        p -= cursorDirection * ripple * cursorMask * u_cursorStrength * 0.07;
      }
    }
  }

  uv = p * min(u_resolution.x, u_resolution.y) / u_resolution.xy + 0.5;
  p *= u_scale;

  if (abs(u_rotate) > 0.0001) {
    float cr = cos(u_rotate), sr = sin(u_rotate);
    p = mat2(cr, -sr, sr, cr) * p;
  }
  p += u_offset;
  if (u_drift > 0.0001)
    p += u_drift * vec2(sin(u_time * 0.31), cos(u_time * 0.23));

  if (u_warp > 0.0) {
    p += u_warp * (vec2(
      fbm(p * u_detail + u_seed),
      fbm(p * u_detail + vec2(5.2, 1.3))) - 0.5);
  }

  vec3 col = shade(uv, p, u_time);

  if (abs(u_contrast - 1.0) > 0.0001)
    col = (col - 0.5) * u_contrast + 0.5;
  if (abs(u_saturation - 1.0) > 0.0001) {
    float luma = dot(col, vec3(0.299, 0.587, 0.114));
    col = mix(vec3(luma), col, u_saturation);
  }
  if (abs(u_brightness) > 0.0001)
    col += u_brightness;
  if (u_grain > 0.0001)
    col += (grainHash(gl_FragCoord.xy + vec2(u_seed * 17.0, u_seed * 31.0)) - 0.5) * u_grain;

  gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}
`;

  const UNIFORMS = {
    colors: [
      [0, 0, 0],
      [0.1215686, 0.317647, 1.0],
      [0.0, 0.898039, 1.0],
      [0.917647, 0.992156, 1.0],
      [0.917647, 0.992156, 1.0],
      [0.917647, 0.992156, 1.0],
      [0.917647, 0.992156, 1.0],
      [0.917647, 0.992156, 1.0]
    ],
    colorCount: 4,
    scale: 1.26,
    intensity: 0.35,
    paramA: 0.28,
    warp: 0.0,
    detail: 1.824,
    contrast: 1.005,
    brightness: 0.0,
    saturation: 1.0,
    grain: 0.042,
    seed: 1.0,
    rotate: 0.0,
    drift: 0.0,
    cursorEffect: 2.0,
    cursorStrength: 0.65,
    cursorRadius: 0.46,
    oklab: 0.0,
    timeScale: 0.575
  };

  const compile = (type, src) => {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    return s;
  };

  const program = gl.createProgram();
  const vs = compile(gl.VERTEX_SHADER, VERT);
  const fs = compile(gl.FRAGMENT_SHADER, FRAG);
  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.linkProgram(program);
  gl.useProgram(program);

  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([-1, -1, 3, -1, -1, 3]),
    gl.STATIC_DRAW
  );
  const loc = gl.getAttribLocation(program, 'a_position');
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

  const uni = {
    colors: gl.getUniformLocation(program, 'u_colors'),
    scene: gl.getUniformLocation(program, 'u_scene'),
    shape: gl.getUniformLocation(program, 'u_shape'),
    surface: gl.getUniformLocation(program, 'u_surface'),
    finish: gl.getUniformLocation(program, 'u_finish'),
    transform: gl.getUniformLocation(program, 'u_transform'),
    space: gl.getUniformLocation(program, 'u_space'),
    cursor: gl.getUniformLocation(program, 'u_cursor')
  };

  gl.uniform3fv(uni.colors, new Float32Array(UNIFORMS.colors.flat()));
  gl.uniform4f(uni.shape, UNIFORMS.scale, UNIFORMS.intensity, UNIFORMS.paramA, UNIFORMS.warp);
  gl.uniform4f(uni.surface, UNIFORMS.detail, UNIFORMS.contrast, UNIFORMS.brightness, UNIFORMS.saturation);
  gl.uniform4f(uni.finish, 0.0, 0.0, 0.0, UNIFORMS.grain);
  gl.uniform4f(uni.transform, UNIFORMS.seed, UNIFORMS.rotate, UNIFORMS.drift, UNIFORMS.oklab);
  gl.uniform4f(uni.cursor, 0.0, UNIFORMS.cursorEffect, UNIFORMS.cursorStrength, UNIFORMS.cursorRadius);

  let mouseX = 0, mouseY = 0;
  window.addEventListener('mousemove', (e) => {
    mouseX = (e.clientX / window.innerWidth) * 2 - 1;
    mouseY = -( (e.clientY / window.innerHeight) * 2 - 1 );
  });

  const resize = () => {
    const parent = canvas.parentElement || document.body;
    canvas.width = parent.clientWidth || window.innerWidth;
    canvas.height = parent.clientHeight || window.innerHeight;
    gl.viewport(0, 0, canvas.width, canvas.height);
  };
  window.addEventListener('resize', resize);
  resize();

  const start = performance.now();
  const renderLoop = (now) => {
    gl.uniform4f(
      uni.scene,
      canvas.width,
      canvas.height,
      ((now - start) / 1000) * UNIFORMS.timeScale,
      UNIFORMS.colorCount
    );
    gl.uniform4f(uni.space, 0.0, 0.0, mouseX, mouseY);
    gl.uniform4f(uni.cursor, 1.0, UNIFORMS.cursorEffect, UNIFORMS.cursorStrength, UNIFORMS.cursorRadius);

    gl.drawArrays(gl.TRIANGLES, 0, 3);
    requestAnimationFrame(renderLoop);
  };
  requestAnimationFrame(renderLoop);
};

init();

// Header Navbar Scroll Effect & Mobile Drawer Navigation
const initNavbar = () => {
  const navbar = document.getElementById('navbar');
  const navToggle = document.getElementById('nav-toggle');
  const mobileNav = document.getElementById('mobile-nav');
  const mobileNavLinks = document.querySelectorAll('.mobile-nav-link');

  if (navToggle && mobileNav) {
    navToggle.addEventListener('click', () => {
      navToggle.classList.toggle('open');
      mobileNav.classList.toggle('open');
      document.body.style.overflow = mobileNav.classList.contains('open') ? 'hidden' : '';
    });

    mobileNavLinks.forEach(link => {
      link.addEventListener('click', (e) => {
        navToggle.classList.remove('open');
        mobileNav.classList.remove('open');
        document.body.style.overflow = '';

        const targetId = link.getAttribute('href');
        if (targetId && targetId.startsWith('#')) {
          const targetEl = document.querySelector(targetId);
          if (targetEl && lenis) {
            e.preventDefault();
            lenis.scrollTo(targetEl, { offset: -60 });
          }
        }
      });
    });
  }

  window.addEventListener('scroll', () => {
    if (navbar) {
      if (window.scrollY > 40) {
        navbar.classList.add('scrolled');
      } else {
        navbar.classList.remove('scrolled');
      }
    }
  }, { passive: true });
};

initNavbar();

