import styles from "@/styles/Home.module.css";
import { TokenOption } from "@/types/trading";

type FundingCardProps = {
  wrapAmount: string;
  fundToken: string;
  fundAmount: string;
  tokenOptions: TokenOption[];
  onWrapAmount: (value: string) => void;
  onFundToken: (value: string) => void;
  onFundAmount: (value: string) => void;
  onWrap: () => void;
  onUnwrap: () => void;
  onDeposit: () => void;
  onWithdraw: () => void;
};

export const FundingCard = ({
  wrapAmount,
  fundToken,
  fundAmount,
  tokenOptions,
  onWrapAmount,
  onFundToken,
  onFundAmount,
  onWrap,
  onUnwrap,
  onDeposit,
  onWithdraw
}: FundingCardProps) => {
  return (
    <section className={styles.card}>
      <div className={styles.cardHeader}>
        <h2 className={styles.cardTitle}>Step 3: Fund Your Vault</h2>
        <span className={styles.stepBadge}>Step 3</span>
      </div>

      <div className={styles.infoBox}>
        <span className={styles.infoIcon}>💰</span>
        <p className={styles.infoText}>
          First wrap ETH to WETH, then deposit tokens into your vault for trading.
        </p>
      </div>

      <div className={styles.subsection}>
        <h3 className={styles.subsectionTitle}>1. Wrap ETH → WETH</h3>
        <div className={styles.row}>
          <span className={styles.label}>Amount (ETH)</span>
          <input
            className={styles.input}
            value={wrapAmount}
            onChange={(event) => onWrapAmount(event.target.value)}
            placeholder="0.01"
            type="number"
            step="0.001"
          />
        </div>
        <div className={styles.buttonGroup}>
          <button className={styles.button} onClick={onWrap}>
            Wrap ETH → WETH
          </button>
          <button className={`${styles.button} ${styles.buttonSecondary}`} onClick={onUnwrap}>
            Unwrap WETH → ETH
          </button>
        </div>
      </div>

      <div className={styles.divider} />

      <div className={styles.subsection}>
        <h3 className={styles.subsectionTitle}>2. Deposit to Vault</h3>
        <div className={styles.row}>
          <span className={styles.label}>Token</span>
          <select
            className={styles.select}
            value={fundToken}
            onChange={(event) => onFundToken(event.target.value)}
          >
            {tokenOptions.map((option) => (
              <option key={option.address} value={option.address}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
        <div className={styles.row}>
          <span className={styles.label}>Amount</span>
          <input
            className={styles.input}
            value={fundAmount}
            onChange={(event) => onFundAmount(event.target.value)}
            placeholder="1.0"
            type="number"
            step="0.001"
          />
        </div>
        <div className={styles.buttonGroup}>
          <button className={styles.button} onClick={onDeposit}>
            Deposit to Vault
          </button>
          <button className={`${styles.button} ${styles.buttonSecondary}`} onClick={onWithdraw}>
            Withdraw from Vault
          </button>
        </div>
      </div>
    </section>
  );
};
