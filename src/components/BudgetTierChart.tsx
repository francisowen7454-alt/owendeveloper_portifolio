import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { formatTzsCompactRange, usdToRoundedTzs } from '../data/estimatorBuilderData';
import { ESTIMATOR_COPY } from '../data/estimatorData';
import { type LanguageCode } from '../data/translationTypes';

export type ProjectTierKey = 'mvp' | 'growth' | 'enterprise';

interface BudgetTierChartProps {
  lang: LanguageCode;
  estimatedBudget: number;
  budgetRange: string;
  tzsRange?: string;
}

interface TierChartDatum {
  key: ProjectTierKey | 'current';
  name: string;
  amount: number;
  tzsAmount: number;
  detail: string;
  isCurrent: boolean;
  isMatchedTier: boolean;
}

export function resolveProjectTier(estimatedBudget: number): ProjectTierKey {
  if (estimatedBudget < 750) return 'mvp';
  if (estimatedBudget < 1350) return 'growth';
  return 'enterprise';
}

export function BudgetTierChart({
  lang,
  estimatedBudget,
  budgetRange,
  tzsRange,
}: BudgetTierChartProps) {
  const copy = ESTIMATOR_COPY[lang] ?? ESTIMATOR_COPY.en;
  const activeTier = resolveProjectTier(estimatedBudget);

  const data: TierChartDatum[] = [
    {
      key: 'mvp',
      name: copy.tierChart.tierNames.mvp,
      amount: 500,
      tzsAmount: usdToRoundedTzs(500),
      detail: copy.tierChart.tierDescriptions.mvp,
      isCurrent: false,
      isMatchedTier: activeTier === 'mvp',
    },
    {
      key: 'growth',
      name: copy.tierChart.tierNames.growth,
      amount: 1050,
      tzsAmount: usdToRoundedTzs(1050),
      detail: copy.tierChart.tierDescriptions.growth,
      isCurrent: false,
      isMatchedTier: activeTier === 'growth',
    },
    {
      key: 'enterprise',
      name: copy.tierChart.tierNames.enterprise,
      amount: 1800,
      tzsAmount: usdToRoundedTzs(1800),
      detail: copy.tierChart.tierDescriptions.enterprise,
      isCurrent: false,
      isMatchedTier: activeTier === 'enterprise',
    },
    {
      key: 'current',
      name: copy.tierChart.yourEstimateLabel,
      amount: estimatedBudget,
      tzsAmount: usdToRoundedTzs(estimatedBudget),
      detail: tzsRange ? `${budgetRange} (${tzsRange})` : budgetRange,
      isCurrent: true,
      isMatchedTier: false,
    },
  ];

  const getBarFill = (entry: TierChartDatum) => {
    if (entry.isCurrent) return 'var(--color-primary)';
    if (entry.isMatchedTier) return 'var(--color-secondary)';
    return 'var(--color-outline-variant)';
  };

  return (
    <div className="pt-gutter-md border-t border-outline-variant flex flex-col gap-gutter-md">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-sm">
        <div className="flex flex-col gap-0.5">
          <span className="font-headline text-[15px] leading-[22px] font-semibold text-on-surface">
            {copy.tierChart.heading}
          </span>
          <span className="font-body text-[13px] leading-[18px] text-on-surface-variant">
            {copy.tierChart.tierDescriptions[activeTier]}
          </span>
        </div>

        <div className="flex items-center gap-gutter-sm font-mono text-[12px] leading-[16px] shrink-0">
          <span className="text-on-surface-variant">{copy.tierChart.recommendedLabel}:</span>
          <span className="font-bold text-primary uppercase">
            {copy.tierChart.tierNames[activeTier]}
          </span>
        </div>
      </div>

      {/* Tier Reference Matrix */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-sm">
        {(['mvp', 'growth', 'enterprise'] as const).map((tierKey) => {
          const isMatched = activeTier === tierKey;
          const usdVal = tierKey === 'mvp' ? 500 : tierKey === 'growth' ? 1050 : 1800;
          const tzsFormatted = formatTzsCompactRange(usdVal, usdVal).split('–')[0].trim();
          return (
            <div
              key={tierKey}
              className={`p-gutter-sm rounded-xl border transition-colors ${
                isMatched
                  ? 'bg-surface-container-low border-primary'
                  : 'bg-surface border-outline-variant/70'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <span
                  className={`font-headline text-[13px] leading-[18px] font-semibold ${
                    isMatched ? 'text-primary' : 'text-on-surface'
                  }`}
                >
                  {copy.tierChart.tierNames[tierKey]}
                </span>
                <div className="flex flex-col items-end font-mono tabular-nums shrink-0">
                  <span className="text-[11px] leading-[15px] font-semibold text-on-surface">
                    ${usdVal.toLocaleString('en-US')}
                  </span>
                  <span className="text-[10px] leading-[14px] text-on-surface-variant">
                    {tzsFormatted}
                  </span>
                </div>
              </div>
              <p className="mt-1 font-body text-[11px] leading-[15px] text-on-surface-variant line-clamp-2">
                {copy.tierChart.tierDescriptions[tierKey]}
              </p>
            </div>
          );
        })}
      </div>

      {/* Recharts Bar Visualization */}
      <div className="w-full h-[210px] min-w-0" dir="ltr">
        <ResponsiveContainer width="100%" height={210}>
          <BarChart data={data} margin={{ top: 10, right: 12, left: -8, bottom: 4 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--color-outline-variant)" />
            <XAxis
              dataKey="name"
              axisLine={false}
              tickLine={false}
              tick={{ fill: 'var(--color-on-surface-variant)', fontSize: 12 }}
            />
            <YAxis
              axisLine={false}
              tickLine={false}
              tick={{ fill: 'var(--color-on-surface-variant)', fontSize: 11 }}
              tickFormatter={(val: number) => `$${val >= 1000 ? `${(val / 1000).toFixed(1)}k` : val}`}
            />
            <Tooltip
              cursor={{ fill: 'var(--color-surface-container-low)', opacity: 0.6 }}
              content={({ active, payload }) => {
                if (!active || !payload || payload.length === 0) return null;
                const item = payload[0].payload as TierChartDatum;
                return (
                  <div className="rounded-lg bg-surface-container-lowest border border-outline-variant shadow-md px-3 py-2 text-start">
                    <div className="font-headline text-[13px] font-semibold text-on-surface">
                      {item.name}
                    </div>
                    <div className="font-mono text-[13px] font-bold text-primary tabular-nums">
                      ${item.amount.toLocaleString('en-US')}
                    </div>
                    <div className="font-mono text-[11px] font-medium text-on-surface-variant tabular-nums">
                      Tsh {item.tzsAmount.toLocaleString('en-US')}
                    </div>
                    <div className="font-body text-[11px] text-on-surface-variant mt-0.5 max-w-[220px]">
                      {item.detail}
                    </div>
                  </div>
                );
              }}
            />
            <Bar dataKey="amount" radius={[6, 6, 0, 0]} maxBarSize={56}>
              {data.map((entry) => (
                <Cell key={entry.key} fill={getBarFill(entry)} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
