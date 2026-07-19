"use client";

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { ChevronDown, ChevronUp, Cpu, Layers, Activity, Scan, CalendarRange, Clock, MapPin, Sparkles, Star, CheckCircle2, ArrowRight, ShieldCheck, Zap, Check, ExternalLink } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

// EXACT IMAGE URLS
const HERO_IMAGE = 'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20260624_113640_ccf3cf97-d447-425b-a134-d7b09fc743fc.png&w=1280&q=85';

const SECTION2_IMAGE = 'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20260624_114219_414dfe80-f15c-4e25-bf52-b13721f4bd88.png&w=1280&q=85';

const SECTION3_IMG1 = 'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20260624_115253_c19ab167-8dd5-48b4-967d-b9f0d9d6e8fb.png&w=1280&q=85';

const SECTION3_IMG2 = 'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20260624_115237_fc519057-6e87-4abf-999a-9610b8b085b4.png&w=1280&q=85';

const SECTION3_BG = 'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20260624_114355_752ba9e6-0942-4abb-9047-5d9bb16632e9.png&w=1280&q=85';

// DATA CONSTANTS
const featureBars = ['Advanced Dentistry', 'High Quality Equipment', 'Friendly Staff'];

const servicesData = [
  { name: 'Dental\nVeneers', num: '01' },
  { name: 'Dental\nCrowns', num: '02' },
  { name: 'Teeth\nWhitening', num: '03' },
  { name: 'Dental\nImplants', num: null },
];

const navLinks = [
  { label: 'Home', target: 'home' as const },
  { label: 'Services', target: 'services' as const },
  { label: 'About Us', target: 'about' as const },
  { label: 'Contact Us', target: 'contact' as const },
];

// HOOKS
interface MaskPosition {
  x: number;
  y: number;
  sw: number;
  sh: number;
}

function useMaskPositions(
  sectionEl: HTMLElement | null,
  cardsRef: React.RefObject<(HTMLElement | null)[]>
) {
  const [positions, setPositions] = useState<MaskPosition[]>([]);

  const updatePositions = useCallback(() => {
    if (!sectionEl) return;

    const sectionRect = sectionEl.getBoundingClientRect();
    const cards = cardsRef.current || [];

    const newPositions = cards.map((card) => {
      if (!card) {
        return { x: 0, y: 0, sw: sectionRect.width || 1, sh: sectionRect.height || 1 };
      }
      const cardRect = card.getBoundingClientRect();
      return {
        x: cardRect.left - sectionRect.left,
        y: cardRect.top - sectionRect.top,
        sw: sectionRect.width || 1,
        sh: sectionRect.height || 1,
      };
    });

    setPositions(newPositions);
  }, [sectionEl, cardsRef]);

  useEffect(() => {
    if (!sectionEl) return;

    updatePositions();

    const observer = new ResizeObserver(() => {
      updatePositions();
    });
    observer.observe(sectionEl);

    window.addEventListener('resize', updatePositions);

    return () => {
      observer.disconnect();
      window.removeEventListener('resize', updatePositions);
    };
  }, [sectionEl, updatePositions]);

  return positions;
}

function useImageWidth(bgImage: string, sectionEl: HTMLElement | null) {
  const [imageWidth, setImageWidth] = useState(0);

  useEffect(() => {
    let active = true;
    if (!sectionEl || !bgImage) return;

    const calculateWidth = () => {
      const rect = sectionEl.getBoundingClientRect();
      const sectionHeight = rect.height || 1;
      const img = new Image();
      img.src = bgImage;
      img.onload = () => {
        if (active && img.naturalHeight > 0) {
          const renderWidth = img.naturalWidth * (sectionHeight / img.naturalHeight);
          setImageWidth(renderWidth);
        }
      };
    };

    calculateWidth();

    const observer = new ResizeObserver(() => {
      calculateWidth();
    });
    observer.observe(sectionEl);

    window.addEventListener('resize', calculateWidth);

    return () => {
      active = false;
      observer.disconnect();
      window.removeEventListener('resize', calculateWidth);
    };
  }, [bgImage, sectionEl]);

  return imageWidth;
}

function useIsMobile() {
  const [isMobile, setIsMobile] = useState(() => {
    if (typeof window !== 'undefined') {
      return window.matchMedia('(max-width: 767px)').matches;
    }
    return false;
  });

  useEffect(() => {
    const media = window.matchMedia('(max-width: 767px)');

    const listener = (e: MediaQueryListEvent) => {
      setIsMobile(e.matches);
    };

    media.addEventListener('change', listener);
    return () => {
      media.removeEventListener('change', listener);
    };
  }, []);

  return isMobile;
}

function useStaggeredReveal(count: number, threshold = 0.15) {
  const containerRef = useRef<HTMLElement | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold }
    );

    observer.observe(container);

    return () => {
      observer.disconnect();
    };
  }, [threshold]);

  const getAnimStyle = (index: number): React.CSSProperties => {
    const delay = index * 120;
    return {
      opacity: visible ? 1 : 0,
      transform: visible ? 'translateY(0)' : 'translateY(24px)',
      transition: `opacity 0.6s cubic-bezier(0.16, 1, 0.3, 1) ${delay}ms, transform 0.6s cubic-bezier(0.16, 1, 0.3, 1) ${delay}ms`,
    };
  };

  return { containerRef, getAnimStyle, visible };
}

// MASKED CARD COMPONENT
interface MaskedCardProps {
  bgImage: string;
  position?: MaskPosition;
  imageWidth: number;
  focalX: number;
  className?: string;
  children?: React.ReactNode;
  cardRef?: (el: HTMLDivElement | null) => void;
  style?: React.CSSProperties;
  id?: string;
}

const MaskedCard: React.FC<MaskedCardProps> = ({
  bgImage,
  position,
  imageWidth,
  focalX,
  className = '',
  children,
  cardRef,
  style = {},
  id,
}) => {
  const finalStyle: React.CSSProperties = { ...style };

  if (position) {
    const overflow = imageWidth > position.sw ? imageWidth - position.sw : 0;
    const focalOffset = overflow * focalX;

    finalStyle.backgroundImage = `url(${bgImage})`;
    finalStyle.backgroundSize = `auto ${position.sh}px`;
    finalStyle.backgroundPosition = `-${position.x + focalOffset}px -${position.y}px`;
    finalStyle.backgroundRepeat = 'no-repeat';
  }

  return (
    <div
      id={id}
      ref={cardRef}
      className={className}
      style={finalStyle}
    >
      {children}
    </div>
  );
};

// SPLASH SCREEN
interface SplashScreenProps {
  onComplete: () => void;
}

