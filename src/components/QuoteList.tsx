import type { AreaPricing } from "@/lib/area-pricing";
import { ratePrice, type PriceRating } from "@/lib/price-rating";
import type { ExtractedQuote } from "@/lib/quote-types";

function formatUsd(amount: number) {
  return amount.toLocaleString("en-US", { style: "currency", currency: "USD" });
}

const VERDICTS: Record<PriceRating["verdict"], { label: string; color: string }> = {
  high: { label: "High for your area", color: "text-terracotta-red" },
  fair: { label: "Fair for your area", color: "text-sage" },
  low: { label: "Low for your area", color: "text-antique-gold" },
};

const dollars = (amount: number) => `$${amount.toLocaleString("en-US")}`;

export default function QuoteList({
  quotes,
  area,
  onRemove,
  onCompare,
  comparing,
  compareError,
}: {
  quotes: ExtractedQuote[];
  area: AreaPricing | null; // set once the job has a ZIP; lines are then rated
  onRemove?: (id: string) => void; // left out when the person can only view the job
  onCompare: () => void;
  comparing: boolean;
  compareError: string | null;
}) {
  if (quotes.length === 0) {
    return (
      <p className="mt-6 text-sm text-sand">No quotes added yet.</p>
    );
  }

  const total = (quote: ExtractedQuote) =>
    quote.lineItems.reduce((sum, item) => sum + item.price, 0);

  return (
    <div className="mt-6">
      <div className="grid gap-4 sm:grid-cols-2">
        {quotes.map((quote) => (
          <div key={quote.id} className="rounded-2xl border border-walnut bg-bark p-5">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="font-serif text-lg text-beige">{quote.contractorName}</h3>
                <p className="text-xs text-sand">{quote.fileName}</p>
              </div>
              {onRemove && (
                <button
                  type="button"
                  onClick={() => onRemove(quote.id)}
                  className="text-xs text-sand transition-colors hover:text-caramel"
                >
                  Remove
                </button>
              )}
            </div>

            <ul className="mt-3 space-y-1 text-sm text-beige">
              {quote.lineItems.map((item, i) => {
                const rating = area ? ratePrice(item.description, item.price, area.percent) : null;
                return (
                  <li key={i}>
                    <div className="flex justify-between gap-3">
                      <span className="text-sand">{item.description}</span>
                      <span>{formatUsd(item.price)}</span>
                    </div>
                    {rating && (
                      <p className="text-xs text-sand">
                        <span className={`font-medium ${VERDICTS[rating.verdict].color}`}>
                          {VERDICTS[rating.verdict].label}
                        </span>{" "}
                        · typical {dollars(rating.lowUsd)}–{dollars(rating.highUsd)}
                      </p>
                    )}
                    {area && !rating && <p className="text-xs text-sand">No typical price to compare</p>}
                  </li>
                );
              })}
            </ul>

            <div className="mt-3 flex justify-between border-t border-walnut pt-2 text-sm font-medium text-beige">
              <span>Total</span>
              <span>{formatUsd(total(quote))}</span>
            </div>

            {(quote.depositPercent !== null || quote.depositAmount !== null) && (
              <p className="mt-2 text-xs text-sand">
                Deposit:{" "}
                {quote.depositPercent !== null
                  ? `${quote.depositPercent}%`
                  : formatUsd(quote.depositAmount as number)}
              </p>
            )}
            {quote.warrantyTerms && (
              <p className="mt-1 text-xs text-sand">Warranty: {quote.warrantyTerms}</p>
            )}
          </div>
        ))}
      </div>

      {area && (
        <p className="mt-3 text-xs text-sand">
          High, fair and low compare each line with a typical price range adjusted for ZIP {area.zip}. It is a
          rough guide: size, materials and what is included all change the price, and a low price can mean
          work is left out.
        </p>
      )}

      {quotes.length >= 2 && (
        <div className="mt-6">
          <button
            type="button"
            disabled={comparing}
            onClick={onCompare}
            className="rounded-full border border-caramel bg-caramel/10 px-5 py-2 text-sm text-caramel transition-colors hover:bg-caramel/20 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {comparing ? "Comparing…" : "Compare quotes"}
          </button>
          {compareError && <p className="mt-2 text-sm text-red-400">{compareError}</p>}
        </div>
      )}
    </div>
  );
}
