import React, { useState } from "react";
import { motion, useScroll, useTransform, AnimatePresence } from "motion/react";
import { Menu, X, Globe, Ticket, Clock } from "lucide-react";
import { SimpleCarousel } from "./components/SimpleCarousel";
import LotteryMachine from "./components/LotteryMachine";
import About from "./pages/About";
import Games from "./pages/Games";
import Terms from "./pages/Terms";
import Privacy from "./pages/Privacy";
import Support from "./pages/Support";
import LearnMore from "./pages/LearnMore";
import Glossary from "./pages/Glossary";
import ResponsibleGaming from "./pages/ResponsibleGaming";
import FAQ from "./pages/FAQ";
import { LuckyNumberGenerator } from "./components/LuckyNumberGenerator";
import { DrawCountdown } from "./components/DrawCountdown";
import { CartProvider } from "./contexts/CartContext";
import { ProfileProvider, useProfile } from "./contexts/ProfileContext";
import { useTranslation } from "./utils/translations";
import globeImage from 'figma:asset/77540441305bba57d57fb61a1ede2b8865c48d22.png';
import heroImage from 'figma:asset/99317cf3cfbc7bb5495d92b3f832cb854b07a1be.png';
import cloudsBgImage from 'figma:asset/33f5f72e22ef615bf133d84f8b94e36b4ec6f63a.png';
import goldenGlobeIcon from 'figma:asset/00806dc7643e000c22283798556efca98932977c.png';
import goldenTicketIcon from 'figma:asset/7f2ff9a4e4322f37cadccb37e81627f8338d03a2.png';
import globeLogo from 'figma:asset/ec9141a2fb78da64a7d122701f7402ff367746de.png';
import goldenClockIcon from 'figma:asset/5292b1c739579c7cafcc908219efe75b3086a174.png';
import desktopPreviewImage from 'figma:asset/30c46b6e6a5129bc3b497177c11e175c388aac8d.png';
import mobilePreviewImage from 'figma:asset/49ddad3e4da05b3c01eb9ee191be6c306c67b9a6.png';

export default function App() {
  return (
    <ProfileProvider>
      <CartProvider>
        <AppContent />
      </CartProvider>
    </ProfileProvider>
  );
}

