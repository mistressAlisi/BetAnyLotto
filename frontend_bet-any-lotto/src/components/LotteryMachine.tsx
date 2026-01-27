import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { ChevronLeft, ChevronRight, User, X, Calendar, Star, Zap, Clock, Trophy, CreditCard, Wallet, Building2, Smartphone, CheckCircle2, ShoppingCart, MapPin, Sparkles } from "lucide-react";
import { LotteryCardBackground } from "./LotteryCardBackground";
import { useCart } from "../contexts/CartContext";
import { useProfile, TicketStatus, BetOutcome } from "../contexts/ProfileContext";
import { useTranslation, getMonthNames, getDayNames } from "../utils/translations";
import { ProfileDrawer } from "./profile/ProfileDrawer";
import { StateSelector } from "./StateSelector";
import { StateLotteryPanel } from "./StateLotteryPanel";
import { BonusPacksScreen } from "./BonusPacksScreen";
import { CartPanel } from "./CartPanel";
import { NextLotteriesSlider } from "./NextLotteriesSlider";
import { QuickPlayScreen } from "./QuickPlayScreen";
import { getUpcomingLotteries, getAvailableBonusPacks, LotteryGame, bonusPacks } from "../data/lotteryData";
import { getBetOptionsForPickType, calculatePotentialWinnings } from "../data/betRules";

interface LotteryMachineProps {
  playerName?: string;
  isGuest?: boolean;
  onBack?: (() => void) | null;
  autoOpenQuickPlay?: boolean;
}

interface UpcomingLottery {
  id: number;
  name: string;
  drawTime: string;
  jackpot: string;
  drawType: string;
}

interface Winner {
  name: string;
  amount: string;
  game: string;
}

type BetType = "straight" | "boxed";
type ScheduleMode = "daysToRun" | "selectDates";
type Step = "pickType" | "selectNumbers" | "bonusPacks" | "reviewTickets" | "selectLottery" | "finalReview" | "confirmation";
type FlowType = "standard" | "stateFirst" | "lotteryFirst" | "pickTypeFirst";
type PickType = 2 | 3 | 4 | 5
const PICK_TYPES: PickType[] = [2, 3, 4, 5];

