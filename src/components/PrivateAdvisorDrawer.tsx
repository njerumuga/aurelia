import React, { useState } from 'react';
import { Sparkles, X, Send, ArrowUpRight } from 'lucide-react';
import { CurrencyCode, Property } from '../types/estate';
import { formatEstatePrice } from '../utils/currency';

interface PrivateAdvisorDrawerProps {
  properties: Property[];
  currency: CurrencyCode;
  onSelectProperty: (p: Property) => void;
}

export const PrivateAdvisorDrawer: React.FC<PrivateAdvisorDrawerProps> = ({
  properties,
  currency,
  onSelectProperty,
}) => {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [messages, setMessages] = useState<
    { role: 'advisor' | 'user'; text: string; matches?: Property[] }[]
  >([
    {
      role: 'advisor',
      text: 'Welcome to the Private Advisory Desk. Ask about off-plan ROI, foreign buyer leasehold rules in Kenya, or filter our portfolio (e.g., "5 bedroom homes in Muthaiga or Karen").',
    },
  ]);

  const handleAsk = (promptText?: string) => {
    const q = (promptText ?? query).trim();
    if (!q) return;

    const lower = q.toLowerCase();
    let reply = '';
    let matches: Property[] = [];

    if (lower.includes('foreign') || lower.includes('diaspora') || lower.includes('leasehold') || lower.includes('stamp')) {
      reply =
        'Under Kenyan law, non-citizens may acquire residential estates on a 99-year leasehold title (or via a locally incorporated trust/SPV). Urban stamp duty is 4% of valuation, and our legal desk handles full due diligence, NEMA compliance, and escrow structuring.';
    } else if (lower.includes('roi') || lower.includes('yield') || lower.includes('off-plan')) {
      reply =
        'Diplomatic leases in Old Muthaiga, Runda, and Riverside yield 7.2%–9.0% net USD annually, while prime off-plan residences in Kilifi and Nairobi historically appreciate 18%–26% between groundbreaking and handover.';
      matches = properties.filter((p) => !p.is_off_market && (p.category === 'off-plan' || p.category === 'rental')).slice(0, 2);
    } else {
      const publicProps = properties.filter((p) => !p.is_off_market);
      matches = publicProps.filter((p) => {
        const hay = `${p.title} ${p.location} ${p.region} ${p.description} ${p.category}`.toLowerCase();
        if (lower.includes('coast') || lower.includes('kilifi') || lower.includes('beach')) {
          return hay.includes('coast') || hay.includes('kilifi');
        }
        if (lower.includes('muthaiga')) return hay.includes('muthaiga');
        if (lower.includes('karen')) return hay.includes('karen');
        if (lower.includes('rent') || lower.includes('lease')) return p.category === 'rental';
        return true;
      }).slice(0, 3);

      reply =
        matches.length > 0
          ? `Here are the ${matches.length} residences from our curated portfolio matching your criteria:`
          : 'Our senior partners can source off-market mandates matching that exact brief via the Private Vault.';
    }

    setMessages((prev) => [...prev, { role: 'user', text: q }, { role: 'advisor', text: reply, matches }]);
    setQuery('');
  };

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="fixed bottom-6 right-6 z-40 px-5 py-3.5 bg-[#0F2922] text-[#F7F5F0] border border-[#B8835A]/60 shadow-2xl hover:bg-[#9E6B43] transition-all flex items-center gap-2.5 text-[10px] font-semibold uppercase tracking-[0.25em]"
      >
        <Sparkles className="w-4 h-4 text-[#D9A773]" /> Private Advisor
      </button>

      {open && (
        <div className="fixed bottom-6 right-6 z-50 w-[360px] sm:w-[410px] bg-[#F7F5F0] border-2 border-[#0F2922] shadow-2xl flex flex-col max-h-[80vh]">
          <div className="bg-[#0F2922] text-[#F7F5F0] px-5 py-4 flex items-center justify-between">
            <div>
              <p className="text-[9px] uppercase tracking-[0.28em] text-[#D9A773]">24/7 Concierge Intelligence</p>
              <h3 className="font-serif text-xl">Private Estate Advisor</h3>
            </div>
            <button onClick={() => setOpen(false)} className="text-[#E2DDD3] hover:text-white">
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="p-4 space-y-4 overflow-y-auto flex-1 text-xs">
            {messages.map((m, i) => (
              <div key={i} className={m.role === 'user' ? 'text-right' : 'text-left'}>
                <div
                  className={`inline-block p-3.5 leading-relaxed ${
                    m.role === 'user'
                      ? 'bg-[#0F2922] text-[#F7F5F0]'
                      : 'bg-[#FDFCFA] border border-[#DCD7CD] text-[#1A1F1D]'
                  }`}
                >
                  {m.text}
                </div>

                {m.matches && m.matches.length > 0 && (
                  <div className="mt-2 space-y-2">
                    {m.matches.map((prop) => (
                      <button
                        key={prop.id}
                        onClick={() => {
                          onSelectProperty(prop);
                          setOpen(false);
                        }}
                        className="w-full p-2.5 bg-[#FDFCFA] border border-[#DCD7CD] hover:border-[#0F2922] flex items-center justify-between text-left"
                      >
                        <div>
                          <p className="font-serif text-base font-semibold text-[#0F2922]">{prop.title}</p>
                          <p className="text-[10px] text-[#9E6B43]">
                            {prop.location} • {formatEstatePrice(prop.price_kes, currency, prop.category)}
                          </p>
                        </div>
                        <ArrowUpRight className="w-4 h-4 text-[#0F2922]" />
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>

          <div className="px-4 py-2 border-t border-[#DCD7CD] bg-[#EFECE6] flex gap-1.5 overflow-x-auto">
            {['Foreign buyer rules', 'Off-plan ROI', 'Coastal sanctuaries'].map((chip) => (
              <button
                key={chip}
                onClick={() => handleAsk(chip)}
                className="px-2.5 py-1 bg-[#FDFCFA] border border-[#DCD7CD] text-[9px] uppercase tracking-wider whitespace-nowrap hover:border-[#0F2922]"
              >
                {chip}
              </button>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleAsk();
            }}
            className="p-3 bg-[#FDFCFA] border-t border-[#DCD7CD] flex gap-2"
          >
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Ask about estates, yields, or enclaves..."
              className="flex-1 bg-[#F7F5F0] border border-[#DCD7CD] px-3 py-2 text-xs focus:outline-none"
            />
            <button type="submit" className="px-3.5 py-2 bg-[#0F2922] text-white">
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>
        </div>
      )}
    </>
  );
};
