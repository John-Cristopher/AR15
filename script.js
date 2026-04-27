document.addEventListener("DOMContentLoaded", () => {
  // Constants for reusability
  const MOBILE_BREAKPOINT = 768;
  const SMOOTH_BEHAVIOR = "smooth";

  // Utility function for classes
  const toggleClasses = (el, classes) => classes.forEach(c => el.classList.toggle(c));
  const removeClasses = (el, classes) => classes.forEach(c => el.classList.remove(c));
  const addClasses = (el, classes) => classes.forEach(c => el.classList.add(c));

  const menuToggle = document.getElementById("menu-toggle");
  const navMenu = document.getElementById("nav-menu");
  const menuIcon = document.getElementById("menu-icon");

  // --- Lógica de Tema (Light/Dark) ---
  const themeToggle = document.getElementById("theme-toggle");
  const body = document.body;

  const updateThemeIcons = (isLight) => {
    const sunIcon = themeToggle.querySelector(".sun-icon");
    const moonIcon = themeToggle.querySelector(".moon-icon");
    if (isLight) {
      sunIcon.classList.add("hidden");
      moonIcon.classList.remove("hidden");
    } else {
      sunIcon.classList.remove("hidden");
      moonIcon.classList.add("hidden");
    }
  };

  themeToggle.addEventListener("click", () => {
    const isLight = body.classList.toggle("light-mode");
    localStorage.setItem("theme", isLight ? "light" : "dark");
    updateThemeIcons(isLight);
  });

  // Verifica preferência salva
  if (localStorage.getItem("theme") === "light") {
    body.classList.add("light-mode");
    updateThemeIcons(true);
  }


  menuToggle.addEventListener("click", () => {
    // Alterna a visibilidade do menu
    navMenu.classList.toggle("hidden");
    navMenu.classList.toggle("flex");

    // Efeito visual no ícone (opcional: rotação)
    menuIcon.classList.toggle("rotate-45");
  });

  // Closes the menu ao clicar em um link (melhor UX no mobile)
  const navLinks = navMenu.querySelectorAll("a");
  navLinks.forEach((link) => {
    link.addEventListener("click", () => {
      if (window.innerWidth < MOBILE_BREAKPOINT) {
        removeClasses(navMenu, ["flex"]);
        addClasses(navMenu, ["hidden"]);
      }
    });
  });

  // Dropdown mobile
  const dropdownButton = navMenu.querySelector("li.relative button");
  const dropdownMenu = navMenu.querySelector("li.relative ul");

  if (dropdownButton) {
    dropdownButton.addEventListener("click", (e) => {
      e.preventDefault();
      if (window.innerWidth < MOBILE_BREAKPOINT) {
        dropdownMenu.classList.toggle("show");
        dropdownButton.classList.toggle("active");
      }
    });

    // Fecha dropdown ao clicar em um item
    const dropdownItems = dropdownMenu.querySelectorAll("a");
    dropdownItems.forEach((item) => {
      item.addEventListener("click", () => {
        if (window.innerWidth < MOBILE_BREAKPOINT) {
          removeClasses(dropdownMenu, ["show"]);
          removeClasses(dropdownButton, ["active"]);
          removeClasses(navMenu, ["flex"]);
          addClasses(navMenu, ["hidden"]);
        }
      });
    });
  }

  // Lógica do Carrossel
  const carousel = document.getElementById("carousel");
  const btnPrev = document.getElementById("prev");
  const btnNext = document.getElementById("next");
  let slideInterval;

  if (carousel) {
    const startAutoSlide = () => {
      slideInterval = setInterval(() => {
        if (
          carousel.scrollLeft + carousel.offsetWidth >=
          carousel.scrollWidth - 10
        ) {
          carousel.scrollTo({ left: 0, behavior: SMOOTH_BEHAVIOR });
        } else {
          carousel.scrollBy({ left: 400, behavior: SMOOTH_BEHAVIOR });
        }
      }, 3000);
    };

    startAutoSlide();

    // Pausa no hover
    carousel.addEventListener("mouseenter", () => clearInterval(slideInterval));
    carousel.addEventListener("mouseleave", startAutoSlide);

    btnNext.addEventListener("click", () =>
      carousel.scrollBy({ left: 400, behavior: SMOOTH_BEHAVIOR }),
    );
    btnPrev.addEventListener("click", () => {
      carousel.scrollLeft -= carousel.offsetWidth / 2;
    });
  }

  // Animação de Contagem das Estatísticas
  const stats = document.querySelectorAll(".count-up");
  const animateStats = (entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        const target = parseInt(entry.target.getAttribute("data-target"));
        let current = 0;
        const increment = target / 50;
        const timer = setInterval(() => {
          current += increment;
          if (current >= target) {
            entry.target.innerText = target + (target === 35 ? "M+" : "");
            clearInterval(timer);
          } else {
            entry.target.innerText = Math.floor(current);
          }
        }, 30);
        observer.unobserve(entry.target);
      }
    });
  };

  const statsObserver = new IntersectionObserver(animateStats, {
    threshold: 0.5,
  });
  stats.forEach((s) => statsObserver.observe(s));

  // Lógica da Barra de Progresso da Timeline
  const timelineWrapper = document.getElementById("timeline-wrapper");
  const timelineProgress = document.getElementById("timeline-progress");
  const timelineDot = document.getElementById("timeline-dot");
  const timelineItems = document.querySelectorAll(".timeline-item");
  const timelineItemsContainer = timelineWrapper ? timelineWrapper.querySelector(".space-y-16") : null;

  if (timelineWrapper && timelineProgress && timelineDot && timelineItems.length > 0 && timelineItemsContainer) {
    const handleTimelineScroll = () => {
      const wrapperRect = timelineWrapper.getBoundingClientRect();
      const windowHeight = window.innerHeight;

      // Define o ponto de ativação (quando o topo da timeline chega a 70% da altura da tela)
      const startTrigger = windowHeight * 0.5;
      const totalScrollableHeight = wrapperRect.height;

      // Calcula o progresso (0 a 1)
      let progress = (startTrigger - wrapperRect.top) / totalScrollableHeight;
      progress = Math.max(0, Math.min(1, progress));

      // Aplica os estilos
      timelineProgress.style.height = `${progress * 100}%`;
      timelineDot.style.top = `${progress * 100}%`;
      timelineDot.style.opacity = progress > 0 ? "1" : "0";

      // Obtém a posição atual em pixels da bolinha em relação ao topo do timelineWrapper
      // timelineDot.offsetTop já retorna o valor em pixels relativo ao seu offsetParent (timelineWrapper)
      const dotCurrentPixelTop = timelineDot.offsetTop;

      timelineItems.forEach((item) => {
        // Calcula as posições superior e inferior do item em pixels, relativas ao topo do timelineWrapper
        // item.offsetTop é relativo ao seu pai direto (.space-y-16)
        // Precisamos adicionar o offsetTop do container .space-y-16 em relação ao timelineWrapper
        const itemAbsoluteTopInWrapper = timelineItemsContainer.offsetTop + item.offsetTop;
        const itemAbsoluteBottomInWrapper = timelineItemsContainer.offsetTop + item.offsetTop + item.offsetHeight;

        // Define uma zona de ativação para a bolinha dentro de cada item.
        // Por exemplo, ativamos o item quando a bolinha está entre 30% e 70% da altura do item.
        const activationStart = itemAbsoluteTopInWrapper + (item.offsetHeight * 0.3);
        const activationEnd = itemAbsoluteTopInWrapper + (item.offsetHeight * 0.7);

        if (dotCurrentPixelTop >= activationStart && dotCurrentPixelTop < activationEnd) {
          item.classList.add("active");
        } else {
          item.classList.remove("active");
        }
      });
    };

    window.addEventListener("scroll", handleTimelineScroll);
    handleTimelineScroll(); // Chamada inicial para caso já esteja na seção
  }

  // --- Efeito Parallax Suave no Hero ---
  const heroVideo = document.querySelector("section video");
  if (heroVideo) {
    window.addEventListener("scroll", () => {
      const scrollValue = window.scrollY;
      if (scrollValue < window.innerHeight) {
        heroVideo.style.transform = `translateY(${scrollValue * 0.4}px) scale(1.1)`;
      }
    }, { passive: true });
  }

  // Lógica para o Carrossel Infinito de Características (CSS-based)
  const featuresTrack = document.getElementById("features-track");
  if (featuresTrack) {
    // Duplica o conteúdo para que a animação CSS seja contínua e sem saltos
    featuresTrack.innerHTML += featuresTrack.innerHTML;
  }

  lucide.createIcons();
});
