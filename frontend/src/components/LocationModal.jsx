import React, { useState, useEffect } from 'react';
import { X, MapPin, Loader2, Navigation, AlertCircle } from 'lucide-react';
import { useAuthStore } from '../store/useAuthStore.js';
import { toast } from 'sonner';

const LocationModal = () => {
  const {
    pincode,
    deliveryAddress,
    locationModalOpen,
    setPincodeAndAddress,
    setLocationModalOpen,
    user,
    addresses,
    addAddress
  } = useAuthStore();

  const [pincodeInput, setPincodeInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [postOffices, setPostOffices] = useState([]);
  const [selectedOffice, setSelectedOffice] = useState(null);

  // Manual Fallback States
  const [manualMode, setManualMode] = useState(false);
  const [manualAddressInput, setManualAddressInput] = useState('');
  const [manualPincodeInput, setManualPincodeInput] = useState('');

  // Auto-open modal on first load if pincode is missing
  useEffect(() => {
    if (!pincode) {
      setLocationModalOpen(true);
    }
  }, [pincode, setLocationModalOpen]);

  // Reset local state when modal opens/closes
  useEffect(() => {
    if (locationModalOpen) {
      setPincodeInput('');
      setError('');
      setPostOffices([]);
      setSelectedOffice(null);
      setManualMode(false);
      setManualAddressInput('');
      setManualPincodeInput('');
    }
  }, [locationModalOpen]);

  if (!locationModalOpen) return null;

  // Enforce mandatory state on first visit
  const isMandatory = !pincode;

  const handlePincodeChange = (e) => {
    const val = e.target.value.replace(/\D/g, '').slice(0, 6);
    setPincodeInput(val);
    setError('');
    setPostOffices([]);
    setSelectedOffice(null);
  };

  const handleVerify = async (e) => {
    e.preventDefault();
    if (pincodeInput.length !== 6) {
      setError('Please enter a valid 6-digit postal pincode.');
      return;
    }

    setLoading(true);
    setError('');
    setPostOffices([]);
    setSelectedOffice(null);

    try {
      const response = await fetch(`https://api.postalpincode.in/pincode/${pincodeInput}`);
      if (!response.ok) throw new Error('API request failed');

      const data = await response.json();

      if (data && data[0] && data[0].Status === 'Success') {
        const list = data[0].PostOffice || [];
        if (list.length > 0) {
          setPostOffices(list);
          setSelectedOffice(list[0]); // Default to first location
        } else {
          setError('No sub-localities found for this pincode.');
        }
      } else {
        setError(data[0]?.Message || 'Pincode not found. Please try again.');
      }
    } catch (err) {
      setError('Failed to connect to verification API. You can enter location manually.');
      setManualMode(true);
      setManualPincodeInput(pincodeInput);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    let addressPayload = null;
    let formattedAddress = '';
    let finalPincode = '';

    if (manualMode) {
      if (!manualPincodeInput || manualPincodeInput.length !== 6) {
        toast.error('Please enter a 6-digit pincode');
        return;
      }
      if (!manualAddressInput.trim()) {
        toast.error('Please enter your area / city name');
        return;
      }
      formattedAddress = `${manualAddressInput.trim()}, (${manualPincodeInput})`;
      finalPincode = manualPincodeInput;
      addressPayload = {
        street: manualAddressInput.split(',')[0]?.trim() || manualAddressInput,
        city: (manualAddressInput.split(',')[1]?.trim() || manualAddressInput.split(',')[0]?.trim() || 'City').trim(),
        state: (manualAddressInput.split(',')[2]?.trim() || 'State').trim(),
        postalCode: manualPincodeInput,
        country: 'India'
      };
    } else {
      if (!selectedOffice) {
        toast.error('Please select a locality');
        return;
      }
      formattedAddress = `${selectedOffice.Name}, ${selectedOffice.District}, ${selectedOffice.State}`;
      finalPincode = pincodeInput;
      addressPayload = {
        street: selectedOffice.Name,
        city: selectedOffice.District,
        state: selectedOffice.State,
        postalCode: pincodeInput,
        country: 'India'
      };
    }

    setPincodeAndAddress(finalPincode, formattedAddress, addressPayload);

    if (user) {
      const exists = addresses.some(
        addr => addr.postalCode === addressPayload.postalCode &&
        addr.street.toLowerCase() === addressPayload.street.toLowerCase()
      );
      if (!exists) {
        try {
          await addAddress({ ...addressPayload, isDefault: addresses.length === 0 });
          toast.success('Delivery location saved to your profile!');
        } catch (err) {
          console.error('Failed to save address to profile:', err);
        }
      } else {
        toast.success('Delivery location set successfully!');
      }
    } else {
      toast.success('Delivery location set successfully!');
    }

    setLocationModalOpen(false);
  };

  const handleBackdropClick = (e) => {
    // Only allow backdrop click to close the modal if it is NOT mandatory
    if (e.target === e.currentTarget && !isMandatory) {
      setLocationModalOpen(false);
    }
  };

  return (
    <div
      onClick={handleBackdropClick}
      className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-[250] p-4 animate-fade-in"
    >
      <div className="bg-white rounded-xl sm:rounded-2xl p-6 sm:p-8 w-full max-w-md shadow-2xl relative animate-slide-up text-left">
        {/* Close Button (Hidden if location setup is mandatory) */}
        {!isMandatory && (
          <button
            onClick={() => setLocationModalOpen(false)}
            className="absolute top-6 right-6 text-slate-400 hover:text-slate-700 transition-colors"
            title="Close"
          >
            <X size={18} strokeWidth={1} />
          </button>
        )}

        {/* Modal Header */}
        <div className="flex items-center gap-3 mb-6">
          <div className="w-12 h-12 rounded-2xl bg-[#0C831F]/10 flex items-center justify-center text-[#0C831F]">
            <MapPin size={24} strokeWidth={1} />
          </div>
          <div className='flex-1'>
            <h2 className="text-lg sm:text-xl font-semibold font-display text-slate-800">
              {isMandatory ? 'Setup Delivery Location' : 'Change Location'}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Enter pincode to explore items available in your area
            </p>
          </div>
        </div>

        {/* Manual Fallback Option Trigger */}
        {!manualMode ? (
          <form onSubmit={handleVerify} className="space-y-4">
            <div className="form-group mb-0 relative">
              <label className="form-label text-xs text-slate-500 font-medium uppercase tracking-wider mb-2 block">
                Enter Pincode
              </label>
              {/* Pincode Input */}
              <div className="relative">
                <input
                  type="text"
                  pattern="[0-9]*"
                  inputMode="numeric"
                  maxLength={6}
                  value={pincodeInput}
                  onChange={handlePincodeChange}
                  disabled={loading}
                  autoFocus
                  placeholder="Enter 6-digit pincode"
                  className="w-full h-12 rounded-xl border bg-slate-50 p-4 text-lg font-bold tracking-[0.2em] text-slate-800 placeholder:text-sm placeholder:tracking-normal placeholder:font-normal placeholder:text-slate-400 outline-none focus:border-secondary focus:bg-white transition-all"
                />

                <button
                  type="submit"
                  disabled={loading || pincodeInput.length !== 6}
                  className="absolute right-2 top-1/2 -translate-y-1/2 h-9 px-5 rounded-lg bg-secondary text-white text-xs sm:text-sm font-bold hover:bg-secondary/90 disabled:bg-slate-200 disabled:text-slate-400 transition-all"
                >
                  {loading ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    "Verify"
                  )}
                </button>
              </div>
            </div>

            {/* Error Message */}
            {error && (
              <div className="flex items-start gap-2 text-red-500 bg-red-50/50 border border-red-100 rounded-xl p-3 text-xs leading-relaxed">
                <AlertCircle size={15} className="mt-0.5 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {/* Sub-locality listing */}
            {postOffices.length > 0 && (
              <div className="space-y-3">
                <label className="form-label text-xs text-slate-500 font-medium uppercase tracking-wider mb-2 block">
                  Select Your Locality
                </label>
                <div className="max-h-44 overflow-y-auto overflow-hidden locality-scroll space-y-2 rounded-2xl border border-slate-200 bg-slate-50 p-2">
                  {postOffices.map((office, idx) => (
                    <div
                      key={idx}
                      onClick={() => setSelectedOffice(office)}
                      className={`relative cursor-pointer rounded-lg border border-slate-300 p-2 transition-all duration-200 ${selectedOffice?.Name === office.Name
                        ? "border-secondary bg-secondary/5 shadow-sm"
                        : "border-transparent bg-white hover:border-slate-200 hover:shadow-sm"
                        }`}
                    >
                      <div className="flex items-start gap-3">
                        {/* Custom Radio */}
                        <div
                          className={`mt-0.5 flex h-4 w-4 items-center justify-center rounded-full border-2 ${selectedOffice?.Name === office.Name
                            ? "border-secondary"
                            : "border-slate-300"
                            }`}
                        >
                          {selectedOffice?.Name === office.Name && (
                            <div className="h-2 w-2 rounded-full bg-secondary"></div>
                          )}
                        </div>

                        {/* Address */}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between gap-2">
                            <h4 className="font-semibold text-xs text-slate-800 truncate">
                              {office.Name}
                            </h4>

                            {selectedOffice?.Name === office.Name && (
                              <span className="rounded-full bg-secondary px-2 py-0.5 text-[10px] font-bold text-white">
                                Selected
                              </span>
                            )}
                          </div>

                          <p className="text-[10px] text-slate-500">
                            {office.District}, {office.State}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Verification Success Action */}
            {postOffices.length > 0 && (
              <button
                type="button"
                onClick={handleSave}
                className="w-full bg-secondary hover:bg-secondary/95 text-white rounded-xl py-3 text-xs sm:text-sm font-bold shadow-sm mt-4 transition-colors"
              >
                Save & Explore
              </button>
            )}

            {/* Option to set manually */}
            {!loading && (
              <button
                type="button"
                onClick={() => {
                  setManualMode(true);
                  setManualPincodeInput(pincodeInput);
                  setError('');
                }}
                className="w-full text-center text-xs text-slate-400 hover:text-secondary font-medium mt-4 block transition-colors"
              >
                Or enter address manually
              </button>
            )}
          </form>
        ) : (
          /* Manual Address Input Form */
          <div>
            <div className="space-y-6">
              {/* Pincode */}
              <div>
                <label className="block text-xs font-medium uppercase tracking-wider text-slate-500 mb-2">
                  Pincode
                </label>

                <div className="relative">
                  <input
                    type="text"
                    pattern="[0-9]*"
                    inputMode="numeric"
                    maxLength={6}
                    value={manualPincodeInput}
                    onChange={(e) =>
                      setManualPincodeInput(
                        e.target.value.replace(/\D/g, "").slice(0, 6)
                      )
                    }
                    placeholder="Enter 6-digit pincode"
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 text-base font-bold tracking-[0.2em] text-slate-800 placeholder:text-sm placeholder:tracking-normal placeholder:font-normal placeholder:text-slate-400 outline-none focus:border-secondary focus:bg-white transition-all"
                  />
                </div>

                <p className="mt-2 text-xs text-slate-400">
                  Enter a valid delivery pincode.
                </p>
              </div>

              {/* Address */}
              <div className=''>
                <label className="block text-xs font-medium uppercase tracking-wider text-slate-500 mb-2">
                  Locality / Area & City
                </label>

                <textarea
                  rows={3}
                  value={manualAddressInput}
                  onChange={(e) => setManualAddressInput(e.target.value)}
                  placeholder="e.g. Indiranagar, Bengaluru"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-medium text-slate-800 placeholder:text-slate-400 outline-none resize-none focus:border-secondary focus:bg-white transition-all"
                />
              </div>
            </div>

            {/* Save Button */}
            <button
              type="button"
              onClick={handleSave}
              className="mt-4 w-full bg-secondary hover:bg-secondary/95 text-white rounded-xl py-3 text-xs sm:text-sm font-bold shadow-sm transition-colors"
            >
              Save & Explore
            </button>

            {/* Back */}
            <button
              type="button"
              onClick={() => {
                setManualMode(false);
                setPostOffices([]);
                setSelectedOffice(null);
              }}
              className="w-full text-center text-xs font-medium text-slate-500 hover:text-secondary transition-colors mt-4"
            >
              Back to Pincode Verification
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default LocationModal;
