import styles from "@/styles/Home.module.css";
import { VaultStatus } from "@/types/trading";

type RawStatusCardProps = {
  status: VaultStatus | null;
};

export const RawStatusCard = ({ status }: RawStatusCardProps) => {
  return (
    <section className={styles.card}>
      <h2 className={styles.cardTitle}>Raw Status</h2>
      <pre className={styles.statusBox}>{JSON.stringify(status, null, 2)}</pre>
    </section>
  );
};