function AppContent() {
  const { userProfile } = useProfile();
  const t = useTranslation(userProfile.language);
  const [currentPage, setCurrentPage] = useState("home");
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authMode, setAuthMode] = useState("initial"); // "initial", "signin", "register"
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [autoOpenQuickPlay, setAutoOpenQuickPlay] = useState(false);
  
  // Form states
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [username, setUsername] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  // Parallax effect for hero section
  const { scrollY } = useScroll();
  const yBg = useTransform(scrollY, [0, 1000], [0, 300]);
  const opacity = useTransform(scrollY, [0, 500], [1, 0]);

  const handleNavigate = (page: string) => {
    setCurrentPage(page);
    setMobileMenuOpen(false);
    window.scrollTo(0, 0);
  };
  
  // Quick authentication helper
  const handleQuickAuth = () => {
    setIsAuthenticated(true);
    setCurrentPage("machine");
  };

  const handleLaunchMachine = () => {
    setCurrentPage("machine");
  };

  const handleSignIn = (e: React.FormEvent) => {
    e.preventDefault();
    // Mock authentication
    setIsAuthenticated(true);
    setShowAuthModal(false);
    setAutoOpenQuickPlay(true);
    setCurrentPage("machine");
    // Reset form
    setEmail("");
    setPassword("");
  };

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    // Mock registration
    setIsAuthenticated(true);
    setShowAuthModal(false);
    setAutoOpenQuickPlay(true);
    setCurrentPage("machine");
    // Reset form
    setEmail("");
    setPassword("");
    setUsername("");
    setConfirmPassword("");
  };

  const handlePlayAsGuest = () => {
    setIsAuthenticated(false);
    setShowAuthModal(false);
    setAutoOpenQuickPlay(true);
    setCurrentPage("machine");
  };

  const closeAuthModal = () => {
    setShowAuthModal(false);
    setAuthMode("initial");
    // Reset form
    setEmail("");
    setPassword("");
    setUsername("");
    setConfirmPassword("");
  };

  const handleBackToHome = () => {
    setCurrentPage("home");
    setAutoOpenQuickPlay(false);
  };

  // Render full-page lottery machine for authenticated users
  if (currentPage === "machine" && isAuthenticated) {
    return <LotteryMachine isGuest={false} onBack={handleBackToHome} autoOpenQuickPlay={autoOpenQuickPlay} />;
  }

  // Render full-page lottery machine for guest users
  if (currentPage === "machine" && !isAuthenticated) {
    return <LotteryMachine isGuest={true} onBack={handleBackToHome} autoOpenQuickPlay={autoOpenQuickPlay} />;
  }

  // Render page content based on routing
  let pageContent;
  
  if (currentPage === "about") {
    pageContent = <About onNavigate={handleNavigate} />;
  } else if (currentPage === "games") {
    pageContent = <Games onNavigate={handleNavigate} onLaunchMachine={handleLaunchMachine} />;
  } else if (currentPage === "learnmore") {
    pageContent = <LearnMore onNavigate={handleNavigate} onLaunchMachine={handleLaunchMachine} />;
  } else if (currentPage === "glossary") {
    pageContent = <Glossary onNavigate={handleNavigate} />;
  } else if (currentPage === "faq") {
    pageContent = <FAQ onNavigate={handleNavigate} />;
  } else if (currentPage === "terms") {
    pageContent = <Terms onNavigate={handleNavigate} />;
  } else if (currentPage === "privacy") {
    pageContent = <Privacy onNavigate={handleNavigate} />;
  } else if (currentPage === "support") {
    pageContent = <Support onNavigate={handleNavigate} />;
  } else if (currentPage === "responsible-gaming") {
    pageContent = <ResponsibleGaming onNavigate={handleNavigate} />;
  }
  
  // If we have page content (not home), render it with auth modal overlay
  if (pageContent) {
    return (
      <>
        {pageContent}
        {showAuthModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-6 md:p-8 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between mb-4 md:mb-6">
                <h2 className="text-xl md:text-2xl font-bold text-white">
                  {authMode === "initial" ? t('welcomeTitle') : authMode === "signin" ? t('signIn') : t('register')}
                </h2>
                <button className="text-white/60 hover:text-white transition-colors text-2xl md:text-3xl leading-none" onClick={closeAuthModal}>
                  ×
                </button>
              </div>

              {authMode === "initial" && (
                <div className="flex flex-col sm:flex-row items-center justify-center gap-3 md:gap-4">
                  <button
                    className="w-full sm:w-auto px-6 md:px-8 py-3 md:py-4 bg-gradient-to-r from-cyan-500 to-blue-600 rounded-full text-white font-bold text-base md:text-lg shadow-lg shadow-cyan-500/50 transition-all hover:shadow-cyan-500/70"
                    onClick={() => setAuthMode("signin")}
                  >
                    {t('signIn')}
                  </button>
                  <button
                    className="w-full sm:w-auto px-6 md:px-8 py-3 md:py-4 bg-gradient-to-r from-cyan-500 to-blue-600 rounded-full text-white font-bold text-base md:text-lg shadow-lg shadow-cyan-500/50 transition-all hover:shadow-cyan-500/70"
                    onClick={() => setAuthMode("register")}
                  >
                    {t('register')}
                  </button>
                  <button
                    className="w-full sm:w-auto px-6 md:px-8 py-3 md:py-4 bg-white/10 backdrop-blur-md border border-white/20 rounded-full text-white font-bold text-base md:text-lg transition-all hover:bg-white/20"
                    onClick={handlePlayAsGuest}
                  >
                    Play as Guest
                  </button>
                </div>
              )}

              {authMode === "signin" && (
                <form onSubmit={handleSignIn}>
                  <div className="mb-4">
                    <label className="block text-sm font-bold text-white mb-2" htmlFor="email">
                      Email
                    </label>
                    <input
                      className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                      id="email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                    />
                  </div>
                  <div className="mb-6">
                    <label className="block text-sm font-bold text-white mb-2" htmlFor="password">
                      Password
                    </label>
                    <input
                      className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                      id="password"
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <button
                      className="bg-gradient-to-r from-cyan-500 to-blue-600 hover:bg-gradient-to-r from-cyan-600 to-blue-700 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline"
                      type="submit"
                    >
                      Sign In
                    </button>
                    <a
                      className="inline-block align-baseline font-bold text-sm text-white hover:text-blue-800"
                      href="#"
                      onClick={() => setAuthMode("register")}
                    >
                      Don't have an account? Register
                    </a>
                  </div>
                </form>
              )}

              {authMode === "register" && (
                <form onSubmit={handleRegister}>
                  <div className="mb-4">
                    <label className="block text-sm font-bold text-white mb-2" htmlFor="username">
                      Username
                    </label>
                    <input
                      className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                      id="username"
                      type="text"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      required
                    />
                  </div>
                  <div className="mb-4">
                    <label className="block text-sm font-bold text-white mb-2" htmlFor="reg-email">
                      Email
                    </label>
                    <input
                      className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                      id="reg-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                    />
                  </div>
                  <div className="mb-4">
                    <label className="block text-sm font-bold text-white mb-2" htmlFor="reg-password">
                      Password
                    </label>
                    <input
                      className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                      id="reg-password"
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                    />
                  </div>
                  <div className="mb-6">
                    <label className="block text-sm font-bold text-white mb-2" htmlFor="confirmPassword">
                      Confirm Password
                    </label>
                    <input
                      className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                      id="confirmPassword"
                      type="password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      required
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <button
                      className="bg-gradient-to-r from-cyan-500 to-blue-600 hover:bg-gradient-to-r from-cyan-600 to-blue-700 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline"
                      type="submit">
                      Register
                    </button>
                    <a
                      className="inline-block align-baseline font-bold text-sm text-white hover:text-blue-800"
                      href="#"
                      onClick={() => setAuthMode("signin")}
                    >
                      Already have an account? Sign In
                    </a>
                  </div>
                </form>
              )}
            </div>
          </div>
        )}
      </>
    );
  }

  return (
    <div className="relative w-full min-h-screen overflow-hidden bg-gradient-to-br from-slate-900 via-blue-950 to-purple-950">
      {/* Navigation */}
      <nav className="relative z-10 flex items-center justify-between p-4 md:p-6">
        <button onClick={() => handleNavigate('home')} className="flex items-center space-x-3 cursor-pointer group">
          <div className="w-10 h-10 md:w-12 md:h-12 rounded-full overflow-hidden ring-2 ring-yellow-400/30 group-hover:ring-yellow-400/50 transition-all">
            <img src={globeLogo} alt="All Lotto Globe" className="w-full h-full object-cover" />
          </div>
          <span className="text-xl md:text-2xl tracking-wide bg-gradient-to-r from-yellow-200 via-yellow-400 to-yellow-200 bg-clip-text text-transparent" style={{ fontFamily: 'Georgia, serif', fontWeight: 700 }}>
            ALL LOTTO
          </span>
        </button>
        <div className="flex items-center space-x-3 md:space-x-6">
          <button onClick={() => handleNavigate('home')} className="hidden sm:block text-white hover:text-white transition-colors text-sm md:text-base">
            Home
          </button>
          <button onClick={() => handleNavigate('games')} className="hidden sm:block text-white/80 hover:text-white transition-colors text-sm md:text-base">
            Games
          </button>
          <button onClick={() => handleNavigate('faq')} className="hidden sm:block text-white/80 hover:text-white transition-colors text-sm md:text-base">
            FAQ
          </button>
          <button onClick={() => handleNavigate('about')} className="hidden sm:block text-white/80 hover:text-white transition-colors text-sm md:text-base">
            About
          </button>

          {/* Mobile Menu Button */}
          <button 
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="sm:hidden p-2 text-white/80 hover:text-white transition-colors"
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </nav>

      {/* Mobile Menu Overlay */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileMenuOpen(false)}
              className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 sm:hidden"
            />
            
            {/* Menu Panel */}
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="fixed top-0 right-0 h-full w-64 bg-slate-900/95 backdrop-blur-xl border-l border-white/10 z-50 sm:hidden"
            >
              <div className="flex flex-col h-full p-6">
                {/* Close button */}
                <button 
                  onClick={() => setMobileMenuOpen(false)}
                  className="self-end p-2 text-white/80 hover:text-white transition-colors mb-8"
                >
                  <X size={24} />
                </button>

                {/* Menu Items */}
                <nav className="flex flex-col space-y-4">
                  <button 
                    onClick={() => handleNavigate('home')}
                    className="text-left text-white/80 hover:text-white transition-colors text-lg py-2"
                  >
                    Home
                  </button>
                  <button 
                    onClick={() => handleNavigate('games')}
                    className="text-left text-white/80 hover:text-white transition-colors text-lg py-2"
                  >
                    Games
                  </button>
                  <button 
                    onClick={() => handleNavigate('about')}
                    className="text-left text-white/80 hover:text-white transition-colors text-lg py-2"
                  >
                    About
                  </button>
                  <button 
                    onClick={() => handleNavigate('faq')}
                    className="text-left text-white/80 hover:text-white transition-colors text-lg py-2"
                  >
                    FAQ
                  </button>
                </nav>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Hero Section */}
      <div className="relative z-10 flex flex-col items-center justify-center min-h-[calc(100vh-100px)] px-4 md:px-6 pt-12 md:pt-20 text-center">
        {/* Hero Background Image - Lottery Dream Scene with Parallax */}
        <motion.div 
          className="absolute inset-0 overflow-hidden"
          style={{ y: yBg, opacity }}
        >
          <img 
            src={heroImage}
            alt="Lottery dream - balls and luxury items in clouds"
            className="w-full h-[120%] object-cover"
          />
          {/* Dark transparent overlay */}
          <div className="absolute inset-0 bg-black/40" />
          {/* Subtle gradient overlay for text readability */}
          <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-slate-900/30" />
        </motion.div>
        
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="relative z-10"
        >
          {/* Badge */}
          <motion.div
            className="inline-flex items-center space-x-2 bg-gradient-to-r from-purple-400/30 via-pink-400/30 to-cyan-400/30 backdrop-blur-xl border-2 border-white/40 rounded-full px-3 py-1.5 md:px-4 md:py-2 mb-4 md:mb-6 shadow-[0_0_30px_rgba(168,85,247,0.4)]"
            animate={{ y: [0, -5, 0] }}
            transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
          >
            <span className="text-lg md:text-xl drop-shadow-[0_0_10px_rgba(255,255,255,0.8)]">☁️</span>
            <span className="text-white text-xs md:text-base font-bold drop-shadow-[0_0_10px_rgba(255,255,255,0.6)]">Your Complete Lottery Platform</span>
          </motion.div>

          {/* Main Title */}
          <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-8xl font-bold mb-4 md:mb-6 leading-tight px-4">
            <span className="text-white drop-shadow-[0_0_40px_rgba(0,0,0,0.8)] [text-shadow:_0_2px_20px_rgb(0_0_0_/_80%),_0_0_30px_rgb(0_0_0_/_60%)]">
              Play Global with
            </span>
            <br />
            <span className="text-white drop-shadow-[0_0_40px_rgba(0,0,0,0.8)] [text-shadow:_0_2px_20px_rgb(0_0_0_/_80%),_0_0_30px_rgb(0_0_0_/_60%)]">
              ALL LOTTO
            </span>
          </h1>

          {/* Subtitle */}
          <div className="text-base md:text-xl text-white max-w-2xl mx-auto mb-6 md:mb-10 px-4 drop-shadow-[0_0_20px_rgba(255,255,255,0.6)] [text-shadow:_0_0_15px_rgb(255_255_255_/_50%),_2px_2px_8px_rgb(0_0_0_/_60%)] relative">
            <div className="absolute inset-0 bg-gradient-to-br from-white/10 via-white/5 to-white/10 backdrop-blur-sm rounded-2xl -z-10 scale-110" />
            Access the world's biggest lotteries in one place. From Powerball to EuroMillions, 
            play your favorite games with instant number generation and live draw countdowns.
          </div>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 md:gap-4 px-4">
            <motion.button
              className="w-full sm:w-auto px-6 md:px-8 py-3 md:py-4 bg-gradient-to-r from-amber-400/30 via-orange-400/30 to-pink-500/30 backdrop-blur-xl border-2 border-white/40 rounded-full text-white font-bold text-base md:text-lg shadow-[0_0_40px_rgba(251,146,60,0.4)] hover:shadow-[0_0_50px_rgba(251,146,60,0.6)] transition-all hover:from-amber-400/40 hover:via-orange-400/40 hover:to-pink-500/40 [text-shadow:_0_2px_10px_rgb(0_0_0_/_60%)]"
              onClick={handleLaunchMachine}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              {t('startPlaying')} 🎯
            </motion.button>
            <motion.button
              className="w-full sm:w-auto px-6 md:px-8 py-3 md:py-4 bg-gradient-to-r from-cyan-400/30 via-blue-400/30 to-purple-400/30 backdrop-blur-xl border-2 border-white/40 rounded-full text-white font-bold text-base md:text-lg transition-all hover:from-cyan-400/40 hover:via-blue-400/40 hover:to-purple-400/40 shadow-[0_0_30px_rgba(56,189,248,0.4)] hover:shadow-[0_0_40px_rgba(56,189,248,0.6)] [text-shadow:_0_2px_10px_rgb(0_0_0_/_60%)]"
              onClick={() => handleNavigate('learnmore')}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              {t('learnMoreBtn')}
            </motion.button>
          </div>

        </motion.div>
      </div>

      {/* Live Jackpot Ticker */}
      <div className="relative z-10 py-8 overflow-hidden border-y border-white/10 bg-white/5 backdrop-blur-md">
        <div className="absolute inset-0 bg-gradient-to-r from-purple-900/20 via-blue-900/20 to-purple-900/20" />
        
        <div className="relative">
          <motion.div
            className="flex space-x-12 whitespace-nowrap"
            animate={{
              x: [0, -1920],
            }}
            transition={{
              duration: 30,
              repeat: Infinity,
              ease: "linear",
            }}
          >
            {/* First set of jackpots */}
            <div className="flex items-center space-x-12">
              <div className="flex items-center space-x-3 px-6 py-2 bg-gradient-to-r from-yellow-500/20 to-orange-500/20 rounded-full border border-yellow-500/30">
                <span className="text-2xl">🇺🇸</span>
                <div>
                  <p className="text-white/70 text-sm">Powerball</p>
                  <p className="text-white font-bold text-lg">$250,000,000</p>
                </div>
              </div>
              
              <div className="flex items-center space-x-3 px-6 py-2 bg-gradient-to-r from-blue-500/20 to-purple-500/20 rounded-full border border-blue-500/30">
                <span className="text-2xl">🇪🇺</span>
                <div>
                  <p className="text-white/70 text-sm">EuroMillions</p>
                  <p className="text-white font-bold text-lg">€95,000,000</p>
                </div>
              </div>
              
              <div className="flex items-center space-x-3 px-6 py-2 bg-gradient-to-r from-orange-500/20 to-red-500/20 rounded-full border border-orange-500/30">
                <span className="text-2xl">🇺🇸</span>
                <div>
                  <p className="text-white/70 text-sm">Mega Millions</p>
                  <p className="text-white font-bold text-lg">$180,000,000</p>
                </div>
              </div>
              
              <div className="flex items-center space-x-3 px-6 py-2 bg-gradient-to-r from-red-500/20 to-yellow-500/20 rounded-full border border-red-500/30">
                <span className="text-2xl">🇪🇸</span>
                <div>
                  <p className="text-white/70 text-sm">El Gordo</p>
                  <p className="text-white font-bold text-lg">€120,000,000</p>
                </div>
              </div>
              
              <div className="flex items-center space-x-3 px-6 py-2 bg-gradient-to-r from-green-500/20 to-emerald-500/20 rounded-full border border-green-500/30">
                <span className="text-2xl">🇮🇹</span>
                <div>
                  <p className="text-white/70 text-sm">SuperEnalotto</p>
                  <p className="text-white font-bold text-lg">€45,000,000</p>
                </div>
              </div>
              
              <div className="flex items-center space-x-3 px-6 py-2 bg-gradient-to-r from-cyan-500/20 to-blue-500/20 rounded-full border border-cyan-500/30">
                <span className="text-2xl">🇦🇺</span>
                <div>
                  <p className="text-white/70 text-sm">Powerball AU</p>
                  <p className="text-white font-bold text-lg">AU$40,000,000</p>
                </div>
              </div>
            </div>
            
            {/* Duplicate set for seamless loop */}
            <div className="flex items-center space-x-12">
              <div className="flex items-center space-x-3 px-6 py-2 bg-gradient-to-r from-yellow-500/20 to-orange-500/20 rounded-full border border-yellow-500/30">
                <span className="text-2xl">🇺🇸</span>
                <div>
                  <p className="text-white/70 text-sm">Powerball</p>
                  <p className="text-white font-bold text-lg">$250,000,000</p>
                </div>
              </div>
              
              <div className="flex items-center space-x-3 px-6 py-2 bg-gradient-to-r from-blue-500/20 to-purple-500/20 rounded-full border border-blue-500/30">
                <span className="text-2xl">🇪🇺</span>
                <div>
                  <p className="text-white/70 text-sm">EuroMillions</p>
                  <p className="text-white font-bold text-lg">€95,000,000</p>
                </div>
              </div>
              
              <div className="flex items-center space-x-3 px-6 py-2 bg-gradient-to-r from-orange-500/20 to-red-500/20 rounded-full border border-orange-500/30">
                <span className="text-2xl">🇺🇸</span>
                <div>
                  <p className="text-white/70 text-sm">Mega Millions</p>
                  <p className="text-white font-bold text-lg">$180,000,000</p>
                </div>
              </div>
              
              <div className="flex items-center space-x-3 px-6 py-2 bg-gradient-to-r from-red-500/20 to-yellow-500/20 rounded-full border border-red-500/30">
                <span className="text-2xl">🇪🇸</span>
                <div>
                  <p className="text-white/70 text-sm">El Gordo</p>
                  <p className="text-white font-bold text-lg">€120,000,000</p>
                </div>
              </div>
              
              <div className="flex items-center space-x-3 px-6 py-2 bg-gradient-to-r from-green-500/20 to-emerald-500/20 rounded-full border border-green-500/30">
                <span className="text-2xl">🇮🇹</span>
                <div>
                  <p className="text-white/70 text-sm">SuperEnalotto</p>
                  <p className="text-white font-bold text-lg">€45,000,000</p>
                </div>
              </div>
              
              <div className="flex items-center space-x-3 px-6 py-2 bg-gradient-to-r from-cyan-500/20 to-blue-500/20 rounded-full border border-cyan-500/30">
                <span className="text-2xl">🇦🇺</span>
                <div>
                  <p className="text-white/70 text-sm">Powerball AU</p>
                  <p className="text-white font-bold text-lg">AU$40,000,000</p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Global Lottery Section with Interactive Globe */}
      <div className="relative z-10 py-16 md:py-20 px-4 md:px-6 overflow-hidden">
        {/* Gradient Background with subtle texture */}
        <div 
          className="absolute inset-0 z-0"
          style={{
            background: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 25%, #0f3460 50%, #533483 75%, #5c4d7d 100%)',
          }}
        />
        {/* Subtle overlay pattern for texture */}
        <div 
          className="absolute inset-0 z-0 opacity-10"
          style={{
            backgroundImage: `url('${cloudsBgImage}')`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            backgroundRepeat: 'no-repeat',
            mixBlendMode: 'soft-light',
          }}
        />
        
        <div className="max-w-6xl mx-auto relative z-10">
          <motion.div
            className="text-center mb-12 md:mb-16"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-white mb-4">
              Bet on Lotteries From Around The <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-500">World</span>
            </h2>
            <p className="text-base md:text-lg lg:text-xl text-white/70 max-w-3xl mx-auto px-4">
              Bet on the biggest jackpots from every continent. From the American Powerball to European EuroMillions,
              your fortune knows no borders in the Galaxy Cash universe.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 md:gap-12 items-center">
            {/* Interactive Globe */}
            <motion.div
              className="relative flex items-center justify-center"
              initial={{ opacity: 0, scale: 0.8 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
            >
              <div className="relative w-[280px] h-[280px] sm:w-[400px] sm:h-[400px] lg:w-[500px] lg:h-[500px]">
                {/* Earth Globe */}
                <div 
                  className="absolute inset-0 rounded-full overflow-hidden shadow-2xl"
                  style={{
                    boxShadow: "0 0 60px rgba(59,130,246,0.5), inset -30px -30px 60px rgba(0,0,0,0.3)",
                  }}
                >
                  <div
                    className="w-full h-full"
                    style={{
                      backgroundImage: `url('${globeImage}')`,
                      backgroundSize: '130%',
                      backgroundPosition: 'center center',
                      backgroundRepeat: 'no-repeat',
                    }}
                  />
                </div>

                {/* Subtle glow */}
                <div className="absolute inset-0 rounded-full bg-blue-400/10 blur-2xl scale-110" />
              </div>
            </motion.div>

            {/* Stats and Info */}
            <div className="space-y-6">
              <motion.div
                className="bg-white/5 backdrop-blur-md border border-white/10 rounded-xl p-6"
                initial={{ opacity: 0, x: 20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.2 }}
              >
                <div className="flex items-center space-x-4 mb-3">
                  <div className="w-12 h-12 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-lg flex items-center justify-center border-2 border-pink-500">
                    <Globe className="w-7 h-7 text-white" />
                  </div>
                  <div>
                    <h4 className="text-xl font-bold text-white">5 Continents</h4>
                    <p className="text-white/60">Global Access</p>
                  </div>
                </div>
                <p className="text-white/70">
                  Play lotteries from North America, Europe, South America, Asia, and Australia all in one platform.
                </p>
              </motion.div>

              <motion.div
                className="bg-white/5 backdrop-blur-md border border-white/10 rounded-xl p-6"
                initial={{ opacity: 0, x: 20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.3 }}
              >
                <div className="flex items-center space-x-4 mb-3">
                  <div className="w-12 h-12 bg-gradient-to-br from-purple-400 to-pink-500 rounded-lg flex items-center justify-center border-2 border-pink-500">
                    <Ticket className="w-7 h-7 text-white" />
                  </div>
                  <div>
                    <h4 className="text-xl font-bold text-white">12+ Games</h4>
                    <p className="text-white/60">Diverse Selection</p>
                  </div>
                </div>
                <p className="text-white/70">
                  Choose from the world's most popular lottery games with jackpots ranging from millions to billions.
                </p>
              </motion.div>

              <motion.div
                className="bg-white/5 backdrop-blur-md border border-white/10 rounded-xl p-6"
                initial={{ opacity: 0, x: 20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.4 }}
              >
                <div className="flex items-center space-x-4 mb-3">
                  <div className="w-12 h-12 bg-gradient-to-br from-cyan-400 to-blue-500 rounded-lg flex items-center justify-center border-2 border-pink-500">
                    <Clock className="w-7 h-7 text-white" />
                  </div>
                  <div>
                    <h4 className="text-xl font-bold text-white">24/7 Drawings</h4>
                    <p className="text-white/60">Never Miss Out</p>
                  </div>
                </div>
                <p className="text-white/70">
                  With games across multiple time zones, there's always a drawing happening somewhere in the world.
                </p>
              </motion.div>
            </div>
          </div>
        </div>
      </div>

      {/* Legal Betting Section */}
      <div className="relative z-10 py-16 md:py-20 px-4 md:px-6 overflow-hidden">
        {/* Gradient Background */}
        <div 
          className="absolute inset-0 z-0"
          style={{
            background: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 25%, #0f3460 50%, #533483 75%, #5c4d7d 100%)',
          }}
        />
        {/* Subtle overlay pattern for texture */}
        <div 
          className="absolute inset-0 z-0 opacity-10"
          style={{
            backgroundImage: `url('${cloudsBgImage}')`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            backgroundRepeat: 'no-repeat',
            mixBlendMode: 'soft-light',
          }}
        />
        
        <div className="max-w-6xl mx-auto relative z-10">
          <motion.div
            className="text-center mb-10 md:mb-12"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <div className="inline-flex items-center space-x-2 bg-gradient-to-r from-green-500/20 to-emerald-500/20 backdrop-blur-md border border-green-500/30 rounded-full px-4 md:px-6 py-2 mb-4 md:mb-6">
              <span className="text-xl md:text-2xl">⚖️</span>
              <span className="text-white/90 font-bold text-sm md:text-base">100% Legal & Regulated</span>
            </div>
            <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-white mb-4">
              Bet on Lottery <span className="text-transparent bg-clip-text bg-gradient-to-r from-green-400 to-emerald-500">Outcomes</span>
            </h2>
            <p className="text-base md:text-lg lg:text-xl text-white/70 max-w-3xl mx-auto px-4">
              Even if you can't participate directly in certain lotteries, you can still win big by betting on the outcomes.
              It's legal, regulated, and offers the same massive jackpots.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 md:gap-8 mb-10 md:mb-12">
            {/* Left Card - Traditional Lottery */}
            <motion.div
              className="bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl p-6 md:p-8"
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
            >
              <div className="flex items-center space-x-3 mb-6">
                <div className="w-12 h-12 md:w-14 md:h-14 bg-gradient-to-br from-red-400 to-red-600 rounded-xl flex items-center justify-center">
                  <span className="text-xl md:text-2xl">🚫</span>
                </div>
                <h3 className="text-xl md:text-2xl font-bold text-white">Traditional Lottery</h3>
              </div>
              <ul className="space-y-3 text-white/70 text-sm md:text-base">
                <li className="flex items-start space-x-3">
                  <span className="text-red-400 mt-1">✗</span>
                  <span className="text-[20px]">Geographic restrictions may apply</span>
                </li>
                <li className="flex items-start space-x-3">
                  <span className="text-red-400 mt-1">✗</span>
                  <span>Must be in specific location to purchase</span>
                </li>
                <li className="flex items-start space-x-3">
                  <span className="text-red-400 mt-1">✗</span>
                  <span>Limited to local or national lotteries</span>
                </li>
                <li className="flex items-start space-x-3">
                  <span className="text-red-400 mt-1">✗</span>
                  <span>Physical ticket required in some cases</span>
                </li>
              </ul>
            </motion.div>

            {/* Right Card - All Lotto Betting */}
            <motion.div
              className="bg-gradient-to-br from-green-500/10 to-emerald-500/10 backdrop-blur-md border-2 border-green-500/30 rounded-2xl p-6 md:p-8 relative overflow-hidden"
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
            >
              {/* Shine effect */}
              <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-white/20 to-transparent rounded-full blur-3xl" />
              
              <div className="flex items-center space-x-3 mb-6">
                <div className="w-12 h-12 md:w-14 md:h-14 bg-gradient-to-br from-green-400 to-emerald-600 rounded-xl flex items-center justify-center">
                  <span className="text-xl md:text-2xl">✅</span>
                </div>
                <h3 className="text-xl md:text-2xl font-bold text-white">All Lotto Betting</h3>
              </div>
              <ul className="space-y-3 text-white/80 text-sm md:text-base">
                <li className="flex items-start space-x-3">
                  <span className="text-green-400 mt-1">✓</span>
                  <span>Play from anywhere in the world</span>
                </li>
                <li className="flex items-start space-x-3">
                  <span className="text-green-400 mt-1">✓</span>
                  <span>Bet on any lottery outcome globally</span>
                </li>
                <li className="flex items-start space-x-3">
                  <span className="text-green-400 mt-1">✓</span>
                  <span>Win big on lottery outcomes, 100% legal</span>
                </li>
                <li className="flex items-start space-x-3">
                  <span className="text-green-400 mt-1">✓</span>
                  <span>Instant digital access, no physical tickets</span>
                </li>
              </ul>
            </motion.div>
          </div>

          {/* How It Works */}
          <motion.div
            className="bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl p-6 md:p-8"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <h3 className="text-xl md:text-2xl font-bold text-white mb-6 text-center">How Lottery Betting Works</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8">
              <div className="text-center">
                <div className="relative w-20 h-20 md:w-24 md:h-24 mx-auto mb-6">
                  {/* Outer glow ring */}
                  <div className="absolute inset-0 bg-gradient-to-br from-cyan-400 to-blue-500 rounded-full blur-xl opacity-60 animate-pulse" />
                  {/* Main circle with border */}
                  <div className="relative w-full h-full bg-gradient-to-br from-cyan-400 via-blue-500 to-blue-600 rounded-full flex items-center justify-center shadow-2xl border-2 border-cyan-300/50">
                    <span className="text-4xl md:text-5xl font-black text-white drop-shadow-lg">1</span>
                  </div>
                  {/* Shine effect */}
                  <div className="absolute top-2 left-2 w-8 h-8 bg-white/40 rounded-full blur-md" />
                </div>
                <h4 className="text-base md:text-lg font-bold text-white mb-2">Pick Your Numbers</h4>
                <p className="text-white/70 text-xs md:text-sm">
                  Select your numbers just like a traditional lottery with our intuitive number picker interface.
                </p>
              </div>
              <div className="text-center">
                <div className="relative w-20 h-20 md:w-24 md:h-24 mx-auto mb-6">
                  {/* Outer glow ring */}
                  <div className="absolute inset-0 bg-gradient-to-br from-purple-400 to-pink-500 rounded-full blur-xl opacity-60 animate-pulse" style={{ animationDelay: '0.2s' }} />
                  {/* Main circle with border */}
                  <div className="relative w-full h-full bg-gradient-to-br from-purple-400 via-pink-500 to-pink-600 rounded-full flex items-center justify-center shadow-2xl border-2 border-purple-300/50">
                    <span className="text-4xl md:text-5xl font-black text-white drop-shadow-lg">2</span>
                  </div>
                  {/* Shine effect */}
                  <div className="absolute top-2 left-2 w-8 h-8 bg-white/40 rounded-full blur-md" />
                </div>
                <h4 className="text-base md:text-lg font-bold text-white mb-2">{t('feature1Title')}</h4>
                <p className="text-white/70 text-xs md:text-sm">
                  {t('feature1Desc')}
                </p>
              </div>
              <div className="text-center">
                <div className="relative w-20 h-20 md:w-24 md:h-24 mx-auto mb-6">
                  {/* Outer glow ring */}
                  <div className="absolute inset-0 bg-gradient-to-br from-green-400 to-emerald-500 rounded-full blur-xl opacity-60 animate-pulse" style={{ animationDelay: '0.4s' }} />
                  {/* Main circle with border */}
                  <div className="relative w-full h-full bg-gradient-to-br from-green-400 via-emerald-500 to-emerald-600 rounded-full flex items-center justify-center shadow-2xl border-2 border-green-300/50">
                    <span className="text-4xl md:text-5xl font-black text-white drop-shadow-lg">3</span>
                  </div>
                  {/* Shine effect */}
                  <div className="absolute top-2 left-2 w-8 h-8 bg-white/40 rounded-full blur-md" />
                </div>
                <h4 className="text-base md:text-lg font-bold text-white mb-2">Win Big</h4>
                <p className="text-white/70 text-xs md:text-sm">
                  If your numbers match, you win the same prize amounts as the official lottery. It's that simple!
                </p>
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Play Where You Want Section */}
      <div className="relative z-10 py-16 md:py-20 px-4 md:px-6 overflow-hidden">
        {/* Gradient Background */}
        <div 
          className="absolute inset-0 z-0"
          style={{
            background: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 25%, #0f3460 50%, #533483 75%, #5c4d7d 100%)',
          }}
        />
        {/* Subtle overlay pattern for texture */}
        <div 
          className="absolute inset-0 z-0 opacity-10"
          style={{
            backgroundImage: `url('${cloudsBgImage}')`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            backgroundRepeat: 'no-repeat',
            mixBlendMode: 'soft-light',
          }}
        />
        
        <div className="max-w-6xl mx-auto relative z-10">
          <motion.div
            className="text-center mb-12 md:mb-16"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <div className="inline-flex items-center space-x-2 bg-gradient-to-r from-cyan-500/20 to-purple-500/20 backdrop-blur-md border border-cyan-500/30 rounded-full px-4 md:px-6 py-2 mb-4 md:mb-6">
              <span className="text-xl md:text-2xl">📱</span>
              <span className="text-white/90 font-bold text-sm md:text-base">Cross-Platform Experience</span>
            </div>
            <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-white mb-4">
              Play <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-purple-500">Where You Want</span>
            </h2>
            <p className="text-base md:text-lg lg:text-xl text-white/70 max-w-3xl mx-auto px-4">
              Experience the full power of All Lotto on any device. Seamless gaming on desktop, tablet, or mobile.
            </p>
          </motion.div>

          {/* Carousel of Cards */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
          >
            <SimpleCarousel
              autoplay={true}
              autoplaySpeed={4000}
              slidesToShow={3}
              responsive={[
                {
                  breakpoint: 1024,
                  settings: {
                    slidesToShow: 2,
                  }
                },
                {
                  breakpoint: 640,
                  settings: {
                    slidesToShow: 1,
                  }
                }
              ]}
            >
              {/* Desktop Card */}
              <div className="px-3">
                <div className="bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl p-6 h-full">
                  <div className="relative mb-6 flex justify-center">
                    <img 
                      src={desktopPreviewImage}
                      alt="ALL LOTTO Desktop Interface"
                      className="w-full max-w-md rounded-lg shadow-2xl"
                    />
                    
                    {/* Glow Effect */}
                    <div className="absolute -inset-3 bg-cyan-500/20 blur-2xl -z-10 opacity-50"></div>
                  </div>
                  
                  <div className="space-y-3">
                    <h4 className="text-xl font-bold text-white text-center">Full Desktop Power</h4>
                    <p className="text-white/70 text-sm text-center">
                      Experience the complete 3D carousel with maximum visual fidelity and smooth animations
                    </p>
                  </div>
                </div>
              </div>

              {/* Mobile Card */}
              <div className="px-3">
                <div className="bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl p-6 h-full">
                  <div className="relative mb-6 flex justify-center">
                    <img 
                      src={mobilePreviewImage}
                      alt="ALL LOTTO Mobile Interface"
                      className="h-48 rounded-2xl shadow-2xl"
                    />
                    
                    {/* Glow Effect */}
                    <div className="absolute -inset-4 bg-purple-500/20 blur-2xl -z-10 opacity-50"></div>
                  </div>
                  
                  <div className="space-y-3">
                    <h4 className="text-xl font-bold text-white text-center">Mobile Optimized</h4>
                    <p className="text-white/70 text-sm text-center">
                      Touch-friendly interface with swipe gestures for the perfect mobile experience
                    </p>
                  </div>
                </div>
              </div>

              {/* Sync Card */}
              <div className="px-3">
                <div className="bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl p-6 h-full">
                  <div className="relative mb-6 flex justify-center">
                    <div className="w-20 h-20 bg-gradient-to-br from-green-400 to-emerald-500 rounded-full flex items-center justify-center relative">
                      <span className="text-4xl">🔄</span>
                      <div className="absolute -inset-2 bg-green-500/20 blur-xl -z-10"></div>
                    </div>
                  </div>
                  
                  <div className="space-y-3">
                    <h4 className="text-xl font-bold text-white text-center">Sync Across Devices</h4>
                    <p className="text-white/70 text-sm text-center">
                      Start on mobile, continue on desktop. Your account and tickets sync instantly across all your devices.
                    </p>
                    <div className="flex items-center justify-center space-x-4 mt-4">
                      <div className="flex flex-col items-center space-y-2">
                        <div className="w-10 h-10 bg-cyan-500/20 rounded-lg flex items-center justify-center">
                          <span>📱</span>
                        </div>
                        <span className="text-xs text-white/60">Phone</span>
                      </div>
                      <div className="text-cyan-400 text-xl">⇄</div>
                      <div className="flex flex-col items-center space-y-2">
                        <div className="w-10 h-10 bg-purple-500/20 rounded-lg flex items-center justify-center">
                          <span>🖥️</span>
                        </div>
                        <span className="text-xs text-white/60">Desktop</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Real-Time Results Card */}
              <div className="px-3">
                <div className="bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl p-6 h-full">
                  <div className="relative mb-6 flex justify-center">
                    <div className="w-20 h-20 bg-gradient-to-br from-red-500 to-orange-600 rounded-full flex items-center justify-center relative">
                      <span className="text-4xl">📊</span>
                      <div className="absolute -inset-2 bg-red-500/20 blur-xl -z-10 animate-pulse"></div>
                    </div>
                  </div>
                  
                  <div className="space-y-3">
                    <h4 className="text-xl font-bold text-white text-center">Real-Time Results</h4>
                    <p className="text-white/70 text-sm text-center">
                      Get instant updates on game results and winning numbers. Stay connected with live notifications.
                    </p>
                    <div className="flex items-center justify-center mt-4">
                      <div className="flex items-center space-x-2 bg-red-500/10 border border-red-500/30 rounded-full px-4 py-2">
                        <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>
                        <span className="text-sm text-white/80">LIVE</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Works Everywhere Card */}
              <div className="px-3">
                <div className="bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl p-6 h-full">
                  <div className="relative mb-6 flex justify-center">
                    <div className="w-20 h-20 bg-gradient-to-br from-purple-400 to-pink-500 rounded-full flex items-center justify-center relative">
                      <span className="text-4xl">🌐</span>
                      <div className="absolute -inset-2 bg-purple-500/20 blur-xl -z-10"></div>
                    </div>
                  </div>
                  
                  <div className="space-y-3">
                    <h4 className="text-xl font-bold text-white text-center">Works Everywhere</h4>
                    <p className="text-white/70 text-sm text-center">
                      Compatible with all modern browsers on Windows, Mac, iOS, and Android. No downloads required.
                    </p>
                    <div className="flex justify-center mt-4">
                      <div className="grid grid-cols-4 gap-3">
                        <div className="bg-white/5 rounded-lg p-2 border border-white/10">
                          <span className="text-xl">🪟</span>
                        </div>
                        <div className="bg-white/5 rounded-lg p-2 border border-white/10">
                          <span className="text-xl">🍎</span>
                        </div>
                        <div className="bg-white/5 rounded-lg p-2 border border-white/10">
                          <span className="text-xl">🤖</span>
                        </div>
                        <div className="bg-white/5 rounded-lg p-2 border border-white/10">
                          <span className="text-xl">🦊</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </SimpleCarousel>
          </motion.div>

          {/* CTA */}
          <motion.div
            className="text-center mt-12"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.6 }}
          >
            <motion.button
              className="px-8 py-4 bg-gradient-to-r from-cyan-500 to-blue-600 rounded-full text-white font-bold text-lg shadow-lg shadow-cyan-500/50 transition-all hover:shadow-cyan-500/70"
              onClick={handleLaunchMachine}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              Try It Now on Your Device 🚀
            </motion.button>
          </motion.div>
        </div>
      </div>

      {/* Prepare to Win */}
      <div className="relative z-10 py-16 md:py-20 px-4 md:px-6 overflow-hidden">
        {/* Gradient Background */}
        <div 
          className="absolute inset-0 z-0"
          style={{
            background: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 25%, #0f3460 50%, #533483 75%, #5c4d7d 100%)',
          }}
        />
        {/* Subtle overlay pattern for texture */}
        <div 
          className="absolute inset-0 z-0 opacity-10"
          style={{
            backgroundImage: `url('${cloudsBgImage}')`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            backgroundRepeat: 'no-repeat',
            mixBlendMode: 'soft-light',
          }}
        />
        
        <div className="max-w-6xl mx-auto relative z-10">
          <motion.div
            className="text-center mb-12 md:mb-16"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <div className="inline-flex items-center space-x-2 bg-gradient-to-r from-yellow-500/20 to-orange-500/20 backdrop-blur-md border border-yellow-500/30 rounded-full px-6 py-2 mb-6">
              <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M8 4h8a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z" stroke="currentColor" strokeWidth="2" className="text-yellow-400" fill="none"/>
                <circle cx="12" cy="10" r="2" fill="currentColor" className="text-orange-400"/>
                <circle cx="12" cy="14" r="2" fill="currentColor" className="text-red-500"/>
                <path d="M18 8h2a1 1 0 0 1 1 1v6a1 1 0 0 1-1 1h-2" stroke="currentColor" strokeWidth="2" className="text-yellow-500"/>
                <circle cx="21" cy="8" r="1.5" fill="currentColor" className="text-red-500"/>
              </svg>
              <span className="text-white/90 font-bold">Get Ready</span>
            </div>
            <h2 className="text-4xl md:text-5xl font-bold text-white mb-4">
              Prepare to <span className="text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-orange-500">Win Big</span>
            </h2>
            <p className="text-lg md:text-xl text-white/70 max-w-3xl mx-auto">
              Generate your lucky numbers and stay updated on upcoming draws. Everything you need to get ready for the next big win!
            </p>
          </motion.div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 md:gap-8">
            {/* Lucky Number Generator */}
            <LuckyNumberGenerator />

            {/* Draw Countdown */}
            <DrawCountdown onPlayNow={handleLaunchMachine} />
          </div>
        </div>
      </div>

      {/* Help & Resources Section */}
      <div className="relative z-10 py-16 md:py-20 px-4 md:px-6 overflow-hidden">
        {/* Gradient Background */}
        <div 
          className="absolute inset-0 z-0"
          style={{
            background: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 25%, #0f3460 50%, #533483 75%, #5c4d7d 100%)',
          }}
        />
        {/* Subtle overlay pattern for texture */}
        <div 
          className="absolute inset-0 z-0 opacity-10"
          style={{
            backgroundImage: `url('${cloudsBgImage}')`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            backgroundRepeat: 'no-repeat',
            mixBlendMode: 'soft-light',
          }}
        />
        
        <div className="max-w-6xl mx-auto relative z-10">
          <motion.div
            className="text-center mb-10 md:mb-12"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-white mb-4">
              Need <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-purple-500">Help?</span>
            </h2>
            <p className="text-base md:text-lg lg:text-xl text-white/70 max-w-3xl mx-auto px-4">
              Find answers, learn the terminology, and get support whenever you need it.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8">
            {/* Glossary Card */}
            <motion.div
              className="bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl overflow-hidden hover:bg-white/10 transition-all group cursor-pointer"
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1 }}
              onClick={() => handleNavigate('glossary')}
            >
              <div className="h-48 overflow-hidden relative">
                <img 
                  src="https://images.unsplash.com/photo-1761405973526-c2ce51b8a9c5?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxkaWN0aW9uYXJ5JTIwYm9vayUyMGtub3dsZWRnZXxlbnwxfHx8fDE3NjcyMjcwMjB8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral" 
                  alt="Glossary"
                  className="w-full h-full object-cover transition-transform group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-slate-900/80 to-transparent" />
              </div>
              <div className="p-6 md:p-8">
                <div className="flex items-center justify-between mb-4">
                  <div className="w-14 h-14 md:w-16 md:h-16 bg-gradient-to-br from-purple-500 to-pink-600 rounded-xl flex items-center justify-center">
                    <span className="text-2xl md:text-3xl">📚</span>
                  </div>
                  <div className="text-cyan-400 group-hover:translate-x-2 transition-transform">
                    <span className="text-xl md:text-2xl">→</span>
                  </div>
                </div>
                <h3 className="text-xl md:text-2xl font-bold text-white mb-3">Lottery Glossary</h3>
                <p className="text-white/70 mb-4 text-sm md:text-base">
                  Browse our comprehensive glossary of lottery terms, betting concepts, and platform features. 
                  Perfect for beginners and experienced players alike.
                </p>
                <div className="flex flex-wrap gap-2">
                  <span className="px-3 py-1 bg-purple-500/20 border border-purple-500/30 rounded-full text-purple-300 text-xs md:text-sm">
                    36 Terms
                  </span>
                  <span className="px-3 py-1 bg-cyan-500/20 border border-cyan-500/30 rounded-full text-cyan-300 text-xs md:text-sm">
                    7 Categories
                  </span>
                </div>
              </div>
            </motion.div>

            {/* Support Card */}
            <motion.div
              className="bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl overflow-hidden hover:bg-white/10 transition-all group cursor-pointer"
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.2 }}
              onClick={() => handleNavigate('support')}
            >
              <div className="h-40 md:h-48 overflow-hidden relative bg-gradient-to-br from-cyan-500/20 to-blue-600/20">
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="w-24 h-24 md:w-32 md:h-32 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-full flex items-center justify-center opacity-50 group-hover:opacity-70 transition-opacity">
                    <span className="text-5xl md:text-6xl">💬</span>
                  </div>
                </div>
                <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-slate-900/80 to-transparent" />
              </div>
              <div className="p-6 md:p-8">
                <div className="flex items-center justify-between mb-4">
                  <div className="w-14 h-14 md:w-16 md:h-16 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-xl flex items-center justify-center">
                    <span className="text-2xl md:text-3xl">🎧</span>
                  </div>
                  <div className="text-cyan-400 group-hover:translate-x-2 transition-transform">
                    <span className="text-xl md:text-2xl">→</span>
                  </div>
                </div>
                <h3 className="text-xl md:text-2xl font-bold text-white mb-3">Support Center</h3>
                <p className="text-white/70 mb-4 text-sm md:text-base">
                  Get help with account issues, payment questions, or technical support. Our team is here 
                  24/7 to ensure you have the best experience possible.
                </p>
                <div className="flex flex-wrap gap-2">
                  <span className="px-3 py-1 bg-green-500/20 border border-green-500/30 rounded-full text-green-300 text-xs md:text-sm">
                    24/7 Available
                  </span>
                  <span className="px-3 py-1 bg-cyan-500/20 border border-cyan-500/30 rounded-full text-cyan-300 text-xs md:text-sm">
                    Quick Response
                  </span>
                </div>
              </div>
            </motion.div>
          </div>

          {/* Quick Links */}
          <motion.div
            className="mt-10 md:mt-12 bg-gradient-to-br from-white/5 to-white/10 backdrop-blur-md border border-white/10 rounded-2xl p-6 md:p-8"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.3 }}
          >
            <h3 className="text-lg md:text-xl font-bold text-white mb-6 text-center">Quick Links</h3>
            <div className="flex flex-wrap items-center justify-center gap-3 md:gap-4">
              <button 
                onClick={() => handleNavigate('learnmore')}
                className="px-4 md:px-6 py-2 md:py-3 bg-white/10 border border-white/20 rounded-full text-white hover:bg-white/20 transition-all text-sm md:text-base"
              >
                How It Works
              </button>
              <button 
                onClick={() => handleNavigate('about')}
                className="px-4 md:px-6 py-2 md:py-3 bg-white/10 border border-white/20 rounded-full text-white hover:bg-white/20 transition-all text-sm md:text-base"
              >
                About Us
              </button>
              <button 
                onClick={() => handleNavigate('terms')}
                className="px-4 md:px-6 py-2 md:py-3 bg-white/10 border border-white/20 rounded-full text-white hover:bg-white/20 transition-all text-sm md:text-base"
              >
                Terms & Conditions
              </button>
              <button 
                onClick={() => handleNavigate('privacy')}
                className="px-4 md:px-6 py-2 md:py-3 bg-white/10 border border-white/20 rounded-full text-white hover:bg-white/20 transition-all text-sm md:text-base"
              >
                Privacy Policy
              </button>
              <button 
                onClick={() => handleNavigate('faq')}
                className="px-4 md:px-6 py-2 md:py-3 bg-white/10 border border-white/20 rounded-full text-white hover:bg-white/20 transition-all text-sm md:text-base"
              >
                FAQ
              </button>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Footer */}
      <footer className="relative z-10 border-t border-white/10 py-6 md:py-8 px-4 md:px-6 overflow-hidden">
        {/* Gradient Background */}
        <div 
          className="absolute inset-0 z-0"
          style={{
            background: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 25%, #0f3460 50%, #533483 75%, #5c4d7d 100%)',
          }}
        />
        {/* Subtle overlay pattern for texture */}
        <div 
          className="absolute inset-0 z-0 opacity-10"
          style={{
            backgroundImage: `url('${cloudsBgImage}')`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            backgroundRepeat: 'no-repeat',
            mixBlendMode: 'soft-light',
          }}
        />
        <div className="max-w-6xl mx-auto relative z-10">
          {/* Description */}
          <div className="text-center mb-8">
            <p className="text-white/80 text-sm md:text-base leading-relaxed max-w-4xl mx-auto">
              <span className="font-bold text-white">All Lotto</span> is your premier destination for global lottery betting. 
              Bet on official lottery draws from Powerball and Mega Millions to EuroMillions and beyond. 
              <span className="block mt-2 text-white/60 text-xs md:text-sm">
                All Lotto is a lottery betting service. You are not purchasing official lottery tickets, but placing bets on the outcomes of official draws. 
                Play responsibly. 18+
              </span>
            </p>
          </div>

          {/* Links and Copyright */}
          <div className="flex flex-col md:flex-row items-center justify-between gap-4 pt-6 border-t border-white/10">
            <p className="text-white/60 text-sm md:text-base text-center md:text-left">© 2025 All Lotto. All rights reserved.</p>
            <div className="flex flex-wrap items-center justify-center gap-3 md:gap-6">
              <button onClick={() => handleNavigate('faq')} className="text-white/60 hover:text-white transition-colors text-sm md:text-base">
                FAQ
              </button>
              <button onClick={() => handleNavigate('glossary')} className="text-white/60 hover:text-white transition-colors text-sm md:text-base">
                Glossary
              </button>
              <button onClick={() => handleNavigate('terms')} className="text-white/60 hover:text-white transition-colors text-sm md:text-base">
                Terms
              </button>
              <button onClick={() => handleNavigate('privacy')} className="text-white/60 hover:text-white transition-colors text-sm md:text-base">
                Privacy
              </button>
              <button onClick={() => handleNavigate('responsible-gaming')} className="text-white/60 hover:text-white transition-colors text-sm md:text-base">
                Responsible Gaming
              </button>
              <button onClick={() => handleNavigate('support')} className="text-white/60 hover:text-white transition-colors text-sm md:text-base">
                Support
              </button>
            </div>
          </div>
        </div>
      </footer>

      {/* Authentication Modal */}
      {showAuthModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-6 md:p-8 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4 md:mb-6">
              <h2 className="text-xl md:text-2xl font-bold text-white">
                {authMode === "initial" ? "Welcome" : authMode === "signin" ? "Sign In" : "Register"}
              </h2>
              <button className="text-white/60 hover:text-white transition-colors text-2xl md:text-3xl leading-none" onClick={closeAuthModal}>
                ×
              </button>
            </div>

            {authMode === "initial" && (
              <div className="flex flex-col sm:flex-row items-center justify-center gap-3 md:gap-4">
                <button
                  className="w-full sm:w-auto px-6 md:px-8 py-3 md:py-4 bg-gradient-to-r from-cyan-500 to-blue-600 rounded-full text-white font-bold text-base md:text-lg shadow-lg shadow-cyan-500/50 transition-all hover:shadow-cyan-500/70"
                  onClick={() => setAuthMode("signin")}
                >
                  Sign In
                </button>
                <button
                  className="w-full sm:w-auto px-6 md:px-8 py-3 md:py-4 bg-gradient-to-r from-cyan-500 to-blue-600 rounded-full text-white font-bold text-base md:text-lg shadow-lg shadow-cyan-500/50 transition-all hover:shadow-cyan-500/70"
                  onClick={() => setAuthMode("register")}
                >
                  Register
                </button>
                <button
                  className="w-full sm:w-auto px-6 md:px-8 py-3 md:py-4 bg-white/10 backdrop-blur-md border border-white/20 rounded-full text-white font-bold text-base md:text-lg transition-all hover:bg-white/20"
                  onClick={handlePlayAsGuest}
                >
                  Play as Guest
                </button>
              </div>
            )}

            {authMode === "signin" && (
              <form onSubmit={handleSignIn}>
                <div className="mb-4">
                  <label className="block text-sm font-bold text-white mb-2" htmlFor="email">
                    Email
                  </label>
                  <input
                    className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>
                <div className="mb-6">
                  <label className="block text-sm font-bold text-white mb-2" htmlFor="password">
                    Password
                  </label>
                  <input
                    className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                    id="password"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                </div>
                <div className="flex items-center justify-between">
                  <button
                    className="bg-gradient-to-r from-cyan-500 to-blue-600 hover:bg-gradient-to-r from-cyan-600 to-blue-700 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline"
                    type="submit"
                  >
                    Sign In
                  </button>
                  <a
                    className="inline-block align-baseline font-bold text-sm text-white hover:text-blue-800"
                    href="#"
                    onClick={() => setAuthMode("register")}
                  >
                    Don't have an account? Register
                  </a>
                </div>
              </form>
            )}

            {authMode === "register" && (
              <form onSubmit={handleRegister}>
                <div className="mb-4">
                  <label className="block text-sm font-bold text-white mb-2" htmlFor="username">
                    Username
                  </label>
                  <input
                    className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                    id="username"
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    required
                  />
                </div>
                <div className="mb-4">
                  <label className="block text-sm font-bold text-white mb-2" htmlFor="email">
                    Email
                  </label>
                  <input
                    className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>
                <div className="mb-6">
                  <label className="block text-sm font-bold text-white mb-2" htmlFor="password">
                    Password
                  </label>
                  <input
                    className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                    id="password"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                </div>
                <div className="mb-6">
                  <label className="block text-sm font-bold text-white mb-2" htmlFor="confirmPassword">
                    Confirm Password
                  </label>
                  <input
                    className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                    id="confirmPassword"
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required
                  />
                </div>
                <div className="flex items-center justify-between">
                  <button
                    className="bg-gradient-to-r from-cyan-500 to-blue-600 hover:bg-gradient-to-r from-cyan-600 to-blue-700 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline"
                    type="submit">
                    Register
                  </button>
                  <a
                    className="inline-block align-baseline font-bold text-sm text-white hover:text-blue-800"
                    href="#"
                    onClick={() => setAuthMode("signin")}
                  >
                    Already have an account? Sign In
                  </a>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}