export default function LotteryMachine({
  playerName = "Alex Johnson",
  isGuest = false,
  onBack = null,
  autoOpenQuickPlay = false
}: LotteryMachineProps) {
  const [currentStep, setCurrentStep] = useState<Step>("pickType");
  const [pickType, setPickType] = useState<PickType | null>(null);
  const [selectedNumbers, setSelectedNumbers] = useState<(number | "*")[][]>([]);
  const [betType, setBetType] = useState<BetType>("straight");
  const [betAmountPerTicket, setBetAmountPerTicket] = useState(1);
  const [scheduleMode, setScheduleMode] = useState<ScheduleMode>("daysToRun");
  const [daysToRun, setDaysToRun] = useState(1);
  const [selectedDates, setSelectedDates] = useState<Date[]>([]);
  const [startDate, setStartDate] = useState<Date>(new Date());
  const [playerBalance, setPlayerBalance] = useState(142.75);
  const [isPanelOpen, setIsPanelOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [selectedLotteries, setSelectedLotteries] = useState<number[]>([]);
  const [favoriteLotteryIds, setFavoriteLotteryIds] = useState<number[]>([]);
  const [showFavoritesDropdown, setShowFavoritesDropdown] = useState(false);
  
  const [favoriteNumbers, setFavoriteNumbers] = useState<number[]>([7, 13, 21, 33]);
  const [favoriteLottery, setFavoriteLottery] = useState<string>("Powerball");
  const [favoriteDaysToRun, setFavoriteDaysToRun] = useState(7);
  const [customBetAmount, setCustomBetAmount] = useState("");
  const [selectedBetButton, setSelectedBetButton] = useState<number>(1);
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState<string>("credit-card");
  
  // New state variables for enhanced features
  const [flowType, setFlowType] = useState<FlowType>("standard");
  const [selectedState, setSelectedState] = useState<string | null>(null);
  const [selectedLottery, setSelectedLottery] = useState<LotteryGame | null>(null);
  const [showStateLotteryPanel, setShowStateLotteryPanel] = useState(false);
  const [selectedBonusPacks, setSelectedBonusPacks] = useState<string[]>([]);
  const [selectedBonusBets, setSelectedBonusBets] = useState<{ betId: string; amount: number }[]>([]);
  const [showCartPanel, setShowCartPanel] = useState(false);
  const [lotteriesSliderPage, setLotteriesSliderPage] = useState(0);
  const [showStateGridExpanded, setShowStateGridExpanded] = useState(false);
  const [showQuickPlay, setShowQuickPlay] = useState(false);
  
  // Cart context
  const { addToCart, getCartCount, cart, clearCart } = useCart();
  
  // Profile context
  const { userProfile, profileDrawerOpen, setProfileDrawerOpen, addTicket, updateUserProfile } = useProfile();
  const t = useTranslation(userProfile.language);
  const monthNames = getMonthNames(userProfile.language);
  const dayNames = getDayNames(userProfile.language);
  
  const displayName = isGuest ? "Demo User" : userProfile.username;
  const upcomingLotteriesData = getUpcomingLotteries(20);

  const upcomingLotteries: UpcomingLottery[] = [
    { id: 1, name: "Powerball", drawTime: "Today 10:59 PM", jackpot: "$450M", drawType: "Evening Draw" },
    { id: 2, name: "Mega Millions", drawTime: "Tomorrow 11:00 PM", jackpot: "$320M", drawType: "Night Draw" },
    { id: 3, name: "EuroMillions", drawTime: "Fri 9:00 PM", jackpot: "€175M", drawType: "Evening Draw" },
    { id: 4, name: "SuperLotto", drawTime: "Wed 7:30 PM", jackpot: "$24M", drawType: "Afternoon Draw" },
    { id: 5, name: "Cash4Life", drawTime: "Daily 9:00 PM", jackpot: "$1K/Day", drawType: "Evening Draw" },
    { id: 6, name: "Lucky Day", drawTime: "Today 2:00 PM", jackpot: "$50K", drawType: "Afternoon Draw" },
    { id: 7, name: "Fantasy Five", drawTime: "Today 6:30 PM", jackpot: "$125K", drawType: "Evening Draw" },
    { id: 8, name: "Pick 10", drawTime: "Tomorrow 8:00 PM", jackpot: "$200K", drawType: "Night Draw" },
  ];

  const recentWinners: Winner[] = [
    { name: "John D.", amount: "$15,000", game: "Pick 4" },
    { name: "Sarah M.", amount: "$8,500", game: "Pick 3" },
    { name: "Mike R.", amount: "$22,000", game: "Pick 5" },
    { name: "Lisa K.", amount: "$5,200", game: "Pick 3" },
    { name: "Tom B.", amount: "$31,000", game: "Pick 5" },
    { name: "Amy W.", amount: "$12,500", game: "Pick 4" },
  ];

  const [carouselIndex, setCarouselIndex] = useState(0);
  const [winnerIndex, setWinnerIndex] = useState(0);

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // Auto-open QuickPlay if prop is set
  useEffect(() => {
    if (autoOpenQuickPlay) {
      setShowQuickPlay(true);
    }
  }, [autoOpenQuickPlay]);

  useEffect(() => {
    const interval = setInterval(() => {
      setCarouselIndex((prev) => (prev + 1) % upcomingLotteries.length);
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      setWinnerIndex((prev) => (prev + 1) % recentWinners.length);
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  const handlePickTypeSelect = (type: PickType) => {
    setPickType(type);
    setSelectedNumbers(Array(type).fill(null).map(() => []));
    setFlowType("pickTypeFirst"); // Set flow type to distinguish from other flows
    setCurrentStep("selectNumbers");
  };

  const toggleNumberSelection = (rowIndex: number, number: number | "*") => {
    const newNumbers = [...selectedNumbers];
    const row = newNumbers[rowIndex];
    const existingIndex = row.indexOf(number);
    if (existingIndex > -1) {
      row.splice(existingIndex, 1);
    } else {
      row.push(number);
    }
    setSelectedNumbers(newNumbers);
  };

  const isNumberSelected = (rowIndex: number, number: number | "*") => {
    return selectedNumbers[rowIndex]?.includes(number) || false;
  };

  const calculateTotalCombinations = () => {
    return selectedNumbers.reduce((total, row) => total * (row.length || 1), 1);
  };

  // Generate all combinations from selected numbers
  const generateCombinations = (numbers: (number | "*")[][]): number[][] => {
    if (numbers.length === 0 || numbers.some(row => row.length === 0)) {
      return [];
    }
    
    const result: number[][] = [[]];
    
    for (const row of numbers) {
      const temp: number[][] = [];
      for (const combo of result) {
        for (const num of row) {
          if (num !== "*") {
            temp.push([...combo, num]);
          }
        }
      }
      result.length = 0;
      result.push(...temp);
    }
    
    return result;
  };

  const calculateTotalCost = () => {
    const baseCost = calculateTotalCombinations() * betAmountPerTicket * (scheduleMode === "daysToRun" ? daysToRun : selectedDates.length || 1);
    const lotteryMultiplier = (flowType === "stateFirst" || flowType === "lotteryFirst") ? 1 : (selectedLotteries.length || 1);
    const totalBaseCost = baseCost * lotteryMultiplier;
    
    // Bonus packs are additional tickets at the base bet amount
    const bonusPackCost = selectedBonusPacks.length * betAmountPerTicket * (scheduleMode === "daysToRun" ? daysToRun : selectedDates.length || 1) * lotteryMultiplier;
    
    // Bonus bets cost (new system)
    const bonusBetsCost = selectedBonusBets.reduce((total, bet) => total + bet.amount, 0) * (scheduleMode === "daysToRun" ? daysToRun : selectedDates.length || 1) * lotteryMultiplier;
    
    return totalBaseCost + bonusPackCost + bonusBetsCost;
  };

  const handleBetAmountSelect = (amount: number) => {
    setBetAmountPerTicket(amount);
    setSelectedBetButton(amount);
    setCustomBetAmount("");
  };

  const handleCustomBetInput = (value: string) => {
    setCustomBetAmount(value);
    setSelectedBetButton(-1);
    const numValue = parseFloat(value);
    if (!isNaN(numValue) && numValue > 0) {
      setBetAmountPerTicket(numValue);
    }
  };

  const toggleLotterySelection = (id: number) => {
    if (selectedLotteries.includes(id)) {
      setSelectedLotteries(selectedLotteries.filter(lotteryId => lotteryId !== id));
    } else {
      setSelectedLotteries([...selectedLotteries, id]);
    }
  };

  // New handlers for state-first flow
  const handleStateSelect = (stateAbbr: string) => {
    setSelectedState(stateAbbr);
    setShowStateLotteryPanel(true);
    setFlowType("stateFirst");
    setShowStateGridExpanded(false); // Close the grid when a state is selected
  };

  const handleLotterySelect = (lottery: LotteryGame) => {
    setSelectedLottery(lottery);
    setPickType(lottery.pickType);
    setSelectedNumbers(Array(lottery.pickType).fill(null).map(() => []));
    setShowStateLotteryPanel(false);
    setCurrentStep("selectNumbers");
  };

  const handleNextDrawSelect = (lottery: LotteryGame) => {
    setSelectedLottery(lottery);
    setPickType(lottery.pickType);
    setSelectedNumbers(Array(lottery.pickType).fill(null).map(() => []));
    setFlowType("lotteryFirst");
    setCurrentStep("selectNumbers");
  };

  const handleNumbersComplete = () => {
    // After selecting numbers, go to review tickets (bet amount/schedule)
    setCurrentStep("reviewTickets");
  };

  const handleReviewComplete = () => {
    // After bet amount/schedule, check if we should show bonus packs
    if (pickType && selectedNumbers.length > 0) {
      const flatNumbers = selectedNumbers.flat().filter(n => n !== "*") as number[];
      const availablePacks = getAvailableBonusPacks(pickType, [flatNumbers]);
      
      if (availablePacks.length > 0) {
        setCurrentStep("bonusPacks");
        return;
      }
    }
    
    // Skip bonus packs if none available
    proceedAfterBonusPacks([]);
  };

  const proceedAfterBonusPacks = (bonusPackIds: string[]) => {
    setSelectedBonusPacks(bonusPackIds);
    // After bonus packs, check flow type
    if (flowType === "stateFirst" || flowType === "lotteryFirst") {
      // Skip lottery selection, go straight to final review
      setCurrentStep("finalReview");
    } else {
      // Standard flow AND pickTypeFirst: go to lottery selection
      setCurrentStep("selectLottery");
    }
  };

  const handleAddToCart = () => {
    if (!selectedLottery && (flowType === "stateFirst" || flowType === "lotteryFirst")) return;
    
    // For standard flow AND pickTypeFirst with multiple lotteries selected, create separate cart items for each
    if ((flowType === "standard" || flowType === "pickTypeFirst") && selectedLotteries.length > 0) {
      selectedLotteries.forEach(lotteryId => {
        const lottery = upcomingLotteriesData.find(l => l.id === lotteryId);
        if (lottery) {
          const cartItem = {
            id: `${Date.now()}-${Math.random()}`,
            lottery: lottery,
            numbers: selectedNumbers.map(row => row.filter(n => n !== "*") as number[]),
            betType,
            betAmount: betAmountPerTicket,
            bonusPacks: selectedBonusPacks,
            bonusBets: selectedBonusBets,
            daysToRun,
            scheduleMode,
            totalCost: calculateTotalCost() / selectedLotteries.length, // Divide total cost by number of lotteries
            timestamp: Date.now()
          };
          addToCart(cartItem);
        }
      });
    } else if (flowType === "stateFirst" || flowType === "lotteryFirst") {
      // For state-first or lottery-first flows, create single cart item
      const cartItem = {
        id: `${Date.now()}-${Math.random()}`,
        lottery: selectedLottery!,
        numbers: selectedNumbers.map(row => row.filter(n => n !== "*") as number[]),
        betType,
        betAmount: betAmountPerTicket,
        bonusPacks: selectedBonusPacks,
        bonusBets: selectedBonusBets,
        daysToRun,
        scheduleMode,
        totalCost: calculateTotalCost(),
        timestamp: Date.now()
      };
      
      addToCart(cartItem);
    }
    
    // Reset to initial state
    resetToHome();
  };

  const resetToHome = () => {
    setCurrentStep("pickType");
    setPickType(null);
    setSelectedNumbers([]);
    setSelectedBonusPacks([]);
    setSelectedBonusBets([]);
    setSelectedLottery(null);
    setSelectedState(null);
    setFlowType("standard");
    setSelectedLotteries([]);
  };

  const toggleFavoriteLottery = (id: number) => {
    if (favoriteLotteryIds.includes(id)) {
      setFavoriteLotteryIds(favoriteLotteryIds.filter(lotteryId => lotteryId !== id));
    } else {
      setFavoriteLotteryIds([...favoriteLotteryIds, id]);
    }
  };

  const handleQuickBuy = () => {
    // Determine which lottery/lotteries to save
    const lotteriesToSave = (flowType === "stateFirst" || flowType === "lotteryFirst") && selectedLottery
      ? [selectedLottery]
      : upcomingLotteriesData.filter(l => selectedLotteries.includes(l.id));

    // Calculate costs
    const totalCost = calculateTotalCost();
    const daysCount = scheduleMode === "daysToRun" ? daysToRun : selectedDates.length || 1;
    const costPerLottery = lotteriesToSave.length > 0 ? totalCost / lotteriesToSave.length : totalCost;
    const costPerDraw = costPerLottery / daysCount;
    
    // Create draw dates
    const drawDates: Date[] = [];
    if (scheduleMode === "daysToRun") {
      for (let i = 0; i < daysCount; i++) {
        const date = new Date(startDate);
        date.setDate(date.getDate() + i);
        drawDates.push(date);
      }
    } else {
      drawDates.push(...selectedDates);
    }

    // Generate all combinations from selected numbers
    const combinations = generateCombinations(selectedNumbers);
    
    // Create tickets for each combination, lottery, and draw date
    lotteriesToSave.forEach(lottery => {
      drawDates.forEach(drawDate => {
        combinations.forEach(combination => {
          const ticket = {
            id: `ticket-${Date.now()}-${Math.random()}`,
            ticketNumber: `BL${Math.random().toString(36).substring(2, 10).toUpperCase()}`,
            lottery: lottery.name,
            state: lottery.stateAbbr,
            pickType: pickType || 3,
            numbers: combination,
            betType: betType,
            betAmount: betAmountPerTicket, // Use the per-ticket bet amount
            bonusBets: selectedBonusBets,
            drawDate: drawDate,
            status: 'open' as TicketStatus,
            outcome: 'pending' as BetOutcome,
            createdAt: new Date()
          };
          
          addTicket(ticket);
        });
      });
    });

    // Go to confirmation screen
    setCurrentStep("confirmation");
  };

  const handleCartCheckout = () => {
    // Convert all cart items to tickets
    cart.forEach(cartItem => {
      const ticket = {
        id: `ticket-${Date.now()}-${Math.random()}`,
        ticketNumber: `BL${Math.random().toString(36).substring(2, 10).toUpperCase()}`,
        lottery: cartItem.lottery.name,
        state: cartItem.lottery.stateAbbr,
        pickType: cartItem.lottery.pickType,
        numbers: cartItem.numbers.flat() as number[],
        betType: cartItem.betType as 'straight' | 'boxed',
        betAmount: cartItem.totalCost,
        bonusBets: cartItem.bonusBets || [],
        drawDate: new Date(), // Using current date as draw date
        status: 'open' as TicketStatus,
        outcome: 'pending' as BetOutcome,
        createdAt: new Date()
      };
      
      addTicket(ticket);
    });

    // Clear the cart
    clearCart();
    
    // Close cart panel
    setShowCartPanel(false);
    
    // Optionally show a success message or redirect
    alert(`Successfully placed ${cart.length} bet${cart.length !== 1 ? 's' : ''}!`);
  };

  const renderCartSidebar = () => {
    // Hide calculator only on confirmation screen
    if (currentStep === "confirmation") return null;
    
    // Don't show until user has selected numbers
    if (!pickType || selectedNumbers.length === 0) return null;
    
    const lotteryMultiplier = (flowType === "stateFirst" || flowType === "lotteryFirst") ? 1 : (selectedLotteries.length || 1);
    const baseTickets = calculateTotalCombinations() * lotteryMultiplier * (scheduleMode === "daysToRun" ? daysToRun : selectedDates.length || 1);
    const bonusTickets = selectedBonusPacks.length * (scheduleMode === "daysToRun" ? daysToRun : selectedDates.length || 1) * lotteryMultiplier;
    const totalTickets = baseTickets + bonusTickets;
    
    return (
      <motion.div
        initial={{ x: -300, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        transition={{ type: "spring", damping: 20 }}
        className="fixed left-2 lg:left-4 top-20 lg:top-24 z-20 w-56 lg:w-64 xl:w-72 hidden lg:block"
      >
        <div className="bg-black/80 backdrop-blur-xl border-2 border-yellow-400/50 rounded-2xl p-4 lg:p-5 xl:p-6 shadow-2xl">
          <div className="flex items-center gap-2 mb-3 lg:mb-4">
            <div className="w-8 h-8 lg:w-10 lg:h-10 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-full flex items-center justify-center">
              <svg className="w-5 h-5 lg:w-6 lg:h-6 text-black" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
              </svg>
            </div>
            <h3 className="text-lg lg:text-xl font-bold text-white">{t('betCalculator')}</h3>
          </div>

          <div className="space-y-3 lg:space-y-4">
            <div className="bg-white/5 rounded-xl p-3 lg:p-4 border border-white/10">
              <p className="text-white/70 text-xs lg:text-sm mb-1">Total Tickets</p>
              <motion.p 
                key={totalTickets}
                initial={{ scale: 1.2, color: "#fbbf24" }}
                animate={{ scale: 1, color: "#ffffff" }}
                transition={{ duration: 0.3 }}
                className="text-2xl lg:text-3xl font-bold text-white"
              >
                {totalTickets}
              </motion.p>
            </div>

            <div className="bg-white/5 rounded-xl p-3 lg:p-4 border border-white/10">
              <p className="text-white/70 text-xs lg:text-sm mb-1">Bet per Ticket</p>
              <motion.p
                key={betAmountPerTicket}
                initial={{ scale: 1.2, color: "#fbbf24" }}
                animate={{ scale: 1, color: "#10b981" }}
                transition={{ duration: 0.3 }}
                className="text-xl lg:text-2xl font-bold text-green-400"
              >
                ${betAmountPerTicket.toFixed(2)}
              </motion.p>
            </div>

            <div className="bg-gradient-to-br from-purple-900/40 to-pink-900/40 rounded-xl p-3 lg:p-4 border-2 border-purple-400/50">
              <p className="text-white/70 text-xs lg:text-sm mb-1">{t('totalCost')}</p>
              <motion.p
                key={calculateTotalCost()}
                initial={{ scale: 1.2 }}
                animate={{ scale: 1 }}
                transition={{ duration: 0.3 }}
                className="text-2xl lg:text-3xl font-bold text-yellow-400"
              >
                ${calculateTotalCost().toFixed(2)}
              </motion.p>
            </div>

            {pickType && (
              <div className="pt-3 lg:pt-4 border-t border-white/20 space-y-2 lg:space-y-3 text-xs lg:text-sm">
                <div className="flex justify-between text-white/70">
                  <span>Pick Type:</span>
                  <span className="font-bold text-white">Pick {pickType}</span>
                </div>
                <div className="flex justify-between text-white/70">
                  <span>Number Sets:</span>
                  <span className="font-bold text-white">{selectedNumbers.length}</span>
                </div>
                <div className="flex justify-between text-white/70">
                  <span>Combinations:</span>
                  <span className="font-bold text-white">{calculateTotalCombinations()}</span>
                </div>
                <div className="flex justify-between text-white/70">
                  <span>Base Tickets:</span>
                  <span className="font-bold text-white">{baseTickets}</span>
                </div>
                {selectedBonusPacks.length > 0 && (
                  <div className="flex justify-between text-white/70">
                    <span>Bonus Tickets:</span>
                    <span className="font-bold text-green-400">+{bonusTickets}</span>
                  </div>
                )}
                {selectedBonusBets.length > 0 && (() => {
                  const bonusBetsCost = selectedBonusBets.reduce((total, bet) => total + bet.amount, 0);
                  const availableBets = getBetOptionsForPickType(pickType);
                  const totalBonusWinnings = selectedBonusBets.reduce((total, selectedBet) => {
                    const betOption = availableBets.find(b => b.id === selectedBet.betId);
                    return total + (betOption ? calculatePotentialWinnings(betOption, selectedBet.amount) : 0);
                  }, 0);
                  
                  return (
                    <div className="pt-2 border-t border-yellow-400/30">
                      <div className="flex justify-between text-yellow-300 mb-1">
                        <span className="font-semibold">Bonus Bets:</span>
                        <span className="font-bold">{selectedBonusBets.length}</span>
                      </div>
                      <div className="flex justify-between text-yellow-300/80 text-[10px]">
                        <span>Bonus Cost:</span>
                        <span className="font-bold">${bonusBetsCost.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between text-green-300/80 text-[10px]">
                        <span>Max Bonus Win:</span>
                        <span className="font-bold">${totalBonusWinnings.toFixed(2)}</span>
                      </div>
                    </div>
                  );
                })()}
                {selectedLotteries.length > 0 && flowType === "standard" && (
                  <div className="flex justify-between text-white/70">
                    <span>Lotteries:</span>
                    <span className="font-bold text-white">{selectedLotteries.length}</span>
                  </div>
                )}
                <div className="pt-2 lg:pt-3 border-t border-white/10">
                  <p className="text-white/50 text-[10px] lg:text-xs leading-relaxed">
                    💡 This calculator shows your bet math in real-time. Bonus {selectedBonusBets.length > 0 ? 'bets add extra winnings' : 'packs add extra tickets'} to your bet!
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </motion.div>
    );
  };

  const renderPickTypeScreen = () => {
    return (
      <div className="w-full h-full flex flex-col">
        {/* Main Content Scrollable Area */}
        <div className="flex-1 flex flex-col items-center justify-start p-4 md:p-6 gap-6 md:gap-8 overflow-y-auto">
          
          {/* Next Lotteries Slider */}
          <div className="w-full max-w-6xl">
            <h3 className="text-xl md:text-2xl font-bold text-white mb-4 flex items-center gap-2">
              <Clock className="w-6 h-6 text-yellow-400" />
              {t('nextDraws')}
            </h3>
            <NextLotteriesSlider
              lotteries={upcomingLotteriesData}
              currentPage={lotteriesSliderPage}
              onPageChange={setLotteriesSliderPage}
              itemsPerPage={4}
              onLotterySelect={handleNextDrawSelect}
            />
          </div>

          {/* Quick Play Button */}
          <div className="w-full max-w-6xl">
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => setShowQuickPlay(true)}
              className="w-full bg-gradient-to-r from-purple-600 via-pink-600 to-orange-500 rounded-xl p-6 shadow-2xl hover:shadow-purple-500/50 transition-all group border-2 border-white/20 hover:border-white/40"
            >
              <div className="flex items-center justify-center gap-4">
                <Sparkles className="w-8 h-8 text-white group-hover:animate-spin" />
                <div className="text-center">
                  <h3 className="text-3xl md:text-4xl font-bold text-white">
                    {t('quickPlay')}
                  </h3>
                  <p className="text-white/90 text-sm md:text-base mt-1">
                    {t('quickPlaySubtitle')}
                  </p>
                </div>
                <Sparkles className="w-8 h-8 text-white group-hover:animate-spin" />
              </div>
            </motion.button>
          </div>

          {/* Play by State Section - Collapsible */}
          <div className="w-full max-w-6xl">
            <button
              onClick={() => setShowStateGridExpanded(!showStateGridExpanded)}
              className="w-full bg-gradient-to-r from-blue-500/20 to-purple-600/20 backdrop-blur-md border-2 border-blue-400/50 rounded-xl p-4 md:p-6 hover:border-blue-400 transition-all group flex items-center justify-between"
            >
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-gradient-to-br from-blue-400 to-purple-500 rounded-full flex items-center justify-center">
                  <MapPin className="w-6 h-6 text-white" />
                </div>
                <div className="text-left">
                  <h3 className="text-2xl md:text-3xl font-bold bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent">
                    {t('playByState')}
                  </h3>
                  <p className="text-white/70 text-sm md:text-base">{t('playByStateSubtitle')}</p>
                </div>
              </div>
              <ChevronRight className={`w-6 h-6 text-white transition-transform ${showStateGridExpanded ? 'rotate-90' : ''}`} />
            </button>

            {/* Expanded State Grid */}
            <AnimatePresence>
              {showStateGridExpanded && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.3 }}
                  className="overflow-hidden"
                >
                  <div className="mt-4 p-4 md:p-6 bg-white/5 backdrop-blur-md border border-white/10 rounded-xl">
                    <StateSelector onSelectState={handleStateSelect} />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* OR Divider */}
          <div className="flex items-center gap-4 w-full max-w-6xl">
            <div className="flex-1 h-px bg-white/20" />
            <span className="text-white/50 text-sm font-semibold">OR</span>
            <div className="flex-1 h-px bg-white/20" />
          </div>

          {/* Choose Your Play */}
          <div className="w-full max-w-5xl">
            <div className="text-center mb-4 md:mb-6">
              <h2 className="text-3xl md:text-5xl lg:text-6xl font-bold text-white mb-2 md:mb-3" style={{ textShadow: "0 0 30px rgba(251, 191, 36, 0.8)" }}>
                {t('chooseYourPlay')}
              </h2>
              <p className="text-white/80 text-base md:text-lg">{t('selectHowManyNumbers')}</p>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4 lg:gap-5 px-2 max-w-5xl mx-auto">
              {PICK_TYPES.map((num) => (
                <motion.button
                  key={num}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => handlePickTypeSelect(num)}
                  className="relative group"
                >
                  <div className="absolute inset-0 bg-gradient-to-br from-yellow-400 via-orange-500 to-pink-500 rounded-2xl blur opacity-50 group-hover:opacity-100 transition-opacity" />
                  <div className="relative bg-black/40 backdrop-blur-xl border-2 border-yellow-400/50 rounded-2xl p-6 md:p-8 lg:p-10 group-hover:border-yellow-400 transition-all">
                    <div className="text-5xl md:text-6xl lg:text-7xl font-bold bg-gradient-to-br from-yellow-400 to-orange-500 bg-clip-text text-transparent">
                      {num}
                    </div>
                    <div className="text-white text-base md:text-lg lg:text-xl mt-2">Pick {num}</div>
                  </div>
                </motion.button>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  };

  const renderNumberSelectionScreen = () => (
    <div className="w-full h-full flex flex-col p-4 md:p-6 overflow-y-auto">
      <div className="max-w-3xl mx-auto w-full pb-24">
        <div className="text-center mb-6">
          <h2 className="text-2xl md:text-3xl font-bold text-white mb-2">
            Pick {pickType} - Select Numbers
          </h2>
          <p className="text-white/70 text-sm">Each ball selected creates a betting combination</p>
        </div>

        {/* Lucky Pick Button */}
        <div className="flex justify-center mb-4">
          <button
            onClick={() => {
              if (!pickType) return;
              const newSelections: (number | "*")[][] = Array(pickType)
              .fill(null)
              .map(() => {
              const count = betType === "straight" ? 2 : 3;
              const nums: (number | "*")[] = [];


              while (nums.length < count) {
              const num = Math.floor(Math.random() * 10);
              if (!nums.includes(num)) {
              nums.push(num);
              }
              }
              return nums;
              });
              setSelectedNumbers(newSelections);
            }}
            className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 rounded-xl text-white font-bold text-sm md:text-base shadow-lg transition-all"
          >
            <Sparkles className="w-5 h-5" />
            Lucky Pick
          </button>
        </div>

        <div className="flex flex-col sm:flex-row justify-center gap-3 md:gap-4 mb-6 max-w-2xl mx-auto">
          <button
            onClick={() => setBetType("straight")}
            className={`px-4 md:px-6 lg:px-8 py-3 md:py-3.5 rounded-xl font-bold text-sm md:text-base transition-all ${
              betType === "straight"
                ? "bg-gradient-to-r from-yellow-400 to-orange-500 text-black shadow-lg"
                : "bg-white/10 text-white border border-white/20"
            }`}
          >
            {t('straight')} ({t('straightDesc')})
          </button>
          <button
            onClick={() => setBetType("boxed")}
            className={`px-4 md:px-6 lg:px-8 py-3 md:py-3.5 rounded-xl font-bold text-sm md:text-base transition-all ${
              betType === "boxed"
                ? "bg-gradient-to-r from-yellow-400 to-orange-500 text-black shadow-lg"
                : "bg-white/10 text-white border border-white/20"
            }`}
          >
            {t('boxed')} ({t('boxedDesc')})
          </button>
        </div>

        <div className="space-y-6">
          {Array(pickType || 0).fill(null).map((_, rowIndex) => (
            <div key={rowIndex} className="bg-white/5 backdrop-blur-md rounded-2xl p-3 md:p-4 lg:p-5 border border-white/10">
              <div className="text-white/70 mb-3 font-semibold text-sm md:text-base lg:text-lg">Position {rowIndex + 1}</div>
              <div className="grid grid-cols-5 sm:grid-cols-10 gap-1.5 sm:gap-2 md:gap-2.5">
                {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => (
                  <button
                    key={num}
                    onClick={() => toggleNumberSelection(rowIndex, num)}
                    className={`aspect-square rounded-full flex items-center justify-center text-lg md:text-xl font-bold transition-all ${
                      isNumberSelected(rowIndex, num)
                        ? "bg-gradient-to-br from-yellow-400 to-orange-500 text-black shadow-lg scale-110"
                        : "bg-white/10 text-white border border-white/20 hover:bg-white/20"
                    }`}
                  >
                    {num}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="mt-6 bg-gradient-to-r from-purple-900/40 to-pink-900/40 rounded-xl p-4 border border-purple-400/30">
          <p className="text-white text-center text-sm md:text-base">
            Total Combinations: <span className="font-bold text-yellow-400 text-xl md:text-2xl">{calculateTotalCombinations()}</span>
          </p>
        </div>

        <button
          onClick={handleNumbersComplete}
          disabled={selectedNumbers.every(row => row.length === 0)}
          className="w-full mt-6 px-6 py-4 bg-gradient-to-r from-green-500 to-emerald-600 rounded-xl text-white font-bold text-base md:text-lg shadow-xl disabled:opacity-50 disabled:cursor-not-allowed hover:shadow-2xl transition-all"
        >
          Continue to Review
        </button>
      </div>
    </div>
  );

  const renderReviewTicketsScreen = () => {
    const daysInMonth = new Date(startDate.getFullYear(), startDate.getMonth() + 1, 0).getDate();
    const firstDay = new Date(startDate.getFullYear(), startDate.getMonth(), 1).getDay();
    
    return (
      <div className="w-full h-full flex flex-col p-4 md:p-6 overflow-y-auto">
        <div className="max-w-4xl mx-auto w-full pb-24">
          <div className="text-center mb-6">
            <h2 className="text-2xl md:text-3xl font-bold text-white mb-2">{t('betAmountAndSchedule')}</h2>
          </div>

          <div className="bg-white/5 backdrop-blur-md rounded-2xl p-4 md:p-6 border border-white/10 mb-6">
            <label className="text-white font-semibold mb-4 block text-sm md:text-base">Bet Amount Per Ticket</label>
            
            <div className="grid grid-cols-3 sm:grid-cols-3 md:grid-cols-6 gap-2 md:gap-3 lg:gap-4 mb-4">
              {[1, 5, 10, 25, 100, 1000].map((amount) => (
                <button
                  key={amount}
                  onClick={() => handleBetAmountSelect(amount)}
                  className={`px-3 md:px-4 py-2 md:py-3 rounded-xl font-bold text-sm md:text-base transition-all ${
                    selectedBetButton === amount
                      ? "bg-gradient-to-r from-yellow-400 to-orange-500 text-black shadow-lg scale-105"
                      : "bg-white/10 text-white border border-white/20 hover:bg-white/20"
                  }`}
                >
                  ${amount}
                </button>
              ))}
            </div>

            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-white text-lg md:text-xl">$</span>
              <input
                type="number"
                value={customBetAmount}
                onChange={(e) => handleCustomBetInput(e.target.value)}
                placeholder={t('enterCustomAmount')}
                className={`w-full bg-black/40 text-white rounded-lg pl-8 pr-4 py-3 md:py-4 text-lg md:text-xl font-bold border-2 transition-all ${
                  selectedBetButton === -1
                    ? "border-yellow-400 shadow-lg shadow-yellow-400/50"
                    : "border-white/20"
                } placeholder:text-white/30 focus:outline-none focus:border-yellow-400`}
                min="0.5"
                step="0.5"
              />
            </div>

            <div className="mt-4 bg-black/60 rounded-lg p-4 text-center border border-white/10">
              <p className="text-white/70 text-xs md:text-sm mb-1">Current Bet Amount</p>
              <p className="text-3xl md:text-4xl font-bold text-yellow-400">${betAmountPerTicket.toFixed(2)}</p>
            </div>
          </div>

          <div className="flex gap-3 md:gap-4 mb-4">
            <button
              onClick={() => setScheduleMode("daysToRun")}
              className={`flex-1 px-3 md:px-4 py-3 rounded-xl font-bold text-sm md:text-base transition-all ${
                scheduleMode === "daysToRun"
                  ? "bg-gradient-to-r from-blue-500 to-purple-600 text-white shadow-lg"
                  : "bg-white/10 text-white border border-white/20"
              }`}
            >
              Days to Run
            </button>
            <button
              onClick={() => setScheduleMode("selectDates")}
              className={`flex-1 px-3 md:px-4 py-3 rounded-xl font-bold text-sm md:text-base transition-all ${
                scheduleMode === "selectDates"
                  ? "bg-gradient-to-r from-blue-500 to-purple-600 text-white shadow-lg"
                  : "bg-white/10 text-white border border-white/20"
              }`}
            >
              Select Dates
            </button>
          </div>

          {scheduleMode === "daysToRun" && (
            <div className="bg-white/5 backdrop-blur-md rounded-2xl p-4 md:p-6 border border-white/10 mb-6">
              <label className="text-white font-semibold mb-3 block text-sm md:text-base">{t('numberOfDays')}</label>
              <div className="flex items-center gap-4">
                <button
                  onClick={() => setDaysToRun(Math.max(1, daysToRun - 1))}
                  className="w-10 h-10 md:w-12 md:h-12 bg-white/10 rounded-lg text-white text-xl md:text-2xl hover:bg-white/20 transition-all"
                >
                  -
                </button>
                <div className="flex-1 bg-black/40 rounded-lg p-3 md:p-4 text-center">
                  <span className="text-2xl md:text-3xl font-bold text-yellow-400">{daysToRun}</span>
                  <span className="text-white ml-2 text-sm md:text-base">{daysToRun > 1 ? t('days') : t('day')}</span>
                </div>
                <button
                  onClick={() => setDaysToRun(daysToRun + 1)}
                  className="w-10 h-10 md:w-12 md:h-12 bg-white/10 rounded-lg text-white text-xl md:text-2xl hover:bg-white/20 transition-all"
                >
                  +
                </button>
              </div>
            </div>
          )}

          <div className="bg-white/5 backdrop-blur-md rounded-2xl p-4 md:p-6 border border-white/10 mb-6">
            <div className="flex items-center justify-between mb-4">
              <button
                onClick={() => setStartDate(new Date(startDate.getFullYear(), startDate.getMonth() - 1, 1))}
                className="p-2 hover:bg-white/10 rounded-lg"
              >
                <ChevronLeft className="w-4 h-4 md:w-5 md:h-5 text-white" />
              </button>
              <h3 className="text-white font-bold text-sm md:text-lg">
                {monthNames[startDate.getMonth()]} {startDate.getFullYear()}
              </h3>
              <button
                onClick={() => setStartDate(new Date(startDate.getFullYear(), startDate.getMonth() + 1, 1))}
                className="p-2 hover:bg-white/10 rounded-lg"
              >
                <ChevronRight className="w-4 h-4 md:w-5 md:h-5 text-white" />
              </button>
            </div>

            <div className="grid grid-cols-7 gap-1 md:gap-2">
              {dayNames.map((day, index) => (
                <div key={index} className="text-center text-white/50 text-xs md:text-sm font-semibold py-1 md:py-2">
                  {isMobile ? day.charAt(0) : day}
                </div>
              ))}
              
              {Array(firstDay).fill(null).map((_, i) => (
                <div key={`empty-${i}`} />
              ))}
              
              {Array(daysInMonth).fill(null).map((_, i) => {
                const date = new Date(startDate.getFullYear(), startDate.getMonth(), i + 1);
                const isSelected = scheduleMode === "selectDates" && selectedDates.some(d => 
                  d.getDate() === date.getDate() && d.getMonth() === date.getMonth()
                );
                
                // Check if this date is within the "Days to Run" range
                const isInDaysToRunRange = scheduleMode === "daysToRun" && (() => {
                  const normalizedDate = new Date(date);
                  normalizedDate.setHours(0, 0, 0, 0);
                  const normalizedStart = new Date(startDate);
                  normalizedStart.setHours(0, 0, 0, 0);
                  const daysDiff = Math.floor((normalizedDate.getTime() - normalizedStart.getTime()) / (1000 * 60 * 60 * 24));
                  return daysDiff >= 0 && daysDiff < daysToRun;
                })();
                
                return (
                  <button
                    key={i}
                    onClick={() => {
                      if (scheduleMode === "selectDates") {
                        if (isSelected) {
                          setSelectedDates(selectedDates.filter(d => d.getDate() !== date.getDate()));
                        } else {
                          setSelectedDates([...selectedDates, date]);
                        }
                      } else {
                        setStartDate(date);
                      }
                    }}
                    className={`aspect-square rounded-lg flex items-center justify-center text-xs md:text-sm font-semibold transition-all ${
                      isSelected || isInDaysToRunRange
                        ? "bg-gradient-to-br from-yellow-400 to-orange-500 text-black"
                        : "bg-white/10 text-white hover:bg-white/20"
                    }`}
                  >
                    {i + 1}
                  </button>
                );
              })}
            </div>
          </div>

          <button
            onClick={handleReviewComplete}
            className="w-full px-6 py-4 bg-gradient-to-r from-green-500 to-emerald-600 rounded-xl text-white font-bold text-base md:text-lg shadow-xl hover:shadow-2xl transition-all"
          >
            Continue
          </button>
        </div>
      </div>
    );
  };

  const renderSelectLotteryScreen = () => {
    // Filter lotteries by the selected pickType
    const filteredLotteries = pickType 
      ? upcomingLotteriesData.filter(l => l.pickType === pickType)
      : upcomingLotteriesData;
    
    const favoriteLotteries = filteredLotteries.filter(l => favoriteLotteryIds.includes(l.id));
    
    return (
      <div className="w-full h-full flex flex-col p-4 md:p-6 overflow-hidden">
        <div className="flex-1 overflow-y-auto pb-32">
          <div className="max-w-6xl mx-auto">
            <h2 className="text-2xl md:text-3xl lg:text-4xl font-bold text-white mb-6 md:mb-8 lg:mb-10 text-center">
              Select {pickType ? `Pick ${pickType}` : ''} Lottery Games
            </h2>
            
            {/* Next Upcoming Games Carousel */}
            <div className="mb-8">
              <h3 className="text-white/80 text-sm md:text-base lg:text-lg font-semibold mb-4 px-2">
                Next {pickType ? `Pick ${pickType}` : ''} Lotteries
              </h3>
              <div className="relative">
                <div className="flex gap-4 md:gap-5 overflow-x-auto pb-4 snap-x snap-mandatory scrollbar-hide px-2">
                  {filteredLotteries.map((lottery) => (
                    <motion.div
                      key={lottery.id}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => toggleLotterySelection(lottery.id)}
                      className={`flex-shrink-0 w-64 md:w-72 lg:w-80 xl:w-96 snap-center cursor-pointer relative rounded-2xl overflow-hidden transition-all ${
                        selectedLotteries.includes(lottery.id)
                          ? "ring-4 ring-yellow-400 shadow-2xl"
                          : "hover:ring-2 hover:ring-white/30"
                      }`}
                    >
                      <div className="relative h-48 md:h-52 lg:h-56 xl:h-64">
                        <LotteryCardBackground />
                        <div className="absolute inset-0 flex flex-col justify-center items-center p-4 md:p-5 lg:p-6 z-10">
                          <h3 className="text-xl md:text-2xl lg:text-3xl xl:text-4xl font-bold text-white mb-2">{lottery.name}</h3>
                          <div className="flex items-center gap-2 mb-2">
                            <span className="px-2 py-1 bg-gradient-to-r from-yellow-400 to-orange-500 rounded-md text-black text-xs font-bold">
                              Pick {lottery.pickType}
                            </span>
                            <span className="px-2 py-1 bg-blue-500 rounded text-white text-xs font-bold">
                              {lottery.stateAbbr}
                            </span>
                          </div>
                          <div className="flex items-center gap-2 mb-3">
                            <Clock className="w-4 h-4 md:w-5 md:h-5 text-yellow-400" />
                            <p className="text-yellow-400 font-semibold text-sm md:text-base lg:text-lg">{lottery.drawTime}</p>
                          </div>
                          <p className="text-green-400 text-lg md:text-xl lg:text-2xl xl:text-3xl font-bold">${lottery.jackpot.toLocaleString()}</p>
                        </div>
                        
                        {/* Star Favorite Button */}
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleFavoriteLottery(lottery.id);
                          }}
                          className="absolute top-3 right-3 z-20 p-2 bg-black/60 backdrop-blur-sm rounded-full hover:bg-black/80 transition-all"
                        >
                          <Star
                            className={`w-5 h-5 md:w-6 md:h-6 ${
                              favoriteLotteryIds.includes(lottery.id)
                                ? "fill-yellow-400 text-yellow-400"
                                : "text-white"
                            }`}
                          />
                        </button>
                        
                        {/* Selection Checkmark */}
                        {selectedLotteries.includes(lottery.id) && (
                          <div className="absolute top-3 left-3 w-8 h-8 md:w-10 md:h-10 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-full flex items-center justify-center z-20 shadow-lg">
                            <svg className="w-5 h-5 md:w-6 md:h-6 text-black" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                            </svg>
                          </div>
                        )}
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>
            </div>

            {/* Favorites Carousel - Collapsible Dropdown */}
            {favoriteLotteries.length > 0 && (
              <div className="mb-8">
                <button
                  onClick={() => setShowFavoritesDropdown(!showFavoritesDropdown)}
                  className="w-full flex items-center justify-between px-4 py-3 bg-white/5 backdrop-blur-md border border-white/10 rounded-xl hover:bg-white/10 transition-all mb-4"
                >
                  <div className="flex items-center gap-2">
                    <Star className="w-5 h-5 fill-yellow-400 text-yellow-400" />
                    <h3 className="text-white/90 text-sm md:text-base font-semibold">
                      Your Favorites ({favoriteLotteries.length})
                    </h3>
                  </div>
                  <ChevronRight 
                    className={`w-5 h-5 text-white/60 transition-transform ${
                      showFavoritesDropdown ? 'rotate-90' : ''
                    }`}
                  />
                </button>
                
                <AnimatePresence>
                  {showFavoritesDropdown && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.3 }}
                      className="overflow-hidden"
                    >
                      <div className="relative">
                        <div className="flex gap-4 md:gap-5 overflow-x-auto pb-6 pt-2 snap-x snap-mandatory scrollbar-hide px-4 md:px-6">
                    {favoriteLotteries.map((lottery) => (
                      <motion.div
                        key={`fav-${lottery.id}`}
                        whileHover={{ scale: 1.05, y: -2 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => toggleLotterySelection(lottery.id)}
                        className={`flex-shrink-0 w-32 md:w-40 snap-center cursor-pointer relative rounded-xl overflow-hidden transition-all ${
                          selectedLotteries.includes(lottery.id)
                            ? "ring-3 ring-yellow-400 shadow-2xl shadow-yellow-400/50"
                            : "hover:ring-2 hover:ring-yellow-400/50 shadow-lg shadow-purple-900/50"
                        }`}
                      >
                        <div className="relative h-24 md:h-28">
                          <LotteryCardBackground variant="premium" />
                          <div className="absolute inset-0 flex flex-col justify-center items-center p-2 md:p-3 z-10">
                            <h3 className="text-xs md:text-sm font-bold text-white mb-1 text-center leading-tight line-clamp-2">{lottery.name}</h3>
                            <div className="flex items-center gap-1 mb-1">
                              <span className="px-1.5 py-0.5 bg-gradient-to-r from-yellow-400 to-orange-500 rounded text-black text-[10px] font-bold">
                                P{lottery.pickType}
                              </span>
                              <span className="px-1.5 py-0.5 bg-blue-500 rounded text-white text-[10px] font-bold">
                                {lottery.stateAbbr}
                              </span>
                            </div>
                            <div className="flex items-center gap-1">
                              <Clock className="w-2.5 h-2.5 md:w-3 md:h-3 text-yellow-400" />
                              <p className="text-yellow-400 font-semibold text-[10px] md:text-xs">{lottery.drawTime}</p>
                            </div>
                          </div>
                          
                          {/* Premium Star Badge */}
                          <div className="absolute top-1.5 right-1.5 z-20 p-1 bg-gradient-to-br from-yellow-400 to-yellow-600 rounded-full shadow-lg shadow-yellow-400/50">
                            <Star className="w-3 h-3 md:w-3.5 md:h-3.5 fill-black text-black" />
                          </div>
                          
                          {/* Selection Checkmark */}
                          {selectedLotteries.includes(lottery.id) && (
                            <div className="absolute top-1.5 left-1.5 w-5 h-5 md:w-6 md:h-6 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-full flex items-center justify-center z-20 shadow-lg">
                              <svg className="w-3 h-3 md:w-3.5 md:h-3.5 text-black" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                              </svg>
                            </div>
                          )}
                        </div>
                      </motion.div>
                    ))}
                  </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )}

            {/* All Games - Simplified Selection Boxes */}
            <div className="mb-8">
              <h3 className="text-white/80 text-sm md:text-base font-semibold mb-4 px-2">All Games - Quick Select</h3>
              <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 md:gap-4">
                {filteredLotteries.map((lottery) => (
                  <motion.button
                    key={`box-${lottery.id}`}
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.97 }}
                    onClick={() => toggleLotterySelection(lottery.id)}
                    className={`relative p-4 rounded-xl transition-all ${
                      selectedLotteries.includes(lottery.id)
                        ? "bg-gradient-to-br from-yellow-400/30 to-orange-500/30 border-2 border-yellow-400 shadow-lg"
                        : "bg-white/5 backdrop-blur-md border border-white/10 hover:border-white/30"
                    }`}
                  >
                    <div className="text-left">
                      <h4 className="text-white font-bold text-base md:text-lg mb-1 truncate">{lottery.name}</h4>
                      <p className="text-white/60 text-xs md:text-sm">{lottery.drawType}</p>
                      <p className="text-yellow-400 text-xs md:text-sm mt-1 font-semibold">{lottery.drawTime}</p>
                    </div>
                    
                    {/* Checkmark Indicator */}
                    {selectedLotteries.includes(lottery.id) && (
                      <div className="absolute top-2 right-2 w-6 h-6 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-full flex items-center justify-center shadow-lg">
                        <svg className="w-4 h-4 text-black" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                        </svg>
                      </div>
                    )}
                  </motion.button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Fixed Bottom Bar */}
        <div className="fixed bottom-0 left-0 right-0 bg-black/90 backdrop-blur-xl border-t border-white/20 p-3 sm:p-4 md:p-5 lg:p-6 z-30">
          <div className="max-w-6xl mx-auto">
            <div className="bg-gradient-to-r from-purple-900/40 to-pink-900/40 rounded-xl p-2.5 sm:p-3 md:p-4 border border-purple-400/30 mb-2.5 sm:mb-3 md:mb-4">
              <p className="text-white text-center text-xs sm:text-sm md:text-base lg:text-lg">
                Selected Lotteries: <span className="font-bold text-yellow-400 text-base sm:text-lg md:text-xl lg:text-2xl">{selectedLotteries.length}</span>
              </p>
            </div>
            
            <button
              onClick={() => setCurrentStep("finalReview")}
              disabled={selectedLotteries.length === 0}
              className="w-full px-4 sm:px-5 md:px-6 py-3 sm:py-3.5 md:py-4 lg:py-5 bg-gradient-to-r from-green-500 to-emerald-600 rounded-xl text-white font-bold text-sm sm:text-base md:text-lg lg:text-xl shadow-xl hover:shadow-2xl transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Continue to Final Review
            </button>
          </div>
        </div>
      </div>
    );
  };

  const renderFinalReviewScreen = () => {
    const selectedLotteriesData = upcomingLotteriesData.filter(l => selectedLotteries.includes(l.id));
    
    // For stateFirst/lotteryFirst flows, use the selectedLottery
    const lotteriesToDisplay = (flowType === "stateFirst" || flowType === "lotteryFirst") && selectedLottery 
      ? [selectedLottery]
      : selectedLotteriesData;
    
    // Calculate total number of tickets
    const combinations = calculateTotalCombinations();
    const draws = scheduleMode === "daysToRun" ? daysToRun : selectedDates.length || 1;
    const lotteriesCount = lotteriesToDisplay.length || 1;
    const totalTickets = combinations * draws * lotteriesCount;
    
    return (
      <div className="w-full h-full flex flex-col p-4 md:p-6 lg:p-8 overflow-y-auto">
        <div className="max-w-4xl lg:max-w-5xl mx-auto w-full pb-24 md:pb-28 lg:pb-32">
          <h2 className="text-2xl md:text-3xl lg:text-4xl font-bold text-white mb-4 md:mb-6 lg:mb-8 text-center">Final Review</h2>

          <div className="bg-white/5 backdrop-blur-md rounded-2xl p-4 md:p-6 border border-white/10 mb-6">
            <h3 className="text-lg md:text-xl font-bold text-white mb-4">Your Numbers</h3>
            <div className="space-y-3">
              {selectedNumbers.map((row, idx) => (
                <div key={idx} className="flex items-center gap-2 md:gap-3 flex-wrap">
                  <span className="text-white/70 text-sm md:text-base">Position {idx + 1}:</span>
                  <div className="flex gap-2 flex-wrap">
                    {row.map((num, numIdx) => (
                      <div
                        key={numIdx}
                        className="w-8 h-8 md:w-10 md:h-10 rounded-full bg-gradient-to-br from-yellow-400 to-orange-500 flex items-center justify-center text-black font-bold text-sm md:text-base"
                      >
                        {num}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-4 pt-4 border-t border-white/20 space-y-2 text-sm md:text-base">
              <p className="text-white">
                Pick Type: <span className="font-bold text-yellow-400">Pick {pickType}</span>
              </p>
              <p className="text-white">
                Bet Type: <span className="font-bold text-yellow-400 capitalize">{betType}</span>
              </p>
              <p className="text-white">
                Combinations: <span className="font-bold text-yellow-400">{calculateTotalCombinations()}</span>
              </p>
            </div>
          </div>

          <div className="bg-white/5 backdrop-blur-md rounded-2xl p-4 md:p-6 border border-white/10 mb-6">
            <h3 className="text-lg md:text-xl font-bold text-white mb-4">
              {flowType === "stateFirst" || flowType === "lotteryFirst" ? "Selected Lottery" : `Selected Lotteries (${selectedLotteries.length})`}
            </h3>
            {(flowType === "stateFirst" || flowType === "lotteryFirst") && selectedLottery ? (
              <div className="bg-black/40 rounded-lg p-3 md:p-4 border border-white/10">
                <div className="flex items-center gap-2 mb-2">
                  <span className="px-2 py-0.5 bg-gradient-to-r from-yellow-400 to-orange-500 rounded text-black text-xs font-bold">
                    Pick {selectedLottery.pickType}
                  </span>
                  <span className="px-2 py-0.5 bg-blue-500 rounded text-white text-xs font-bold">
                    {selectedLottery.stateAbbr}
                  </span>
                </div>
                <p className="text-white font-bold text-sm md:text-base">{selectedLottery.name}</p>
                <p className="text-yellow-400 text-xs md:text-sm flex items-center gap-1 mt-1">
                  <Clock className="w-3 h-3" />
                  {selectedLottery.drawTime}
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {lotteriesToDisplay.map(lottery => (
                  <div key={lottery.id} className="bg-black/40 rounded-lg p-3 md:p-4 lg:p-5 border border-white/10">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="px-2 py-0.5 bg-gradient-to-r from-yellow-400 to-orange-500 rounded text-black text-xs font-bold">
                        Pick {lottery.pickType}
                      </span>
                      <span className="px-2 py-0.5 bg-blue-500 rounded text-white text-xs font-bold">
                        {lottery.stateAbbr}
                      </span>
                    </div>
                    <p className="text-white font-bold text-sm md:text-base">{lottery.name}</p>
                    <p className="text-yellow-400 text-xs md:text-sm flex items-center gap-1 mt-1">
                      <Clock className="w-3 h-3" />
                      {lottery.drawTime}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Bonus Packs Section */}
          {selectedBonusPacks.length > 0 && (
            <div className="bg-gradient-to-r from-yellow-400/20 to-orange-500/20 backdrop-blur-md rounded-2xl p-4 md:p-6 border border-yellow-400/30 mb-6">
              <h3 className="text-lg md:text-xl font-bold text-white mb-4 flex items-center gap-2">
                <Zap className="w-5 h-5 text-yellow-400" />
                Bonus Packs ({selectedBonusPacks.length})
              </h3>
              <div className="space-y-2">
                {selectedBonusPacks.map(packId => {
                  const pack = bonusPacks.find(p => p.id === packId);
                  if (!pack) return null;
                  return (
                    <div key={packId} className="bg-black/40 rounded-lg p-3 border border-yellow-400/20">
                      <p className="text-white font-bold text-sm">{pack.name}</p>
                      <p className="text-yellow-400 text-xs mt-1">+${pack.cost}</p>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Bonus Bets Section */}
          {selectedBonusBets.length > 0 && pickType && (
            <div className="bg-gradient-to-r from-yellow-400/20 to-orange-500/20 backdrop-blur-md rounded-2xl p-4 md:p-6 border border-yellow-400/30 mb-6">
              <h3 className="text-lg md:text-xl font-bold text-white mb-4 flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-yellow-400" />
                Bonus Bets ({selectedBonusBets.length})
              </h3>
              <div className="space-y-2">
                {selectedBonusBets.map((selectedBet, idx) => {
                  const availableBets = getBetOptionsForPickType(pickType);
                  const bet = availableBets.find(b => b.id === selectedBet.betId);
                  if (!bet) return null;
                  const potentialWin = calculatePotentialWinnings(bet, selectedBet.amount);
                  return (
                    <div key={idx} className="bg-black/40 rounded-lg p-3 border border-yellow-400/20">
                      <div className="flex justify-between items-start mb-1">
                        <p className="text-white font-bold text-sm">{bet.name}</p>
                        <span className="text-xs px-2 py-0.5 bg-green-500/20 text-green-300 rounded-full">
                          ${selectedBet.amount}
                        </span>
                      </div>
                      <p className="text-white/60 text-xs mb-1">{bet.description}</p>
                      <div className="flex justify-between text-xs">
                        <span className="text-yellow-400/70">Odds: {bet.trueOdds}</span>
                        <span className="text-green-400 font-semibold">Win: ${potentialWin.toFixed(2)}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          <div className="bg-gradient-to-r from-green-900/40 to-emerald-900/40 rounded-xl p-4 md:p-6 border border-green-400/30 mb-6">
            <div className="space-y-3 text-sm md:text-base">
              <div className="flex justify-between text-white">
                <span>Bet per combination:</span>
                <span className="font-bold">${betAmountPerTicket.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-white">
                <span>Days to run:</span>
                <span className="font-bold">{scheduleMode === "daysToRun" ? daysToRun : selectedDates.length}</span>
              </div>
              <div className="flex justify-between text-white">
                <span>Total Tickets:</span>
                <span className="font-bold text-yellow-400">{totalTickets}</span>
              </div>
              <div className="border-t border-white/20 pt-3 flex justify-between items-center">
                <span className="text-xl md:text-2xl font-bold text-white">Total Cost:</span>
                <span className="text-3xl md:text-4xl font-bold text-yellow-400">${calculateTotalCost().toFixed(2)}</span>
              </div>
            </div>
          </div>

          {/* Payment Method Selection */}
          <div className="bg-white/5 backdrop-blur-md rounded-2xl p-4 md:p-6 border border-white/10 mb-6">
            <h3 className="text-lg md:text-xl font-bold text-white mb-4 flex items-center gap-2">
              <Wallet className="w-5 h-5 text-yellow-400" />
              Payment Method
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-4 gap-2 md:gap-3">
              {[
                { id: 'credit-card', name: 'Credit Card', icon: CreditCard },
                { id: 'debit-card', name: 'Debit Card', icon: CreditCard },
                { id: 'e-wallet', name: 'E-Wallet', icon: Smartphone },
                { id: 'bank', name: 'Bank Transfer', icon: Building2 }
              ].map((method) => {
                const Icon = method.icon;
                const isSelected = selectedPaymentMethod === method.id;
                return (
                  <button
                    key={method.id}
                    onClick={() => setSelectedPaymentMethod(method.id)}
                    className={`relative p-4 rounded-xl border-2 transition-all ${
                      isSelected
                        ? 'border-yellow-400 bg-yellow-400/10 shadow-lg shadow-yellow-400/30'
                        : 'border-white/20 bg-white/5 hover:border-white/40 hover:bg-white/10'
                    }`}
                  >
                    <div className="flex flex-col items-center gap-2">
                      <Icon className={`w-6 h-6 md:w-8 md:h-8 ${isSelected ? 'text-yellow-400' : 'text-white/70'}`} />
                      <span className={`text-xs md:text-sm font-semibold ${isSelected ? 'text-yellow-400' : 'text-white/70'}`}>
                        {method.name}
                      </span>
                    </div>
                    {isSelected && (
                      <div className="absolute -top-2 -right-2 w-6 h-6 bg-yellow-400 rounded-full flex items-center justify-center">
                        <CheckCircle2 className="w-4 h-4 text-black" />
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
            <p className="text-white/50 text-xs md:text-sm mt-4 flex items-center gap-1">
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z" clipRule="evenodd" />
              </svg>
              All transactions are secured with 256-bit SSL encryption
            </p>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-3">
            <button
              onClick={handleAddToCart}
              className="flex-1 px-6 py-4 bg-gradient-to-r from-blue-500 to-purple-600 rounded-xl text-white font-bold text-base md:text-lg shadow-xl hover:shadow-2xl transition-all flex items-center justify-center gap-2"
            >
              <ShoppingCart className="w-5 h-5" />
              Add to Cart
            </button>
            <button
              onClick={handleQuickBuy}
              className="flex-1 px-6 py-4 bg-gradient-to-r from-green-500 to-emerald-600 rounded-xl text-white font-bold text-base md:text-lg shadow-xl hover:shadow-2xl transition-all"
            >
              Quick Buy
            </button>
          </div>
        </div>
      </div>
    );
  };

  const renderConfirmationScreen = () => {
    // Determine selected lotteries based on flow type
    let selectedLotteriesData: any[] = [];
    let lotteriesCount = 0;
    
    if (flowType === "stateFirst" || flowType === "lotteryFirst") {
      // For state/lottery first flows, use the selectedLottery
      if (selectedLottery) {
        selectedLotteriesData = [{
          id: selectedLottery.id,
          name: selectedLottery.name,
          drawTime: selectedLottery.drawTime
        }];
        lotteriesCount = 1;
      }
    } else {
      // For standard flow AND pickTypeFirst, use selectedLotteries array
      selectedLotteriesData = upcomingLotteriesData.filter(l => selectedLotteries.includes(l.id));
      lotteriesCount = selectedLotteries.length;
    }
    
    // Calculate total number of tickets
    const combinations = calculateTotalCombinations();
    const draws = scheduleMode === "daysToRun" ? daysToRun : selectedDates.length || 1;
    const totalTickets = combinations * draws * lotteriesCount;
    
    return (
      <div className="w-full h-full flex flex-col items-center justify-center p-4 md:p-6">
        <motion.div
          initial={{ scale: 0, rotate: -180 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: "spring", duration: 0.8 }}
          className="text-center max-w-2xl mx-auto"
        >
          <div className="w-20 h-20 md:w-24 md:h-24 bg-gradient-to-br from-green-400 to-emerald-500 rounded-full flex items-center justify-center mx-auto mb-6 shadow-2xl">
            <svg className="w-12 h-12 md:w-16 md:h-16 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
            </svg>
          </div>
          
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">Bet Placed Successfully!</h2>
          <p className="text-white/70 text-base md:text-lg mb-2">{totalTickets} {totalTickets === 1 ? 'ticket' : 'tickets'} purchased</p>
          <p className="text-white/50 text-sm md:text-base mb-8">Your bets are active for the upcoming draws</p>
          
          <div className="bg-white/5 backdrop-blur-md rounded-2xl p-4 md:p-6 border border-white/10 max-w-md mx-auto mb-8">
            <div className="grid grid-cols-2 gap-4 text-left text-sm md:text-base">
              <div>
                <p className="text-white/50 text-xs md:text-sm">Pick Type</p>
                <p className="text-white font-bold text-lg md:text-xl">Pick {pickType}</p>
              </div>
              <div>
                <p className="text-white/50 text-xs md:text-sm">Bet Type</p>
                <p className="text-white font-bold text-lg md:text-xl capitalize">{betType}</p>
              </div>
              <div>
                <p className="text-white/50 text-xs md:text-sm">Lotteries</p>
                <p className="text-white font-bold text-lg md:text-xl">{lotteriesCount}</p>
              </div>
              <div>
                <p className="text-white/50 text-xs md:text-sm">Tickets</p>
                <p className="text-white font-bold text-lg md:text-xl">{totalTickets}</p>
              </div>
              <div className="col-span-2">
                <p className="text-white/50 text-xs md:text-sm">Total Cost</p>
                <p className="text-yellow-400 font-bold text-lg md:text-xl">${calculateTotalCost().toFixed(2)}</p>
              </div>
            </div>
          </div>

          <div className="mb-6">
            <p className="text-white/70 mb-4 text-sm md:text-base">Active on these lotteries:</p>
            <div className="flex flex-wrap gap-2 md:gap-3 justify-center">
              {selectedLotteriesData.map(lottery => (
                <div key={lottery.id} className="bg-purple-900/30 backdrop-blur-sm px-3 md:px-4 py-2 rounded-lg border border-purple-400/30">
                  <p className="text-white font-semibold text-sm md:text-base">{lottery.name}</p>
                  <p className="text-yellow-400 text-xs md:text-sm">{lottery.drawTime}</p>
                </div>
              ))}
            </div>
          </div>
          
          <button
            onClick={() => {
              setCurrentStep("pickType");
              setPickType(null);
              setSelectedNumbers([]);
              setSelectedBonusBets([]);
              setSelectedBonusPacks([]);
              setSelectedLotteries([]);
            }}
            className="px-6 md:px-8 py-3 bg-gradient-to-r from-yellow-400 to-orange-500 rounded-xl text-black font-bold text-base md:text-lg shadow-xl hover:shadow-2xl transition-all"
          >
            Place Another Bet
          </button>
        </motion.div>
      </div>
    );
  };

  return (
    <div className="relative w-full h-screen overflow-hidden bg-gradient-to-br from-purple-900 via-black to-orange-900">
      {/* Background Stars */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {Array(50).fill(null).map((_, i) => (
          <motion.div
            key={i}
            className="absolute w-1 h-1 bg-white rounded-full"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
            }}
            animate={{
              opacity: [0.2, 1, 0.2],
              scale: [1, 1.5, 1],
            }}
            transition={{
              duration: Math.random() * 3 + 2,
              repeat: Infinity,
              delay: Math.random() * 2,
            }}
          />
        ))}
      </div>

      {/* Casino Border Lights */}
      <div className="absolute inset-0 pointer-events-none">
        {Array(30).fill(null).map((_, i) => (
          <motion.div
            key={i}
            className="absolute w-2 h-2 md:w-3 md:h-3 rounded-full"
            style={{
              background: "radial-gradient(circle, #fbbf24, #f59e0b)",
              left: i < 15 ? `${(i / 15) * 100}%` : undefined,
              right: i >= 15 ? `${((i - 15) / 15) * 100}%` : undefined,
              top: i < 15 ? "0" : undefined,
              bottom: i >= 15 ? "0" : undefined,
              boxShadow: "0 0 20px #fbbf24",
            }}
            animate={{
              opacity: [0.3, 1, 0.3],
              scale: [0.8, 1.2, 0.8],
            }}
            transition={{
              duration: 2,
              repeat: Infinity,
              delay: i * 0.1,
            }}
          />
        ))}
      </div>

      {/* Header with Back Buttons */}
      <div className="absolute top-0 left-0 right-0 z-30 flex justify-between items-center p-2 sm:p-3 md:p-4 lg:p-6">
        <div className="flex items-center gap-1.5 sm:gap-2">
          {/* Main Back Button - Returns to Main Screen */}
          {onBack && (
            <button
              onClick={onBack}
              className="flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3 md:px-4 py-1.5 sm:py-2 bg-white/10 backdrop-blur-md border border-white/20 rounded-lg hover:bg-white/20 transition-all text-white shadow-lg text-xs sm:text-sm md:text-base"
            >
              <ChevronLeft className="w-4 h-4 md:w-5 md:h-5" />
              <span className="hidden sm:inline">{t('mainMenu')}</span>
              <span className="sm:hidden">{t('mainMenu')}</span>
            </button>
          )}
          
          {/* Step Navigation Back Button - Goes to Previous Step */}
          {currentStep !== "pickType" && (
            <button
              onClick={() => {
                if (currentStep === "selectNumbers") setCurrentStep("pickType");
                else if (currentStep === "reviewTickets") setCurrentStep("selectNumbers");
                else if (currentStep === "bonusPacks") setCurrentStep("reviewTickets");
                else if (currentStep === "selectLottery") setCurrentStep("bonusPacks");
                else if (currentStep === "finalReview") setCurrentStep(flowType === "stateFirst" || flowType === "lotteryFirst" ? "bonusPacks" : "selectLottery");
                else if (currentStep === "confirmation") setCurrentStep("pickType");
              }}
              className="flex items-center gap-2 px-3 md:px-4 py-2 bg-gradient-to-r from-yellow-400/20 to-orange-500/20 backdrop-blur-md border-2 border-yellow-400/50 rounded-lg hover:border-yellow-400 transition-all text-white shadow-lg text-sm md:text-base"
            >
              <ChevronLeft className="w-4 h-4 md:w-5 md:h-5" />
              <span className="hidden sm:inline">Previous Step</span>
              <span className="sm:hidden">Back</span>
            </button>
          )}
        </div>
        
        <div className="flex items-center gap-2">
          {/* Cart Button - Hidden when Quick Play is open */}
          {!showQuickPlay && (
            <button
              onClick={() => setShowCartPanel(true)}
              className="relative flex items-center gap-2 px-3 md:px-4 py-2 bg-white/10 backdrop-blur-md border border-white/20 rounded-lg hover:bg-white/20 transition-all text-white shadow-lg text-sm md:text-base"
            >
              <ShoppingCart className="w-4 h-4 md:w-5 md:h-5" />
              <span className="hidden md:inline">{t('cart')}</span>
              {getCartCount() > 0 && (
                <span className="absolute -top-1 -right-1 w-5 h-5 bg-gradient-to-r from-yellow-400 to-orange-500 rounded-full flex items-center justify-center text-black text-xs font-bold">
                  {getCartCount()}
                </span>
              )}
            </button>
          )}

          {/* Profile Button */}
          <button
            onClick={() => setProfileDrawerOpen(true)}
            className="flex items-center gap-2 px-3 md:px-4 py-2 bg-gradient-to-r from-purple-500/20 to-pink-500/20 backdrop-blur-md border-2 border-purple-400/50 rounded-lg hover:border-purple-400 transition-all text-white shadow-lg text-sm md:text-base"
          >
            <User className="w-4 h-4 md:w-5 md:h-5" />
            <span className="hidden md:inline">{displayName}</span>
          </button>
        </div>
      </div>

      {/* Profile Drawer */}
      <ProfileDrawer 
        isMobile={isMobile}
      />

      {/* Main Content */}
      <div className="relative z-10 w-full h-full pt-14 md:pt-16">
        <AnimatePresence mode="wait">
          {currentStep === "pickType" && <motion.div key="pickType" className="w-full h-full">{renderPickTypeScreen()}</motion.div>}
          {currentStep === "selectNumbers" && <motion.div key="selectNumbers" className="w-full h-full">{renderNumberSelectionScreen()}</motion.div>}
          {currentStep === "bonusPacks" && (
            <motion.div 
              key="bonusPacks" 
              className="w-full h-full flex items-center justify-center p-4"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <BonusPacksScreen
                pickType={pickType || 3}
                initialSelectedBets={selectedBonusBets}
                onSelectBets={(bets) => {
                  setSelectedBonusBets(bets);
                  proceedAfterBonusPacks([]);
                }}
                onSkip={() => {
                  setSelectedBonusBets([]);
                  proceedAfterBonusPacks([]);
                }}
              />
            </motion.div>
          )}
          {currentStep === "reviewTickets" && <motion.div key="reviewTickets" className="w-full h-full">{renderReviewTicketsScreen()}</motion.div>}
          {currentStep === "selectLottery" && <motion.div key="selectLottery" className="w-full h-full">{renderSelectLotteryScreen()}</motion.div>}
          {currentStep === "finalReview" && <motion.div key="finalReview" className="w-full h-full">{renderFinalReviewScreen()}</motion.div>}
          {currentStep === "confirmation" && <motion.div key="confirmation" className="w-full h-full">{renderConfirmationScreen()}</motion.div>}
        </AnimatePresence>
      </div>

      {/* Bet Calculator Sidebar - Shows in all flows except pickType and confirmation */}
      {renderCartSidebar()}

      {/* Profile Panel */}
      <AnimatePresence>
        {isPanelOpen && (
          <motion.div
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 20 }}
            className="fixed right-0 top-0 h-full w-full sm:w-96 md:w-[28rem] lg:w-[32rem] bg-black/95 backdrop-blur-xl border-l border-white/20 z-50 overflow-y-auto"
          >
            <div className="p-4 md:p-5 lg:p-6">
              <div className="flex justify-between items-center mb-4 md:mb-5 lg:mb-6">
                <h2 className="text-xl md:text-2xl lg:text-3xl font-bold text-white">Profile</h2>
                <button onClick={() => setIsPanelOpen(false)} className="p-2 hover:bg-white/10 rounded-lg">
                  <X className="w-5 h-5 md:w-6 md:h-6 text-white" />
                </button>
              </div>

              <div className="bg-gradient-to-br from-yellow-400/20 to-orange-500/20 rounded-xl p-4 md:p-6 border border-yellow-400/30 mb-6">
                <p className="text-white/70 text-xs md:text-sm mb-1">Current Balance</p>
                <p className="text-3xl md:text-4xl font-bold text-yellow-400">${playerBalance.toFixed(2)}</p>
              </div>

              <div className="space-y-3">
                <div className="bg-white/5 rounded-lg p-3 md:p-4 border border-white/10">
                  <p className="text-white/50 text-xs md:text-sm">Name</p>
                  <p className="text-white font-semibold text-sm md:text-base">{displayName}</p>
                </div>
                <div className="bg-white/5 rounded-lg p-3 md:p-4 border border-white/10">
                  <p className="text-white/50 text-xs md:text-sm">Active Bets</p>
                  <p className="text-white font-semibold text-sm md:text-base">12</p>
                </div>
                <div className="bg-white/5 rounded-lg p-3 md:p-4 border border-white/10">
                  <p className="text-white/50 text-xs md:text-sm">Total Wins</p>
                  <p className="text-white font-semibold text-sm md:text-base">$2,450</p>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* State Lottery Panel */}
      <AnimatePresence>
        {showStateLotteryPanel && selectedState && (
          <StateLotteryPanel
            stateAbbr={selectedState}
            onClose={() => setShowStateLotteryPanel(false)}
            onSelectLottery={handleLotterySelect}
          />
        )}
      </AnimatePresence>

      {/* Cart Panel */}
      <AnimatePresence>
        {showCartPanel && (
          <CartPanel
            isOpen={showCartPanel}
            onClose={() => setShowCartPanel(false)}
            onCheckout={handleCartCheckout}
          />
        )}
      </AnimatePresence>

      {/* Quick Play Screen */}
      <AnimatePresence>
        {showQuickPlay && (
          <QuickPlayScreen 
            onClose={() => setShowQuickPlay(false)}
            onOpenCart={() => setShowCartPanel(true)}
            onOpenProfile={() => setProfileDrawerOpen(true)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
