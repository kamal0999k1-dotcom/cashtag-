/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  X, 
  Search, 
  ArrowLeft, 
  Check, 
  ScanFace, 
  ChevronRight,
  User,
  History,
  Settings,
  CreditCard,
  Banknote
} from 'lucide-react';

// --- Types ---
type Step = 'keypad' | 'recipient' | 'verification' | 'success' | 'receive_qr';

interface UserProfile {
  id: string;
  name: string;
  cashtag: string;
  avatar?: string;
}

const MOCK_USERS: UserProfile[] = [
  { id: '1', name: 'Ivan Petrov', cashtag: '$ivan_p' },
  { id: '2', name: 'Elena Sokolova', cashtag: '$elena_s' },
  { id: '3', name: 'Dmitry Volkov', cashtag: '$dmitry_v' },
  { id: '4', name: 'Svetlana Kuzmina', cashtag: '$sveta_k' },
  { id: '5', name: 'Alexey Morozov', cashtag: '$alex_m' },
];

// --- Components ---

export default function App() {
  const [step, setStep] = useState<Step>('keypad');
  const [amount, setAmount] = useState('0');
  const [recipient, setRecipient] = useState<UserProfile | null>(null);

  const reset = () => {
    setStep('keypad');
    setAmount('0');
    setRecipient(null);
  };

  return (
    <div className="h-screen w-full max-w-md mx-auto bg-cash-dark relative overflow-hidden flex flex-col">
      <AnimatePresence mode="wait">
        {step === 'keypad' && (
          <KeypadScreen 
            key="keypad"
            amount={amount} 
            setAmount={setAmount} 
            onSend={() => setStep('recipient')} 
            onReceive={() => setStep('receive_qr')}
          />
        )}
        {step === 'receive_qr' && (
          <ReceiveQRScreen 
            key="receive_qr"
            onBack={() => setStep('keypad')}
          />
        )}
        {step === 'recipient' && (
          <RecipientScreen 
            key="recipient"
            onBack={() => setStep('keypad')}
            onSelect={(user) => {
              setRecipient(user);
              setStep('verification');
            }}
          />
        )}
        {step === 'verification' && (
          <VerificationScreen 
            key="verification"
            recipient={recipient!}
            amount={amount}
            onSuccess={() => setStep('success')}
            onCancel={() => setStep('recipient')}
          />
        )}
        {step === 'success' && (
          <SuccessScreen 
            key="success"
            recipient={recipient!}
            amount={amount}
            onSend={() => {
              setAmount('0');
              setRecipient(null);
              setStep('keypad');
            }}
            onReceive={() => {
              setAmount('0');
              setRecipient(null);
              setStep('receive_qr');
            }}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

// --- Screen 1: Keypad ---
function KeypadScreen({ amount, setAmount, onSend, onReceive }: { amount: string, setAmount: (a: string) => void, onSend: () => void, onReceive: () => void, key?: string }) {
  const handlePress = (val: string) => {
    if (val === 'back') {
      setAmount(amount.length > 1 ? amount.slice(0, -1) : '0');
    } else if (val === '.') {
      if (!amount.includes('.')) setAmount(amount + '.');
    } else {
      if (amount === '0') setAmount(val);
      else setAmount(amount + val);
    }
  };

  const isValid = parseFloat(amount) > 0;

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ x: -100, opacity: 0 }}
      className="flex-1 flex flex-col p-6 pt-12 bg-cash-green text-black"
    >
      {/* Header */}
      <div className="flex justify-between items-center mb-12">
        <div className="w-10 h-10 rounded-full bg-black/10 flex items-center justify-center">
          <User size={20} className="text-black" />
        </div>
        <div className="flex gap-4">
          <History size={24} className="text-black/60" />
          <Settings size={24} className="text-black/60" />
        </div>
      </div>

      {/* Amount Display */}
      <div className="flex-1 flex flex-col items-center justify-center">
        <div className="flex items-baseline gap-1">
          <span className="text-4xl font-medium text-white">₽</span>
          <span className="text-7xl font-bold tracking-tight">{amount}</span>
        </div>
      </div>

      {/* Keypad */}
      <div className="grid grid-cols-3 gap-y-2 mb-8">
        {['1', '2', '3', '4', '5', '6', '7', '8', '9', '.', '0', 'back'].map((key) => (
          <button
            key={key}
            onClick={() => handlePress(key)}
            className="keypad-btn text-black active:bg-black/10"
          >
            {key === 'back' ? <ArrowLeft size={28} /> : key}
          </button>
        ))}
      </div>

      {/* Actions */}
      <div className="flex gap-4 mb-8 px-2">
        <button 
          onClick={onReceive}
          className="flex-1 bg-black text-cash-green py-5 rounded-full font-bold text-xl shadow-lg active:scale-95 transition-all"
        >
          Receive
        </button>
        <button 
          onClick={onSend}
          disabled={!isValid}
          className={`flex-1 py-5 rounded-full font-bold text-xl shadow-lg active:scale-95 transition-all ${
            isValid ? 'bg-black text-cash-green' : 'bg-black/20 text-cash-green/30 cursor-not-allowed'
          }`}
        >
          Send
        </button>
      </div>

      {/* Navigation Bar */}
      <div className="flex justify-between items-center px-4 py-4 border-t border-black/5">
        <Banknote size={24} className="text-black/40" />
        <CreditCard size={24} className="text-black/40" />
        <div className="w-12 h-12 bg-black rounded-full flex items-center justify-center -mt-8 shadow-lg">
          <span className="text-cash-green text-xl font-bold">₽</span>
        </div>
        <Search size={24} className="text-black/40" />
        <History size={24} className="text-black/40" />
      </div>
    </motion.div>
  );
}

// --- Screen 1.5: Receive QR ---
function ReceiveQRScreen({ onBack }: { onBack: () => void, key?: string }) {
  return (
    <motion.div 
      initial={{ y: '100%' }}
      animate={{ y: 0 }}
      exit={{ y: '100%' }}
      transition={{ type: 'spring', damping: 25, stiffness: 200 }}
      className="flex-1 flex flex-col bg-cash-green p-6 pt-12 text-black"
    >
      <div className="flex justify-between items-center mb-12">
        <button onClick={onBack} className="p-2 -ml-2">
          <ArrowLeft size={28} />
        </button>
        <h1 className="text-xl font-bold">My Cash Code</h1>
        <div className="w-10" />
      </div>

      <div className="flex-1 flex flex-col items-center justify-center">
        <div className="bg-white p-8 rounded-3xl shadow-2xl mb-8">
          {/* Mock QR Code */}
          <div className="w-48 h-48 border-8 border-black flex flex-wrap p-2">
            {Array.from({ length: 16 }).map((_, i) => (
              <div key={i} className={`w-1/4 h-1/4 ${Math.random() > 0.5 ? 'bg-black' : 'bg-transparent'}`} />
            ))}
            <div className="absolute inset-0 flex items-center justify-center">
               <div className="w-12 h-12 bg-cash-green border-4 border-white rounded-full flex items-center justify-center font-bold text-black">
                 ₽
               </div>
            </div>
          </div>
        </div>
        
        <div className="text-center">
          <h2 className="text-3xl font-black mb-2">$YOUR_TAG</h2>
          <p className="text-black/60 font-medium">Scan to pay me instantly</p>
        </div>
      </div>

      <button 
        onClick={onBack}
        className="w-full py-5 bg-black text-cash-green rounded-full font-bold text-xl mb-8 active:scale-95 transition-transform"
      >
        Done
      </button>
    </motion.div>
  );
}

// --- Screen 2: Recipient Selection ---
function RecipientScreen({ onBack, onSelect }: { onBack: () => void, onSelect: (u: UserProfile) => void, key?: string }) {
  const [search, setSearch] = useState('');
  const filteredUsers = MOCK_USERS.filter(u => 
    u.name.toLowerCase().includes(search.toLowerCase()) || 
    u.cashtag.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <motion.div 
      initial={{ x: 100, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      exit={{ x: -100, opacity: 0 }}
      className="flex-1 flex flex-col bg-cash-dark"
    >
      <div className="p-6 pt-12 flex flex-col gap-6">
        <div className="flex items-center gap-4">
          <button onClick={onBack} className="p-2 -ml-2">
            <X size={24} />
          </button>
          <h1 className="text-xl font-bold">To:</h1>
          <div className="flex-1 bg-cash-gray rounded-lg flex items-center px-3 py-2">
            <input 
              autoFocus
              className="bg-transparent border-none outline-none flex-1 text-white placeholder:text-white/40"
              placeholder="Name, $Cashtag, Phone"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <Search size={18} className="text-white/40" />
          </div>
        </div>

        <div className="flex flex-col gap-4">
          <h2 className="text-sm font-bold text-white/40 uppercase tracking-wider">
            {search ? 'Search Results' : 'Suggested'}
          </h2>
          
          {/* Custom Recipient Option */}
          {search && !filteredUsers.find(u => u.cashtag.toLowerCase() === search.toLowerCase()) && (
            <button 
              onClick={() => onSelect({ id: 'custom', name: search, cashtag: search.startsWith('$') ? search : `$${search}` })}
              className="flex items-center gap-4 p-2 -mx-2 active:bg-white/5 rounded-xl transition-colors text-left"
            >
              <div className="w-12 h-12 rounded-full bg-cash-green flex items-center justify-center text-black font-bold text-lg">
                <Search size={20} />
              </div>
              <div className="flex-1">
                <div className="font-bold">Pay "{search}"</div>
                <div className="text-white/40 text-sm">Send to anyone in the world</div>
              </div>
              <ChevronRight size={20} className="text-white/20" />
            </button>
          )}

          {filteredUsers.map(user => (
            <button 
              key={user.id}
              onClick={() => onSelect(user)}
              className="flex items-center gap-4 p-2 -mx-2 active:bg-white/5 rounded-xl transition-colors text-left"
            >
              <div className="w-12 h-12 rounded-full bg-cash-green/20 flex items-center justify-center text-cash-green font-bold text-lg">
                {user.name[0]}
              </div>
              <div className="flex-1">
                <div className="font-bold">{user.name}</div>
                <div className="text-white/40 text-sm">{user.cashtag}</div>
              </div>
              <ChevronRight size={20} className="text-white/20" />
            </button>
          ))}
        </div>
      </div>
    </motion.div>
  );
}

// --- Screen 3: Verification (Face ID) ---
function VerificationScreen({ recipient, amount, onSuccess, onCancel }: { recipient: UserProfile, amount: string, onSuccess: () => void, onCancel: () => void, key?: string }) {
  const [verifying, setVerifying] = useState(false);
  const [scanned, setScanned] = useState(false);

  useEffect(() => {
    // Auto-trigger verification after a short delay
    const timer = setTimeout(() => {
      setVerifying(true);
      setTimeout(() => {
        setScanned(true);
        setTimeout(onSuccess, 800);
      }, 2500); // Slightly longer for the animation feel
    }, 800);

    return () => clearTimeout(timer);
  }, [onSuccess]);

  return (
    <motion.div 
      initial={{ scale: 0.9, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      className="flex-1 flex flex-col items-center justify-center p-6 bg-black"
    >
      <div className="absolute top-12 left-6">
        <button onClick={onCancel} className="p-2">
          <X size={24} className="text-white/40" />
        </button>
      </div>

      <div className="w-64 h-64 rounded-[40px] overflow-hidden relative border border-white/5 mb-12 bg-zinc-900 flex items-center justify-center shadow-2xl">
        {/* Stylized background grid/pattern instead of camera */}
        <div className="absolute inset-0 opacity-20">
          <div className="w-full h-full" style={{ 
            backgroundImage: 'radial-gradient(circle at 2px 2px, rgba(255,255,255,0.1) 1px, transparent 0)',
            backgroundSize: '24px 24px' 
          }} />
        </div>
        
        {/* Face ID Scanning Animation */}
        <div className="relative z-10 flex items-center justify-center">
          <motion.div
            animate={verifying && !scanned ? { 
              scale: [1, 1.05, 1],
              opacity: [0.8, 1, 0.8]
            } : {}}
            transition={{ repeat: Infinity, duration: 2 }}
          >
            <ScanFace 
              size={100} 
              strokeWidth={1.5}
              className={`transition-all duration-700 ${scanned ? 'text-cash-green scale-110' : 'text-white/80'}`} 
            />
          </motion.div>
          
          {/* Success Checkmark overlay */}
          {scanned && (
            <motion.div 
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="absolute inset-0 flex items-center justify-center"
            >
              <div className="w-12 h-12 bg-cash-green rounded-full flex items-center justify-center shadow-[0_0_20px_rgba(0,214,50,0.5)]">
                <Check size={24} className="text-black" strokeWidth={3} />
              </div>
            </motion.div>
          )}
        </div>

        {/* Scanning Line */}
        {verifying && !scanned && (
          <motion.div 
            initial={{ top: '10%' }}
            animate={{ top: '90%' }}
            transition={{ repeat: Infinity, duration: 1.5, ease: "easeInOut" }}
            className="absolute left-8 right-8 h-[2px] bg-cash-green shadow-[0_0_15px_#00D632] z-20"
          />
        )}
      </div>

      <div className="text-center">
        <motion.h2 
          animate={scanned ? { y: [0, -5, 0] } : {}}
          className="text-2xl font-bold mb-3 tracking-tight"
        >
          {scanned ? 'Face ID Verified' : 'Face ID'}
        </motion.h2>
        <div className="space-y-1">
          <p className="text-white/40 text-sm uppercase tracking-widest font-bold">Paying</p>
          <p className="text-white text-xl font-medium">{recipient.name}</p>
          <p className="text-cash-green font-black text-3xl mt-2">₽{amount}</p>
        </div>
      </div>
    </motion.div>
  );
}

// --- Screen 4: Success ---
function SuccessScreen({ recipient, amount, onSend, onReceive }: { recipient: UserProfile, amount: string, onSend: () => void, onReceive: () => void, key?: string }) {
  return (
    <motion.div 
      initial={{ y: 100, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      className="flex-1 flex flex-col items-center justify-center p-6 bg-cash-green text-black"
    >
      <motion.div 
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ type: 'spring', damping: 12, stiffness: 200, delay: 0.2 }}
        className="w-24 h-24 rounded-full bg-black flex items-center justify-center mb-8"
      >
        <Check size={48} className="text-cash-green" />
      </motion.div>

      <div className="text-center mb-12">
        <h1 className="text-4xl font-black mb-4">SENT!</h1>
        <p className="text-xl font-medium opacity-80">
          You sent <span className="font-bold">₽{amount}</span> to
          <br />
          <span className="font-bold">{recipient.name}</span>
        </p>
      </div>

      <div className="w-full max-w-xs bg-black/5 rounded-2xl p-6 mb-12">
        <div className="flex justify-between items-center mb-4">
          <span className="opacity-60">Recipient</span>
          <span className="font-bold">{recipient.cashtag}</span>
        </div>
        <div className="flex justify-between items-center mb-4">
          <span className="opacity-60">Source</span>
          <span className="font-bold flex items-center gap-2">
            <CreditCard size={16} /> Cash Balance
          </span>
        </div>
        <div className="flex justify-between items-center">
          <span className="opacity-60">Status</span>
          <span className="font-bold text-emerald-900">Completed</span>
        </div>
      </div>

      <div className="w-full max-w-xs flex flex-col gap-3">
        <button 
          onClick={onSend}
          className="w-full py-5 bg-black text-cash-green rounded-full font-bold text-xl shadow-lg active:scale-95 transition-all"
        >
          Send Again
        </button>
        <button 
          onClick={onReceive}
          className="w-full py-5 bg-black/10 text-black rounded-full font-bold text-xl active:scale-95 transition-all"
        >
          Receive Money
        </button>
      </div>
    </motion.div>
  );
}
