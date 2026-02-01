import styles from "@/styles/Home.module.css";
import { TokenOption } from "@/types/trading";

type StrategyCardProps = {
  tokenOptions: TokenOption[];
  tradeTokenIn: string;
  tradeTokenOut: string;
  tradeAmount: string;
  tradeMinOut: string;
  onTokenIn: (value: string) => void;
  onTokenOut: (value: string) => void;
  onAmount: (value: string) => void;
  onMinOut: (value: string) => void;
};

export const StrategyCard = ({
  tokenOptions,
  tradeTokenIn,
  tradeTokenOut,
  tradeAmount,
  tradeMinOut,
  onTokenIn,
  onTokenOut,
  onAmount,
  onMinOut
}: StrategyCardProps) => {
  return (
    <section className={styles.card}>
      <div className={styles.cardHeader}>
        <h2 className={styles.cardTitle}>Step 4: Trading Strategy</h2>
        <span className={styles.stepBadge}>Step 4</span>
      </div>

      <div className={styles.infoBox}>
        <span className={styles.infoIcon}>🤖</span>
        <p className={styles.infoText}>
          Configure which tokens to trade and the amounts. The AI uses mean reversion strategy.
        </p>
      </div>

      <div className={styles.row}>
        <span className={styles.label}>Strategy Type</span>
        <select className={styles.select} value="mean-reversion" disabled>
          <option value="mean-reversion">🎯 Mean Reversion (AI-Powered)</option>
        </select>
      </div>

      <div className={styles.divider} />

      <div className={styles.row}>
        <span className={styles.label}>Sell Token (You Send)</span>
        <select
          className={styles.select}
          value={tradeTokenIn}
          onChange={(event) => onTokenIn(event.target.value)}
        >
          {tokenOptions.map((option) => (
            <option key={option.address} value={option.address}>
              {option.label}
            </option>
          ))}
        </select>
      </div>

      <div className={styles.row}>
        <span className={styles.label}>Buy Token (You Receive)</span>
        <select
          className={styles.select}
          value={tradeTokenOut}
          onChange={(event) => onTokenOut(event.target.value)}
        >
          {tokenOptions.map((option) => (
            <option key={option.address} value={option.address}>
              {option.label}
            </option>
          ))}
        </select>
      </div>

      <div className={styles.divider} />

      <div className={styles.row}>
        <span className={styles.label}>Trade Amount (per swap)</span>
        <input
          className={styles.input}
          value={tradeAmount}
          onChange={(event) => onAmount(event.target.value)}
          placeholder="1.0"
          type="number"
          step="0.001"
        />
      </div>

      <div className={styles.row}>
        <span className={styles.label}>Min Amount Out (slippage protection)</span>
        <input
          className={styles.input}
          value={tradeMinOut}
          onChange={(event) => onMinOut(event.target.value)}
          placeholder="0.95"
          type="number"
          step="0.001"
        />
      </div>
    </section>
  );
};