const SplashScreen: React.FC<SplashScreenProps> = ({ onComplete }) => {
  const [count, setCount] = useState(0);
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    let startTimestamp: number | null = null;
    const duration = 2000;

    const step = (timestamp: number) => {
      if (!startTimestamp) startTimestamp = timestamp;
      const progress = timestamp - startTimestamp;
      const percentage = Math.min(Math.floor((progress / duration) * 100), 100);
      setCount(percentage);

      if (progress < duration) {
        requestAnimationFrame(step);
      } else {
        setCount(100);
        const exitTimeout = setTimeout(() => {
          setExiting(true);
          const completeTimeout = setTimeout(() => {
            onComplete();
          }, 700);
          return () => clearTimeout(completeTimeout);
        }, 200);
        return () => clearTimeout(exitTimeout);
      }
    };

    requestAnimationFrame(step);
  }, [onComplete]);

  return (
    <div
      id="splash-screen"
      className={`fixed inset-0 bg-white z-[100] flex items-end justify-start transition-opacity duration-700 ${
        exiting ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      <div className="text-7xl md:text-9xl font-bold tabular-nums p-6 md:p-10 leading-none text-black">
        {count}
      </div>
    </div>
  );
};

// NAVBAR COMPONENT
interface NavbarProps {
  onMenuOpenChange: (open: boolean) => void;
  menuOpen: boolean;
  onBookClick: () => void;
  currentPage: 'home' | 'services' | 'about' | 'contact';
  onPageChange: (page: 'home' | 'services' | 'about' | 'contact') => void;
}

const Navbar: React.FC<NavbarProps> = ({
  onMenuOpenChange,
  menuOpen,
  onBookClick,
  currentPage,
  onPageChange,
}) => {
  const handleClick = (targetId: 'home' | 'services' | 'about' | 'contact') => {
    onMenuOpenChange(false);
    onPageChange(targetId);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <>
      <nav
        id="navbar"
        className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-4 md:px-10 py-3 md:py-4 bg-white/80 backdrop-blur-md border-b border-neutral-100 select-none"
      >
        {/* Logo (left side) */}
        <div
          className="flex flex-col cursor-pointer select-none"
          id="nav-logo"
          onClick={() => handleClick('home')}
        >
          <span className="text-xl md:text-2xl font-extrabold uppercase tracking-tight leading-none text-black">
            Dental
          </span>
          <span className="text-xl md:text-2xl font-extrabold uppercase tracking-tight leading-none text-black -mt-1.5 md:-mt-2">
            Health
          </span>
          <span className="text-[8px] md:text-[9px] font-medium leading-none mt-1.5 md:mt-2 text-black tracking-wide uppercase">
            quality healthcare
          </span>
        </div>

        {/* Desktop nav links (centered on desktop) */}
        <div className="hidden md:flex items-center gap-8" id="desktop-links">
          {navLinks.map((link) => (
            <button
              key={link.target}
              onClick={() => handleClick(link.target)}
              className={`text-sm font-bold tracking-wide transition-all duration-300 relative py-1 cursor-pointer ${
                currentPage === link.target
                  ? 'text-black'
                  : 'text-neutral-400 hover:text-black'
              }`}
            >
              {link.label}
              {currentPage === link.target && (
                <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-black rounded-full" />
              )}
            </button>
          ))}
        </div>

        {/* Desktop Call To Actions */}
        <div className="hidden md:flex items-center gap-4" id="desktop-nav">
          <button
            id="nav-contact-direct"
            onClick={() => handleClick('contact')}
            className="text-xs font-bold text-neutral-500 hover:text-black transition-colors"
          >
            +1 (212) 555-0190
          </button>
          <button
            id="nav-menu-btn"
            onClick={onBookClick}
            className="px-5 py-2.5 bg-black rounded-full text-xs font-bold text-white hover:bg-neutral-800 transition-all duration-300 shadow-md active:scale-95"
          >
            Book Slot
          </button>
        </div>

        {/* Mobile hamburger (visible only on mobile with md:hidden) */}
        <button
          id="hamburger-btn"
          className="w-10 h-10 flex items-center justify-center relative md:hidden focus:outline-none z-50"
          onClick={() => onMenuOpenChange(!menuOpen)}
          aria-label="Toggle menu"
        >
          <span
            className={`absolute h-0.5 w-6 bg-black rounded-full transition-all duration-300 ease-[cubic-bezier(0.76,0,0.24,1)] ${
              menuOpen ? 'rotate-45 translate-y-0' : '-translate-y-2'
            }`}
          />
          <span
            className={`absolute h-0.5 w-6 bg-black rounded-full transition-all duration-300 ease-[cubic-bezier(0.76,0,0.24,1)] ${
              menuOpen ? 'opacity-0 scale-x-0' : 'opacity-100 scale-x-100'
            }`}
          />
          <span
            className={`absolute h-0.5 w-6 bg-black rounded-full transition-all duration-300 ease-[cubic-bezier(0.76,0,0.24,1)] ${
              menuOpen ? '-rotate-45 translate-y-0' : 'translate-y-2'
            }`}
          />
        </button>
      </nav>

      {/* Mobile menu overlay */}
      <div
        id="mobile-menu-overlay"
        className={`fixed inset-0 z-40 transition-all duration-500 ${
          menuOpen ? 'pointer-events-auto' : 'pointer-events-none'
        }`}
      >
        {/* Backdrop */}
        <div
          className={`absolute inset-0 bg-black/20 backdrop-blur-sm transition-opacity duration-500 ${
            menuOpen ? 'opacity-100' : 'opacity-0'
          }`}
          onClick={() => onMenuOpenChange(false)}
        />

        {/* Panel */}
        <div
          className={`absolute top-0 right-0 h-full w-[85%] max-w-sm bg-white shadow-2xl transition-transform duration-500 ease-[cubic-bezier(0.76,0,0.24,1)] ${
            menuOpen ? 'translate-x-0' : 'translate-x-full'
          }`}
        >
          <div className="flex flex-col justify-center h-full px-8 gap-4">
            {navLinks.map((link, i) => (
              <button
                key={link.label}
                id={`nav-link-${link.target}`}
                onClick={() => handleClick(link.target)}
                className={`text-left text-4xl font-extrabold text-black hover:text-neutral-500 transition-all duration-500 ease-[cubic-bezier(0.76,0,0.24,1)] ${
                  currentPage === link.target ? 'opacity-100 border-l-4 border-black pl-3' : 'opacity-80'
                } ${
                  menuOpen ? 'opacity-100 translate-x-0' : 'opacity-0 translate-x-8'
                }`}
                style={{ transitionDelay: `${100 + i * 60}ms` }}
              >
                {link.label}
              </button>
            ))}

            {/* Bottom section */}
            <div
              id="mobile-menu-footer"
              className={`mt-8 pt-8 border-t border-neutral-200 transition-all duration-500 ease-[cubic-bezier(0.76,0,0.24,1)] ${
                menuOpen ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
              }`}
              style={{ transitionDelay: '450ms' }}
            >
              <p className="text-xs font-bold text-neutral-400 uppercase tracking-widest mb-2">
                Emergency Hotline
              </p>
              <p className="text-lg font-bold text-black mb-4">
                +1 (212) 555-0190
              </p>
              <button
                id="mobile-menu-book-btn"
                onClick={() => {
                  onMenuOpenChange(false);
                  onBookClick();
                }}
                className="w-full px-6 py-4 bg-black rounded-full text-white text-xs font-bold hover:bg-neutral-800 transition-colors duration-200"
              >
                Book Appointment
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

// SERVICES PAGE
const ServicesPage: React.FC<{
  onBookService: (serviceName: string) => void;
  triggerToast: (msg: string) => void;
}> = ({ onBookService, triggerToast }) => {
  const [selectedService, setSelectedService] = useState(0);
  const [userGoal, setUserGoal] = useState<string>('all');
  const [activeTab, setActiveTab] = useState<'details' | 'process' | 'tech'>('details');

  const servicesList = [
    {
      id: 'veneers',
      name: 'Porcelain Veneers',
      category: 'aesthetic',
      description: 'Ultra-thin, custom-crafted dental veneers that mask imperfections, close gaps, and restore flawless color and symmetry.',
      time: '2-3 Sessions',
      longevity: '10-15 Years',
      success: '99.8%',
      details: 'Our hand-stacked porcelain veneers are fabricated by master ceramists in New York, custom-designed to match your natural facial symmetry and light reflection.',
      price: '$1,200 - $2,500 per tooth',
      image: 'https://images.unsplash.com/photo-1507652313519-d4e9174996dd?auto=format&fit=crop&w=1000&q=80',
      specs: [
        'Custom hand-layered feldspathic porcelain',
        'Minimal-prep options for preservation of enamel',
        'Custom light diffusion matching natural teeth',
        'Stain-resistant glazed surface coating'
      ],
      techUsed: '3D Smile Design Mockup & Custom NY Laboratory Crafting',
      stepByStep: '1. Aesthetic consultation -> 2. Digital mock-up and preview -> 3. Micro-enamel preparation -> 4. Custom bonding placement.'
    },
    {
      id: 'implants',
      name: 'Advanced Dental Implants',
      category: 'surgical',
      description: 'Biological, computer-guided titanium or zirconia implants that permanently anchor to the jaw, restoring complete bite force and natural speech.',
      time: '3-4 Sessions',
      longevity: 'Lifetime',
      success: '99.4%',
      details: 'Using 3D CBCT scans, we perform virtual surgery guides for microscopic precision, ensuring minimal post-operative discomfort and maximum long-term integration.',
      price: '$3,000 - $5,000 per implant',
      image: 'https://images.unsplash.com/photo-1579684389782-64d84b5e901a?auto=format&fit=crop&w=1000&q=80',
      specs: [
        'Titanium or Bio-compatible Zirconia screw posts',
        'Guided surgical template with micro-millimeter precision',
        'Plasma-rich growth factors for accelerated osseointegration',
        'Hand-finished custom zirconia custom crowns'
      ],
      techUsed: 'CBCT 3D Radiograph & Computer-Guided Navigation Surgery',
      stepByStep: '1. Volumetric bone scan -> 2. Guided digital planning -> 3. Micro-placement under local anesthetic -> 4. Final ceramic crown attachment.'
    },
    {
      id: 'whitening',
      name: 'Laser Teeth Whitening',
      category: 'aesthetic',
      description: 'Medical-grade hydrogen peroxide gel activated by precise laser wavelengths to lift deep enamel stains up to 8 shades in a single visit.',
      time: '1 Session (60 mins)',
      longevity: '2-3 Years',
      success: '100%',
      details: 'Includes a custom post-treatment remineralization protocol that eliminates sensitivity, ensuring a comfortable, vibrant result.',
      price: '$450 - $800 total',
      image: 'https://images.unsplash.com/photo-1588776814546-1ffcf47267a5?auto=format&fit=crop&w=1000&q=80',
      specs: [
        'Exclusive premium photodynamic hydrogen peroxide gel',
        'Narrow-band cooling blue laser activation',
        'Remineralizing ACP enamel shield therapy',
        'Take-home custom tray kit for maintenance'
      ],
      techUsed: 'Advanced Laser Whitening Activation & Enamel ACP Coating',
      stepByStep: '1. Lips and gums barrier isolation -> 2. Precise gel painting -> 3. Three 15-minute laser exposure cycles -> 4. Enamel seal application.'
    },
    {
      id: 'crowns',
      name: 'Same-Day Dental Crowns',
      category: 'restorative',
      description: 'Precision milled caps designed to encase and protect structurally compromised teeth, customized for exact color integration.',
      time: '1-2 Sessions',
      longevity: '15+ Years',
      success: '99.1%',
      details: 'Using digital intraoral scanners, we create a 3D model of your tooth, eliminating messy silicone impressions and providing a flawless margin fit.',
      price: '$1,100 - $2,200 per tooth',
      image: 'https://images.unsplash.com/photo-1629909613654-28e377c37b09?auto=format&fit=crop&w=1000&q=80',
      specs: [
        'Digital intraoral high-speed scanning',
        'Precision zirconia or lithium disilicate blocks',
        'Sub-micron computer-milled crown border seal',
        'Glazed hand-polishing and immediate bonding'
      ],
      techUsed: 'CAD/CAM Intraoral Scanning & High-Speed Milling Unit',
      stepByStep: '1. Scanner visual capture -> 2. Virtual model crafting -> 3. Diamond-bur automated milling -> 4. High-strength cementation.'
    },
    {
      id: 'orthodontics',
      name: 'Clear Aligner Therapy',
      category: 'surgical',
      description: 'Virtually invisible orthodontic alignment tailored with custom-designed clear aligners, comfortable and non-disruptive.',
      time: '6-12 Months',
      longevity: 'Permanent',
      success: '98.7%',
      details: 'A sequence of custom-milled BPA-free clear trays gradually shifts your teeth into the optimal aesthetic and functional position.',
      price: '$3,500 - $6,500 full course',
      image: 'https://images.unsplash.com/photo-1598256989800-fe5f95da9787?auto=format&fit=crop&w=1000&q=80',
      specs: [
        'Ultra-clear medical-grade polyurethane material',
        'SmartForce predictive movement optimization',
        'Digital smile path sequence preview',
        'Removable structure for simple dental hygiene'
      ],
      techUsed: 'Digital Alignment Simulation & Custom Thermoformed Trays',
      stepByStep: '1. 3D digital dental impression -> 2. Path projection modeling -> 3. Sequential clear tray delivery -> 4. Active progress tracking.'
    }
  ];

  // Goals matched to treatments for helper widget
  const goalsList = [
    {
      id: 'stain',
      text: 'Brighten Deep Stains',
      matchIdx: 2,
      serviceName: 'Laser Teeth Whitening',
      description: 'Quickly remove years of coffee, tea, and tobacco stains in a single 60-minute therapeutic session.'
    },
    {
      id: 'asymmetry',
      text: 'Fix Chips & Gaps',
      matchIdx: 0,
      serviceName: 'Porcelain Veneers',
      description: 'Transform chipped, short, or gapped teeth with natural-looking, ultra-thin New York porcelain veneers.'
    },
    {
      id: 'missing',
      text: 'Restore Missing Teeth',
      matchIdx: 1,
      serviceName: 'Advanced Dental Implants',
      description: 'Achieve lifetime dental health and perfect bite force with titanium/zirconia bio-compatible implants.'
    },
    {
      id: 'broken',
      text: 'Protect Broken Teeth',
      matchIdx: 3,
      serviceName: 'Same-Day Dental Crowns',
      description: 'Reinforce cracked or decaying teeth instantly using state-of-the-art CAD/CAM same-day crown milling.'
    },
    {
      id: 'spacing',
      text: 'Straighten My Smile',
      matchIdx: 4,
      serviceName: 'Clear Aligner Therapy',
      description: 'Correct overcrowding or spacing issues discreetly using sequential ultra-clear thermoformed trays.'
    }
  ];

  const activeSvc = servicesList[selectedService];

  const handleSelectService = (idx: number) => {
    setSelectedService(idx);
    triggerToast(`Viewing details for ${servicesList[idx].name}`);
  };

  const handleGoalSelect = (goal: typeof goalsList[0]) => {
    setSelectedService(goal.matchIdx);
    setUserGoal(goal.id);
    triggerToast(`Matched! Perfect recommendation: ${goal.serviceName}`);
    
    // Smooth scroll to spotlight
    const element = document.getElementById('clinical-spotlight');
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  return (
    <div className="min-h-screen bg-neutral-50 text-black pt-28 px-4 md:px-10 pb-20 flex flex-col gap-12 select-none">
      
      {/* HEADER SECTION */}
      <div className="max-w-5xl mx-auto w-full flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-neutral-200 pb-8">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-neutral-500 block mb-2">Our Clinical Offerings</span>
          <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight leading-none text-black">
            STUDIO<br />DENTAL CARE
          </h1>
          <p className="text-base text-neutral-600 mt-4 max-w-lg leading-relaxed">
            We combine high-resolution digital engineering with meticulous aesthetic artistry to deliver clinical results of peerless longevity and premium biological beauty.
          </p>
        </div>

        {/* Micro statistics */}
        <div className="flex gap-4 md:gap-8 bg-white border border-neutral-200 p-4 rounded-2xl shadow-sm">
          <div>
            <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider block">Lab Sourcing</span>
            <span className="text-sm font-extrabold text-black block mt-1">100% NY Hand-Stacked</span>
          </div>
          <div className="w-px bg-neutral-200" />
          <div>
            <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider block">Compliance</span>
            <span className="text-sm font-extrabold text-black block mt-1">ADA & FDA Approved</span>
          </div>
          <div className="w-px bg-neutral-200" />
          <div>
            <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider block">Diagnostics</span>
            <span className="text-sm font-extrabold text-black block mt-1">High-Definition 3D</span>
          </div>
        </div>
      </div>

      {/* INTERACTIVE RECOMMENDATION MATRIX / GOALS WIDGET */}
      <div className="max-w-5xl mx-auto w-full bg-stone-900 text-white rounded-3xl p-6 md:p-8 relative overflow-hidden shadow-xl">
        <div className="absolute right-0 top-0 w-80 h-80 bg-neutral-800/20 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10">
          <div className="flex items-center gap-2 mb-4">
            <span className="bg-neutral-800 text-neutral-300 text-[10px] uppercase font-bold tracking-widest px-3 py-1 rounded-full border border-neutral-700/50">
              SMART RECOMMENDATION ENGINE
            </span>
          </div>
          <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight">What is your primary smile goal today?</h2>
          <p className="text-neutral-400 text-xs md:text-sm mt-1 max-w-xl">
            Select your primary concern below to view the scientifically matched therapeutic solution, clinical details, and associated treatment imagery instantly.
          </p>

          <div className="grid grid-cols-2 md:grid-cols-5 gap-3 mt-6">
            {goalsList.map((goal) => {
              const isSelected = userGoal === goal.id;
              return (
                <button
                  key={goal.id}
                  onClick={() => handleGoalSelect(goal)}
                  className={`p-4 rounded-xl text-left border transition-all duration-300 flex flex-col justify-between min-h-[110px] ${
                    isSelected
                      ? 'bg-white text-black border-white shadow-lg scale-[1.02]'
                      : 'bg-neutral-800/40 border-neutral-800 hover:border-neutral-700 hover:bg-neutral-800/80 text-white'
                  }`}
                >
                  <div className="flex justify-between items-start w-full">
                    <span className={`w-2 h-2 rounded-full ${isSelected ? 'bg-black' : 'bg-neutral-600'}`} />
                    <Sparkles className={`w-4 h-4 ${isSelected ? 'text-black' : 'text-neutral-500'}`} />
                  </div>
                  <div className="mt-4">
                    <span className="text-xs font-bold block leading-tight">{goal.text}</span>
                  </div>
                </button>
              );
            })}
          </div>

          <AnimatePresence mode="wait">
            {userGoal !== 'all' && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="mt-6 p-4 bg-white/5 border border-white/10 rounded-2xl flex flex-col md:flex-row justify-between items-start md:items-center gap-4"
              >
                <div>
                  <span className="text-[10px] text-neutral-400 font-bold uppercase tracking-wider">Clinical Resolution Matched</span>
                  <div className="flex items-center gap-2 mt-1">
                    <h4 className="text-base font-bold text-white">{goalsList.find(g => g.id === userGoal)?.serviceName}</h4>
                    <span className="text-xs bg-emerald-500/20 text-emerald-300 px-2 py-0.5 rounded-full font-mono">
                      High Success
                    </span>
                  </div>
                  <p className="text-xs text-neutral-300 mt-1 max-w-2xl">
                    {goalsList.find(g => g.id === userGoal)?.description}
                  </p>
                </div>
                <div className="flex gap-2 w-full md:w-auto shrink-0">
                  <button
                    onClick={() => {
                      setUserGoal('all');
                      triggerToast('Filters reset. Viewing all available clinic specs.');
                    }}
                    className="px-4 py-2 border border-white/10 hover:border-white/20 text-neutral-300 hover:text-white rounded-lg text-xs transition-colors"
                  >
                    Clear Match
                  </button>
                  <a
                    href="#clinical-spotlight"
                    className="px-4 py-2 bg-white text-black hover:bg-neutral-200 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-colors"
                  >
                    Examine Specs
                    <ArrowRight className="w-3.5 h-3.5" />
                  </a>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* CORE EXPERIENCE GRID: SIDEBAR LIST AND SPOTLIGHT VIEW */}
      <div id="clinical-spotlight" className="max-w-5xl mx-auto w-full grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left column: List of clinical services with tiny photo previews */}
        <div className="lg:col-span-4 flex flex-col gap-3">
          <span className="text-xs font-bold text-neutral-400 uppercase tracking-widest px-1">CLINIC SPEC DIRECTORY</span>
          {servicesList.map((svc, idx) => {
            const isSelected = selectedService === idx;
            return (
              <div
                key={svc.id}
                onClick={() => handleSelectService(idx)}
                className={`group p-4 rounded-2xl cursor-pointer border transition-all duration-300 flex items-center gap-4 ${
                  isSelected
                    ? 'bg-black border-black text-white shadow-lg translate-x-1'
                    : 'bg-white border-neutral-200 hover:border-neutral-300 text-black shadow-sm'
                }`}
              >
                {/* Embedded Service Tiny Image */}
                <div className="w-12 h-12 rounded-xl overflow-hidden shrink-0 bg-neutral-100 border border-neutral-200/50 relative">
                  <img
                    src={svc.image}
                    alt={svc.name}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                  />
                  {isSelected && (
                    <div className="absolute inset-0 bg-black/20 flex items-center justify-center">
                      <Check className="w-4 h-4 text-white" />
                    </div>
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex justify-between items-center">
                    <h3 className="text-sm font-bold tracking-tight truncate">{svc.name}</h3>
                    <span className={`text-[10px] font-mono font-bold shrink-0 ${isSelected ? 'text-neutral-400' : 'text-neutral-400'}`}>
                      0{idx + 1}
                    </span>
                  </div>
                  <p className={`text-[11px] mt-0.5 truncate ${isSelected ? 'text-neutral-300' : 'text-neutral-500'}`}>
                    {svc.time} • {svc.longevity}
                  </p>
                </div>
              </div>
            );
          })}

          <div className="mt-4 p-4 rounded-2xl bg-neutral-100 border border-neutral-200 flex items-center gap-3">
            <ShieldCheck className="w-5 h-5 text-neutral-600" />
            <div>
              <span className="text-xs font-bold block text-black">Biological Guarantee</span>
              <span className="text-[10px] text-neutral-500">All ceramics include custom long-term clinical warranties.</span>
            </div>
          </div>
        </div>

        {/* Right column: Magnificent spotlight detailed view with zoomable showcase image */}
        <div className="lg:col-span-8 bg-white rounded-3xl border border-neutral-200 shadow-sm overflow-hidden flex flex-col justify-between min-h-[580px]">
          
          {/* Main Visual Image Showcase */}
          <div className="h-64 md:h-80 w-full relative overflow-hidden bg-neutral-900 group">
            <img
              src={activeSvc.image}
              alt={activeSvc.name}
              className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-1000 ease-out"
            />
            {/* Ambient Dark Overlay with Text */}
            <div className="absolute inset-0 bg-gradient-to-t from-neutral-950 via-neutral-950/20 to-transparent flex flex-col justify-end p-6 md:p-8">
              <div className="flex flex-wrap items-center justify-between gap-4 mt-auto">
                <div>
                  <span className="bg-neutral-800/80 backdrop-blur-md text-white text-[9px] uppercase font-bold tracking-widest px-2.5 py-1 rounded-full border border-white/10 inline-block mb-2">
                    ACTIVE CLINICAL EXHIBIT
                  </span>
                  <h2 className="text-2xl md:text-4xl font-extrabold tracking-tight text-white leading-none">
                    {activeSvc.name}
                  </h2>
                </div>
                <div className="bg-white/90 backdrop-blur-md px-4 py-2 rounded-full text-xs font-bold text-black border border-white/20 font-mono">
                  {activeSvc.price}
                </div>
              </div>
            </div>

            {/* Glowing Scan Indicator Overlay */}
            <div className="absolute top-4 left-4 flex items-center gap-2 bg-neutral-950/70 backdrop-blur-md px-3 py-1.5 rounded-xl border border-white/10">
              <Scan className="w-4 h-4 text-emerald-400 animate-pulse" />
              <span className="text-[10px] text-neutral-200 font-mono uppercase font-bold tracking-wider">
                3D Volumetric Scan Active
              </span>
            </div>
          </div>

          {/* Details Tabs Controls */}
          <div className="px-6 md:px-8 pt-6">
            <div className="flex gap-4 border-b border-neutral-100 pb-2">
              {[
                { id: 'details', label: 'Overview & Specs' },
                { id: 'process', label: 'Clinical Process' },
                { id: 'tech', label: 'Advanced Engineering' }
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`text-xs font-bold pb-2 border-b-2 transition-all relative ${
                    activeTab === tab.id
                      ? 'border-black text-black'
                      : 'border-transparent text-neutral-400 hover:text-neutral-600'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {/* Tab Content Panels */}
          <div className="px-6 md:px-8 py-4 flex-1">
            <AnimatePresence mode="wait">
              {activeTab === 'details' && (
                <motion.div
                  key="details"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="space-y-4"
                >
                  <p className="text-neutral-600 text-sm leading-relaxed">
                    {activeSvc.description}
                  </p>

                  <div className="bg-stone-50 p-4 rounded-2xl border border-neutral-100">
                    <span className="text-xs font-bold uppercase tracking-wider text-neutral-400 block mb-2">Biological Performance</span>
                    <p className="text-xs md:text-sm text-neutral-700 leading-relaxed font-medium">
                      {activeSvc.details}
                    </p>
                  </div>

                  {/* Highlights Bullet List */}
                  <div>
                    <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider block mb-2">Primary Specifications</span>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                      {activeSvc.specs.map((spec, sIdx) => (
                        <div key={sIdx} className="flex items-start gap-2">
                          <CheckCircle2 className="w-3.5 h-3.5 text-black shrink-0 mt-0.5" />
                          <span className="text-xs text-neutral-600">{spec}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </motion.div>
              )}

              {activeTab === 'process' && (
                <motion.div
                  key="process"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="space-y-4"
                >
                  <div>
                    <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider block mb-1">Interactive Treatment Path</span>
                    <h4 className="text-sm font-bold text-black mb-2">From Digital Plan to Placement</h4>
                    <p className="text-neutral-600 text-xs leading-relaxed mb-4">
                      Every session is guided by custom computer visuals. The micro-steps outlined below ensure perfection.
                    </p>
                  </div>

                  <div className="bg-neutral-50 rounded-2xl p-4 border border-neutral-100">
                    <div className="flex items-start gap-3">
                      <div className="bg-black text-white text-xs font-mono font-bold w-6 h-6 rounded-full flex items-center justify-center shrink-0 mt-0.5">
                        ✓
                      </div>
                      <div>
                        <span className="text-xs font-bold text-black block">Detailed Progression Steps</span>
                        <span className="text-xs text-neutral-600 mt-1 block leading-relaxed">{activeSvc.stepByStep}</span>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}

              {activeTab === 'tech' && (
                <motion.div
                  key="tech"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="space-y-4"
                >
                  <div>
                    <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider block mb-1">Engineering Advantage</span>
                    <h4 className="text-sm font-bold text-black mb-2">{activeSvc.techUsed}</h4>
                    <p className="text-neutral-600 text-xs leading-relaxed">
                      Our facility incorporates real-time diagnostic systems, sub-micron computer carving machines, and chemical baking kilns to ensure every restoration behaves identically to healthy, natural enamel.
                    </p>
                  </div>

                  <div className="grid grid-cols-3 gap-3">
                    <div className="border border-neutral-100 p-3 rounded-xl bg-neutral-50/50">
                      <span className="text-[9px] font-bold text-neutral-400 uppercase tracking-wider block">Bio-Response</span>
                      <span className="text-xs font-bold text-black block mt-1">Non-Allergic</span>
                    </div>
                    <div className="border border-neutral-100 p-3 rounded-xl bg-neutral-50/50">
                      <span className="text-[9px] font-bold text-neutral-400 uppercase tracking-wider block">Focal Precision</span>
                      <span className="text-xs font-bold text-black block mt-1">Sub-micron</span>
                    </div>
                    <div className="border border-neutral-100 p-3 rounded-xl bg-neutral-50/50">
                      <span className="text-[9px] font-bold text-neutral-400 uppercase tracking-wider block">Durability</span>
                      <span className="text-xs font-bold text-black block mt-1">High-Stress Rated</span>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Micro Stats row */}
            <div className="grid grid-cols-3 gap-3 mt-6 border-t border-neutral-100 pt-4">
              <div className="border border-neutral-100 p-3 rounded-xl text-center bg-stone-50">
                <span className="text-[9px] font-bold text-neutral-400 uppercase tracking-wider block">Duration</span>
                <span className="text-xs font-extrabold text-black block mt-0.5">{activeSvc.time}</span>
              </div>
              <div className="border border-neutral-100 p-3 rounded-xl text-center bg-stone-50">
                <span className="text-[9px] font-bold text-neutral-400 uppercase tracking-wider block">Longevity</span>
                <span className="text-xs font-extrabold text-black block mt-0.5">{activeSvc.longevity}</span>
              </div>
              <div className="border border-neutral-100 p-3 rounded-xl text-center bg-stone-50">
                <span className="text-[9px] font-bold text-neutral-400 uppercase tracking-wider block">Success Rate</span>
                <span className="text-xs font-extrabold text-black block mt-0.5">{activeSvc.success}</span>
              </div>
            </div>
          </div>

          {/* Action Footer */}
          <div className="mt-6 px-6 md:px-8 py-5 border-t border-neutral-100 flex justify-between items-center gap-4 bg-neutral-50">
            <button
              onClick={() => {
                triggerToast(`Copied detailed specifications for ${activeSvc.name}`);
              }}
              className="px-4 py-2 border border-neutral-200 rounded-lg text-xs font-bold text-neutral-600 hover:bg-neutral-100 transition-colors flex items-center gap-1"
            >
              Share Spec
              <ExternalLink className="w-3 h-3 text-neutral-400" />
            </button>
            <button
              onClick={() => onBookService(activeSvc.name)}
              className="px-5 py-2.5 bg-black rounded-lg text-xs font-bold text-white hover:bg-neutral-800 transition-all shadow-md flex items-center gap-1.5 transform hover:-translate-y-0.5"
            >
              Book Curated Treatment
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* COMPREHENSIVE COMPARISON MATRIX */}
      <div className="max-w-5xl mx-auto w-full mt-8 bg-white border border-neutral-200 rounded-3xl p-6 md:p-8 shadow-sm">
        <div className="flex flex-col gap-2 mb-6">
          <span className="text-[10px] text-neutral-500 font-bold uppercase tracking-widest">PATIENT CLINICAL MATRIX</span>
          <h3 className="text-2xl font-extrabold tracking-tight text-black">Treatment Evaluation Matrix</h3>
          <p className="text-xs text-neutral-500">
            A comprehensive, data-driven comparison of our primary cosmetic and restorative treatments to guide your selection process.
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-neutral-200 text-neutral-400 font-bold uppercase tracking-wider">
                <th className="pb-3 pr-4 font-extrabold">Treatment</th>
                <th className="pb-3 px-4 font-extrabold">Perfect For</th>
                <th className="pb-3 px-4 font-extrabold">Comfort Level</th>
                <th className="pb-3 px-4 font-extrabold">Material Base</th>
                <th className="pb-3 px-4 font-extrabold">Lifespan</th>
                <th className="pb-3 pl-4 text-right font-extrabold">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100 font-medium">
              {servicesList.map((svc, idx) => (
                <tr key={svc.id} className="hover:bg-neutral-50/50 transition-colors">
                  <td className="py-4 pr-4 font-extrabold text-black flex items-center gap-2">
                    <span className="text-[10px] text-neutral-400 font-mono">0{idx+1}</span>
                    {svc.name}
                  </td>
                  <td className="py-4 px-4 text-neutral-600">
                    {idx === 0 && "Discoloration, spacing & chips"}
                    {idx === 1 && "Complete missing tooth structure"}
                    {idx === 2 && "Lifting enamel stains instantly"}
                    {idx === 3 && "Reinforcing weakened tooth cap"}
                    {idx === 4 && "Discreet bite & teeth alignment"}
                  </td>
                  <td className="py-4 px-4">
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                      idx === 2 ? 'bg-emerald-50 text-emerald-600' : 
                      idx === 4 ? 'bg-emerald-50 text-emerald-600' : 
                      idx === 0 ? 'bg-amber-50 text-amber-600' : 'bg-blue-50 text-blue-600'
                    }`}>
                      {idx === 2 && "No Anesthetic"}
                      {idx === 4 && "Minimal Pressure"}
                      {idx === 0 && "Comfort Sedation"}
                      {idx === 3 && "Local Anesthetic"}
                      {idx === 1 && "Guided Comfort"}
                    </span>
                  </td>
                  <td className="py-4 px-4 text-neutral-500 font-mono">
                    {idx === 0 && "Feldspathic Porcelain"}
                    {idx === 1 && "Zirconia / Titanium"}
                    {idx === 2 && "ACP Whitening Gel"}
                    {idx === 3 && "Lithium Disilicate"}
                    {idx === 4 && "BPA-Free Polyurethane"}
                  </td>
                  <td className="py-4 px-4 font-bold text-black font-mono">
                    {svc.longevity}
                  </td>
                  <td className="py-4 pl-4 text-right">
                    <button
                      onClick={() => handleSelectService(idx)}
                      className="px-2.5 py-1.5 hover:bg-neutral-100 rounded-lg font-bold text-black transition-colors"
                    >
                      Examine
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* PATIENT JOURNEY / TIMELINE ROADMAP */}
      <div className="max-w-5xl mx-auto w-full mt-4 bg-neutral-900 text-white rounded-3xl p-6 md:p-8 relative overflow-hidden">
        <div className="absolute left-0 bottom-0 w-72 h-72 bg-neutral-800/20 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10">
          <div className="flex flex-col gap-1 mb-8 text-center max-w-xl mx-auto">
            <span className="text-[10px] text-neutral-400 font-bold uppercase tracking-widest">CLINICAL PRECISION PROTOCOL</span>
            <h4 className="text-2xl md:text-3xl font-extrabold tracking-tight">The 5-Step Smile Blueprint</h4>
            <p className="text-xs text-neutral-400">
              Every curated treatment follows our rigorous, high-precision procedural workflow to guarantee stunning natural results.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-5 gap-6 relative">
            
            {/* Step 1 */}
            <div className="flex flex-col gap-2 relative">
              <div className="text-3xl font-extrabold font-mono text-neutral-800">01</div>
              <h5 className="text-sm font-bold text-white">Visual Consultation</h5>
              <p className="text-neutral-400 text-xs leading-relaxed">
                We perform clinical facial mapping, analysis, and high-definition photography of your smile.
              </p>
            </div>

            {/* Step 2 */}
            <div className="flex flex-col gap-2 relative">
              <div className="text-3xl font-extrabold font-mono text-neutral-800">02</div>
              <h5 className="text-sm font-bold text-white">3D Digital Mockup</h5>
              <p className="text-neutral-400 text-xs leading-relaxed">
                Experience a virtual projection of your final smile before any physical work begins.
              </p>
            </div>

            {/* Step 3 */}
            <div className="flex flex-col gap-2 relative">
              <div className="text-3xl font-extrabold font-mono text-neutral-800">03</div>
              <h5 className="text-sm font-bold text-white">Biological Crafting</h5>
              <p className="text-neutral-400 text-xs leading-relaxed">
                Master ceramists in New York hand-layer individual feldspathic ceramic units to match your tone.
              </p>
            </div>

            {/* Step 4 */}
            <div className="flex flex-col gap-2 relative">
              <div className="text-3xl font-extrabold font-mono text-neutral-800">04</div>
              <h5 className="text-sm font-bold text-white">Micro-prep & Temp</h5>
              <p className="text-neutral-400 text-xs leading-relaxed">
                Minimal structural preparation preserving your natural tooth enamel under micro-guidance.
              </p>
            </div>

            {/* Step 5 */}
            <div className="flex flex-col gap-2 relative">
              <div className="text-3xl font-extrabold font-mono text-emerald-500">05</div>
              <h5 className="text-sm font-bold text-emerald-400 flex items-center gap-1">
                The Smile Reveal
                <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
              </h5>
              <p className="text-neutral-400 text-xs leading-relaxed">
                Meticulous placement, validation of bite pressure, and custom light-activation polishing.
              </p>
            </div>
          </div>
        </div>
      </div>

    </div>
  );
};


// ABOUT US PAGE
const AboutPage: React.FC<{ triggerToast: (msg: string) => void }> = ({ triggerToast }) => {
  const specialists = [
    {
      name: 'Dr. Evelyn Sterling, DDS',
      role: 'Founder & Chief Aesthetic Dentist',
      edu: 'Columbia University College of Dental Medicine',
      bio: 'Recognized globally for her naturalistic approach to porcelain dentistry and non-invasive smile designs. Active member of the American Academy of Cosmetic Dentistry (AACD).',
      image: SECTION3_IMG2,
    },
    {
      name: 'Dr. Marcus Vance, PhD',
      role: 'Director of Surgical Implantology',
      edu: 'Harvard School of Dental Medicine',
      bio: 'Pioneered computer-guided surgical implants and immediate immediate-load tooth restorations with over 15 years of complex periodontal surgery excellence.',
      image: SECTION3_IMG1,
    }
  ];

  return (
    <div className="min-h-screen bg-stone-50 text-black pt-28 px-4 md:px-10 pb-16 flex flex-col gap-10 select-none">
      <div className="max-w-4xl">
        <span className="text-xs font-bold uppercase tracking-widest text-neutral-500 block mb-2">Our Clinical Philosophy</span>
        <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight leading-none text-black">
          PRECISION MEETS<br />ABSOLUTE ART
        </h1>
        <p className="text-base md:text-lg text-neutral-600 mt-4 max-w-2xl">
          At Dental Health, we operate at the intersection of biological science and human craftsmanship. Our focus is long-term health, bio-compatible materials, and aesthetic perfection.
        </p>
      </div>

      {/* Grid of Ethos */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-2xl p-6 border border-neutral-100 shadow-sm">
          <span className="text-xs font-bold uppercase tracking-wider text-neutral-400 block mb-2">01 / Technology</span>
          <h3 className="text-xl font-bold tracking-tight text-black mb-3">Biological Approach</h3>
          <p className="text-xs md:text-sm text-neutral-600 leading-relaxed">
            We use purely biocompatible, metal-free materials (such as high-translucency zirconia) that align seamlessly with your body’s biochemistry.
          </p>
        </div>
        <div className="bg-white rounded-2xl p-6 border border-neutral-100 shadow-sm">
          <span className="text-xs font-bold uppercase tracking-wider text-neutral-400 block mb-2">02 / Experience</span>
          <h3 className="text-xl font-bold tracking-tight text-black mb-3">Anxiety-Free Suites</h3>
          <p className="text-xs md:text-sm text-neutral-600 leading-relaxed">
            Our private dental suites are designed around sensory relaxation, featuring personalized acoustic profiles, calming lighting, and gentle aromatherapy.
          </p>
        </div>
        <div className="bg-white rounded-2xl p-6 border border-neutral-100 shadow-sm">
          <span className="text-xs font-bold uppercase tracking-wider text-neutral-400 block mb-2">03 / Artistry</span>
          <h3 className="text-xl font-bold tracking-tight text-black mb-3">Handcrafted Symmetry</h3>
          <p className="text-xs md:text-sm text-neutral-600 leading-relaxed">
            Every smile design is mapped relative to your facial Golden Ratio. Our restorations are individually hand-stacked to replicate the organic optical properties of real teeth.
          </p>
        </div>
      </div>

      {/* Elite Specialists */}
      <div>
        <h2 className="text-2xl font-bold text-black mb-6 tracking-tight">Our Medical Directors</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {specialists.map((doc, i) => (
            <div
              key={i}
              className="bg-white rounded-3xl overflow-hidden border border-neutral-100 shadow-sm flex flex-col md:flex-row group"
            >
              <div className="md:w-1/2 h-64 md:h-auto relative overflow-hidden bg-stone-100">
                <img
                  src={doc.image}
                  alt={doc.name}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                  referrerPolicy="no-referrer"
                />
              </div>
              <div className="md:w-1/2 p-6 flex flex-col justify-between">
                <div>
                  <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest block mb-1">
                    {doc.role}
                  </span>
                  <h3 className="text-xl font-extrabold text-black tracking-tight leading-snug">{doc.name}</h3>
                  <p className="text-[11px] font-semibold text-neutral-500 mt-2 italic leading-tight">
                    {doc.edu}
                  </p>
                  <p className="text-xs text-neutral-600 mt-4 leading-relaxed">
                    {doc.bio}
                  </p>
                </div>
                <button
                  onClick={() => triggerToast(`Consultation with ${doc.name.split(',')[0]} pre-scheduled!`)}
                  className="mt-6 w-full py-2.5 bg-neutral-50 border border-neutral-200 hover:bg-black hover:text-white hover:border-black rounded-full text-xs font-bold text-neutral-800 transition-all duration-300 active:scale-98"
                >
                  Book Doctor
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Clinic Numbers */}
      <div className="bg-black text-white rounded-3xl p-8 flex flex-col md:flex-row justify-around items-center gap-6 mt-4">
        <div className="text-center">
          <span className="text-5xl font-extrabold text-white block">99.4%</span>
          <span className="text-xs font-bold text-neutral-400 uppercase tracking-wider block mt-1">Surgical Success Rate</span>
        </div>
        <div className="w-px h-12 bg-neutral-800 hidden md:block" />
        <div className="text-center">
          <span className="text-5xl font-extrabold text-white block">12,000+</span>
          <span className="text-xs font-bold text-neutral-400 uppercase tracking-wider block mt-1">Satisfied Patients</span>
        </div>
        <div className="w-px h-12 bg-neutral-800 hidden md:block" />
        <div className="text-center">
          <span className="text-5xl font-extrabold text-white block">15+</span>
          <span className="text-xs font-bold text-neutral-400 uppercase tracking-wider block mt-1">Years of Practice</span>
        </div>
      </div>
    </div>
  );
};

// CONTACT US PAGE
const ContactPage: React.FC<{
  initialService: string;
  triggerToast: (msg: string) => void;
}> = ({ initialService, triggerToast }) => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    service: initialService || 'General Consultation',
    date: '',
    time: '09:00 AM',
    message: '',
  });

  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.phone || !formData.email) {
      triggerToast('Please populate all required fields (Name, Phone, Email)');
      return;
    }

    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setSuccess(true);
      triggerToast('Appointment scheduled successfully!');
    }, 1500);
  };

  return (
    <div className="min-h-screen bg-stone-50 text-black pt-28 px-4 md:px-10 pb-16 flex flex-col gap-10 select-none">
      <div className="max-w-4xl">
        <span className="text-xs font-bold uppercase tracking-widest text-neutral-500 block mb-2">Connect With Us</span>
        <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight leading-none text-black">
          BEGIN YOUR<br />JOURNEY
        </h1>
        <p className="text-base md:text-lg text-neutral-600 mt-4 max-w-xl">
          Complete the scheduler below, or contact Dr. Sterling’s concierge team directly for urgent support.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Side: Direct Coordinates & Schedule */}
        <div className="lg:col-span-5 flex flex-col gap-6">
          <div className="bg-white rounded-3xl p-6 border border-neutral-100 shadow-sm">
            <h2 className="text-xl font-bold text-black tracking-tight mb-4 border-b border-neutral-100 pb-2">Clinic Location</h2>
            <p className="text-sm text-neutral-800 font-bold">Dental Health Concierge</p>
            <p className="text-xs text-neutral-500 mt-1">450 Park Avenue, 14th Floor, New York, NY 10022</p>

            <div className="mt-6 flex flex-col gap-3 border-t border-neutral-100 pt-4">
              <div>
                <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider block">Telephone</span>
                <span className="text-sm font-semibold text-black block mt-0.5">+1 (212) 555-0190</span>
              </div>
              <div>
                <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider block">Email Concierge</span>
                <span className="text-sm font-semibold text-black block mt-0.5">concierge@dentalhealth.com</span>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-3xl p-6 border border-neutral-100 shadow-sm">
            <h2 className="text-xl font-bold text-black tracking-tight mb-4 border-b border-neutral-100 pb-2">Business Hours</h2>
            <div className="flex flex-col gap-2 text-xs">
              <div className="flex justify-between items-center text-neutral-700">
                <span>Monday - Friday</span>
                <span className="font-bold text-black">8:00 AM - 7:00 PM</span>
              </div>
              <div className="flex justify-between items-center text-neutral-700">
                <span>Saturday</span>
                <span className="font-bold text-black">9:00 AM - 3:00 PM</span>
              </div>
              <div className="flex justify-between items-center text-neutral-700">
                <span>Sunday</span>
                <span className="font-semibold text-neutral-400">Emergency Support Only</span>
              </div>
            </div>
          </div>

          {/* Map mockup */}
          <div className="bg-neutral-950 text-white rounded-3xl p-6 border border-neutral-800 shadow-xl overflow-hidden relative h-52 flex flex-col justify-between">
            <div className="absolute inset-0 opacity-20 pointer-events-none">
              <svg className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
                <line x1="10%" y1="0" x2="10%" y2="100%" stroke="white" strokeWidth="1" />
                <line x1="40%" y1="0" x2="40%" y2="100%" stroke="white" strokeWidth="1" />
                <line x1="80%" y1="0" x2="80%" y2="100%" stroke="white" strokeWidth="1" />
                <line x1="0" y1="30%" x2="100%" y2="30%" stroke="white" strokeWidth="1" />
                <line x1="0" y1="70%" x2="100%" y2="70%" stroke="white" strokeWidth="1" />
                <circle cx="40%" cy="30%" r="20" fill="none" stroke="white" strokeWidth="1.5" strokeDasharray="4" />
                <circle cx="40%" cy="30%" r="6" fill="white" />
              </svg>
            </div>
            <div className="relative z-10">
              <span className="text-[10px] font-mono tracking-widest text-neutral-400 block uppercase">Coordinates</span>
              <h3 className="text-lg font-bold text-white mt-1">40.7614° N, 73.9719° W</h3>
            </div>
            <span className="relative z-10 text-[9px] font-bold text-neutral-400 uppercase tracking-widest bg-white/10 self-start px-2 py-1 rounded">
              Aesthetic Suites View
            </span>
          </div>
        </div>

        {/* Right Side: Appointment booking */}
        <div className="lg:col-span-7 bg-white rounded-3xl p-6 md:p-8 border border-neutral-100 shadow-sm">
          {success ? (
            <div className="text-center py-12 flex flex-col items-center justify-center">
              <div className="w-16 h-16 rounded-full bg-black text-white flex items-center justify-center text-2xl font-bold mb-4 animate-bounce">
                ✓
              </div>
              <h2 className="text-3xl font-extrabold text-black tracking-tight">Appointment Set!</h2>
              <p className="text-sm text-neutral-500 mt-3 max-w-sm mx-auto leading-relaxed">
                Thank you, <span className="font-bold text-black">{formData.name}</span>. Your slot for <span className="font-semibold text-black">{formData.service}</span> on <span className="font-semibold text-black">{formData.date || 'the requested date'}</span> at <span className="font-semibold text-black">{formData.time}</span> has been provisionally reserved. Dr. Sterling&apos;s coordinator will contact you shortly to confirm.
              </p>
              <button
                onClick={() => {
                  setSuccess(false);
                  setFormData({
                    name: '',
                    email: '',
                    phone: '',
                    service: 'General Consultation',
                    date: '',
                    time: '09:00 AM',
                    message: '',
                  });
                }}
                className="mt-8 px-6 py-3 bg-black rounded-full text-xs font-bold text-white hover:bg-neutral-800 transition-colors"
              >
                Schedule Another
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              <h2 className="text-2xl font-bold text-black tracking-tight mb-2">Request Slot</h2>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider">Full Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="E.g. Sterling Archer"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="p-3 border border-neutral-200 rounded-xl text-xs text-black focus:outline-none focus:border-black font-semibold bg-stone-50"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider">Email Address *</label>
                  <input
                    type="email"
                    required
                    placeholder="archer@sterling.com"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="p-3 border border-neutral-200 rounded-xl text-xs text-black focus:outline-none focus:border-black font-semibold bg-stone-50"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider">Phone Number *</label>
                  <input
                    type="tel"
                    required
                    placeholder="+1 (212) 555-0100"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="p-3 border border-neutral-200 rounded-xl text-xs text-black focus:outline-none focus:border-black font-semibold bg-stone-50"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider">Treatments / Procedures</label>
                  <select
                    value={formData.service}
                    onChange={(e) => setFormData({ ...formData, service: e.target.value })}
                    className="p-3 border border-neutral-200 rounded-xl text-xs text-black focus:outline-none focus:border-black font-bold bg-stone-50 cursor-pointer"
                  >
                    <option value="General Consultation">General Consultation</option>
                    <option value="Porcelain Veneers">Porcelain Veneers</option>
                    <option value="Advanced Dental Implants">Advanced Dental Implants</option>
                    <option value="Laser Teeth Whitening">Laser Teeth Whitening</option>
                    <option value="Same-Day Dental Crowns">Same-Day Dental Crowns</option>
                    <option value="Clear Aligner Therapy">Clear Aligner Therapy</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider">Preferred Date</label>
                  <input
                    type="date"
                    value={formData.date}
                    onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                    className="p-3 border border-neutral-200 rounded-xl text-xs text-black focus:outline-none focus:border-black font-bold bg-stone-50 cursor-pointer"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider">Preferred Time Slot</label>
                  <select
                    value={formData.time}
                    onChange={(e) => setFormData({ ...formData, time: e.target.value })}
                    className="p-3 border border-neutral-200 rounded-xl text-xs text-black focus:outline-none focus:border-black font-bold bg-stone-50 cursor-pointer"
                  >
                    <option value="09:00 AM">09:00 AM (Morning)</option>
                    <option value="11:30 AM">11:30 AM (Late Morning)</option>
                    <option value="02:00 PM">02:00 PM (Afternoon)</option>
                    <option value="04:30 PM">04:30 PM (Late Afternoon)</option>
                  </select>
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider">Special Accommodations / Message</label>
                <textarea
                  rows={3}
                  placeholder="Optional notes regarding anxiety, past treatments, or specific questions..."
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  className="p-3 border border-neutral-200 rounded-xl text-xs text-black focus:outline-none focus:border-black font-semibold resize-none bg-stone-50"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="mt-4 w-full py-4 bg-black hover:bg-neutral-800 disabled:bg-neutral-400 text-white font-bold text-xs rounded-full transition-colors flex items-center justify-center gap-2 shadow-lg cursor-pointer"
              >
                {loading ? (
                  <>
                    <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Scheduling Slot...
                  </>
                ) : (
                  'Schedule Premium Slot'
                )}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

// BEFORE / AFTER SLIDER SECTION
const BeforeAfterSection: React.FC<{ triggerToast: (msg: string) => void }> = ({ triggerToast }) => {
  const [position, setPosition] = useState(50);
  const containerRef = useRef<HTMLDivElement>(null);

  const handleMove = (clientX: number) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = clientX - rect.left;
    const percentage = Math.max(0, Math.min(100, (x / rect.width) * 100));
    setPosition(percentage);
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    handleMove(e.clientX);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (e.touches[0]) {
      handleMove(e.touches[0].clientX);
    }
  };

  return (
    <section className="py-20 px-4 md:px-10 bg-white text-black select-none">
      <div className="max-w-7xl mx-auto flex flex-col lg:flex-row gap-12 items-center">
        {/* Left column: Text */}
        <div className="flex-1 space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-stone-100 rounded-full text-xs font-bold uppercase tracking-wider text-neutral-600">
            <Sparkles className="w-3.5 h-3.5 text-black animate-pulse" />
            Visual Evidence
          </div>
          <h2 className="text-4xl md:text-6xl font-extrabold tracking-tight leading-none text-black">
            TRANSFORMATION<br />WITHOUT COMPROMISE
          </h2>
          <p className="text-sm md:text-base text-neutral-600 leading-relaxed max-w-xl">
            Swipe or hover on the interactive comparison tool to view a real clinical transformation. Our hand-stacked lithium disilicate veneers replicate natural enamel translucency, customized relative to your golden facial ratio.
          </p>
          <div className="space-y-3 pt-2">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="w-5 h-5 text-black shrink-0 mt-0.5" />
              <div>
                <h4 className="text-sm font-bold text-black">Sub-Micron Surface Sealing</h4>
                <p className="text-xs text-neutral-500">Super-smooth finish reduces bacterial adhesion and plaque collection.</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <CheckCircle2 className="w-5 h-5 text-black shrink-0 mt-0.5" />
              <div>
                <h4 className="text-sm font-bold text-black">Bespoke Shade Mapping</h4>
                <p className="text-xs text-neutral-500">Multi-layered color gradients mapped directly to your natural light transmission.</p>
              </div>
            </div>
          </div>
          <button
            onClick={() => triggerToast("Directly connected with cosmetic coordinator Evelyn Sterling.")}
            className="mt-4 px-6 py-3 bg-black hover:bg-neutral-800 text-white font-bold text-xs rounded-full transition-transform duration-300 shadow-md active:scale-95 cursor-pointer"
          >
            Review Case Studies
          </button>
        </div>

        {/* Right column: Interactive comparison slider */}
        <div className="flex-1 w-full max-w-2xl">
          <div
            ref={containerRef}
            className="relative w-full h-[350px] md:h-[480px] rounded-3xl overflow-hidden cursor-ew-resize select-none border border-neutral-100 shadow-2xl bg-stone-100"
            onMouseMove={handleMouseMove}
            onTouchMove={handleTouchMove}
          >
            {/* After image (background) */}
            <img
              src={SECTION3_BG}
              alt="After Transformation"
              className="absolute inset-0 w-full h-full object-cover pointer-events-none"
              referrerPolicy="no-referrer"
            />
            <div className="absolute bottom-4 right-4 bg-white/95 text-black text-[10px] font-bold uppercase tracking-wider px-3 py-1.5 rounded-full backdrop-blur-md shadow z-20">
              After: Curated Aesthetic
            </div>

            {/* Before image (clipped overlay) */}
            <div
              className="absolute inset-0 overflow-hidden pointer-events-none"
              style={{ clipPath: `polygon(0 0, ${position}% 0, ${position}% 100%, 0 100%)` }}
            >
              <img
                src={SECTION2_IMAGE}
                alt="Before Preparation"
                className="absolute inset-0 w-full h-full object-cover pointer-events-none"
                referrerPolicy="no-referrer"
              />
              <div className="absolute bottom-4 left-4 bg-black/75 text-white text-[10px] font-bold uppercase tracking-wider px-3 py-1.5 rounded-full backdrop-blur-md shadow z-20">
                Before: Enamel Stains & Misalignment
              </div>
            </div>

            {/* Slider bar line */}
            <div
              className="absolute top-0 bottom-0 w-0.5 bg-white/80 pointer-events-none"
              style={{ left: `${position}%` }}
            >
              {/* Central handle bubble */}
              <div className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-9 h-9 rounded-full bg-black text-white flex items-center justify-center shadow-2xl border-2 border-white text-xs hover:scale-110 active:scale-95 transition-transform">
                ↔
              </div>
            </div>
          </div>
          <span className="block text-center text-xs text-neutral-400 mt-3 font-semibold uppercase tracking-wider">
            Drag or swipe across the image to explore the difference
          </span>
        </div>
      </div>
    </section>
  );
};

// TECH & BENTO GRID SECTION
const TechBentoSection: React.FC<{ triggerToast: (msg: string) => void }> = ({ triggerToast }) => {
  const technologies = [
    {
      id: 'scanning',
      icon: <Scan className="w-8 h-8 text-black" />,
      title: 'Laser Intraoral Scans',
      description: 'Ditch messy silicone putty. Our handheld laser scanner takes 6,000 high-resolution dental photos per second to create an exact 3D replication.',
      tag: '01 / Comfort',
    },
    {
      id: 'implants',
      icon: <Cpu className="w-8 h-8 text-black" />,
      title: 'Guided Computer Surgery',
      description: 'Using virtual treatment simulation guides, we pre-plan biological implant insertion coordinates down to microscopic tolerances.',
      tag: '02 / Precision',
    },
    {
      id: 'milling',
      icon: <Layers className="w-8 h-8 text-black" />,
      title: 'Same-Day Robotic Milling',
      description: 'Our clinical suite features in-house ceramic mills that turn ultra-strong biocompatible monolithic blocks into perfect restorations in 40 minutes.',
      tag: '03 / Velocity',
    },
    {
      id: 'ct',
      icon: <Activity className="w-8 h-8 text-black" />,
      title: '3D CBCT Facial Scans',
      description: 'High-definition 3D tomography maps bone density, sinus cavities, and vital nerve paths to guarantee flawless patient surgical safety.',
      tag: '04 / Security',
    },
  ];

  return (
    <section className="py-20 px-4 md:px-10 bg-stone-50 text-black select-none">
      <div className="max-w-7xl mx-auto space-y-12">
        <div className="max-w-3xl space-y-4">
          <span className="text-xs font-bold uppercase tracking-widest text-neutral-500 block">Biological Engineering</span>
          <h2 className="text-4xl md:text-6xl font-extrabold tracking-tight leading-none text-black">
            STATE-OF-THE-ART<br />CLINICAL TECHNOLOGY
          </h2>
          <p className="text-sm md:text-base text-neutral-600 max-w-xl leading-relaxed">
            We bypass outdated dental workflows entirely. By utilizing cutting-edge computer imaging and robotic milling, we maximize biological safety and clinical lifespan.
          </p>
        </div>

        {/* Bento Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {technologies.map((tech, i) => (
            <div
              key={tech.id}
              onClick={() => triggerToast(`Displaying medical specifications for our ${tech.title}`)}
              className="bg-white rounded-3xl p-6 md:p-8 border border-neutral-100 hover:border-black/10 hover:shadow-2xl transition-all duration-300 cursor-pointer flex flex-col justify-between group h-80 relative"
            >
              <div>
                <span className="text-[10px] font-mono font-bold tracking-wider text-neutral-400 uppercase block mb-6">
                  {tech.tag}
                </span>
                <div className="p-3 bg-stone-50 rounded-2xl w-fit group-hover:scale-105 transition-transform">
                  {tech.icon}
                </div>
              </div>
              <div>
                <h3 className="text-xl font-bold tracking-tight text-black mb-2 mt-4 group-hover:text-neutral-800">
                  {tech.title}
                </h3>
                <p className="text-xs text-neutral-500 leading-relaxed line-clamp-3">
                  {tech.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

// ACCORDION FAQ SECTION
const FaqSection: React.FC = () => {
  const [openIdx, setOpenIdx] = useState<number | null>(null);

  const faqs = [
    {
      q: 'How long does a Smile Makeover take?',
      a: 'A complete smile transformation featuring porcelain veneers generally takes two visits spaced 7-10 days apart. In your first session, we scan your smile and prepare teeth for custom temporaries. In the second, your hand-layered master restorations are permanently bonded.',
    },
    {
      q: 'Are dental implants painful?',
      a: 'With modern computer-guided surgical templates and advanced local anesthesia, the actual implant placement is virtually discomfort-free. Most patients report feeling only mild vibration or pressure. Post-treatment recovery is comparable to a simple tooth removal, managed with standard over-the-counter anti-inflammatories.',
    },
    {
      q: 'Do you accept insurance or offer payment plans?',
      a: 'We work with all major dental PPO insurance plans as an out-of-network provider and handle all claim submissions on your behalf to maximize your reimbursement. For restorative work, we offer customizable, 0% APR monthly financing through CareCredit.',
    },
    {
      q: 'Why choose porcelain veneers over composite bonding?',
      a: 'High-strength clinical porcelain mirrors the natural translucent light-reflection properties of tooth enamel and is completely impervious to tea, coffee, and nicotine stains. Porcelain restorations typically last 10-15 years, while composite bonding is prone to chipping and discoloration, needing replacement every 3-5 years.',
    },
    {
      q: 'What is your sterilization protocol?',
      a: 'We exceed standard CDC and OSHA medical guidelines. Our clinical suites utilize biological trace indicators and state-of-the-art class-B medical steam sterilizers for all biological devices, while treatment rooms undergo certified HEPA-filtration and deep surface disinfection cycles between every guest.',
    }
  ];

  return (
    <section className="py-20 px-4 md:px-10 bg-white text-black select-none">
      <div className="max-w-4xl mx-auto space-y-12">
        <div className="text-center space-y-3">
          <span className="text-xs font-bold uppercase tracking-widest text-neutral-500 block">Common Inquiries</span>
          <h2 className="text-3xl md:text-5xl font-extrabold tracking-tight text-black leading-none">
            FREQUENTLY ASKED QUESTIONS
          </h2>
          <p className="text-xs md:text-sm text-neutral-500 max-w-md mx-auto leading-relaxed">
            Have questions about cosmetic dental services, sedation, or care plans? We’ve gathered answers to our most common guest inquiries.
          </p>
        </div>

        {/* Accordions */}
        <div className="border-t border-neutral-100 flex flex-col">
          {faqs.map((faq, i) => {
            const open = openIdx === i;
            return (
              <div key={i} className="border-b border-neutral-100 py-5 transition-colors duration-200">
                <button
                  onClick={() => setOpenIdx(open ? null : i)}
                  className="w-full flex justify-between items-center text-left py-2 group cursor-pointer"
                >
                  <span className="text-sm md:text-base font-bold text-black group-hover:text-neutral-600 transition-colors">
                    {faq.q}
                  </span>
                  <div className={`p-1.5 rounded-full bg-stone-50 border border-neutral-100 text-black transition-transform duration-300 ${open ? 'rotate-180' : ''}`}>
                    <ChevronDown className="w-4 h-4" />
                  </div>
                </button>
                <div
                  className={`grid transition-all duration-300 ease-in-out ${
                    open ? 'grid-rows-[1fr] opacity-100 mt-3' : 'grid-rows-[0fr] opacity-0'
                  }`}
                >
                  <div className="overflow-hidden">
                    <p className="text-xs md:text-sm text-neutral-500 leading-relaxed pr-6">
                      {faq.a}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

// PREMIUM FOOTER
const ClinicFooter: React.FC<{
  onPageChange: (page: 'home' | 'services' | 'about' | 'contact') => void;
  triggerToast: (msg: string) => void;
}> = ({ onPageChange, triggerToast }) => {
  return (
    <footer className="bg-stone-900 text-white select-none">
      <div className="max-w-7xl mx-auto py-16 px-4 md:px-10 grid grid-cols-1 md:grid-cols-12 gap-8 items-start border-b border-white/5">
        
        {/* Left Column (Brand info) */}
        <div className="col-span-1 md:col-span-5 space-y-6">
          <div className="flex items-center gap-2 cursor-pointer" onClick={() => { onPageChange('home'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}>
            <span className="text-xl font-bold tracking-widest text-white uppercase">DENTAL HEALTH</span>
          </div>
          <p className="text-xs text-neutral-400 max-w-sm leading-relaxed">
            A premium biological and cosmetic dental studio operating at the intersection of medical science, human artistry, and luxury healthcare. Based in Park Avenue, NY.
          </p>
          <div className="flex gap-4">
            <button
              onClick={() => triggerToast("Directing to Instagram smile gallery.")}
              className="text-xs font-semibold text-neutral-400 hover:text-white transition-colors cursor-pointer"
            >
              Instagram
            </button>
            <span className="text-neutral-700">|</span>
            <button
              onClick={() => triggerToast("Directing to LinkedIn credentials.")}
              className="text-xs font-semibold text-neutral-400 hover:text-white transition-colors cursor-pointer"
            >
              LinkedIn
            </button>
            <span className="text-neutral-700">|</span>
            <button
              onClick={() => triggerToast("Directing to Google Maps reviews.")}
              className="text-xs font-semibold text-neutral-400 hover:text-white transition-colors cursor-pointer"
            >
              Google Reviews
            </button>
          </div>
        </div>

        {/* Center Column: Quick Navigation */}
        <div className="col-span-1 md:col-span-3 space-y-4">
          <h4 className="text-xs font-bold uppercase tracking-wider text-neutral-400">Navigation</h4>
          <ul className="space-y-2 text-xs">
            {['home', 'services', 'about', 'contact'].map((pg) => (
              <li key={pg}>
                <button
                  onClick={() => {
                    onPageChange(pg as any);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="text-neutral-400 hover:text-white transition-colors uppercase font-bold cursor-pointer"
                >
                  {pg === 'home' ? 'Home Portal' : pg === 'services' ? 'Dental Treatments' : pg === 'about' ? 'Clinical Staff' : 'Appointment Scheduler'}
                </button>
              </li>
            ))}
          </ul>
        </div>

        {/* Right Column: Direct Contact Info */}
        <div className="col-span-1 md:col-span-4 space-y-4">
          <h4 className="text-xs font-bold uppercase tracking-wider text-neutral-400 font-mono font-bold">Park Avenue Suites</h4>
          <div className="space-y-3 text-xs">
            <div className="flex items-start gap-2 text-neutral-400">
              <MapPin className="w-4 h-4 shrink-0 text-white mt-0.5" />
              <span>450 Park Avenue, 14th Floor, New York, NY 10022</span>
            </div>
            <div className="flex items-center gap-2 text-neutral-400">
              <Clock className="w-4 h-4 shrink-0 text-white" />
              <span>Mon - Fri: 8 AM - 7 PM, Sat: 9 AM - 3 PM</span>
            </div>
            <div className="flex items-center gap-2 text-neutral-400">
              <Clock className="w-4 h-4 shrink-0 text-amber-400" />
              <span className="text-amber-400 font-semibold">24/7 Emergency Triage Available</span>
            </div>
          </div>
        </div>

      </div>

      {/* Under footer */}
      <div className="max-w-7xl mx-auto py-6 px-4 md:px-10 flex flex-col md:flex-row justify-between items-center gap-4 text-[10px] text-neutral-500 font-medium">
        <span>© {new Date().getFullYear()} Dental Health Concierge LLC. All rights reserved.</span>
        <div className="flex gap-4">
          <button onClick={() => triggerToast("Displaying privacy disclosures...")} className="hover:text-white transition-colors cursor-pointer">Privacy Disclosure</button>
          <span>•</span>
          <button onClick={() => triggerToast("Displaying biological certifications...")} className="hover:text-white transition-colors cursor-pointer">ADA Compliance Statement</button>
        </div>
      </div>
    </footer>
  );
};

// MAIN LANDING PAGE
export default function Page() {
  const [showSplash, setShowSplash] = useState(true);
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeServiceIdx, setActiveServiceIdx] = useState(0);
  const [toast, setToast] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState<'home' | 'services' | 'about' | 'contact'>('home');
  const [selectedServiceForBooking, setSelectedServiceForBooking] = useState<string>('General Consultation');

  const isMobile = useIsMobile();

  // Element state for reactive positions calculation
  const [section1El, setSection1El] = useState<HTMLElement | null>(null);
  const [section2El, setSection2El] = useState<HTMLElement | null>(null);

  // Refs for positions calculation
  const section1Ref = useRef<HTMLElement | null>(null);
  const s1CardsRef = useRef<(HTMLElement | null)[]>([]);
  const s1MaskPositions = useMaskPositions(section1El, s1CardsRef);
  const s1ImageWidth = useImageWidth(HERO_IMAGE, section1El);

  const section2Ref = useRef<HTMLElement | null>(null);
  const s2CardsRef = useRef<(HTMLElement | null)[]>([]);
  const s2MaskPositions = useMaskPositions(section2El, s2CardsRef);
  const s2ImageWidth = useImageWidth(SECTION2_IMAGE, section2El);

  // Staggered reveals
  const { containerRef: s1ContainerRef, getAnimStyle: getS1AnimStyle } = useStaggeredReveal(4, 0.1);
  const { containerRef: s2ContainerRef, getAnimStyle: getS2AnimStyle } = useStaggeredReveal(4, 0.1);
  const { containerRef: s3ContainerRef, getAnimStyle: getS3AnimStyle } = useStaggeredReveal(4, 0.1);

  // Intersection Observers merge with local reveal containerRef
  const setS1Ref = useCallback((el: HTMLElement | null) => {
    section1Ref.current = el;
    s1ContainerRef.current = el;
    setSection1El(el);
  }, [s1ContainerRef]);

  const setS2Ref = useCallback((el: HTMLElement | null) => {
    section2Ref.current = el;
    s2ContainerRef.current = el;
    setSection2El(el);
  }, [s2ContainerRef]);

  const triggerToast = (message: string) => {
    setToast(message);
  };

  useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => setToast(null), 3500);
      return () => clearTimeout(timer);
    }
  }, [toast]);

  // Handle body overflow when menu open
  useEffect(() => {
    if (menuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [menuOpen]);

  return (
    <div className="bg-white min-h-screen relative selection:bg-black selection:text-white">
      {/* 1. Splash Screen */}
      {showSplash && (
        <SplashScreen onComplete={() => setShowSplash(false)} />
      )}

      {/* 2. Fixed Navbar */}
      <Navbar
        menuOpen={menuOpen}
        onMenuOpenChange={setMenuOpen}
        onBookClick={() => {
          setSelectedServiceForBooking('General Consultation');
          setCurrentPage('contact');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        currentPage={currentPage}
        onPageChange={(page) => setCurrentPage(page)}
      />

      {currentPage === 'home' && (
        <>
          {/* SECTION 1 - HERO */}
          <section
            id="home"
        ref={setS1Ref}
        className="h-screen w-full overflow-hidden flex flex-col pt-20 md:pt-24 px-3 md:px-5 pb-1.5 md:pb-2 gap-1.5 md:gap-2 select-none"
      >
        {/* 3 Feature Bars */}
        {featureBars.map((bar, i) => (
          <MaskedCard
            id={`s1-card-${i}`}
            key={i}
            bgImage={HERO_IMAGE}
            position={s1MaskPositions[i]}
            imageWidth={s1ImageWidth}
            focalX={isMobile ? 0.7 : 0.8}
            cardRef={(el) => {
              s1CardsRef.current[i] = el;
            }}
            style={getS1AnimStyle(i)}
            className="w-full h-14 md:h-20 shrink-0 rounded-xl md:rounded-2xl overflow-hidden relative"
          >
            {/* Soft overlay mask */}
            <div className="absolute inset-0 bg-white/10" />
            <span className="flex items-center justify-center h-full text-black text-lg md:text-3xl font-bold text-center relative z-10 tracking-tight">
              {bar}
            </span>
          </MaskedCard>
        ))}

        {/* Main Hero Card (4th card) */}
        <MaskedCard
          id="s1-card-3"
          bgImage={HERO_IMAGE}
          position={s1MaskPositions[3]}
          imageWidth={s1ImageWidth}
          focalX={isMobile ? 0.7 : 0.8}
          cardRef={(el) => {
            s1CardsRef.current[3] = el;
          }}
          style={getS1AnimStyle(3)}
          className="w-full flex-1 min-h-0 rounded-xl md:rounded-2xl overflow-hidden relative"
        >
          <div className="absolute inset-0 bg-white/10" />
          
          {/* Top-left text */}
          <div className="absolute top-4 left-4 md:top-7 md:left-7 text-black text-xs md:text-sm font-semibold leading-4 md:leading-5 max-w-[200px] md:max-w-[300px] z-10">
            We wish to provide professional dental services<br />that match the current technologies
          </div>

          {/* Bottom-left block */}
          <div className="absolute bottom-5 left-3 md:bottom-8 md:left-4 z-10">
            <span className="block text-black text-xs md:text-sm font-semibold mb-1 md:mb-2">
              Trusted Dentist in West New York
            </span>
            <h1 className="text-black text-[clamp(3rem,11vw,11rem)] font-bold leading-[0.79] tracking-tight">
              Dental<br />Care
            </h1>
          </div>

          {/* Bottom-right text */}
          <div className="absolute bottom-6 right-4 md:bottom-10 md:right-8 text-white text-xs md:text-sm font-semibold z-10">
            Free Consultation
          </div>
        </MaskedCard>
      </section>

      {/* SECTION 2 - SMILE GALLERY */}
      <section
        id="services"
        ref={setS2Ref}
        className="min-h-screen md:h-screen w-full overflow-hidden flex flex-col pt-1.5 md:pt-2 px-3 md:px-5 pb-1.5 md:pb-2 gap-1.5 md:gap-2 select-none"
      >
        <div className="flex-1 min-h-0 grid grid-cols-1 md:grid-cols-2 grid-rows-[auto_auto_auto_auto] md:grid-rows-[1fr_1fr_0.8fr] gap-1.5 md:gap-2">
          {/* Card 0 - Top Left ("Smile Gallery") */}
          <MaskedCard
            id="s2-card-0"
            bgImage={SECTION2_IMAGE}
            position={s2MaskPositions[0]}
            imageWidth={s2ImageWidth}
            focalX={isMobile ? 0.65 : 0.8}
            cardRef={(el) => {
              s2CardsRef.current[0] = el;
            }}
            style={getS2AnimStyle(0)}
            className="rounded-xl md:rounded-2xl overflow-hidden relative min-h-[160px] md:min-h-0"
          >
            <div className="absolute inset-0 bg-white/5" />
            <h2 className="absolute top-4 left-5 md:top-6 md:left-7 text-white md:text-black text-2xl md:text-3xl font-bold z-10">
              Smile Gallery
            </h2>
            <p className="absolute bottom-4 left-5 md:bottom-6 md:left-7 text-white md:text-black text-xs md:text-sm font-semibold z-10">
              Our cosmetic dental work
            </p>
          </MaskedCard>

          {/* Card 1 - Top Right (spans 2 rows on desktop) */}
          <MaskedCard
            id="s2-card-1"
            bgImage={SECTION2_IMAGE}
            position={s2MaskPositions[1]}
            imageWidth={s2ImageWidth}
            focalX={isMobile ? 0.65 : 0.8}
            cardRef={(el) => {
              s2CardsRef.current[1] = el;
            }}
            style={getS2AnimStyle(1)}
            className="md:row-span-2 rounded-xl md:rounded-2xl overflow-hidden relative min-h-[200px] md:min-h-0 group"
          >
            <div className="absolute inset-0 bg-white/5" />
            <div className="absolute bottom-16 left-5 md:bottom-20 md:left-7 text-white text-xs md:text-sm font-semibold leading-4 md:leading-5 z-10">
              If you want a gorgeous smile,<br />call us to ask about a smile makeover.
            </div>
            <button
              id="s2-btn-call"
              onClick={() => triggerToast("Direct line: (555) 019-9231. We are ready to take your call!")}
              className="absolute bottom-4 right-4 md:bottom-6 md:right-6 px-5 py-3 md:px-8 md:py-5 bg-white rounded-full text-black text-base md:text-xl font-bold z-10 hover:scale-105 transition-all duration-300 shadow-lg active:scale-95"
            >
              Call Us
            </button>
          </MaskedCard>

          {/* Card 2 - Bottom Left ("Smile makeover") */}
          <MaskedCard
            id="s2-card-2"
            bgImage={SECTION2_IMAGE}
            position={s2MaskPositions[2]}
            imageWidth={s2ImageWidth}
            focalX={isMobile ? 0.65 : 0.8}
            cardRef={(el) => {
              s2CardsRef.current[2] = el;
            }}
            style={getS2AnimStyle(2)}
            className="rounded-xl md:rounded-2xl overflow-hidden relative min-h-[160px] md:min-h-0"
          >
            <div className="absolute inset-0 bg-white/5" />
            <h2 className="absolute top-4 left-5 md:top-6 md:left-7 text-white md:text-black text-[clamp(3rem,7vw,6rem)] font-bold leading-[0.9] z-10">
              Smile<br />makeover
            </h2>
          </MaskedCard>

          {/* Card 3 - Bottom Full Width (Services) */}
          <MaskedCard
            id="s2-card-3"
            bgImage={SECTION2_IMAGE}
            position={s2MaskPositions[3]}
            imageWidth={s2ImageWidth}
            focalX={isMobile ? 0.65 : 0.8}
            cardRef={(el) => {
              s2CardsRef.current[3] = el;
            }}
            style={getS2AnimStyle(3)}
            className="col-span-1 md:col-span-2 rounded-xl md:rounded-2xl overflow-hidden relative min-h-[220px] md:min-h-0"
          >
            <div className="absolute inset-0 bg-black/5" />
            <div className="absolute inset-0 z-10 flex flex-wrap md:flex-nowrap gap-1.5 md:gap-2 p-2 md:p-3">
              {servicesData.map((svc, idx) => {
                const active = activeServiceIdx === idx;
                return (
                  <div
                    key={idx}
                    id={`s2-svc-${idx}`}
                    onClick={() => setActiveServiceIdx(idx)}
                    className={`flex-1 min-w-[calc(50%-4px)] md:min-w-0 rounded-xl md:rounded-2xl p-3 md:p-5 flex flex-col justify-between transition-all duration-300 cursor-pointer ${
                      active
                        ? 'bg-white/90 backdrop-blur-md text-black shadow-lg scale-[1.01]'
                        : 'bg-white/20 backdrop-blur-xl text-white hover:bg-white/30'
                    }`}
                  >
                    <h3 className="text-xl md:text-3xl font-bold leading-[1.05] whitespace-pre-line tracking-tight">
                      {svc.name}
                    </h3>
                    {svc.num ? (
                      <div
                        className={`self-end w-8 h-8 md:w-12 md:h-12 rounded-full border flex items-center justify-center text-xs md:text-sm font-semibold transition-colors duration-300 ${
                          active ? 'border-black text-black' : 'border-white text-white'
                        }`}
                      >
                        {svc.num}
                      </div>
                    ) : (
                      <div className="self-end w-8 h-8 md:w-12 md:h-12" />
                    )}
                  </div>
                );
              })}
            </div>
          </MaskedCard>
        </div>
      </section>

      {/* SECTION 3 - IMPLANT DENTISTRY */}
      <section
        id="about"
        ref={s3ContainerRef}
        className="min-h-screen md:h-screen w-full overflow-hidden flex flex-col pt-1.5 md:pt-2 px-3 md:px-5 pb-1.5 md:pb-2 gap-1.5 md:gap-2 select-none"
      >
        <div className="flex-1 min-h-0 grid grid-cols-1 md:grid-cols-2 gap-1.5 md:gap-2">
          {/* LEFT COLUMN */}
          <div className="flex flex-col gap-1.5 md:gap-2 flex-1 min-h-0" id="s3-left-col">
            {/* 1. Heading Card */}
            <div
              id="s3-heading-card"
              style={getS3AnimStyle(0)}
              className="rounded-xl md:rounded-2xl bg-stone-50 p-5 md:p-7 flex flex-col justify-between flex-[1.2] min-h-[180px] md:min-h-0"
            >
              <h2 className="text-[clamp(3rem,7vw,6.5rem)] font-bold leading-[0.95] text-black tracking-tight">
                Implant<br />Dentistry
              </h2>
              <p className="text-xs md:text-sm font-semibold text-black">
                Restore Missing Teeth
              </p>
            </div>

            {/* 2. Two Image Cards (side by side) */}
            <div
              id="s3-images-wrapper"
              style={getS3AnimStyle(1)}
              className="flex gap-1.5 md:gap-2 flex-1 min-h-[140px] md:min-h-0"
            >
              <div className="flex-1 rounded-xl md:rounded-2xl overflow-hidden bg-stone-50 relative group">
                <img
                  src={SECTION3_IMG1}
                  alt="Dental implant procedure"
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  referrerPolicy="no-referrer"
                />
              </div>
              <div className="flex-1 rounded-xl md:rounded-2xl overflow-hidden bg-stone-50 relative group">
                <img
                  src={SECTION3_IMG2}
                  alt="Dental restoration"
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  referrerPolicy="no-referrer"
                />
              </div>
            </div>

            {/* 3. Consultation Card */}
            <div
              id="s3-consultation-card"
              style={getS3AnimStyle(2)}
              className="rounded-xl md:rounded-2xl bg-zinc-200 p-5 md:p-7 flex items-end justify-between flex-[0.8] min-h-[160px] md:min-h-0"
            >
              <div className="flex flex-col items-start text-left">
                <p className="text-xs md:text-sm font-semibold text-black mb-2 md:mb-3">
                  Consultation
                </p>
                <h3 className="text-xl md:text-3xl font-bold text-black leading-6 md:leading-8 tracking-tight">
                  Dental<br />Restoration<br />Services
                </h3>
              </div>
              <button
                id="s3-btn-book"
                onClick={() => triggerToast("Registration portal is ready! Setting up your dental profile.")}
                className="px-5 py-3 md:px-8 md:py-5 bg-white rounded-full text-black text-base md:text-xl font-bold hover:scale-105 transition-transform duration-300 shadow-md active:scale-95"
              >
                Book Online
              </button>
            </div>
          </div>

          {/* RIGHT COLUMN: Single tall image card */}
          <div
            id="s3-right-col"
            style={getS3AnimStyle(3)}
            className="rounded-xl md:rounded-2xl overflow-hidden relative min-h-[350px] md:min-h-0 flex-1 md:h-full group"
          >
            <img
              src={SECTION3_BG}
              alt="Smiling patient"
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-102"
              referrerPolicy="no-referrer"
            />

            {/* Overlay container */}
            <div className="absolute bottom-3 left-3 right-3 md:bottom-5 md:left-5 md:right-5 flex gap-1.5 md:gap-2">
              
              {/* Overlay Card 1 (white, left) */}
              <div
                id="s3-overlay-card-1"
                onClick={() => triggerToast("Viewing detailed Dental Implant procedures...")}
                className="flex-1 bg-white rounded-xl md:rounded-2xl p-3 md:p-5 flex flex-col justify-between h-36 md:h-52 hover:bg-neutral-50 transition-colors duration-300 cursor-pointer shadow-lg"
              >
                <h4 className="text-lg md:text-2xl font-bold text-black leading-5 md:leading-7 text-left tracking-tight">
                  The Process<br />of Installing<br />Implants
                </h4>
                <div className="self-end w-9 h-9 md:w-12 md:h-12 rounded-full border border-black flex items-center justify-center text-black hover:bg-black hover:text-white transition-colors duration-200">
                  <svg
                    width="14"
                    height="14"
                    viewBox="0 0 14 14"
                    fill="none"
                    className="rotate-[-45deg]"
                  >
                    <path
                      d="M1 7h12m0 0L8 2m5 5L8 12"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>
              </div>

              {/* Overlay Card 2 (glass, right) */}
              <div
                id="s3-overlay-card-2"
                onClick={() => triggerToast("Displaying expert tips on Caring for Dental Implants...")}
                className="flex-1 bg-white/20 backdrop-blur-xl rounded-xl md:rounded-2xl p-3 md:p-5 flex flex-col justify-between h-36 md:h-52 hover:bg-white/30 transition-colors duration-300 cursor-pointer shadow-lg"
              >
                <h4 className="text-lg md:text-2xl font-bold text-white leading-5 md:leading-7 text-left tracking-tight">
                  Caring<br />for Dental<br />Implants
                </h4>
                <div className="self-end w-9 h-9 md:w-12 md:h-12 rounded-full border border-white flex items-center justify-center text-white hover:bg-white hover:text-black transition-colors duration-200">
                  <svg
                    width="14"
                    height="14"
                    viewBox="0 0 14 14"
                    fill="none"
                    className="rotate-[-45deg]"
                  >
                    <path
                      d="M1 7h12m0 0L8 2m5 5L8 12"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>
              </div>

            </div>
          </div>
        </div>
      </section>

      {/* SECTION 4 - INTERACTIVE BEFORE/AFTER SLIDER */}
      <BeforeAfterSection triggerToast={triggerToast} />

      {/* SECTION 5 - CLINICAL TECHNOLOGY BENTO GRID */}
      <TechBentoSection triggerToast={triggerToast} />

      {/* SECTION 6 - FAQ ACCORDION */}
      <FaqSection />
        </>
      )}

      {currentPage === 'services' && (
        <ServicesPage
          onBookService={(serviceName) => {
            setSelectedServiceForBooking(serviceName);
            setCurrentPage('contact');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          triggerToast={triggerToast}
        />
      )}

      {currentPage === 'about' && (
        <AboutPage triggerToast={triggerToast} />
      )}

      {currentPage === 'contact' && (
        <ContactPage
          initialService={selectedServiceForBooking}
          triggerToast={triggerToast}
        />
      )}

      {/* PREMIUM CLINICAL FOOTER */}
      <ClinicFooter
        onPageChange={(page) => setCurrentPage(page)}
        triggerToast={triggerToast}
      />

      {/* Elegant Toast Notifications */}
      {toast && (
        <div
          id="toast-notification"
          className="fixed bottom-6 right-6 z-50 bg-black text-white text-sm font-semibold px-6 py-4 rounded-full shadow-2xl transition-all duration-300 animate-bounce"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
